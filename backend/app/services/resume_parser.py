import httpx
import json
import re
from app.core.config import settings

RESUME_PARSE_PROMPT = """
You are an expert resume parser. Extract structured information
from the resume text below.

Respond ONLY with a valid JSON object — no text outside the braces:

{
  "name":        "<full name of the candidate>",
  "skills":      ["skill1", "skill2", "skill3"],
  "projects": [
    {
      "title":       "<project name>",
      "description": "<1-2 sentence description>",
      "tech_stack":  ["tech1", "tech2"]
    }
  ],
  "internships": [
    {
      "company":    "<company name>",
      "role":       "<job title>",
      "duration":   "<e.g. Jun 2023 - Aug 2023>",
      "description":"<what they did>"
    }
  ],
  "experience": [
    {
      "company":    "<company name>",
      "role":       "<job title>",
      "duration":   "<duration>",
      "description":"<responsibilities>"
    }
  ],
  "education": [
    {
      "institution": "<university or college name>",
      "degree":      "<degree and field>",
      "year":        "<graduation year or expected>"
    }
  ]
}

If a section is empty or not found in the resume, use an empty
array [] for lists or empty string for strings.
Extract ALL skills mentioned anywhere in the resume.
RESUME TEXT:
"""


async def parse_resume_with_ai(raw_text: str) -> dict:
    """
    Send resume text to OLMo via HuggingFace Inference API.
    Returns structured dict with name, skills, projects, etc.
    """
    prompt = RESUME_PARSE_PROMPT + "\n\n" + raw_text[:4000] + "\n\n[ASSISTANT]:"

    headers = {
        "Authorization": f"Bearer {settings.HF_TOKEN}",
        "Content-Type":  "application/json",
    }

    payload = {
        "inputs": prompt,
        "parameters": {
            "max_new_tokens":   800,
            "temperature":      0.1,    # low temp for factual extraction
            "return_full_text": False,
            "do_sample":        False,  # greedy for structured output
        },
        "options": {
            "wait_for_model": True,
            "use_cache":      False,
        },
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        res = await client.post(
            f"https://api-inference.huggingface.co/models/{settings.OLMO_MODEL}",
            headers=headers,
            json=payload,
        )

        if res.status_code == 503:
            import asyncio
            await asyncio.sleep(20)
            res = await client.post(
                f"https://api-inference.huggingface.co/models/{settings.OLMO_MODEL}",
                headers=headers,
                json=payload,
            )

        if res.status_code != 200:
            raise Exception(f"HF API error {res.status_code}: {res.text[:300]}")

        data = res.json()
        if isinstance(data, list):
            raw = data[0].get("generated_text", "")
        else:
            raw = data.get("generated_text", str(data))

    # Clean and parse JSON
    raw = raw.replace("```json", "").replace("```", "").strip()
    match = re.search(r'\{.*\}', raw, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass

    # Return empty structure if parsing fails
    return {
        "name": "", "skills": [], "projects": [],
        "internships": [], "experience": [], "education": []
    }
