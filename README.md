# Reframe — Intent-Native Analytics Dashboard

> **SNH'26 Hackathon · SpectoV · Track: Web Development (SNH-WD-02)**  
> Submitted by Tarun E — MVJ College of Engineering, Bengaluru (2023–2027)

---

## What is Reframe?

Most dashboards have a fundamental problem: they force users to navigate *to* their data. You click through menus, apply filters, open pages — and only then do you see what you needed.

Reframe flips this. You describe what you're trying to accomplish in plain English, and the entire interface restructures itself around your intent — in real time, without page reloads or navigation.

Type *"investigate today's failed transactions"* and the dashboard immediately promotes the failure panel, root cause breakdown, and event timeline to the foreground. Everything else steps back. Type *"compare Q3 vs Q4 revenue"* and the layout rebuilds itself around a revenue comparison view. The interface comes to you.

---

## Live Demo

https://reframe-sooty.vercel.app

---

## Demo Video

https://www.loom.com/share/8bedd17256854fa69140ef09003e79a7 — 5 minute walkthrough of all core features

---

## Problem Statement

**SNH-WD-02 — WebMorph: Interfaces That Reconfigure Around User Intent**

> *"Most web applications have static layouts. But the optimal interface for a user changes depending on task, device, available screen space, interaction history, urgency, and user workflow."*

Reframe addresses this by building an intent-native platform where the interface dynamically restructures itself according to the user's current objective — not just resizes responsively, but alters information hierarchy, component arrangement, navigation, and density based on inferred task intent.

---

## Solution Overview

Reframe uses a three-step pipeline:

```
User types intent → Keyword classifier → Layout config → Interface restructures
```

1. **Capture** — The user types a goal in the intent bar in plain English
2. **Classify** — A keyword classifier maps the input to a named intent and returns a confidence score (0–100). Complex or ambiguous queries fall back to Claude Haiku API
3. **Restructure** — The frontend receives a layout config (primary / secondary / hidden per widget) and rebuilds the dashboard. No page reload. No navigation.

---

## Features

Reframe ships 19 features, all working in the live demo:

| # | Feature | Description |
|---|---------|-------------|
| 01 | Intent History with Undo | Every intent is logged. Click any past entry to restore that exact layout state. |
| 02 | Shareable Intent URLs | Every intent updates the URL hash. Share the link — anyone opens the same layout. |
| 03 | Confidence Score | The classifier returns a 0–100 confidence score shown after every intent with colour coding. |
| 04 | Layout Export as PDF | Exports the current dashboard as a styled PDF report with intent label and timestamp. |
| 05 | Voice Intent Input | Speak your goal. Web Speech API transcribes it and fires the intent automatically. |
| 06 | Multi-User Live Sync | Open two tabs. Trigger an intent in one — the other restructures in real time via BroadcastChannel. |
| 07 | Keyboard Shortcuts | Press / to focus the intent bar. Ctrl+Z to undo. Escape to dismiss. |
| 08 | Intent Autocomplete | As you type, up to 3 matching suggestions appear. Arrow keys navigate, Enter selects. |
| 09 | Widget Pinning | Pin any widget to keep it primary regardless of what intent is active. Persists across sessions. |
| 10 | Dark / Light Mode | Toggle between dark and light themes. Preference saved to localStorage. |
| 11 | Onboarding Tooltip Sequence | First-time visitors see a 4-step guided tour of core interactions. |
| 12 | Date Range Filter | Filter all widget data by Today, Last 7 days, or Last 30 days. Numbers update across all widgets. |
| 13 | Intent Analytics Panel | Tracks total intents fired, most used intent, and average time between intents per session. |
| 14 | Comparison Mode | Type two intents separated by "vs" — the dashboard splits into two columns, one per intent. |
| 15 | Anomaly Highlighting | Widgets breaching thresholds pulse once and show an inline alert. Re-evaluated every 30 seconds. |
| 16 | Natural Language Data Query | Questions starting with "what", "why", "how" return a plain-English answer without changing the layout. |
| 17 | Investigation Notepad | Annotate any widget inline. Notes persist to localStorage and are included in PDF exports. |
| 18 | Data Freshness Indicator | Every widget shows a live "Updated X min ago" timestamp. Stale data triggers an amber warning. |
| 19 | Smart Next Intent Suggestion | After every intent, Reframe suggests what to investigate next based on the current data state. |

---

## Technology Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| Frontend | React + Vite | Fast dev server, single bundle output |
| Styling | Tailwind CSS | Utility-first, no unused CSS in production |
| Animation | Framer Motion | `layout` prop handles all widget repositioning automatically |
| Charts | Recharts | Composable React chart primitives |
| State | Zustand | Single store for intent, layout config, pinned widgets |
| Backend | Flask (Python) | `/api/interpret-intent` — keyword classifier with Claude fallback |
| AI Model | Claude Haiku API (Anthropic) | Low latency, used only for ambiguous or complex queries |
| Live Sync | BroadcastChannel API | Zero-dependency cross-tab real-time sync |
| Voice Input | Web Speech API | Native browser — no library, no network call |
| Deployment | Vercel | Automatic HTTPS, global CDN, preview deployments |

---

## Technical Architecture

```
┌─────────────────────────────────────────────────────┐
│                     Frontend                        │
│                                                     │
│  Intent Bar → Keyword Classifier → Layout Config   │
│       ↓               ↓                  ↓         │
│  Voice Input    Claude Haiku API    Widget Render   │
│  Autocomplete   (fallback only)     Framer Motion   │
│  URL Hash Sync                      BroadcastCh.   │
└─────────────────────────────────────────────────────┘
                         ↕
┌─────────────────────────────────────────────────────┐
│                     Backend (Flask)                 │
│                                                     │
│  POST /api/interpret-intent                        │
│  → Keyword classifier (primary)                    │
│  → Claude Haiku API (fallback for complex queries) │
│  → Returns: { intent_key, confidence, layout_cfg } │
│                                                     │
│  POST /api/contact  (rate limited, sanitised)      │
│  GET  /healthz      (health check endpoint)        │
└─────────────────────────────────────────────────────┘
```

**Intent Classification Logic:**
- 3+ keyword matches → 90–99% confidence
- 2 keyword matches → 70–89% confidence  
- 1 keyword match → 50–69% confidence
- 0 matches (fallback to overview) → 40% confidence
- Below 60% → system shows two alternative layout suggestions

**Layout Config Structure:**
```json
{
  "investigate_failures": {
    "failed_tx": "primary span-2",
    "root_cause": "primary",
    "events": "primary",
    "kpi": "secondary",
    "revenue": "hidden",
    "funnel": "hidden"
  }
}
```

---

## How to Run

### Option 1 — Single file (fastest)
```bash
# Just open the file in any browser
open reframe-final.html
```
No installation needed. The MVP is fully self-contained.

### Option 2 — Full stack (Flask backend + React frontend)
```bash
# Clone the repo
git clone https://github.com/yourusername/reframe
cd reframe

# Backend
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your ANTHROPIC_API_KEY to .env
flask run

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

### Environment Variables
```
ANTHROPIC_API_KEY=your_key_here    # Required for Claude Haiku fallback
FLASK_ENV=development              # development or production
FLASK_SECRET_KEY=your_secret_here  # Required for session security
```

---

## AI / Model / Dataset Details

| Component | Details |
|-----------|---------|
| Primary classifier | Keyword-based intent classifier (custom, no model required) |
| Fallback model | Claude Haiku (Anthropic) via `/v1/messages` API |
| Model string | `claude-haiku-4-5` |
| Use case | Natural language query answering + ambiguous intent resolution |
| Dataset | Mock financial analytics data (no real user data used) |
| Data stored | None — all data is generated client-side from mock values |

---

## Security

- All API keys stored in environment variables — never in frontend code
- Rate limiting on all backend endpoints (20 req/min per IP via flask-limiter)
- Input sanitisation on all user inputs server-side
- Security headers: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy
- CORS restricted to own domain only
- Contact form validated server-side — data logged only, never stored

---

## Known Limitations

- Dashboard data is mock/simulated — not connected to a live data source
- Voice input requires Chrome or Edge (Web Speech API not supported in Firefox)
- BroadcastChannel live sync works across tabs in the same browser only, not across different devices
- Claude Haiku fallback requires a valid API key in the backend `.env` file
- PDF export uses `window.print()` — output quality depends on the browser's print engine

---

## Project Structure

```
reframe/
├── reframe-final.html          # Self-contained MVP (HTML + CSS + JS)
├── README.md                   # This file
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── IntentBar.jsx
│   │   │   ├── LayoutEngine.jsx
│   │   │   └── widgets/
│   │   ├── store/intentStore.js
│   │   └── App.jsx
│   └── package.json
├── backend/
│   ├── app.py
│   ├── intent_classifier.py
│   ├── requirements.txt
│   └── .env.example
└── .gitignore
```

---

## Submission Details

| Field | Value |
|-------|-------|
| Hackathon | SNH'26 — SpectoV |
| Track | Web Development |
| Problem statement | SNH-WD-02 |
| Submitted by | Tarun E |
| Institution | MVJ College of Engineering, Bengaluru |
| Degree | B.E. Computer Science and Engineering (2023–2027) |
| Submission deadline | 8 December 2026 |

---

*Built for SNH'26 · SpectoV · December 2026*
