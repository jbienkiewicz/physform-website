import React, { useState, useEffect, useRef, useMemo } from 'react';

// Office floor plan layout - walls and obstacles
const WALLS = [
  // Outer walls
  { x: 0, y: 0, w: 400, h: 8 },
  { x: 0, y: 0, w: 8, h: 300 },
  { x: 392, y: 0, w: 8, h: 300 },
  { x: 0, y: 292, w: 400, h: 8 },
  // Internal walls - conference room top-left
  { x: 0, y: 100, w: 120, h: 8 },
  { x: 112, y: 0, w: 8, h: 70 },
  // Server room top-right (thick walls = RF blocker)
  { x: 280, y: 0, w: 12, h: 90 },
  { x: 280, y: 90, w: 120, h: 12 },
  // Bottom offices
  { x: 0, y: 200, w: 100, h: 8 },
  { x: 150, y: 200, w: 100, h: 8 },
  { x: 150, y: 200, w: 8, h: 100 },
  // Center pillar
  { x: 180, y: 130, w: 40, h: 40 },
];

// RF dead zones - areas with signal interference
const RF_DEAD_ZONES = [
  { x: 285, y: 5, w: 105, h: 92, intensity: 1.0 }, // Server room - total blackout
  { x: 182, y: 132, w: 36, h: 36, intensity: 0.8 }, // Center pillar shadow
  { x: 5, y: 5, w: 105, h: 93, intensity: 0.6 }, // Conference room partial
  { x: 5, y: 205, w: 93, h: 85, intensity: 0.7 }, // Bottom left office
  { x: 155, y: 205, w: 93, h: 85, intensity: 0.5 }, // Bottom middle office
];

// Path for naive robot (direct route - goes through dead zones)
const NAIVE_PATH = [
  { x: 30, y: 270, time: 0 },
  { x: 50, y: 250, time: 2 },
  { x: 80, y: 220, time: 4 },
  { x: 60, y: 180, time: 6 },
  { x: 50, y: 140, time: 8 },
  { x: 40, y: 80, time: 10 },
  { x: 60, y: 50, time: 12 },
  { x: 90, y: 40, time: 14 },
  { x: 130, y: 50, time: 16 },
  { x: 170, y: 80, time: 18 },
  { x: 195, y: 120, time: 20 },
  { x: 200, y: 150, time: 22 },
  { x: 210, y: 160, time: 24 },
  { x: 230, y: 150, time: 26 },
  { x: 260, y: 120, time: 28 },
  { x: 290, y: 80, time: 30 },
  { x: 320, y: 60, time: 32 },
  { x: 350, y: 50, time: 34 },
  { x: 360, y: 40, time: 36 },
  { x: 350, y: 50, time: 38 },
  { x: 340, y: 70, time: 40 },
  { x: 350, y: 100, time: 42 },
  { x: 360, y: 150, time: 44 },
  { x: 370, y: 270, time: 47 },
];

// Path for physics-aware robot (avoids dead zones)
const SMART_PATH = [
  { x: 30, y: 270, time: 0 },
  { x: 60, y: 260, time: 2 },
  { x: 100, y: 240, time: 4 },
  { x: 120, y: 220, time: 6 },
  { x: 130, y: 180, time: 8 },
  { x: 140, y: 140, time: 10 },
  { x: 130, y: 115, time: 12 },
  { x: 140, y: 100, time: 14 },
  { x: 160, y: 110, time: 16 },
  { x: 170, y: 120, time: 18 },
  { x: 160, y: 170, time: 20 },
  { x: 170, y: 180, time: 22 },
  { x: 230, y: 175, time: 24 },
  { x: 260, y: 170, time: 26 },
  { x: 280, y: 160, time: 28 },
  { x: 300, y: 140, time: 30 },
  { x: 320, y: 120, time: 32 },
  { x: 340, y: 110, time: 34 },
  { x: 360, y: 120, time: 36 },
  { x: 375, y: 140, time: 38 },
  { x: 380, y: 180, time: 40 },
  { x: 375, y: 220, time: 42 },
  { x: 370, y: 250, time: 44 },
  { x: 370, y: 270, time: 46 },
];

const START = { x: 30, y: 270 };
const GOAL = { x: 370, y: 270 };

// Check if a point is in a dead zone
const getDeadZoneIntensity = (x, y) => {
  for (const zone of RF_DEAD_ZONES) {
    if (x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h) {
      return zone.intensity;
    }
  }
  return 0;
};

// Interpolate position along path based on time
const interpolatePath = (path, time) => {
  if (time <= path[0].time) return { x: path[0].x, y: path[0].y };
  if (time >= path[path.length - 1].time) return { x: path[path.length - 1].x, y: path[path.length - 1].y };
  
  for (let i = 0; i < path.length - 1; i++) {
    if (time >= path[i].time && time <= path[i + 1].time) {
      const t = (time - path[i].time) / (path[i + 1].time - path[i].time);
      return {
        x: path[i].x + (path[i + 1].x - path[i].x) * t,
        y: path[i].y + (path[i + 1].y - path[i].y) * t,
      };
    }
  }
  return { x: path[0].x, y: path[0].y };
};

// Pre-calculate drop counts for paths
const countDropsForPath = (path) => {
  let drops = 0;
  let inDeadZone = false;
  
  for (const point of path) {
    const intensity = getDeadZoneIntensity(point.x, point.y);
    const nowInDeadZone = intensity > 0.5;
    if (nowInDeadZone && !inDeadZone) {
      drops++;
    }
    inDeadZone = nowInDeadZone;
  }
  return drops;
};

const NAIVE_TOTAL_DROPS = countDropsForPath(NAIVE_PATH);
const SMART_TOTAL_DROPS = countDropsForPath(SMART_PATH);

// Build trail from path up to current time
const getTrailUpToTime = (path, currentTime) => {
  const trail = [];
  for (const point of path) {
    if (point.time <= currentTime) {
      trail.push({ x: point.x, y: point.y });
    }
  }
  // Add current interpolated position
  if (currentTime > 0) {
    const currentPos = interpolatePath(path, currentTime);
    const lastTrailPoint = trail[trail.length - 1];
    if (!lastTrailPoint || Math.abs(lastTrailPoint.x - currentPos.x) > 1 || Math.abs(lastTrailPoint.y - currentPos.y) > 1) {
      trail.push(currentPos);
    }
  }
  return trail;
};

// Count drops up to current time
const countDropsUpToTime = (path, currentTime) => {
  let drops = 0;
  let inDeadZone = false;
  
  for (const point of path) {
    if (point.time > currentTime) break;
    const intensity = getDeadZoneIntensity(point.x, point.y);
    const nowInDeadZone = intensity > 0.5;
    if (nowInDeadZone && !inDeadZone) {
      drops++;
    }
    inDeadZone = nowInDeadZone;
  }
  return drops;
};

// Floor plan SVG component
const FloorPlan = ({ showDeadZones = false }) => (
  <g>
    {/* Floor */}
    <rect x="0" y="0" width="400" height="300" fill="#0a0f1a" />
    
    {/* Grid pattern */}
    <defs>
      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5"/>
      </pattern>
    </defs>
    <rect x="0" y="0" width="400" height="300" fill="url(#grid)" />
    
    {/* RF Dead zones visualization */}
    {showDeadZones && RF_DEAD_ZONES.map((zone, i) => (
      <rect
        key={i}
        x={zone.x}
        y={zone.y}
        width={zone.w}
        height={zone.h}
        fill={`rgba(255, 50, 50, ${zone.intensity * 0.15})`}
        className="animate-pulse"
        style={{ animationDuration: '2s' }}
      />
    ))}
    
    {/* Walls */}
    {WALLS.map((wall, i) => (
      <rect
        key={i}
        x={wall.x}
        y={wall.y}
        width={wall.w}
        height={wall.h}
        fill="#1e293b"
        stroke="#334155"
        strokeWidth="1"
      />
    ))}
    
    {/* Room labels */}
    <text x="55" y="55" fill="rgba(255,255,255,0.2)" fontSize="8" textAnchor="middle">CONF</text>
    <text x="335" y="50" fill="rgba(255,255,255,0.2)" fontSize="8" textAnchor="middle">SERVER</text>
    <text x="50" y="250" fill="rgba(255,255,255,0.2)" fontSize="8" textAnchor="middle">OFFICE</text>
    <text x="200" y="250" fill="rgba(255,255,255,0.2)" fontSize="8" textAnchor="middle">OFFICE</text>
    <text x="200" y="150" fill="rgba(255,255,255,0.15)" fontSize="6" textAnchor="middle">PILLAR</text>
    
    {/* Start and Goal markers */}
    <circle cx={START.x} cy={START.y} r="8" fill="none" stroke="#00d4ff" strokeWidth="2" opacity="0.5" />
    <text x={START.x} y={START.y - 12} fill="#00d4ff" fontSize="8" textAnchor="middle" opacity="0.7">START</text>
    
    <circle cx={GOAL.x} cy={GOAL.y} r="8" fill="none" stroke="#00ff88" strokeWidth="2" opacity="0.5" />
    <text x={GOAL.x} y={GOAL.y - 12} fill="#00ff88" fontSize="8" textAnchor="middle" opacity="0.7">GOAL</text>
  </g>
);

// Robot component with signal visualization
const Robot = ({ x, y, signalStrength, isNaive, trail = [] }) => {
  const baseColor = isNaive ? '#ff6b6b' : '#00ff88';
  const signalColor = signalStrength > 0.5 ? '#00ff88' : signalStrength > 0.2 ? '#ffd93d' : '#ff6b6b';
  const pulseIntensity = isNaive && signalStrength < 0.3 ? 'animate-ping' : '';
  
  return (
    <g>
      {/* Trail */}
      {trail.length > 1 && (
        <path
          d={`M ${trail.map(p => `${p.x},${p.y}`).join(' L ')}`}
          fill="none"
          stroke={isNaive ? 'rgba(255, 107, 107, 0.3)' : 'rgba(0, 255, 136, 0.3)'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={isNaive ? "4 2" : "none"}
        />
      )}
      
      {/* Signal rings */}
      {signalStrength > 0.1 && (
        <>
          <circle
            cx={x}
            cy={y}
            r={15 + signalStrength * 10}
            fill="none"
            stroke={signalColor}
            strokeWidth="1"
            opacity={signalStrength * 0.3}
            className="animate-ping"
            style={{ animationDuration: '1.5s' }}
          />
          <circle
            cx={x}
            cy={y}
            r={10 + signalStrength * 5}
            fill="none"
            stroke={signalColor}
            strokeWidth="1"
            opacity={signalStrength * 0.5}
          />
        </>
      )}
      
      {/* Interference static effect for low signal */}
      {isNaive && signalStrength < 0.3 && (
        <g className={pulseIntensity}>
          <circle cx={x - 3} cy={y - 2} r="2" fill="#ff0000" opacity="0.8" />
          <circle cx={x + 4} cy={y + 1} r="1.5" fill="#ff4444" opacity="0.6" />
          <circle cx={x - 1} cy={y + 3} r="1" fill="#ff2222" opacity="0.7" />
        </g>
      )}
      
      {/* Robot body */}
      <circle
        cx={x}
        cy={y}
        r="6"
        fill={signalStrength < 0.3 && isNaive ? '#ff0000' : baseColor}
        stroke={signalStrength < 0.3 && isNaive ? '#ff6666' : 'white'}
        strokeWidth="2"
        className={signalStrength < 0.3 && isNaive ? 'animate-pulse' : ''}
        filter={signalStrength > 0.5 ? 'url(#glow)' : 'none'}
      />
      
      {/* Direction indicator */}
      <circle
        cx={x}
        cy={y}
        r="3"
        fill={signalStrength > 0.5 ? 'white' : 'rgba(255,255,255,0.5)'}
      />
    </g>
  );
};

// Signal strength bar
const SignalBar = ({ strength, drops }) => {
  const barColor = strength > 0.7 ? 'bg-emerald-400' : strength > 0.4 ? 'bg-yellow-400' : strength > 0.1 ? 'bg-orange-400' : 'bg-red-500';
  const bars = [0.2, 0.4, 0.6, 0.8, 1.0];
  
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-end gap-0.5 h-5">
        {bars.map((threshold, i) => (
          <div
            key={i}
            className={`w-1.5 rounded-sm transition-all duration-150 ${
              strength >= threshold ? barColor : 'bg-white/10'
            }`}
            style={{ height: `${(i + 1) * 4}px` }}
          />
        ))}
      </div>
      <span className={`text-xs font-mono ${strength < 0.3 ? 'text-red-400' : 'text-white/60'}`}>
        {Math.round(strength * 100)}%
      </span>
      {drops > 0 && (
        <span className="text-xs text-red-400 font-mono">
          ⚠ {drops} drops
        </span>
      )}
    </div>
  );
};

const RobotDemo = () => {
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const rafRef = useRef(null);
  
  const maxTime = Math.max(
    NAIVE_PATH[NAIVE_PATH.length - 1].time,
    SMART_PATH[SMART_PATH.length - 1].time
  );
  
  // Derived state - computed from time, no useEffect needed
  const naivePos = useMemo(() => interpolatePath(NAIVE_PATH, time), [time]);
  const smartPos = useMemo(() => interpolatePath(SMART_PATH, time), [time]);
  
  const naiveDeadZone = useMemo(() => getDeadZoneIntensity(naivePos.x, naivePos.y), [naivePos]);
  const smartDeadZone = useMemo(() => getDeadZoneIntensity(smartPos.x, smartPos.y), [smartPos]);
  
  // Deterministic jitter based on time
  const jitter = useMemo(() => {
    const seed = Math.floor(time * 10);
    return ((seed * 9301 + 49297) % 233280) / 233280 * 0.05;
  }, [time]);
  
  const naiveSignal = Math.max(0, 1 - naiveDeadZone * 1.2 + jitter);
  const smartSignal = Math.max(0.7, 1 - smartDeadZone * 0.3 + jitter);
  
  // Trails derived from time
  const naiveTrail = useMemo(() => getTrailUpToTime(NAIVE_PATH, time), [time]);
  const smartTrail = useMemo(() => getTrailUpToTime(SMART_PATH, time), [time]);
  
  // Drop counts derived from time
  const naiveDrops = useMemo(() => countDropsUpToTime(NAIVE_PATH, time), [time]);
  const smartDrops = useMemo(() => countDropsUpToTime(SMART_PATH, time), [time]);
  
  // Animation loop
  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    
    let lastTime = 0;
    
    const animate = (timestamp) => {
      if (!lastTime) lastTime = timestamp;
      const delta = (timestamp - lastTime) / 1000;
      lastTime = timestamp;
      
      setTime(prevTime => {
        const newTime = prevTime + delta * 1.5; // 1.5x speed
        if (newTime >= maxTime) {
          setIsPlaying(false);
          setIsComplete(true);
          return maxTime;
        }
        return newTime;
      });
      
      rafRef.current = requestAnimationFrame(animate);
    };
    
    rafRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isPlaying, maxTime]);
  
  const handlePlayPause = () => {
    if (isComplete) {
      setTime(0);
      setIsComplete(false);
    }
    setIsPlaying(prev => !prev);
  };
  
  const handleReplay = () => {
    setTime(0);
    setIsComplete(false);
    setIsPlaying(true);
  };
  
  return (
    <section id="robot-demo" className="relative py-24 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            See the Difference <span className="gradient-text">Physics Makes</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Watch two robots navigate the same office. One sees only geometry. 
            The other understands RF propagation, materials, and interference.
          </p>
        </div>
        
        {/* Demo container */}
        <div className="glass rounded-2xl p-6 md:p-8">
          {/* Split view */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Without Physics */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/50 animate-pulse" />
                  <h3 className="text-lg font-semibold text-white/80">Without Physics</h3>
                </div>
                <SignalBar strength={naiveSignal} drops={naiveDrops} />
              </div>
              
              <div className="relative bg-slate-900/50 rounded-xl overflow-hidden border border-white/5">
                <svg viewBox="0 0 400 300" className="w-full">
                  <defs>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                      <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                      </feMerge>
                    </filter>
                  </defs>
                  <FloorPlan showDeadZones={false} />
                  <Robot 
                    x={naivePos.x} 
                    y={naivePos.y} 
                    signalStrength={naiveSignal}
                    isNaive={true}
                    trail={naiveTrail}
                  />
                </svg>
                
                {/* Status overlay */}
                {naiveSignal < 0.3 && (
                  <div className="absolute inset-0 flex items-center justify-center bg-red-900/20 backdrop-blur-sm">
                    <div className="text-center">
                      <div className="text-red-400 text-sm font-bold animate-pulse">
                        ⚠ SIGNAL LOST
                      </div>
                      <div className="text-red-300/60 text-xs">
                        Robot struggling...
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="text-xs text-white/40 text-center">
                Blind to RF interference • Takes shortest geometric path
              </div>
            </div>
            
            {/* With Physics */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  <h3 className="text-lg font-semibold text-white/80">With Physics</h3>
                </div>
                <SignalBar strength={smartSignal} drops={smartDrops} />
              </div>
              
              <div className="relative bg-slate-900/50 rounded-xl overflow-hidden border border-white/5">
                <svg viewBox="0 0 400 300" className="w-full">
                  <defs>
                    <filter id="glowGreen">
                      <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                      <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                      </feMerge>
                    </filter>
                  </defs>
                  <FloorPlan showDeadZones={true} />
                  <Robot 
                    x={smartPos.x} 
                    y={smartPos.y} 
                    signalStrength={smartSignal}
                    isNaive={false}
                    trail={smartTrail}
                  />
                </svg>
                
                {/* Status overlay - always connected */}
                <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-emerald-500/10 rounded-full px-2 py-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-emerald-400 text-[10px] font-medium">CONNECTED</span>
                </div>
              </div>
              
              <div className="text-xs text-white/40 text-center">
                Physics-aware routing • Predicts and avoids dead zones
              </div>
            </div>
          </div>
          
          {/* Controls */}
          <div className="mt-8 flex flex-col items-center gap-4">
            {/* Progress bar */}
            <div className="w-full max-w-md">
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-100"
                  style={{ width: `${(time / maxTime) * 100}%` }}
                />
              </div>
              <div className="flex justify-between mt-1 text-xs text-white/40">
                <span>0s</span>
                <span>{Math.round(time)}s</span>
                <span>{Math.round(maxTime)}s</span>
              </div>
            </div>
            
            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handlePlayPause}
                className="btn-primary px-6 py-2 flex items-center gap-2"
              >
                {isComplete ? (
                  <>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                    </svg>
                    Replay
                  </>
                ) : isPlaying ? (
                  <>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    Pause
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                    {time > 0 ? 'Resume' : 'Start Demo'}
                  </>
                )}
              </button>
              
              {(time > 0 || isComplete) && !isPlaying && (
                <button
                  onClick={handleReplay}
                  className="btn-secondary px-4 py-2"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
          
          {/* Results */}
          {isComplete && (
            <div className="mt-8 pt-6 border-t border-white/10">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Naive stats */}
                <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
                  <h4 className="text-red-400 font-semibold mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    Without Physics
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-2xl font-bold text-white">{Math.round(NAIVE_PATH[NAIVE_PATH.length - 1].time)}s</div>
                      <div className="text-xs text-white/40">Total time</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-red-400">{NAIVE_TOTAL_DROPS}</div>
                      <div className="text-xs text-white/40">Signal drops</div>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-red-300/60">
                    ⚠ Mission compromised by dead zones
                  </div>
                </div>
                
                {/* Smart stats */}
                <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
                  <h4 className="text-emerald-400 font-semibold mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    With Physics
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-2xl font-bold text-white">{Math.round(SMART_PATH[SMART_PATH.length - 1].time)}s</div>
                      <div className="text-xs text-white/40">Total time</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-emerald-400">{SMART_TOTAL_DROPS}</div>
                      <div className="text-xs text-white/40">Signal drops</div>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-emerald-300/60">
                    ✓ Mission complete, full connectivity
                  </div>
                </div>
              </div>
              
              {/* Summary */}
              <div className="mt-6 text-center">
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 rounded-full px-6 py-3 border border-cyan-500/20">
                  <span className="text-white/80">Slightly longer path,</span>
                  <span className="text-emerald-400 font-bold">100% reliable connectivity</span>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Legend */}
        <div className="mt-6 flex flex-wrap justify-center gap-6 text-xs text-white/40">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-500/20 border border-red-500/30" />
            <span>RF Dead Zone</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-slate-700" />
            <span>Walls / Obstacles</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span>Naive Robot</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-400" />
            <span>Physics-Aware Robot</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RobotDemo;
