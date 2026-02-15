import React, { useState, useRef, useEffect, useCallback } from 'react';
import { predictPhysics, GEOMETRY_PRESETS, MATERIAL_PROPERTIES_PUBLIC } from '../lib/physicsService';

// Material definitions with visual properties
const MATERIALS = [
  { id: 0, name: 'Air', color: '#1a1a2e', shortcut: '0', icon: '💨' },
  { id: 1, name: 'Concrete', color: '#4a5568', shortcut: '1', icon: '🧱' },
  { id: 2, name: 'Gypsum', color: '#e2e8f0', shortcut: '2', icon: '📋' },
  { id: 3, name: 'Glass', color: '#60a5fa', shortcut: '3', icon: '🪟' },
  { id: 4, name: 'Metal', color: '#94a3b8', shortcut: '4', icon: '⚙️' },
];

const PHYSICS_CHANNELS = [
  { id: 'geometry', name: 'Geometry', icon: '🏗️', description: 'Building materials' },
  { id: 'rf', name: 'RF Signal', icon: '📡', description: 'WiFi/cellular coverage' },
  { id: 'thermal', name: 'Thermal', icon: '🌡️', description: 'Heat distribution' },
  { id: 'acoustic', name: 'Acoustic', icon: '🔊', description: 'Sound propagation' },
];

/**
 * Debounce hook for smooth predictions
 */
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  
  return debouncedValue;
}

/**
 * BuildingEditor Component - Drawing canvas for geometry
 */
const BuildingEditor = ({ geometry, setGeometry, selectedMaterial, cellSize = 12 }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const size = 32;
  
  // Render geometry to canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw cells
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const mat = geometry[y][x];
        const material = MATERIALS.find(m => m.id === mat) || MATERIALS[0];
        ctx.fillStyle = material.color;
        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
      }
    }
    
    // Draw grid
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= size; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, size * cellSize);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(size * cellSize, i * cellSize);
      ctx.stroke();
    }
  }, [geometry, cellSize]);
  
  const getCellFromEvent = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.floor(((e.clientX - rect.left) * scaleX) / cellSize);
    const y = Math.floor(((e.clientY - rect.top) * scaleY) / cellSize);
    return { x, y };
  };
  
  const paint = (x, y) => {
    if (x >= 0 && x < size && y >= 0 && y < size) {
      if (geometry[y][x] !== selectedMaterial) {
        const newGeometry = geometry.map(row => [...row]);
        newGeometry[y][x] = selectedMaterial;
        setGeometry(newGeometry);
      }
    }
  };
  
  const handleMouseDown = (e) => {
    setIsDrawing(true);
    const { x, y } = getCellFromEvent(e);
    paint(x, y);
  };
  
  const handleMouseMove = (e) => {
    if (!isDrawing) return;
    const { x, y } = getCellFromEvent(e);
    paint(x, y);
  };
  
  const handleMouseUp = () => setIsDrawing(false);
  const handleMouseLeave = () => setIsDrawing(false);
  
  // Touch support
  const handleTouchStart = (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const { x, y } = getCellFromEvent(touch);
    setIsDrawing(true);
    paint(x, y);
  };
  
  const handleTouchMove = (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    const touch = e.touches[0];
    const { x, y } = getCellFromEvent(touch);
    paint(x, y);
  };
  
  return (
    <canvas
      ref={canvasRef}
      width={size * cellSize}
      height={size * cellSize}
      className="rounded-lg cursor-crosshair touch-none"
      style={{ imageRendering: 'pixelated' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => setIsDrawing(false)}
    />
  );
};

/**
 * PhysicsOverlay Component - Renders physics prediction visualization
 */
const PhysicsOverlay = ({ geometry, physics, channel, cellSize = 12 }) => {
  const canvasRef = useRef(null);
  const size = 32;
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let color;
        
        if (channel === 'geometry') {
          const mat = geometry[y][x];
          const material = MATERIALS.find(m => m.id === mat) || MATERIALS[0];
          color = material.color;
        } else if (physics && physics[channel]) {
          const val = physics[channel][y][x];
          
          if (channel === 'rf') {
            // Green (good signal) to Red (poor signal)
            const r = Math.floor((1 - val) * 200 + 55);
            const g = Math.floor(val * 200 + 55);
            color = `rgb(${r}, ${g}, 80)`;
          } else if (channel === 'thermal') {
            // Blue (cold) to Orange/Red (warm)
            const r = Math.floor(val * 255);
            const g = Math.floor(val * 120);
            const b = Math.floor((1 - val) * 200 + 30);
            color = `rgb(${r}, ${g}, ${b})`;
          } else if (channel === 'acoustic') {
            // Purple (quiet) to Yellow (loud)
            const r = Math.floor(val * 220 + 35);
            const g = Math.floor(val * 180 + 20);
            const b = Math.floor((1 - val) * 180 + 75);
            color = `rgb(${r}, ${g}, ${b})`;
          }
        } else {
          color = '#1a1a2e';
        }
        
        ctx.fillStyle = color;
        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
      }
    }
    
    // Grid overlay
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= size; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, size * cellSize);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(size * cellSize, i * cellSize);
      ctx.stroke();
    }
  }, [geometry, physics, channel, cellSize]);
  
  return (
    <canvas
      ref={canvasRef}
      width={size * cellSize}
      height={size * cellSize}
      className="rounded-lg"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

/**
 * Main InteractiveDemo Component
 */
const InteractiveDemo = () => {
  const [geometry, setGeometry] = useState(GEOMETRY_PRESETS.office.geometry);
  const [selectedMaterial, setSelectedMaterial] = useState(2); // Gypsum default
  const [activeChannel, setActiveChannel] = useState('geometry');
  const [physics, setPhysics] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hoveredCell, setHoveredCell] = useState(null);
  
  const cellSize = 12;
  const size = 32;
  
  // Debounce geometry changes for predictions
  const debouncedGeometry = useDebounce(geometry, 200);
  
  // Run physics prediction when geometry changes
  useEffect(() => {
    const runPrediction = async () => {
      setIsLoading(true);
      try {
        const result = await predictPhysics(debouncedGeometry, { 
          simulateLatency: true,
          latencyMs: 100 
        });
        setPhysics(result);
      } catch (err) {
        console.error('Physics prediction error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    
    runPrediction();
  }, [debouncedGeometry]);
  
  // Keyboard shortcuts for materials
  useEffect(() => {
    const handleKeyDown = (e) => {
      const material = MATERIALS.find(m => m.shortcut === e.key);
      if (material) {
        setSelectedMaterial(material.id);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  // Load preset geometry
  const loadPreset = (presetId) => {
    const preset = GEOMETRY_PRESETS[presetId];
    if (preset) {
      // Deep copy the geometry to avoid mutations
      setGeometry(preset.geometry.map(row => [...row]));
    }
  };
  
  // Clear to empty room
  const clearGeometry = () => {
    loadPreset('empty');
  };
  
  // Get cell info for hover tooltip
  const getCellInfo = useCallback(() => {
    if (!hoveredCell) return null;
    const { x, y } = hoveredCell;
    const mat = geometry[y][x];
    const material = MATERIALS.find(m => m.id === mat);
    
    const info = {
      material: material?.name || 'Unknown',
      x, y
    };
    
    if (physics && activeChannel !== 'geometry') {
      const val = physics[activeChannel]?.[y]?.[x];
      if (val !== undefined) {
        if (activeChannel === 'rf') {
          info.value = `Signal: ${(val * 100).toFixed(0)}%`;
        } else if (activeChannel === 'thermal') {
          info.value = `Temp: ${(val * 30 + 15).toFixed(0)}°C`;
        } else if (activeChannel === 'acoustic') {
          info.value = `Level: ${(val * 80).toFixed(0)} dB`;
        }
      }
    }
    
    return info;
  }, [hoveredCell, geometry, physics, activeChannel]);
  
  const cellInfo = getCellInfo();
  
  const handleCanvasMouseMove = (e) => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const scaleX = (size * cellSize) / rect.width;
    const scaleY = (size * cellSize) / rect.height;
    const x = Math.floor(((e.clientX - rect.left) * scaleX) / cellSize);
    const y = Math.floor(((e.clientY - rect.top) * scaleY) / cellSize);
    
    if (x >= 0 && x < size && y >= 0 && y < size) {
      setHoveredCell({ x, y });
    } else {
      setHoveredCell(null);
    }
  };
  
  return (
    <section id="demo" className="relative py-20 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-cyan-400 text-sm font-medium tracking-widest uppercase mb-4">
            Interactive Demo
          </p>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Draw Buildings,{' '}
            <span className="gradient-text">See Physics</span>
          </h2>
          <p className="text-white/50 max-w-2xl mx-auto">
            Sketch a floor plan and watch PhysForm predict RF coverage, thermal gradients, and acoustic zones in real-time.
          </p>
        </div>
        
        <div className="glass rounded-2xl p-4 md:p-8">
          {/* Preset Selector */}
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            <span className="text-white/40 text-sm self-center mr-2">Load preset:</span>
            {Object.entries(GEOMETRY_PRESETS).map(([id, preset]) => (
              <button
                key={id}
                onClick={() => loadPreset(id)}
                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-all"
                title={preset.description}
              >
                {preset.name}
              </button>
            ))}
            <button
              onClick={clearGeometry}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all ml-2"
            >
              Clear
            </button>
          </div>
          
          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left: Drawing Canvas */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white/80 font-medium">✏️ Draw Floor Plan</h3>
                <span className="text-white/30 text-xs">Click & drag to draw</span>
              </div>
              
              {/* Material Palette */}
              <div className="flex flex-wrap gap-2 mb-4">
                {MATERIALS.map((mat) => (
                  <button
                    key={mat.id}
                    onClick={() => setSelectedMaterial(mat.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedMaterial === mat.id
                        ? 'ring-2 ring-cyan-400 bg-white/10'
                        : 'bg-white/5 hover:bg-white/10'
                    }`}
                    title={`Press ${mat.shortcut} for ${mat.name}`}
                  >
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: mat.color }}
                    />
                    <span className="text-white/70">{mat.icon}</span>
                    <span className="text-white/60 hidden sm:inline">{mat.name}</span>
                    <kbd className="text-[10px] text-white/30 bg-white/5 px-1.5 py-0.5 rounded hidden md:inline">
                      {mat.shortcut}
                    </kbd>
                  </button>
                ))}
              </div>
              
              {/* Drawing Canvas */}
              <div className="flex justify-center bg-black/20 rounded-xl p-4">
                <BuildingEditor
                  geometry={geometry}
                  setGeometry={setGeometry}
                  selectedMaterial={selectedMaterial}
                  cellSize={cellSize}
                />
              </div>
            </div>
            
            {/* Right: Physics Visualization */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white/80 font-medium">🔬 Physics Prediction</h3>
                {isLoading && (
                  <span className="flex items-center gap-2 text-cyan-400 text-sm">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Predicting...
                  </span>
                )}
              </div>
              
              {/* Channel Toggles */}
              <div className="flex flex-wrap gap-2 mb-4">
                {PHYSICS_CHANNELS.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => setActiveChannel(channel.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeChannel === channel.id
                        ? 'bg-cyan-500 text-white'
                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                    }`}
                    title={channel.description}
                  >
                    <span>{channel.icon}</span>
                    <span className="hidden sm:inline">{channel.name}</span>
                  </button>
                ))}
              </div>
              
              {/* Physics Canvas */}
              <div 
                className="relative flex justify-center bg-black/20 rounded-xl p-4"
                onMouseMove={handleCanvasMouseMove}
                onMouseLeave={() => setHoveredCell(null)}
              >
                <PhysicsOverlay
                  geometry={geometry}
                  physics={physics}
                  channel={activeChannel}
                  cellSize={cellSize}
                />
                
                {/* Loading Overlay */}
                {isLoading && (
                  <div className="absolute inset-0 bg-black/30 rounded-xl flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      <span className="text-cyan-400 text-sm">Computing physics...</span>
                    </div>
                  </div>
                )}
                
                {/* Hover Tooltip */}
                {cellInfo && !isLoading && (
                  <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-sm pointer-events-none">
                    <div className="text-white/80 font-medium">{cellInfo.material}</div>
                    {cellInfo.value && (
                      <div className="text-cyan-400">{cellInfo.value}</div>
                    )}
                    <div className="text-white/30 text-xs">({cellInfo.x}, {cellInfo.y})</div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Channel Legend */}
          <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-white/50">
            {activeChannel === 'geometry' && (
              <span>Draw materials to define your building structure</span>
            )}
            {activeChannel === 'rf' && (
              <>
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded" style={{ background: 'rgb(55, 255, 80)' }} />
                  Strong signal
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded" style={{ background: 'rgb(255, 55, 80)' }} />
                  Weak signal (blocked)
                </span>
              </>
            )}
            {activeChannel === 'thermal' && (
              <>
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded" style={{ background: 'rgb(30, 30, 230)' }} />
                  Cold (exterior/glass)
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded" style={{ background: 'rgb(255, 120, 30)' }} />
                  Warm (interior)
                </span>
              </>
            )}
            {activeChannel === 'acoustic' && (
              <>
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded" style={{ background: 'rgb(55, 40, 200)' }} />
                  Quiet
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded" style={{ background: 'rgb(255, 200, 75)' }} />
                  Loud (reflections)
                </span>
              </>
            )}
          </div>
          
          {/* Powered By Caption */}
          <div className="mt-6 text-center">
            <p className="text-white/30 text-sm">
              ✨ Powered by{' '}
              <span className="text-cyan-400/80 font-medium">PhysForm Encoder</span>
              {' '}• Real-time physics inference
            </p>
            {physics?.meta && (
              <p className="text-white/20 text-xs mt-1">
                {physics.meta.model} • {size}×{size} grid • {physics.meta.channels.join(', ')}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default InteractiveDemo;
