import React from 'react';

const Team = () => {
  return (
    <section className="relative py-32 px-6 overflow-hidden">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-cyan-400 text-sm font-medium tracking-widest uppercase mb-4">Team</p>
          <h2 className="text-4xl md:text-5xl font-bold">
            Built by experts
          </h2>
        </div>

        {/* Founder Card */}
        <div className="glass rounded-2xl p-8 md:p-12 card-hover relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-cyan-500 to-emerald-500" />
          
          <div className="grid md:grid-cols-[1fr_2fr] gap-8 items-center">
            {/* Avatar Placeholder */}
            <div className="flex justify-center md:justify-start">
              <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-white/10 flex items-center justify-center">
                <span className="text-5xl">👨‍💻</span>
              </div>
            </div>
            
            {/* Bio */}
            <div>
              <h3 className="text-2xl font-bold mb-1">Jake Bienkiewicz</h3>
              <p className="text-cyan-400 mb-4">Founder & CEO</p>
              
              <p className="text-white/60 leading-relaxed mb-6">
                Licensed architect with 15+ years of experience at the intersection of building design and technology. 
                Currently at MathWorks, where he's spent a decade solving the gap between BIM models designed for 
                construction documentation and those needed for simulation.
              </p>
              
              <div className="flex flex-wrap gap-3">
                <span className="domain-badge">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full" />
                  Architecture
                </span>
                <span className="domain-badge">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full" />
                  Building Physics
                </span>
                <span className="domain-badge">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full" />
                  Spatial AI
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Company Info */}
        <div className="mt-12 text-center">
          <p className="text-white/40 text-sm">
            Building Physics Studio LLC · Massachusetts, USA
          </p>
        </div>
      </div>
    </section>
  );
};

export default Team;
