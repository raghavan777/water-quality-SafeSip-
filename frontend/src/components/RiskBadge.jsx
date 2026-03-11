const RiskBadge = ({ level }) => {
  const styles = {
    Low: "from-green-400 to-emerald-500",
    Medium: "from-yellow-400 to-orange-500",
    High: "from-red-500 to-pink-600",
  };

  return (
    <span
      className={`
        inline-block px-6 py-2 rounded-full
        font-semibold tracking-wide
        bg-linear-to-r ${styles[level]}
        text-black
      `}
    >
      {level}
    </span>
  );
};

export default RiskBadge;

