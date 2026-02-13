import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Check, ChevronRight, Mail, ArrowRight, Zap, ExternalLink, Box, Layers, Activity, Building, Radio, Thermometer, Volume2, Footprints, Shield, Clock, Target } from 'lucide-react';

// ============================================================================
// ANIMATED STAT WITH COUNT-UP
// ============================================================================
function AnimatedStat({ value, label, color = '#00FFE0', delay = 0, suffix = '%', prefix = '' }) {
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      let start = 0;
      const numValue = parseFloat(value);
      const duration = 1800;
      const increment = numValue / (duration / 16);
      const counter = setInterval(() => {
        start += increment;
        if (start >= numValue) {
          setCount(numValue);
          clearInterval(counter);
        } else {
          setCount(Math.floor(start * 10) / 10);
        }
      }, 16);
      return () => clearInterval(counter);
    }, delay);
    return () => clearTimeout(timer);
  }, [visible, value, delay]);

  return (
    <div ref={ref} style={{ textAlign: 'center' }}>
      <div style={{
        fontSize: 'clamp(56px, 12vw, 100px)',
        fontWeight: 800,
        fontFamily: 'system-ui',
        color: color,
        lineHeight: 0.95,
        letterSpacing: -3,
        textShadow: `0 0 60px ${color}30`,
      }}>
        {prefix}{typeof count === 'number' ? Math.floor(count) : count}{suffix}
      </div>
      <div style={{ 
        fontSize: 13, 
        color: '#666', 
        marginTop: 12, 
        textTransform: 'uppercase', 
        letterSpacing: 2,
        fontWeight: 500,
      }}>{label}</div>
    </div>
  );
}

// ============================================================================
// HERO STAT COMPARISON
// ============================================================================
function HeroStatComparison() {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 40,
      padding: '40px 24px',
      background: 'rgba(255,255,255,0.015)',
      borderRadius: 20,
      border: '1px solid rgba(255,255,255,0.04)',
    }}>
      <div style={{ textAlign: 'center' }}>
        <AnimatedStat value="73" label="Physics-Trained" color="#00FFE0" delay={0} />
      </div>
      <div style={{ 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
      }}>
        <div style={{ fontSize: 24, color: '#333', fontWeight: 300 }}>vs</div>
        <div style={{ 
          fontSize: 11, 
          color: '#555', 
          textTransform: 'uppercase',
          letterSpacing: 1,
        }}>success rate</div>
      </div>
      <div style={{ textAlign: 'center' }}>
        <AnimatedStat value="52" label="Geometry Only" color="#444" delay={150} />
      </div>
    </div>
  );
}

// ============================================================================
// PHYSICS VISUALIZATION - RF Propagation Through Building
// ============================================================================
function PhysicsVisualization() {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    const animate = () => {
      timeRef.current += 0.02;
      const t = timeRef.current;

      ctx.fillStyle = '#06060a';
      ctx.fillRect(0, 0, width, height);

      // Subtle grid
      ctx.strokeStyle = '#0f0f18';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const buildingX = 50;
      const buildingY = 30;
      const buildingW = width - 100;
      const buildingH = height - 60;

      // RF signal source
      const signalSource = { x: buildingX + 45, y: buildingY + 35 };
      const maxRadius = 450;
      
      // Animated RF rings
      for (let i = 0; i < 10; i++) {
        const phase = (t * 1.5 + i * 0.4) % 4;
        const radius = phase * maxRadius / 4;
        const alpha = Math.max(0, 0.35 - phase * 0.08);
        
        const gradient = ctx.createRadialGradient(
          signalSource.x, signalSource.y, 0,
          signalSource.x, signalSource.y, radius
        );
        gradient.addColorStop(0, `rgba(0, 255, 224, 0)`);
        gradient.addColorStop(0.6, `rgba(0, 255, 224, ${alpha * 0.25})`);
        gradient.addColorStop(1, `rgba(0, 255, 224, 0)`);
        
        ctx.beginPath();
        ctx.arc(signalSource.x, signalSource.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      // Room definitions with signal strength
      const rooms = [
        { x: buildingX, y: buildingY, w: buildingW * 0.32, h: buildingH * 0.5, signal: 0.95 },
        { x: buildingX + buildingW * 0.32, y: buildingY, w: buildingW * 0.38, h: buildingH * 0.5, signal: 0.65 },
        { x: buildingX + buildingW * 0.7, y: buildingY, w: buildingW * 0.3, h: buildingH, signal: 0.15 },
        { x: buildingX, y: buildingY + buildingH * 0.5, w: buildingW * 0.7, h: buildingH * 0.5, signal: 0.45 },
      ];

      // Draw rooms with signal-based coloring
      rooms.forEach((room) => {
        const r = Math.floor(255 * (1 - room.signal));
        const g = Math.floor(200 * room.signal);
        const b = Math.floor(80 * room.signal);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.12)`;
        ctx.fillRect(room.x, room.y, room.w, room.h);
      });

      // Wall definitions with physics labels
      const walls = [
        { x1: buildingX + buildingW * 0.32, y1: buildingY, x2: buildingX + buildingW * 0.32, y2: buildingY + buildingH * 0.5, material: 'CONCRETE', loss: '11.9 dB' },
        { x1: buildingX + buildingW * 0.7, y1: buildingY, x2: buildingX + buildingW * 0.7, y2: buildingY + buildingH, material: 'STEEL', loss: '45.0 dB' },
        { x1: buildingX, y1: buildingY + buildingH * 0.5, x2: buildingX + buildingW * 0.7, y2: buildingY + buildingH * 0.5, material: 'DRYWALL', loss: '2.8 dB' },
      ];

      // Draw walls
      walls.forEach(wall => {
        ctx.strokeStyle = '#3a3a4a';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(wall.x1, wall.y1);
        ctx.lineTo(wall.x2, wall.y2);
        ctx.stroke();
        
        const midX = (wall.x1 + wall.x2) / 2;
        const midY = (wall.y1 + wall.y2) / 2;
        const isVertical = wall.x1 === wall.x2;
        
        if (isVertical) {
          ctx.save();
          ctx.translate(midX + 18, midY);
          ctx.rotate(-Math.PI / 2);
          ctx.fillStyle = 'rgba(0,0,0,0.95)';
          ctx.fillRect(-35, -11, 70, 22);
          ctx.fillStyle = '#FF4D00';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(wall.loss, 0, 4);
          ctx.restore();
        }
      });

      // Building outline
      ctx.strokeStyle = '#2a2a36';
      ctx.lineWidth = 2;
      ctx.strokeRect(buildingX, buildingY, buildingW, buildingH);

      // Signal source icon
      ctx.beginPath();
      ctx.arc(signalSource.x, signalSource.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#00FFE0';
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.font = '12px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('📡', signalSource.x, signalSource.y + 4);

      // Legend
      ctx.fillStyle = 'rgba(0,0,0,0.9)';
      ctx.fillRect(width - 140, height - 75, 130, 65);
      ctx.strokeStyle = '#222';
      ctx.strokeRect(width - 140, height - 75, 130, 65);
      
      ctx.font = '10px system-ui';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#00FF88';
      ctx.fillText('● Strong signal', width - 130, height - 55);
      ctx.fillStyle = '#FFAA00';
      ctx.fillText('● Attenuated', width - 130, height - 40);
      ctx.fillStyle = '#FF4444';
      ctx.fillText('● Dead zone', width - 130, height - 25);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <div style={{
      position: 'relative',
      borderRadius: 16,
      overflow: 'hidden',
      border: '1px solid rgba(255,255,255,0.08)',
      background: '#06060a',
    }}>
      <canvas 
        ref={canvasRef} 
        width={600} 
        height={320} 
        style={{ width: '100%', display: 'block' }} 
      />
      <div style={{
        position: 'absolute',
        top: 14,
        left: 14,
        padding: '6px 12px',
        background: 'rgba(0,0,0,0.85)',
        borderRadius: 6,
        border: '1px solid rgba(0,255,224,0.25)',
      }}>
        <div style={{ color: '#00FFE0', fontSize: 10, fontWeight: 600, letterSpacing: 1.5 }}>
          LIVE: RF PROPAGATION MODEL
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// A/B COMPARISON DEMO
// ============================================================================
function ComparisonDemo() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#06060a';
    ctx.fillRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = '#0c0c14';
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

    const halfWidth = width / 2 - 8;
    
    // Divider
    ctx.fillStyle = '#111118';
    ctx.fillRect(halfWidth, 0, 16, height);
    ctx.fillStyle = '#333';
    ctx.font = 'bold 9px system-ui';
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(halfWidth + 8, height/2);
    ctx.rotate(-Math.PI/2);
    ctx.fillText('VS', 0, 3);
    ctx.restore();

    // Obstacles (walls with RF blocking)
    const drawObstacles = (offsetX) => {
      const obstacles = [
        { x: 90 + offsetX, y: 30, w: 10, h: 70 },
        { x: 160 + offsetX, y: 50, w: 10, h: 80 },
      ];
      
      obstacles.forEach(obs => {
        // Dead zone glow
        const gradient = ctx.createRadialGradient(
          obs.x + obs.w/2, obs.y + obs.h/2, 0,
          obs.x + obs.w/2, obs.y + obs.h/2, 35
        );
        gradient.addColorStop(0, 'rgba(255, 60, 60, 0.18)');
        gradient.addColorStop(1, 'rgba(255, 60, 60, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(obs.x - 25, obs.y - 15, obs.w + 50, obs.h + 30);
        
        // Wall
        ctx.fillStyle = '#333340';
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
      });
      
      return obstacles;
    };

    drawObstacles(0);
    drawObstacles(halfWidth + 16);

    // Target
    const targetX = 210;
    const targetY = 80;
    
    [0, halfWidth + 16].forEach(offsetX => {
      ctx.beginPath();
      ctx.arc(targetX + offsetX, targetY, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#88FF00';
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.font = 'bold 12px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('★', targetX + offsetX, targetY + 4);
    });

    // ROBOTS
    const geoStartX = 25;
    const geoStartY = 80;
    const physStartX = 25 + halfWidth + 16;
    const physStartY = 130;

    // Geometry-only robot (goes straight, hits dead zone)
    const geoProgress = Math.min(time / 2, 1);
    const geoX = geoStartX + geoProgress * 70;
    const geoY = geoStartY;
    const geoFailed = time > 1.5;

    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(255, 80, 80, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(geoStartX, geoStartY);
    ctx.lineTo(geoX, geoY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(geoX, geoY, 8, 0, Math.PI * 2);
    ctx.fillStyle = geoFailed ? '#ff2222' : '#ff5555';
    ctx.fill();

    if (geoFailed) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('✕', geoX, geoY + 5);
      
      ctx.fillStyle = 'rgba(0,0,0,0.95)';
      ctx.fillRect(geoX - 42, geoY - 35, 84, 22);
      ctx.strokeStyle = '#ff2222';
      ctx.lineWidth = 1;
      ctx.strokeRect(geoX - 42, geoY - 35, 84, 22);
      ctx.fillStyle = '#ff4444';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('SIGNAL LOST', geoX, geoY - 20);
    }

    // Physics-trained robot (navigates around dead zones)
    const physProgress = Math.min(time / 4, 1);
    const eased = 1 - Math.pow(1 - physProgress, 3);
    const physX = physStartX + (targetX + halfWidth + 16 - physStartX) * eased;
    const avoidanceY = Math.sin(physProgress * Math.PI) * 25;
    const physY = physStartY + avoidanceY - physProgress * 50;

    ctx.strokeStyle = 'rgba(0, 255, 224, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(physStartX, physStartY);
    for (let t = 0; t <= physProgress; t += 0.015) {
      const e = 1 - Math.pow(1 - t, 3);
      const px = physStartX + (targetX + halfWidth + 16 - physStartX) * e;
      const ay = Math.sin(t * Math.PI) * 25;
      const py = physStartY + ay - t * 50;
      ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(physX, physY, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#00FFE0';
    ctx.fill();

    if (physProgress > 0.15 && physProgress < 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.9)';
      ctx.fillRect(physX + 12, physY - 10, 52, 16);
      ctx.fillStyle = '#00FFE0';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('📶 ' + Math.round((0.65 + Math.random() * 0.25) * 100) + '%', physX + 17, physY + 2);
    }

    if (physProgress >= 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.95)';
      ctx.fillRect(physX - 38, physY + 15, 76, 20);
      ctx.strokeStyle = '#88FF00';
      ctx.lineWidth = 1;
      ctx.strokeRect(physX - 38, physY + 15, 76, 20);
      ctx.fillStyle = '#88FF00';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('✓ COMPLETE', physX, physY + 29);
    }

    // Labels
    ctx.fillStyle = '#ff4444';
    ctx.font = 'bold 11px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('GEOMETRY ONLY', 12, 18);
    
    ctx.fillStyle = '#00FFE0';
    ctx.fillText('PHYSICS-TRAINED', halfWidth + 28, 18);

  }, [time]);

  useEffect(() => {
    if (!isPlaying) return;
    const animate = () => {
      setTime(t => {
        if (t >= 5) {
          setIsPlaying(false);
          return 5;
        }
        return t + 0.035;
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
        borderRadius: 14, 
        border: '1px solid rgba(255,255,255,0.08)', 
        overflow: 'hidden',
        background: '#06060a',
      }}>
        <canvas ref={canvasRef} width={500} height={160} style={{ width: '100%', display: 'block' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 16 }}>
        <button
          onClick={() => setIsPlaying(true)}
          disabled={isPlaying || time >= 5}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 24px',
            background: isPlaying || time >= 5 ? 'rgba(0,255,224,0.12)' : '#00FFE0',
            color: isPlaying || time >= 5 ? '#00FFE0' : 'black',
            border: 'none',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 13,
            cursor: isPlaying || time >= 5 ? 'not-allowed' : 'pointer',
          }}
        >
          <Play size={16} /> Run Demo
        </button>
        <button
          onClick={reset}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '12px 20px',
            background: 'transparent',
            color: '#555',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 8,
            fontWeight: 600,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// EMAIL CAPTURE
// ============================================================================
function EmailCapture({ variant = 'default' }) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '14px 20px',
        background: 'rgba(136,255,0,0.08)',
        border: '1px solid rgba(136,255,0,0.25)',
        borderRadius: 8,
      }}>
        <Check size={18} color="#88FF00" />
        <span style={{ color: '#88FF00', fontWeight: 600, fontSize: 14 }}>You're in. We'll reach out soon.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{
      display: 'flex',
      gap: 10,
      maxWidth: variant === 'hero' ? 480 : 400,
    }}>
      <div style={{ flex: 1, position: 'relative' }}>
        <Mail size={16} color="#444" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
        <input
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            width: '100%',
            padding: '14px 14px 14px 42px',
            background: 'rgba(255,255,255,0.025)',
            border: '1px solid rgba(255,255,255,0.08)',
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
        fontWeight: 700,
        fontSize: 14,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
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
  return (
    <div style={{ background: '#000', minHeight: '100vh', color: 'white', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      
      {/* NAV */}
      <nav style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '18px 28px',
        maxWidth: 1200,
        margin: '0 auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 30,
            height: 30,
            borderRadius: 7,
            background: 'linear-gradient(135deg, #00FFE0, #FF4D00)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Zap size={16} color="white" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 17 }}>PhysForm</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <a href="#proof" style={{ color: '#777', textDecoration: 'none', fontSize: 13, fontWeight: 500 }}>Results</a>
          <a href="#how" style={{ color: '#777', textDecoration: 'none', fontSize: 13, fontWeight: 500 }}>How It Works</a>
          <a href="/PhysForm_Technical_White_Paper.html" style={{ color: '#777', textDecoration: 'none', fontSize: 13, fontWeight: 500 }}>Research</a>
          <a href="mailto:jake@physform.com" style={{
            padding: '9px 18px',
            background: 'white',
            color: 'black',
            border: 'none',
            borderRadius: 6,
            fontWeight: 600,
            fontSize: 12,
            textDecoration: 'none',
          }}>
            Contact
          </a>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ 
        padding: '50px 28px 70px', 
        maxWidth: 1100, 
        margin: '0 auto',
      }}>
        {/* One-liner */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ 
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 14px',
            background: 'rgba(255,77,0,0.1)',
            border: '1px solid rgba(255,77,0,0.2)',
            borderRadius: 20,
            marginBottom: 24,
          }}>
            <span style={{ width: 6, height: 6, background: '#FF4D00', borderRadius: '50%' }} />
            <span style={{ color: '#FF4D00', fontSize: 12, fontWeight: 600, letterSpacing: 1 }}>
              NVIDIA ISAAC SIM COMPATIBLE
            </span>
          </div>
          
          <h1 style={{
            fontSize: 'clamp(28px, 4.5vw, 48px)',
            fontWeight: 700,
            lineHeight: 1.15,
            marginBottom: 18,
            letterSpacing: -1,
            maxWidth: 720,
            margin: '0 auto 18px',
          }}>
            Train robots that understand<br />
            <span style={{ 
              background: 'linear-gradient(90deg, #00FFE0, #88FF00)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>indoor physics.</span>
          </h1>
          
          <p style={{
            fontSize: 17,
            color: '#888',
            maxWidth: 580,
            margin: '0 auto 36px',
            lineHeight: 1.6,
          }}>
            We encode RF propagation, thermal properties, and acoustic behavior from engineering standards into synthetic training environments. Pre-train once, deploy anywhere.
          </p>
        </div>

        {/* THE PROOF */}
        <HeroStatComparison />
        
        <p style={{
          textAlign: 'center',
          color: '#555',
          fontSize: 13,
          marginTop: 16,
          marginBottom: 36,
        }}>
          A/B tested across 12 building types in Isaac Sim. All results p &lt; 0.001.
        </p>

        {/* CTA */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 36 }}>
          <EmailCapture variant="hero" />
        </div>

        {/* Platform logos */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          gap: 20, 
          flexWrap: 'wrap',
        }}>
          {['NVIDIA Isaac Sim', 'ROS2', 'Unity', 'Unreal', 'REST API', 'MATLAB'].map(p => (
            <span key={p} style={{
              fontSize: 11,
              color: '#444',
              fontWeight: 500,
              letterSpacing: 0.5,
            }}>{p}</span>
          ))}
        </div>
      </section>

      {/* THE PROBLEM */}
      <section style={{ 
        padding: '70px 28px', 
        background: '#030306',
      }}>
        <div style={{ maxWidth: 850, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <h2 style={{ 
              fontSize: 28, 
              fontWeight: 700, 
              marginBottom: 14,
            }}>
              Your robots are <span style={{ color: '#FF4D00' }}>blind to physics.</span>
            </h2>
            <p style={{ color: '#666', fontSize: 15, maxWidth: 550, margin: '0 auto' }}>
              Geometry tells robots where walls are. It doesn't tell them which walls block WiFi, conduct heat, or reflect sound.
            </p>
          </div>
          
          <PhysicsVisualization />
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
            marginTop: 28,
          }}>
            {[
              { icon: Radio, label: 'RF attenuation', value: 'dB loss per material', color: '#00FFE0' },
              { icon: Thermometer, label: 'Thermal conductivity', value: 'R-values, U-factors', color: '#FF4D00' },
              { icon: Volume2, label: 'Acoustic properties', value: 'STC, absorption', color: '#8844FF' },
            ].map(item => (
              <div key={item.label} style={{
                padding: '20px 16px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: 12,
                textAlign: 'center',
              }}>
                <item.icon size={22} color={item.color} style={{ marginBottom: 10 }} />
                <div style={{ color: 'white', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{item.label}</div>
                <div style={{ color: '#555', fontSize: 11 }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE DEMO */}
      <section style={{ padding: '70px 28px', background: '#000' }}>
        <div style={{ maxWidth: 650, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <span style={{ 
              color: '#00FFE0', 
              fontSize: 11, 
              fontWeight: 600, 
              textTransform: 'uppercase', 
              letterSpacing: 2,
              marginBottom: 12,
              display: 'block',
            }}>INTERACTIVE DEMO</span>
            <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 10 }}>
              Same mission. Different outcome.
            </h2>
            <p style={{ color: '#555', fontSize: 14 }}>
              The physics-trained robot avoids dead zones. The geometry-only robot doesn't know they exist.
            </p>
          </div>
          <ComparisonDemo />
        </div>
      </section>

      {/* PROOF - FOUR DOMAINS */}
      <section id="proof" style={{ padding: '70px 28px', background: '#030306' }}>
        <div style={{ maxWidth: 950, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 10 }}>
              Validated across <span style={{ color: '#88FF00' }}>4 physics domains.</span>
            </h2>
            <p style={{ color: '#555', fontSize: 14 }}>
              Physics-informed vs geometry-only training. Controlled A/B tests in NVIDIA Isaac Sim.
            </p>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(4, 1fr)', 
            gap: 14,
          }}>
            {[
              { value: '45%', metric: 'fewer signal drops', domain: 'RF PROPAGATION', desc: 'Maintains connectivity through walls', color: '#00FFE0' },
              { value: '24%', metric: 'faster traversal', domain: 'SURFACE FRICTION', desc: 'Anticipates floor material changes', color: '#88FF00' },
              { value: '79%', metric: 'fewer violations', domain: 'ACOUSTIC ZONES', desc: 'Respects quiet zones and barriers', color: '#8844FF' },
              { value: '100%', metric: 'vs 0% baseline', domain: 'THERMAL AWARENESS', desc: 'Completes temperature-sensitive tasks', color: '#FF4D00' },
            ].map(stat => (
              <div key={stat.domain} style={{
                background: 'rgba(255,255,255,0.015)',
                border: '1px solid rgba(255,255,255,0.04)',
                borderRadius: 14,
                padding: '28px 18px',
                textAlign: 'center',
              }}>
                <div style={{ 
                  fontSize: 10, 
                  color: stat.color, 
                  fontWeight: 600,
                  letterSpacing: 1.5,
                  marginBottom: 14,
                }}>{stat.domain}</div>
                <div style={{ 
                  fontSize: 36, 
                  fontWeight: 700, 
                  color: 'white', 
                  fontFamily: 'system-ui',
                  marginBottom: 6,
                }}>{stat.value}</div>
                <div style={{ fontSize: 12, color: '#777', marginBottom: 12 }}>{stat.metric}</div>
                <div style={{ fontSize: 11, color: '#444', lineHeight: 1.4 }}>{stat.desc}</div>
              </div>
            ))}
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            gap: 20, 
            marginTop: 32,
            flexWrap: 'wrap',
          }}>
            <a href="/PhysForm_Technical_White_Paper.html" style={{ 
              color: '#666', 
              textDecoration: 'none',
              fontSize: 13,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 18px',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 6,
            }}>
              Read the White Paper <ExternalLink size={12} />
            </a>
            <div style={{ 
              fontSize: 12, 
              color: '#444',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}>
              <Shield size={14} color="#444" />
              All results statistically significant (p &lt; 0.001)
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" style={{ padding: '70px 28px', background: '#000' }}>
        <div style={{ maxWidth: 850, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 10 }}>
              <span style={{ color: '#00FFE0' }}>Labeled</span>, not simulated.
            </h2>
            <p style={{ color: '#555', fontSize: 14, maxWidth: 500, margin: '0 auto' }}>
              Ray-tracing every signal path doesn't scale. We label geometry with validated engineering values directly. 1000× faster.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 2,
            background: 'rgba(255,255,255,0.04)',
            borderRadius: 14,
            overflow: 'hidden',
          }}>
            {[
              { num: '01', title: 'Generate', desc: '20+ building archetypes', detail: 'Office, hospital, warehouse, lab...', icon: Building },
              { num: '02', title: 'Label', desc: '45+ materials library', detail: 'ASHRAE, ITU-R, ASTM standards', icon: Layers },
              { num: '03', title: 'Encode', desc: '3D UNet learns mapping', detail: 'Geometry → 11 physics channels', icon: Activity },
              { num: '04', title: 'Deploy', desc: 'Train your robots', detail: 'Isaac Sim, ROS2, Unity, Unreal', icon: Target },
            ].map((step) => (
              <div key={step.num} style={{
                background: '#08080c',
                padding: '32px 20px',
                textAlign: 'center',
              }}>
                <step.icon size={24} color="#00FFE0" style={{ marginBottom: 14 }} />
                <div style={{ color: 'white', fontWeight: 600, fontSize: 16, marginBottom: 6 }}>{step.title}</div>
                <div style={{ color: '#888', fontSize: 12, marginBottom: 4 }}>{step.desc}</div>
                <div style={{ color: '#444', fontSize: 11 }}>{step.detail}</div>
              </div>
            ))}
          </div>

          {/* Key specs */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 40,
            marginTop: 36,
            flexWrap: 'wrap',
          }}>
            {[
              { value: '0.125m', label: 'voxel resolution' },
              { value: '8.95B', label: 'voxels trained' },
              { value: '0.027', label: 'prediction RMSE' },
              { value: '11', label: 'physics channels' },
            ].map(stat => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#00FFE0', fontFamily: 'monospace' }}>{stat.value}</div>
                <div style={{ fontSize: 11, color: '#555', marginTop: 4 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY NOW */}
      <section style={{ padding: '70px 28px', background: '#030306' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 10 }}>
              Why now?
            </h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
          }}>
            {[
              { 
                title: 'Indoor is the frontier', 
                desc: 'Outdoor spatial AI is mostly solved. Buildings are governed by invisible physics that current models can't see.',
                icon: Building,
              },
              { 
                title: 'Standards exist', 
                desc: 'ASHRAE, ITU-R, ASTM already define the physics. We encode it into training data instead of learning from scratch.',
                icon: Shield,
              },
              { 
                title: 'Robots are shipping', 
                desc: 'Warehouse robots, delivery bots, autonomous systems — they all fail when they hit RF dead zones or thermal boundaries.',
                icon: Clock,
              },
            ].map(item => (
              <div key={item.title} style={{
                padding: '28px 22px',
                background: 'rgba(255,255,255,0.015)',
                border: '1px solid rgba(255,255,255,0.04)',
                borderRadius: 14,
              }}>
                <item.icon size={22} color="#00FFE0" style={{ marginBottom: 14 }} />
                <h3 style={{ color: 'white', fontSize: 15, fontWeight: 600, marginBottom: 10 }}>{item.title}</h3>
                <p style={{ color: '#666', fontSize: 13, lineHeight: 1.55 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEVELOPER TOOLS */}
      <section style={{ padding: '70px 28px', background: '#000' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 10 }}>
              Ship faster.
            </h2>
            <p style={{ color: '#555', fontSize: 14 }}>
              REST API. Isaac Sim plugin. Interactive building modeler.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
          }}>
            {[
              { 
                title: 'Encoder API', 
                subtitle: 'REST + Docker',
                desc: 'POST voxelized geometry, GET 11 physics channels. Deploy anywhere.',
                code: 'curl -X POST /predict -d @building.json',
                color: '#00FFE0',
              },
              { 
                title: 'Isaac Sim Plugin', 
                subtitle: 'Omniverse Extension',
                desc: 'Generate physics-labeled buildings directly in simulation. USD metadata.',
                code: 'omni.physform.generate(archetype="office")',
                color: '#76B900',
              },
              { 
                title: 'Wall Builder', 
                subtitle: 'Interactive Editor',
                desc: 'Draw rooms, walls, doors. Physics labels applied automatically.',
                code: '45+ materials • 11 physics channels',
                color: '#8844FF',
              },
            ].map(tool => (
              <div key={tool.title} style={{
                background: 'rgba(255,255,255,0.015)',
                border: '1px solid rgba(255,255,255,0.04)',
                borderRadius: 14,
                padding: 24,
              }}>
                <div style={{ color: tool.color, fontSize: 10, fontWeight: 600, letterSpacing: 1.5, marginBottom: 8 }}>
                  {tool.subtitle.toUpperCase()}
                </div>
                <h3 style={{ color: 'white', fontSize: 18, fontWeight: 600, marginBottom: 10 }}>{tool.title}</h3>
                <p style={{ color: '#777', fontSize: 13, lineHeight: 1.5, marginBottom: 14 }}>{tool.desc}</p>
                <div style={{ 
                  background: 'rgba(0,0,0,0.5)', 
                  borderRadius: 6, 
                  padding: '10px 14px',
                  fontFamily: 'monospace',
                  fontSize: 11,
                  color: '#555',
                }}>
                  {tool.code}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section style={{ 
        padding: '80px 28px', 
        background: 'linear-gradient(180deg, #030306 0%, #000 100%)',
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: 550, margin: '0 auto' }}>
          <h2 style={{
            fontSize: 34,
            fontWeight: 700,
            marginBottom: 16,
            letterSpacing: -0.5,
          }}>
            The physics layer<br />
            <span style={{
              background: 'linear-gradient(90deg, #00FFE0, #FF4D00)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>Isaac Sim is missing.</span>
          </h2>
          <p style={{ color: '#555', fontSize: 14, marginBottom: 28 }}>
            Early access for robotics teams building with NVIDIA.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <EmailCapture />
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ 
        padding: '28px', 
        borderTop: '1px solid rgba(255,255,255,0.04)',
        background: '#000',
      }}>
        <div style={{
          maxWidth: 950,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={14} color="#00FFE0" />
            <span style={{ fontWeight: 600, fontSize: 13 }}>PhysForm</span>
          </div>
          <div style={{ color: '#333', fontSize: 11 }}>
            © 2026 Building Physics Studio LLC · Massachusetts
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <a href="mailto:jake@physform.com" style={{ color: '#444', fontSize: 12, textDecoration: 'none' }}>jake@physform.com</a>
            <a href="/PhysForm_Technical_White_Paper.html" style={{ color: '#444', fontSize: 12, textDecoration: 'none' }}>White Paper</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
