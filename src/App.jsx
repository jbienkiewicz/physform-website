import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, RotateCcw, Check, ChevronRight, ChevronDown, Mail, ArrowRight, Zap, ExternalLink, Radio, Thermometer, Volume2, Layers, Activity, Building, Target, Users, Calendar } from 'lucide-react';

// ============================================================================
// DESIGN TOKENS
// ============================================================================
const colors = {
  bg: {
    primary: '#060918',
    secondary: '#0a0f1f',
    tertiary: '#0f1629',
    card: 'rgba(255,255,255,0.02)',
  },
  accent: {
    cyan: '#00d4ff',
    orange: '#ff6b35',
    purple: '#a855f7',
    green: '#22c55e',
  },
  text: {
    primary: '#f8fafc',
    secondary: '#94a3b8',
    muted: '#475569',
    dim: '#334155',
  },
  border: {
    subtle: 'rgba(255,255,255,0.06)',
    medium: 'rgba(255,255,255,0.1)',
  }
};

// ============================================================================
// SCROLL PROGRESS HOOK
// ============================================================================
function useScrollProgress(ref) {
  const [progress, setProgress] = useState(0);
  
  useEffect(() => {
    const handleScroll = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const elementTop = rect.top;
      const elementHeight = rect.height;
      
      // Progress from 0 (element just entering) to 1 (element just leaving)
      const start = windowHeight;
      const end = -elementHeight;
      const current = elementTop;
      const rawProgress = 1 - (current - end) / (start - end);
      setProgress(Math.max(0, Math.min(1, rawProgress)));
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [ref]);
  
  return progress;
}

// ============================================================================
// INTERSECTION OBSERVER HOOK
// ============================================================================
function useInView(options = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        if (options.once !== false) observer.disconnect();
      }
    }, { threshold: options.threshold || 0.2 });
    
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [options.threshold, options.once]);
  
  return [ref, inView];
}

// ============================================================================
// ANIMATED COUNTER
// ============================================================================
function AnimatedCounter({ value, suffix = '', prefix = '', duration = 2000, delay = 0 }) {
  const [count, setCount] = useState(0);
  const [ref, inView] = useInView();
  
  useEffect(() => {
    if (!inView) return;
    
    const timer = setTimeout(() => {
      const numValue = parseFloat(value);
      const startTime = Date.now();
      
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCount(Math.floor(numValue * eased * 10) / 10);
        
        if (progress < 1) requestAnimationFrame(animate);
      };
      
      requestAnimationFrame(animate);
    }, delay);
    
    return () => clearTimeout(timer);
  }, [inView, value, duration, delay]);
  
  return <span ref={ref}>{prefix}{Math.floor(count)}{suffix}</span>;
}

// ============================================================================
// BUILDING FLOOR PLAN WITH PHYSICS LAYERS
// ============================================================================
function BuildingVisualization({ activeLayer = 'geometry', progress = 0 }) {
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
      timeRef.current += 0.015;
      const t = timeRef.current;
      
      // Clear
      ctx.fillStyle = colors.bg.primary;
      ctx.fillRect(0, 0, width, height);
      
      // Building dimensions
      const padding = 60;
      const buildingX = padding;
      const buildingY = padding;
      const buildingW = width - padding * 2;
      const buildingH = height - padding * 2;
      
      // Room definitions
      const rooms = [
        { x: 0, y: 0, w: 0.35, h: 0.45, name: 'OFFICE A' },
        { x: 0.35, y: 0, w: 0.35, h: 0.45, name: 'OFFICE B' },
        { x: 0.7, y: 0, w: 0.3, h: 0.55, name: 'SERVER' },
        { x: 0, y: 0.45, w: 0.4, h: 0.55, name: 'CONFERENCE' },
        { x: 0.4, y: 0.45, w: 0.3, h: 0.55, name: 'LOBBY' },
        { x: 0.7, y: 0.55, w: 0.3, h: 0.45, name: 'BREAK' },
      ];
      
      // Wall segments with materials
      const walls = [
        { x1: 0.35, y1: 0, x2: 0.35, y2: 0.45, material: 'concrete', rf: 11.9, thermal: 0.12 },
        { x1: 0.7, y1: 0, x2: 0.7, y2: 1, material: 'steel', rf: 45.0, thermal: 0.03 },
        { x1: 0, y1: 0.45, x2: 0.7, y2: 0.45, material: 'drywall', rf: 2.8, thermal: 0.45 },
        { x1: 0.4, y1: 0.45, x2: 0.4, y2: 1, material: 'glass', rf: 6.5, thermal: 0.85 },
        { x1: 0.7, y1: 0.55, x2: 1, y2: 0.55, material: 'drywall', rf: 2.8, thermal: 0.45 },
      ];
      
      // Signal source location
      const signalX = buildingX + buildingW * 0.15;
      const signalY = buildingY + buildingH * 0.2;
      
      // Calculate signal strength for each room
      const getRoomSignal = (room) => {
        const roomCenterX = buildingX + buildingW * (room.x + room.w / 2);
        const roomCenterY = buildingY + buildingH * (room.y + room.h / 2);
        const dist = Math.sqrt(Math.pow(roomCenterX - signalX, 2) + Math.pow(roomCenterY - signalY, 2));
        
        // Count wall intersections (simplified)
        let wallLoss = 0;
        walls.forEach(wall => {
          const wx = buildingX + buildingW * wall.x1;
          const wy = buildingY + buildingH * wall.y1;
          if (Math.abs(roomCenterX - signalX) > Math.abs(wx - signalX) && 
              Math.sign(roomCenterX - signalX) !== Math.sign(wx - signalX - (roomCenterX - signalX))) {
            wallLoss += wall.rf / 50;
          }
        });
        
        return Math.max(0, 1 - dist / 400 - wallLoss);
      };
      
      // Draw grid (subtle)
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      
      // Draw physics layers based on active layer
      if (activeLayer === 'rf' || activeLayer === 'all') {
        // RF signal propagation rings
        const numRings = 12;
        for (let i = 0; i < numRings; i++) {
          const phase = (t * 1.2 + i * 0.35) % 4;
          const radius = phase * 120;
          const alpha = Math.max(0, 0.25 - phase * 0.06);
          
          const gradient = ctx.createRadialGradient(signalX, signalY, 0, signalX, signalY, radius);
          gradient.addColorStop(0, `rgba(0, 212, 255, 0)`);
          gradient.addColorStop(0.5, `rgba(0, 212, 255, ${alpha})`);
          gradient.addColorStop(1, `rgba(0, 212, 255, 0)`);
          
          ctx.beginPath();
          ctx.arc(signalX, signalY, radius, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();
        }
        
        // Room RF heat map
        rooms.forEach(room => {
          const signal = getRoomSignal(room);
          const rx = buildingX + buildingW * room.x;
          const ry = buildingY + buildingH * room.y;
          const rw = buildingW * room.w;
          const rh = buildingH * room.h;
          
          // Color from green (good) to red (bad)
          const r = Math.floor(255 * (1 - signal));
          const g = Math.floor(200 * signal);
          const b = Math.floor(50 * signal);
          
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.15)`;
          ctx.fillRect(rx + 2, ry + 2, rw - 4, rh - 4);
        });
      }
      
      if (activeLayer === 'thermal' || activeLayer === 'all') {
        // Thermal gradients from exterior walls
        const exteriorWalls = [
          { x: buildingX, y: buildingY, w: 4, h: buildingH, dir: 'right' },
          { x: buildingX + buildingW - 4, y: buildingY, w: 4, h: buildingH, dir: 'left' },
          { x: buildingX, y: buildingY, w: buildingW, h: 4, dir: 'down' },
          { x: buildingX, y: buildingY + buildingH - 4, w: buildingW, h: 4, dir: 'up' },
        ];
        
        exteriorWalls.forEach(wall => {
          const gradient = ctx.createLinearGradient(
            wall.x + (wall.dir === 'left' ? wall.w : 0),
            wall.y + (wall.dir === 'up' ? wall.h : 0),
            wall.x + (wall.dir === 'right' ? 80 : wall.dir === 'left' ? -60 : wall.w / 2),
            wall.y + (wall.dir === 'down' ? 80 : wall.dir === 'up' ? -60 : wall.h / 2)
          );
          gradient.addColorStop(0, `rgba(255, 107, 53, ${0.2 + Math.sin(t) * 0.05})`);
          gradient.addColorStop(1, 'rgba(255, 107, 53, 0)');
          
          ctx.fillStyle = gradient;
          ctx.fillRect(
            wall.x + (wall.dir === 'right' ? 0 : wall.dir === 'left' ? -60 : 0),
            wall.y + (wall.dir === 'down' ? 0 : wall.dir === 'up' ? -60 : 0),
            wall.dir === 'right' || wall.dir === 'left' ? 80 : wall.w,
            wall.dir === 'down' || wall.dir === 'up' ? 80 : wall.h
          );
        });
      }
      
      if (activeLayer === 'acoustic' || activeLayer === 'all') {
        // Acoustic reflection zones
        rooms.forEach((room, i) => {
          if (room.name === 'CONFERENCE' || room.name === 'SERVER') {
            const rx = buildingX + buildingW * room.x;
            const ry = buildingY + buildingH * room.y;
            const rw = buildingW * room.w;
            const rh = buildingH * room.h;
            
            // Pulsing acoustic zone indicator
            const pulse = 0.5 + Math.sin(t * 2 + i) * 0.2;
            ctx.strokeStyle = `rgba(168, 85, 247, ${pulse * 0.4})`;
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 4]);
            ctx.strokeRect(rx + 6, ry + 6, rw - 12, rh - 12);
            ctx.setLineDash([]);
            
            // Zone label
            ctx.fillStyle = `rgba(168, 85, 247, 0.6)`;
            ctx.font = 'bold 9px Inter, system-ui';
            ctx.textAlign = 'center';
            ctx.fillText('🔇 QUIET ZONE', rx + rw / 2, ry + rh / 2);
          }
        });
      }
      
      // Draw room outlines (always visible as base layer)
      rooms.forEach(room => {
        const rx = buildingX + buildingW * room.x;
        const ry = buildingY + buildingH * room.y;
        const rw = buildingW * room.w;
        const rh = buildingH * room.h;
        
        ctx.strokeStyle = activeLayer === 'geometry' ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1;
        ctx.strokeRect(rx, ry, rw, rh);
        
        // Room label
        if (activeLayer === 'geometry') {
          ctx.fillStyle = 'rgba(255,255,255,0.3)';
          ctx.font = '10px Inter, system-ui';
          ctx.textAlign = 'center';
          ctx.fillText(room.name, rx + rw / 2, ry + rh / 2 + 4);
        }
      });
      
      // Draw walls with material indicators
      walls.forEach(wall => {
        const x1 = buildingX + buildingW * wall.x1;
        const y1 = buildingY + buildingH * wall.y1;
        const x2 = buildingX + buildingW * wall.x2;
        const y2 = buildingY + buildingH * wall.y2;
        
        // Wall thickness based on material
        const thickness = wall.material === 'steel' ? 8 : wall.material === 'concrete' ? 6 : 4;
        
        ctx.strokeStyle = activeLayer === 'geometry' ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.25)';
        ctx.lineWidth = thickness;
        ctx.lineCap = 'square';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        
        // Material label (only on RF layer)
        if (activeLayer === 'rf' || activeLayer === 'all') {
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
          
          ctx.fillStyle = 'rgba(0,0,0,0.85)';
          ctx.fillRect(-28, -9, 56, 18);
          ctx.fillStyle = colors.accent.orange;
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${wall.rf} dB`, 0, 4);
          ctx.restore();
        }
      });
      
      // Building outline
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      ctx.strokeRect(buildingX, buildingY, buildingW, buildingH);
      
      // Signal source (if RF layer active)
      if (activeLayer === 'rf' || activeLayer === 'all') {
        ctx.beginPath();
        ctx.arc(signalX, signalY, 12, 0, Math.PI * 2);
        ctx.fillStyle = colors.accent.cyan;
        ctx.fill();
        ctx.fillStyle = colors.bg.primary;
        ctx.font = '14px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('📡', signalX, signalY + 5);
      }
      
      // Legend
      const legendY = height - 35;
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = '10px Inter, system-ui';
      ctx.textAlign = 'left';
      
      if (activeLayer === 'geometry') {
        ctx.fillText('ARCHITECTURAL FLOOR PLAN', padding, legendY);
      } else if (activeLayer === 'rf') {
        ctx.fillStyle = colors.accent.cyan;
        ctx.fillText('● RF PROPAGATION', padding, legendY);
        ctx.fillStyle = '#22c55e';
        ctx.fillText('● STRONG', padding + 130, legendY);
        ctx.fillStyle = '#ef4444';
        ctx.fillText('● DEAD ZONE', padding + 200, legendY);
      } else if (activeLayer === 'thermal') {
        ctx.fillStyle = colors.accent.orange;
        ctx.fillText('● THERMAL GRADIENT', padding, legendY);
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillText('Heat transfer from exterior', padding + 140, legendY);
      } else if (activeLayer === 'acoustic') {
        ctx.fillStyle = colors.accent.purple;
        ctx.fillText('● ACOUSTIC ZONES', padding, legendY);
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillText('Sound-sensitive areas', padding + 130, legendY);
      }
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [activeLayer, progress]);
  
  return (
    <canvas 
      ref={canvasRef} 
      width={700} 
      height={450}
      style={{ 
        width: '100%', 
        maxWidth: 700,
        display: 'block',
        borderRadius: 16,
        border: `1px solid ${colors.border.subtle}`,
      }} 
    />
  );
}

// ============================================================================
// LAYER REVEAL SECTION (SCROLL-DRIVEN)
// ============================================================================
function LayerRevealSection() {
  const sectionRef = useRef(null);
  const progress = useScrollProgress(sectionRef);
  
  // Determine active layer based on scroll progress
  const getActiveLayer = () => {
    if (progress < 0.2) return 'geometry';
    if (progress < 0.4) return 'rf';
    if (progress < 0.6) return 'thermal';
    if (progress < 0.8) return 'acoustic';
    return 'all';
  };
  
  const activeLayer = getActiveLayer();
  
  const layers = [
    { id: 'geometry', label: 'Geometry', color: colors.text.secondary },
    { id: 'rf', label: 'RF Propagation', color: colors.accent.cyan },
    { id: 'thermal', label: 'Thermal', color: colors.accent.orange },
    { id: 'acoustic', label: 'Acoustic', color: colors.accent.purple },
  ];
  
  return (
    <section 
      ref={sectionRef}
      style={{ 
        minHeight: '300vh',
        position: 'relative',
      }}
    >
      <div style={{
        position: 'sticky',
        top: 0,
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 32px',
        background: colors.bg.primary,
      }}>
        <div style={{ 
          maxWidth: 1100, 
          width: '100%',
          display: 'grid',
          gridTemplateColumns: '1fr 1.3fr',
          gap: 60,
          alignItems: 'center',
        }}>
          {/* Left: Text */}
          <div>
            <p style={{ 
              color: colors.accent.cyan, 
              fontSize: 12, 
              fontWeight: 600, 
              letterSpacing: 2,
              marginBottom: 16,
              textTransform: 'uppercase',
            }}>
              THE HIDDEN LAYERS
            </p>
            
            <h2 style={{ 
              fontSize: 'clamp(32px, 4vw, 48px)', 
              fontWeight: 700, 
              lineHeight: 1.15,
              marginBottom: 20,
              color: colors.text.primary,
            }}>
              {activeLayer === 'geometry' && "This is what your robot sees."}
              {activeLayer === 'rf' && "RF signals die in corridors."}
              {activeLayer === 'thermal' && "Heat bleeds through walls."}
              {activeLayer === 'acoustic' && "Sound bounces everywhere."}
              {activeLayer === 'all' && "We encode all of it."}
            </h2>
            
            <p style={{ 
              fontSize: 17, 
              color: colors.text.secondary, 
              lineHeight: 1.7,
              marginBottom: 32,
            }}>
              {activeLayer === 'geometry' && "Walls, doors, rooms. The basics. But geometry alone doesn't tell you what those materials do to signals, heat, or sound."}
              {activeLayer === 'rf' && "WiFi doesn't pass through steel. Concrete attenuates by 12 dB. Your robot loses connection and freezes."}
              {activeLayer === 'thermal' && "Exterior walls conduct heat differently than interior partitions. R-values, U-factors—we encode them all."}
              {activeLayer === 'acoustic' && "Server rooms need isolation. Conference rooms need privacy. STC ratings determine what sound gets through."}
              {activeLayer === 'all' && "11 physics channels derived from ASHRAE, ITU-R, and ASTM standards. Pre-train once, deploy anywhere."}
            </p>
            
            {/* Layer indicators */}
            <div style={{ display: 'flex', gap: 12 }}>
              {layers.map((layer, i) => (
                <div 
                  key={layer.id}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 20,
                    fontSize: 12,
                    fontWeight: 500,
                    background: activeLayer === layer.id || activeLayer === 'all' 
                      ? `${layer.color}15` 
                      : 'transparent',
                    color: activeLayer === layer.id || activeLayer === 'all'
                      ? layer.color
                      : colors.text.muted,
                    border: `1px solid ${activeLayer === layer.id || activeLayer === 'all' ? layer.color + '30' : colors.border.subtle}`,
                    transition: 'all 0.3s ease',
                  }}
                >
                  {layer.label}
                </div>
              ))}
            </div>
          </div>
          
          {/* Right: Visualization */}
          <div>
            <BuildingVisualization activeLayer={activeLayer} progress={progress} />
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// COMPARISON DEMO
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

    ctx.fillStyle = colors.bg.secondary;
    ctx.fillRect(0, 0, width, height);

    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.02)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 25) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 25) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const halfWidth = width / 2 - 2;
    
    // Divider
    ctx.fillStyle = colors.bg.primary;
    ctx.fillRect(halfWidth, 0, 4, height);

    // Draw obstacles for both sides
    const drawEnvironment = (offsetX) => {
      // Dead zones (RF blocking walls)
      const obstacles = [
        { x: 100 + offsetX, y: 25, w: 8, h: 75 },
        { x: 175 + offsetX, y: 45, w: 8, h: 85 },
      ];
      
      obstacles.forEach(obs => {
        // Dead zone glow
        const gradient = ctx.createRadialGradient(
          obs.x + obs.w/2, obs.y + obs.h/2, 0,
          obs.x + obs.w/2, obs.y + obs.h/2, 40
        );
        gradient.addColorStop(0, 'rgba(239, 68, 68, 0.15)');
        gradient.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(obs.x - 30, obs.y - 20, obs.w + 60, obs.h + 40);
        
        // Wall
        ctx.fillStyle = '#2a2a3a';
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
      });
      
      return obstacles;
    };

    drawEnvironment(0);
    drawEnvironment(halfWidth + 4);

    // Target
    const targetX = 230;
    const targetY = 85;
    
    [0, halfWidth + 4].forEach(offsetX => {
      ctx.beginPath();
      ctx.arc(targetX + offsetX, targetY, 12, 0, Math.PI * 2);
      ctx.fillStyle = colors.accent.green;
      ctx.fill();
      ctx.fillStyle = colors.bg.primary;
      ctx.font = 'bold 14px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('★', targetX + offsetX, targetY + 5);
    });

    // Robots
    const geoStartX = 30;
    const geoStartY = 85;
    const physStartX = 30 + halfWidth + 4;
    const physStartY = 135;

    // Geometry robot (fails)
    const geoProgress = Math.min(time / 2, 1);
    const geoX = geoStartX + geoProgress * 75;
    const geoY = geoStartY;
    const geoFailed = time > 1.5;

    // Path
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(geoStartX, geoStartY);
    ctx.lineTo(geoX, geoY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Robot
    ctx.beginPath();
    ctx.arc(geoX, geoY, 10, 0, Math.PI * 2);
    ctx.fillStyle = geoFailed ? '#ef4444' : '#f87171';
    ctx.fill();
    ctx.strokeStyle = geoFailed ? '#dc2626' : '#ef4444';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (geoFailed) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('✕', geoX, geoY + 6);
      
      // Status
      ctx.fillStyle = 'rgba(0,0,0,0.9)';
      ctx.fillRect(geoX - 45, geoY - 38, 90, 24);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1;
      ctx.strokeRect(geoX - 45, geoY - 38, 90, 24);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('SIGNAL LOST', geoX, geoY - 22);
    }

    // Physics robot (succeeds)
    const physProgress = Math.min(time / 4, 1);
    const eased = 1 - Math.pow(1 - physProgress, 3);
    const physX = physStartX + (targetX + halfWidth + 4 - physStartX) * eased;
    const avoidanceY = Math.sin(physProgress * Math.PI) * 28;
    const physY = physStartY + avoidanceY - physProgress * 50;

    // Path
    ctx.strokeStyle = `${colors.accent.cyan}50`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(physStartX, physStartY);
    for (let t = 0; t <= physProgress; t += 0.02) {
      const e = 1 - Math.pow(1 - t, 3);
      const px = physStartX + (targetX + halfWidth + 4 - physStartX) * e;
      const ay = Math.sin(t * Math.PI) * 28;
      const py = physStartY + ay - t * 50;
      ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Robot
    ctx.beginPath();
    ctx.arc(physX, physY, 10, 0, Math.PI * 2);
    ctx.fillStyle = colors.accent.cyan;
    ctx.fill();

    // Signal indicator
    if (physProgress > 0.1 && physProgress < 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.9)';
      ctx.fillRect(physX + 14, physY - 11, 55, 18);
      ctx.fillStyle = colors.accent.cyan;
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('📶 ' + Math.round((0.7 + Math.random() * 0.2) * 100) + '%', physX + 19, physY + 2);
    }

    if (physProgress >= 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.9)';
      ctx.fillRect(physX - 42, physY + 16, 84, 22);
      ctx.strokeStyle = colors.accent.green;
      ctx.lineWidth = 1;
      ctx.strokeRect(physX - 42, physY + 16, 84, 22);
      ctx.fillStyle = colors.accent.green;
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('✓ COMPLETE', physX, physY + 31);
    }

    // Labels
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 12px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('GEOMETRY ONLY', 15, 20);
    
    ctx.fillStyle = colors.accent.cyan;
    ctx.fillText('PHYSICS-TRAINED', halfWidth + 19, 20);

  }, [time]);

  useEffect(() => {
    if (!isPlaying) return;
    const animate = () => {
      setTime(t => {
        if (t >= 5) {
          setIsPlaying(false);
          return 5;
        }
        return t + 0.04;
      });
      animationRef.current = requestAnimationFrame(animate);
    };
    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, [isPlaying]);

  return (
    <div>
      <div style={{ 
        borderRadius: 16, 
        border: `1px solid ${colors.border.subtle}`,
        overflow: 'hidden',
        background: colors.bg.secondary,
      }}>
        <canvas ref={canvasRef} width={540} height={175} style={{ width: '100%', display: 'block' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 20 }}>
        <button
          onClick={() => { setTime(0); setIsPlaying(true); }}
          disabled={isPlaying}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '14px 28px',
            background: isPlaying ? `${colors.accent.cyan}20` : colors.accent.cyan,
            color: isPlaying ? colors.accent.cyan : colors.bg.primary,
            border: 'none',
            borderRadius: 10,
            fontWeight: 600,
            fontSize: 14,
            cursor: isPlaying ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          <Play size={18} /> {time >= 5 ? 'Replay' : 'Run Demo'}
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// STAT CARD
// ============================================================================
function StatCard({ value, metric, domain, description, color, icon: Icon }) {
  const [ref, inView] = useInView();
  
  return (
    <div 
      ref={ref}
      style={{
        background: colors.bg.card,
        border: `1px solid ${colors.border.subtle}`,
        borderRadius: 20,
        padding: '32px 24px',
        textAlign: 'center',
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(20px)',
        transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div style={{ 
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 48,
        height: 48,
        borderRadius: 12,
        background: `${color}15`,
        marginBottom: 20,
      }}>
        <Icon size={24} color={color} />
      </div>
      
      <div style={{ 
        fontSize: 11, 
        color: color, 
        fontWeight: 600,
        letterSpacing: 2,
        marginBottom: 12,
        textTransform: 'uppercase',
      }}>
        {domain}
      </div>
      
      <div style={{ 
        fontSize: 48, 
        fontWeight: 700, 
        color: colors.text.primary,
        lineHeight: 1,
        marginBottom: 8,
      }}>
        <AnimatedCounter value={value} suffix="%" />
      </div>
      
      <div style={{ 
        fontSize: 14, 
        color: colors.text.secondary,
        marginBottom: 16,
      }}>
        {metric}
      </div>
      
      <div style={{ 
        fontSize: 13, 
        color: colors.text.muted,
        lineHeight: 1.5,
      }}>
        {description}
      </div>
    </div>
  );
}

// ============================================================================
// EMAIL CAPTURE
// ============================================================================
function EmailCapture({ size = 'default' }) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '16px 24px',
        background: `${colors.accent.green}10`,
        border: `1px solid ${colors.accent.green}30`,
        borderRadius: 12,
      }}>
        <Check size={20} color={colors.accent.green} />
        <span style={{ color: colors.accent.green, fontWeight: 600 }}>You're in. We'll reach out soon.</span>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (email) setSubmitted(true); }} style={{
      display: 'flex',
      gap: 12,
      maxWidth: size === 'large' ? 500 : 420,
    }}>
      <div style={{ flex: 1, position: 'relative' }}>
        <Mail size={18} color={colors.text.muted} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
        <input
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            width: '100%',
            padding: '16px 16px 16px 48px',
            background: colors.bg.tertiary,
            border: `1px solid ${colors.border.medium}`,
            borderRadius: 12,
            color: colors.text.primary,
            fontSize: 15,
            outline: 'none',
          }}
        />
      </div>
      <button type="submit" style={{
        padding: '16px 28px',
        background: colors.accent.cyan,
        color: colors.bg.primary,
        border: 'none',
        borderRadius: 12,
        fontWeight: 700,
        fontSize: 15,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        transition: 'transform 0.2s ease',
      }}>
        Get Access <ChevronRight size={18} />
      </button>
    </form>
  );
}

// ============================================================================
// MAIN APP
// ============================================================================
export default function PhysFormSite() {
  return (
    <div style={{ 
      background: colors.bg.primary, 
      minHeight: '100vh', 
      color: colors.text.primary, 
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    }}>
      
      {/* FONTS */}
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
      
      {/* NAV */}
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: '16px 32px',
        background: `${colors.bg.primary}ee`,
        backdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${colors.border.subtle}`,
      }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: `linear-gradient(135deg, ${colors.accent.cyan}, ${colors.accent.orange})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Zap size={20} color="white" />
            </div>
            <span style={{ fontWeight: 700, fontSize: 18, fontFamily: "'Space Grotesk', sans-serif" }}>PhysForm</span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <a href="#proof" style={{ color: colors.text.secondary, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>Results</a>
            <a href="#how" style={{ color: colors.text.secondary, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>How It Works</a>
            <a href="/PhysForm_Technical_White_Paper.html" style={{ color: colors.text.secondary, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>Research</a>
            <a 
              href="mailto:jake@physform.com"
              style={{
                padding: '10px 20px',
                background: 'white',
                color: colors.bg.primary,
                borderRadius: 8,
                fontWeight: 600,
                fontSize: 13,
                textDecoration: 'none',
              }}
            >
              Contact
            </a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '120px 32px 80px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background gradient orbs */}
        <div style={{
          position: 'absolute',
          top: '20%',
          left: '10%',
          width: 500,
          height: 500,
          background: `radial-gradient(circle, ${colors.accent.cyan}08 0%, transparent 70%)`,
          borderRadius: '50%',
          filter: 'blur(60px)',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '10%',
          right: '10%',
          width: 400,
          height: 400,
          background: `radial-gradient(circle, ${colors.accent.orange}06 0%, transparent 70%)`,
          borderRadius: '50%',
          filter: 'blur(60px)',
        }} />
        
        <div style={{ maxWidth: 900, textAlign: 'center', position: 'relative', zIndex: 1 }}>
          {/* Badge */}
          <div style={{ 
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 16px',
            background: `${colors.accent.cyan}10`,
            border: `1px solid ${colors.accent.cyan}25`,
            borderRadius: 24,
            marginBottom: 32,
          }}>
            <span style={{ 
              width: 8, 
              height: 8, 
              background: colors.accent.cyan, 
              borderRadius: '50%',
              boxShadow: `0 0 12px ${colors.accent.cyan}`,
            }} />
            <span style={{ color: colors.accent.cyan, fontSize: 13, fontWeight: 500 }}>
              Built for NVIDIA Isaac Sim
            </span>
          </div>
          
          <h1 style={{
            fontSize: 'clamp(40px, 6vw, 72px)',
            fontWeight: 700,
            lineHeight: 1.1,
            marginBottom: 24,
            fontFamily: "'Space Grotesk', sans-serif",
            letterSpacing: -1,
          }}>
            See what walls{' '}
            <span style={{
              background: `linear-gradient(135deg, ${colors.accent.cyan}, ${colors.accent.orange})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              hide.
            </span>
          </h1>
          
          <p style={{
            fontSize: 20,
            color: colors.text.secondary,
            lineHeight: 1.6,
            maxWidth: 600,
            margin: '0 auto 48px',
          }}>
            Train robots that understand RF propagation, thermal gradients, and acoustic zones. 
            The physics layer your simulation is missing.
          </p>
          
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
            <EmailCapture size="large" />
          </div>
          
          {/* Platform bar */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            gap: 24,
            flexWrap: 'wrap',
          }}>
            {['Isaac Sim', 'ROS2', 'Unity', 'Unreal', 'REST API'].map(p => (
              <span key={p} style={{
                fontSize: 13,
                color: colors.text.muted,
                fontWeight: 500,
              }}>{p}</span>
            ))}
          </div>
          
          {/* Scroll indicator */}
          <div style={{
            position: 'absolute',
            bottom: -60,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            color: colors.text.muted,
          }}>
            <span style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase' }}>Scroll to explore</span>
            <ChevronDown size={20} style={{ animation: 'bounce 2s infinite' }} />
          </div>
        </div>
      </section>

      {/* LAYER REVEAL (SCROLL-DRIVEN) */}
      <LayerRevealSection />

      {/* THE CONSEQUENCE */}
      <section style={{ 
        padding: '120px 32px',
        background: colors.bg.secondary,
      }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ 
              fontSize: 'clamp(28px, 4vw, 40px)', 
              fontWeight: 700, 
              marginBottom: 16,
              fontFamily: "'Space Grotesk', sans-serif",
            }}>
              Same mission. Different outcome.
            </h2>
            <p style={{ color: colors.text.secondary, fontSize: 17 }}>
              One robot knows where the dead zones are. The other doesn't.
            </p>
          </div>
          
          <ComparisonDemo />
          
          {/* Big stat */}
          <div style={{
            marginTop: 64,
            padding: '48px 32px',
            background: colors.bg.card,
            border: `1px solid ${colors.border.subtle}`,
            borderRadius: 24,
            textAlign: 'center',
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center',
              gap: 48,
              marginBottom: 24,
            }}>
              <div>
                <div style={{ 
                  fontSize: 72, 
                  fontWeight: 700, 
                  color: colors.accent.cyan,
                  fontFamily: "'Space Grotesk', sans-serif",
                  lineHeight: 1,
                }}>
                  <AnimatedCounter value="73" suffix="%" />
                </div>
                <div style={{ color: colors.text.secondary, fontSize: 14, marginTop: 8 }}>Physics-trained</div>
              </div>
              <div style={{ fontSize: 32, color: colors.text.dim }}>vs</div>
              <div>
                <div style={{ 
                  fontSize: 72, 
                  fontWeight: 700, 
                  color: colors.text.dim,
                  fontFamily: "'Space Grotesk', sans-serif",
                  lineHeight: 1,
                }}>
                  <AnimatedCounter value="52" suffix="%" />
                </div>
                <div style={{ color: colors.text.secondary, fontSize: 14, marginTop: 8 }}>Geometry only</div>
              </div>
            </div>
            <p style={{ color: colors.text.muted, fontSize: 14 }}>
              RF navigation task across 12 building types. All results p &lt; 0.001.
            </p>
          </div>
        </div>
      </section>

      {/* PROOF - FOUR DOMAINS */}
      <section id="proof" style={{ padding: '120px 32px', background: colors.bg.primary }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ 
              color: colors.accent.cyan, 
              fontSize: 12, 
              fontWeight: 600, 
              letterSpacing: 2,
              marginBottom: 16,
              textTransform: 'uppercase',
            }}>
              VALIDATED RESULTS
            </p>
            <h2 style={{ 
              fontSize: 'clamp(28px, 4vw, 40px)', 
              fontWeight: 700, 
              marginBottom: 16,
              fontFamily: "'Space Grotesk', sans-serif",
            }}>
              Proven across 4 physics domains.
            </h2>
            <p style={{ color: colors.text.secondary, fontSize: 17, maxWidth: 550, margin: '0 auto' }}>
              Controlled A/B tests in NVIDIA Isaac Sim. Physics-informed vs geometry-only training.
            </p>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(4, 1fr)', 
            gap: 20,
          }}>
            <StatCard 
              value="45" 
              metric="fewer signal drops" 
              domain="RF Propagation"
              description="Maintains connectivity by routing around RF-blocking materials"
              color={colors.accent.cyan}
              icon={Radio}
            />
            <StatCard 
              value="24" 
              metric="faster traversal" 
              domain="Surface Friction"
              description="Anticipates floor material changes for smoother navigation"
              color={colors.accent.green}
              icon={Activity}
            />
            <StatCard 
              value="79" 
              metric="fewer violations" 
              domain="Acoustic Zones"
              description="Respects quiet zones and sound-sensitive boundaries"
              color={colors.accent.purple}
              icon={Volume2}
            />
            <StatCard 
              value="100" 
              metric="vs 0% baseline" 
              domain="Thermal Awareness"
              description="Successfully completes temperature-sensitive navigation"
              color={colors.accent.orange}
              icon={Thermometer}
            />
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" style={{ padding: '120px 32px', background: colors.bg.secondary }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{ 
              fontSize: 'clamp(28px, 4vw, 40px)', 
              fontWeight: 700, 
              marginBottom: 16,
              fontFamily: "'Space Grotesk', sans-serif",
            }}>
              <span style={{ color: colors.accent.cyan }}>Labeled</span>, not simulated.
            </h2>
            <p style={{ color: colors.text.secondary, fontSize: 17, maxWidth: 550, margin: '0 auto' }}>
              Ray-tracing every signal path doesn't scale. We label geometry with validated engineering values directly.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 2,
            background: colors.border.subtle,
            borderRadius: 20,
            overflow: 'hidden',
          }}>
            {[
              { num: '01', title: 'Generate', desc: '20+ building archetypes', detail: 'Office, hospital, warehouse, lab', icon: Building },
              { num: '02', title: 'Label', desc: '45+ materials library', detail: 'ASHRAE, ITU-R, ASTM standards', icon: Layers },
              { num: '03', title: 'Encode', desc: '3D UNet learns mapping', detail: 'Geometry → 11 physics channels', icon: Activity },
              { num: '04', title: 'Deploy', desc: 'Train your robots', detail: 'Isaac Sim, ROS2, Unity, Unreal', icon: Target },
            ].map((step, i) => {
              const [ref, inView] = useInView();
              return (
                <div 
                  key={step.num}
                  ref={ref}
                  style={{
                    background: colors.bg.secondary,
                    padding: '40px 24px',
                    textAlign: 'center',
                    opacity: inView ? 1 : 0,
                    transform: inView ? 'translateY(0)' : 'translateY(20px)',
                    transition: `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.1}s`,
                  }}
                >
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 56,
                    height: 56,
                    borderRadius: 14,
                    background: `${colors.accent.cyan}10`,
                    marginBottom: 20,
                  }}>
                    <step.icon size={26} color={colors.accent.cyan} />
                  </div>
                  <div style={{ 
                    color: colors.text.primary, 
                    fontWeight: 600, 
                    fontSize: 18, 
                    marginBottom: 8,
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}>
                    {step.title}
                  </div>
                  <div style={{ color: colors.text.secondary, fontSize: 14, marginBottom: 4 }}>{step.desc}</div>
                  <div style={{ color: colors.text.muted, fontSize: 12 }}>{step.detail}</div>
                </div>
              );
            })}
          </div>

          {/* Specs */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 48,
            marginTop: 48,
            flexWrap: 'wrap',
          }}>
            {[
              { value: '0.125m', label: 'voxel resolution' },
              { value: '8.95B', label: 'voxels trained' },
              { value: '0.027', label: 'prediction RMSE' },
              { value: '11', label: 'physics channels' },
            ].map(stat => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div style={{ 
                  fontSize: 28, 
                  fontWeight: 700, 
                  color: colors.accent.cyan, 
                  fontFamily: 'monospace',
                }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: 12, color: colors.text.muted, marginTop: 4 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TEAM */}
      <section style={{ padding: '100px 32px', background: colors.bg.primary }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ 
            color: colors.accent.cyan, 
            fontSize: 12, 
            fontWeight: 600, 
            letterSpacing: 2,
            marginBottom: 16,
            textTransform: 'uppercase',
          }}>
            THE TEAM
          </p>
          <h2 style={{ 
            fontSize: 'clamp(24px, 3vw, 32px)', 
            fontWeight: 700, 
            marginBottom: 48,
            fontFamily: "'Space Grotesk', sans-serif",
          }}>
            Built by engineers who understand buildings.
          </h2>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: 40 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 100,
                height: 100,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${colors.accent.cyan}30, ${colors.accent.orange}30)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
                border: `2px solid ${colors.border.medium}`,
              }}>
                <Users size={40} color={colors.text.secondary} />
              </div>
              <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 4 }}>Jake Bienkiewicz</div>
              <div style={{ color: colors.text.secondary, fontSize: 14 }}>Founder & Engineering</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 100,
                height: 100,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${colors.accent.purple}30, ${colors.accent.cyan}30)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
                border: `2px solid ${colors.border.medium}`,
              }}>
                <Users size={40} color={colors.text.secondary} />
              </div>
              <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 4 }}>Lydia Bienkiewicz</div>
              <div style={{ color: colors.text.secondary, fontSize: 14 }}>Communications</div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section style={{ 
        padding: '120px 32px', 
        background: `linear-gradient(180deg, ${colors.bg.secondary} 0%, ${colors.bg.primary} 100%)`,
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <h2 style={{
            fontSize: 'clamp(32px, 5vw, 48px)',
            fontWeight: 700,
            marginBottom: 20,
            fontFamily: "'Space Grotesk', sans-serif",
          }}>
            The physics layer<br />
            <span style={{
              background: `linear-gradient(90deg, ${colors.accent.cyan}, ${colors.accent.orange})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Isaac Sim is missing.
            </span>
          </h2>
          <p style={{ color: colors.text.secondary, fontSize: 17, marginBottom: 40 }}>
            Early access for robotics teams building with NVIDIA.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <EmailCapture size="large" />
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ 
        padding: '32px', 
        borderTop: `1px solid ${colors.border.subtle}`,
        background: colors.bg.primary,
      }}>
        <div style={{
          maxWidth: 1000,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Zap size={16} color={colors.accent.cyan} />
            <span style={{ fontWeight: 600, fontSize: 14 }}>PhysForm</span>
          </div>
          <div style={{ color: colors.text.dim, fontSize: 12 }}>
            © 2026 Building Physics Studio LLC · Massachusetts
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            <a href="mailto:jake@physform.com" style={{ color: colors.text.muted, fontSize: 13, textDecoration: 'none' }}>jake@physform.com</a>
            <a href="/PhysForm_Technical_White_Paper.html" style={{ color: colors.text.muted, fontSize: 13, textDecoration: 'none' }}>White Paper</a>
          </div>
        </div>
      </footer>
      
      {/* Global styles */}
      <style>{`
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(8px); }
          60% { transform: translateY(4px); }
        }
        
        * {
          box-sizing: border-box;
        }
        
        ::selection {
          background: ${colors.accent.cyan}40;
        }
        
        input::placeholder {
          color: ${colors.text.muted};
        }
        
        button:hover {
          transform: translateY(-1px);
        }
        
        a:hover {
          color: ${colors.text.primary} !important;
        }
        
        @media (max-width: 900px) {
          nav > div {
            flex-direction: column;
            gap: 16px;
          }
          
          section > div {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
