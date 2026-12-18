import os
import json
import joblib
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel
from google import genai
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Incident SLA & Triage AI Service")

# Load the trained Random Forest model downloaded from Google Colab
rf_model = joblib.load("sla_breach_model.pkl")

class TicketInput(BaseModel):
    title: str
    description: str
    reassignment_count: int = 0

class PredictionOutput(BaseModel):
    priority: str
    category: str
    breach_probability: float

def triage_fallback(title: str, description: str) -> tuple[str, str]:
    """Classify priority and category using keyword matching when Gemini is unavailable."""
    text = f"{title} {description}".lower()

    category_rules = (
        ("DATABASE", ("db", "database", "sql", "query")),
        ("NETWORK", ("network", "vpn", "wifi", "dns", "504")),
    )
    priority_rules = (
        ("P1", ("down", "outage", "crash", "all users", "critical")),
        ("P2", ("slow", "timeout", "timing out", "degraded")),
        ("P4", ("minor", "cosmetic")),
    )

    category = next((label for label, kws in category_rules if any(kw in text for kw in kws)), "GENERAL")
    priority = next((label for label, kws in priority_rules if any(kw in text for kw in kws)), "P3")
    return priority, category

def triage_with_gemini(title: str, description: str) -> tuple[str, str]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return triage_fallback(title, description)
    try:
        client = genai.Client(api_key=api_key, vertexai=api_key.startswith("AQ."))
        prompt = (
            "Classify this IT incident ticket into JSON with keys 'priority' (P1, P2, P3, or P4) "
            "and 'category' (GENERAL, NETWORK, or DATABASE). Return ONLY valid JSON.\n"
            f"Title: {title}\nDescription: {description}"
        )
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
        )
        text = response.text.strip().removeprefix("```json").removesuffix("```").strip()
        data = json.loads(text)
        priority = data.get("priority", "P3").upper()
        category = data.get("category", "GENERAL").upper()
        if priority not in {"P1", "P2", "P3", "P4"}:
            priority = "P3"
        if category not in {"GENERAL", "NETWORK", "DATABASE"}:
            category = "GENERAL"
        return priority, category
    except Exception:
        return triage_fallback(title, description)

@app.post("/predict", response_model=PredictionOutput)
def predict_ticket(ticket: TicketInput):
    priority, category = triage_with_gemini(ticket.title, ticket.description)

    priority_map = {"P1": 1, "P2": 2, "P3": 3, "P4": 4}
    category_map = {"GENERAL": 0, "NETWORK": 1, "DATABASE": 2}

    features = pd.DataFrame([{
        "priority_num": priority_map[priority],
        "category_code": category_map[category],
        "reassignment_count": ticket.reassignment_count,
        "desc_length": len(ticket.description),
    }])

    prob = float(rf_model.predict_proba(features)[0][1])
    return PredictionOutput(
        priority=priority,
        category=category,
        breach_probability=round(prob, 4),
    )
