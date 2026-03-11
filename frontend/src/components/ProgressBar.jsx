{/*const ProgressBar = ({ value, max = 100, color = "blue" }) => {
  const percentage = Math.min((value / max) * 100, 100);

  const colorMap = {
    blue: "from-blue-500 to-blue-400",
    purple: "from-purple-500 to-fuchsia-500",
    green: "from-emerald-500 to-green-400",
    red: "from-red-500 to-rose-500",
  };

  return (
    <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden">
      <div
        className={`h-full bg-linear-to-r ${colorMap[color]} transition-all duration-700 ease-out`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

export default ProgressBar;*/}


const ProgressBar = ({ value, max, color }) => {
  const percent = Math.min((value / max) * 100, 100);

  const colors = {
    blue: "from-blue-400 to-blue-600",
    green: "from-green-400 to-emerald-500",
    purple: "from-purple-400 to-violet-600",
    red: "from-red-400 to-pink-600",
  };

  return (
    <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
      <div
        className={`h-full bg-linear-to-r ${colors[color]} transition-all duration-700 ease-in-out`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
};

export default ProgressBar;
