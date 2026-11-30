# SnapMeal

An AI dietitian and food mentor. Snap your plate, get calories and macros, and see whether the meal suits your health condition or your doctor's diet plan.

Built for a hackathon. **Status: working demo.** Photo recognition, login, doctor portal and leaderboard are on the [roadmap](docs/ROADMAP.md).

## What the demo does
- Pick dishes (or a sample meal) and your health conditions
- Get calories, macro ranges, a Good / Average / Better Avoided tag with reasons, and smart swaps
- Earn Health Credit points (with the 1.5x doctor-diet multiplier and check-up bonus)

## Project structure
```
snapmeal/
├── frontend/          # static website (HTML, CSS, JS)
│   ├── index.html
│   ├── css/style.css
│   └── js/ data.js, app.js
├── backend/           # FastAPI rules engine
│   ├── main.py
│   ├── rules.json
│   └── requirements.txt
├── data/foods.json    # sample nutrition table
└── docs/ROADMAP.md
```

## Run it
**Frontend (works on its own):** open `frontend/index.html` in a browser, or run
`python3 -m http.server 5500 --directory frontend` and visit http://localhost:5500.

**Backend (optional API):**
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
Open http://127.0.0.1:8000/docs to try `POST /api/analyze`:
```json
{"conditions": ["diabetes"], "items": [{"id": "rice", "qty": 1}, {"id": "gj", "qty": 1}]}
```

## How tags work
Nutrition values come from a fixed table (`data/foods.json`), and the tag comes from per-condition rules (`backend/rules.json`), not from an AI opinion. AI is only meant to identify the dish and portion. 0 triggered rules = Good, 1 = Average, 2 or more = Better avoided.

## Tech stack
HTML, CSS, JavaScript · Python, FastAPI · planned: PyTorch/vision model, Flutter or React Native app, IFCT tables.

## Disclaimer
Nutrition values here are approximate samples, not the full IFCT data. SnapMeal is not medical advice; follow your doctor's guidance.

## License
MIT
