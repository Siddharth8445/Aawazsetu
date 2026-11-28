import re
from typing import Optional, Dict, Any, List, Tuple
from app.schemas import ComplaintAnalysisResponse

# Canonical 5 Civic Categories
CAT_GARBAGE = "Garbage collection"
CAT_ROADS = "Potholes/roads"
CAT_STREETLIGHT = "Streetlight"
CAT_WATER = "Water leakage"
CAT_DRAINAGE = "Drainage/sanitation"
CAT_UNCLASSIFIED = "General civic grievance"

DEPARTMENT_MAP = {
    CAT_GARBAGE: "Department of Municipal Solid Waste Management",
    CAT_ROADS: "Public Works Department (PWD) / Road Infrastructure",
    CAT_STREETLIGHT: "Municipal Street Lighting & Electrical Division",
    CAT_WATER: "Municipal Water Supply & Jal Board",
    CAT_DRAINAGE: "Sanitation & Stormwater Drainage Board",
    CAT_UNCLASSIFIED: "Municipal Corporation Grievance Cell",
}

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
            r"पानी का रिसाव", r"पानी लीक", r"पाइप फटा", r"पाइप लीक", r"जल रिसाव", r"पानी बह रहा", r"नल", r"पाइप"
        ],
        "roman": [
            r"\bpaani\s*leak\b", r"\bpani\s*leak\b", r"\bpipe\s*leak\b", r"\bpipe\s*phuta\b",
            r"\bpipe\s*phat\b", r"\bburst\s*pipe\b", r"\bwater\s*leak\b", r"\bwater\s*leakage\b",
            r"\bjal\s*board\b", r"\bdrinking\s*water\b", r"\bwater\s*supply\b"
        ],
    },
    CAT_DRAINAGE: {
        "devanagari": [
            r"नाली", r"सीवर", r"गटर", r"नाली जाम", r"गंदा पानी", r"जलभराव", r"नाला"
        ],
        "roman": [
            r"\bnaali\b", r"\bnali\b", r"\bgutter\b", r"\bsewer\b", r"\bsewage\b",
            r"\bdrain\b", r"\bdrainage\b", r"\bganda\s*paani\b", r"\bwater\s*logging\b",
            r"\bnaala\b", r"\bnala\b", r"\bsewage\s*overflow\b"
        ],
    },
}

HINDI_NUM_WORDS = {
    "ek": 1, "do": 2, "teen": 3, "char": 4, "chaar": 4, "panch": 5, "paanch": 5,
    "chhe": 6, "che": 6, "saat": 7, "aath": 8, "nau": 9, "das": 10,
    "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "छह": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10,
    "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10
}

HIGH_URGENCY_CUES = [
    (r"\baccident\b", "High accident risk reported"),
    (r"\binjur(y|ies|ed)\b", "Personal injury risk reported"),
    (r"\bchot\b", "Risk of injury / accident"),
    (r"\bdurghatna\b", "Accident hazard"),
    (r"दुर्घटना", "Accident hazard"),
    (r"चोट", "Injury hazard"),
    (r"\bdeep\b", "Deep structural road hazard"),
    (r"\bgehra\b", "Deep road hazard"),
    (r"गहरा", "Deep road hazard"),
    (r"\bdangerous\b", "Explicit safety hazard"),
    (r"\bkhatarnak\b", "Explicit safety hazard"),
    (r"खतरनाक", "Explicit safety hazard"),
    (r"\b(blocking|gate|entrance|entry|emergency)\s+([a-zA-Z\s]{0,20})\b(hospital|school|clinic)\b", "Hazard directly blocking emergency/hospital/school entrance"),
    (r"\b(hospital|school|clinic)\s+(ke\s*(gate|samne|andar|entry)|par|mein|entrance|gate|emergency)\b", "Hazard directly at hospital/school gate/entrance"),
    (r"(अस्पताल|स्कूल)\s*(के\s*(गेट|सामने|अंदर)|पर|में|प्रवेश|इमरजेंसी)", "Hazard directly at hospital/school entrance"),
    (r"\bburst\s*pipe\b", "High volume burst pipeline hazard"),
    (r"\bpipe\s*phat\b", "High volume burst pipeline hazard"),
    (r"पाइप\s*फटा", "High volume burst pipeline hazard"),
    (r"\bsewage\s*overflow\b", "Hazardous sewage overflow"),
    (r"\boverflowing\s*sewage\b", "Hazardous sewage overflow"),
    (r"\blive\s*wire\b", "Severe electrocution hazard (live wire)"),
    (r"\bsparking\b", "Electrical fire hazard"),
    (r"\bopen\s*manhole\b", "Extreme fall hazard (open manhole)"),
    (r"\bkhula\s*manhole\b", "Extreme fall hazard (open manhole)"),
    (r"खुला\s*मैनहोल", "Extreme fall hazard (open manhole)"),
    (r"करंट", "Electrocution hazard")
]

def detect_script(text: str) -> str:
    devanagari_chars = len(re.findall(r'[\u0900-\u097F]', text))
    latin_chars = len(re.findall(r'[A-Za-z]', text))
    if devanagari_chars > latin_chars:
        return "devanagari"
    return "roman"

def extract_days(text: str) -> Optional[int]:
    text_lower = text.lower()
    
    m = re.search(r'(\d+)\s*(days?|din|दिन)', text_lower)
    if m:
        return int(m.group(1))

    for word, num in HINDI_NUM_WORDS.items():
        pattern = rf'(?:^|\s){re.escape(word)}(?:\s+)(days?|din|दिन|se|से)'
        if re.search(pattern, text_lower):
            return num

    if re.search(r'\b(ek|one|1)\s*(week|hafta|हफ्ता)\b', text_lower):
        return 7
    if re.search(r'\b(do|two|2)\s*(weeks?|hafte|हफ्ते)\b', text_lower):
        return 14

    return None

def normalize_location(loc_str: str) -> str:
    """
    Normalizes spacing after commas and title-cases words.
    E.g. 'shahdara,delhi' -> 'Shahdara, Delhi'
    'sector 62, noida' -> 'Sector 62, Noida'
    """
    if not loc_str:
        return loc_str
    cleaned = re.sub(r'\s*,\s*', ', ', loc_str.strip())
    # Capitalize each word properly while keeping existing casing or numbers intact
    words = cleaned.split(' ')
    capitalized = []
    for w in words:
        if w.startswith(','):
            capitalized.append(',' + w[1:].capitalize())
        else:
            capitalized.append(w.capitalize() if w.islower() else w)
    result = " ".join(capitalized)
    result = re.sub(r'\s*,\s*', ', ', result)
    return result.strip()

def extract_location(text: str) -> Tuple[Optional[str], bool]:
    """
    Extracts ONLY actionable named locations (e.g. Sector 62, Noida, Lajpat Nagar, Metro Station).
    Relative phrases like 'near my residential society', 'near my house', 'in my area',
    or 'mere sector mein' without a specific identifier are treated as MISSING/relative.
    Returns (named_location_or_None, is_missing_or_relative).
    """
    text_clean = text.strip()
    text_lower = text_clean.lower()

    # Rule 1: Purely relative phrases without named entities
    relative_non_actionable = [
        r'^\s*near\s+my\s+(residential\s+)?(society|house|home|colony|area|building|flat)\s*$',
        r'^\s*mere\s+(area|sector|ilake|mohalle|ghar|colony|society)\s+(mein|ke\s+paas|me)\s*$',
        r'^\s*मेरे\s+(इलाके|क्षेत्र|सेक्टर|मोहल्ले|घर|सोसायटी)\s+(में|के\s+पास)\s*$',
        r'^\s*हमारे\s+(इलाके|क्षेत्र|सेक्टर|मोहल्ले|घर)\s+(में|के\s+पास)\s*$',
        r'^\s*in\s+my\s+(area|colony|society|neighborhood|locality)\s*$',
        r'^\s*near\s+here\s*$',
        r'^\s*yahan\s+paas\s+mein\s*$'
    ]
    if any(re.search(pat, text_lower) for pat in relative_non_actionable):
        return None, True

    # Rule 2: Sector with number + optional City/Nagar (e.g. 'Sector 62, Noida', 'Sector 14', 'सेक्टर 15')
    named_sector_city = re.search(
        r'\b(sector\s*\d+(\s*,\s*[a-zA-Z\u0900-\u097F]{3,20})?|सेक्टर\s*\d+(\s*,\s*[a-zA-Z\u0900-\u097F]{3,20})?|block\s*[a-zA-Z0-9]+|ब्लॉक\s*[a-zA-Z0-9]+|pocket\s*\d+)\b',
        text_clean, re.IGNORECASE
    )
    if named_sector_city:
        return normalize_location(named_sector_city.group(0).strip()), False

    # Rule 3: Named Colony / Nagar / Vihar / Enclave / Marg (e.g. Lajpat Nagar, Mayur Vihar, Indirapuram)
    named_locality = re.search(
        r'\b([A-Za-z\u0900-\u097F]{3,20}\s+(?:nagar|vihar|enclave|colony|extension|marg|kunj))\b',
        text_clean, re.IGNORECASE
    )
    if named_locality:
        matched = named_locality.group(0).strip()
        if not re.search(r'\b(my|mere|residential|apni)\b', matched, re.IGNORECASE):
            return normalize_location(matched), False

    # Rule 4: Named Landmark (e.g. Apollo Hospital, Metro Station, Shiv Mandir, City Market)
    named_landmark = re.search(
        r'\b([a-zA-Z\u0900-\u097F]{3,25}\s+(?:metro(?:\s*station)?|hospital|clinic|mandir|temple|school|college|park|flyover|railway\s*station))\b',
        text_clean, re.IGNORECASE
    )
    if named_landmark:
        matched = named_landmark.group(0).strip()
        if not re.search(r'\b(my|mere|our|residential)\b', matched, re.IGNORECASE):
            return normalize_location(matched), False

    # Rule 5: Specific 'near <NamedPlace>' or '<NamedPlace> ke paas' (e.g. 'Apollo Hospital ke paas', 'near Metro')
    near_pattern_1 = re.search(r'\b(near|के\s+पास|ke\s+paas)\s+([A-Z][a-zA-Z0-9\s,]{2,30})\b', text_clean)
    if near_pattern_1:
        target = near_pattern_1.group(2).strip()
        if not re.search(r'\b(my|mere|our|residential|house|society|colony|area)\b', target, re.IGNORECASE):
            return normalize_location(f"{near_pattern_1.group(1)} {target}"), False

    near_pattern_2 = re.search(r'\b([A-Z][a-zA-Z0-9\s,]{2,30})\s+(ke\s+paas|के\s+पास)\b', text_clean)
    if near_pattern_2:
        target = near_pattern_2.group(1).strip()
        if not re.search(r'\b(my|mere|our|residential|house|society|colony|area)\b', target, re.IGNORECASE):
            return normalize_location(f"{target} {near_pattern_2.group(2)}"), False

    # Rule 6: Explicit comma-separated city/area (e.g. 'shahdara,delhi' or 'Shahdara, Delhi')
    city_pair = re.search(r'\b([A-Za-z\u0900-\u097F]{3,20}\s*,\s*[A-Za-z\u0900-\u097F]{3,20})\b', text_clean)
    if city_pair:
        matched = city_pair.group(0).strip()
        if not re.search(r'\b(my|mere|our|residential)\b', matched, re.IGNORECASE):
            return normalize_location(matched), False

    return None, True

def classify_text(text: str, language_pref: str = "hinglish") -> ComplaintAnalysisResponse:
    clean_text = text.strip()
    script = detect_script(clean_text)
    lower_text = clean_text.lower()

    # 1. Match category scores
    scores: Dict[str, float] = {cat: 0.0 for cat in CATEGORY_RULES.keys()}
    
    for cat, rules in CATEGORY_RULES.items():
        for pat in rules["devanagari"]:
            if re.search(pat, clean_text):
                scores[cat] += 1.5
        for pat in rules["roman"]:
            if re.search(pat, lower_text):
                scores[cat] += 1.0

    matched_cats = [(cat, score) for cat, score in scores.items() if score > 0]
    matched_cats.sort(key=lambda x: x[1], reverse=True)

    # 2. Check for Ambiguity
    is_ambiguous = False
    candidate_categories: List[str] = []
    
    if len(matched_cats) >= 2 and matched_cats[0][1] >= 1.0 and matched_cats[1][1] >= 1.0:
        is_ambiguous = True
        candidate_categories = [matched_cats[0][0], matched_cats[1][0]]

    # 3. Unrelated / Zero Match
    requires_category_selection = False
    if not matched_cats or matched_cats[0][1] == 0:
        category = CAT_UNCLASSIFIED
        confidence = 0.0
        requires_category_selection = True
    else:
        category = matched_cats[0][0]
        confidence = min(0.95, 0.65 + (matched_cats[0][1] * 0.10))

    department = DEPARTMENT_MAP.get(category, DEPARTMENT_MAP[CAT_UNCLASSIFIED])

    # 4. Extract Days
    days = extract_days(clean_text)

    # 5. Urgency: Factual safety cues ONLY (Normal or High)
    urgency = "Normal"
    urgency_reason = None
    
    for cue_pat, cue_reason in HIGH_URGENCY_CUES:
        if re.search(cue_pat, lower_text) or re.search(cue_pat, clean_text):
            urgency = "High"
            urgency_reason = cue_reason
            break

    # 6. Location Extraction
    location, is_missing_or_relative = extract_location(clean_text)

    missing_fields: List[str] = []
    requires_followup = False
    follow_up_prompt = None

    if is_ambiguous:
        requires_followup = True
        if script == "devanagari":
            follow_up_prompt = f"आपने दो समस्याओं का उल्लेख किया है: {candidate_categories[0]} और {candidate_categories[1]}। आप पहले कौन सी शिकायत दर्ज करना चाहते हैं?"
        elif language_pref == "english":
            follow_up_prompt = f"You mentioned two issues: {candidate_categories[0]} and {candidate_categories[1]}. Which one would you like to register first?"
        else:
            follow_up_prompt = f"Aapne do samasyaon ka zikr kiya hai: {candidate_categories[0]} aur {candidate_categories[1]}. Aap pehle kaunsi complaint register karna chahte hain?"
    elif requires_category_selection:
        requires_followup = True
        if script == "devanagari":
            follow_up_prompt = "हम आपकी नागरिक समस्या स्पष्ट रूप से समझ नहीं पाए। कृपया नीचे दी गई श्रेणियों में से चुनें या अपनी समस्या दोबारा बताएं।"
        elif language_pref == "english":
            follow_up_prompt = "We could not match your issue with a civic category. Please select a category below or describe your civic problem again."
        else:
            follow_up_prompt = "Hum aapki civic problem samajh nahi paaye. Kripya category select karein ya apni samasya dobara batayein."
    elif is_missing_or_relative or not location:
        missing_fields.append("location")
        requires_followup = True
        if script == "devanagari":
            follow_up_prompt = "समझ गया। आपका क्षेत्र/सेक्टर और नजदीकी लैंडमार्क क्या है?"
        elif language_pref == "english":
            follow_up_prompt = "Understood. Could you please specify your exact sector, area, or nearest landmark?"
        else:
            follow_up_prompt = "Samajh gaya. Aapka area aur nearest landmark kya hai?"

    # 7. Title Generation
    if script == "devanagari":
        titles = {
            CAT_GARBAGE: "कचरा उठाने की समस्या",
            CAT_ROADS: "सड़क / गड्ढे की मरम्मत",
            CAT_STREETLIGHT: "स्ट्रीट लाइट बंद / खराब",
            CAT_WATER: "पानी की पाइप लीकेज",
            CAT_DRAINAGE: "नाली / सीवर जाम की शिकायत",
            CAT_UNCLASSIFIED: "नागरिक समस्या शिकायत"
        }
    else:
        titles = {
            CAT_GARBAGE: "Garbage collection issue",
            CAT_ROADS: "Road repair & pothole complaint",
            CAT_STREETLIGHT: "Streetlight not working",
            CAT_WATER: "Water pipeline leakage",
            CAT_DRAINAGE: "Drainage / sewage blockage",
            CAT_UNCLASSIFIED: "Civic service complaint"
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
        urgency_reason=urgency_reason,
        confidence=round(confidence, 2),
        days_unresolved=days,
        missing_fields=missing_fields,
        follow_up_prompt=follow_up_prompt,
        requires_followup=requires_followup,
        requires_category_selection=requires_category_selection,
        is_ambiguous=is_ambiguous,
        candidate_categories=candidate_categories,
        detected_script=script
    )
