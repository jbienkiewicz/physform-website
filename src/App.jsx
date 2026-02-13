import React, { useState, useEffect, useRef } from 'react';
import { Check, ChevronRight, Mail, ArrowRight, ExternalLink, Radio, Thermometer, Volume2, Box, Layers, Cpu, Building2, Glasses, Wifi, ThermometerSun } from 'lucide-react';

// ============================================================================
// SIMPLE SCROLL HOOK
// ============================================================================
function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);
  
  return [ref, inView];
}

// ============================================================================
// BUILDING VISUALIZATION - Simple, Clear
// ============================================================================
function BuildingDiagram({ showPhysics = false }) {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, width, height);
    
    const padding = 40;
    const buildingX = padding;
    const buildingY = padding;
    const buildingW = width - padding * 2;
    const buildingH = height - padding * 2;
    
    // Rooms
    const rooms = [
      { x: 0, y: 0, w: 0.4, h: 0.5, name: 'Office A' },
      { x: 0.4, y: 0, w: 0.35, h: 0.5, name: 'Office B' },
      { x: 0.75, y: 0, w: 0.25, h: 0.6, name: 'Server Room' },
      { x: 0, y: 0.5, w: 0.45, h: 0.5, name: 'Conference' },
      { x: 0.45, y: 0.5, w: 0.3, h: 0.5, name: 'Lobby' },
      { x: 0.75, y: 0.6, w: 0.25, h: 0.4, name: 'Break Room' },
    ];
    
    // Signal source for RF visualization
    const signalX = buildingX + buildingW * 0.15;
    const signalY = buildingY + buildingH * 0.25;
    
    // Draw physics layers if enabled
    if (showPhysics) {
      // RF signal strength per room (simplified)
      const signalStrength = [0.95, 0.6, 0.15, 0.5, 0.4, 0.2];
      
      rooms.forEach((room, i) => {
        const rx = buildingX + buildingW * room.x;
        const ry = buildingY + buildingH * room.y;
        const rw = buildingW * room.w;
        const rh = buildingH * room.h;
        
        const signal = signalStrength[i];
        // Green to red gradient based on signal
        const r = Math.floor(220 * (1 - signal) + 34 * signal);
        const g = Math.floor(80 * (1 - signal) + 197 * signal);
        const b = Math.floor(80 * (1 - signal) + 94 * signal);
        
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.25)`;
        ctx.fillRect(rx + 1, ry + 1, rw - 2, rh - 2);
      });
      
      // Signal source indicator
      ctx.beginPath();
      ctx.arc(signalX, signalY, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '10px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('📡', signalX, signalY + 3);
    }
    
    // Draw room outlines
    ctx.strokeStyle = showPhysics ? '#cbd5e1' : '#e2e8f0';
    ctx.lineWidth = 1;
    
    rooms.forEach(room => {
      const rx = buildingX + buildingW * room.x;
      const ry = buildingY + buildingH * room.y;
      const rw = buildingW * room.w;
      const rh = buildingH * room.h;
      
      ctx.strokeRect(rx, ry, rw, rh);
      
      // Room label
      ctx.fillStyle = showPhysics ? '#64748b' : '#94a3b8';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(room.name, rx + rw / 2, ry + rh / 2 + 4);
    });
    
    // Walls with materials (only show labels when physics is on)
    const walls = [
      { x1: 0.4, y1: 0, x2: 0.4, y2: 0.5, material: 'Concrete', db: '12 dB' },
      { x1: 0.75, y1: 0, x2: 0.75, y2: 1, material: 'Steel Frame', db: '45 dB' },
      { x1: 0, y1: 0.5, x2: 0.75, y2: 0.5, material: 'Drywall', db: '3 dB' },
    ];
    
    walls.forEach(wall => {
      const x1 = buildingX + buildingW * wall.x1;
      const y1 = buildingY + buildingH * wall.y1;
      const x2 = buildingX + buildingW * wall.x2;
      const y2 = buildingY + buildingH * wall.y2;
      
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = wall.material === 'Steel Frame' ? 4 : wall.material === 'Concrete' ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      
      if (showPhysics) {
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const isVertical = Math.abs(x1 - x2) < 1;
        
        ctx.save();
        if (isVertical) {
          ctx.translate(midX + 12, midY);
          ctx.rotate(-Math.PI / 2);
        } else {
          ctx.translate(midX, midY - 8);
        }
        
        ctx.fillStyle = '#fff';
        ctx.fillRect(-24, -10, 48, 20);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.strokeRect(-24, -10, 48, 20);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(wall.db, 0, 4);
        ctx.restore();
      }
    });
    
    // Building outline
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(buildingX, buildingY, buildingW, buildingH);
    
    // Legend
    if (showPhysics) {
      ctx.fillStyle = '#64748b';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText('RF Signal Strength:', padding, height - 15);
      
      // Gradient bar
      const gradientWidth = 100;
      const gradient = ctx.createLinearGradient(padding + 110, 0, padding + 110 + gradientWidth, 0);
      gradient.addColorStop(0, '#22c55e');
      gradient.addColorStop(1, '#ef4444');
      ctx.fillStyle = gradient;
      ctx.fillRect(padding + 110, height - 24, gradientWidth, 14);
      
      ctx.fillStyle = '#64748b';
      ctx.font = '10px system-ui';
      ctx.fillText('Strong', padding + 112, height - 13);
      ctx.textAlign = 'right';
      ctx.fillText('Dead Zone', padding + 108 + gradientWidth, height - 13);
    }
    
  }, [showPhysics]);
  
  return (
    <canvas 
      ref={canvasRef} 
      width={500} 
      height={340}
      style={{ 
        width: '100%', 
        maxWidth: 500,
        display: 'block',
        borderRadius: 8,
        border: '1px solid #e2e8f0',
        background: '#fafafa',
      }} 
    />
  );
}

// ============================================================================
// EMAIL CAPTURE - Simple
// ============================================================================
function EmailCapture() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '14px 20px',
        background: '#f0fdf4',
        border: '1px solid #bbf7d0',
        borderRadius: 8,
      }}>
        <Check size={18} color="#16a34a" />
        <span style={{ color: '#16a34a', fontWeight: 500 }}>Thanks! We'll be in touch.</span>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (email) setSubmitted(true); }} style={{
      display: 'flex',
      gap: 10,
    }}>
      <input
        type="email"
        placeholder="you@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        style={{
          padding: '12px 16px',
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 6,
          color: '#1e293b',
          fontSize: 15,
          width: 260,
          outline: 'none',
        }}
      />
      <button type="submit" style={{
        padding: '12px 24px',
        background: '#0f172a',
        color: '#fff',
        border: 'none',
        borderRadius: 6,
        fontWeight: 600,
        fontSize: 14,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
      }}>
        Get Access <ChevronRight size={16} />
      </button>
    </form>
  );
}

// ============================================================================
// MAIN APP
// ============================================================================
export default function PhysFormSite() {
  const [showPhysics, setShowPhysics] = useState(false);
  
  return (
    <div style={{ 
      background: '#fff', 
      minHeight: '100vh', 
      color: '#1e293b', 
      fontFamily: 'system-ui, -apple-system, sans-serif',
      lineHeight: 1.6,
    }}>
      
      {/* NAV */}
      <nav style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 32px',
        maxWidth: 1100,
        margin: '0 auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: '#0f172a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 14,
          }}>
            ⚡
          </div>
          <span style={{ fontWeight: 600, fontSize: 17 }}>PhysForm</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <a href="#applications" style={{ color: '#64748b', textDecoration: 'none', fontSize: 14 }}>Applications</a>
          <a href="#how-it-works" style={{ color: '#64748b', textDecoration: 'none', fontSize: 14 }}>How It Works</a>
          <a href="/PhysForm_Technical_White_Paper.html" style={{ color: '#64748b', textDecoration: 'none', fontSize: 14 }}>Research</a>
          <a href="mailto:jake@physform.com" style={{
            padding: '8px 16px',
            background: '#0f172a',
            color: '#fff',
            borderRadius: 6,
            fontSize: 14,
            textDecoration: 'none',
          }}>
            Contact
          </a>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ 
        padding: '80px 32px 100px',
        maxWidth: 1100,
        margin: '0 auto',
      }}>
        <div style={{ maxWidth: 600 }}>
          <p style={{ 
            color: '#0ea5e9', 
            fontSize: 14, 
            fontWeight: 500, 
            marginBottom: 16,
          }}>
            The missing layer for indoor AI
          </p>
          
          <h1 style={{
            fontSize: 48,
            fontWeight: 700,
            lineHeight: 1.15,
            marginBottom: 24,
            letterSpacing: -1,
          }}>
            Physics infrastructure for spatial AI.
          </h1>
          
          <p style={{
            fontSize: 18,
            color: '#64748b',
            marginBottom: 32,
            maxWidth: 520,
          }}>
            We encode RF propagation, thermal properties, and acoustic behavior into synthetic environments. 
            The physics layer your simulation is missing.
          </p>
          
          <EmailCapture />
          
          <p style={{ 
            marginTop: 20,
            fontSize: 13, 
            color: '#94a3b8',
          }}>
            Works with Isaac Sim, Unity, Unreal, ROS2, and REST API.
          </p>
        </div>
      </section>

      {/* THE PROBLEM */}
      <section style={{ 
        padding: '80px 32px',
        background: '#f8fafc',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ maxWidth: 600, marginBottom: 48 }}>
            <h2 style={{ fontSize: 32, fontWeight: 600, marginBottom: 16 }}>
              Spatial AI works outdoors. Indoors, it breaks.
            </h2>
            <p style={{ color: '#64748b', fontSize: 17 }}>
              Self-driving cars have GPS and clear sightlines. Indoor systems don't. 
              They face walls that block signals, materials that conduct heat differently, 
              and zones with acoustic constraints. Most simulations ignore this entirely.
            </p>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 48,
            alignItems: 'center',
          }}>
            {/* Left: Interactive diagram */}
            <div>
              <BuildingDiagram showPhysics={showPhysics} />
              <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
                <button
                  onClick={() => setShowPhysics(false)}
                  style={{
                    padding: '8px 16px',
                    background: !showPhysics ? '#0f172a' : '#fff',
                    color: !showPhysics ? '#fff' : '#64748b',
                    border: '1px solid #e2e8f0',
                    borderRadius: 6,
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  Geometry Only
                </button>
                <button
                  onClick={() => setShowPhysics(true)}
                  style={{
                    padding: '8px 16px',
                    background: showPhysics ? '#0f172a' : '#fff',
                    color: showPhysics ? '#fff' : '#64748b',
                    border: '1px solid #e2e8f0',
                    borderRadius: 6,
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  With Physics
                </button>
              </div>
            </div>
            
            {/* Right: Explanation */}
            <div>
              <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>
                {showPhysics ? "Now your AI can see what's really there." : "This is what most simulations see."}
              </h3>
              <p style={{ color: '#64748b', marginBottom: 20 }}>
                {showPhysics 
                  ? "RF signal strength mapped per room. Wall attenuation labeled in decibels. Dead zones visible before deployment. This is what physics-aware training data looks like."
                  : "Walls, doors, rooms. Geometry tells you where obstacles are, but nothing about what those materials do to signals, heat, or sound."
                }
              </p>
              
              {showPhysics && (
                <div style={{ 
                  padding: '16px 20px', 
                  background: '#fff', 
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                }}>
                  <div style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>Sample physics data:</div>
                  <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#1e293b' }}>
                    <div><span style={{ color: '#94a3b8' }}>concrete_wall:</span> rf_loss=11.9dB, R=2.5</div>
                    <div><span style={{ color: '#94a3b8' }}>steel_frame:</span> rf_loss=45.0dB, R=0.3</div>
                    <div><span style={{ color: '#94a3b8' }}>drywall:</span> rf_loss=2.8dB, R=1.2</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* APPLICATIONS */}
      <section id="applications" style={{ padding: '80px 32px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ maxWidth: 600, marginBottom: 48 }}>
            <h2 style={{ fontSize: 32, fontWeight: 600, marginBottom: 16 }}>
              One physics layer. Many applications.
            </h2>
            <p style={{ color: '#64748b', fontSize: 17 }}>
              Any system that operates indoors benefits from understanding building physics. 
              We provide the data layer that makes this possible.
            </p>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 24,
          }}>
            {[
              { 
                icon: Cpu, 
                title: 'Robotics', 
                desc: 'Train robots that know where signals fail before deployment.',
              },
              { 
                icon: Glasses, 
                title: 'AR / VR', 
                desc: 'Spatial computing that maintains tracking through walls.',
              },
              { 
                icon: ThermometerSun, 
                title: 'Smart Buildings', 
                desc: 'HVAC optimization that understands thermal boundaries.',
              },
              { 
                icon: Wifi, 
                title: 'Network Planning', 
                desc: 'Coverage prediction that accounts for material attenuation.',
              },
            ].map((app) => (
              <div key={app.title} style={{
                padding: '28px 24px',
                background: '#f8fafc',
                borderRadius: 10,
              }}>
                <app.icon size={24} color="#0ea5e9" style={{ marginBottom: 16 }} />
                <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>{app.title}</h3>
                <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.5 }}>{app.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROOF */}
      <section style={{ padding: '80px 32px', background: '#0f172a', color: '#fff' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontSize: 32, fontWeight: 600, marginBottom: 16 }}>
              Validated in robot navigation.
            </h2>
            <p style={{ color: '#94a3b8', fontSize: 17, maxWidth: 550, margin: '0 auto' }}>
              We tested physics-informed vs geometry-only training across 12 building types. 
              The physics layer works.
            </p>
          </div>
          
          {/* Big stat */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 48,
            marginBottom: 48,
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 72, fontWeight: 700, color: '#0ea5e9' }}>73%</div>
              <div style={{ color: '#94a3b8', fontSize: 14 }}>Physics-trained</div>
            </div>
            <div style={{ fontSize: 24, color: '#475569' }}>vs</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 72, fontWeight: 700, color: '#475569' }}>52%</div>
              <div style={{ color: '#94a3b8', fontSize: 14 }}>Geometry only</div>
            </div>
          </div>
          
          {/* Four domains */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 20,
          }}>
            {[
              { value: '45%', metric: 'fewer signal drops', domain: 'RF', color: '#0ea5e9' },
              { value: '24%', metric: 'faster navigation', domain: 'Friction', color: '#22c55e' },
              { value: '79%', metric: 'fewer violations', domain: 'Acoustic', color: '#a855f7' },
              { value: '100%', metric: 'vs 0% baseline', domain: 'Thermal', color: '#f97316' },
            ].map(stat => (
              <div key={stat.domain} style={{
                padding: '24px 20px',
                background: 'rgba(255,255,255,0.05)',
                borderRadius: 10,
                textAlign: 'center',
              }}>
                <div style={{ fontSize: 13, color: stat.color, fontWeight: 500, marginBottom: 8 }}>
                  {stat.domain}
                </div>
                <div style={{ fontSize: 36, fontWeight: 700, marginBottom: 4 }}>{stat.value}</div>
                <div style={{ fontSize: 13, color: '#94a3b8' }}>{stat.metric}</div>
              </div>
            ))}
          </div>
          
          <p style={{ textAlign: 'center', marginTop: 32, color: '#64748b', fontSize: 14 }}>
            All results statistically significant (p &lt; 0.001). Tested in NVIDIA Isaac Sim.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" style={{ padding: '80px 32px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ maxWidth: 600, marginBottom: 48 }}>
            <h2 style={{ fontSize: 32, fontWeight: 600, marginBottom: 16 }}>
              How it works
            </h2>
            <p style={{ color: '#64748b', fontSize: 17 }}>
              We label building geometry with physics properties from engineering standards. 
              No expensive simulation. Just validated data.
            </p>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 32,
          }}>
            {[
              { 
                num: '01', 
                title: 'Generate', 
                desc: '20+ building archetypes. Office, hospital, warehouse, lab. Procedurally generated with realistic floor plans.',
              },
              { 
                num: '02', 
                title: 'Label', 
                desc: '45+ materials with properties from ASHRAE, ITU-R, and ASTM standards. RF attenuation, thermal conductivity, acoustic absorption.',
              },
              { 
                num: '03', 
                title: 'Encode', 
                desc: '3D UNet learns the mapping from geometry to physics. 11 channels at 0.125m resolution. 8.95 billion voxels trained.',
              },
              { 
                num: '04', 
                title: 'Deploy', 
                desc: 'Integrate with Isaac Sim, Unity, Unreal, or ROS2. Train your AI with physics-aware environments.',
              },
            ].map((step) => (
              <div key={step.num}>
                <div style={{ 
                  fontSize: 13, 
                  color: '#0ea5e9', 
                  fontWeight: 600, 
                  marginBottom: 12,
                }}>
                  {step.num}
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 10 }}>{step.title}</h3>
                <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section style={{ padding: '80px 32px', background: '#f8fafc' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <h2 style={{ fontSize: 28, fontWeight: 600, marginBottom: 32, textAlign: 'center' }}>
            Where we fit
          </h2>
          
          <div style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            overflow: 'hidden',
            fontFamily: 'monospace',
            fontSize: 14,
          }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <span style={{ color: '#64748b' }}>YOUR APPLICATION</span>
              <span style={{ float: 'right', color: '#94a3b8' }}>Robotics / AR / Smart Building / Digital Twin</span>
            </div>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', background: '#eff6ff' }}>
              <span style={{ color: '#0ea5e9', fontWeight: 600 }}>PHYSFORM LAYER</span>
              <span style={{ float: 'right', color: '#64748b' }}>RF · Thermal · Acoustic · Friction · 11 Channels</span>
            </div>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <span style={{ color: '#64748b' }}>SIMULATION ENGINE</span>
              <span style={{ float: 'right', color: '#94a3b8' }}>Isaac Sim / Unity / Unreal / ROS2</span>
            </div>
            <div style={{ padding: '20px 24px', background: '#f8fafc' }}>
              <span style={{ color: '#64748b' }}>BUILDING GEOMETRY</span>
              <span style={{ float: 'right', color: '#94a3b8' }}>BIM / Floor Plans / USD</span>
            </div>
          </div>
          
          <p style={{ textAlign: 'center', marginTop: 24, color: '#64748b', fontSize: 15 }}>
            We sit between geometry and application. We make buildings readable.
          </p>
        </div>
      </section>

      {/* TEAM */}
      <section style={{ padding: '80px 32px' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 28, fontWeight: 600, marginBottom: 12 }}>
            Built by engineers.
          </h2>
          <p style={{ color: '#64748b', fontSize: 16, marginBottom: 40 }}>
            We understand both building physics and machine learning.
          </p>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: 48 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 12,
                margin: '0 auto 12px',
                fontSize: 32,
              }}>
                👨‍💻
              </div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>Jake Bienkiewicz</div>
              <div style={{ color: '#64748b', fontSize: 14 }}>Engineering</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 12,
                margin: '0 auto 12px',
                fontSize: 32,
              }}>
                👩‍💼
              </div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>Lydia Bienkiewicz</div>
              <div style={{ color: '#64748b', fontSize: 14 }}>Communications</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 32px', background: '#f8fafc' }}>
        <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 32, fontWeight: 600, marginBottom: 16 }}>
            The physics layer for indoor AI.
          </h2>
          <p style={{ color: '#64748b', fontSize: 17, marginBottom: 32 }}>
            Early access for teams building with NVIDIA Isaac Sim.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <EmailCapture />
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ padding: '32px', borderTop: '1px solid #e2e8f0' }}>
        <div style={{
          maxWidth: 1100,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 14,
          color: '#64748b',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 16 }}>⚡</span>
            <span style={{ fontWeight: 600, color: '#1e293b' }}>PhysForm</span>
          </div>
          <div>© 2026 Building Physics Studio LLC</div>
          <div style={{ display: 'flex', gap: 24 }}>
            <a href="mailto:jake@physform.com" style={{ color: '#64748b', textDecoration: 'none' }}>jake@physform.com</a>
            <a href="/PhysForm_Technical_White_Paper.html" style={{ color: '#64748b', textDecoration: 'none' }}>White Paper</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
