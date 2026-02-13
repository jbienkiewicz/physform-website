import React from 'react';

const Technology = () => {
  const specs = [
    { label: "Building Archetypes", value: "20+", detail: "Office, hospital, warehouse, lab, retail..." },
    { label: "Materials Library", value: "45+", detail: "Concrete, glass, steel, drywall, insulation..." },
    { label: "Physics Channels", value: "11", detail: "Thermal, RF, acoustic, friction properties" },
    { label: "Resolution", value: "0.125m", detail: "Voxel grid spatial resolution" },
    { label: "Codebase", value: "30K+", detail: "Lines of production Python" },
    { label: "Test Coverage", value: "117", detail: "Passing validation tests" },
  ];

  const integrations = [
    { name: "NVIDIA Isaac Sim", status: "Validated" },
    { name: "Omniverse USD", status: "Supported" },
    { name: "HDF5 Export", status: "Production" },
    { name: "PyTorch", status: "Native" },
  ];

  return (
    <section className="relative py-32 px-6 overflow-hidden bg-gradient-to-b from-transparent via-white/[0.01] to-transparent">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-20">
          <p className="text-cyan-400 text-sm font-medium tracking-widest uppercase mb-4">Technology</p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
            Production-ready
            <br />
            <span className="text-white/30">infrastructure</span>
          </h2>
        </div>

        {/* Architecture Diagram */}
        <div className="glass rounded-2xl p-8 md:p-12 mb-16">
          <h3 className="text-xl font-semibold mb-8 text-center text-white/60">Pipeline Architecture</h3>
          
          <div className="flex flex-wrap justify-center items-center gap-4 md:gap-6">
            {/* Pipeline Steps */}
            {["DAAG Generators", "Voxelization", "Physics Labeling", "HDF5 Export", "Model Training"].map((step, i) => (
              <React.Fragment key={step}>
                <div className="glass rounded-xl px-6 py-4 text-center min-w-[140px]">
                  <div className="text-sm font-medium text-white/80">{step}</div>
                </div>
                {i < 4 && (
                  <svg className="w-6 h-6 text-cyan-500/50 hidden md:block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Data Flow Visualization */}
          <div className="mt-12 grid md:grid-cols-3 gap-6 text-center">
            <div className="p-6">
              <div className="text-4xl mb-3">🏗️</div>
              <div className="text-lg font-medium mb-1">Input</div>
              <div className="text-sm text-white/40">Seed + Archetype → Building</div>
            </div>
            <div className="p-6">
              <div className="text-4xl mb-3">📦</div>
              <div className="text-lg font-medium mb-1">Transform</div>
              <div className="text-sm text-white/40">Geometry → Voxels + Physics</div>
            </div>
            <div className="p-6">
              <div className="text-4xl mb-3">🧠</div>
              <div className="text-lg font-medium mb-1">Output</div>
              <div className="text-sm text-white/40">ML-Ready Training Data</div>
            </div>
          </div>
        </div>

        {/* Specs Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-16">
          {specs.map((spec) => (
            <div key={spec.label} className="glass rounded-xl p-6 stat-card card-hover">
              <div className="text-3xl md:text-4xl font-bold text-cyan-400 stat-value mb-2">
                {spec.value}
              </div>
              <div className="text-sm font-medium text-white/80 mb-1">{spec.label}</div>
              <div className="text-xs text-white/40">{spec.detail}</div>
            </div>
          ))}
        </div>

        {/* Integrations */}
        <div className="text-center">
          <h3 className="text-lg font-medium text-white/60 mb-6">Integrations</h3>
          <div className="flex flex-wrap justify-center gap-4">
            {integrations.map((integration) => (
              <div key={integration.name} className="glass rounded-lg px-5 py-3 flex items-center gap-3">
                <div className="w-2 h-2 bg-emerald-400 rounded-full" />
                <span className="text-sm font-medium">{integration.name}</span>
                <span className="text-xs text-white/40">{integration.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Technology;
