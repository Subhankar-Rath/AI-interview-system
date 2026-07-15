import httpx
import json
import re
from app.core.config import settings

HF_MODEL = "allenai/OLMo-7B-Instruct"
HF_URL   = f"https://api-inference.huggingface.co/models/{HF_MODEL}"

async def generate_json(messages: list, max_tokens: int = 600) -> dict:
    """
    Call HuggingFace Inference API with OLMo.
    messages = [{"role": "user"|"assistant"|"system", "content": "..."}]
    """
    headers = {"Authorization": f"Bearer {settings.HF_TOKEN}"}

    # Build prompt from messages
    prompt = "\n\n".join([f"[{m['role'].upper()}]: {m['content']}" for m in messages])
    prompt += "\n\n[ASSISTANT]:"

    async with httpx.AsyncClient(timeout=60.0) as client:
        res = await client.post(
            HF_URL,
            headers=headers,
            json={
                "inputs": prompt,
                "parameters": {
                    "max_new_tokens":    max_tokens,
                    "temperature":       0.3,
                    "return_full_text":  False,
                    "wait_for_model":    True,
                },
            },
        )
        if res.status_code != 200:
            raise Exception(f"HF API error: {res.text}")

        raw = res.json()[0]["generated_text"].strip()
        raw = raw.replace("```json", "").replace("```", "").strip()
        match = re.search(r'\{.*\}', raw, re.DOTALL)
        if match:
            try:
                return json.loads(match.group())
            except json.JSONDecodeError:
                pass
        return {}
