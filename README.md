# Reframe — Intent-Native Analytics Dashboard

**Track:** SpectoV Hackathon — Web Development (`SNH-WD-02`)  
**Author:** Tarun E — MVJ College of Engineering

Reframe is an intent-native analytics dashboard that dynamically restructures its interface around what you are trying to accomplish. Instead of navigating nested menus or static tabs, users enter a plain-language goal and the layout engine morphs widget hierarchy, span, visibility, and visualizations in under 300ms.

---

## Architecture

- **Frontend:** React + Vite, Tailwind CSS, Framer Motion (`AnimatePresence` + `layout` springs), Recharts, Zustand
- **Backend (`backend/`):** Flask (Python) `/api/interpret-intent` classifier with weighted keyword scoring and optional Claude Haiku API (`ANTHROPIC_API_KEY`) fallback
- **Seamless Offline/Static Fallback:** If the Flask server is unavailable (e.g., static Vercel deployment), the frontend automatically runs the deterministic local intent engine (`src/engine/intentClassifier.js`) with zero interruption.

## Supported Demo Intents

1. **`investigate_failures`** — *"Investigate today's failed transactions"*
   - Expands Failed Transactions (with hourly spike chart + filterable ledger), elevates Root Cause Breakdown & Event Timeline, dims KPI Summary, hides unrelated panels.
2. **`compare_revenue`** — *"Compare Q3 vs Q4 revenue"*
   - Expands Revenue Q3 vs Q4 into a full Recharts comparison chart alongside KPI Summary and Event Timeline.
3. **`user_funnel`** — *"Analyze user funnel drop-off"*
   - Focuses the User Funnel Recharts breakdown (`Visited → Signed up → Activated → Paid`) with stage-to-stage drop-off deltas.
4. **`overview`** — *"Show dashboard overview"*
   - Restores the balanced 6-widget overview grid.
5. **`incident_timeline`** — *"Show degraded gateway incident timeline"*
   - Elevates live incident events, failed transactions, and root causes.

## Running Locally

### 1. Frontend (React + Vite)

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

### 2. Optional Flask Backend (Python)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Vite proxies `/api/*` requests directly to `http://127.0.0.1:5000`.

To enable Claude Haiku fallback for ambiguous natural-language queries, copy `backend/.env.example` to `backend/.env` and set `ANTHROPIC_API_KEY`.

## Production Build

```bash
npm run build
```

