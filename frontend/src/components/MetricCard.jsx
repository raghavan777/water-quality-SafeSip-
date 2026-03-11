{/*
const MetricCard = ({ title, value, unit, gradient }) => {
  return (
    <div
      className={`
        glass glow
        p-6 rounded-2xl
        transform transition ease-in-out duration-300
        hover:scale-110
      `}
    >
      <p className="text-sm uppercase tracking-widest text-gray-400 mb-2">
        {title}
      </p>

      <h2
        className={`text-4xl font-bold bg-linear-to-r ${gradient} bg-clip-text text-transparent`}
      >
        {value}
        <span className="text-xl ml-1">{unit}</span>
      </h2>
    </div>
  );
};

export default MetricCard;*/}

import ProgressBar from "./ProgressBar";

const MetricCard = ({ title, value, unit, max, color, icon }) => {
  return (
    <div
      className="
        glass glow
        rounded-2xl p-6
        transform transition ease-in-out duration-300
        hover:scale-110
      "
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm tracking-widest text-gray-400 uppercase">
          {title}
        </h3>
        <span className="text-2xl">{icon}</span>
      </div>

      <div className="text-4xl font-bold text-white mb-4">
        {value}
        <span className="text-lg text-gray-400 ml-1">{unit}</span>
      </div>

      <ProgressBar value={value} max={max} color={color} />
    </div>
  );
};

export default MetricCard;