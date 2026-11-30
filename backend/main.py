"""SnapMeal API: rule-based meal checking on top of a nutrition table.

Run:  uvicorn main:app --reload
Docs: http://127.0.0.1:8000/docs
"""
import json
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE = Path(__file__).resolve().parent
FOODS = {f["id"]: f for f in json.loads((BASE.parent / "data" / "foods.json").read_text(encoding="utf8"))}
RULES = json.loads((BASE / "rules.json").read_text(encoding="utf8"))

app = FastAPI(title="SnapMeal API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


class Item(BaseModel):
    id: str
    qty: int = Field(1, ge=1, le=20)


class MealRequest(BaseModel):
    conditions: list[str] = []
    items: list[Item]


@app.get("/api/foods")
def foods():
    return list(FOODS.values())


@app.post("/api/analyze")
def analyze(req: MealRequest):
    if not req.items:
        raise HTTPException(400, "Add at least one dish.")
    total = dict(kcal=0, protein=0, carbs=0, fat=0, sugar=0, sodium=0)
    fried, swaps = False, []
    for it in req.items:
        f = FOODS.get(it.id)
        if not f:
            raise HTTPException(404, f"Unknown dish: {it.id}")
        for k in total:
            total[k] += f[k] * it.qty
        fried = fried or f["fried"]
        if f["swap"]:
            swaps.append(f"Swap {f['name'].split(' (')[0]} for {f['swap']}.")

    reasons = []
    for c in req.conditions:
        r = RULES.get(c)
        if not r:
            continue
        hit = (
            total["carbs"] > r.get("carbs_gt", 1e9)
            or total["sugar"] > r.get("sugar_gt", 1e9)
            or total["sodium"] > r.get("sodium_gt", 1e9)
            or total["fat"] > r.get("fat_gt", 1e9)
            or total["kcal"] > r.get("kcal_gt", 1e9)
            or (r.get("fried") and fried)
        )
        if hit:
            reasons.append(r["reason"])

    tag = ["GOOD", "AVERAGE", "BETTER AVOIDED"][min(len(reasons), 2)]
    points = {"GOOD": 20, "AVERAGE": 5, "BETTER AVOIDED": 0}[tag]
    return {"totals": total, "tag": tag, "reasons": reasons,
            "swaps": swaps if reasons else [], "credit_points": points}
