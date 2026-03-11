#include <OneWire.h>
#include <DallasTemperature.h>
#include <LiquidCrystal_I2C.h>

// ---------- PIN DEFINITIONS ----------
#define ONE_WIRE_BUS 2      // DS18B20
#define PH_PIN A0
#define TDS_PIN A1
#define TURBIDITY_PIN A2

// ---------- OBJECTS ----------
OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);
LiquidCrystal_I2C lcd(0x27, 16, 2);

// ---------- VARIABLES ----------
float temperature;
float pHValue;
float tdsValue;
float turbidityValue;

void setup() {
  Serial.begin(9600);

  sensors.begin();
  lcd.init();
  lcd.backlight();

  lcd.setCursor(0, 0);
  lcd.print("Water Quality");
  lcd.setCursor(0, 1);
  lcd.print("Initializing");
  delay(2000);
}

void loop() {

  // ---------- TEMPERATURE ----------
  sensors.requestTemperatures();
  temperature = sensors.getTempCByIndex(0);

  // ---------- pH SENSOR ----------
  int phRaw = analogRead(PH_PIN);
  float phVoltage = phRaw * (5.0 / 1023.0);
  pHValue = 3.5 * phVoltage;   // Calibration factor (adjust if needed)

  // ---------- TDS SENSOR ----------
  int tdsRaw = analogRead(TDS_PIN);
  float tdsVoltage = tdsRaw * (5.0 / 1023.0);
  tdsValue = (133.42 * pow(tdsVoltage, 3)
             - 255.86 * pow(tdsVoltage, 2)
             + 857.39 * tdsVoltage) * 0.5;

  // ---------- TURBIDITY SENSOR ----------
  int turbRaw = analogRead(TURBIDITY_PIN);
  float turbVoltage = turbRaw * (5.0 / 1023.0);
  turbidityValue = -1120.4 * turbVoltage * turbVoltage
                   + 5742.3 * turbVoltage
                   - 4352.9;

  if (turbidityValue < 0) turbidityValue = 0;

  // ---------- LCD DISPLAY ----------
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("pH:");
  lcd.print(pHValue, 1);
  lcd.print(" T:");
  lcd.print(temperature, 0);

  lcd.setCursor(0, 1);
  lcd.print("TDS:");
  lcd.print(tdsValue, 0);
  lcd.print(" Tur:");
  lcd.print(turbidityValue, 0);

  // ---------- SERIAL OUTPUT (⚠️ DO NOT CHANGE FORMAT) ----------
  Serial.print("Temp: ");
  Serial.print(temperature, 2);
  Serial.print(" °C | ");

  Serial.print("TDS: ");
  Serial.print(tdsValue, 2);
  Serial.print(" ppm | ");

  Serial.print("Turbidity: ");
  Serial.print(turbidityValue, 2);
  Serial.print(" NTU | ");

  Serial.print("pH: ");
  Serial.println(pHValue, 2);

  delay(2000);  // 2 seconds delay
}

