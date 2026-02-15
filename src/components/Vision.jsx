import React from 'react';

const Vision = () => {
  const useCases = [
    {
      title: "Warehouse Robotics",
      description: "Pre-train AMRs in simulation with physics-aware understanding of floor friction, RF dead zones, and acoustic boundaries.",
      icon: "🏭"
    },
    {
      title: "Smart Buildings",
      description: "Train HVAC optimization models that predict thermal behavior across complex multi-zone spaces (simulation-validated).",
      icon: "🏢"
    },
    {
      title: "Indoor Navigation",
      description: "Simulation-trained AR/VR systems with priors for routing around RF-blocking materials.",
      icon: "🗺️"
    },
    {
      title: "Construction Robotics",
      description: "Pre-train autonomous systems in simulation to adapt to material properties during building assembly.",
      icon: "🔨"
    }
  ];

  return (
    <section id="partnership" className="relative py-32 px-6 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/[0.03] to-transparent" />
      
      <div className="relative max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-20">
          <p className="text-cyan-400 text-sm font-medium tracking-widest uppercase mb-4">Vision</p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight max-w-4xl mx-auto">
            The physics layer for
            <br />
            <span className="gradient-text">indoor spatial AI</span>
          </h2>
          <p className="text-xl text-white/50 mt-6 max-w-3xl mx-auto">
            Pre-train in simulation, deploy with better priors. Foundation models that understand buildings as physical systems—giving the next generation of robotics a stronger starting point for real-world transfer.
          </p>
        </div>

        {/* World Models Vision */}
        <div className="glass rounded-3xl p-8 md:p-12 mb-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-transparent to-emerald-500/5" />
          <div className="relative max-w-4xl mx-auto">
            <p className="text-cyan-400/60 text-xs font-medium tracking-widest uppercase mb-4">The Bigger Picture</p>
            <h3 className="text-2xl md:text-3xl font-bold mb-6">
              Robotics is the first application.
              <span className="gradient-text"> Not the last.</span>
            </h3>
            <p className="text-lg text-white/60 leading-relaxed mb-6">
              The same methodology that improves robot training today—physics-grounded representations of indoor spaces—is the foundation for something larger. As spatial AI evolves toward world models and embodied foundation models, the need for high-fidelity physics understanding of the built environment becomes universal.
            </p>
            <p className="text-white/40 text-sm italic">
              What ImageNet did for computer vision, structured physics data will do for spatial intelligence.
            </p>
          </div>
        </div>

        {/* Use Cases */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {useCases.map((useCase) => (
            <div key={useCase.title} className="glass rounded-2xl p-6 card-hover text-center">
              <div className="text-4xl mb-4">{useCase.icon}</div>
              <h3 className="text-lg font-semibold mb-2">{useCase.title}</h3>
              <p className="text-sm text-white/50">{useCase.description}</p>
            </div>
          ))}
        </div>

        {/* NVIDIA Alignment */}
        <div className="glass rounded-3xl p-8 md:p-16 relative overflow-hidden mb-20">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-cyan-500/5" />
          
          <div className="relative text-center">
            <div className="inline-flex items-center gap-3 glass rounded-full px-4 py-2 mb-8">
              <span className="text-sm text-white/60">Built for</span>
              <span className="font-semibold text-emerald-400">NVIDIA Omniverse & Isaac Sim</span>
            </div>
            
            <h3 className="text-3xl md:text-4xl font-bold mb-6">
              The missing physics intelligence layer
            </h3>
            
            <p className="text-lg text-white/60 max-w-3xl mx-auto mb-10">
              Omniverse simulates physics. PhysForm <em className="text-white/80 not-italic">teaches</em> physics. 
              Together, they create the complete foundation for spatial AI that truly understands indoor environments.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <div className="glass rounded-lg px-6 py-3 text-center">
                <div className="text-2xl font-bold text-white">USD</div>
                <div className="text-xs text-white/40">Native Export</div>
              </div>
              <div className="glass rounded-lg px-6 py-3 text-center">
                <div className="text-2xl font-bold text-white">Isaac</div>
                <div className="text-xs text-white/40">Validated</div>
              </div>
              <div className="glass rounded-lg px-6 py-3 text-center">
                <div className="text-2xl font-bold text-white">RTX</div>
                <div className="text-xs text-white/40">GPU Training</div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <div className="glass rounded-3xl p-12 md:p-16 glow relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-transparent to-cyan-500/10" />
            
            <div className="relative">
              <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
                Ready to partner?
              </h3>
              
              <p className="text-lg text-white/60 max-w-2xl mx-auto mb-10">
                We're actively seeking partnerships with robotics companies, simulation platforms, and teams building the infrastructure for spatial AI and world models.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <a 
                  href="mailto:jake@physform.com?subject=Partnership%20Inquiry"
                  className="btn-primary text-lg inline-flex items-center justify-center gap-2"
                >
                  <span>Start a Conversation</span>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </a>
                <a 
                  href="/PhysForm_Technical_White_Paper.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-lg inline-flex items-center justify-center gap-2"
                >
                  <span>Read White Paper</span>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </a>
              </div>
              
              <p className="text-sm text-white/40 mt-8">
                Building Physics Studio LLC · Massachusetts
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Vision;
