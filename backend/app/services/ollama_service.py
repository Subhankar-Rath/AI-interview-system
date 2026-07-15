import httpx
import json
import re

OLLAMA_URL   = "http://localhost:11434"
OLLAMA_MODEL = "olmo2"   # or any model you have pulled

async def generate(prompt: str, max_tokens: int = 600, temperature: float = 0.4) -> str:
    """Call local Ollama server — async, non-blocking."""
    async with httpx.AsyncClient(timeout=120.0) as client:
        res = await client.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model":  OLLAMA_MODEL,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature":    temperature,
                    "num_predict":    max_tokens,
                    "repeat_penalty": 1.1,
                    "top_p":          0.9,
                },
            },
        )
        if res.status_code != 200:
            raise Exception(f"Ollama error: {res.text}")
        return res.json()["response"].strip()

async def generate_json(prompt: str, max_tokens: int = 600) -> dict:
    """Generate and parse JSON from Ollama."""
    raw = await generate(prompt, max_tokens=max_tokens, temperature=0.3)
    raw = raw.replace("```json", "").replace("```", "").strip()
    match = re.search(r'\{.*\}', raw, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        print(f"[Ollama] JSON parse failed. Raw:\n{raw}")
        return {}

async def generate_json_chat(messages: list, max_tokens: int = 600) -> dict:
    """
    Chat-style call for Ollama — converts message history to a prompt.
    messages = [{"role": "system"|"user"|"assistant", "content": "..."}]
    """
    # Format messages into a single prompt string
    prompt_parts = []
    for msg in messages:
        role = msg["role"].upper()
        prompt_parts.append(f"[{role}]: {msg['content']}")
    prompt_parts.append("[ASSISTANT]:")
    full_prompt = "\n\n".join(prompt_parts)
    return await generate_json(full_prompt, max_tokens=max_tokens)
