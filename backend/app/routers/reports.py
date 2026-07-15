from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timezone

from app.core.deps import get_current_user
from app.core.supabase import get_service_client
from app.core.prompts import REPORT_SYSTEM_PROMPT

# ── CHOOSE ONE of these imports based on your setup ──────────
from app.services.olmo_service import generate_json as olmo_generate
# or: from app.services.ollama_service import generate_json as olmo_generate
# ─────────────────────────────────────────────────────────────

router = APIRouter()

def build_report_prompt(answers_data: list) -> str:
    answers_text = "\n\n".join([
        f"Q{a['q_number']} [{a['questions']['category']}, {a['questions']['difficulty']}]:\n"
        f"Question: {a['questions']['text']}\n"
        f"Answer: {a['transcript']}\n"
        f"Score: {a['score'] or 'N/A'}/10"
        for a in answers_data
    ])
    return (
        f"[SYSTEM]: {REPORT_SYSTEM_PROMPT}\n\n"
        f"[USER]: Here are the 10 interview answers to assess:\n\n"
        f"{answers_text}\n\n"
        f"Generate the full performance report as a JSON object.\n"
        f"[ASSISTANT]:"
    )

@router.post("/{session_id}/generate")
async def generate_report_route(
    session_id: str,
    current_user=Depends(get_current_user),
):
    client = get_service_client()

    # Validate ownership
    s = client.table("sessions").select("user_id") \
        .eq("id", session_id).single().execute()
    if not s.data:
        raise HTTPException(404, "Session not found")
    if s.data["user_id"] != current_user.id:
        raise HTTPException(403, "Access denied")

    # Return existing report if already generated
    existing = client.table("reports").select("id") \
        .eq("session_id", session_id).maybe_single().execute()
    if existing.data:
        full = client.table("reports").select("*") \
            .eq("session_id", session_id).single().execute()
        return {"report": full.data}

    # Load all answers + questions
    answers = client.table("answers") \
        .select("*, questions(text, category, difficulty)") \
        .eq("session_id", session_id).order("q_number").execute()
    if not answers.data:
        raise HTTPException(400, "No answers found for this session")

    # Call OLMo
    try:
        # NOTE: if using Option B, you might need `await` before olmo_generate
        report_data = olmo_generate(build_report_prompt(answers.data), max_new_tokens=1500)
    except Exception as e:
        raise HTTPException(502, f"OLMo model error: {str(e)}")

    # Save report
    saved = client.table("reports").upsert({
        "session_id":          session_id,
        "overall_score":       report_data.get("overall_score", 0),
        "grade":               report_data.get("grade"),
        "hire_recommendation": report_data.get("hire_recommendation"),
        "summary":             report_data.get("summary"),
        "strengths":           report_data.get("strengths", []),
        "improvements":        report_data.get("improvements", []),
        "per_question":        report_data.get("per_question", []),
        "technical_score":     report_data.get("technical_score"),
        "behavioral_score":    report_data.get("behavioral_score"),
    }).execute()
    if not saved.data:
        raise HTTPException(500, "Failed to save report")

    # Mark session completed
    client.table("sessions").update({
        "status":   "completed",
        "ended_at": datetime.now(timezone.utc).isoformat(),
    }).eq("id", session_id).execute()

    return {"report": saved.data[0]}

@router.get("/{session_id}")
def get_report(session_id: str, current_user=Depends(get_current_user)):
    client = get_service_client()
    s = client.table("sessions").select("user_id") \
        .eq("id", session_id).single().execute()
    if not s.data:
        raise HTTPException(404, "Session not found")
    if s.data["user_id"] != current_user.id:
        raise HTTPException(403, "Access denied")
    r = client.table("reports").select("*") \
        .eq("session_id", session_id).maybe_single().execute()
    if not r.data:
        raise HTTPException(404, "Report not generated yet")
    return {"report": r.data}

@router.get("/recruiter/all")
def get_all_reports(current_user=Depends(get_current_user)):
    client = get_service_client()
    p = client.table("profiles").select("role") \
        .eq("id", current_user.id).single().execute()
    if not p.data or p.data["role"] != "recruiter":
        raise HTTPException(403, "Recruiter access only")
    res = client.table("reports") \
        .select("*, sessions(job_role, started_at, ended_at, profiles(name, email))") \
        .order("created_at", desc=True).execute()
    return {"reports": res.data}
