from fastapi import APIRouter, HTTPException
from app.core.supabase import get_service_client

router = APIRouter()

@router.get("")
def list_questions():
    db = get_service_client()
    res = db.table("questions").select("*").eq("is_active", True).order("q_order").execute()
    return {"questions": res.data}

@router.get("/{q_order}")
def get_question(q_order: int):
    db = get_service_client()
    res = db.table("questions").select("*").eq("q_order", q_order).execute()
    if not res.data:
        raise HTTPException(404, "Question not found")
    return res.data[0]
