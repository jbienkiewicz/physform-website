import React, { useRef, useEffect, useState, useCallback } from 'react';

/**
 * PhysicsReveal - The "Holy Shit" Demo
 * 
 * A single toggle reveals the invisible physics layer of a building.
 * Before: Clean minimal floor plan ("What your AI sees")
 * After: Physics fields appear - RF propagation, dead zones, dB values
 */

// Room definitions with physics properties
const ROOMS = [
  { id: 'office-a', x: 0, y: 0, w: 0.32, h: 0.45, name: 'Office A', signal: 0.95, temp: 72, acoustic: 0.15 },
  { id: 'office-b', x: 0.32, y: 0, w: 0.28, h: 0.45, name: 'Office B', signal: 0.65, temp: 71, acoustic: 0.12 },
  { id: 'core', x: 0.60, y: 0, w: 0.18, h: 0.55, name: 'Core', signal: 0.08, temp: 68, acoustic: 0.05, isCore: true },
  { id: 'server', x: 0.78, y: 0, w: 0.22, h: 0.40, name: 'Server', signal: 0.12, temp: 85, acoustic: 0.02 },
  { id: 'conference', x: 0, y: 0.45, w: 0.40, h: 0.35, name: 'Conference', signal: 0.55, temp: 70, acoustic: 0.45 },
  { id: 'lobby', x: 0.40, y: 0.45, w: 0.20, h: 0.55, name: 'Lobby', signal: 0.40, temp: 69, acoustic: 0.08 },
  { id: 'break', x: 0.78, y: 0.40, w: 0.22, h: 0.35, name: 'Break Room', signal: 0.18, temp: 73, acoustic: 0.35 },
  { id: 'hallway', x: 0, y: 0.80, w: 0.78, h: 0.20, name: 'Hallway', signal: 0.35, temp: 70, acoustic: 0.06 },
  { id: 'storage', x: 0.78, y: 0.75, w: 0.22, h: 0.25, name: 'Storage', signal: 0.05, temp: 65, acoustic: 0.02 },
];

// Wall definitions with physics (dB attenuation)
const WALLS = [
  // Vertical walls
  { x1: 0.32, y1: 0, x2: 0.32, y2: 0.45, db: 12, material: 'Drywall', thick: 2 },
  { x1: 0.60, y1: 0, x2: 0.60, y2: 0.55, db: 45, material: 'Concrete Core', thick: 5, isCore: true },
  { x1: 0.78, y1: 0, x2: 0.78, y2: 1.0, db: 38, material: 'CMU Block', thick: 4 },
  { x1: 0.40, y1: 0.45, x2: 0.40, y2: 1.0, db: 8, material: 'Glass', thick: 1 },
  
  // Horizontal walls  
  { x1: 0, y1: 0.45, x2: 0.60, y2: 0.45, db: 12, material: 'Drywall', thick: 2 },
  { x1: 0.60, y1: 0.55, x2: 0.78, y2: 0.55, db: 12, material: 'Drywall', thick: 2 },
  { x1: 0, y1: 0.80, x2: 0.40, y2: 0.80, db: 6, material: 'Partition', thick: 1 },
  { x1: 0.78, y1: 0.40, x2: 1.0, y2: 0.40, db: 12, material: 'Drywall', thick: 2 },
  { x1: 0.78, y1: 0.75, x2: 1.0, y2: 0.75, db: 12, material: 'Drywall', thick: 2 },
];

// Signal source (WiFi AP) location
const SIGNAL_SOURCE = { x: 0.15, y: 0.20 };

// Dead zones that pulse
const DEAD_ZONES = [
  { x: 0.65, y: 0.25, w: 0.10, h: 0.25, dbm: -92, label: 'Dead Zone' },
  { x: 0.82, y: 0.08, w: 0.15, h: 0.28, dbm: -88, label: 'Weak Signal' },
  { x: 0.82, y: 0.78, w: 0.15, h: 0.18, dbm: -95, label: 'No Coverage' },
];

// Color helpers
const signalToColor = (signal, alpha = 1) => {
  // Green (good) to Red (bad)
  const r = Math.floor(239 * (1 - signal) + 34 * signal);
  const g = Math.floor(68 * (1 - signal) + 197 * signal);
  const b = Math.floor(68 * (1 - signal) + 94 * signal);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const dbToColor = (db) => {
  if (db >= 40) return '#EF4444'; // Red - severe
  if (db >= 20) return '#F97316'; // Orange - significant
  if (db >= 10) return '#EAB308'; // Yellow - moderate
  return '#22C55E'; // Green - low
};

export default function PhysicsReveal() {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const [showPhysics, setShowPhysics] = useState(false);
  const [revealProgress, setRevealProgress] = useState(0);
  const [wavePhase, setWavePhase] = useState(0);
  // Removed unused hoveredWall state - can add interactivity later
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 500 });
  
  // Smooth reveal animation
  useEffect(() => {
    const targetProgress = showPhysics ? 1 : 0;
    const duration = 800; // ms
    const startTime = Date.now();
    const startProgressValue = revealProgress;
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const newProgress = startProgressValue + (targetProgress - startProgressValue) * eased;
      
      setRevealProgress(newProgress);
      
      if (t < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };
    
    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPhysics]);
  
  // Wave animation
  useEffect(() => {
    if (!showPhysics && revealProgress === 0) return;
    
    let frame;
    const animateWaves = () => {
      setWavePhase(p => (p + 0.03) % (Math.PI * 2));
      frame = requestAnimationFrame(animateWaves);
    };
    frame = requestAnimationFrame(animateWaves);
    return () => cancelAnimationFrame(frame);
  }, [showPhysics, revealProgress]);
  
  // Resize handler
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        const rect = canvasRef.current.parentElement.getBoundingClientRect();
        setCanvasSize({ 
          width: Math.min(rect.width, 900), 
          height: Math.min(rect.width * 0.6, 540) 
        });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Main render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = canvasSize.width * dpr;
    canvas.height = canvasSize.height * dpr;
    ctx.scale(dpr, dpr);
    
    const width = canvasSize.width;
    const height = canvasSize.height;
    const padding = 40;
    const buildingX = padding;
    const buildingY = padding;
    const buildingW = width - padding * 2;
    const buildingH = height - padding * 2;
    
    // Clear
    ctx.fillStyle = '#FAFAFA';
    ctx.fillRect(0, 0, width, height);
    
    // Draw signal heatmap (physics layer)
    if (revealProgress > 0) {
      const alpha = revealProgress * 0.2;
      
      ROOMS.forEach(room => {
        const rx = buildingX + buildingW * room.x;
        const ry = buildingY + buildingH * room.y;
        const rw = buildingW * room.w;
        const rh = buildingH * room.h;
        
        // Signal gradient fill
        const gradient = ctx.createRadialGradient(
          rx + rw * 0.5, ry + rh * 0.5, 0,
          rx + rw * 0.5, ry + rh * 0.5, Math.max(rw, rh)
        );
        gradient.addColorStop(0, signalToColor(room.signal, alpha * 1.5));
        gradient.addColorStop(1, signalToColor(room.signal, alpha * 0.5));
        
        ctx.fillStyle = gradient;
        ctx.fillRect(rx + 1, ry + 1, rw - 2, rh - 2);
      });
    }
    
    // Draw RF wave rings from source
    if (revealProgress > 0.3) {
      const waveAlpha = (revealProgress - 0.3) / 0.7;
      const sourceX = buildingX + buildingW * SIGNAL_SOURCE.x;
      const sourceY = buildingY + buildingH * SIGNAL_SOURCE.y;
      
      // Pulsing waves
      for (let i = 0; i < 6; i++) {
        const baseRadius = 30 + i * 50;
        const phaseOffset = (wavePhase + i * 0.5) % (Math.PI * 2);
        const pulse = Math.sin(phaseOffset) * 0.3 + 0.7;
        const radius = baseRadius * pulse;
        const opacity = waveAlpha * (1 - i / 6) * 0.4 * pulse;
        
        ctx.beginPath();
        ctx.arc(sourceX, sourceY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(59, 130, 246, ${opacity})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      
      // AP icon
      ctx.beginPath();
      ctx.arc(sourceX, sourceY, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#3B82F6';
      ctx.fill();
      ctx.strokeStyle = '#FFF';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // WiFi symbol
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 8px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('📶', sourceX, sourceY);
    }
    
    // Draw dead zones with pulse
    if (revealProgress > 0.5) {
      const deadZoneAlpha = (revealProgress - 0.5) / 0.5;
      const pulse = Math.sin(wavePhase * 2) * 0.15 + 0.85;
      
      DEAD_ZONES.forEach(zone => {
        const zx = buildingX + buildingW * zone.x;
        const zy = buildingY + buildingH * zone.y;
        const zw = buildingW * zone.w;
        const zh = buildingH * zone.h;
        
        // Pulsing red overlay
        ctx.fillStyle = `rgba(239, 68, 68, ${deadZoneAlpha * 0.25 * pulse})`;
        ctx.fillRect(zx, zy, zw, zh);
        
        // Danger stripes
        ctx.save();
        ctx.beginPath();
        ctx.rect(zx, zy, zw, zh);
        ctx.clip();
        
        ctx.strokeStyle = `rgba(239, 68, 68, ${deadZoneAlpha * 0.15})`;
        ctx.lineWidth = 1;
        for (let i = -zh; i < zw + zh; i += 8) {
          ctx.beginPath();
          ctx.moveTo(zx + i, zy);
          ctx.lineTo(zx + i + zh, zy + zh);
          ctx.stroke();
        }
        ctx.restore();
        
        // dBm label
        if (deadZoneAlpha > 0.5) {
          const labelAlpha = (deadZoneAlpha - 0.5) * 2;
          ctx.fillStyle = `rgba(239, 68, 68, ${labelAlpha})`;
          ctx.font = 'bold 11px system-ui';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${zone.dbm} dBm`, zx + zw / 2, zy + zh / 2 - 6);
          
          ctx.font = '9px system-ui';
          ctx.fillStyle = `rgba(127, 29, 29, ${labelAlpha * 0.8})`;
          ctx.fillText('CONNECTION LOST', zx + zw / 2, zy + zh / 2 + 8);
        }
      });
    }
    
    // Room outlines
    ctx.strokeStyle = revealProgress > 0 ? `rgba(200, 200, 200, ${1 - revealProgress * 0.3})` : '#E5E5E5';
    ctx.lineWidth = 1;
    
    ROOMS.forEach(room => {
      const rx = buildingX + buildingW * room.x;
      const ry = buildingY + buildingH * room.y;
      const rw = buildingW * room.w;
      const rh = buildingH * room.h;
      
      ctx.strokeRect(rx, ry, rw, rh);
      
      // Room labels
      ctx.fillStyle = revealProgress > 0.5 ? '#666' : '#999';
      ctx.font = '500 10px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(room.name, rx + rw / 2, ry + rh / 2);
      
      // Signal strength indicator (when physics shown)
      if (revealProgress > 0.7 && !room.isCore) {
        const signalAlpha = (revealProgress - 0.7) / 0.3;
        const signalText = room.signal > 0.5 ? 
          `${Math.round(-30 - (1 - room.signal) * 50)} dBm` :
          room.signal > 0.2 ? 'Weak' : 'No Signal';
        
        ctx.font = '500 8px system-ui';
        ctx.fillStyle = signalToColor(room.signal, signalAlpha);
        ctx.fillText(signalText, rx + rw / 2, ry + rh / 2 + 14);
      }
    });
    
    // Walls with physics labels
    WALLS.forEach((wall) => {
      const x1 = buildingX + buildingW * wall.x1;
      const y1 = buildingY + buildingH * wall.y1;
      const x2 = buildingX + buildingW * wall.x2;
      const y2 = buildingY + buildingH * wall.y2;
      
      // Wall line
      const wallColor = revealProgress > 0 ? 
        `rgba(80, 80, 80, ${0.3 + revealProgress * 0.7})` : 
        '#CCC';
      ctx.strokeStyle = wall.isCore ? '#333' : wallColor;
      ctx.lineWidth = wall.thick + (revealProgress * 1);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      
      // dB labels on walls
      if (revealProgress > 0.4) {
        const labelAlpha = Math.min(1, (revealProgress - 0.4) / 0.3);
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const isVertical = Math.abs(x1 - x2) < 1;
        
        ctx.save();
        if (isVertical) {
          ctx.translate(midX + 18, midY);
          ctx.rotate(-Math.PI / 2);
        } else {
          ctx.translate(midX, midY - 14);
        }
        
        // Label background
        const labelWidth = wall.db >= 10 ? 52 : 42;
        ctx.fillStyle = `rgba(255, 255, 255, ${labelAlpha * 0.95})`;
        ctx.shadowColor = 'rgba(0,0,0,0.1)';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.roundRect(-labelWidth/2, -10, labelWidth, 20, 4);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Label border
        ctx.strokeStyle = `rgba(200, 200, 200, ${labelAlpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // dB value
        ctx.fillStyle = dbToColor(wall.db);
        ctx.globalAlpha = labelAlpha;
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${wall.db} dB`, 0, 0);
        ctx.globalAlpha = 1;
        
        ctx.restore();
      }
    });
    
    // Building border
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(buildingX, buildingY, buildingW, buildingH);
    
    // Legend (when physics shown)
    if (revealProgress > 0.8) {
      const legendAlpha = (revealProgress - 0.8) / 0.2;
      const legendY = height - 20;
      
      ctx.globalAlpha = legendAlpha;
      
      // Signal gradient
      ctx.fillStyle = '#666';
      ctx.font = '500 10px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText('Signal:', padding, legendY);
      
      const gradW = 80;
      const grad = ctx.createLinearGradient(padding + 45, 0, padding + 45 + gradW, 0);
      grad.addColorStop(0, '#22C55E');
      grad.addColorStop(0.5, '#EAB308');
      grad.addColorStop(1, '#EF4444');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(padding + 45, legendY - 6, gradW, 12, 3);
      ctx.fill();
      
      ctx.fillStyle = '#999';
      ctx.font = '9px system-ui';
      ctx.fillText('-30 dBm', padding + 45, legendY + 16);
      ctx.textAlign = 'right';
      ctx.fillText('-90 dBm', padding + 45 + gradW, legendY + 16);
      
      // Attenuation key
      ctx.textAlign = 'left';
      ctx.fillStyle = '#666';
      ctx.font = '500 10px system-ui';
      ctx.fillText('Wall Attenuation:', padding + 160, legendY);
      
      const attenuations = [
        { db: 45, label: 'High' },
        { db: 12, label: 'Med' },
        { db: 6, label: 'Low' },
      ];
      
      let attX = padding + 270;
      attenuations.forEach(att => {
        ctx.fillStyle = dbToColor(att.db);
        ctx.beginPath();
        ctx.arc(attX, legendY, 5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#666';
        ctx.font = '9px system-ui';
        ctx.fillText(`${att.db}dB`, attX + 10, legendY + 3);
        attX += 50;
      });
      
      ctx.globalAlpha = 1;
    }
    
    // Corner label
    ctx.fillStyle = '#999';
    ctx.font = '500 11px system-ui';
    ctx.textAlign = 'right';
    ctx.fillText(
      revealProgress > 0.5 ? 'What PhysForm reveals' : 'What your AI sees',
      width - padding,
      padding - 15
    );
    
  }, [canvasSize, revealProgress, wavePhase]);
  
  const handleToggle = useCallback(() => {
    setShowPhysics(p => !p);
  }, []);
  
  return (
    <section className="physics-reveal-section">
      <style>{`
        .physics-reveal-section {
          padding: 100px 24px 120px;
          background: linear-gradient(180deg, #FFF 0%, #F8FAFC 100%);
        }
        
        .physics-reveal-container {
          max-width: 1100px;
          margin: 0 auto;
        }
        
        .physics-reveal-header {
          text-align: center;
          margin-bottom: 48px;
        }
        
        .physics-reveal-header h2 {
          font-size: clamp(36px, 5vw, 56px);
          font-weight: 700;
          letter-spacing: -2px;
          line-height: 1.1;
          color: #111;
          margin-bottom: 16px;
        }
        
        .physics-reveal-header p {
          font-size: 18px;
          color: #666;
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.6;
        }
        
        .physics-reveal-demo {
          background: #FFF;
          border-radius: 16px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
          overflow: hidden;
          border: 1px solid #E5E7EB;
        }
        
        .physics-reveal-canvas-wrapper {
          position: relative;
          width: 100%;
          display: flex;
          justify-content: center;
          padding: 24px;
          background: #FAFAFA;
        }
        
        .physics-reveal-canvas {
          display: block;
          border-radius: 8px;
        }
        
        .physics-reveal-controls {
          padding: 20px 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          border-top: 1px solid #F0F0F0;
          background: #FFF;
        }
        
        .physics-reveal-toggle {
          position: relative;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 24px;
          background: ${showPhysics ? 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' : '#111'};
          color: #FFF;
          border: none;
          border-radius: 100px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: ${showPhysics ? '0 4px 16px rgba(59, 130, 246, 0.4)' : '0 4px 16px rgba(0,0,0,0.2)'};
        }
        
        .physics-reveal-toggle:hover {
          transform: translateY(-2px);
          box-shadow: ${showPhysics ? '0 6px 20px rgba(59, 130, 246, 0.5)' : '0 6px 20px rgba(0,0,0,0.25)'};
        }
        
        .physics-reveal-toggle-icon {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: ${showPhysics ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.15)'};
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
        }
        
        .physics-reveal-stats {
          padding: 24px;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          border-top: 1px solid #F0F0F0;
          background: linear-gradient(180deg, #FAFAFA 0%, #FFF 100%);
        }
        
        .physics-stat {
          text-align: center;
          padding: 16px;
          background: #FFF;
          border-radius: 12px;
          border: 1px solid #E5E7EB;
          opacity: ${showPhysics ? 1 : 0.5};
          transform: ${showPhysics ? 'translateY(0)' : 'translateY(4px)'};
          transition: all 0.4s ease;
        }
        
        .physics-stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #111;
          letter-spacing: -1px;
        }
        
        .physics-stat-value.danger {
          color: #EF4444;
        }
        
        .physics-stat-value.good {
          color: #22C55E;
        }
        
        .physics-stat-label {
          font-size: 12px;
          color: #666;
          margin-top: 4px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .physics-reveal-footer {
          text-align: center;
          padding: 32px 24px;
          background: #FFF;
        }
        
        .physics-reveal-footer p {
          font-size: 15px;
          color: #666;
          font-weight: 500;
        }
        
        .physics-reveal-footer strong {
          color: #111;
        }
        
        @media (max-width: 768px) {
          .physics-reveal-section {
            padding: 60px 16px 80px;
          }
          
          .physics-reveal-header h2 {
            font-size: 32px;
            letter-spacing: -1px;
          }
          
          .physics-reveal-header p {
            font-size: 16px;
          }
          
          .physics-reveal-stats {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .physics-stat-value {
            font-size: 20px;
          }
        }
      `}</style>
      
      <div className="physics-reveal-container">
        <div className="physics-reveal-header">
          <h2>Indoor AI is flying blind.</h2>
          <p>
            Buildings have invisible physics that govern signals, heat, and sound.
            One toggle reveals what your AI is missing.
          </p>
        </div>
        
        <div className="physics-reveal-demo">
          <div className="physics-reveal-canvas-wrapper">
            <canvas
              ref={canvasRef}
              className="physics-reveal-canvas"
              style={{ 
                width: canvasSize.width, 
                height: canvasSize.height,
              }}
            />
          </div>
          
          <div className="physics-reveal-controls">
            <button className="physics-reveal-toggle" onClick={handleToggle}>
              <span className="physics-reveal-toggle-icon">
                {showPhysics ? '👁️' : '◯'}
              </span>
              {showPhysics ? 'Hide Physics Layer' : 'Reveal Physics Layer'}
            </button>
          </div>
          
          <div className="physics-reveal-stats">
            <div className="physics-stat">
              <div className="physics-stat-value danger">-92 dBm</div>
              <div className="physics-stat-label">Dead zone behind core</div>
            </div>
            <div className="physics-stat">
              <div className="physics-stat-value">45 dB</div>
              <div className="physics-stat-label">Concrete core loss</div>
            </div>
            <div className="physics-stat">
              <div className="physics-stat-value good">-35 dBm</div>
              <div className="physics-stat-label">Office A signal</div>
            </div>
            <div className="physics-stat">
              <div className="physics-stat-value">11</div>
              <div className="physics-stat-label">Physics channels</div>
            </div>
          </div>
          
          <div className="physics-reveal-footer">
            <p>
              <strong>11 physics channels.</strong> 45+ materials. Engineering standards, not guesswork.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
