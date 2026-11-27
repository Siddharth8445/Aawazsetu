from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from contextlib import asynccontextmanager

from app.schemas import (
    ComplaintAnalyzeRequest,
    ComplaintAnalysisResponse,
    ComplaintCreateRequest,
    ComplaintUpdateRequest,
    ComplaintResponse
)
from app.classifier import classify_text, CAT_UNCLASSIFIED
from app.database import (
    init_db,
    create_complaint,
    get_all_complaints,
    get_complaint_by_id,
    update_complaint_by_id
)

VALID_CANONICAL_CATEGORIES = {
    "Garbage collection",
    "Potholes/roads",
    "Streetlight",
    "Water leakage",
    "Drainage/sanitation"
}

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(
    title="AwaazSetu Civic Grievance API",
    description="Voice-first civic complaint assistant for India with deterministic NLP and SQLite persistence.",
    version="1.2.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "app": "AwaazSetu",
        "version": "1.2.0",
        "disclaimer": "Saved in AwaazSetu. Not yet submitted to any government department."
    }

@app.post("/api/complaints/analyze", response_model=ComplaintAnalysisResponse)
def analyze_complaint(request: ComplaintAnalyzeRequest):
    raw_text = (request.text or "").strip()
    if len(raw_text) < 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Kripya apni samasya thoda vistaar se batayein (kam se kam 5 akshar)."
        )
    
    analysis = classify_text(raw_text, language_pref=request.language or "hinglish")
    return analysis

@app.post("/api/complaints", response_model=ComplaintResponse, status_code=status.HTTP_201_CREATED)
def register_complaint(request: ComplaintCreateRequest):
    if not request.confirmed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Explicit confirmation (confirmed=true) is mandatory before saving any complaint."
        )
    
    # Fix 6: Unrelated/unclassified input must not be savable without explicit category choice
    if request.category not in VALID_CANONICAL_CATEGORIES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot save unclassified grievance. Please select a valid civic category (Garbage collection, Potholes/roads, Streetlight, Water leakage, or Drainage/sanitation)."
        )

    if not request.location or len(request.location.strip()) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Location is required. Please provide a sector, colony, or landmark."
        )

    try:
        saved_row = create_complaint(request.model_dump())
        return ComplaintResponse(**saved_row)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database persistence failure: {str(e)}"
        )

@app.get("/api/complaints", response_model=List[ComplaintResponse])
def list_complaints():
    try:
        records = get_all_complaints()
        return [ComplaintResponse(**r) for r in records]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database retrieval failure: {str(e)}"
        )

@app.get("/api/complaints/{complaint_id}", response_model=ComplaintResponse)
def get_complaint(complaint_id: str):
    row = get_complaint_by_id(complaint_id)
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint with reference ID '{complaint_id}' was not found."
        )
    return ComplaintResponse(**row)

@app.patch("/api/complaints/{complaint_id}", response_model=ComplaintResponse)
def patch_complaint(complaint_id: str, updates: ComplaintUpdateRequest):
    existing = get_complaint_by_id(complaint_id)
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint with reference ID '{complaint_id}' was not found."
        )
    
    updated = update_complaint_by_id(complaint_id, updates.model_dump(exclude_unset=True))
    return ComplaintResponse(**updated)
