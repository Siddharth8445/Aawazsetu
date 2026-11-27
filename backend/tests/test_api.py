import pytest
import os
from fastapi.testclient import TestClient
from app.main import app
from app.database import init_db

@pytest.fixture(autouse=True)
def setup_temp_db(tmp_path, monkeypatch):
    """Fix 4: Ensure pytest always uses an isolated temporary DB, NEVER awaazsetu.db!"""
    temp_db = tmp_path / "test_awaazsetu.db"
    monkeypatch.setenv("AAWAZSETU_DB_PATH", str(temp_db))
    init_db()
    yield

client = TestClient(app)

def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert "Saved in AwaazSetu" in data["disclaimer"]

def test_analyze_friendly_short_input_error():
    res = client.post("/api/complaints/analyze", json={"text": "hi"})
    assert res.status_code == 400
    assert "kam se kam 5 akshar" in res.json()["detail"]

def test_analyze_case_a():
    payload = {
        "text": "Mere area mein teen din se kooda nahi uthaya gaya hai.",
        "language": "hinglish"
    }
    res = client.post("/api/complaints/analyze", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["category"] == "Garbage collection"
    assert data["days_unresolved"] == 3
    assert data["urgency"] == "Normal"
    assert data["requires_followup"] is True
    assert "location" in data["missing_fields"]

def test_persistence_requires_confirmation():
    payload = {
        "confirmed": False,
        "title": "Pothole repair",
        "description": "Large pothole on road",
        "category": "Potholes/roads",
        "location": "Sector 14 near Metro",
        "suggested_department": "PWD"
    }
    res = client.post("/api/complaints", json=payload)
    assert res.status_code == 400
    assert "Explicit confirmation" in res.json()["detail"]

def test_fix6_unclassified_category_cannot_be_saved():
    """Fix 6: Unrelated/unclassified input cannot be saved without user choosing a canonical category."""
    payload = {
        "confirmed": True,
        "title": "Unclear issue",
        "description": "Aaj mausam accha hai",
        "category": "General civic grievance",
        "location": "Sector 14",
        "suggested_department": "Municipal Corporation Grievance Cell"
    }
    res = client.post("/api/complaints", json=payload)
    assert res.status_code == 400
    assert "Cannot save unclassified grievance" in res.json()["detail"]

def test_persistence_and_patch_lifecycle():
    """Complete flow: Register confirmed -> Fetch list -> PATCH update with citizen status."""
    create_payload = {
        "confirmed": True,
        "title": "Road pothole repair",
        "description": "There is a deep pothole near the primary school",
        "category": "Potholes/roads",
        "location": "Sector 14, Lajpat Nagar",
        "suggested_department": "Public Works Department",
        "urgency": "High",
        "days_unresolved": 4
    }
    create_res = client.post("/api/complaints", json=create_payload)
    assert create_res.status_code == 201
    created_data = create_res.json()
    cid = created_data["id"]
    assert cid.startswith("AWS-")
    assert created_data["status"] == "Registered"

    # Fetch list
    list_res = client.get("/api/complaints")
    assert list_res.status_code == 200
    ids = [c["id"] for c in list_res.json()]
    assert cid in ids

    # Citizen-owned status PATCH: "Details edited"
    patch_res = client.patch(f"/api/complaints/{cid}", json={
        "status": "Details edited",
        "location": "Sector 14 Block C, Lajpat Nagar"
    })
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "Details edited"
    assert patch_res.json()["location"] == "Sector 14 Block C, Lajpat Nagar"

    # Citizen-owned status PATCH: "Withdrawn by citizen"
    withdraw_res = client.patch(f"/api/complaints/{cid}", json={
        "status": "Withdrawn by citizen"
    })
    assert withdraw_res.status_code == 200
    assert withdraw_res.json()["status"] == "Withdrawn by citizen"
