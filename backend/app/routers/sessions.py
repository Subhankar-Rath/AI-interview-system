from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.core.deps import get_current_user
from app.core.supabase import get_service_client

router = APIRouter()

def utcnow():
    return datetime.now(timezone.utc).isoformat()

class CreateSessionReq(BaseModel):
    job_role: str = 'Frontend Developer'
    resume_id: str | None = None

@router.post("")
def create_session(req: CreateSessionReq, user = Depends(get_current_user)):
    db = get_service_client()

    sess_res = db.table("sessions").insert({
        "user_id": user.id,
        "job_role": req.job_role,
        "role": req.job_role,          # store role separately for easy read
        "status": "active",
        "current_q": 1,
        "started_at": utcnow(),
        "resume_id": req.resume_id,
    }).execute()

    if not sess_res.data:
        raise HTTPException(500, "Could not create session")

    session = sess_res.data[0]

    # Fetch first question
    q_res = db.table("questions").select("*").eq("q_order", 1).execute()
    question = q_res.data[0] if q_res.data else None

    return {"session": session, "question": question}

@router.get("")
def list_sessions(user = Depends(get_current_user)):
    db = get_service_client()
    res = db.table("sessions") \
        .select("*, reports(overall_score, grade, hire_recommendation)") \
        .eq("user_id", user.id) \
        .order("started_at", desc=True) \
        .execute()
    return {"sessions": res.data}

@router.get("/{session_id}")
def get_session(session_id: str, user = Depends(get_current_user)):
    db = get_service_client()

    s_res = db.table("sessions").select("*").eq("id", session_id).execute()
    if not s_res.data:
        raise HTTPException(404, "Session not found")
    session = s_res.data[0]

    # Allow recruiter to view any session
    if str(session["user_id"]) != str(user.id):
        p_res = db.table("profiles").select("role").eq("id", user.id).execute()
        role = p_res.data[0]["role"] if p_res.data else "candidate"
        if role != "recruiter":
            raise HTTPException(403, "Forbidden")

    q_res = db.table("questions").select("*").eq("q_order", session.get("current_q", 1)).execute()
    current_question = q_res.data[0] if q_res.data else None

    a_res = db.table("answers").select("*, questions(*)").eq("session_id", session_id).order("q_number").execute()
    answers = a_res.data

    report = None
    r_res = db.table("reports").select("*").eq("session_id", session_id).execute()
    if r_res.data:
        report = r_res.data[0]

    return {
        "session": session,
        "current_question": current_question,
        "answers": answers,
        "report": report,
    }

@router.patch("/{session_id}/end")
def end_session(session_id: str, user = Depends(get_current_user)):
    db = get_service_client()

    s_res = db.table("sessions").select("user_id").eq("id", session_id).execute()
    if not s_res.data or str(s_res.data[0]["user_id"]) != str(user.id):
        raise HTTPException(404, "Session not found")

    res = db.table("sessions").update({
        "status": "abandoned",
        "ended_at": utcnow(),
    }).eq("id", session_id).execute()

    return {"session": res.data[0] if res.data else None}
