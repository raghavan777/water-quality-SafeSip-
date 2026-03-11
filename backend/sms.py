import requests

# ---------------- TELEGRAM CONFIG ----------------
BOT_TOKEN = "8240052036:AAHsl7s4TK_kaMb9GAfiK_sXNabKKDFzvV8"
CHAT_ID = "6029514385"  # Your Telegram ID

# ---------------- SEND TELEGRAM ALERT ----------------
def send_alert(message: str):
    """
    Sends a Telegram message to your account
    """
    try:
        url = f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage"
        data = {"chat_id": CHAT_ID, "text": message}
        requests.post(url, data=data)
        print(f"✅ Telegram alert sent: {message}")
    except Exception as e:
        print(f"❌ Failed to send Telegram alert: {e}")
