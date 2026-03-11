import { useEffect, useRef, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import BackgroundGlow from "../components/BackgroundGlow";
import ProgressBar from "../components/ProgressBar";

/* ================= VOICE ALERT ================= */
const speakAlert = (text, severity = "high") => {
  if (!("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();

  const selectedVoice =
    severity === "high"
      ? voices.find((v) => v.name.toLowerCase().includes("male")) || voices[0]
      : voices.find((v) => v.name.toLowerCase().includes("female")) || voices[0];

  const msg = new SpeechSynthesisUtterance(text);
  msg.voice = selectedVoice;
  msg.lang = "en-US";
  msg.rate = severity === "high" ? 0.9 : 1;
  msg.pitch = severity === "high" ? 0.9 : 1.2;

  synth.cancel();
  synth.speak(msg);
};

/* ================= METRIC CARD ================= */
const MetricCard = ({ title, value, unit, icon, color }) => (
  <div className={`glass rounded-3xl p-6 hover:scale-[1.05] transition-all shadow-xl`}>
    <div className="flex justify-between items-center mb-3">
      <p className="text-xs tracking-widest text-gray-400 uppercase">{title}</p>
      <span className="text-2xl">{icon}</span>
    </div>
    <div className={`text-4xl font-bold text-white mb-4`}>{value}<span className="text-lg text-gray-400 ml-1">{unit}</span></div>
    <ProgressBar value={Number(value) || 0} max={100} color={color} />
  </div>
);

/* ================= RISK STYLES ================= */
const riskStyles = {
  low: "bg-green-500 text-green-900",
  moderate: "bg-yellow-400 text-black",
  high: "bg-red-600 text-white animate-pulse",
};

/* ================= DASHBOARD ================= */
const Dashboard = () => {
  const [reading, setReading] = useState(null);
  const [history, setHistory] = useState([]);
  const wsRef = useRef(null);
  const alertSpoken = useRef(false);

  useEffect(() => {
    const ws = new WebSocket("ws://127.0.0.1:8000/ws/latest-reading");
    wsRef.current = ws;

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setReading(data);

      setHistory((prev) =>
        [...prev, {
          time: new Date().toLocaleTimeString(),
          ph: data.ph,
          tds: data.tds,
          turbidity: data.turbidity,
          temperature: data.temperature,
        }].slice(-12)
      );

      const risk = data.risk?.toLowerCase();
      if (risk === "high" && !alertSpoken.current) {
        speakAlert("🚨 Warning! Water quality is highly unsafe. Do not drink.", "high");
        alertSpoken.current = true;
      }
      if (risk === "moderate" && !alertSpoken.current) {
        speakAlert("⚠️ Caution! Water quality is moderate.", "moderate");
        alertSpoken.current = true;
      }
      if (risk === "low") alertSpoken.current = false;
    };

    ws.onerror = () => console.error("WebSocket error");
    ws.onclose = () => console.warn("WebSocket disconnected");

    return () => ws.close();
  }, []);

  if (!reading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-gray-400">
        Connecting to SAFESIP sensors…
      </div>
    );
  }

  const risk = reading.risk.toLowerCase();

  return (
    <div className="min-h-screen relative overflow-hidden text-gray-200">
      {/* BACKGROUND */}
      <div className="absolute inset-0 -z-20 bg-linear-to-br from-[#020617] via-[#020617] to-black" />
      <BackgroundGlow />

      {/* SAFESIP HERO */}
      <header className="max-w-6xl mx-auto text-center mt-14">
        <h1 className="text-6xl sm:text-9xl font-extrabold text-white tracking-widest animate-pulse">
          SAFESIP
        </h1>
        <p className="mt-3 text-gray-400 text-lg">AI-Powered Real-Time Water Safety Intelligence</p>
        <p className="mt-2 text-xs text-gray-500">Live data • AI analyzed • Auto alerts enabled</p>
      </header>

      {/* HIGH ALERT */}
      {risk === "high" && (
        <div className="max-w-4xl mx-auto mt-8 px-4">
          <div className="rounded-xl bg-[#F72119] p-4 text-center font-semibold shadow-[0_0_50px_rgba(239,68,68,0.8)] animate-pulse">
            🚨 HIGH RISK ALERT — Water is unsafe for drinking
          </div>
        </div>
      )}

      {/* METRICS */}
      <section className="max-w-6xl mx-auto mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-4 sm:px-6">
        <MetricCard title="Temperature" value={reading.temperature} unit="°C" icon="🌡️" color="purple" />
        <MetricCard title="Turbidity" value={reading.turbidity} unit="NTU" icon="🌫️" color="blue" />
        <MetricCard title="pH Level" value={reading.ph} unit="" icon="💧" color="green" />
        <MetricCard title="TDS" value={reading.tds} unit="ppm" icon="🧪" color="red" />
      </section>

      {/* RISK & DISEASE */}
      <section className="max-w-6xl mx-auto mt-20 grid md:grid-cols-2 gap-8 px-4 sm:px-6">
        <div className="glass rounded-3xl p-8">
          <h2 className="text-xl font-semibold mb-6">Water Risk Level</h2>
          <span className={`px-8 py-3 rounded-full font-bold text-lg ${riskStyles[risk]}`}>
            {reading.risk}
          </span>
        </div>
        <div className="glass rounded-3xl p-8">
          <h2 className="text-xl font-semibold mb-4">Disease Prediction</h2>
          <p className="text-lg font-semibold text-red-400">{reading.disease}</p>
        </div>
      </section>

      {/* AI EXPLANATION */}
      <section className="max-w-6xl mx-auto mt-20 px-4 sm:px-6">
        <div className="glass rounded-3xl p-8">
          <h2 className="text-xl font-semibold mb-4">AI Health Explanation</h2>
          <p className="text-gray-300 mb-4">{reading.ai_explanation.summary}</p>
          <ul className="list-disc list-inside text-gray-400 space-y-2">
            {reading.ai_explanation.reasons.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
          <p className="mt-4 text-xs text-gray-500 italic">Explanation updates in real-time based on live data.</p>
        </div>
      </section>

      {/* LIVE CHART */}
      <section className="max-w-6xl mx-auto mt-24 px-4 sm:px-6">
        <div className="glass rounded-3xl p-8">
          <h2 className="text-xl font-semibold mb-6">Live Sensor Trends</h2>
          <div className="h-65 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line dataKey="ph" stroke="#22c55e" />
                <Line dataKey="tds" stroke="#ef4444" />
                <Line dataKey="turbidity" stroke="#3b82f6" />
                <Line dataKey="temperature" stroke="#a855f7" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-24 pb-10 text-center text-gray-500 text-sm">
        SAFESIP © AI Water Safety Platform
      </footer>
    </div>
  );
};

export default Dashboard;
