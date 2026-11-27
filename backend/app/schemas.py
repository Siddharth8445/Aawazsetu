from pydantic import BaseModel, Field
from typing import Optional, List

class ComplaintAnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=2, description="Transcribed or entered complaint text")
    language: Optional[str] = Field("hinglish", description="Selected language: 'hindi', 'hinglish', or 'english'")

class ComplaintAnalysisResponse(BaseModel):
    category: str = Field(..., description="Civic category identified")
    title: str = Field(..., description="Brief clean title")
    description: str = Field(..., description="Full complaint text")
    location: Optional[str] = Field(None, description="Extracted location/landmark or None")
    suggested_department: str = Field(..., description="Responsible civic department")
    urgency: str = Field("Medium", description="'Low', 'Medium', or 'High'")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Classification confidence")
    days_unresolved: Optional[int] = Field(None, description="Extracted days since issue began")
    missing_fields: List[str] = Field(default_factory=list, description="Fields that require follow-up")
    follow_up_prompt: Optional[str] = Field(None, description="Spoken/written follow-up question")
    requires_followup: bool = Field(False, description="True if mandatory details like location are missing")
    detected_script: str = Field("roman", description="'devanagari' or 'roman'")

class ComplaintCreateRequest(BaseModel):
    confirmed: bool = Field(..., description="Explicit user confirmation. Must be True.")
    title: str = Field(..., min_length=3)
    description: str = Field(..., min_length=5)
    category: str = Field(...)
    location: str = Field(..., min_length=2)
    suggested_department: str = Field(...)
    urgency: str = Field("Medium")
    detected_script: Optional[str] = "roman"

class ComplaintResponse(BaseModel):
    id: str
    title: str
    description: str
    category: str
    location: str
    department: str
    urgency: str
    status: str = "Registered"
    created_at: str
    notice: str = "Saved in AwaazSetu. Not yet submitted to any government department."
