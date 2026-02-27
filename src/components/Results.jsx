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

        {/* Holdout Validation Hero - The Headline Result */}
        <div className="glass rounded-3xl p-12 md:p-16 mb-8 relative overflow-hidden glow">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-cyan-500/5" />
          
          <div className="relative">
            <div className="flex items-center justify-center gap-3 mb-8">
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-sm font-medium rounded-full">HOLDOUT VALIDATION</span>
              <span className="text-white/40 text-sm">12 Unseen Buildings</span>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 md:gap-12 text-center mb-12">
              <div>
                <div className="text-5xl md:text-6xl lg:text-7xl font-bold text-cyan-400 stat-value">+4.2</div>
                <div className="text-lg text-white/60 mt-2">Physics Reward</div>
              </div>
              
              <div className="flex items-center justify-center">
                <div className="text-4xl md:text-5xl text-white/20">vs</div>
              </div>
              
              <div>
                <div className="text-5xl md:text-6xl lg:text-7xl font-bold text-white/20 stat-value">-16.3</div>
                <div className="text-lg text-white/60 mt-2">Geometry Reward</div>
              </div>
            </div>
            
            <div className="text-center pt-8 border-t border-white/10">
              <div className="inline-flex flex-wrap items-center justify-center gap-3 text-xl md:text-2xl mb-6">
                <span className="text-white/60">Physics agents win</span>
                <span className="text-3xl md:text-4xl font-bold text-emerald-400">80%</span>
                <span className="text-white/60">of head-to-head comparisons</span>
              </div>
              
              <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
                <span className="glass rounded-full px-4 py-2">
                  <span className="text-white/40">p-value:</span>
                  <span className="text-emerald-400 font-mono ml-2">&lt; 10⁻⁷</span>
                </span>
                <span className="glass rounded-full px-4 py-2">
                  <span className="text-white/40">Effect size:</span>
                  <span className="text-emerald-400 font-mono ml-2">d = 1.07 (large)</span>
                </span>
                <span className="glass rounded-full px-4 py-2">
                  <span className="text-white/40">Runs:</span>
                  <span className="text-emerald-400 font-mono ml-2">120</span>
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Generalization Note */}
        <div className="glass rounded-xl p-6 mb-16 text-center">
          <p className="text-white/60">
            <span className="text-emerald-400 font-semibold">True generalization:</span> These 12 buildings were never seen during training. 
            Physics-informed agents achieve <span className="text-white font-medium">positive rewards</span> while geometry-only agents score 
            <span className="text-white font-medium"> negative</span>—proving physics representations transfer to new environments.
          </p>
        </div>

        {/* Comprehensive Validation - Secondary */}
        <div className="glass rounded-3xl p-12 md:p-16 mb-16 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-emerald-500/5" />
          
          <div className="relative">
            <p className="text-center text-white/40 text-sm uppercase tracking-widest mb-8">Comprehensive Validation — 200 Runs Across 20 Buildings</p>
            
            <div className="grid md:grid-cols-3 gap-8 md:gap-12 text-center">
              <div>
                <div className="text-6xl md:text-7xl lg:text-8xl font-bold gradient-text stat-value">72%</div>
                <div className="text-lg text-white/60 mt-2">Physics win rate</div>
              </div>
              
              <div className="flex items-center justify-center">
                <div className="text-4xl md:text-5xl text-white/20">vs</div>
              </div>
              
              <div>
                <div className="text-6xl md:text-7xl lg:text-8xl font-bold text-white/20 stat-value">28%</div>
                <div className="text-lg text-white/60 mt-2">Geometry win rate</div>
              </div>
            </div>
            
            <div className="text-center mt-12 pt-8 border-t border-white/10">
              <div className="inline-flex items-center gap-3 text-xl md:text-2xl">
                <span className="text-white/60">Signal advantage:</span>
                <span className="text-3xl md:text-4xl font-bold text-emerald-400">+0.93 dBm</span>
                <span className="text-white/60">(p &lt; 0.000001, d = 0.60)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Four Domains Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {domains.map((domain, index) => (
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

        {/* Validation Note */}
        <div className="text-center">
          <div className="inline-flex items-center gap-3 glass rounded-full px-6 py-3">
            <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-white/60">Validated on 32 buildings across 5 archetypes in NVIDIA Isaac Sim</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Results;
