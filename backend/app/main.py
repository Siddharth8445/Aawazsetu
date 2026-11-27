from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.schemas import ComplaintAnalyzeRequest, ComplaintAnalysisResponse
from app.classifier import classify_text

app = FastAPI(
    title="AwaazSetu Civic Grievance API",
    description="Deterministic voice-first civic complaint classification and entity extraction for India.",
    version="1.0.0"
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
        "version": "1.0.0",
        "disclaimer": "Saved in AwaazSetu. Not yet submitted to any government department."
    }

@app.post("/api/complaints/analyze", response_model=ComplaintAnalysisResponse)
def analyze_complaint(request: ComplaintAnalyzeRequest):
    if not request.text or len(request.text.strip()) < 2:
        raise HTTPException(status_code=400, detail="Text must have at least 2 characters")
    
    analysis = classify_text(request.text, language_pref=request.language or "hinglish")
    return analysis
