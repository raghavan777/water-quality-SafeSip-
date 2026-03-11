import AnimatedTitle from "./AnimatedTitle";

const GlassHero = () => (
  <div className="relative mt-20 mb-24 px-6 flex justify-center">
    {/* Water ripple glow */}
    <div className="absolute w-130 h-130 bg-blue-500/20 blur-[160px] rounded-full animate-pulse" />

    <div className="
      relative
      backdrop-blur-3xl
      bg-white/5
      border border-white/10
      rounded-[3rem]
      px-12 py-16
      shadow-[0_0_60px_rgba(0,0,0,0.6)]
      max-w-5xl w-full
      text-center
      overflow-hidden
    ">
      {/* Ripple overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08)_0%,transparent_60%)] animate-[pulse_6s_infinite]" />

      <AnimatedTitle text="SAFESIP" />

      <p className="mt-8 text-xl text-gray-300 max-w-2xl mx-auto">
        AI-powered real-time water safety intelligence with predictive health alerts.
      </p>
    </div>
  </div>
);

export default GlassHero;
