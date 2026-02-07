import React from 'react';

const Problem = () => {
  return (
    <section className="relative py-32 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-20">
          <p className="text-cyan-400 text-sm font-medium tracking-widest uppercase mb-4">The Opportunity</p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight max-w-4xl mx-auto">
            Physics is a new layer of
            <br />
            <span className="gradient-text-subtle">building intelligence</span>
          </h2>
        </div>

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-16 items-center">
          {/* Left - Opportunity Statement */}
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Beyond visual barriers</h3>
                  <p className="text-white/50 leading-relaxed">
                    Walls aren't just obstacles—they're thermal conductors, RF attenuators, and acoustic reflectors. That's actionable data.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">An untapped dimension</h3>
                  <p className="text-white/50 leading-relaxed">
                    Robots trained on geometry navigate well. Add physics, and they understand the invisible forces that shape building behaviour.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Label, don't simulate</h3>
                  <p className="text-white/50 leading-relaxed">
                    Running full physics simulations doesn't scale. Labelling buildings with known physics values does—orders of magnitude faster.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right - Visual */}
          <div className="relative">
            <div className="glass rounded-2xl p-8 relative overflow-hidden">
              {/* Abstract building visualization */}
              <div className="aspect-square relative">
                <svg viewBox="0 0 300 300" className="w-full h-full">
                  {/* Building outline */}
                  <rect x="50" y="80" width="200" height="170" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                  
                  {/* Grid pattern */}
                  {[0, 1, 2, 3].map(i => (
                    <line key={`h${i}`} x1="50" y1={80 + i * 42.5} x2="250" y2={80 + i * 42.5} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                  ))}
                  {[0, 1, 2, 3, 4].map(i => (
                    <line key={`v${i}`} x1={50 + i * 50} y1="80" x2={50 + i * 50} y2="250" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                  ))}
                  
                  {/* Physics layers indicator */}
                  <text x="100" y="140" fill="rgba(34,211,238,0.6)" fontSize="20" fontWeight="bold">RF</text>
                  <text x="175" y="175" fill="rgba(52,211,153,0.6)" fontSize="20" fontWeight="bold">θ</text>
                  <text x="130" y="220" fill="rgba(168,85,247,0.6)" fontSize="20" fontWeight="bold">🔊</text>
                  
                  {/* Label */}
                  <text x="150" y="280" fill="rgba(255,255,255,0.5)" fontSize="12" textAnchor="middle">Geometry + Physics</text>
                </svg>

                {/* Glow overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl" />
                </div>
              </div>
            </div>

            {/* Decorative blur */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl" />
          </div>
        </div>

        {/* Bottom Quote */}
        <div className="mt-24 text-center">
          <blockquote className="text-2xl md:text-3xl text-white/70 font-light italic max-w-4xl mx-auto">
            "Indoor environments are governed by invisible physics.
            <br className="hidden md:block" />
            <span className="text-white">We make that physics learnable."</span>
          </blockquote>
        </div>
      </div>
    </section>
  );
};

export default Problem;
