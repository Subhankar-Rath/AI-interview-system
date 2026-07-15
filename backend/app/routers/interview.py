import json
from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timezone

from app.schemas.schemas import SubmitAnswerRequest
from app.core.deps import get_current_user
from app.core.supabase import get_service_client
from app.core.prompts import INTERVIEW_SYSTEM_PROMPT

# ── CHOOSE ONE of these imports based on your setup ──────────
# Option A: Local HuggingFace transformers (needs GPU)
from app.services.olmo_service import generate_json as olmo_generate

# Option B: Ollama local server (easiest)
# from app.services.ollama_service import generate_json_chat as olmo_generate

# Option C: HuggingFace Inference API (no GPU, free)
# from app.services.hf_api_service import generate_json as olmo_generate
# ─────────────────────────────────────────────────────────────

router = APIRouter()

def build_resume_context(resume: dict) -> str:
    """
    Convert resume_data row into a readable string for the AI.
    """
    lines = []
    if resume.get("candidate_name"):
        lines.append(f"Candidate Name: {resume['candidate_name']}")

    if resume.get("skills"):
        lines.append(f"Skills: {', '.join(resume['skills'][:20])}")

    if resume.get("projects"):
        lines.append("Projects:")
        for p in resume["projects"][:4]:
            title = p.get("title", "Untitled")
            desc  = p.get("description", "")[:120]
            tech  = ", ".join(p.get("tech_stack", []))
            lines.append(f"  - {title}: {desc}")
            if tech:
                lines.append(f"    Tech used: {tech}")

    if resume.get("internships"):
        lines.append("Internships:")
        for i in resume["internships"][:3]:
            lines.append(
                f"  - {i.get('role','')} at {i.get('company','')} "
                f"({i.get('duration','')}): {i.get('description','')[:100]}"
            )

    if resume.get("experience"):
        lines.append("Work Experience:")
        for e in resume["experience"][:2]:
            lines.append(
                f"  - {e.get('role','')} at {e.get('company','')} "
                f"({e.get('duration','')})"
            )

    if resume.get("education"):
        edu = resume["education"][0] if isinstance(resume["education"], list) and resume["education"] else resume["education"]
        if isinstance(edu, dict):
            lines.append(
                f"Education: {edu.get('degree','')} from "
                f"{edu.get('institution','')} ({edu.get('year','')})"
            )

    return "\n".join(lines)


def build_prompt(system: str, history: list, transcript: str,
                 q_number: int, role: str, resume_context: str) -> str:
    """
    Build full prompt string injecting role + resume context.
    OLMo uses plain text format, not OpenAI chat JSON.
    """
    role_block = f"\nROLE APPLIED FOR: {role}\n"

    resume_block = ""
    if resume_context:
        resume_block = (
            f"\nCANDIDATE RESUME DATA:\n"
            f"{resume_context}\n"
            f"\nIMPORTANT: Use the resume data above to ask personalized "
            f"questions. Reference their actual projects, skills, and "
            f"internship experience in your questions.\n"
        )

    parts = [f"[SYSTEM]:\n{system}{role_block}{resume_block}"]

    for msg in history:
        tag = "CANDIDATE" if msg["role"] == "user" else "INTERVIEWER"
        parts.append(f"[{tag}]: {msg['content']}")

    parts.append(
        f"[CANDIDATE]: (Question {q_number}) My answer:\n{transcript}"
    )
    parts.append("[INTERVIEWER]:")
    return "\n\n".join(parts)

@router.post("/evaluate")
async def evaluate_answer(body: SubmitAnswerRequest, current_user=Depends(get_current_user)):
    """
    Core interview endpoint.
    1. Validate session
    2. Build OLMo prompt from conversation history
    3. Call OLMo-Hybrid-7B for evaluation
    4. Save answer + score to Supabase
    5. Return next question
    """
    client = get_service_client()

    # 1. Validate session ownership
    session_res = client.table("sessions").select("user_id, status, role, job_role, resume_id") \
        .eq("id", body.session_id).single().execute()
    if not session_res.data:
        raise HTTPException(404, "Session not found")
    if session_res.data["user_id"] != current_user.id:
        raise HTTPException(403, "Access denied")
    if session_res.data["status"] == "completed":
        raise HTTPException(400, "Session already completed")

    # Load role (default if not set)
    role = session_res.data.get("role") or session_res.data.get("job_role") or "Software Engineer"

    resume_context = ""
    if session_res.data.get("resume_id"):
        resume_res = client.table("resume_data") \
            .select("candidate_name, skills, projects, internships, experience, education") \
            .eq("id", session_res.data["resume_id"]).maybe_single().execute()
        if resume_res.data:
            resume_context = build_resume_context(resume_res.data)

    # 2. Build prompt with role + resume injected
    messages = [{"role": m.role, "content": m.content} for m in body.history]
    prompt = build_prompt(
        system=INTERVIEW_SYSTEM_PROMPT,
        history=messages,
        transcript=body.transcript,
        q_number=body.q_number,
        role=role,
        resume_context=resume_context,
    )

    # 3. Call OLMo
    try:
        # NOTE: if calling Option B or C, you might need an `await` before olmo_generate
        # If Option A, it is synchronous.
        ai = olmo_generate(prompt, max_new_tokens=600)
        # Fallback defaults if JSON parse fails
        if not ai:
            ai = {
                "acknowledgement": "Thank you for your answer.",
                "score": 5,
                "feedback": "Could not evaluate — please try again.",
                "next_question": "",
                "question_number": body.q_number + 1,
                "category": "Technical",
                "difficulty": "Medium",
                "session_complete": body.q_number >= 10,
            }
    except Exception as e:
        raise HTTPException(502, f"OLMo model error: {str(e)}")

    # 4. Get embedding (optional — use HuggingFace MiniLM)
    embedding = None
    try:
        import httpx
        from app.core.config import settings
        if settings.HF_TOKEN:
            async with httpx.AsyncClient(timeout=15.0) as hf_client:
                hf_res = await hf_client.post(
                    "https://api-inference.huggingface.co/pipeline/feature-extraction/"
                    "sentence-transformers/all-MiniLM-L6-v2",
                    headers={"Authorization": f"Bearer {settings.HF_TOKEN}"},
                    json={"inputs": body.transcript[:512], "options": {"wait_for_model": True}},
                )
                if hf_res.status_code == 200:
                    d = hf_res.json()
                    embedding = d[0] if isinstance(d[0], list) else d
    except Exception:
        pass  # embeddings are non-critical

    # 5. Save answer to Supabase
    answer_payload = {
        "session_id":   body.session_id,
        "question_id":  body.question_id,
        "q_number":     body.q_number,
        "transcript":   body.transcript,
        "duration_sec": body.duration_sec,
        "score":        ai.get("score"),
        "feedback":     ai.get("feedback"),
        "ai_ack":       ai.get("acknowledgement"),
    }
    if embedding:
        answer_payload["embedding"] = embedding

    answer_res = client.table("answers").insert(answer_payload).execute()
    if not answer_res.data:
        raise HTTPException(500, "Failed to save answer")

    # 6. Update session
    session_update = {
        "current_q": ai.get("question_number", body.q_number + 1),
        "status":    "completed" if ai.get("session_complete") else "active",
    }
    if ai.get("session_complete"):
        session_update["ended_at"] = datetime.now(timezone.utc).isoformat()
    client.table("sessions").update(session_update).eq("id", body.session_id).execute()

    # 7. Load next question
    next_question = None
    if not ai.get("session_complete") and ai.get("question_number", 0) <= 10:
        q_res = client.table("questions").select("*") \
            .eq("q_order", ai["question_number"]).maybe_single().execute()
        next_question = q_res.data

    return {
        "answer_id":        answer_res.data[0]["id"],
        "ai":               ai,
        "next_question":    next_question,
        "session_complete": ai.get("session_complete", False),
    }
