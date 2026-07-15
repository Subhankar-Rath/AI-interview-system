# InterviewAI Backend

FastAPI backend for InterviewAI built with Python, Supabase, Groq, and Gemini.

## Setup
1. `python -m venv venv`
2. `source venv/bin/activate` \*(or `venv\Scripts\activate` on Windows)\*
3. `pip install -r requirements.txt`
4. Copy `.env.example` to `.env` and fill logic.
5. Run Supabase migrations from `supabase/migrations/001_init.sql`.

## Run
`uvicorn app.main:app --reload --port 8000`
