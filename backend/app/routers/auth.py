from fastapi import APIRouter

router = APIRouter()

@router.get("/me")
def me():
    return {"status": "auth is handled via supabase direct"}
