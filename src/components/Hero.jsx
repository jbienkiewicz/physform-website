import React from 'react';

const Hero = () => {
  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden">
      {/* Background layers */}
      <div className="mesh-gradient" />
      <div className="grid-bg" />
      
      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20">
        {/* Badge */}
        <div className="fade-in mb-8 flex justify-center">
          <div className="domain-badge">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-white/70">Now accepting partnership inquiries</span>
          </div>
        </div>

        {/* Main Headline */}
        <h1 className="fade-in fade-in-delay-1 text-center">
          <span className="block text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-4">
            Physics-Labeled
          </span>
          <span className="block text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight gradient-text">
            Synthetic Data
          </span>
          <span className="block text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight mt-2">
            for Spatial AI
          </span>
        </h1>

        {/* Subheadline */}
        <p className="fade-in fade-in-delay-2 text-center text-lg sm:text-xl md:text-2xl text-white/60 max-w-3xl mx-auto mt-8 leading-relaxed">
          Teaching machines how buildings <em className="text-white/80 not-italic">behave</em>, not just how they look.
          <br className="hidden sm:block" />
          Validated physics across RF, thermal, acoustic, and friction domains.
        </p>

        {/* Key Stat */}
        <div className="fade-in fade-in-delay-3 flex justify-center mt-12">
          <div className="glass rounded-2xl px-8 py-6 flex items-center gap-8">
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-cyan-400 stat-value">80%</div>
              <div className="text-sm text-white/50 mt-1">with physics</div>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-white/30 stat-value">25%</div>
              <div className="text-sm text-white/50 mt-1">baseline</div>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold gradient-text stat-value">3.2×</div>
              <div className="text-sm text-white/50 mt-1">improvement</div>
            </div>
          </div>
        </div>

        {/* CTAs */}
        <div className="fade-in fade-in-delay-4 flex flex-col sm:flex-row justify-center gap-4 mt-12">
          <a href="#partnership" className="btn-primary text-center text-lg">
            Partner With Us
          </a>
          <a href="#technology" className="btn-secondary text-center text-lg">
            Explore Technology
          </a>
        </div>

        {/* Scroll Indicator */}
        <div className="fade-in fade-in-delay-5 absolute bottom-10 left-1/2 -translate-x-1/2">
          <div className="flex flex-col items-center gap-2 text-white/30">
            <span className="text-xs tracking-widest uppercase">Scroll</span>
            <div className="w-px h-8 bg-gradient-to-b from-white/30 to-transparent" />
          </div>
        </div>
      </div>

      {/* Floating Orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl float" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl float" style={{ animationDelay: '-3s' }} />
    </section>
  );
};

export default Hero;
