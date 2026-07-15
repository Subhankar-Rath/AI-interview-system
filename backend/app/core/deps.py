from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.core.supabase import get_user_from_token

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        user = get_user_from_token(credentials.credentials)
        if not user:
            raise HTTPException(401, 'Invalid token')
        return user
    except Exception:
        raise HTTPException(401, 'Could not validate credentials')
