const BackgroundGlow = () => {
  return (
    <div className="absolute inset-0 -z-10">
      <div className="absolute -top-50 left-1/2 -translate-x-1/2 w-175 h-175 bg-blue-600/30 rounded-full blur-[160px]" />
      <div className="absolute -bottom-75 -right-50 w-150 h-150 bg-purple-600/20 rounded-full blur-[180px]" />
    </div>
  );
};

export default BackgroundGlow;
