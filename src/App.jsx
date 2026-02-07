import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Check, X, ChevronRight, Mail, Building2, Wifi, WifiOff, Thermometer, Volume2, ArrowRight, Zap, Shield, Target, Users, ExternalLink } from 'lucide-react';

const theme = {
  colors: {
    bg: '#050508',
    cyan: '#00FFE0',
    orange: '#FF4D00',
    violet: '#8844FF',
    lime: '#88FF00'
  },
};

// ============================================================================
// ANIMATED STATS COUNTER
// ============================================================================
function AnimatedStat({ value, suffix = '%', label, highlight, delay = 0 }) {
  const [count, setCount] = useState(0);
  const numValue = parseInt(value);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      let start = 0;
      const duration = 1500;
      const increment = numValue / (duration / 16);
      const counter = setInterval(() => {
        start += increment;
        if (start >= numValue) {
          setCount(numValue);
          clearInterval(counter);
        } else {
          setCount(Math.floor(start));
        }
      }, 16);
      return () => clearInterval(counter);
    }, delay);
    return () => clearTimeout(timer);
  }, [numValue, delay]);

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{
        fontSize: 48,
        fontWeight: 'bold',
        fontFamily: 'monospace',
        color: highlight ? '#00FFE0' : 'white',
        lineHeight: 1
      }}>
        {count}{suffix}
      </div>
      <div style={{ fontSize: 12, color: '#666', marginTop: 8, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
    </div>
  );
}

// ============================================================================
// LIVE COMPARISON DEMO - Canvas Based
// ============================================================================
function LiveComparisonDemo() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  const OBSTACLES = [
    { x: 120, y: 40, w: 18, h: 140, loss: 11.9 },
    { x: 220, y: 30, w: 14, h: 160, loss: 45.0 },
    { x: 320, y: 40, w: 18, h: 140, loss: 11.9 },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = '#1a1a24';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Building outline
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 15, width - 40, height - 30);

    // RF dead zones (red glow behind obstacles)
    OBSTACLES.forEach(obs => {
      const gradient = ctx.createRadialGradient(
        obs.x + obs.w / 2, obs.y + obs.h / 2, 0,
        obs.x + obs.w / 2, obs.y + obs.h / 2, 50
      );
      gradient.addColorStop(0, 'rgba(255, 50, 50, 0.25)');
      gradient.addColorStop(1, 'rgba(255, 50, 50, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(obs.x - 30, obs.y - 15, obs.w + 60, obs.h + 30);

      // Obstacle
      ctx.fillStyle = '#3a3a4a';
      ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    });

    // Target
    const targetX = 400;
    const targetY = 100;
    ctx.beginPath();
    ctx.arc(targetX, targetY, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#FF4D00';
    ctx.fill();
    ctx.fillStyle = 'white';
    ctx.font = 'bold 8px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('GOAL', targetX, targetY + 3);

    // GEOMETRY-ONLY ROBOT (top)
    const geoStartX = 40;
    const geoStartY = 55;
    const geoX = Math.min(geoStartX + time * 45, 110);
    const geoY = geoStartY + Math.sin(time * 3) * (time > 1.5 ? 15 : 4);
    const geoStuck = time > 1.5;

    // Path
    ctx.strokeStyle = 'rgba(255, 100, 100, 0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(geoStartX, geoStartY);
    for (let t = 0; t <= Math.min(time, 3); t += 0.1) {
      ctx.lineTo(
        Math.min(geoStartX + t * 45, 110),
        geoStartY + Math.sin(t * 3) * (t > 1.5 ? 15 : 4)
      );
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Robot
    ctx.beginPath();
    ctx.arc(geoX, geoY, 8, 0, Math.PI * 2);
    ctx.fillStyle = geoStuck ? '#ff4444' : '#ff8888';
    ctx.fill();
    ctx.strokeStyle = geoStuck ? '#ff0000' : '#ff6666';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Status
    if (geoStuck && time < 4.5) {
      ctx.fillStyle = 'rgba(0,0,0,0.95)';
      ctx.fillRect(geoX - 45, geoY - 38, 90, 30);
      ctx.strokeStyle = '#ff4444';
      ctx.lineWidth = 1;
      ctx.strokeRect(geoX - 45, geoY - 38, 90, 30);
      ctx.fillStyle = '#ff4444';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CONNECTION LOST', geoX, geoY - 23);
      ctx.fillStyle = '#888';
      ctx.font = '8px system-ui';
      ctx.fillText('No signal awareness', geoX, geoY - 12);
    }

    // PHYSICS-TRAINED ROBOT (bottom)
    const physStartX = 40;
    const physStartY = 155;
    const progress = Math.min(time / 4, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    
    // Smart path that avoids dead zones
    const physX = physStartX + (targetX - physStartX) * eased;
    const physY = physStartY + Math.sin(progress * Math.PI * 3) * 12 * (1 - progress * 0.5) - progress * 55;

    // Planned path preview
    if (progress < 1 && time > 0.5) {
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(0, 255, 224, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(physX, physY);
      ctx.bezierCurveTo(280, 160, 360, 110, targetX, targetY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Actual path
    ctx.strokeStyle = 'rgba(0, 255, 224, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(physStartX, physStartY);
    for (let t = 0; t <= progress; t += 0.02) {
      const e = 1 - Math.pow(1 - t, 3);
      ctx.lineTo(
        physStartX + (targetX - physStartX) * e,
        physStartY + Math.sin(t * Math.PI * 3) * 12 * (1 - t * 0.5) - t * 55
      );
    }
    ctx.stroke();

    // Robot
    ctx.beginPath();
    ctx.arc(physX, physY, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#00FFE0';
    ctx.fill();
    ctx.strokeStyle = '#00FFE0';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Signal indicator
    if (progress > 0.1 && progress < 0.8) {
      const signalStrength = Math.sin(time * 2) * 0.2 + 0.8;
      ctx.fillStyle = 'rgba(0,0,0,0.95)';
      ctx.fillRect(physX + 12, physY - 20, 70, 24);
      ctx.strokeStyle = '#00FFE0';
      ctx.lineWidth = 1;
      ctx.strokeRect(physX + 12, physY - 20, 70, 24);
      ctx.fillStyle = '#00FFE0';
      ctx.font = '8px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('SIGNAL: ' + Math.round(signalStrength * 100) + '%', physX + 18, physY - 5);
    }

    // Labels
    ctx.fillStyle = '#ff6666';
    ctx.font = 'bold 10px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('GEOMETRY-ONLY', 25, 28);
    ctx.fillStyle = '#666';
    ctx.font = '9px system-ui';
    ctx.fillText('Sees walls, blind to RF', 130, 28);

    ctx.fillStyle = '#00FFE0';
    ctx.font = 'bold 10px system-ui';
    ctx.fillText('PHYSICS-TRAINED', 25, height - 12);
    ctx.fillStyle = '#666';
    ctx.font = '9px system-ui';
    ctx.fillText('Predicts signal, plans ahead', 140, height - 12);

    // Success message
    if (progress >= 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.9)';
      ctx.fillRect(targetX - 50, targetY + 20, 100, 28);
      ctx.strokeStyle = '#88FF00';
      ctx.lineWidth = 1;
      ctx.strokeRect(targetX - 50, targetY + 20, 100, 28);
      ctx.fillStyle = '#88FF00';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('MISSION COMPLETE', targetX, targetY + 38);
    }
  }, [time]);

  useEffect(() => {
    if (!isPlaying) return;
    const animate = () => {
      setTime(t => {
        if (t >= 4.5) {
          setIsPlaying(false);
          return 4.5;
        }
        return t + 0.03;
      });
      animationRef.current = requestAnimationFrame(animate);
    };
    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, [isPlaying]);

  const reset = () => {
    setTime(0);
    setIsPlaying(false);
  };

  return (
    <div>
      <div style={{ 
        background: 'linear-gradient(180deg, #0a0a0f 0%, #050508 100%)', 
        borderRadius: 12, 
        border: '1px solid rgba(255,255,255,0.1)', 
        overflow: 'hidden',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
      }}>
        <canvas ref={canvasRef} width={440} height={200} style={{ width: '100%', display: 'block' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 20 }}>
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          disabled={isPlaying || time >= 4.5}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 24px',
            background: isPlaying || time >= 4.5 ? 'rgba(0,255,224,0.2)' : '#00FFE0',
            color: isPlaying || time >= 4.5 ? '#00FFE0' : 'black',
            border: 'none',
            borderRadius: 6,
            fontWeight: 'bold',
            fontSize: 13,
            cursor: isPlaying || time >= 4.5 ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <Play size={16} /> Watch the Difference
        </button>
        <button
          type="button"
          onClick={reset}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 24px',
            background: 'transparent',
            color: '#888',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 6,
            fontWeight: 'bold',
            fontSize: 13,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <RotateCcw size={16} /> Reset
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// EMAIL CAPTURE FORM
// ============================================================================
function EmailCapture({ variant = 'default' }) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
      // TODO: Actually submit to backend
    }
  };

  if (submitted) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '14px 20px',
        background: 'rgba(136,255,0,0.1)',
        border: '1px solid rgba(136,255,0,0.3)',
        borderRadius: 8,
      }}>
        <Check size={20} color="#88FF00" />
        <span style={{ color: '#88FF00', fontWeight: 500 }}>You're on the list. We'll be in touch.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{
      display: 'flex',
      gap: 10,
      maxWidth: variant === 'hero' ? 450 : 400,
    }}>
      <div style={{ flex: 1, position: 'relative' }}>
        <Mail size={18} color="#555" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
        <input
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            width: '100%',
            padding: '14px 14px 14px 44px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 8,
            color: 'white',
            fontSize: 14,
            outline: 'none',
          }}
        />
      </div>
      <button type="submit" style={{
        padding: '14px 24px',
        background: '#00FFE0',
        color: 'black',
        border: 'none',
        borderRadius: 8,
        fontWeight: 'bold',
        fontSize: 14,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        Get Early Access <ChevronRight size={18} />
      </button>
    </form>
  );
}

// ============================================================================
// PROBLEM CARD
// ============================================================================
function ProblemCard({ icon: Icon, title, description, color }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      borderRadius: 12,
      padding: 24,
      border: '1px solid rgba(255,255,255,0.08)',
      transition: 'all 0.3s',
    }}>
      <div style={{
        width: 48,
        height: 48,
        borderRadius: 10,
        background: color + '15',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
      }}>
        <Icon size={24} color={color} />
      </div>
      <h3 style={{ color: 'white', fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{title}</h3>
      <p style={{ color: '#888', fontSize: 14, lineHeight: 1.6, margin: 0 }}>{description}</p>
    </div>
  );
}

// ============================================================================
// NVIDIA BADGE
// ============================================================================
function NvidiaBadge({ size = 'default' }) {
  const isSmall = size === 'small';
  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: isSmall ? 6 : 10,
      padding: isSmall ? '6px 12px' : '8px 16px',
      background: 'rgba(118,185,0,0.1)',
      border: '1px solid rgba(118,185,0,0.25)',
      borderRadius: 6,
    }}>
      <div style={{ 
        width: isSmall ? 14 : 18, 
        height: isSmall ? 14 : 18, 
        background: '#76B900', 
        borderRadius: 3,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <span style={{ color: 'white', fontSize: isSmall ? 8 : 10, fontWeight: 'bold' }}>N</span>
      </div>
      <span style={{ color: '#76B900', fontFamily: 'system-ui', fontSize: isSmall ? 11 : 13, fontWeight: 500 }}>
        NVIDIA Inception
      </span>
    </div>
  );
}

// ============================================================================
// MAIN APP
// ============================================================================
export default function PhysFormSite() {
  return (
    <div style={{ background: '#000', minHeight: '100vh', color: 'white', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      
      {/* NAV */}
      <nav style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 24px',
        maxWidth: 1200,
        margin: '0 auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: 'linear-gradient(135deg, #00FFE0, #FF4D00)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Zap size={18} color="white" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: -0.5 }}>PhysForm</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <NvidiaBadge size="small" />
          <a href="#demo" style={{ color: '#888', textDecoration: 'none', fontSize: 14 }}>Demo</a>
          <a href="#research" style={{ color: '#888', textDecoration: 'none', fontSize: 14 }}>Research</a>
          <button style={{
            padding: '10px 18px',
            background: 'white',
            color: 'black',
            border: 'none',
            borderRadius: 6,
            fontWeight: 600,
            fontSize: 13,
            cursor: 'pointer',
          }}>
            Get Access
          </button>
        </div>
      </nav>

      {/* HERO - Problem-focused hook */}
      <section style={{ 
        padding: '80px 24px 60px', 
        maxWidth: 1000, 
        margin: '0 auto',
        textAlign: 'center',
      }}>
        {/* Hook */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 16px',
          background: 'rgba(255,77,0,0.1)',
          border: '1px solid rgba(255,77,0,0.25)',
          borderRadius: 20,
          marginBottom: 24,
        }}>
          <WifiOff size={14} color="#FF4D00" />
          <span style={{ color: '#FF4D00', fontSize: 13, fontWeight: 500 }}>Robots fail indoors because they can't see physics</span>
        </div>

        <h1 style={{
          fontSize: 56,
          fontWeight: 700,
          lineHeight: 1.1,
          marginBottom: 20,
          letterSpacing: -2,
        }}>
          The Spatial AI That<br />
          <span style={{
            background: 'linear-gradient(90deg, #00FFE0 0%, #FF4D00 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>Understands Buildings</span>
        </h1>

        <p style={{
          fontSize: 18,
          color: '#888',
          maxWidth: 600,
          margin: '0 auto 32px',
          lineHeight: 1.6,
        }}>
          Robots see walls but miss WiFi dead zones, thermal barriers, and acoustic shadows. 
          PhysForm trains spatial AI on physics—so robots work <em style={{ color: 'white', fontStyle: 'normal' }}>before</em> they enter the building.
        </p>

        {/* Email capture */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 48 }}>
          <EmailCapture variant="hero" />
        </div>

        {/* Key proof stat */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 40,
          padding: '32px 48px',
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 16,
        }}>
          <AnimatedStat value="80" label="Physics-Trained" highlight delay={200} />
          <div style={{ color: '#333', fontSize: 24 }}>vs</div>
          <AnimatedStat value="53" label="Geometry-Only" delay={400} />
          <div style={{ width: 1, height: 50, background: 'rgba(255,255,255,0.1)' }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 32, fontWeight: 700, color: '#88FF00', fontFamily: 'monospace' }}>+27%</div>
            <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>Physics advantage</div>
          </div>
        </div>
      </section>

      {/* THE PROBLEM */}
      <section style={{ padding: '80px 24px', background: '#050508' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ 
              color: '#FF4D00', 
              fontSize: 12, 
              fontWeight: 600, 
              textTransform: 'uppercase', 
              letterSpacing: 2 
            }}>The Problem</span>
            <h2 style={{ 
              fontSize: 36, 
              fontWeight: 700, 
              marginTop: 12,
              letterSpacing: -1,
            }}>
              Cameras See Geometry.<br />
              <span style={{ color: '#888' }}>Robots Need Physics.</span>
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            <ProblemCard
              icon={WifiOff}
              title="RF Dead Zones"
              description="Concrete cores block WiFi. Robots lose connection mid-mission and fail. Camera images show nothing wrong."
              color="#FF4D00"
            />
            <ProblemCard
              icon={Thermometer}
              title="Thermal Barriers"
              description="HVAC zones and insulation create invisible boundaries that affect sensor performance and battery life."
              color="#00FFE0"
            />
            <ProblemCard
              icon={Volume2}
              title="Acoustic Shadows"
              description="Voice commands fail in acoustically dead areas. Audio-based localization breaks down near absorptive materials."
              color="#8844FF"
            />
          </div>
        </div>
      </section>

      {/* LIVE DEMO */}
      <section id="demo" style={{ padding: '80px 24px', background: '#000' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <span style={{ 
              color: '#00FFE0', 
              fontSize: 12, 
              fontWeight: 600, 
              textTransform: 'uppercase', 
              letterSpacing: 2 
            }}>Live Demo</span>
            <h2 style={{ 
              fontSize: 36, 
              fontWeight: 700, 
              marginTop: 12,
              letterSpacing: -1,
            }}>
              See the Difference
            </h2>
            <p style={{ color: '#666', marginTop: 12, fontSize: 16 }}>
              Same building. Same goal. Only one robot knows about the RF dead zones.
            </p>
          </div>

          <LiveComparisonDemo />

          {/* Results breakdown */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: 16, 
            marginTop: 32 
          }}>
            <div style={{
              background: 'rgba(255,68,68,0.05)',
              borderRadius: 12,
              padding: 20,
              border: '1px solid rgba(255,68,68,0.15)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <X size={16} color="#ff4444" />
                <span style={{ color: '#ff4444', fontWeight: 600, fontSize: 14 }}>Geometry-Only</span>
              </div>
              <ul style={{ margin: 0, padding: '0 0 0 20px', color: '#888', fontSize: 13, lineHeight: 1.8 }}>
                <li>Trained on walls and obstacles only</li>
                <li>No awareness of signal propagation</li>
                <li>53% success rate on test buildings</li>
                <li style={{ color: '#ff6666' }}>Performance degrades with complexity</li>
              </ul>
            </div>
            <div style={{
              background: 'rgba(0,255,224,0.05)',
              borderRadius: 12,
              padding: 20,
              border: '1px solid rgba(0,255,224,0.15)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Check size={16} color="#00FFE0" />
                <span style={{ color: '#00FFE0', fontWeight: 600, fontSize: 14 }}>Physics-Trained</span>
              </div>
              <ul style={{ margin: 0, padding: '0 0 0 20px', color: '#888', fontSize: 13, lineHeight: 1.8 }}>
                <li>Trained with RF signal feedback</li>
                <li>Learns material attenuation (11.9 dB/m concrete)</li>
                <li>80% success on easy, 73% on hard buildings</li>
                <li style={{ color: '#00FFE0' }}>Adapts to increasing difficulty</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: '80px 24px', background: '#050508' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ 
              color: '#8844FF', 
              fontSize: 12, 
              fontWeight: 600, 
              textTransform: 'uppercase', 
              letterSpacing: 2 
            }}>The Approach</span>
            <h2 style={{ 
              fontSize: 36, 
              fontWeight: 700, 
              marginTop: 12,
              letterSpacing: -1,
            }}>
              Labeled, Not Simulated
            </h2>
            <p style={{ color: '#666', marginTop: 12, fontSize: 16, maxWidth: 600, margin: '12px auto 0' }}>
              Physics simulation is slow. We label synthetic buildings with engineering values directly—ASHRAE for thermal, ITU-R for RF—making training data generation 1000x faster.
            </p>
          </div>

          {/* Pipeline steps */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
            {[
              { num: '01', label: 'Generate', desc: '20+ building archetypes' },
              { num: '02', label: 'Label', desc: '11 physics channels per voxel' },
              { num: '03', label: 'Train', desc: 'Curriculum RL with dense feedback' },
              { num: '04', label: 'Deploy', desc: 'Isaac Sim / real robot' },
            ].map((step, i) => (
              <React.Fragment key={step.num}>
                <div style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 12,
                  padding: '24px 28px',
                  textAlign: 'center',
                  minWidth: 160,
                }}>
                  <div style={{ 
                    color: '#00FFE0', 
                    fontSize: 11, 
                    fontFamily: 'monospace', 
                    marginBottom: 8,
                    opacity: 0.7,
                  }}>{step.num}</div>
                  <div style={{ color: 'white', fontWeight: 600, fontSize: 16, marginBottom: 6 }}>{step.label}</div>
                  <div style={{ color: '#666', fontSize: 12 }}>{step.desc}</div>
                </div>
                {i < 3 && <ArrowRight size={20} color="#333" />}
              </React.Fragment>
            ))}
          </div>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 16,
            marginTop: 48,
            padding: 24,
            background: 'rgba(0,0,0,0.3)',
            borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.05)',
          }}>
            {[
              { value: '20+', label: 'Building archetypes' },
              { value: '45+', label: 'Material types' },
              { value: '11', label: 'Physics channels' },
              { value: '1000x', label: 'Faster than simulation' },
            ].map(stat => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: 'white', fontFamily: 'monospace' }}>{stat.value}</div>
                <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CREDIBILITY */}
      <section id="research" style={{ padding: '80px 24px', background: '#000' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ 
              color: '#88FF00', 
              fontSize: 12, 
              fontWeight: 600, 
              textTransform: 'uppercase', 
              letterSpacing: 2 
            }}>Built By</span>
            <h2 style={{ 
              fontSize: 36, 
              fontWeight: 700, 
              marginTop: 12,
              letterSpacing: -1,
            }}>
              Architecture Meets AI
            </h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 24,
          }}>
            {/* Founder card */}
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 16,
              padding: 28,
            }}>
              <div style={{
                width: 64,
                height: 64,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #00FFE0, #FF4D00)',
                marginBottom: 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Users size={28} color="white" />
              </div>
              <h3 style={{ color: 'white', fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Jake Bienkiewicz</h3>
              <p style={{ color: '#00FFE0', fontSize: 13, marginBottom: 12 }}>Founder & CEO</p>
              <p style={{ color: '#888', fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                Licensed architect with 15+ years in building science. Former MathWorks. 
                Combining architectural physics knowledge with spatial AI to solve indoor robotics.
              </p>
            </div>

            {/* Validation card */}
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 16,
              padding: 28,
            }}>
              <div style={{
                width: 64,
                height: 64,
                borderRadius: 12,
                background: 'rgba(118,185,0,0.15)',
                marginBottom: 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Shield size={28} color="#76B900" />
              </div>
              <h3 style={{ color: 'white', fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Validated on NVIDIA</h3>
              <p style={{ color: '#76B900', fontSize: 13, marginBottom: 12 }}>Isaac Sim Integration</p>
              <p style={{ color: '#888', fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                Physics data exports to USD format for NVIDIA Omniverse. 
                Training pipeline validated on Isaac Sim. Member of NVIDIA Inception program.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section style={{ 
        padding: '100px 24px', 
        background: 'linear-gradient(180deg, #050508 0%, #000 100%)',
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <h2 style={{
            fontSize: 40,
            fontWeight: 700,
            marginBottom: 16,
            letterSpacing: -1,
          }}>
            Ready for Robots That<br />
            <span style={{
              background: 'linear-gradient(90deg, #00FFE0, #FF4D00)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>Understand Physics?</span>
          </h2>
          <p style={{ color: '#888', fontSize: 16, marginBottom: 32 }}>
            Join early access for pilot partnerships, research collaboration, or Isaac Sim integration.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
            <EmailCapture />
          </div>
          <NvidiaBadge />
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ 
        padding: '32px 24px', 
        borderTop: '1px solid rgba(255,255,255,0.05)',
        background: '#000',
      }}>
        <div style={{
          maxWidth: 1000,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 24,
              height: 24,
              borderRadius: 6,
              background: 'linear-gradient(135deg, #00FFE0, #FF4D00)',
            }} />
            <span style={{ fontWeight: 600, fontSize: 14 }}>PhysForm</span>
          </div>
          <div style={{ color: '#555', fontSize: 12 }}>
            © 2025 Building Physics Studio LLC
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <a href="mailto:jake@physform.ai" style={{ color: '#666', fontSize: 13, textDecoration: 'none' }}>Contact</a>
            <a href="#" style={{ color: '#666', fontSize: 13, textDecoration: 'none' }}>Research</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
