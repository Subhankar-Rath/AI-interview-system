import httpx
import json
import re
from app.core.config import settings

HF_API_URL = (
    f"https://api-inference.huggingface.co/models/{settings.HF_MODEL}"
)

HEADERS = {
    "Authorization": f"Bearer {settings.HF_TOKEN}",
    "Content-Type":  "application/json",
}

def _build_prompt(system: str, history: list[dict], user_message: str) -> str:
    """
    Flatten system + conversation history + new message into a
    single prompt string. OLMo uses plain text, not chat JSON.

    history items: {"role": "user"|"assistant", "content": "..."}
    """
    parts = [f"### SYSTEM\n{system.strip()}\n"]

    for msg in history:
          role = "CANDIDATE" if msg["role"] == "user" else "INTERVIEWER"
          parts.append(f"### {role}\n{msg['content'].strip()}")

    parts.append(f"### CANDIDATE\n{user_message.strip()}")
    parts.append("### INTERVIEWER\n")   # prompt OLMo to continue as interviewer

    return "\n\n".join(parts)

def _extract_json(raw: str) -> dict:
    """
    Parse the first valid JSON object from OLMo output.
    Handles markdown fences and extra surrounding text.
    """
    # Strip markdown fences
    raw = raw.replace("```json", "").replace("```", "").strip()

    # Find first {...} block
    match = re.search(r'\{[^{}]*(?:\{[^{}]*\}[^{}]*)?\}', raw, re.DOTALL)
    if match:
          try:
              return json.loads(match.group())
          except json.JSONDecodeError:
              pass

    # Try the full string
    try:
          return json.loads(raw)
    except json.JSONDecodeError:
          return {}

async def call_hf(prompt: str, max_new_tokens: int = 700) -> dict:
    """
    POST to HuggingFace Inference API with OLMo-Hybrid-7B.
    Returns parsed JSON dict. Falls back to empty dict on failure.

    wait_for_model=True → waits if model is cold (first call may take ~30s).
    """
    payload = {
          "inputs": prompt,
          "parameters": {
              "max_new_tokens":   max_new_tokens,
              "temperature":      0.3,
              "top_p":            0.9,
              "repetition_penalty": 1.1,
              "return_full_text": False,   # only new tokens, not echoed prompt
              "do_sample":        True,
          },
          "options": {
              "wait_for_model": True,      # waits up to 60s if model is loading
              "use_cache":      False,
          },
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
          res = await client.post(HF_API_URL, headers=HEADERS, json=payload)

          if res.status_code == 503:
              # Model is loading — retry once after waiting
              import asyncio
              await asyncio.sleep(20)
              res = await client.post(HF_API_URL, headers=HEADERS, json=payload)

          if res.status_code != 200:
              raise Exception(
                  f"HuggingFace API error {res.status_code}: {res.text[:300]}"
              )

          data = res.json()

          # HF returns list of results
          if isinstance(data, list) and len(data) > 0:
              raw = data[0].get("generated_text", "")
          elif isinstance(data, dict):
              raw = data.get("generated_text", str(data))
          else:
              raw = str(data)

          return _extract_json(raw)

async def evaluate_answer(
      system_prompt: str,
      history: list[dict],
      transcript: str,
      q_number: int,
) -> dict:
    """
    Call HF API to evaluate an interview answer.
    Returns dict with: acknowledgement, score, feedback,
                         next_question, question_number,
                         category, difficulty, session_complete
    """
    user_message = (
          f"[Question {q_number}/10] My answer is:\n\n{transcript}\n\n"
          f"Please evaluate this answer and provide the next question. "
          f"Respond with ONLY a valid JSON object."
    )
    prompt = _build_prompt(system_prompt, history, user_message)
    result = await call_hf(prompt, max_new_tokens=600)

    # Defaults if parsing fails
    if not result:
          result = {
              "acknowledgement": "Thank you for your answer.",
              "score": 5,
              "feedback": "Answer recorded.",
              "next_question": "",
              "question_number": q_number + 1,
              "category": "Technical",
              "difficulty": "Medium",
              "session_complete": q_number >= 10,
          }
    return result

async def generate_report(
      system_prompt: str,
      answers_data: list[dict],
) -> dict:
    """
    Call HF API to generate a final performance report.
    answers_data: list of answer rows joined with question rows.
    Returns full report dict.
    """
    answers_text = "\n\n".join([
          f"Q{a['q_number']} [{a['questions']['category']} / "
          f"{a['questions']['difficulty']}]\n"
          f"Question: {a['questions']['text']}\n"
          f"Answer: {a['transcript']}\n"
          f"Score: {a.get('score', 'N/A')}/10"
          for a in answers_data
    ])

    user_message = (
          f"Here are all 10 interview answers:\n\n{answers_text}\n\n"
          f"Generate the full performance report as a JSON object only."
    )

    prompt = _build_prompt(system_prompt, [], user_message)
    result = await call_hf(prompt, max_new_tokens=1500)

    # Defaults if parsing fails
    if not result:
          result = {
              "overall_score":       5.0,
              "grade":               "C",
              "hire_recommendation": "Maybe",
              "summary":             "Report could not be generated. Please review answers manually.",
              "strengths":           ["Completed the interview"],
              "improvements":        ["Try again for a full evaluation"],
              "per_question":        [],
              "technical_score":     5.0,
              "behavioral_score":    5.0,
          }
    return result
