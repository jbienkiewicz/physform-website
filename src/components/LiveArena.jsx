import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';

// ============================================================================
// CONSTANTS
// ============================================================================
const RACE_STATES = {
  IDLE: 'idle',
  CONNECTING: 'connecting',
  RUNNING: 'running',
  COMPLETE: 'complete',
  ERROR: 'error',
};

const DEFAULT_START = [5, 5];
const DEFAULT_GOAL = [27, 27];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

// Calculate signal strength color gradient (green -> yellow -> red)
const getSignalColor = (strength) => {
  if (strength >= 0.7) return '#22c55e'; // Green
  if (strength >= 0.4) return '#eab308'; // Yellow
  if (strength >= 0.2) return '#f97316'; // Orange
  return '#ef4444'; // Red
};

// Format time as seconds with one decimal
const formatTime = (ms) => {
  return (ms / 1000).toFixed(1);
};

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

// Signal strength indicator bar
const SignalBar = ({ strength, compact = false }) => {
  const bars = [0.2, 0.4, 0.6, 0.8, 1.0];
  const color = getSignalColor(strength);
  
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-end gap-0.5 h-5">
        {bars.map((threshold, i) => (
          <div
            key={i}
            className="w-1.5 rounded-sm transition-all duration-200"
            style={{
              height: `${(i + 1) * 4}px`,
              backgroundColor: strength >= threshold ? color : 'rgba(255,255,255,0.1)',
            }}
          />
        ))}
      </div>
      {!compact && (
        <span
          className="text-xs font-mono transition-colors duration-200"
          style={{ color: strength < 0.3 ? '#ef4444' : 'rgba(255,255,255,0.6)' }}
        >
          {Math.round(strength * 100)}%
        </span>
      )}
    </div>
  );
};

// Robot stats panel
const StatsPanel = ({ robot, isPhysics }) => {
  const color = isPhysics ? '#22c55e' : '#ef4444';
  const bgColor = isPhysics ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
  const borderColor = isPhysics ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)';
  
  return (
    <div
      className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono"
      style={{ background: bgColor, border: `1px solid ${borderColor}` }}
    >
      <div className="flex items-center gap-4">
        <span style={{ color }}>
          Drops: {robot.drops || 0}
        </span>
        <span className="text-white/60">
          Time: {formatTime(robot.elapsed || 0)}s
        </span>
      </div>
      {robot.status === 'struggling' && (
        <span className="text-red-400 animate-pulse">
          ⚠ Signal Loss
        </span>
      )}
    </div>
  );
};

// Building canvas renderer
const BuildingCanvas = React.memo(({ 
  building, 
  robot, 
  trail, 
  isPhysics,
  start,
  goal,
  showDeadZones,
  width = 400,
  height = 300,
}) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const flashRef = useRef(false);
  
  // Flash state for low signal
  useEffect(() => {
    if (robot.signal < 0.3 && !isPhysics) {
      const interval = setInterval(() => {
        flashRef.current = !flashRef.current;
      }, 250);
      return () => clearInterval(interval);
    }
    flashRef.current = false;
  }, [robot.signal, isPhysics]);
  
  // Main render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    
    // Scale for retina
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    
    const render = () => {
      // Clear
      ctx.fillStyle = '#0a0f1a';
      ctx.fillRect(0, 0, width, height);
      
      // Grid pattern
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 0.5;
      const gridSize = 12;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      
      // Calculate scale from building grid to canvas
      const buildingSize = building?.size || 32;
      const scaleX = (width - 40) / buildingSize;
      const scaleY = (height - 40) / buildingSize;
      const scale = Math.min(scaleX, scaleY);
      const offsetX = (width - buildingSize * scale) / 2;
      const offsetY = (height - buildingSize * scale) / 2;
      
      const toCanvas = (gx, gy) => ({
        x: offsetX + gx * scale,
        y: offsetY + gy * scale,
      });
      
      // Draw building voxels (walls)
      if (building?.voxels) {
        building.voxels.forEach((voxel) => {
          const pos = toCanvas(voxel.x, voxel.y);
          const voxelSize = scale;
          
          // Dead zones (RF interference areas)
          if (showDeadZones && voxel.rf_loss > 0.5) {
            ctx.fillStyle = `rgba(255, 50, 50, ${voxel.rf_loss * 0.2})`;
            ctx.fillRect(pos.x, pos.y, voxelSize, voxelSize);
          }
          
          // Walls
          if (voxel.type === 'wall' || voxel.solid) {
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1;
            ctx.fillRect(pos.x, pos.y, voxelSize, voxelSize);
            ctx.strokeRect(pos.x, pos.y, voxelSize, voxelSize);
          }
        });
      } else {
        // Fallback: Draw a simple building outline
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(offsetX, offsetY, buildingSize * scale, buildingSize * scale);
        
        // Draw some fake internal walls
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(offsetX + buildingSize * scale * 0.3, offsetY);
        ctx.lineTo(offsetX + buildingSize * scale * 0.3, offsetY + buildingSize * scale * 0.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(offsetX, offsetY + buildingSize * scale * 0.5);
        ctx.lineTo(offsetX + buildingSize * scale * 0.5, offsetY + buildingSize * scale * 0.5);
        ctx.stroke();
      }
      
      // Draw start marker
      const startPos = toCanvas(start[0], start[1]);
      ctx.beginPath();
      ctx.arc(startPos.x, startPos.y, 8, 0, Math.PI * 2);
      ctx.strokeStyle = '#00d4ff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(0, 212, 255, 0.2)';
      ctx.fill();
      ctx.fillStyle = '#00d4ff';
      ctx.font = '8px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('START', startPos.x, startPos.y - 12);
      
      // Draw goal marker
      const goalPos = toCanvas(goal[0], goal[1]);
      ctx.beginPath();
      ctx.arc(goalPos.x, goalPos.y, 8, 0, Math.PI * 2);
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(0, 255, 136, 0.2)';
      ctx.fill();
      ctx.fillStyle = '#00ff88';
      ctx.font = '8px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GOAL', goalPos.x, goalPos.y - 12);
      
      // Draw trail
      if (trail && trail.length > 1) {
        ctx.beginPath();
        const firstPoint = toCanvas(trail[0].x, trail[0].y);
        ctx.moveTo(firstPoint.x, firstPoint.y);
        
        trail.forEach((point, i) => {
          if (i > 0) {
            const pos = toCanvas(point.x, point.y);
            ctx.lineTo(pos.x, pos.y);
          }
        });
        
        ctx.strokeStyle = isPhysics 
          ? 'rgba(0, 255, 136, 0.4)' 
          : 'rgba(255, 107, 107, 0.4)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.setLineDash(isPhysics ? [] : [4, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      
      // Draw robot
      const robotPos = toCanvas(robot.x || start[0], robot.y || start[1]);
      const robotColor = isPhysics ? '#22c55e' : '#ef4444';
      const signalColor = getSignalColor(robot.signal || 1);
      
      // Signal rings (for physics robot or when signal is good)
      if (robot.signal > 0.3) {
        const ringRadius = 12 + (robot.signal || 1) * 8;
        ctx.beginPath();
        ctx.arc(robotPos.x, robotPos.y, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = signalColor;
        ctx.lineWidth = 1;
        ctx.globalAlpha = (robot.signal || 1) * 0.3;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      
      // Interference effect for low signal (non-physics robot)
      if (!isPhysics && robot.signal < 0.3) {
        const glitchOffset = Math.sin(Date.now() / 50) * 3;
        
        // Static interference dots
        for (let i = 0; i < 5; i++) {
          const angle = (Date.now() / 100 + i * 72) * Math.PI / 180;
          const dist = 6 + Math.random() * 4;
          ctx.beginPath();
          ctx.arc(
            robotPos.x + Math.cos(angle) * dist + glitchOffset,
            robotPos.y + Math.sin(angle) * dist,
            1 + Math.random(),
            0, Math.PI * 2
          );
          ctx.fillStyle = flashRef.current ? '#ff0000' : '#ff4444';
          ctx.globalAlpha = 0.6 + Math.random() * 0.4;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      
      // Robot body
      ctx.beginPath();
      ctx.arc(robotPos.x, robotPos.y, 6, 0, Math.PI * 2);
      
      // Flash red when signal is low (non-physics)
      const bodyColor = (!isPhysics && robot.signal < 0.3 && flashRef.current) 
        ? '#ff0000' 
        : robotColor;
      
      ctx.fillStyle = bodyColor;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
      
      // Robot center dot
      ctx.beginPath();
      ctx.arc(robotPos.x, robotPos.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = robot.signal > 0.5 ? '#ffffff' : 'rgba(255,255,255,0.5)';
      ctx.fill();
      
      animationRef.current = requestAnimationFrame(render);
    };
    
    render();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [building, robot, trail, isPhysics, start, goal, showDeadZones, width, height]);
  
  return (
    <canvas
      ref={canvasRef}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: '12px',
        display: 'block',
      }}
    />
  );
});

BuildingCanvas.displayName = 'BuildingCanvas';

// Results overlay component
const ResultsOverlay = ({ results, onReplay }) => {
  const improvement = results.physics_time > 0 
    ? Math.round((1 - results.baseline_time / results.physics_time) * 100 * -1)
    : 0;
  
  const physicsWon = results.physics_time < results.baseline_time;
  
  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center rounded-xl z-10">
      <div className="text-center max-w-lg px-6">
        <div className="text-4xl mb-4">
          {physicsWon ? '🏆' : '⚡'}
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">
          Race Complete!
        </h3>
        <p className="text-white/70 mb-6">
          {physicsWon 
            ? `Physics-aware robot reached goal ${Math.abs(improvement)}% faster with ${results.physics_drops || 0} drops vs ${results.baseline_drops || 0}`
            : 'Both robots completed the course. See detailed stats below.'
          }
        </p>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Physics Robot Stats */}
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
              <span className="text-emerald-400 font-semibold">Physics</span>
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {formatTime(results.physics_time)}s
            </div>
            <div className="text-emerald-400/60 text-sm">
              {results.physics_drops || 0} signal drops
            </div>
          </div>
          
          {/* Baseline Robot Stats */}
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <span className="text-red-400 font-semibold">Geometry</span>
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {formatTime(results.baseline_time)}s
            </div>
            <div className="text-red-400/60 text-sm">
              {results.baseline_drops || 0} signal drops
            </div>
          </div>
        </div>
        
        <button
          onClick={onReplay}
          className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity"
        >
          Run Another Race →
        </button>
      </div>
    </div>
  );
};

// Fallback video component
const FallbackVideo = ({ videoUrl }) => (
  <div className="absolute inset-0 flex items-center justify-center bg-slate-900/90 rounded-xl z-10">
    <div className="text-center max-w-md px-6">
      <div className="text-4xl mb-4">📡</div>
      <h3 className="text-xl font-bold text-white mb-2">
        Live Demo Unavailable
      </h3>
      <p className="text-white/60 mb-4">
        The real-time simulation server is currently offline. 
        Watch a recorded demo instead:
      </p>
      {videoUrl ? (
        <video
          src={videoUrl}
          controls
          autoPlay
          muted
          loop
          className="w-full rounded-lg border border-white/10"
          style={{ maxHeight: '300px' }}
        />
      ) : (
        <div className="bg-slate-800/50 rounded-lg p-8 border border-white/10">
          <p className="text-white/40 text-sm">
            Video fallback not configured
          </p>
        </div>
      )}
    </div>
  </div>
);

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const LiveArena = ({
  building = null,
  wsEndpoint = null,
  onRaceComplete = () => {},
  fallbackVideoUrl = null,
  start = DEFAULT_START,
  goal = DEFAULT_GOAL,
  showDeadZones = true,
}) => {
  // State
  const [raceState, setRaceState] = useState(RACE_STATES.IDLE);
  const [physicsRobot, setPhysicsRobot] = useState({ x: start[0], y: start[1], signal: 1, drops: 0, elapsed: 0 });
  const [baselineRobot, setBaselineRobot] = useState({ x: start[0], y: start[1], signal: 1, drops: 0, elapsed: 0 });
  const [physicsTrail, setPhysicsTrail] = useState([]);
  const [baselineTrail, setBaselineTrail] = useState([]);
  const [results, setResults] = useState(null);
  const [connectionError, setConnectionError] = useState('');
  
  // Refs
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(800);
  
  // Calculate canvas dimensions based on container
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth;
        setContainerWidth(width);
      }
    };
    
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);
  
  const canvasWidth = useMemo(() => {
    return Math.min((containerWidth - 48) / 2, 400);
  }, [containerWidth]);
  
  const canvasHeight = useMemo(() => {
    return Math.round(canvasWidth * 0.75);
  }, [canvasWidth]);
  
  // WebSocket connection handler
  const connectWebSocket = useCallback(() => {
    if (!wsEndpoint) {
      // If no endpoint provided, use mock data for demo
      setRaceState(RACE_STATES.ERROR);
      setConnectionError('No WebSocket endpoint configured');
      return;
    }
    
    setRaceState(RACE_STATES.CONNECTING);
    
    try {
      const ws = new WebSocket(wsEndpoint);
      wsRef.current = ws;
      
      ws.onopen = () => {
        console.log('[LiveArena] WebSocket connected');
        setRaceState(RACE_STATES.IDLE);
        setConnectionError('');
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          switch (data.type) {
            case 'update':
              // Update robot positions
              if (data.physics_robot) {
                setPhysicsRobot(prev => ({
                  ...prev,
                  ...data.physics_robot,
                }));
                setPhysicsTrail(prev => [
                  ...prev,
                  { x: data.physics_robot.x, y: data.physics_robot.y }
                ]);
              }
              if (data.baseline_robot) {
                setBaselineRobot(prev => ({
                  ...prev,
                  ...data.baseline_robot,
                }));
                setBaselineTrail(prev => [
                  ...prev,
                  { x: data.baseline_robot.x, y: data.baseline_robot.y }
                ]);
              }
              break;
              
            case 'race_started':
              setRaceState(RACE_STATES.RUNNING);
              setPhysicsTrail([{ x: start[0], y: start[1] }]);
              setBaselineTrail([{ x: start[0], y: start[1] }]);
              break;
              
            case 'complete':
              setRaceState(RACE_STATES.COMPLETE);
              setResults({
                physics_time: data.physics_time,
                baseline_time: data.baseline_time,
                physics_drops: data.physics_drops,
                baseline_drops: data.baseline_drops,
              });
              onRaceComplete(data);
              break;
              
            case 'error':
              setRaceState(RACE_STATES.ERROR);
              setConnectionError(data.message || 'Race simulation error');
              break;
              
            default:
              console.log('[LiveArena] Unknown message type:', data.type);
          }
        } catch (err) {
          console.error('[LiveArena] Failed to parse message:', err);
        }
      };
      
      ws.onerror = (error) => {
        console.error('[LiveArena] WebSocket error:', error);
        setRaceState(RACE_STATES.ERROR);
        setConnectionError('Connection error');
      };
      
      ws.onclose = () => {
        console.log('[LiveArena] WebSocket closed');
        if (raceState === RACE_STATES.RUNNING) {
          setRaceState(RACE_STATES.ERROR);
          setConnectionError('Connection lost during race');
        }
        
        // Try to reconnect after 5 seconds if not complete
        if (raceState !== RACE_STATES.COMPLETE) {
          reconnectTimeoutRef.current = setTimeout(() => {
            connectWebSocket();
          }, 5000);
        }
      };
    } catch (err) {
      console.error('[LiveArena] Failed to connect:', err);
      setRaceState(RACE_STATES.ERROR);
      setConnectionError('Failed to establish connection');
    }
  }, [wsEndpoint, start, raceState, onRaceComplete]);
  
  // Initialize WebSocket on mount
  useEffect(() => {
    if (wsEndpoint) {
      connectWebSocket();
    }
    
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wsEndpoint]); // Only reconnect if endpoint changes
  
  // Start race handler
  const startRace = useCallback(() => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      // For demo purposes, run a mock race
      runMockRace();
      return;
    }
    
    // Reset state
    setPhysicsRobot({ x: start[0], y: start[1], signal: 1, drops: 0, elapsed: 0 });
    setBaselineRobot({ x: start[0], y: start[1], signal: 1, drops: 0, elapsed: 0 });
    setPhysicsTrail([]);
    setBaselineTrail([]);
    setResults(null);
    
    // Send start message
    wsRef.current.send(JSON.stringify({
      type: 'start_race',
      building: building,
      start: start,
      goal: goal,
    }));
    
    setRaceState(RACE_STATES.RUNNING);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [building, start, goal]);
  
  // Mock race for demo when no WebSocket
  const runMockRace = useCallback(() => {
    setRaceState(RACE_STATES.RUNNING);
    setPhysicsRobot({ x: start[0], y: start[1], signal: 1, drops: 0, elapsed: 0 });
    setBaselineRobot({ x: start[0], y: start[1], signal: 1, drops: 0, elapsed: 0 });
    setPhysicsTrail([{ x: start[0], y: start[1] }]);
    setBaselineTrail([{ x: start[0], y: start[1] }]);
    setResults(null);
    
    const duration = 8000; // 8 seconds
    const frameRate = 60;
    const frames = duration / (1000 / frameRate);
    let frame = 0;
    
    // Pre-compute paths
    const dx = goal[0] - start[0];
    const dy = goal[1] - start[1];
    
    const interval = setInterval(() => {
      frame++;
      const progress = frame / frames;
      
      if (progress >= 1) {
        clearInterval(interval);
        
        // Complete!
        setRaceState(RACE_STATES.COMPLETE);
        const resultData = {
          physics_time: 6800,
          baseline_time: 9200,
          physics_drops: 0,
          baseline_drops: 4,
        };
        setResults(resultData);
        onRaceComplete(resultData);
        return;
      }
      
      // Physics robot: smooth, optimal path
      const physicsProgress = Math.min(1, progress * 1.35); // Faster
      const physicsX = start[0] + dx * easeInOutCubic(physicsProgress);
      const physicsY = start[1] + dy * easeInOutCubic(physicsProgress);
      const physicsSignal = 0.7 + Math.random() * 0.3;
      
      setPhysicsRobot({
        x: physicsX,
        y: physicsY,
        signal: physicsSignal,
        drops: 0,
        elapsed: frame * (1000 / frameRate),
      });
      setPhysicsTrail(prevTrail => [...prevTrail, { x: physicsX, y: physicsY }]);
      
      // Baseline robot: slower, hits dead zones
      const baselineProgress = progress * 1.0;
      // Add some "struggling" by varying the path
      const wobble = Math.sin(progress * 20) * 2;
      const baselineX = start[0] + dx * easeInOutCubic(baselineProgress) + wobble;
      const baselineY = start[1] + dy * easeInOutCubic(baselineProgress);
      
      // Signal drops at certain points (simulating dead zones)
      let baselineSignal = 0.8;
      let drops = 0;
      if (progress > 0.2 && progress < 0.3) {
        baselineSignal = 0.15;
        drops = 1;
      } else if (progress > 0.5 && progress < 0.55) {
        baselineSignal = 0.08;
        drops = 2;
      } else if (progress > 0.7 && progress < 0.8) {
        baselineSignal = 0.22;
        drops = 3;
      }
      
      setBaselineRobot(prevRobot => ({
        x: baselineX,
        y: baselineY,
        signal: baselineSignal,
        drops: drops > prevRobot.drops ? drops : prevRobot.drops,
        elapsed: frame * (1000 / frameRate),
        status: baselineSignal < 0.3 ? 'struggling' : 'ok',
      }));
      setBaselineTrail(prevTrail => [...prevTrail, { x: baselineX, y: baselineY }]);
      
    }, 1000 / frameRate);
    
    return () => clearInterval(interval);
  }, [start, goal, onRaceComplete]);
  
  // Easing function
  const easeInOutCubic = (t) => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  
  // Reset and replay
  const handleReplay = useCallback(() => {
    setResults(null);
    setRaceState(RACE_STATES.IDLE);
    setPhysicsRobot({ x: start[0], y: start[1], signal: 1, drops: 0, elapsed: 0 });
    setBaselineRobot({ x: start[0], y: start[1], signal: 1, drops: 0, elapsed: 0 });
    setPhysicsTrail([]);
    setBaselineTrail([]);
  }, [start]);
  
  return (
    <div 
      ref={containerRef}
      className="relative w-full"
      style={{
        background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.8) 0%, rgba(15, 23, 42, 0.95) 100%)',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <h3 className="text-lg font-semibold text-white">
            Live Physics Demo
          </h3>
          {raceState === RACE_STATES.RUNNING && (
            <span className="text-xs text-white/40 font-mono">
              LIVE
            </span>
          )}
        </div>
        
        <button
          onClick={raceState === RACE_STATES.COMPLETE ? handleReplay : startRace}
          disabled={raceState === RACE_STATES.RUNNING || raceState === RACE_STATES.CONNECTING}
          className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white text-sm font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          {raceState === RACE_STATES.CONNECTING ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Connecting...
            </>
          ) : raceState === RACE_STATES.RUNNING ? (
            <>
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Racing...
            </>
          ) : raceState === RACE_STATES.COMPLETE ? (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Watch Again
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
              Watch Race
            </>
          )}
        </button>
      </div>
      
      {/* Split-screen arenas */}
      <div className="grid md:grid-cols-2 gap-6 p-6">
        {/* Physics-Aware Robot */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
              <span className="text-sm font-semibold text-white/90">Physics-Aware Robot</span>
              <span className="text-emerald-400">🟢</span>
            </div>
            <SignalBar strength={physicsRobot.signal} />
          </div>
          
          <div className="relative bg-slate-900/50 rounded-xl overflow-hidden border border-white/5">
            <BuildingCanvas
              building={building}
              robot={physicsRobot}
              trail={physicsTrail}
              isPhysics={true}
              start={start}
              goal={goal}
              showDeadZones={showDeadZones}
              width={canvasWidth}
              height={canvasHeight}
            />
            
            {/* Connected badge */}
            <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-emerald-500/10 rounded-full px-2 py-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400 text-[10px] font-medium">CONNECTED</span>
            </div>
          </div>
          
          <StatsPanel robot={physicsRobot} isPhysics={true} />
          
          <p className="text-xs text-white/40 text-center">
            Physics-aware routing • Predicts and avoids dead zones
          </p>
        </div>
        
        {/* Geometry-Only Robot */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <span className="text-sm font-semibold text-white/90">Geometry-Only Robot</span>
              <span className="text-red-400">🔴</span>
            </div>
            <SignalBar strength={baselineRobot.signal} />
          </div>
          
          <div className="relative bg-slate-900/50 rounded-xl overflow-hidden border border-white/5">
            <BuildingCanvas
              building={building}
              robot={baselineRobot}
              trail={baselineTrail}
              isPhysics={false}
              start={start}
              goal={goal}
              showDeadZones={false}
              width={canvasWidth}
              height={canvasHeight}
            />
            
            {/* Signal lost overlay */}
            {baselineRobot.signal < 0.3 && raceState === RACE_STATES.RUNNING && (
              <div className="absolute inset-0 flex items-center justify-center bg-red-900/30 backdrop-blur-sm pointer-events-none">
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
          
          <StatsPanel robot={baselineRobot} isPhysics={false} />
          
          <p className="text-xs text-white/40 text-center">
            Blind to RF interference • Takes shortest geometric path
          </p>
        </div>
      </div>
      
      {/* Results overlay */}
      {raceState === RACE_STATES.COMPLETE && results && (
        <ResultsOverlay results={results} onReplay={handleReplay} />
      )}
      
      {/* Error/fallback overlay */}
      {raceState === RACE_STATES.ERROR && connectionError && !wsEndpoint && fallbackVideoUrl && (
        <FallbackVideo videoUrl={fallbackVideoUrl} />
      )}
      
      {/* Footer legend */}
      <div className="px-6 py-4 border-t border-white/10">
        <div className="flex flex-wrap justify-center gap-6 text-xs text-white/40">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-500/20 border border-red-500/30" />
            <span>RF Dead Zone</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-slate-700" />
            <span>Walls / Obstacles</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-cyan-400" />
            <span>Start</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-400" />
            <span>Goal</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveArena;
