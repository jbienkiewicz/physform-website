import React from 'react';

const Results = () => {
  const domains = [
    {
      name: "RF Propagation",
      improvement: "45%",
      metric: "fewer signal drops",
      description: "Robots maintain connectivity by understanding wall attenuation",
      icon: "📡",
      color: "cyan"
    },
    {
      name: "Thermal Awareness",
      improvement: "100%",
      metric: "vs 0% baseline",
      description: "Complete success on thermal-sensitive navigation tasks",
      icon: "🌡️",
      color: "orange"
    },
    {
      name: "Acoustic Zones",
      improvement: "79%",
      metric: "fewer boundary violations",
      description: "Respects quiet zones and sound barriers",
      icon: "🔊",
      color: "purple"
    },
    {
      name: "Surface Friction",
      improvement: "24%",
      metric: "faster navigation",
      description: "Anticipates floor material changes for smoother motion",
      icon: "⚡",
      color: "emerald"
    }
  ];

  return (
    <section id="results" className="relative py-32 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-20">
          <p className="text-cyan-400 text-sm font-medium tracking-widest uppercase mb-4">Proof of Concept</p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
            Robot navigation proves
            <br />
            <span className="gradient-text">the physics thesis</span>
          </h2>
          <p className="text-xl text-white/50 mt-6 max-w-2xl mx-auto">
            Same robot. Same environment. Only difference: physics observation. This validates the platform approach.
          </p>
        </div>

        {/* Main Stat Hero */}
        <div className="glass rounded-3xl p-12 md:p-16 mb-16 relative overflow-hidden glow">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-emerald-500/5" />
          
          <div className="relative grid md:grid-cols-3 gap-8 md:gap-12 text-center">
            <div>
              <div className="text-6xl md:text-7xl lg:text-8xl font-bold gradient-text stat-value">73%</div>
              <div className="text-lg text-white/60 mt-2">Physics-informed navigation</div>
            </div>
            
            <div className="flex items-center justify-center">
              <div className="text-4xl md:text-5xl text-white/20">vs</div>
            </div>
            
            <div>
              <div className="text-6xl md:text-7xl lg:text-8xl font-bold text-white/20 stat-value">52%</div>
              <div className="text-lg text-white/60 mt-2">Geometry-only baseline</div>
            </div>
          </div>
          
          <div className="relative text-center mt-12 pt-8 border-t border-white/10">
            <div className="inline-flex items-center gap-3 text-xl md:text-2xl">
              <span className="text-white/60">That's a</span>
              <span className="text-3xl md:text-4xl font-bold text-emerald-400">40%</span>
              <span className="text-white/60">improvement in robot navigation success</span>
            </div>
          </div>
        </div>

        {/* Four Domains Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {domains.map((domain, _index) => (
            <div 
              key={domain.name}
              className="glass rounded-2xl p-8 card-hover stat-card group"
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <span className="text-4xl">{domain.icon}</span>
                  <h3 className="text-xl font-semibold mt-3">{domain.name}</h3>
                </div>
                <div className="text-right">
                  <div className={`text-4xl font-bold ${
                    domain.color === 'cyan' ? 'text-cyan-400' :
                    domain.color === 'orange' ? 'text-orange-400' :
                    domain.color === 'purple' ? 'text-purple-400' :
                    'text-emerald-400'
                  } stat-value`}>
                    {domain.improvement}
                  </div>
                  <div className="text-sm text-white/40">{domain.metric}</div>
                </div>
              </div>
              <p className="text-white/50">{domain.description}</p>
            </div>
          ))}
        </div>

        {/* Validation Chain */}
        <div className="glass rounded-2xl p-8 md:p-10 mb-8">
          <h3 className="text-xl font-semibold mb-6 text-center">The Validation Chain</h3>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6">
            <div className="glass rounded-xl px-6 py-4 text-center">
              <div className="text-2xl font-bold text-emerald-400 stat-value">r = 0.74</div>
              <div className="text-sm text-white/50 mt-1">Encoder → Physics</div>
            </div>
            <div className="text-white/30 text-2xl">→</div>
            <div className="glass rounded-xl px-6 py-4 text-center">
              <div className="text-2xl font-bold text-cyan-400 stat-value">+40%</div>
              <div className="text-sm text-white/50 mt-1">Physics → Robots</div>
            </div>
            <div className="text-white/30 text-2xl">→</div>
            <div className="glass rounded-xl px-6 py-4 text-center bg-gradient-to-br from-cyan-500/10 to-emerald-500/10">
              <div className="text-2xl font-bold gradient-text stat-value">✓</div>
              <div className="text-sm text-white/50 mt-1">Encoder → Robots</div>
            </div>
          </div>
          <p className="text-center text-white/40 text-sm mt-6">
            Our encoder predicts physics accurately. Physics improves robot navigation. Therefore, our encoder helps robots.
          </p>
        </div>

        {/* Validation Note */}
        <div className="text-center">
          <div className="inline-flex items-center gap-3 glass rounded-full px-6 py-3">
            <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-white/60">Tested across 12 building archetypes in NVIDIA Isaac Sim</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Results;
