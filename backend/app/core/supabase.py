from supabase import create_client
from app.core.config import settings

def get_anon_client():
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)

def get_service_client():
    # Service key bypasses RLS — use for all DB writes in FastAPI
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)

def get_user_from_token(token: str):
    return get_anon_client().auth.get_user(token).user
