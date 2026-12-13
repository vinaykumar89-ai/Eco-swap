import json
import logging
import math
import os
import random
import sqlite3
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from valuation import estimate_fair_value

logger = logging.getLogger("ecoswap.api")

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

DB_PATH = Path(os.getenv("DATABASE_PATH", str(BASE_DIR / "vtu_ecoswap.db")))
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", str(BASE_DIR / "uploads")))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="EcoSwap API", version="2.0")

raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip() and o.strip() != "*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn

def _ensure_columns(c: sqlite3.Cursor, table: str, columns: List[tuple]) -> None:
    existing = {row[1] for row in c.execute(f"PRAGMA table_info({table})").fetchall()}
    for col_name, col_def in columns:
        if col_name not in existing:
            c.execute(f"ALTER TABLE {table} ADD COLUMN {col_name} {col_def}")

def init_db() -> None:
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute('''CREATE TABLE IF NOT EXISTS users (
                     user_id INTEGER PRIMARY KEY AUTOINCREMENT,
                     username TEXT,
                     email TEXT UNIQUE,
                     password TEXT,
                     state TEXT,
                     city TEXT,
                     university TEXT,
                     college TEXT,
                     course TEXT,
                     semester INTEGER,
                     hostel TEXT,
                     eco_credits INTEGER DEFAULT 50,
                     swaps_completed INTEGER DEFAULT 0,
                     co2_saved REAL DEFAULT 12.5,
                     total_value REAL DEFAULT 450,
                     is_active INTEGER DEFAULT 1,
                     rating REAL DEFAULT 5.0)''')

        c.execute('''CREATE TABLE IF NOT EXISTS items (
                     id INTEGER PRIMARY KEY AUTOINCREMENT,
                     user_id INTEGER,
                     owner_id INTEGER,
                     title TEXT,
                     category TEXT,
                     sub_category TEXT DEFAULT '',
                     condition_grade TEXT DEFAULT 'Gently Used',
                     estimated_value REAL DEFAULT 0.0,
                     looking_for TEXT DEFAULT '',
                     course_code TEXT DEFAULT '',
                     listing_type TEXT DEFAULT 'Swap/Sell',
                     status TEXT DEFAULT 'active',
                     location TEXT DEFAULT 'On-Campus',
                     age TEXT DEFAULT 'N/A',
                     condition TEXT DEFAULT 'Gently Used',
                     condition_report TEXT DEFAULT '',
                     original_price INTEGER DEFAULT 0,
                     estimated_price INTEGER DEFAULT 0,
                     pricing_justification TEXT DEFAULT '',
                     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                     expires_at DATETIME)''')

        c.execute('''CREATE TABLE IF NOT EXISTS swap_requests (
                     id INTEGER PRIMARY KEY AUTOINCREMENT,
                     sender_id INTEGER,
                     target_item_id INTEGER,
                     offered_item_ids TEXT DEFAULT '[]',
                     cash_adjustment REAL DEFAULT 0.0,
                     eco_credits_adjustment REAL DEFAULT 0.0,
                     meetup_spot TEXT,
                     meetup_time TEXT,
                     status TEXT DEFAULT 'pending',
                     rejection_note TEXT DEFAULT '',
                     otp TEXT,
                     otp_expires_at DATETIME,
                     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')

        c.execute('''CREATE TABLE IF NOT EXISTS messages (
                     id INTEGER PRIMARY KEY AUTOINCREMENT,
                     sender_id INTEGER,
                     receiver_id INTEGER,
                     content TEXT,
                     timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')

        c.execute('''CREATE TABLE IF NOT EXISTS lost_found (
                     id INTEGER PRIMARY KEY AUTOINCREMENT,
                     user_id INTEGER,
                     type TEXT,
                     item_name TEXT,
                     description TEXT,
                     location TEXT,
                     time TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')

        _ensure_columns(c, "users", [("is_active", "INTEGER DEFAULT 1"), ("rating", "REAL DEFAULT 5.0")])
        _ensure_columns(c, "items", [
            ("owner_id", "INTEGER"),
            ("location", "TEXT DEFAULT 'On-Campus'"),
            ("age", "TEXT DEFAULT 'N/A'"),
            ("condition", "TEXT DEFAULT 'Gently Used'"),
            ("condition_report", "TEXT DEFAULT ''"),
            ("original_price", "INTEGER DEFAULT 0"),
            ("estimated_price", "INTEGER DEFAULT 0"),
            ("pricing_justification", "TEXT DEFAULT ''"),
            ("created_at", "DATETIME"),
            ("expires_at", "DATETIME"),
        ])
        _ensure_columns(c, "swap_requests", [
            ("offered_item_ids", "TEXT DEFAULT '[]'"),
            ("rejection_note", "TEXT DEFAULT ''"),
            ("otp_expires_at", "DATETIME"),
        ])
        c.execute("UPDATE items SET owner_id = user_id WHERE owner_id IS NULL")
        conn.commit()
    finally:
        conn.close()

init_db()

class UserRegister(BaseModel):
    username: str
    email: str
    password: str
    state: str
    city: str
    university: str
    college: str
    course: str
    semester: int
    hostel: Optional[str] = ""

class UserLogin(BaseModel):
    email: str
    password: str

class ProfileUpdate(BaseModel):
    user_id: int
    semester: int
    course: str
    hostel: Optional[str] = ""

class ItemListing(BaseModel):
    user_id: int
    item_title: Optional[str] = None
    title: Optional[str] = None
    category: str = "Everyday Essentials"
    sub_category: Optional[str] = ""
    condition_grade: Optional[str] = "Gently Used"
    estimated_value: Optional[float] = None
    looking_for: Optional[str] = ""
    course_code: Optional[str] = ""
    listing_type: Optional[str] = "Swap/Sell"
    location: Optional[str] = "On-Campus"
    age: Optional[str] = "N/A"
    condition: Optional[str] = None
    condition_report: Optional[str] = ""
    original_price: Optional[float] = None
    estimated_price: Optional[float] = None
    pricing_justification: Optional[str] = ""

class SwapOffer(BaseModel):
    sender_id: int
    target_item_id: int
    offered_item_ids: List[int] = []
    cash_adjustment: Optional[float] = 0.0
    eco_credits_adjustment: Optional[float] = 0.0
    meetup_spot: str
    meetup_time: str

class SwapReject(BaseModel):
    swap_id: int
    note: Optional[str] = ""

class SwapVerify(BaseModel):
    swap_id: int
    otp: str

class MessageModel(BaseModel):
    sender_id: int
    receiver_id: int
    content: str

class LostFoundModel(BaseModel):
    user_id: int
    post_type: str
    item_name: str
    description: str
    location: str

class AIRequest(BaseModel):
    message: str
    user_id: Optional[int] = 1

class AIAnalysis(BaseModel):
    make_and_model: str
    condition: str
    estimated_price: int

class PriceEstimateRequest(BaseModel):
    category: str = "Everyday Essentials"
    sub_category: Optional[str] = ""
    condition: Optional[str] = "Gently Used"
    original_price: Optional[float] = None
    age: Optional[str] = "6 months"
    usage_months: Optional[float] = None
    brand: Optional[str] = ""
    model_name: Optional[str] = ""
    isbn: Optional[str] = ""

connected_clients: Dict[int, WebSocket] = {}

async def _notify_user(user_id: int, payload: dict) -> None:
    ws = connected_clients.get(user_id)
    if ws is None:
        return
    try:
        await ws.send_text(json.dumps(payload))
    except Exception:
        connected_clients.pop(user_id, None)

def _safe_float(val: Optional[float], fallback: float = 0.0) -> float:
    if val is None:
        return fallback
    try:
        num = float(val)
        return fallback if math.isnan(num) or math.isinf(num) or num < 0 else num
    except (TypeError, ValueError):
        return fallback

def _safe_int(val: Optional[float], fallback: int = 0) -> int:
    if val is None:
        return fallback
    try:
        num = float(val)
        return fallback if math.isnan(num) or math.isinf(num) or num < 0 else int(round(num))
    except (TypeError, ValueError):
        return fallback

@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: int):
    await websocket.accept()
    connected_clients[user_id] = websocket
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        connected_clients.pop(user_id, None)
    except Exception:
        connected_clients.pop(user_id, None)

@app.post("/register/")
def register(user: UserRegister):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute(
            """INSERT INTO users (username, email, password, state, city, university, college, course, semester, hostel)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                user.username,
                user.email,
                user.password,
                user.state,
                user.city,
                user.university,
                user.college,
                user.course,
                user.semester,
                user.hostel or "",
            ),
        )
        conn.commit()
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="Email already registered")
    finally:
        conn.close()
    return {"message": "User registered successfully"}

@app.post("/login/")
def login(user: UserLogin):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute("SELECT * FROM users WHERE email = ? AND password = ?", (user.email, user.password))
        row = c.fetchone()
    finally:
        conn.close()
    if not row:
        raise HTTPException(status_code=400, detail="Invalid credentials")

    user_dict = dict(row)
    user_dict["stats"] = {
        "co2_saved": user_dict.get("co2_saved") if user_dict.get("co2_saved") is not None else 12.5,
        "total_value": user_dict.get("total_value") if user_dict.get("total_value") is not None else 450,
    }
    return user_dict

@app.post("/update-profile/")
def update_profile(data: ProfileUpdate):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute(
            "UPDATE users SET semester = ?, course = ?, hostel = ? WHERE user_id = ?",
            (data.semester, data.course, data.hostel or "", data.user_id),
        )
        conn.commit()
        c.execute("SELECT * FROM users WHERE user_id = ?", (data.user_id,))
        row = c.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="User not found")
        return dict(row)
    finally:
        conn.close()

@app.get("/swap-feed/")
def swap_feed(user_id: int, college: str, search_query: Optional[str] = ""):
    conn = get_db()
    c = conn.cursor()
    try:
        base_sql = """
            SELECT i.*, i.user_id AS owner_id, u.username AS owner,
                   COALESCE(u.rating, 4.8) AS owner_rating, 'Eco Champion' AS owner_badge
            FROM items i
            JOIN users u ON i.user_id = u.user_id
            WHERE i.status = 'active'
              AND (
                    LOWER(TRIM(u.college)) = LOWER(TRIM(?))
                    OR (
                        LOWER(COALESCE(i.listing_type, '')) LIKE '%off-campus%'
                        AND LOWER(TRIM(u.city)) = (SELECT LOWER(TRIM(city)) FROM users WHERE user_id = ?)
                    )
                  )
        """
        params: List[object] = [college, user_id]
        if search_query:
            term = f"%{search_query.strip()}%"
            base_sql += """ AND (
                COALESCE(i.course_code, '') LIKE ?
                OR COALESCE(i.title, '') LIKE ?
                OR COALESCE(i.category, '') LIKE ?
                OR COALESCE(i.sub_category, '') LIKE ?
                OR COALESCE(i.looking_for, '') LIKE ?
                OR COALESCE(i.location, '') LIKE ?
            )"""
            params.extend([term, term, term, term, term, term])
        base_sql += " ORDER BY i.id DESC"
        c.execute(base_sql, tuple(params))
        items = [dict(row) for row in c.fetchall()]
    finally:
        conn.close()
    return {
        "items": items,
        "wishlist_alerts": [],
        "curriculum_alert": "Syllabus items matching your semester are available." if search_query else None,
    }

@app.post("/list-item/")
def list_item(item: ItemListing):
    resolved_title = (item.item_title or item.title or "").strip()
    if not resolved_title:
        raise HTTPException(status_code=400, detail="Item title is required")

    listing_type = (item.listing_type or "Swap/Sell").strip() or "Swap/Sell"
    is_giveaway = "giveaway" in listing_type.lower()

    est_val = _safe_float(item.estimated_value, 0.0)
    est_price = _safe_int(item.estimated_price, 0)
    orig_price = _safe_int(item.original_price, 0)

    if not is_giveaway and est_val <= 0:
        if est_price > 0:
            est_val = float(est_price)
        else:
            estimated = estimate_fair_value(
                category=item.category or "Everyday Essentials",
                sub_category=item.sub_category or "",
                condition=item.condition_grade or item.condition or "Gently Used",
                original_price=float(orig_price) if orig_price > 0 else None,
                age=item.age,
                model_name=resolved_title,
            )
            est_val = float(estimated["estimated_price"])
            if orig_price <= 0:
                orig_price = estimated["original_price"]
    if est_price <= 0 and est_val > 0:
        est_price = int(round(est_val))

    condition_grade = (item.condition_grade or item.condition or "Gently Used").strip() or "Gently Used"
    condition_val = (item.condition or condition_grade).strip() or condition_grade
    location_val = (item.location or ("Off-Campus" if "off-campus" in listing_type.lower() else "On-Campus")).strip()
    expires_at = (datetime.utcnow() + timedelta(days=30)).strftime("%Y-%m-%d %H:%M:%S")

    conn = get_db()
    c = conn.cursor()
    try:
        user_row = c.execute("SELECT user_id FROM users WHERE user_id = ?", (item.user_id,)).fetchone()
        if not user_row:
            raise HTTPException(status_code=404, detail="User not found")

        c.execute(
            """INSERT INTO items (
                   user_id, owner_id, title, category, sub_category, condition_grade,
                   estimated_value, looking_for, course_code, listing_type, status,
                   location, age, condition, condition_report, original_price,
                   estimated_price, pricing_justification, created_at, expires_at
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?)""",
            (
                item.user_id,
                item.user_id,
                resolved_title,
                item.category or "Everyday Essentials",
                item.sub_category or "",
                condition_grade,
                est_val,
                item.looking_for or "",
                item.course_code or "",
                listing_type,
                location_val,
                item.age or "N/A",
                condition_val,
                item.condition_report or "",
                orig_price,
                est_price,
                item.pricing_justification or "",
                expires_at,
            ),
        )
        new_id = c.lastrowid
        if is_giveaway:
            c.execute("UPDATE users SET eco_credits = COALESCE(eco_credits, 50) + 20 WHERE user_id = ?", (item.user_id,))
        conn.commit()
    finally:
        conn.close()
    return {"message": "Item listed successfully", "id": new_id, "estimated_value": est_val}

@app.get("/my-inventory/{user_id}")
def my_inventory(user_id: int):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute("SELECT id, title, COALESCE(estimated_value, 0) as value FROM items WHERE user_id = ? AND status = 'active'", (user_id,))
        return [dict(row) for row in c.fetchall()]
    finally:
        conn.close()

@app.post("/propose-swap/")
async def propose_swap(offer: SwapOffer):
    conn = get_db()
    c = conn.cursor()
    owner_id = None
    swap_id = None
    try:
        target = c.execute("SELECT id, user_id, title, status FROM items WHERE id = ?", (offer.target_item_id,)).fetchone()
        if not target:
            raise HTTPException(status_code=404, detail="Target item not found")
        if target["status"] != "active":
            raise HTTPException(status_code=400, detail="Target item is no longer active")
        owner_id = target["user_id"]
        if owner_id == offer.sender_id:
            raise HTTPException(status_code=400, detail="Cannot propose a swap on your own listing")

        cash_adj = _safe_float(offer.cash_adjustment, 0.0)
        credit_adj = _safe_float(offer.eco_credits_adjustment, 0.0)
        offered_json = json.dumps(offer.offered_item_ids or [])

        c.execute(
            """INSERT INTO swap_requests (sender_id, target_item_id, offered_item_ids, cash_adjustment, eco_credits_adjustment, meetup_spot, meetup_time, status)
               VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')""",
            (offer.sender_id, offer.target_item_id, offered_json, cash_adj, credit_adj, offer.meetup_spot, offer.meetup_time),
        )
        swap_id = c.lastrowid

        msg_content = f"Escrow Swap Proposal for '{target['title']}': Meetup at {offer.meetup_spot} ({offer.meetup_time})."
        c.execute(
            "INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)",
            (offer.sender_id, owner_id, msg_content),
        )
        conn.commit()
    finally:
        conn.close()

    if owner_id is not None:
        await _notify_user(owner_id, {
            "type": "chat_message",
            "sender_id": offer.sender_id,
            "content": msg_content,
            "swap_id": swap_id,
        })
    return {"message": "Swap proposed successfully", "swap_id": swap_id}

@app.get("/my-swaps/{user_id}")
def my_swaps(user_id: int):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute(
            """SELECT sr.id, sr.status, sr.meetup_spot as meetup, sr.meetup_time, sr.otp,
                      sr.cash_adjustment, sr.eco_credits_adjustment, sr.offered_item_ids,
                      sr.rejection_note, sr.target_item_id,
                      i.title as item, i.user_id as owner_id,
                      u.username as peer, u.user_id as peer_id, sr.sender_id
               FROM swap_requests sr
               JOIN items i ON sr.target_item_id = i.id
               JOIN users u ON (CASE WHEN i.user_id = ? THEN sr.sender_id ELSE i.user_id END) = u.user_id
               WHERE i.user_id = ? OR sr.sender_id = ?
               ORDER BY sr.id DESC""",
            (user_id, user_id, user_id),
        )
        return [dict(row) for row in c.fetchall()]
    finally:
        conn.close()

@app.post("/generate-swap-otp/{swap_id}")
async def generate_swap_otp(swap_id: int):
    otp = str(random.randint(1000, 9999))
    expiry = (datetime.utcnow() + timedelta(hours=24)).strftime("%Y-%m-%d %H:%M:%S")
    conn = get_db()
    c = conn.cursor()
    sender_id = None
    owner_id = None
    msg_content = ""
    try:
        swap = c.execute(
            """SELECT sr.id, sr.sender_id, sr.status, i.user_id AS owner_id, i.title
               FROM swap_requests sr
               JOIN items i ON sr.target_item_id = i.id
               WHERE sr.id = ?""",
            (swap_id,),
        ).fetchone()
        if not swap:
            raise HTTPException(status_code=404, detail="Swap request not found")
        if "completed" in (swap["status"] or "").lower() or "rejected" in (swap["status"] or "").lower():
            raise HTTPException(status_code=400, detail="Swap is already finalized")

        c.execute(
            "UPDATE swap_requests SET status = 'Accepted (OTP Generated)', otp = ?, otp_expires_at = ? WHERE id = ?",
            (otp, expiry, swap_id),
        )
        sender_id = swap["sender_id"]
        owner_id = swap["owner_id"]
        msg_content = f"Deal accepted for '{swap['title']}'. Your 24-hour meetup OTP is {otp}."
        c.execute(
            "INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)",
            (owner_id, sender_id, msg_content),
        )
        conn.commit()
    finally:
        conn.close()

    if sender_id is not None and owner_id is not None:
        await _notify_user(sender_id, {
            "type": "chat_message",
            "sender_id": owner_id,
            "content": msg_content,
            "swap_id": swap_id,
        })
    return {"message": "OTP generated", "otp": otp}

@app.post("/verify-swap-otp/")
async def verify_swap_otp(data: SwapVerify):
    conn = get_db()
    c = conn.cursor()
    sender_id = None
    owner_id = None
    try:
        swap = c.execute("SELECT * FROM swap_requests WHERE id = ?", (data.swap_id,)).fetchone()
        if not swap:
            raise HTTPException(status_code=404, detail="Swap request not found")
        status_lower = (swap["status"] or "").lower()
        if "completed" in status_lower:
            raise HTTPException(status_code=400, detail="Swap already completed")
        if "rejected" in status_lower:
            raise HTTPException(status_code=400, detail="Swap was rejected")
        if (swap["otp"] or "").strip() != data.otp.strip():
            raise HTTPException(status_code=400, detail="Invalid OTP")

        otp_expires_at = swap["otp_expires_at"] if "otp_expires_at" in swap.keys() else None
        if otp_expires_at:
            exp_dt = datetime.strptime(str(otp_expires_at).split(".")[0], "%Y-%m-%d %H:%M:%S")
            if datetime.utcnow() > exp_dt:
                c.execute("UPDATE swap_requests SET status = 'Expired (Exceeded 24h)' WHERE id = ?", (data.swap_id,))
                conn.commit()
                raise HTTPException(status_code=400, detail="OTP has expired")

        c.execute("UPDATE swap_requests SET status = 'Completed & Verified ✅' WHERE id = ?", (data.swap_id,))
        target_item_id = swap["target_item_id"]
        sender_id = swap["sender_id"]
        item_row = c.execute("SELECT user_id, estimated_value FROM items WHERE id = ?", (target_item_id,)).fetchone()
        if item_row:
            owner_id = item_row["user_id"]
            val = item_row["estimated_value"] or 200
            c.execute(
                """UPDATE users
                   SET swaps_completed = COALESCE(swaps_completed, 0) + 1,
                       eco_credits = COALESCE(eco_credits, 50) + 20,
                       co2_saved = COALESCE(co2_saved, 12.5) + 4.2,
                       total_value = COALESCE(total_value, 450) + ?
                   WHERE user_id IN (?, ?)""",
                (val, owner_id, sender_id),
            )
            c.execute("UPDATE items SET status = 'completed' WHERE id = ?", (target_item_id,))
        conn.commit()
    finally:
        conn.close()

    if sender_id is not None and owner_id is not None:
        msg = "Swap completed and verified."
        await _notify_user(sender_id, {"type": "chat_message", "sender_id": owner_id, "content": msg, "swap_id": data.swap_id})
        await _notify_user(owner_id, {"type": "chat_message", "sender_id": sender_id, "content": msg, "swap_id": data.swap_id})
    return {"message": "Swap successfully verified and completed"}

@app.post("/reject-swap/")
async def reject_swap(data: SwapReject):
    conn = get_db()
    c = conn.cursor()
    sender_id = None
    owner_id = None
    msg_content = ""
    try:
        swap = c.execute(
            """SELECT sr.id, sr.sender_id, i.user_id AS owner_id, i.title
               FROM swap_requests sr
               JOIN items i ON sr.target_item_id = i.id
               WHERE sr.id = ?""",
            (data.swap_id,),
        ).fetchone()
        if not swap:
            raise HTTPException(status_code=404, detail="Swap request not found")

        note = (data.note or "").strip()
        c.execute("UPDATE swap_requests SET status = 'Rejected ❌', rejection_note = ? WHERE id = ?", (note, data.swap_id))
        sender_id = swap["sender_id"]
        owner_id = swap["owner_id"]
        msg_content = f"Swap offer for '{swap['title']}' was rejected. Note: {note or 'No reason provided'}"
        c.execute(
            "INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)",
            (owner_id, sender_id, msg_content),
        )
        conn.commit()
    finally:
        conn.close()

    if sender_id is not None and owner_id is not None:
        await _notify_user(sender_id, {
            "type": "chat_message",
            "sender_id": owner_id,
            "content": msg_content,
            "swap_id": data.swap_id,
        })
    return {"message": "Swap rejected"}

@app.get("/swap-history/{user_id}")
def swap_history(user_id: int):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute(
            """SELECT sr.id, sr.meetup_spot as meetup, sr.meetup_time, i.title as item,
                      i.user_id as owner_id, sr.sender_id,
                      u.username as peer, u.user_id as peer_id,
                      sr.created_at as time, sr.status
               FROM swap_requests sr
               JOIN items i ON sr.target_item_id = i.id
               JOIN users u ON (CASE WHEN i.user_id = ? THEN sr.sender_id ELSE i.user_id END) = u.user_id
               WHERE i.user_id = ? OR sr.sender_id = ?
               ORDER BY sr.id DESC""",
            (user_id, user_id, user_id),
        )
        return [dict(row) for row in c.fetchall()]
    finally:
        conn.close()

@app.get("/leaderboard/")
def leaderboard(college: str):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute(
            "SELECT hostel, COUNT(*) as items FROM users WHERE LOWER(TRIM(college)) = LOWER(TRIM(?)) AND hostel != '' AND hostel IS NOT NULL GROUP BY hostel ORDER BY items DESC LIMIT 5",
            (college,),
        )
        return [dict(row) for row in c.fetchall()]
    finally:
        conn.close()

@app.post("/post-lost-found/")
def post_lost_found(post: LostFoundModel):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute(
            "INSERT INTO lost_found (user_id, type, item_name, description, location) VALUES (?, ?, ?, ?, ?)",
            (post.user_id, post.post_type, post.item_name, post.description, post.location),
        )
        conn.commit()
    finally:
        conn.close()
    return {"message": "Posted successfully"}

@app.get("/lost-found-feed/")
def lost_found_feed(college: str):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute(
            """SELECT lf.*, u.username as user
               FROM lost_found lf
               JOIN users u ON lf.user_id = u.user_id
               WHERE LOWER(TRIM(u.college)) = LOWER(TRIM(?))
               ORDER BY lf.id DESC""",
            (college,),
        )
        return [dict(row) for row in c.fetchall()]
    finally:
        conn.close()

@app.get("/conversations/{user_id}")
def conversations(user_id: int):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute(
            """SELECT DISTINCT u.user_id as id, u.username as name
               FROM messages m
               JOIN users u ON (m.sender_id = u.user_id OR m.receiver_id = u.user_id)
               WHERE (m.sender_id = ? OR m.receiver_id = ?) AND u.user_id != ?""",
            (user_id, user_id, user_id),
        )
        return [dict(row) for row in c.fetchall()]
    finally:
        conn.close()

@app.get("/messages/{user_id}/{peer_id}")
def get_messages(user_id: int, peer_id: int):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute(
            """SELECT sender_id, content, timestamp
               FROM messages
               WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
               ORDER BY id ASC""",
            (user_id, peer_id, peer_id, user_id),
        )
        return [dict(row) for row in c.fetchall()]
    finally:
        conn.close()

@app.post("/send-message/")
async def send_message(msg: MessageModel):
    conn = get_db()
    c = conn.cursor()
    try:
        c.execute(
            "INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)",
            (msg.sender_id, msg.receiver_id, msg.content),
        )
        conn.commit()
    finally:
        conn.close()

    await _notify_user(msg.receiver_id, {
        "type": "chat_message",
        "sender_id": msg.sender_id,
        "content": msg.content,
    })
    return {"message": "Sent"}

@app.post("/ai/ask-ai/")
async def ask_ai(request: AIRequest):
    user_msg = request.message.strip()
    if not user_msg:
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    conn = get_db()
    c = conn.cursor()
    try:
        rows = c.execute("SELECT title, category, estimated_value FROM items WHERE status = 'active' LIMIT 10").fetchall()
        items_summary = ", ".join(f"'{r['title']}' ({r['category']}, ₹{r['estimated_value']})" for r in rows)
    finally:
        conn.close()

    gemini_key = os.getenv("GEMINI_API_KEY")
    if gemini_key:
        try:
            from google import genai
            client = genai.Client(api_key=gemini_key)
            prompt = (
                "You are EcoBot, an AI eco-assistant for EcoSwap — a campus P2P item swapping platform.\n"
                "Answer the user's question helpfully, concisely, and encouragingly.\n\n"
                f"Current available items on platform: {items_summary or 'No active items listed right now.'}\n\n"
                f"User question: {user_msg}"
            )
            response = await client.aio.models.generate_content(model="gemini-2.5-flash", contents=prompt)
            if response and response.text:
                return {"reply": response.text}
        except Exception:
            pass

    msg = user_msg.lower()
    if any(word in msg for word in ["textbook", "book", "study", "note", "syllabus", "course"]):
        reply = f"Check the Campus Feed for textbooks and notes! Active items: {items_summary or 'Engineering textbooks'}."
    elif any(word in msg for word in ["swap", "trade", "exchange", "how to swap", "propose"]):
        reply = "Browse the Marketplace, click 'Secure Swap' on any listing, set a meetup spot & time, and complete the handover with the 4-digit OTP."
    elif any(word in msg for word in ["eco", "credit", "impact", "carbon", "co2", "sustainability", "green"]):
        reply = "Each verified swap awards +20 Eco Credits and saves 4.2 kg of CO2. Check your Dashboard for live stats."
    elif any(word in msg for word in ["lost", "found", "missing", "lose", "misplace"]):
        reply = "Use the Lost & Found tab to post or browse lost and found items on your campus."
    elif any(word in msg for word in ["leaderboard", "ranking", "hostel", "top"]):
        reply = "The Hostel Leaderboard ranks hostels by active sustainable swaps and participation."
    elif any(word in msg for word in ["hello", "hi", "hey", "start", "help"]):
        reply = "Hi! I'm EcoBot. Ask me about textbooks, swaps, eco-impact, lost & found, or hostel leaderboards."
    else:
        reply = f"EcoSwap currently has active listings such as: {items_summary or 'Textbooks, Electronics, Clothes, and Essentials'}. Ask me about swaps or browse the Marketplace!"

    return {"reply": reply}

@app.post("/estimate-price/")
def estimate_price_endpoint(req: PriceEstimateRequest):
    return estimate_fair_value(
        category=req.category,
        sub_category=req.sub_category or "",
        condition=req.condition or "Gently Used",
        original_price=req.original_price,
        age=req.age,
        usage_months=req.usage_months,
        brand=req.brand or "",
        model_name=req.model_name or "",
        isbn=req.isbn or "",
    )

@app.post("/analyze-item/")
async def analyze_item(
    category: str = Form("Everyday Essentials"),
    sub_category: str = Form(""),
    brand: str = Form(""),
    modelName: str = Form(""),
    age: str = Form("6 months"),
    condition: str = Form("Gently Used"),
    original_price: Optional[float] = Form(None),
    usage_months: Optional[float] = Form(None),
    isbn: str = Form(""),
    file1: Optional[UploadFile] = File(None),
):
    ml_result = estimate_fair_value(
        category=category,
        sub_category=sub_category,
        condition=condition,
        original_price=original_price,
        age=age,
        usage_months=usage_months,
        brand=brand,
        model_name=modelName,
        isbn=isbn,
    )

    gemini_key = os.getenv("GEMINI_API_KEY")
    if gemini_key and file1 is not None:
        try:
            from google import genai
            from google.genai import types
            content = await file1.read()
            if content:
                client = genai.Client(api_key=gemini_key)
                image_part = types.Part.from_bytes(
                    data=content,
                    mime_type=file1.content_type or "image/jpeg",
                )
                prompt = (
                    "Appraise item for campus and local peer exchange.\n"
                    f"Item: {ml_result['make_and_model']}\nCategory: {category} > {sub_category}\n"
                    f"Condition: {condition}\nAge: {age}\n"
                    f"Reference Original Price (INR): {ml_result['original_price']}\n"
                    "Provide fair resale value in INR as a JSON object."
                )
                res = await client.aio.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=[prompt, image_part],
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        response_schema=AIAnalysis,
                    ),
                )
                data = json.loads(res.text)
                vision_price = _safe_int(data.get("estimated_price"), 0)
                if vision_price > 0:
                    return {
                        "make_and_model": data.get("make_and_model") or ml_result["make_and_model"],
                        "condition": data.get("condition") or ml_result["condition"],
                        "estimated_price": vision_price,
                        "original_price": ml_result["original_price"],
                        "usage_months": ml_result["usage_months"],
                        "fair_range": {
                            "min": max(40, int(round(vision_price * 0.88 / 10.0) * 10)),
                            "max": int(round(vision_price * 1.12 / 10.0) * 10),
                        },
                        "pricing_source": "gemini_vision",
                        "confidence": 0.94,
                        "pricing_justification": f"Gemini Vision appraisal anchored to {category} ({condition}).",
                    }
                logger.warning("Gemini Vision returned non-positive price (%s); using ML valuation.", data)
        except Exception as exc:
            logger.warning("Gemini Vision appraisal failed (%s); falling back to Scikit-learn valuation.", exc)

    return ml_result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
