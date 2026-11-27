import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert "Saved in AwaazSetu" in data["disclaimer"]

def test_analyze_endpoint():
    payload = {
        "text": "Mere area mein teen din se kooda nahi uthaya gaya hai.",
        "language": "hinglish"
    }
    res = client.post("/api/complaints/analyze", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["category"] == "Garbage collection"
    assert data["days_unresolved"] == 3
    assert data["requires_followup"] is True
    assert "location" in data["missing_fields"]
    assert data["confidence"] > 0.6

def test_analyze_invalid_input():
    res = client.post("/api/complaints/analyze", json={"text": ""})
    assert res.status_code in [400, 422]
