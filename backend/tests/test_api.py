import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import init_db

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    init_db()

def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert "Saved in AwaazSetu" in data["disclaimer"]

def test_analyze_friendly_short_input_error():
    """Negative test: Empty or very short input returns a friendly 400 error."""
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
    """Database persistence strictly enforces confirmed=True."""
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

def test_persistence_and_patch_lifecycle():
    """Complete lifecycle: Register (confirmed=True) -> Fetch -> PATCH update."""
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
    assert created_data["location"] == "Sector 14, Lajpat Nagar"

    # Fetch list
    list_res = client.get("/api/complaints")
    assert list_res.status_code == 200
    ids = [c["id"] for c in list_res.json()]
    assert cid in ids

    # PATCH edit (e.g. status change or location update)
    patch_res = client.patch(f"/api/complaints/{cid}", json={
        "status": "Under Review",
        "location": "Sector 14 Block C, Lajpat Nagar"
    })
    assert patch_res.status_code == 200
    patched_data = patch_res.json()
    assert patched_data["status"] == "Under Review"
    assert patched_data["location"] == "Sector 14 Block C, Lajpat Nagar"
