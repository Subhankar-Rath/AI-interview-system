from app.core.supabase import get_anon_client

db = get_anon_client()
try:
    res = db.table("questions").select("*").limit(1).execute()
    print("ANON QUESTIONS RES:", res.data)
except Exception as e:
    print("ANON QUESTIONS ERROR:", e)
