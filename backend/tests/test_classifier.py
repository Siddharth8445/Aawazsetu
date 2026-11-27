import pytest
from app.classifier import (
    classify_text,
    CAT_GARBAGE,
    CAT_ROADS,
    CAT_STREETLIGHT,
    CAT_WATER,
    CAT_DRAINAGE
)

def test_case_a_garbage():
    """Case A: 'Mere area mein teen din se kooda nahi uthaya gaya hai.'"""
    text = "Mere area mein teen din se kooda nahi uthaya gaya hai."
    res = classify_text(text, language_pref="hinglish")
    assert res.category == CAT_GARBAGE
    assert res.days_unresolved == 3
    assert res.requires_followup is True
    assert "location" in res.missing_fields
    assert "Samajh gaya. Aapka area" in res.follow_up_prompt

def test_case_b_streetlight():
    """Case B: 'Mere sector mein street light five days se kaam nahi kar rahi hai.'"""
    text = "Mere sector mein street light five days se kaam nahi kar rahi hai."
    res = classify_text(text, language_pref="hinglish")
    assert res.category == CAT_STREETLIGHT
    assert res.days_unresolved == 5
    assert res.urgency == "High"
    assert res.requires_followup is True
    assert "location" in res.missing_fields

def test_case_c_pothole():
    """Case C: 'There is a large pothole near my residential society.'"""
    text = "There is a large pothole near my residential society."
    res = classify_text(text, language_pref="english")
    assert res.category == CAT_ROADS
    assert res.urgency == "High"
    assert res.location is not None
    assert "residential society" in res.location.lower()
    assert res.requires_followup is False

def test_devanagari_garbage():
    """Devanagari Hindi: 'मेरे इलाके में तीन दिन से कूड़ा नहीं उठाया गया है।'"""
    text = "मेरे इलाके में तीन दिन से कूड़ा नहीं उठाया गया है।"
    res = classify_text(text, language_pref="hindi")
    assert res.category == CAT_GARBAGE
    assert res.detected_script == "devanagari"
    assert res.days_unresolved == 3
    assert res.requires_followup is True
    assert "समझ गया" in res.follow_up_prompt

def test_devanagari_pothole():
    text = "सड़क पर गहरा गड्ढा है पास में दुर्घटना हो सकती है।"
    res = classify_text(text, language_pref="hindi")
    assert res.category == CAT_ROADS
    assert res.urgency == "High"

def test_devanagari_water_leak():
    text = "सेक्टर 14 में पानी का रिसाव हो रहा है और पाइप फटा हुआ है।"
    res = classify_text(text, language_pref="hindi")
    assert res.category == CAT_WATER
    assert res.location is not None
    assert "सेक्टर 14" in res.location

def test_devanagari_drainage():
    text = "नाली जाम है और गंदा पानी रोड पर भर गया है।"
    res = classify_text(text, language_pref="hindi")
    assert res.category == CAT_DRAINAGE
