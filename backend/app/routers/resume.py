from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from app.core.deps import get_current_user
from app.core.supabase import get_service_client
from app.services.resume_extractor import extract_text
from app.services.resume_parser import parse_resume_with_ai

router = APIRouter()
MAX_FILE_SIZE = 5 * 1024 * 1024   # 5 MB limit


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user),
):
    """
    Upload resume → extract text → AI parse → save to Supabase.
    Called from the frontend before starting an interview.

    Steps:
      1. Validate file type (PDF or DOCX only) and size (max 5MB)
      2. Read file bytes
      3. Upload raw file to Supabase Storage (resumes bucket)
      4. Extract raw text using PyMuPDF or python-docx
      5. Send text to OLMo for structured extraction
      6. Save everything to resume_data table
      7. Return resume_id + parsed data
    """
    client = get_service_client()

    # 1. Validate
    allowed = {".pdf", ".docx", ".doc"}
    ext = "." + file.filename.split(".")[-1].lower()
    if ext not in allowed:
        raise HTTPException(400, "Only PDF and DOCX files are supported")

    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(400, "File too large. Maximum size is 5MB")

    # 2. Upload to Supabase Storage
    # file.filename could have spaces or odd chars — standardizing it is safer, but following prompt exactly:
    storage_path = f"{current_user.id}/{file.filename}"
    try:
        client.storage.from_("resumes").upload(
            path=storage_path,
            file=file_bytes,
            file_options={"content-type": file.content_type or "application/octet-stream"},
        )
        file_url = client.storage.from_("resumes").get_public_url(storage_path)
    except Exception as e:
        file_url = None   # non-critical — continue without storage URL

    # 3. Extract raw text
    try:
        raw_text = extract_text(file_bytes, file.filename)
    except Exception as e:
        raise HTTPException(422, f"Could not extract text: {str(e)}")

    if len(raw_text.strip()) < 50:
        raise HTTPException(422, "Resume appears to be empty or unreadable")

    # 4. AI parse structured data
    try:
        parsed = await parse_resume_with_ai(raw_text)
    except Exception as e:
        # If AI fails, save with raw text only — don't block the user
        parsed = {
            "name": "", "skills": [], "projects": [],
            "internships": [], "experience": [], "education": []
        }

    # 5. Save to resume_data table
    saved = client.table("resume_data").insert({
        "user_id":        current_user.id,
        "file_name":      file.filename,
        "file_url":       file_url,
        "raw_text":       raw_text[:10000],    # cap to avoid DB size issues
        "candidate_name": parsed.get("name", ""),
        "skills":         parsed.get("skills", []),
        "projects":       parsed.get("projects", []),
        "internships":    parsed.get("internships", []),
        "experience":     parsed.get("experience", []),
        "education":      parsed.get("education", []),
    }).execute()

    if not saved.data:
        raise HTTPException(500, "Failed to save resume data")

    return {
        "resume_id": saved.data[0]["id"],
        "parsed":    parsed,
        "file_name": file.filename,
        "message":   "Resume uploaded and parsed successfully",
    }


@router.get("/me")
def get_my_resume(current_user=Depends(get_current_user)):
    """Get the most recent resume for the current user."""
    client = get_service_client()
    res = client.table("resume_data").select("*") \
        .eq("user_id", current_user.id) \
        .order("created_at", desc=True) \
        .limit(1) \
        .execute()
    if not res.data:
        raise HTTPException(404, "No resume found. Please upload your resume first.")
    return {"resume": res.data[0]}


@router.get("/{resume_id}")
def get_resume(resume_id: str, current_user=Depends(get_current_user)):
    """Get a specific resume by ID."""
    client = get_service_client()
    res = client.table("resume_data").select("*") \
        .eq("id", resume_id).single().execute()
    if not res.data:
        raise HTTPException(404, "Resume not found")
    if res.data["user_id"] != current_user.id:
        raise HTTPException(403, "Access denied")
    return {"resume": res.data}
