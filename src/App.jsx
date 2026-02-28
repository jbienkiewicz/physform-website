import React, { useState, useEffect, useRef } from 'react';
import { Check, ArrowRight } from 'lucide-react';

// ============================================================================
// BUILDING VISUALIZATION
// ============================================================================
function BuildingDiagram({ showPhysics = false }) {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, width, height);
    
    const padding = 40;
    const buildingX = padding;
    const buildingY = padding;
    const buildingW = width - padding * 2;
    const buildingH = height - padding * 2;
    
    const rooms = [
      { x: 0, y: 0, w: 0.4, h: 0.5, name: 'Office A' },
      { x: 0.4, y: 0, w: 0.35, h: 0.5, name: 'Office B' },
      { x: 0.75, y: 0, w: 0.25, h: 0.6, name: 'Server Room' },
      { x: 0, y: 0.5, w: 0.45, h: 0.5, name: 'Conference' },
      { x: 0.45, y: 0.5, w: 0.3, h: 0.5, name: 'Lobby' },
      { x: 0.75, y: 0.6, w: 0.25, h: 0.4, name: 'Break Room' },
    ];
    
    const signalX = buildingX + buildingW * 0.15;
    const signalY = buildingY + buildingH * 0.25;
    
    if (showPhysics) {
      const signalStrength = [0.95, 0.6, 0.15, 0.5, 0.4, 0.2];
      rooms.forEach((room, i) => {
        const rx = buildingX + buildingW * room.x;
        const ry = buildingY + buildingH * room.y;
        const rw = buildingW * room.w;
        const rh = buildingH * room.h;
        const signal = signalStrength[i];
        const r = Math.floor(220 * (1 - signal) + 34 * signal);
        const g = Math.floor(80 * (1 - signal) + 197 * signal);
        const b = Math.floor(80 * (1 - signal) + 94 * signal);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.25)`;
        ctx.fillRect(rx + 1, ry + 1, rw - 2, rh - 2);
      });
      
      ctx.beginPath();
      ctx.arc(signalX, signalY, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#111';
      ctx.fill();
    }
    
    ctx.strokeStyle = showPhysics ? '#cbd5e1' : '#e2e8f0';
    ctx.lineWidth = 1;
    
    rooms.forEach(room => {
      const rx = buildingX + buildingW * room.x;
      const ry = buildingY + buildingH * room.y;
      const rw = buildingW * room.w;
      const rh = buildingH * room.h;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.fillStyle = showPhysics ? '#64748b' : '#94a3b8';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(room.name, rx + rw / 2, ry + rh / 2 + 4);
    });
    
    const walls = [
      { x1: 0.4, y1: 0, x2: 0.4, y2: 0.5, material: 'Concrete', db: '12 dB' },
      { x1: 0.75, y1: 0, x2: 0.75, y2: 1, material: 'Steel', db: '45 dB' },
      { x1: 0, y1: 0.5, x2: 0.75, y2: 0.5, material: 'Drywall', db: '3 dB' },
    ];
    
    walls.forEach(wall => {
      const x1 = buildingX + buildingW * wall.x1;
      const y1 = buildingY + buildingH * wall.y1;
      const x2 = buildingX + buildingW * wall.x2;
      const y2 = buildingY + buildingH * wall.y2;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = wall.material === 'Steel' ? 4 : wall.material === 'Concrete' ? 3 : 2;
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
          ctx.translate(midX + 14, midY);
          ctx.rotate(-Math.PI / 2);
        } else {
          ctx.translate(midX, midY - 10);
        }
        ctx.fillStyle = '#111';
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(wall.db, 0, 4);
        ctx.restore();
      }
    });
    
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(buildingX, buildingY, buildingW, buildingH);
    
    if (showPhysics) {
      ctx.fillStyle = '#64748b';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText('RF Signal:', padding, height - 12);
      const gradientWidth = 80;
      const gradient = ctx.createLinearGradient(padding + 70, 0, padding + 70 + gradientWidth, 0);
      gradient.addColorStop(0, '#f59e0b');
      gradient.addColorStop(1, '#ef4444');
      ctx.fillStyle = gradient;
      ctx.fillRect(padding + 70, height - 22, gradientWidth, 12);
    }
    
  }, [showPhysics]);
  
  return (
    <canvas 
      ref={canvasRef} 
      width={480} 
      height={320}
      style={{ 
        width: '100%', 
        maxWidth: 480,
        display: 'block',
        borderRadius: 8,
        border: '1px solid #e5e5e5',
        background: '#fafafa',
      }} 
    />
  );
}

// ============================================================================
// EMAIL CAPTURE
// ============================================================================
function EmailCapture({ dark = false }) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '14px 20px',
        background: dark ? 'rgba(245,158,11,0.1)' : '#fffbeb',
        border: dark ? '1px solid rgba(245,158,11,0.2)' : '1px solid #fde68a',
        borderRadius: 8,
        color: dark ? '#fbbf24' : '#d97706',
      }}>
        <Check size={18} />
        <span style={{ fontWeight: 500 }}>We'll be in touch.</span>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (email) setSubmitted(true); }} 
      className="email-form"
      style={{ display: 'flex', gap: 10 }}>
      <input
        type="email"
        placeholder="you@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        style={{
          padding: '14px 18px',
          background: dark ? 'rgba(255,255,255,0.08)' : '#fff',
          border: dark ? '1px solid rgba(255,255,255,0.15)' : '1px solid #e5e5e5',
          borderRadius: 8,
          color: dark ? '#fff' : '#111',
          fontSize: 15,
          width: 260,
          outline: 'none',
        }}
      />
      <button type="submit" style={{
        padding: '14px 24px',
        background: dark ? '#fff' : '#111',
        color: dark ? '#111' : '#fff',
        border: 'none',
        borderRadius: 8,
        fontWeight: 600,
        fontSize: 14,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        Get Access <ArrowRight size={16} />
      </button>
    </form>
  );
}

// ============================================================================
// PHYSICS CHANNEL CARD
// ============================================================================
function PhysicsChannelCard({ name, standard, icon }) {
  return (
    <div style={{
      padding: '20px',
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 10,
      textAlign: 'center',
    }}>
      <div style={{ fontSize: 24, marginBottom: 10 }}>{icon}</div>
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6, color: '#fff' }}>{name}</div>
      <div style={{ 
        fontSize: 11, 
        color: '#f59e0b', 
        fontWeight: 500,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
      }}>
        {standard}
      </div>
    </div>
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
      color: '#111', 
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      lineHeight: 1.6,
      fontSize: 15,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        a { transition: opacity 0.15s; }
        a:hover { opacity: 0.7; }
        @media (max-width: 900px) {
          .grid-3 { grid-template-columns: 1fr !important; }
          .grid-channels { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 800px) {
          .hide-mobile { display: none !important; }
          .grid-4 { grid-template-columns: 1fr 1fr !important; }
          .grid-2 { grid-template-columns: 1fr !important; }
          .hero-title { font-size: 36px !important; }
        }
        @media (max-width: 500px) {
          .grid-4 { grid-template-columns: 1fr !important; }
          .grid-channels { grid-template-columns: 1fr 1fr !important; }
          .email-form { flex-direction: column; }
          .email-form input, .email-form button { width: 100% !important; }
          .stats-bar { flex-direction: column; gap: 16px !important; }
        }
      `}</style>
      
      {/* NAV */}
      <nav style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 32px',
        maxWidth: 1100,
        margin: '0 auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24 }}>⧆</span>
          <span style={{ fontWeight: 600, fontSize: 17, letterSpacing: -0.3 }}>PhysForm</span>
        </div>
        
        <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          <a href="#platforms" style={{ color: '#666', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>Platforms</a>
          <a href="#validation" style={{ color: '#666', textDecoration: 'none', fontSize: 14 }}>Validation</a>
          <a href="#how-it-works" style={{ color: '#666', textDecoration: 'none', fontSize: 14 }}>How It Works</a>
          <a href="/PhysForm_Technical_White_Paper.html" style={{ color: '#666', textDecoration: 'none', fontSize: 14 }}>White Paper</a>
          <a href="mailto:jake@physform.com" style={{
            padding: '10px 18px',
            background: '#111',
            color: '#fff',
            borderRadius: 8,
            fontSize: 14,
            textDecoration: 'none',
          }}>
            Partner With Us
          </a>
        </div>
      </nav>

      {/* HERO - Enhanced */}
      <section style={{ 
        padding: '80px 32px 60px',
        maxWidth: 1100,
        margin: '0 auto',
      }}>
        <div style={{ maxWidth: 740 }}>
          <p style={{ 
            color: '#f59e0b', 
            fontSize: 13, 
            fontWeight: 600, 
            marginBottom: 20,
            letterSpacing: 1,
            textTransform: 'uppercase',
          }}>
            The Physics Layer for Indoor Spatial AI
          </p>
          
          <h1 className="hero-title" style={{
            fontSize: 52,
            fontWeight: 700,
            lineHeight: 1.1,
            marginBottom: 28,
            letterSpacing: -1.5,
          }}>
            Physics-informed training<br />
            <span style={{ color: '#f59e0b' }}>for indoor robots.</span>
          </h1>
          
          <p style={{
            fontSize: 20,
            color: '#444',
            marginBottom: 20,
            maxWidth: 640,
            lineHeight: 1.7,
          }}>
            Robots trained on physics-labeled environments outperform geometry-only training. We make buildings machine-readable — RF, thermal, acoustic, and material physics.
          </p>
          
          <p style={{
            fontSize: 17,
            color: '#666',
            marginBottom: 40,
            maxWidth: 600,
            lineHeight: 1.7,
          }}>
            Physics-labeled synthetic environments at scale. Built on ASHRAE, ITU-R, and ASTM engineering standards.
          </p>
          
          <EmailCapture />
        </div>
      </section>

      {/* STATS BAR - New */}
      <section style={{ 
        padding: '0 32px 80px',
        maxWidth: 1100,
        margin: '0 auto',
      }}>
        <div className="stats-bar" style={{
          display: 'flex',
          justifyContent: 'flex-start',
          gap: 48,
          paddingTop: 40,
          borderTop: '1px solid #eee',
        }}>
          {[
            { value: 'p < 10⁻⁷', label: 'Statistical Significance' },
            { value: 'd = 1.07', label: 'Effect Size (Large)' },
            { value: '80%', label: 'Win Rate on Unseen Buildings' },
          ].map((stat) => (
            <div key={stat.label}>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#111', letterSpacing: -0.5 }}>{stat.value}</div>
              <div style={{ fontSize: 13, color: '#888', marginTop: 4 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY NOW? - New Section */}
      <section style={{ 
        padding: '100px 32px',
        background: '#111',
        color: '#fff',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ maxWidth: 800, marginBottom: 56 }}>
            <h2 style={{ fontSize: 38, fontWeight: 700, marginBottom: 20, letterSpacing: -1 }}>
              Indoor spatial AI is emerging.<br />
              <span style={{ color: '#f59e0b' }}>The physics layer is missing.</span>
            </h2>
            
            <div className="grid-2" style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 48,
              marginTop: 48,
            }}>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: '#888', textTransform: 'uppercase', letterSpacing: 1 }}>
                  The Gap
                </h3>
                <p style={{ color: '#aaa', fontSize: 15, lineHeight: 1.8, marginBottom: 16 }}>
                  Outdoor AI has ImageNet, KITTI, Waymo Open.
                </p>
                <p style={{ color: '#fff', fontSize: 18, fontWeight: 600, marginBottom: 24 }}>
                  Indoor AI has nothing.
                </p>
                <ul style={{ color: '#888', fontSize: 14, lineHeight: 2, listStyle: 'none' }}>
                  <li>• No physics-labeled indoor datasets</li>
                  <li>• No standard materials database</li>
                  <li>• No RF/thermal/acoustic training data</li>
                  <li>• No indoor world models</li>
                </ul>
              </div>
              
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: '#888', textTransform: 'uppercase', letterSpacing: 1 }}>
                  The Explosion
                </h3>
                <ul style={{ color: '#ccc', fontSize: 15, lineHeight: 2.2, listStyle: 'none' }}>
                  <li>🤖 Humanoids entering factories <span style={{ color: '#666' }}>(Figure, 1X, Tesla Bot)</span></li>
                  <li>🏥 Robots in hospitals, warehouses, homes</li>
                  <li>🌐 Foundation models moving from words to worlds</li>
                  <li>🏢 Digital twins need physics accuracy</li>
                </ul>
              </div>
            </div>
            
            <div style={{
              marginTop: 48,
              padding: '28px 32px',
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: 12,
            }}>
              <p style={{ fontSize: 18, color: '#fff', fontWeight: 500, marginBottom: 8 }}>
                Indoor AI fails because all current training data is geometry-only.
              </p>
              <p style={{ fontSize: 16, color: '#f59e0b', fontWeight: 600 }}>
                PhysForm gives robots the missing layer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* THE PROBLEM / TOGGLE DEMO - Keep existing */}
      <section style={{ 
        padding: '100px 32px',
        background: '#fafafa',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ maxWidth: 560, marginBottom: 56 }}>
            <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16, letterSpacing: -1 }}>
              Geometry isn't physics.
            </h2>
            <p style={{ color: '#666', fontSize: 17, lineHeight: 1.7 }}>
              Your simulation knows where walls are. It doesn't know what those walls do to RF signals, 
              heat transfer, or sound. That's the data gap we fill.
            </p>
          </div>
          
          <div className="grid-2" style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 64,
            alignItems: 'center',
          }}>
            <div>
              <BuildingDiagram showPhysics={showPhysics} />
              <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
                <button
                  onClick={() => setShowPhysics(false)}
                  style={{
                    padding: '10px 18px',
                    background: !showPhysics ? '#111' : '#fff',
                    color: !showPhysics ? '#fff' : '#666',
                    border: '1px solid #ddd',
                    borderRadius: 8,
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
                    padding: '10px 18px',
                    background: showPhysics ? '#111' : '#fff',
                    color: showPhysics ? '#fff' : '#666',
                    border: '1px solid #ddd',
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  + Physics Labels
                </button>
              </div>
            </div>
            
            <div>
              <h3 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16 }}>
                {showPhysics ? "Now your AI understands the building." : "What your simulation sees today."}
              </h3>
              <p style={{ color: '#666', marginBottom: 24, lineHeight: 1.7 }}>
                {showPhysics 
                  ? "RF attenuation per material. Signal dead zones mapped. Thermal boundaries labeled. This is physics-informed training data."
                  : "Walls, doors, floors. Geometry tells you where things are—but not what they do to signals, heat, or sound."}
              </p>
              
              {showPhysics && (
                <div style={{ 
                  padding: '20px', 
                  background: '#fff', 
                  borderRadius: 10,
                  border: '1px solid #e5e5e5',
                }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>Material physics (ITU-R / ASHRAE)</div>
                  <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#333', lineHeight: 1.8 }}>
                    <div><span style={{ color: '#999' }}>concrete:</span> rf_loss=12dB, k=1.7 W/mK</div>
                    <div><span style={{ color: '#999' }}>steel_frame:</span> rf_loss=45dB, k=50 W/mK</div>
                    <div><span style={{ color: '#999' }}>drywall:</span> rf_loss=3dB, k=0.16 W/mK</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PHYSICS CHANNELS GRID - New Section */}
      <section id="channels" style={{ 
        padding: '100px 32px',
        background: '#0a0a0a',
        color: '#fff',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16, letterSpacing: -1 }}>
              11 Physics Channels. Real Engineering Standards.
            </h2>
            <p style={{ color: '#888', fontSize: 17, maxWidth: 560, margin: '0 auto', lineHeight: 1.7 }}>
              Every material property sourced from peer-reviewed engineering standards.
            </p>
          </div>
          
          <div className="grid-channels" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 16,
            marginBottom: 40,
          }}>
            <PhysicsChannelCard name="RF Permittivity" standard="ITU-R P.2040" icon="📡" />
            <PhysicsChannelCard name="RF Conductivity" standard="ITU-R P.2040" icon="⚡" />
            <PhysicsChannelCard name="RF Penetration" standard="ITU-R P.2040" icon="📶" />
            <PhysicsChannelCard name="Thermal Conductivity" standard="ASHRAE" icon="🌡️" />
            <PhysicsChannelCard name="Thermal Resistance" standard="ASHRAE" icon="🔥" />
            <PhysicsChannelCard name="Specific Heat" standard="ASHRAE" icon="♨️" />
            <PhysicsChannelCard name="Density" standard="ASTM" icon="⚖️" />
            <PhysicsChannelCard name="Static Friction" standard="Engineering" icon="🦶" />
            <PhysicsChannelCard name="Dynamic Friction" standard="Engineering" icon="🛞" />
            <PhysicsChannelCard name="Acoustic Absorption" standard="ASTM C423" icon="🔊" />
            <PhysicsChannelCard name="LIDAR Reflectance" standard="Measured" icon="🔴" />
          </div>
          
          <div style={{
            textAlign: 'center',
            padding: '20px 32px',
            background: 'rgba(245,158,11,0.1)',
            border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: 10,
            display: 'inline-flex',
            gap: 24,
            margin: '0 auto',
            width: 'fit-content',
          }}>
            <span style={{ color: '#f59e0b', fontWeight: 600, fontSize: 14 }}>Built on engineering standards:</span>
            <span style={{ color: '#888', fontSize: 14 }}>ASHRAE • ITU-R • ASTM</span>
          </div>
        </div>
      </section>

      {/* PRODUCT SUITE - New */}
      <section id="how-it-works" style={{ padding: '100px 32px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ maxWidth: 600, marginBottom: 56 }}>
            <p style={{ 
              color: '#f59e0b', 
              fontSize: 13, 
              fontWeight: 600, 
              marginBottom: 16,
              letterSpacing: 1,
              textTransform: 'uppercase',
            }}>
              Product Suite
            </p>
            <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16, letterSpacing: -1 }}>
              Everything you need.<br />Nothing you don't.
            </h2>
            <p style={{ color: '#666', fontSize: 17, lineHeight: 1.7 }}>
              Three components that work together or standalone. All built on the same physics standard.
            </p>
          </div>
          
          <div className="grid-3" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 32,
          }}>
            {/* Synthetic Data Pipeline */}
            <div style={{
              padding: '36px 28px',
              background: '#fafafa',
              borderRadius: 16,
              border: '1px solid #eee',
            }}>
              <div style={{ fontSize: 28, marginBottom: 16 }}>🏗️</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Synthetic Data Pipeline</h3>
              <p style={{ color: '#666', fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>
                Physics-labeled building datasets at scale.
              </p>
              <ul style={{ color: '#555', fontSize: 13, lineHeight: 2, listStyle: 'none', marginBottom: 20 }}>
                <li>• 20+ building archetypes</li>
                <li>• 89 physics-labeled materials</li>
                <li>• ASHRAE, ITU-R, ASTM sourced</li>
                <li>• 1,000+ buildings/hour</li>
                <li>• USD, HDF5, voxel export</li>
              </ul>
              <div style={{ 
                fontSize: 12, 
                color: '#f59e0b', 
                fontWeight: 600, 
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                borderTop: '1px solid #eee',
                paddingTop: 16,
              }}>
                Purpose: Large-scale physics-grounded training environments
              </div>
            </div>
            
            {/* 3D UNet Encoder */}
            <div style={{
              padding: '36px 28px',
              background: '#fafafa',
              borderRadius: 16,
              border: '1px solid #eee',
            }}>
              <div style={{ fontSize: 28, marginBottom: 16 }}>🧠</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>3D UNet Encoder</h3>
              <p style={{ color: '#666', fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>
                Foundation model that learns geometry → physics.
              </p>
              <ul style={{ color: '#555', fontSize: 13, lineHeight: 2, listStyle: 'none', marginBottom: 20 }}>
                <li>• Input: geometry (48³ voxels)</li>
                <li>• Output: 11 physics channels</li>
                <li>• RMSE: 0.027 validation</li>
                <li>• 9B+ labeled voxels trained</li>
                <li>• ONNX + Python SDK + REST</li>
              </ul>
              <div style={{ 
                fontSize: 12, 
                color: '#f59e0b', 
                fontWeight: 600, 
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                borderTop: '1px solid #eee',
                paddingTop: 16,
              }}>
                Purpose: Predict physics from any geometry/BIM
              </div>
            </div>
            
            {/* Platform Integrations */}
            <div style={{
              padding: '36px 28px',
              background: '#fafafa',
              borderRadius: 16,
              border: '1px solid #eee',
            }}>
              <div style={{ fontSize: 28, marginBottom: 16 }}>🔌</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Platform Integrations</h3>
              <p style={{ color: '#666', fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>
                Native tools for every major simulation engine.
              </p>
              <ul style={{ color: '#555', fontSize: 13, lineHeight: 2, listStyle: 'none', marginBottom: 20 }}>
                <li>• <strong>Isaac Sim Building Modeler</strong></li>
                <li>• Unity Wall Builder</li>
                <li>• Unreal Wall Builder</li>
                <li>• ROS2 services</li>
                <li>• REST API + MATLAB</li>
              </ul>
              <div style={{ 
                fontSize: 12, 
                color: '#f59e0b', 
                fontWeight: 600, 
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                borderTop: '1px solid #eee',
                paddingTop: 16,
              }}>
                Purpose: Physics on platforms you already use
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VALIDATION - Updated Stats with Holdout */}
      <section id="validation" style={{ padding: '100px 32px', background: '#111', color: '#fff' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16, letterSpacing: -1 }}>
              Statistically validated. Generalization proven.
            </h2>
            <p style={{ color: '#888', fontSize: 17, maxWidth: 640, margin: '0 auto', lineHeight: 1.7 }}>
              320 training runs. Holdout validation on unseen buildings. Physics-trained agents generalize.
            </p>
          </div>
          
          {/* Two main results side by side */}
          <div className="grid-2" style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 24,
            marginBottom: 48,
          }}>
            {/* Comprehensive validation */}
            <div style={{
              textAlign: 'center',
              padding: '36px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 16,
            }}>
              <div style={{ fontSize: 13, color: '#888', fontWeight: 600, marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>
                Comprehensive Validation
              </div>
              <div style={{ fontSize: 48, fontWeight: 700, color: '#f59e0b', marginBottom: 8 }}>+0.93 dBm</div>
              <div style={{ color: '#fff', fontSize: 16, marginBottom: 16 }}>Physics advantage (seen buildings)</div>
              <div style={{ color: '#666', fontSize: 13, lineHeight: 1.8 }}>
                200 runs · p &lt; 0.000001<br/>
                Cohen's d = 0.60 · 72% win rate
              </div>
            </div>
            
            {/* Holdout validation - THE BIG ONE */}
            <div style={{
              textAlign: 'center',
              padding: '36px',
              background: 'rgba(245,158,11,0.1)',
              border: '2px solid rgba(245,158,11,0.3)',
              borderRadius: 16,
            }}>
              <div style={{ fontSize: 13, color: '#f59e0b', fontWeight: 600, marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>
                🎯 Holdout Validation (Unseen Buildings)
              </div>
              <div style={{ fontSize: 48, fontWeight: 700, color: '#f59e0b', marginBottom: 8 }}>+20.44</div>
              <div style={{ color: '#fff', fontSize: 16, marginBottom: 16 }}>Reward advantage (generalization proof)</div>
              <div style={{ color: '#888', fontSize: 13, lineHeight: 1.8 }}>
                120 runs · p &lt; 10⁻⁷<br/>
                <strong style={{ color: '#fff' }}>Cohen's d = 1.07 · 80% win rate</strong>
              </div>
            </div>
          </div>
          
          {/* Key insight callout */}
          <div style={{
            textAlign: 'center',
            marginBottom: 48,
            padding: '24px 32px',
            background: 'rgba(245,158,11,0.08)',
            border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: 12,
            maxWidth: 700,
            margin: '0 auto 48px',
          }}>
            <p style={{ fontSize: 17, color: '#fff', fontWeight: 500, margin: 0 }}>
              Physics-trained agents outperform on buildings they've <strong>never seen</strong>.<br/>
              <span style={{ color: '#f59e0b' }}>This isn't overfitting — it's learned building physics.</span>
            </p>
          </div>
          
          {/* Supporting stats */}
          <div className="grid-2" style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 24,
            maxWidth: 700,
            margin: '0 auto 48px',
          }}>
            {/* Encoder accuracy */}
            <div style={{ 
              padding: '28px',
              background: 'rgba(255,255,255,0.03)', 
              borderRadius: 12, 
              border: '1px solid rgba(255,255,255,0.08)',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 36, fontWeight: 700, color: '#fff', marginBottom: 6 }}>r = 0.74</div>
              <div style={{ color: '#888', fontSize: 13 }}>Encoder correlation (0.88 office, 0.52 retail)</div>
            </div>
            
            {/* Total runs */}
            <div style={{ 
              padding: '28px',
              background: 'rgba(255,255,255,0.03)', 
              borderRadius: 12, 
              border: '1px solid rgba(255,255,255,0.08)',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 36, fontWeight: 700, color: '#fff', marginBottom: 6 }}>320</div>
              <div style={{ color: '#888', fontSize: 13 }}>Total training runs evaluated</div>
            </div>
          </div>
          
          <p style={{ textAlign: 'center', color: '#555', fontSize: 13, maxWidth: 600, margin: '0 auto' }}>
            RF domain comprehensively validated. Thermal, acoustic, friction demonstrated in Isaac Sim. 
            <a href="/PhysForm_Technical_White_Paper.html" style={{ color: '#f59e0b', marginLeft: 6, textDecoration: 'none' }}>Read the white paper →</a>
          </p>
        </div>
      </section>

      {/* PLATFORM INTEGRATIONS */}
      <section id="platforms" style={{ padding: '100px 32px', background: '#fafafa' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ 
              color: '#f59e0b', 
              fontSize: 13, 
              fontWeight: 600, 
              marginBottom: 16,
              letterSpacing: 1,
              textTransform: 'uppercase',
            }}>
              Platform Integrations
            </p>
            <h2 style={{ fontSize: 42, fontWeight: 700, marginBottom: 20, letterSpacing: -1.5, color: '#111' }}>
              One physics standard.<br />Every major platform.
            </h2>
            <p style={{ color: '#666', fontSize: 18, maxWidth: 600, margin: '0 auto', lineHeight: 1.7 }}>
              Native wall builders for each ecosystem. Draw physics-labeled buildings directly in your simulation environment.
            </p>
          </div>
          
          {/* Three platform cards */}
          <div className="grid-3" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 24,
            marginBottom: 48,
          }}>
            {/* NVIDIA Isaac Sim */}
            <div style={{
              background: '#fff',
              border: '2px solid #76b900',
              borderRadius: 16,
              padding: '40px 32px',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div style={{ 
                fontSize: 14, 
                fontWeight: 700, 
                color: '#76b900',
                letterSpacing: 2,
                marginBottom: 16,
              }}>
                NVIDIA
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12, color: '#111' }}>Isaac Sim Building Modeler</h3>
              <p style={{ color: '#666', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
                Draw physics-labeled buildings directly in Omniverse. Multi-layer assemblies, 39 construction types, USD export with full metadata.
              </p>
              <div style={{
                display: 'inline-block',
                padding: '10px 20px',
                background: 'rgba(118,185,0,0.1)',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                color: '#76b900',
              }}>
                Integration Ready
              </div>
            </div>
            
            {/* Unity */}
            <div style={{
              background: '#fff',
              border: '2px solid #111',
              borderRadius: 16,
              padding: '40px 32px',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div style={{ 
                fontSize: 14, 
                fontWeight: 700, 
                color: '#111',
                letterSpacing: 2,
                marginBottom: 16,
              }}>
                UNITY
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12, color: '#111' }}>Editor Tools</h3>
              <p style={{ color: '#666', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
                Custom editor window with material palette. Full physics channel support. Unity Robotics Hub compatible.
              </p>
              <div style={{
                display: 'inline-block',
                padding: '10px 20px',
                background: '#f5f5f5',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                color: '#666',
              }}>
                Beta
              </div>
            </div>
            
            {/* Unreal */}
            <div style={{
              background: '#fff',
              border: '2px solid #0094ff',
              borderRadius: 16,
              padding: '40px 32px',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div style={{ 
                fontSize: 14, 
                fontWeight: 700, 
                color: '#0094ff',
                letterSpacing: 2,
                marginBottom: 16,
              }}>
                UNREAL
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12, color: '#111' }}>Engine Plugin</h3>
              <p style={{ color: '#666', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
                Blueprint-friendly editor plugin. Physics metadata in Data Assets. UE5 simulation ready.
              </p>
              <div style={{
                display: 'inline-block',
                padding: '10px 20px',
                background: 'rgba(0,148,255,0.1)',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                color: '#0094ff',
              }}>
                Beta
              </div>
            </div>
          </div>
          
          {/* Additional platforms */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
              {['ROS 2', 'Python SDK', 'REST API', 'MATLAB'].map(p => (
                <span key={p} style={{
                  padding: '10px 18px',
                  background: '#fff',
                  border: '1px solid #ddd',
                  borderRadius: 8,
                  fontSize: 14,
                  color: '#666',
                }}>
                  {p}
                </span>
              ))}
            </div>
          </div>
          
          <div style={{
            textAlign: 'center',
            padding: '24px 32px',
            background: '#fff',
            borderRadius: 12,
            border: '1px solid #eee',
          }}>
            <p style={{ color: '#888', fontSize: 15, marginBottom: 4 }}>
              Same physics standard. Same material library. Same 11 channels.
            </p>
            <p style={{ color: '#111', fontSize: 17, fontWeight: 600 }}>
              We're platform-agnostic. The physics layer your stack is missing.
            </p>
          </div>
        </div>
      </section>

      {/* NVIDIA FIT - New Strategic Section */}
      <section style={{ padding: '100px 32px', background: '#0a0a0a' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <p style={{ 
              color: '#76b900', 
              fontSize: 13, 
              fontWeight: 600, 
              marginBottom: 16,
              letterSpacing: 1,
              textTransform: 'uppercase',
            }}>
              For NVIDIA Ecosystem Partners
            </p>
            <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 20, letterSpacing: -1, color: '#fff' }}>
              The missing layer in the NVIDIA robotics stack.
            </h2>
          </div>
          
          {/* What NVIDIA has vs what's missing */}
          <div className="grid-2" style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 32,
            marginBottom: 48,
          }}>
            <div style={{
              padding: '32px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12,
            }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20, color: '#76b900', textTransform: 'uppercase', letterSpacing: 1 }}>
                NVIDIA Has
              </h3>
              <ul style={{ color: '#888', fontSize: 15, lineHeight: 2.2, listStyle: 'none' }}>
                <li>✓ Rendering <span style={{ color: '#555' }}>(RTX, Omniverse)</span></li>
                <li>✓ Simulation <span style={{ color: '#555' }}>(PhysX, Isaac Sim)</span></li>
                <li>✓ Robotics <span style={{ color: '#555' }}>(Isaac, Jetson)</span></li>
                <li>✓ World models <span style={{ color: '#555' }}>(Cosmos)</span></li>
              </ul>
            </div>
            
            <div style={{
              padding: '32px',
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: 12,
            }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: 1 }}>
                NVIDIA Needs
              </h3>
              <ul style={{ color: '#fff', fontSize: 15, lineHeight: 2.2, listStyle: 'none' }}>
                <li>→ Physics-labeled indoor datasets</li>
                <li>→ Standards-grounded material properties</li>
                <li>→ RF/thermal/acoustic training data</li>
                <li>→ Indoor world model foundation</li>
              </ul>
            </div>
          </div>
          
          {/* Stack diagram */}
          <div style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 12,
            overflow: 'hidden',
            fontSize: 14,
            marginBottom: 32,
          }}>
            {[
              { label: 'YOUR APPLICATION', detail: 'Robotics / AR / Digital Twin', highlight: false },
              { label: 'PHYSFORM', detail: 'RF · Thermal · Acoustic · Friction · Density', highlight: true },
              { label: 'SIMULATION ENGINE', detail: 'Isaac Sim / Unity / Unreal', highlight: false },
              { label: 'BUILDING GEOMETRY', detail: 'BIM / USD / Floor Plans', highlight: false },
            ].map((row, i) => (
              <div key={row.label} style={{ 
                padding: '20px 28px', 
                borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.08)' : 'none',
                background: row.highlight ? '#f59e0b' : 'transparent',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
              }}>
                <span style={{ 
                  fontFamily: 'monospace',
                  fontWeight: row.highlight ? 700 : 400,
                  color: row.highlight ? '#fff' : '#666',
                  fontSize: 13,
                }}>
                  {row.label}
                </span>
                <span style={{ color: row.highlight ? 'rgba(255,255,255,0.9)' : '#555', fontSize: 13 }}>{row.detail}</span>
              </div>
            ))}
          </div>
          
          <div style={{
            textAlign: 'center',
            padding: '24px 32px',
            background: 'rgba(118,185,0,0.1)',
            border: '1px solid rgba(118,185,0,0.2)',
            borderRadius: 12,
          }}>
            <p style={{ color: '#fff', fontSize: 17, fontWeight: 500 }}>
              PhysForm makes Isaac Sim dramatically more valuable<br />
              <span style={{ color: '#76b900' }}>by enabling physics-aware robots.</span>
            </p>
          </div>
        </div>
      </section>

      {/* APPLICATIONS */}
      <section id="applications" style={{ padding: '100px 32px', background: '#fafafa' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ maxWidth: 560, marginBottom: 56 }}>
            <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16, letterSpacing: -1 }}>
              One physics layer. Many applications.
            </h2>
            <p style={{ color: '#666', fontSize: 17, lineHeight: 1.7 }}>
              Any system that operates indoors benefits from understanding building physics.
            </p>
          </div>
          
          <div className="grid-4" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 24,
          }}>
            {[
              { title: 'Robotics', desc: 'Robots that know where signals fail before deployment.' },
              { title: 'AR / VR', desc: 'Spatial computing that handles RF-blocking materials.' },
              { title: 'Smart Buildings', desc: 'HVAC optimization with real thermal boundaries.' },
              { title: 'Network Planning', desc: 'Coverage prediction based on material attenuation.' },
            ].map((app) => (
              <div key={app.title} style={{
                padding: '28px 24px',
                background: '#fff',
                borderRadius: 12,
                border: '1px solid #e5e5e5',
              }}>
                <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 10 }}>{app.title}</h3>
                <p style={{ fontSize: 14, color: '#666', lineHeight: 1.6 }}>{app.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ROADMAP - What Resources Enable */}
      <section style={{ padding: '80px 32px', background: '#111' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontSize: 32, fontWeight: 700, color: '#fff', marginBottom: 16, letterSpacing: -0.5 }}>
              Strong foundation. Clear path forward.
            </h2>
            <p style={{ color: '#888', fontSize: 16, maxWidth: 600, margin: '0 auto' }}>
              With resources — compute, capital, team — here's what becomes possible:
            </p>
          </div>
          
          <div className="grid-3" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 24,
          }}>
            <div style={{
              padding: '28px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12,
            }}>
              <div style={{ fontSize: 13, color: '#f59e0b', fontWeight: 600, marginBottom: 12, textTransform: 'uppercase' }}>
                Encoder Accuracy
              </div>
              <div style={{ color: '#fff', fontSize: 15, lineHeight: 1.7 }}>
                Current: r=0.74 overall (0.88 office, 0.52 retail). 
                More training data and compute pushes toward 0.90+ across all types.
              </div>
            </div>
            
            <div style={{
              padding: '28px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12,
            }}>
              <div style={{ fontSize: 13, color: '#f59e0b', fontWeight: 600, marginBottom: 12, textTransform: 'uppercase' }}>
                Multi-Domain Validation
              </div>
              <div style={{ color: '#fff', fontSize: 15, lineHeight: 1.7 }}>
                RF comprehensively validated. Thermal, acoustic, friction demonstrated. 
                Full statistical validation across all domains with scale.
              </div>
            </div>
            
            <div style={{
              padding: '28px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12,
            }}>
              <div style={{ fontSize: 13, color: '#f59e0b', fontWeight: 600, marginBottom: 12, textTransform: 'uppercase' }}>
                Generator Diversity
              </div>
              <div style={{ color: '#fff', fontSize: 15, lineHeight: 1.7 }}>
                19 archetypes today. Expanding to 50+ with regional variants, 
                edge cases, and domain-specific configurations.
              </div>
            </div>
          </div>
          
          <p style={{ textAlign: 'center', color: '#666', fontSize: 14, marginTop: 32 }}>
            The technical foundation is validated. The roadmap is clear. We're ready to scale.
          </p>
        </div>
      </section>

      {/* FOUNDER */}
      <section id="founder" style={{ padding: '80px 32px', background: '#fff' }}>
        <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontSize: 20, color: '#333', lineHeight: 1.6, marginBottom: 32, fontWeight: 500 }}>
            Built by a team that's lived in both worlds — architecture and simulation.
          </p>
          
          <div style={{ 
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
          }}>
            <div style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: '#111',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: 16,
              fontWeight: 700,
            }}>
              JB
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 600, fontSize: 15, color: '#111' }}>Jake Bienkiewicz</div>
              <div style={{ fontSize: 13, color: '#666' }}>
                Licensed Architect · MathWorks (10 yrs)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '100px 32px', background: '#111', color: '#fff' }}>
        <div style={{ maxWidth: 620, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 16 }}>⧆</div>
          <h2 style={{ fontSize: 38, fontWeight: 700, marginBottom: 20, letterSpacing: -1 }}>
            Indoor AI breaks without physics.<br />
            <span style={{ color: '#f59e0b' }}>PhysForm is the missing layer.</span>
          </h2>
          <p style={{ color: '#888', fontSize: 17, marginBottom: 40, lineHeight: 1.7 }}>
            Early access for teams building with NVIDIA Isaac Sim, Unity, Unreal, and ROS2.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
            <EmailCapture dark />
          </div>
          <a href="mailto:jake@physform.com" style={{ 
            color: '#666', 
            fontSize: 14,
            textDecoration: 'none',
          }}>
            Or email directly: jake@physform.com
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ padding: '32px', background: '#fafafa', borderTop: '1px solid #eee' }}>
        <div style={{
          maxWidth: 1100,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 14,
          color: '#666',
          flexWrap: 'wrap',
          gap: 16,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 18 }}>⧆</span>
            <span style={{ fontWeight: 600, color: '#111' }}>PhysForm</span>
            <span style={{ color: '#999', marginLeft: 8 }}>© 2026 Building Physics Studio LLC</span>
          </div>
          <a href="mailto:jake@physform.com" style={{ color: '#666', textDecoration: 'none' }}>
            jake@physform.com
          </a>
        </div>
      </footer>
    </div>
  );
}
