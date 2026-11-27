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
    assert res.urgency == "Normal"  # Duration is a factual attribute, not artificial High
    assert res.requires_followup is True
    assert "location" in res.missing_fields
    assert "Samajh gaya. Aapka area" in res.follow_up_prompt

def test_case_b_streetlight():
    """Case B: 'Mere sector mein street light five days se kaam nahi kar rahi hai.'"""
    text = "Mere sector mein street light five days se kaam nahi kar rahi hai."
    res = classify_text(text, language_pref="hinglish")
    assert res.category == CAT_STREETLIGHT
    assert res.days_unresolved == 5
    assert res.urgency == "Normal"  # 5 days is shown as plain fact
    assert res.requires_followup is True
    assert "location" in res.missing_fields

def test_case_c_pothole_relative_location_must_followup():
    """Case C: 'There is a large pothole near my residential society.'"""
    # Fix 1: Relative phrases like 'near my residential society' are NOT actionable
    text = "There is a large pothole near my residential society."
    res = classify_text(text, language_pref="english")
    assert res.category == CAT_ROADS
    assert res.location is None  # Must NOT accept 'near my residential society'
    assert res.requires_followup is True
    assert "location" in res.missing_fields

def test_named_location_acceptance():
    """Named places (e.g., Sector 14, Lajpat Nagar, Metro Station) are accepted."""
    loc1, missing1 = extract_location("Sector 14 near Metro Station")
    assert missing1 is False
    assert "Sector 14" in loc1 or "Metro Station" in loc1

    loc2, missing2 = extract_location("Lajpat Nagar market road")
    assert missing2 is False
    assert "Lajpat Nagar" in loc2

def test_explicit_safety_hazard_triggers_high_urgency():
    """Fix 2: High urgency only for explicit safety cues (accident, deep, dangerous, school, hospital, burst pipe)."""
    text = "There is a deep pothole near the primary school, risk of serious accident."
    res = classify_text(text, language_pref="english")
    assert res.category == CAT_ROADS
    assert res.urgency == "High"
    assert res.urgency_reason is not None

def test_unrelated_input_no_forced_category():
    """Fix 3: Negative test - Unrelated conversation is not forced into civic categories."""
    text = "Aaj mausam bahut accha hai aur dhoop nikli hai."
    res = classify_text(text, language_pref="hinglish")
    assert res.category == CAT_UNCLASSIFIED
    assert res.confidence == 0.0
    assert res.requires_category_selection is True
    assert res.requires_followup is True

def test_contradictory_two_categories_sentence():
    """Fix 3: Ambiguous input with 2 categories asks user to clarify."""
    text = "Sadak par gaddha hai aur wahan kooda bhi pada hua hai."
    res = classify_text(text, language_pref="hinglish")
    assert res.is_ambiguous is True
    assert len(res.candidate_categories) >= 2
    assert CAT_ROADS in res.candidate_categories
    assert CAT_GARBAGE in res.candidate_categories
    assert "Aapne do samasyaon ka zikr kiya" in res.follow_up_prompt

def test_devanagari_case_a():
    text = "मेरे इलाके में तीन दिन से कूड़ा नहीं उठाया गया है।"
    res = classify_text(text, language_pref="hindi")
    assert res.category == CAT_GARBAGE
    assert res.detected_script == "devanagari"
    assert res.days_unresolved == 3
    assert res.requires_followup is True
    assert "समझ गया" in res.follow_up_prompt
