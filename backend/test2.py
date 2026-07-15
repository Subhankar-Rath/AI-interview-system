import os
print("Current dir:", os.getcwd())
print(".env exists?", os.path.exists(".env"))
from app.core.config import settings
print("SUPABASE_URL=", settings.SUPABASE_URL)
