import torch
import json
import re
from transformers import AutoTokenizer, AutoModelForCausalLM, pipeline

MODEL_NAME = "allenai/Olmo-Hybrid-7B"

# Detect device
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
print(f"[OLMo] Loading {MODEL_NAME} on {DEVICE}...")

# Load tokenizer
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

# Load model — use float16 on GPU, float32 on CPU
model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    torch_dtype=torch.float16 if DEVICE == "cuda" else torch.float32,
    device_map="auto" if DEVICE == "cuda" else None,
    low_cpu_mem_usage=True,
)

if DEVICE == "cpu":
    model = model.to(DEVICE)

model.eval()

# Pipeline wrapper
olmo_pipe = pipeline(
    "text-generation",
    model=model,
    tokenizer=tokenizer,
    device=0 if DEVICE == "cuda" else -1,
)

print(f"[OLMo] Model loaded successfully on {DEVICE}")


def generate(prompt: str, max_new_tokens: int = 600, temperature: float = 0.4) -> str:
    """
    Generate text from OLMo-Hybrid-7B.
    Returns the raw generated string.
    """
    outputs = olmo_pipe(
        prompt,
        max_new_tokens=max_new_tokens,
        temperature=temperature,
        do_sample=True,
        top_p=0.9,
        repetition_penalty=1.1,
        return_full_text=False,   # only return new tokens, not the prompt
        pad_token_id=tokenizer.eos_token_id,
    )
    return outputs[0]["generated_text"].strip()


def generate_json(prompt: str, max_new_tokens: int = 600) -> dict:
    """
    Generate and parse JSON from OLMo.
    Strips markdown fences and extracts the first valid JSON object.
    Falls back to empty dict on parse failure.
    """
    raw = generate(prompt, max_new_tokens=max_new_tokens, temperature=0.3)

    # Strip markdown code fences if present
    raw = raw.replace("```json", "").replace("```", "").strip()

    # Extract first JSON object using regex
    match = re.search(r'\{.*\}', raw, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass

    # Try parsing the whole string
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        print(f"[OLMo] Failed to parse JSON. Raw output:\n{raw}")
        return {}
