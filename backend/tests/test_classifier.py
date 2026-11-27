import pytest
from app.classifier import (
    classify_text,
    extract_location,
    CAT_GARBAGE,
    CAT_ROADS,
    CAT_STREETLIGHT,
    CAT_WATER,
    CAT_DRAINAGE,
    CAT_UNCLASSIFIED
)

def test_case_a_garbage():
    """Case A: 'Mere area mein teen din se kooda nahi uthaya gaya hai.'"""
    text = "Mere area mein teen din se kooda nahi uthaya gaya hai."
    res = classify_text(text, language_pref="hinglish")
    assert res.category == CAT_GARBAGE
    assert res.days_unresolved == 3
    assert res.urgency == "Normal"
    assert res.requires_followup is True
    assert "location" in res.missing_fields
    assert "Samajh gaya. Aapka area" in res.follow_up_prompt

def test_case_b_streetlight():
    """Case B: 'Mere sector mein street light five days se kaam nahi kar rahi hai.'"""
    text = "Mere sector mein street light five days se kaam nahi kar rahi hai."
    res = classify_text(text, language_pref="hinglish")
    assert res.category == CAT_STREETLIGHT
    assert res.days_unresolved == 5
    assert res.urgency == "Normal"
    assert res.requires_followup is True
    assert "location" in res.missing_fields

def test_case_c_pothole_relative_location_must_followup():
    """Case C: 'There is a large pothole near my residential society.'"""
    text = "There is a large pothole near my residential society."
    res = classify_text(text, language_pref="english")
    assert res.category == CAT_ROADS
    assert res.location is None  # Relative phrase without named entity rejected
    assert res.requires_followup is True
    assert "location" in res.missing_fields

def test_fix1_hospital_landmark_is_not_high_urgency():
    """Fix 1: 'Apollo Hospital ke paas kooda nahi uthaya gaya hai' must NOT be High urgency."""
    text = "Apollo Hospital ke paas kooda nahi uthaya gaya hai."
    res = classify_text(text, language_pref="hinglish")
    assert res.category == CAT_GARBAGE
    assert res.urgency == "Normal"  # Landmark only -> Normal urgency
    assert res.location is not None
    assert "Apollo Hospital" in res.location

def test_fix1_hazard_directly_at_hospital_gate_is_high_urgency():
    """Fix 1: Hazard blocking hospital gate IS High urgency."""
    text = "Hospital ke gate par kooda pada hai ambulance block ho rahi hai."
    res = classify_text(text, language_pref="hinglish")
    assert res.category == CAT_GARBAGE
    assert res.urgency == "High"
    assert "gate" in res.urgency_reason.lower() or "entrance" in res.urgency_reason.lower()

def test_fix7_sector62_noida_fills_location():
    """Fix 7: 'Sector 62, Noida, market ke paas.' fills location without losing details."""
    loc, missing = extract_location("Sector 62, Noida, market ke paas.")
    assert missing is False
    assert "Sector 62" in loc

def test_explicit_safety_hazard_triggers_high_urgency():
    """Safety cues (deep pothole, accident, live wire, open manhole) trigger High."""
    text = "There is a deep pothole on road with risk of serious accident."
    res = classify_text(text, language_pref="english")
    assert res.category == CAT_ROADS
    assert res.urgency == "High"

def test_unrelated_input_no_forced_category():
    text = "Aaj mausam bahut accha hai aur dhoop nikli hai."
    res = classify_text(text, language_pref="hinglish")
    assert res.category == CAT_UNCLASSIFIED
    assert res.confidence == 0.0
    assert res.requires_category_selection is True

def test_contradictory_two_categories_sentence():
    text = "Sadak par gaddha hai aur wahan kooda bhi pada hua hai."
    res = classify_text(text, language_pref="hinglish")
    assert res.is_ambiguous is True
    assert len(res.candidate_categories) >= 2
    assert CAT_ROADS in res.candidate_categories
    assert CAT_GARBAGE in res.candidate_categories

def test_devanagari_case_a():
    text = "मेरे इलाके में तीन दिन से कूड़ा नहीं उठाया गया है।"
    res = classify_text(text, language_pref="hindi")
    assert res.category == CAT_GARBAGE
    assert res.detected_script == "devanagari"
    assert res.days_unresolved == 3
    assert res.requires_followup is True
