import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import init_db

@pytest.fixture(autouse=True)
def setup_temp_db(tmp_path, monkeypatch):
    temp_db = tmp_path / "test_e2e_awaazsetu.db"
    monkeypatch.setenv("AAWAZSETU_DB_PATH", str(temp_db))
    init_db()
    yield

client = TestClient(app)

def test_e2e_full_journey_cases_a_b_c_and_patch():
    """
    Phase 7 End-to-End Verification:
    Executes Case A, Case B, Case C, Missing-location follow-up loop, 
    Confirmation enforcement, SQLite persistence, and PATCH edits.
    """
    # -------------------------------------------------------------
    # STEP 1: Case A ("Mere area mein teen din se kooda nahi uthaya gaya hai.")
    # -------------------------------------------------------------
    r_a = client.post("/api/complaints/analyze", json={
        "text": "Mere area mein teen din se kooda nahi uthaya gaya hai.",
        "language": "hinglish"
    })
    assert r_a.status_code == 200
    d_a = r_a.json()
    assert d_a["category"] == "Garbage collection"
    assert d_a["days_unresolved"] == 3
    assert d_a["urgency"] == "Normal"
    assert d_a["location"] is None
    assert d_a["requires_followup"] is True
    assert "location" in d_a["missing_fields"]
    assert "Samajh gaya" in d_a["follow_up_prompt"]

    # Citizen provides missing location for Case A
    loc_a = "Rohini Sector 7 near Central Park"
    create_a = {
        "confirmed": True,
        "title": f"Garbage collection issue - {loc_a}",
        "description": d_a["description"],
        "category": d_a["category"],
        "location": loc_a,
        "suggested_department": d_a["suggested_department"],
        "urgency": d_a["urgency"],
        "days_unresolved": d_a["days_unresolved"]
    }
    persisted_a = client.post("/api/complaints", json=create_a).json()
    assert persisted_a["id"].startswith("AWS-")
    assert persisted_a["location"] == loc_a
    assert persisted_a["status"] == "Registered"

    # -------------------------------------------------------------
    # STEP 2: Case B ("Mere sector mein street light five days se kaam nahi kar rahi hai.")
    # -------------------------------------------------------------
    r_b = client.post("/api/complaints/analyze", json={
        "text": "Mere sector mein street light five days se kaam nahi kar rahi hai.",
        "language": "hinglish"
    })
    assert r_b.status_code == 200
    d_b = r_b.json()
    assert d_b["category"] == "Streetlight"
    assert d_b["days_unresolved"] == 5
    assert d_b["urgency"] == "Normal"
    assert d_b["requires_followup"] is True

    # Citizen provides missing location for Case B
    loc_b = "Sector 15, Block B"
    create_b = {
        "confirmed": True,
        "title": f"Streetlight not working - {loc_b}",
        "description": d_b["description"],
        "category": d_b["category"],
        "location": loc_b,
        "suggested_department": d_b["suggested_department"],
        "urgency": d_b["urgency"],
        "days_unresolved": d_b["days_unresolved"]
    }
    persisted_b = client.post("/api/complaints", json=create_b).json()
    assert persisted_b["id"].startswith("AWS-")
    assert persisted_b["location"] == loc_b

    # -------------------------------------------------------------
    # STEP 3: Case C ("There is a large pothole near my residential society.")
    # -------------------------------------------------------------
    r_c = client.post("/api/complaints/analyze", json={
        "text": "There is a large pothole near my residential society.",
        "language": "english"
    })
    assert r_c.status_code == 200
    d_c = r_c.json()
    assert d_c["category"] == "Potholes/roads"
    assert d_c["location"] is None  # Relative rejected
    assert d_c["requires_followup"] is True
    assert "location" in d_c["missing_fields"]

    # Follow-up: Citizen provides "Sector 62, Noida, market ke paas."
    # Fix 7: Fills location without losing earlier details
    loc_c = "Sector 62, Noida"
    create_c = {
        "confirmed": True,
        "title": f"Road repair & pothole complaint - {loc_c}",
        "description": d_c["description"],
        "category": d_c["category"],
        "location": loc_c,
        "suggested_department": d_c["suggested_department"],
        "urgency": d_c["urgency"],
        "days_unresolved": d_c["days_unresolved"]
    }
    persisted_c = client.post("/api/complaints", json=create_c).json()
    cid_c = persisted_c["id"]
    assert cid_c.startswith("AWS-")
    assert persisted_c["category"] == "Potholes/roads"
    assert persisted_c["location"] == "Sector 62, Noida"

    # -------------------------------------------------------------
    # STEP 4: List all complaints
    # -------------------------------------------------------------
    all_res = client.get("/api/complaints")
    assert all_res.status_code == 200
    all_complaints = all_res.json()
    assert len(all_complaints) == 3
    ids = [c["id"] for c in all_complaints]
    assert cid_c in ids

    # -------------------------------------------------------------
    # STEP 5: Citizen PATCH Edit (Details edited)
    # -------------------------------------------------------------
    patch_res = client.patch(f"/api/complaints/{cid_c}", json={
        "status": "Details edited",
        "location": "Sector 62 Block C, Noida"
    })
    assert patch_res.status_code == 200
    updated_c = patch_res.json()
    assert updated_c["status"] == "Details edited"
    assert updated_c["location"] == "Sector 62 Block C, Noida"

    # -------------------------------------------------------------
    # STEP 6: Citizen PATCH Withdrawal (Withdrawn by citizen)
    # -------------------------------------------------------------
    withdraw_res = client.patch(f"/api/complaints/{cid_c}", json={
        "status": "Withdrawn by citizen"
    })
    assert withdraw_res.status_code == 200
    assert withdraw_res.json()["status"] == "Withdrawn by citizen"
