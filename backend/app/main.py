from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.config import settings
from app.routers import auth, sessions, interview, reports, questions, resume

@asynccontextmanager
async def lifespan(app: FastAPI):
    if not settings.USE_OLLAMA:
        try:
            print("[Startup] Loading OLMo model — this may take a minute...")
            import app.services.olmo_service   # triggers model load
            print("[Startup] OLMo model ready.")
        except Exception as e:
            print(f"[Startup] WARNING: Could not load OLMo model: {e}")
            print("[Startup] Tip: Set USE_OLLAMA=true in .env to use Ollama instead.")
    else:
        print("[Startup] Using Ollama local server.")
    yield
    print("[Shutdown] Cleaning up.")

app = FastAPI(
    title="InterviewAI API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(CORSMiddleware,
    allow_origins=["http://localhost:5173", "*"],
    allow_credentials=True, 
    allow_methods=["*"], 
    allow_headers=["*"]
)

app.include_router(auth.router,       prefix="/api/auth",      tags=["Auth"])
app.include_router(sessions.router,   prefix="/api/sessions",  tags=["Sessions"])
app.include_router(interview.router,  prefix="/api/interview", tags=["Interview"])
app.include_router(reports.router,    prefix="/api/reports",   tags=["Reports"])
app.include_router(questions.router,  prefix="/api/questions", tags=["Questions"])
app.include_router(resume.router,     prefix="/api/resume",    tags=["Resume"])

@app.get("/")
def root(): 
    return {"status": "ok", "service": "InterviewAI API + OLMo"}

@app.get("/health")
def health():
    try:
        import torch
        device = "cuda" if torch.cuda.is_available() else "cpu"
    except ImportError:
        device = "torch-not-installed"
    return {"status": "healthy", "model": settings.OLMO_MODEL, "device": device, "use_ollama": settings.USE_OLLAMA}
