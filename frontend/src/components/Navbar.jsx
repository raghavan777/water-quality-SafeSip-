const Navbar = () => {
  return (
    <nav className="mx-auto mt-10 w-fit rounded-full bg-white/5 backdrop-blur-xl px-10 py-3 flex items-center gap-12">
      <span className="text-blue-500 font-semibold">SafeSip</span>

      <div className="flex gap-10 text-sm text-gray-400">
        <a className="text-white">Home</a>
        <a>FAQ</a>
        <a>Contact</a>
      </div>
    </nav>
  );
};

export default Navbar;
