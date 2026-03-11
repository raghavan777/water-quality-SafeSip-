import serial
import time
import csv
import requests
from raspberry_pi_inference import predict_water_quality

# ---------------- SERIAL SETUP ----------------
SERIAL_PORT = "/dev/ttyUSB0"
BAUD_RATE = 9600

try:
    ser = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=1)
    time.sleep(2)
    print("📡 Arduino → USB → ML pipeline started")
    print("Listening on", SERIAL_PORT)
except Exception as e:
    print("❌ Serial connection failed:", e)
    ser = None

# ---------------- CSV SETUP ----------------
CSV_FILE = "water_readings.csv"

try:
    with open(CSV_FILE, "x", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([
            "timestamp", "pH", "TDS", "Turbidity", "Temperature", "Risk"
        ])
except FileExistsError:
    pass

# ---------------- BACKEND ----------------
BACKEND_URL = "http://127.0.0.1:8000/readings/"
USER_ID = 1

# ---------------- PARSER ----------------
def parse_arduino_line(line):
    """
    Temp: 27.00 °C | TDS: 420.00 ppm | Turbidity: 48.00 NTU | pH: 7.00
    """
    try:
        parts = line.split("|")
        temperature = float(parts[0].split(":")[1].replace("°C", "").strip())
        tds = float(parts[1].split(":")[1].replace("ppm", "").strip())
        turbidity = float(parts[2].split(":")[1].replace("NTU", "").strip())
        ph = float(parts[3].split(":")[1].strip())
        return ph, tds, turbidity, temperature
    except Exception as e:
        print("⚠️ Parse error:", e)
        return None

# ---------------- MAIN LOOP ----------------
while True:
    try:
        if ser is None:
            break

        line = ser.readline().decode("utf-8", errors="ignore").strip()
        if not line:
            continue

        print("Raw:", line)
        parsed = parse_arduino_line(line)
        if not parsed:
            continue

        ph, tds, turbidity, temperature = parsed

        if temperature == -127:
            temperature = 25.0  # sensor fallback

        # -------- ML --------
        prediction = predict_water_quality(
            pH=ph,
            tds=tds,
            turbidity=turbidity,
            temperature=temperature
        )

        risk_level = prediction["risk_level"]  # ✅ STRING ONLY

        print(f"Inputs → pH:{ph}, TDS:{tds}, Turbidity:{turbidity}, Temp:{temperature}")
        print("Predicted Risk:", prediction)
        print("-" * 60)

        # -------- CSV --------
        with open(CSV_FILE, "a", newline="") as f:
            writer = csv.writer(f)
            writer.writerow([
                time.strftime("%Y-%m-%d %H:%M:%S"),
                ph, tds, turbidity, temperature, risk_level
            ])

        # -------- BACKEND --------
        payload = {
            "user_id": USER_ID,
            "ph": ph,
            "tds": tds,
            "turbidity": turbidity,
            "temperature": temperature,
            "risk": risk_level
        }

        response = requests.post(BACKEND_URL, json=payload)
        if response.status_code == 200:
            print("✅ Sent to backend")
        else:
            print(f"❌ Backend error {response.status_code}: {response.text}")

        time.sleep(2)

    except KeyboardInterrupt:
        print("\n🛑 Stopped by user")
        break




