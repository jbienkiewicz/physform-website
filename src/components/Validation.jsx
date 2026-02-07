import React from 'react';

const Validation = () => {
  const validationPoints = [
    {
      title: "DAAG Framework",
      description: "Deterministic Architecturally-Aware Generation ensures every building is reproducible, validated, and architecturally correct.",
      stat: "99.3%",
      statLabel: "validation accuracy"
    },
    {
      title: "Building-Level Splits",
      description: "No data leakage. Each building appears only in train OR test—never both. True generalization testing.",
      stat: "100%",
      statLabel: "split integrity"
    },
    {
      title: "NIST Benchmarking",
      description: "Thermal predictions validated against DOE reference buildings. Real-world accuracy, not just synthetic metrics.",
      stat: "Blind",
      statLabel: "test protocol"
    }
  ];

  return (
    <section className="relative py-32 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-20">
          <p className="text-cyan-400 text-sm font-medium tracking-widest uppercase mb-4">Validation</p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight max-w-4xl mx-auto">
            Rigorously tested,
            <br />
            <span className="gradient-text">scientifically validated</span>
          </h2>
          <p className="text-xl text-white/50 mt-6 max-w-2xl mx-auto">
            Not just synthetic benchmarks. Real engineering standards. Real validation protocols.
          </p>
        </div>

        {/* Validation Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {validationPoints.map((point, index) => (
            <div key={point.title} className="glass rounded-2xl p-8 card-hover relative group">
              {/* Glow on hover */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="relative">
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-4xl font-bold text-cyan-400 stat-value">{point.stat}</span>
                  <span className="text-sm text-white/40">{point.statLabel}</span>
                </div>
                
                <h3 className="text-xl font-semibold mb-3">{point.title}</h3>
                <p className="text-white/50 leading-relaxed text-sm">{point.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Methodology Note */}
        <div className="glass rounded-2xl p-8 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-cyan-500/5 to-transparent" />
          
          <div className="relative grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl md:text-3xl font-bold mb-4">
                Engineering-grade data
              </h3>
              <p className="text-white/60 leading-relaxed mb-6">
                Every material property in PhysForm traces back to published engineering standards. No guesswork. No interpolation. Certified values that match what engineers use in practice.
              </p>
              
              <div className="flex flex-wrap gap-3">
                <span className="domain-badge">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full" />
                  ASHRAE 90.1
                </span>
                <span className="domain-badge">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full" />
                  ITU-R P.2040-1
                </span>
                <span className="domain-badge">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full" />
                  ASTM E90
                </span>
              </div>
            </div>
            
            <div className="space-y-4">
              {/* Sample material properties */}
              <div className="glass rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-white/60">Concrete Wall (8")</span>
                  <span className="text-xs text-cyan-400 font-mono">R-1.35 | ε=6.0 | STC 51</span>
                </div>
              </div>
              <div className="glass rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-white/60">Double-Pane Glass</span>
                  <span className="text-xs text-cyan-400 font-mono">R-2.04 | ε=7.0 | STC 31</span>
                </div>
              </div>
              <div className="glass rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-white/60">Steel Stud + Gypsum</span>
                  <span className="text-xs text-cyan-400 font-mono">R-4.20 | ε=4.5 | STC 42</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Validation;
