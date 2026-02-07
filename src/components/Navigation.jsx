import React, { useState, useEffect } from 'react';

const Navigation = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'nav-blur py-4' : 'bg-transparent py-6'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center group-hover:scale-105 transition-transform">
            <span className="text-black font-bold">P</span>
          </div>
          <span className="text-lg font-semibold hidden sm:block">PhysForm</span>
        </a>

        {/* Center Links */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#technology" className="text-sm text-white/60 hover:text-white transition-colors">Technology</a>
          <a href="#results" className="text-sm text-white/60 hover:text-white transition-colors">Results</a>
          <a href="#partnership" className="text-sm text-white/60 hover:text-white transition-colors">Partnership</a>
        </div>

        {/* CTA */}
        <a 
          href="mailto:jake@physform.com?subject=Partnership%20Inquiry" 
          className="text-sm font-medium px-5 py-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all"
        >
          Contact
        </a>
      </div>
    </nav>
  );
};

export default Navigation;
