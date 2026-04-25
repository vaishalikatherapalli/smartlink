# SmartLink — Conditional URL Shortener

A URL shortener with an intelligent redirect rule engine. Instead of one short link → one destination, SmartLink lets you define rules so the same short link redirects differently based on the visitor's **device**, **time of day**, or **day of week**.

> Built with FastAPI + React + SQLite. No external services needed — runs entirely on your machine.

---

## What Makes It Different

Most URL shorteners (Bitly, TinyURL) give you one URL → one destination.

**SmartLink** gives you one URL → many possible destinations based on real-time context:

```
/launch →
  if device  = mobile    → https://apps.apple.com/your-app
  if time    = morning   → https://yoursite.com/early-offer
  if day     = friday    → https://yoursite.com/weekend-deal
  else                   → https://yoursite.com  (default)
```

Rules are evaluated top to bottom. First match wins.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python, FastAPI, Uvicorn |
| Database | SQLite (built into Python) |
| Frontend | React, Vite, Tailwind CSS |
| HTTP client | Axios |
| Device detection | user-agents (Python) |

---

## Project Structure

```
smartlink/
├── main.py                        # FastAPI backend — all routes + rule engine
├── urls.db                        # SQLite database (auto-created on first run)
├── templates/                     # Legacy HTML templates (unused)
└── frontend/
    ├── src/
    │   ├── App.jsx                # Main layout, global state, stats header
    │   ├── api.js                 # All Axios API calls in one place
    │   └── components/
    │       ├── CreateUrl.jsx      # Form to create a short URL
    │       ├── RuleBuilder.jsx    # Add / remove redirect rules
    │       └── UrlCard.jsx        # URL card with rules, copy, delete
    ├── package.json
    ├── vite.config.js
    └── tailwind.config.js
```

---

## How to Run Locally

### Prerequisites
- Python 3.9+
- Node.js 18+

### 1. Clone the repo

```bash
git clone https://github.com/vaishalikatherapalli/smartlink.git
cd smartlink
```

### 2. Start the backend

```bash
# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate        # Mac/Linux
# venv\Scripts\activate         # Windows

# Install Python dependencies
pip install fastapi "uvicorn[standard]" jinja2 python-multipart user-agents

# Start the server
uvicorn main:app --reload
```

Backend runs at → **http://127.0.0.1:8000**

### 3. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at → **http://localhost:5173**

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/urls` | List all short URLs with rules and click counts |
| `POST` | `/api/shorten` | Create a new short URL with optional rules |
| `DELETE` | `/api/urls/{code}` | Delete a short URL and all its rules |
| `DELETE` | `/api/rules/{id}` | Delete a single rule |
| `GET` | `/{code}` | Redirect — evaluates rules, tracks click |

### Example: Create a short URL with rules

```bash
curl -X POST http://127.0.0.1:8000/api/shorten \
  -H "Content-Type: application/json" \
  -d '{
    "default_url": "https://yoursite.com",
    "custom_code": "launch",
    "rules": [
      {
        "condition_type": "device",
        "condition_value": "mobile",
        "destination_url": "https://apps.apple.com/your-app",
        "priority": 2
      },
      {
        "condition_type": "time",
        "condition_value": "morning",
        "destination_url": "https://yoursite.com/early-offer",
        "priority": 1
      }
    ]
  }'
```

---

## Rule Conditions

| Type | Values |
|---|---|
| `device` | `mobile`, `tablet`, `desktop` |
| `time` | `morning` (6–12), `afternoon` (12–18), `evening` (18–22), `night` (22–6) |
| `day` | `monday`, `tuesday`, `wednesday`, `thursday`, `friday`, `saturday`, `sunday` |
| `default` | Always matches — use as a fallback |

---

## Database Schema

```sql
-- Short URLs
CREATE TABLE urls (
    code        TEXT PRIMARY KEY,
    default_url TEXT NOT NULL,
    created_at  TEXT NOT NULL
);

-- Redirect rules per URL
CREATE TABLE rules (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    code            TEXT NOT NULL REFERENCES urls(code),
    condition_type  TEXT NOT NULL,
    condition_value TEXT,
    destination_url TEXT NOT NULL,
    priority        INTEGER NOT NULL DEFAULT 0
);

-- Click tracking
CREATE TABLE clicks (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    code         TEXT NOT NULL,
    clicked_at   TEXT NOT NULL,
    device       TEXT,
    matched_rule INTEGER
);
```

---

## Features

- Conditional redirect rule engine (device, time, day)
- Custom short codes (e.g. `/my-brand`)
- Click tracking with device type and which rule matched
- Real-time stats in the header (total links, clicks, rules)
- Copy to clipboard, expandable rule view, delete links
- Auto-reload on code changes (`--reload` mode)

---

## Future Ideas

- Webhook on click (fire a POST to any URL when someone clicks)
- A/B split traffic across multiple destinations
- Click budget (expire after N clicks, redirect to fallback)
- Analytics dashboard with charts
- URL health monitor (alert if destination goes down)
