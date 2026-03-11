import { useEffect, useState } from "react";

const AnimatedTitle = ({ text }) => {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleCount((v) => {
        if (v >= text.length) {
          clearInterval(interval);
          return v;
        }
        return v + 1;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [text]);

  return (
    <h1 className="
      text-[4.5rem] sm:text-[6rem] md:text-[7rem] lg:text-[9rem]
      font-extrabold tracking-tight leading-none
      bg-linear-to-br from-blue-400 via-cyan-300 to-purple-400
      bg-clip-text text-transparent
      drop-shadow-[0_0_35px_rgba(59,130,246,0.55)]
    ">
      {text.split("").map((char, i) => (
        <span
          key={i}
          className={`inline-block transition-all duration-500 ${
            i < visibleCount
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-6"
          }`}
        >
          {char}
        </span>
      ))}
    </h1>
  );
};

export default AnimatedTitle;
