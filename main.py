import sqlite3
import string
import random
from datetime import datetime
from typing import Optional, List
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
import user_agents as ua_parser

app = FastAPI(title="Smart URL Shortener")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = "urls.db"


def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS urls (
            code TEXT PRIMARY KEY,
            default_url TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS rules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT NOT NULL,
            condition_type TEXT NOT NULL,
            condition_value TEXT,
            destination_url TEXT NOT NULL,
            priority INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY (code) REFERENCES urls(code)
        );
        CREATE TABLE IF NOT EXISTS clicks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT NOT NULL,
            clicked_at TEXT NOT NULL,
            device TEXT,
            matched_rule INTEGER
        );
    """)
    conn.commit()
    conn.close()


def generate_code(length=6):
    chars = string.ascii_letters + string.digits
    return "".join(random.choices(chars, k=length))


init_db()


class RuleIn(BaseModel):
    condition_type: str
    condition_value: Optional[str] = None
    destination_url: str
    priority: int = 0


class UrlIn(BaseModel):
    default_url: str
    custom_code: Optional[str] = None
    rules: List[RuleIn] = []


def detect_context(request: Request):
    ua_string = request.headers.get("user-agent", "")
    ua = ua_parser.parse(ua_string)
    now = datetime.now()
    hour = now.hour

    if ua.is_mobile:
        device = "mobile"
    elif ua.is_tablet:
        device = "tablet"
    else:
        device = "desktop"

    if 6 <= hour < 12:
        time_of_day = "morning"
    elif 12 <= hour < 18:
        time_of_day = "afternoon"
    elif 18 <= hour < 22:
        time_of_day = "evening"
    else:
        time_of_day = "night"

    day = now.strftime("%A").lower()
    return {"device": device, "time": time_of_day, "day": day}


def evaluate_rules(rules: list, context: dict):
    sorted_rules = sorted(rules, key=lambda r: r["priority"], reverse=True)
    for rule in sorted_rules:
        ct = rule["condition_type"]
        cv = rule["condition_value"]
        if ct == "default":
            return rule["destination_url"], rule["id"]
        elif ct == "device" and cv == context["device"]:
            return rule["destination_url"], rule["id"]
        elif ct == "time" and cv == context["time"]:
            return rule["destination_url"], rule["id"]
        elif ct == "day" and cv == context["day"]:
            return rule["destination_url"], rule["id"]
    return None, None


@app.post("/api/shorten")
def shorten(data: UrlIn):
    code = data.custom_code.strip() if data.custom_code else generate_code()
    conn = get_db()
    if conn.execute("SELECT code FROM urls WHERE code = ?", (code,)).fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="This code is already taken.")
    conn.execute(
        "INSERT INTO urls (code, default_url, created_at) VALUES (?, ?, ?)",
        (code, data.default_url, datetime.now().isoformat()),
    )
    for i, rule in enumerate(data.rules):
        conn.execute(
            "INSERT INTO rules (code, condition_type, condition_value, destination_url, priority) VALUES (?, ?, ?, ?, ?)",
            (code, rule.condition_type, rule.condition_value, rule.destination_url, len(data.rules) - i),
        )
    conn.commit()
    conn.close()
    return {"code": code, "short_url": f"http://127.0.0.1:8000/{code}"}


@app.get("/api/urls")
def list_urls():
    conn = get_db()
    urls = conn.execute("SELECT * FROM urls ORDER BY created_at DESC").fetchall()
    result = []
    for url in urls:
        rules = conn.execute(
            "SELECT * FROM rules WHERE code = ? ORDER BY priority DESC", (url["code"],)
        ).fetchall()
        click_count = conn.execute(
            "SELECT COUNT(*) FROM clicks WHERE code = ?", (url["code"],)
        ).fetchone()[0]
        result.append({
            **dict(url),
            "rules": [dict(r) for r in rules],
            "click_count": click_count,
        })
    conn.close()
    return result


@app.delete("/api/rules/{rule_id}")
def delete_rule(rule_id: int):
    conn = get_db()
    conn.execute("DELETE FROM rules WHERE id = ?", (rule_id,))
    conn.commit()
    conn.close()
    return {"success": True}


@app.delete("/api/urls/{code}")
def delete_url(code: str):
    conn = get_db()
    conn.execute("DELETE FROM clicks WHERE code = ?", (code,))
    conn.execute("DELETE FROM rules WHERE code = ?", (code,))
    conn.execute("DELETE FROM urls WHERE code = ?", (code,))
    conn.commit()
    conn.close()
    return {"success": True}


@app.get("/{code}")
def redirect_url(code: str, request: Request):
    conn = get_db()
    url = conn.execute("SELECT * FROM urls WHERE code = ?", (code,)).fetchone()
    if not url:
        conn.close()
        raise HTTPException(status_code=404, detail="Short URL not found")
    rules = conn.execute(
        "SELECT * FROM rules WHERE code = ? ORDER BY priority DESC", (code,)
    ).fetchall()
    context = detect_context(request)
    destination, matched_rule_id = evaluate_rules([dict(r) for r in rules], context)
    if not destination:
        destination = url["default_url"]
    conn.execute(
        "INSERT INTO clicks (code, clicked_at, device, matched_rule) VALUES (?, ?, ?, ?)",
        (code, datetime.now().isoformat(), context["device"], matched_rule_id),
    )
    conn.commit()
    conn.close()
    return RedirectResponse(url=destination)
