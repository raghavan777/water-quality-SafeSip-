import joblib
import pandas as pd
import json

# ---------------- LOAD MODELS ----------------
risk_model = joblib.load("risk_model.pkl")
disease_model = joblib.load("disease_model.pkl")
disease_encoder = joblib.load("disease_label_encoder.pkl")

# ---------------- LABEL MAPS ----------------
RISK_LABEL_MAP = {
    0: "Low",
    1: "Moderate",
    2: "High"
}

DISEASE_MESSAGE_MAP = {
    "No disease risk": "Safe for consumption",
    "Possible gastrointestinal irritation risk":
        "Possible gastrointestinal irritation risk",
    "High risk of waterborne diseases (Cholera, Typhoid, Diarrhea)":
        "High risk of waterborne disease"
}

# ---------------- PREDICTION ----------------
def predict_water_quality(pH, turbidity, tds, temperature):
    input_data = pd.DataFrame([{
        "pH": float(pH),
        "Turbidity_NTU": float(turbidity),
        "TDS_ppm": float(tds),
        "Temperature_C": float(temperature)
    }])

    # Risk prediction
    risk_code = int(risk_model.predict(input_data)[0])
    risk_level = RISK_LABEL_MAP.get(risk_code, "Unknown")

    # Disease prediction
    disease_encoded = int(disease_model.predict(input_data)[0])
    raw_disease = disease_encoder.inverse_transform([disease_encoded])[0]

    disease = DISEASE_MESSAGE_MAP.get(
        raw_disease,
        "Potential health risk detected"
    )

    return {
        "risk_level": risk_level,
        "disease": disease
    }

# ---------------- TEST ----------------
if __name__ == "__main__":
    result = predict_water_quality(
        pH=6.5,
        turbidity=4.2,
        tds=420,
        temperature=28
    )

    print(json.dumps(result, indent=4))
