import sqlite3
import random
from datetime import datetime
from typing import Optional, List, Dict, Any
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "awaazsetu.db"

def get_connection():
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS complaints (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        location TEXT NOT NULL,
        department TEXT NOT NULL,
        urgency TEXT NOT NULL,
        days_unresolved INTEGER,
        status TEXT NOT NULL DEFAULT 'Registered',
        created_at TEXT NOT NULL,
        confirmed INTEGER NOT NULL DEFAULT 1,
        notice TEXT NOT NULL DEFAULT 'Saved in AwaazSetu. Not yet submitted to any government department.'
    )
    """)
    conn.commit()
    conn.close()

def generate_reference_id() -> str:
    today_str = datetime.now().strftime("%Y%m%d")
    random_code = random.randint(1000, 9999)
    return f"AWS-{today_str}-{random_code}"

def create_complaint(data: dict) -> dict:
    if not data.get("confirmed"):
        raise ValueError("Cannot persist complaint: Explicit confirmation is required (confirmed=True).")

    cid = generate_reference_id()
    now_iso = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    notice = "Saved in AwaazSetu. Not yet submitted to any government department."
    status = "Registered"

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO complaints (id, title, description, category, location, department, urgency, days_unresolved, status, created_at, confirmed, notice)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    """, (
        cid,
        data["title"],
        data["description"],
        data["category"],
        data["location"],
        data["suggested_department"],
        data.get("urgency", "Normal"),
        data.get("days_unresolved"),
        status,
        now_iso,
        notice
    ))
    conn.commit()
    conn.close()

    return get_complaint_by_id(cid)

def get_complaint_by_id(cid: str) -> Optional[dict]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM complaints WHERE id = ?", (cid,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return dict(row)
    return None

def get_all_complaints() -> List[dict]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM complaints ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def update_complaint_by_id(cid: str, updates: dict) -> Optional[dict]:
    conn = get_connection()
    cursor = conn.cursor()
    
    # Filter only provided non-null fields
    valid_fields = ["title", "description", "category", "location", "department", "urgency", "status"]
    fields_to_update = {k: v for k, v in updates.items() if k in valid_fields and v is not None}
    
    if not fields_to_update:
        conn.close()
        return get_complaint_by_id(cid)

    set_clause = ", ".join([f"{k} = ?" for k in fields_to_update.keys()])
    values = list(fields_to_update.values()) + [cid]

    cursor.execute(f"UPDATE complaints SET {set_clause} WHERE id = ?", values)
    conn.commit()
    conn.close()

    return get_complaint_by_id(cid)
