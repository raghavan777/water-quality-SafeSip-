import { useState } from "react";

const AIExplanation = ({ explanation }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="glass rounded-3xl p-8 mt-10">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left flex justify-between items-center"
      >
        <h2 className="text-xl font-semibold">AI Health Explanation</h2>
        <span className="text-xl">{open ? "▲" : "▼"}</span>
      </button>

      <div
        className={`transition-all duration-500 overflow-hidden ${
          open ? "max-h-96 mt-6 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <p className="text-gray-300 mb-4">{explanation.summary}</p>
        <ul className="list-disc list-inside text-gray-400 space-y-2">
          {explanation.reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AIExplanation;
