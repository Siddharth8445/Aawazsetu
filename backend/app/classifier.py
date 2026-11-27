import re
from typing import Optional, Dict, Any, List, Tuple
from app.schemas import ComplaintAnalysisResponse

# Canonical Civic Categories
CAT_GARBAGE = "Garbage collection"
CAT_ROADS = "Potholes/roads"
CAT_STREETLIGHT = "Streetlight"
CAT_WATER = "Water leakage"
CAT_DRAINAGE = "Drainage/sanitation"
CAT_OTHER = "General civic grievance"

DEPARTMENT_MAP = {
    CAT_GARBAGE: "Department of Municipal Solid Waste Management",
    CAT_ROADS: "Public Works Department (PWD) / Road Infrastructure",
    CAT_STREETLIGHT: "Municipal Street Lighting & Electrical Division",
    CAT_WATER: "Municipal Water Supply & Jal Board",
    CAT_DRAINAGE: "Sanitation & Stormwater Drainage Board",
    CAT_OTHER: "Municipal Corporation Grievance Cell",
}

# Lexicons for Devanagari and Romanized Hinglish/English
CATEGORY_RULES = {
    CAT_GARBAGE: {
        "devanagari": [
            r"कूड़ा", r"कचरा", r"सफाई", r"कूड़ेदान", r"डस्टबिन", r"गंदगी", r"कबाड़", r"कचरे", r"कूड़े"
        ],
        "roman": [
            r"\bkooda\b", r"\bkuda\b", r"\bkachra\b", r"\bkachda\b", r"\bsafai\b",
            r"\bgarbage\b", r"\btrash\b", r"\bwaste\b", r"\bdustbin\b", r"\bdump\b",
            r"\bgandagi\b", r"\bsweeping\b", r"\bcleanliness\b", r"\blitter\b"
        ],
    },
    CAT_ROADS: {
        "devanagari": [
            r"गड्ढा", r"गड्ढे", r"सड़क", r"टूटी सड़क", r"रोड", r"खड्डा", r"डामर", r"फुटपाथ"
        ],
        "roman": [
            r"\bgaddha\b", r"\bgaddhe\b", r"\bkhadda\b", r"\bsadak\b", r"\broad\b",
            r"\brods?\b", r"\bpothole\b", r"\bpotholes\b", r"\bbroken road\b",
            r"\bcrater\b", r"\btar\b", r"\bfootpath\b", r"\bpavement\b"
        ],
    },
    CAT_STREETLIGHT: {
        "devanagari": [
            r"स्ट्रीट लाइट", r"स्ट्रीटलाइट", r"बत्ती", r"बिजली का खंभा", r"लाइट खराब", r"अंधेरा", r"खंभा"
        ],
        "roman": [
            r"\bstreet\s*lights?\b", r"\bbatti\b", r"\blight\b", r"\bpole\b",
            r"\bandhera\b", r"\bdarkness\b", r"\blamp\s*post\b", r"\bbijli\b", r"\blights?\b"
        ],
    },
    CAT_WATER: {
        "devanagari": [
            r"पानी का रिसाव", r"पानी लीक", r"पाइप फटा", r"पाइप लीक", r"जल रिसाव", r"पानी बह रहा", r"नल"
        ],
        "roman": [
            r"\bpaani\s*leak\b", r"\bpani\s*leak\b", r"\bpipe\s*leak\b", r"\bpipe\s*phuta\b",
            r"\bwater\s*leak\b", r"\bwater\s*leakage\b", r"\bburst\s*pipe\b", r"\bjal\s*board\b",
            r"\bdrinking\s*water\b", r"\bwater\s*supply\b"
        ],
    },
    CAT_DRAINAGE: {
        "devanagari": [
            r"नाली", r"सीवर", r"गटर", r"नाली जाम", r"गंदा पानी", r"जलभराव", r"नाला"
        ],
        "roman": [
            r"\bnaali\b", r"\bnali\b", r"\bgutter\b", r"\bsewer\b", r"\bsewage\b",
            r"\bdrain\b", r"\bdrainage\b", r"\bganda\s*paani\b", r"\bwater\s*logging\b",
            r"\bnaala\b", r"\bnala\b", r"\boverflow\b"
        ],
    },
}

HINDI_NUM_WORDS = {
    "ek": 1, "do": 2, "teen": 3, "char": 4, "chaar": 4, "panch": 5, "paanch": 5,
    "chhe": 6, "che": 6, "saat": 7, "aath": 8, "nau": 9, "das": 10,
    "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "छह": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10,
    "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10
}

def detect_script(text: str) -> str:
    """Checks if text is predominantly Devanagari or Roman."""
    devanagari_chars = len(re.findall(r'[\u0900-\u097F]', text))
    latin_chars = len(re.findall(r'[A-Za-z]', text))
    if devanagari_chars > latin_chars:
        return "devanagari"
    return "roman"

def extract_days(text: str) -> Optional[int]:
    """Extracts duration of issue in days from Hindi, Hinglish, or English."""
    text_lower = text.lower()
    
    # 1. Regex digit + days/din/दिन
    m = re.search(r'(\d+)\s*(days?|din|दिन)', text_lower)
    if m:
        return int(m.group(1))

    # 2. Number words + days/din/दिन
    for word, num in HINDI_NUM_WORDS.items():
        # Use simple word match or unicode-friendly boundary
        pattern = rf'(?:^|\s){re.escape(word)}(?:\s+)(days?|din|दिन|se|से)'
        if re.search(pattern, text_lower):
            return num

    # 3. Weeks/Hafta
    if re.search(r'\b(ek|one|1)\s*(week|hafta|हफ्ता)\b', text_lower):
        return 7
    if re.search(r'\b(do|two|2)\s*(weeks?|hafte|हफ्ते)\b', text_lower):
        return 14

    return None

def extract_location(text: str) -> Tuple[Optional[str], bool]:
    """
    Returns (extracted_location, is_generic_or_missing).
    If user said 'mere area mein' or 'mere sector mein' without an actual identifier,
    we classify it as generic/missing so the assistant can politely follow up.
    """
    text_lower = text.lower().strip()
    
    # Explicit specific location patterns:
    # 'near my residential society', 'near metro station', 'sector 15', 'block B', etc.
    near_match = re.search(r'\b(near|ke\s+paas|के\s+पास)\s+([a-zA-Z0-9\s\u0900-\u097F]{3,40})', text, re.IGNORECASE)
    if near_match:
        loc = f"{near_match.group(1)} {near_match.group(2)}".strip()
        loc = re.sub(r'\s+(mein|me|hai|se|par|पर|में|है|से)$', '', loc, flags=re.IGNORECASE)
        return loc, False

    # Specific sector/block/society mention (e.g. 'sector 14', 'सेक्टर 14', 'block C')
    sector_match = re.search(r'\b(sector\s*\d+|सेक्टर\s*\d+|block\s*[a-zA-Z0-9]+|ब्लॉक\s*[a-zA-Z0-9]+)\b', text, re.IGNORECASE)
    if sector_match:
        return sector_match.group(0), False

    # Generic markers that LACK specifics:
    # "mere area mein", "mere sector mein", "mere mohalle mein", "in my area", "near my house"
    generic_patterns = [
        r'\bmere\s+area\b', r'\bmere\s+sector\b', r'\bmere\s+ilake\b', r'\bmy\s+area\b',
        r'मेरे\s+इलाके', r'मेरे\s+क्षेत्र', r'मेरे\s+सेक्टर', r'हमारे\s+क्षेत्र', r'हमारे\s+इलाके',
        r'\bhamare\s+area\b', r'\bmere\s+colony\b', r'\bmere\s+ghar\s+ke\s+paas\b'
    ]
    for gp in generic_patterns:
        if re.search(gp, text_lower):
            return None, True

    # Society mentions
    if re.search(r'\b(residential\s+society|housing\s+society)\b', text_lower):
        return "residential society", False

    # Landmark markers
    landmark_match = re.search(r'\b([a-zA-Z0-9\s]{3,20}\s+(colony|vihar|nagar|marg|road|enclave|market|bazar|chowk))\b', text, re.IGNORECASE)
    if landmark_match:
        return landmark_match.group(0).strip(), False

    return None, True

def classify_text(text: str, language_pref: str = "hinglish") -> ComplaintAnalysisResponse:
    """
    Deterministic hybrid civic classification and entity extraction.
    Works for Devanagari Hindi, Romanized Hinglish, and English.
    """
    clean_text = text.strip()
    script = detect_script(clean_text)
    lower_text = clean_text.lower()

    # 1. Match category
    scores: Dict[str, float] = {cat: 0.0 for cat in CATEGORY_RULES.keys()}
    
    for cat, rules in CATEGORY_RULES.items():
        # Match devanagari terms
        for pat in rules["devanagari"]:
            if re.search(pat, clean_text):
                scores[cat] += 1.5
        # Match roman terms
        for pat in rules["roman"]:
            if re.search(pat, lower_text):
                scores[cat] += 1.0

    # Pick highest scoring category
    best_cat = max(scores, key=lambda c: scores[c])
    best_score = scores[best_cat]

    if best_score > 0:
        category = best_cat
        confidence = min(0.95, 0.65 + (best_score * 0.10))
    else:
        category = CAT_OTHER
        confidence = 0.35

    department = DEPARTMENT_MAP.get(category, DEPARTMENT_MAP[CAT_OTHER])

    # 2. Extract Days
    days = extract_days(clean_text)

    # 3. Urgency Determination
    urgency = "Medium"
    high_urgency_terms = [
        "accident", "serious", "large pothole", "deep pothole", "overflow", "dengue",
        "live wire", "sparking", "khula manhole", "open manhole", "bada gaddha",
        "गहरा गड्ढा", "बड़ा गड्ढा", "खुला मैनहोल", "दुर्घटना", "करंट"
    ]
    if any(term in lower_text or term in clean_text for term in high_urgency_terms):
        urgency = "High"
    elif days is not None and days >= 4:
        urgency = "High"
    elif days is not None and days <= 1:
        urgency = "Low"

    # 4. Location Extraction
    location, is_generic_or_missing = extract_location(clean_text)

    missing_fields: List[str] = []
    requires_followup = False
    follow_up_prompt = None

    if is_generic_or_missing or not location:
        missing_fields.append("location")
        requires_followup = True
        if script == "devanagari":
            follow_up_prompt = "समझ गया। आपका क्षेत्र/सेक्टर और नजदीकी लैंडमार्क क्या है?"
        elif language_pref == "english":
            follow_up_prompt = "Understood. Could you please specify your exact area or nearest landmark?"
        else:
            follow_up_prompt = "Samajh gaya. Aapka area aur nearest landmark kya hai?"

    # 5. Generate Title
    if script == "devanagari":
        titles = {
            CAT_GARBAGE: "कचरा उठाने की समस्या",
            CAT_ROADS: "सड़क / गड्ढे की मरम्मत",
            CAT_STREETLIGHT: "स्ट्रीट लाइट बंद / खराब",
            CAT_WATER: "पानी की पाइप लीकेज",
            CAT_DRAINAGE: "नाली / सीवर जाम की शिकायत",
            CAT_OTHER: "नागरिक समस्या शिकायत"
        }
    else:
        titles = {
            CAT_GARBAGE: "Garbage collection issue",
            CAT_ROADS: "Road repair & pothole complaint",
            CAT_STREETLIGHT: "Streetlight not working",
            CAT_WATER: "Water pipeline leakage",
            CAT_DRAINAGE: "Drainage / sewage blockage",
            CAT_OTHER: "Civic service complaint"
        }
    title = titles.get(category, "Civic complaint")
    if location:
        title += f" - {location}"

    return ComplaintAnalysisResponse(
        category=category,
        title=title,
        description=clean_text,
        location=location,
        suggested_department=department,
        urgency=urgency,
        confidence=round(confidence, 2),
        days_unresolved=days,
        missing_fields=missing_fields,
        follow_up_prompt=follow_up_prompt,
        requires_followup=requires_followup,
        detected_script=script
    )
