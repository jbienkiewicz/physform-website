import { Suspense, lazy } from 'react';

// Lazy load the heavy 3D component
const Physics3D = lazy(() => import('./Physics3D'));

// Loading fallback
function Loading() {
  return (
    <div className="w-full h-[600px] bg-gradient-to-b from-slate-950 via-slate-900 to-black rounded-2xl flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-4" />
        <p className="text-gray-400 text-sm">Loading 3D visualization...</p>
      </div>
    </div>
  );
}

export default function Physics3DSection() {
  return (
    <section className="py-24 px-6 bg-black">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <p className="text-blue-400 text-sm font-medium tracking-wide uppercase mb-3">
            Interactive Visualization
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-4">
            See physics in 3D
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Explore how RF signals, thermal gradients, and acoustic fields propagate through 
            a multi-story building. Toggle between physics channels and examine the volumetric data.
          </p>
        </div>
        
        {/* 3D Visualization */}
        <div className="relative">
          <Suspense fallback={<Loading />}>
            <Physics3D className="h-[600px]" />
          </Suspense>
          
          {/* Decorative elements */}
          <div className="absolute -top-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        </div>
        
        {/* Features list */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Multi-Physics',
              desc: 'RF signal strength, thermal distribution, and acoustic propagation in one unified view.',
            },
            {
              title: 'Volumetric Data',
              desc: '32×32×8 voxel resolution with real-time color-mapped physics values.',
            },
            {
              title: 'Building Context',
              desc: 'Semi-transparent walls reveal internal physics fields. Exploded view separates floors.',
            },
          ].map((feature, i) => (
            <div key={i} className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-white font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
