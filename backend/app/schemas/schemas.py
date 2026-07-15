from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any

class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: Optional[str] = "candidate"

class SigninRequest(BaseModel):
    email: EmailStr
    password: str

class SessionCreateRequest(BaseModel):
    job_role: Optional[str] = 'Frontend Developer'

class SessionEndRequest(BaseModel):
    pass

class ChatMessage(BaseModel):
    role: str
    content: str
    
class SubmitAnswerRequest(BaseModel):
    session_id: str
    question_id: str
    q_number: int
    transcript: str
    duration_sec: int
    history: List[ChatMessage] = []
    
class GenerateReportRequest(BaseModel):
    pass
