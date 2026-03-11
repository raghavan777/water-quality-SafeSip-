from fastapi import FastAPI, HTTPException, Depends, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
import asyncio
import joblib
import pandas as pd

from database import SessionLocal, engine
import models
import sms

# ================= FASTAPI APP =================
app = FastAPI(title="SAFESIP Water Quality Backend")

# ================= CORS =================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================= DB =================
models.Base.metadata.create_all(bind=engine)

# ================= LOAD ML MODELS =================
risk_model = joblib.load("../risk_model.pkl")
disease_model = joblib.load("../disease_model.pkl")
le_disease = joblib.load("../disease_label_encoder.pkl")

# ================= SCHEMAS =================
class ReadingSchema(BaseModel):
    user_id: int
    ph: float
    tds: float
    turbidity: float
    temperature: float

class PredictSchema(BaseModel):
    ph: float
    tds: float
    turbidity: float
    temperature: float

# ================= DB DEPENDENCY =================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ================= HELPERS =================
def build_df(ph, turbidity, tds, temperature):
    return pd.DataFrame([{
        "pH": ph,
        "Turbidity_NTU": turbidity,
        "TDS_ppm": tds,
        "Temperature_C": temperature
    }])

# ================= ML PREDICTIONS =================
def predict_risk(ph, turbidity, tds, temperature):
    df = build_df(ph, turbidity, tds, temperature)
    code = int(risk_model.predict(df)[0])
    return {0: "Low", 1: "Moderate", 2: "High"}.get(code, "Unknown")

def predict_disease(ph, turbidity, tds, temperature):
    df = build_df(ph, turbidity, tds, temperature)
    code = int(disease_model.predict(df)[0])
    return str(le_disease.inverse_transform([code])[0])

# ================= AI EXPLANATION =================
def explain_disease_risk(ph, turbidity, tds, temperature, risk):
    reasons = []

    if ph < 6.5 or ph > 8.5:
        reasons.append(f"Abnormal pH ({ph}) supports harmful bacterial growth")

    if turbidity > 5:
        reasons.append(f"High turbidity ({turbidity} NTU) indicates microbial contamination")

    if tds > 300:
        reasons.append(f"High TDS ({tds} ppm) may contain harmful dissolved solids")

    if temperature > 30:
        reasons.append(f"Warm temperature ({temperature}°C) accelerates bacterial growth")

    if risk == "High":
        summary = "Water conditions strongly favor waterborne diseases such as cholera, typhoid, and diarrhea."
    elif risk == "Moderate":
        summary = "Water quality is borderline and may cause gastrointestinal irritation if consumed continuously."
    else:
        summary = "Water quality is within safe limits for consumption."

    return {
        "summary": summary,
        "reasons": reasons
    }

# ================= WEBSOCKET =================
connected_clients = set()

async def broadcast_reading(data):
    disconnected = set()
    for ws in connected_clients:
        try:
            await ws.send_json(data)
        except:
            disconnected.add(ws)
    connected_clients.difference_update(disconnected)

@app.websocket("/ws/latest-reading")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connected_clients.add(websocket)
    try:
        while True:
            await asyncio.sleep(10)  # keep connection alive
    except:
        pass
    finally:
        connected_clients.remove(websocket)

# ================= POST READING (ASYNC) =================
@app.post("/readings/")
async def create_reading(reading: ReadingSchema, db: Session = Depends(get_db)):
    risk = predict_risk(
        reading.ph, reading.turbidity, reading.tds, reading.temperature
    )
    disease = predict_disease(
        reading.ph, reading.turbidity, reading.tds, reading.temperature
    )

    db_reading = models.Reading(
        user_id=reading.user_id,
        ph=reading.ph,
        tds=reading.tds,
        turbidity=reading.turbidity,
        temperature=reading.temperature,
        risk=risk,
        disease=disease
    )

    db.add(db_reading)
    db.commit()
    db.refresh(db_reading)

    # Telegram alert for HIGH
    if risk == "High":
        sms.send_alert(
            f"🚨 SAFESIP ALERT 🚨\n"
            f"Risk: {risk}\n"
            f"Disease: {disease}\n"
            f"pH: {reading.ph}\n"
            f"TDS: {reading.tds}\n"
            f"Turbidity: {reading.turbidity}\n"
            f"Temp: {reading.temperature}°C"
        )

    explanation = explain_disease_risk(
        reading.ph, reading.turbidity, reading.tds, reading.temperature, risk
    )

    response = {
        "id": db_reading.id,
        "user_id": db_reading.user_id,
        "ph": db_reading.ph,
        "tds": db_reading.tds,
        "turbidity": db_reading.turbidity,
        "temperature": db_reading.temperature,
        "risk": db_reading.risk,
        "disease": db_reading.disease,
        "ai_explanation": explanation
    }

    # 🔴 LIVE PUSH TO DASHBOARD
    asyncio.create_task(broadcast_reading(response))

    return {"status": "success", **response}

# ================= GET LATEST =================
@app.get("/readings/latest")
def get_latest_reading(db: Session = Depends(get_db)):
    r = db.query(models.Reading).order_by(models.Reading.timestamp.desc()).first()
    if not r:
        raise HTTPException(status_code=404, detail="No readings found")

    explanation = explain_disease_risk(
        r.ph, r.turbidity, r.tds, r.temperature, r.risk
    )

    return {
        "id": r.id,
        "user_id": r.user_id,
        "ph": r.ph,
        "tds": r.tds,
        "turbidity": r.turbidity,
        "temperature": r.temperature,
        "risk": r.risk,
        "disease": r.disease,
        "ai_explanation": explanation
    }

# ================= TEST APIs =================
@app.post("/predict/risk")
def test_risk(data: PredictSchema):
    return {"risk": predict_risk(data.ph, data.turbidity, data.tds, data.temperature)}

@app.post("/predict/disease")
def test_disease(data: PredictSchema):
    return {"disease": predict_disease(data.ph, data.turbidity, data.tds, data.temperature)}

# ================= ROOT =================
@app.get("/")
def root():
    return {"message": "SAFESIP Backend Running"}
