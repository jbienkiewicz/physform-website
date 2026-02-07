import React from 'react';

const Problem = () => {
  return (
    <section className="relative py-32 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-20">
          <p className="text-cyan-400 text-sm font-medium tracking-widest uppercase mb-4">The Problem</p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight max-w-4xl mx-auto">
            Robots master <span className="text-white/30">geometry</span>.
            <br />
            <span className="gradient-text-subtle">Physics</span> is the next frontier.
          </h2>
        </div>

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-16 items-center">
          {/* Left - Problem Statement */}
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Synthetic scenes lack physics</h3>
                  <p className="text-white/50 leading-relaxed">
                    Current simulation environments treat walls as visual barriers, not as thermal conductors, RF attenuators, or acoustic reflectors.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Real-world transfer hits a ceiling</h3>
                  <p className="text-white/50 leading-relaxed">
                    Robots trained on geometry-only data navigate well—but miss the invisible forces that shape building behaviour: RF signals, heat, sound.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Simulation is expensive</h3>
                  <p className="text-white/50 leading-relaxed">
                    Running physics simulations for every building, every material, at scale—it doesn't scale. You need a smarter approach.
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
                  <rect x="50" y="80" width="200" height="170" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                  
                  {/* Grid pattern */}
                  {[0, 1, 2, 3].map(i => (
                    <line key={`h${i}`} x1="50" y1={80 + i * 42.5} x2="250" y2={80 + i * 42.5} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                  ))}
                  {[0, 1, 2, 3, 4].map(i => (
                    <line key={`v${i}`} x1={50 + i * 50} y1="80" x2={50 + i * 50} y2="250" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                  ))}
                  
                  {/* Missing physics indicator - question marks */}
                  <text x="100" y="140" fill="rgba(255,100,100,0.4)" fontSize="24" fontWeight="bold">?</text>
                  <text x="180" y="180" fill="rgba(255,100,100,0.4)" fontSize="24" fontWeight="bold">?</text>
                  <text x="140" y="220" fill="rgba(255,100,100,0.4)" fontSize="24" fontWeight="bold">?</text>
                  
                  {/* Label */}
                  <text x="150" y="280" fill="rgba(255,255,255,0.3)" fontSize="12" textAnchor="middle">Geometry only</text>
                </svg>

                {/* Crossed out overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 border-4 border-red-500/30 rounded-full flex items-center justify-center">
                    <div className="w-full h-1 bg-red-500/30 rotate-45 absolute" />
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative blur */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-red-500/10 rounded-full blur-3xl" />
          </div>
        </div>

        {/* Bottom Quote */}
        <div className="mt-24 text-center">
          <blockquote className="text-2xl md:text-3xl text-white/70 font-light italic max-w-4xl mx-auto">
            "The indoor environment is the last frontier of spatial AI.
            <br className="hidden md:block" />
            <span className="text-white">It's governed by physics, not just geometry."</span>
          </blockquote>
        </div>
      </div>
    </section>
  );
};

export default Problem;
