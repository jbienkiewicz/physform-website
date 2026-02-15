import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';

// ============================================================================
// PROFESSIONAL COLOR SCALES
// ============================================================================

// Viridis-inspired for thermal (perceptually uniform, colorblind-friendly)
const THERMAL_COLORS = [
  { pos: 0.0, r: 68, g: 1, b: 84 },      // dark purple
  { pos: 0.25, r: 59, g: 82, b: 139 },   // blue-purple
  { pos: 0.5, r: 33, g: 145, b: 140 },   // teal
  { pos: 0.75, r: 94, g: 201, b: 98 },   // green
  { pos: 1.0, r: 253, g: 231, b: 37 },   // yellow
];

// Diverging blue-white-red for RF (good for signal strength)
const RF_COLORS = [
  { pos: 0.0, r: 5, g: 48, b: 97 },      // dark blue (strong signal)
  { pos: 0.25, r: 67, g: 147, b: 195 },  // light blue
  { pos: 0.5, r: 247, g: 247, b: 247 },  // white (neutral)
  { pos: 0.75, r: 214, g: 96, b: 77 },   // salmon
  { pos: 1.0, r: 178, g: 24, b: 43 },    // dark red (blocked)
];

// Plasma-inspired for acoustic (purple to yellow)
const ACOUSTIC_COLORS = [
  { pos: 0.0, r: 13, g: 8, b: 135 },     // deep purple
  { pos: 0.25, r: 126, g: 3, b: 168 },   // magenta-purple
  { pos: 0.5, r: 204, g: 71, b: 120 },   // pink-red
  { pos: 0.75, r: 248, g: 149, b: 64 },  // orange
  { pos: 1.0, r: 240, g: 249, b: 33 },   // bright yellow
];

const COLOR_SCALES = {
  rf: RF_COLORS,
  thermal: THERMAL_COLORS,
  acoustic: ACOUSTIC_COLORS,
};

const CHANNEL_CONFIG = {
  rf: {
    label: 'RF Signal',
    unit: 'dB attenuation',
    icon: '📡',
    minLabel: 'Passes',
    maxLabel: 'Blocked',
  },
  thermal: {
    label: 'Thermal',
    unit: 'W/m·K',
    icon: '🌡️',
    minLabel: 'Insulating',
    maxLabel: 'Conductive',
  },
  acoustic: {
    label: 'Acoustic',
    unit: 'dB absorption',
    icon: '🔊',
    minLabel: 'Reflects',
    maxLabel: 'Absorbs',
  },
};

// ============================================================================
// COLOR INTERPOLATION
// ============================================================================

/**
 * Interpolate color from a multi-stop gradient
 * @param {number} t - Value between 0 and 1
 * @param {Array} colorStops - Array of {pos, r, g, b} stops
 * @returns {Object} - {r, g, b} values
 */
const interpolateColor = (t, colorStops) => {
  // Clamp t to [0, 1]
  t = Math.max(0, Math.min(1, t));
  
  // Find the two stops we're between
  let lower = colorStops[0];
  let upper = colorStops[colorStops.length - 1];
  
  for (let i = 0; i < colorStops.length - 1; i++) {
    if (t >= colorStops[i].pos && t <= colorStops[i + 1].pos) {
      lower = colorStops[i];
      upper = colorStops[i + 1];
      break;
    }
  }
  
  // Calculate local t between the two stops
  const range = upper.pos - lower.pos;
  const localT = range === 0 ? 0 : (t - lower.pos) / range;
  
  // Smooth interpolation using smoothstep
  const smoothT = localT * localT * (3 - 2 * localT);
  
  return {
    r: Math.round(lower.r + (upper.r - lower.r) * smoothT),
    g: Math.round(lower.g + (upper.g - lower.g) * smoothT),
    b: Math.round(lower.b + (upper.b - lower.b) * smoothT),
  };
};

/**
 * Bilinear interpolation for smooth heatmap rendering
 */
const bilinearInterpolate = (data, x, y, size) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(x0 + 1, size - 1);
  const y1 = Math.min(y0 + 1, size - 1);
  
  const xFrac = x - x0;
  const yFrac = y - y0;
  
  const v00 = data[y0]?.[x0] ?? 0;
  const v10 = data[y0]?.[x1] ?? 0;
  const v01 = data[y1]?.[x0] ?? 0;
  const v11 = data[y1]?.[x1] ?? 0;
  
  const v0 = v00 * (1 - xFrac) + v10 * xFrac;
  const v1 = v01 * (1 - xFrac) + v11 * xFrac;
  
  return v0 * (1 - yFrac) + v1 * yFrac;
};

// ============================================================================
// LEGEND COMPONENT
// ============================================================================

const ColorLegend = ({ channel, width = 200 }) => {
  const canvasRef = useRef(null);
  const config = CHANNEL_CONFIG[channel];
  const colorScale = COLOR_SCALES[channel];
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const height = canvas.height;
    
    // Draw gradient
    for (let x = 0; x < width; x++) {
      const t = x / (width - 1);
      const color = interpolateColor(t, colorScale);
      ctx.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
      ctx.fillRect(x, 0, 1, height);
    }
  }, [channel, colorScale, width]);
  
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 text-sm text-white/70">
        <span>{config.icon}</span>
        <span className="font-medium">{config.label}</span>
        <span className="text-white/40 text-xs">({config.unit})</span>
      </div>
      <canvas
        ref={canvasRef}
        width={width}
        height={16}
        className="rounded-sm"
        style={{ imageRendering: 'auto' }}
      />
      <div className="flex justify-between text-xs text-white/50">
        <span>{config.minLabel}</span>
        <span>{config.maxLabel}</span>
      </div>
    </div>
  );
};

// ============================================================================
// CHANNEL TOGGLE
// ============================================================================

const ChannelToggle = ({ activeChannel, onChannelChange, channels }) => {
  return (
    <div className="flex gap-1 bg-white/5 rounded-lg p-1">
      {channels.map((ch) => {
        const config = CHANNEL_CONFIG[ch];
        const isActive = activeChannel === ch;
        
        return (
          <button
            key={ch}
            onClick={() => onChannelChange(ch)}
            className={`
              px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200
              ${isActive 
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/25' 
                : 'text-white/60 hover:text-white hover:bg-white/10'
              }
            `}
          >
            <span className="mr-1.5">{config.icon}</span>
            {config.label}
          </button>
        );
      })}
    </div>
  );
};

// ============================================================================
// OPACITY SLIDER
// ============================================================================

const OpacitySlider = ({ opacity, onOpacityChange }) => {
  return (
    <div className="flex items-center gap-3">
      <label className="text-sm text-white/60 whitespace-nowrap">Opacity</label>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={opacity}
        onChange={(e) => onOpacityChange(parseFloat(e.target.value))}
        className="w-24 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer
                   [&::-webkit-slider-thumb]:appearance-none
                   [&::-webkit-slider-thumb]:w-3
                   [&::-webkit-slider-thumb]:h-3
                   [&::-webkit-slider-thumb]:bg-cyan-400
                   [&::-webkit-slider-thumb]:rounded-full
                   [&::-webkit-slider-thumb]:shadow-lg
                   [&::-webkit-slider-thumb]:shadow-cyan-400/50
                   [&::-moz-range-thumb]:w-3
                   [&::-moz-range-thumb]:h-3
                   [&::-moz-range-thumb]:bg-cyan-400
                   [&::-moz-range-thumb]:rounded-full
                   [&::-moz-range-thumb]:border-0"
      />
      <span className="text-sm text-white/40 w-8">{Math.round(opacity * 100)}%</span>
    </div>
  );
};

// ============================================================================
// MAIN PHYSICS OVERLAY COMPONENT
// ============================================================================

/**
 * PhysicsOverlay - Renders physics prediction heatmaps as a canvas overlay
 * 
 * @param {Object} props
 * @param {number[][]} props.geometry - 32x32 geometry array (for reference, not rendered)
 * @param {Object} props.physics - Physics channels {rf: 32x32, thermal: 32x32, acoustic: 32x32}
 * @param {string} props.activeChannel - Currently active channel ('rf' | 'thermal' | 'acoustic')
 * @param {number} props.opacity - Overlay opacity (0-1)
 * @param {function} props.onChannelChange - Callback when channel changes
 * @param {function} props.onOpacityChange - Callback when opacity changes
 * @param {number} props.width - Canvas width (default: 600)
 * @param {number} props.height - Canvas height (default: 400)
 * @param {boolean} props.showControls - Whether to show channel toggle and opacity slider
 * @param {boolean} props.showLegend - Whether to show the color legend
 * @param {boolean} props.smoothing - Whether to use bilinear interpolation
 */
const PhysicsOverlay = ({
  geometry: _geometry,
  physics,
  activeChannel = 'rf',
  opacity = 0.7,
  onChannelChange,
  onOpacityChange,
  width = 600,
  height = 400,
  showControls = true,
  showLegend = true,
  smoothing = true,
}) => {
  const canvasRef = useRef(null);
  const [hoveredValue, setHoveredValue] = useState(null);
  const [mousePos, setMousePos] = useState(null);
  
  // Internal state if no callbacks provided
  const [internalChannel, setInternalChannel] = useState(activeChannel);
  const [internalOpacity, setInternalOpacity] = useState(opacity);
  
  const currentChannel = onChannelChange ? activeChannel : internalChannel;
  const currentOpacity = onOpacityChange ? opacity : internalOpacity;
  
  const handleChannelChange = onChannelChange || setInternalChannel;
  const handleOpacityChange = onOpacityChange || setInternalOpacity;
  
  // Get available channels from physics data
  const availableChannels = useMemo(() => {
    if (!physics) return [];
    return Object.keys(physics).filter(key => 
      Array.isArray(physics[key]) && CHANNEL_CONFIG[key]
    );
  }, [physics]);
  
  // Get current physics data
  const currentData = useMemo(() => {
    if (!physics || !currentChannel) return null;
    return physics[currentChannel];
  }, [physics, currentChannel]);
  
  // Calculate data bounds for normalization
  const dataBounds = useMemo(() => {
    if (!currentData) return { min: 0, max: 1 };
    
    let min = Infinity;
    let max = -Infinity;
    
    for (const row of currentData) {
      for (const val of row) {
        if (val < min) min = val;
        if (val > max) max = val;
      }
    }
    
    return { min, max };
  }, [currentData]);
  
  // Render the heatmap
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentData) return;
    
    const ctx = canvas.getContext('2d');
    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;
    
    const gridSize = currentData.length;
    const colorScale = COLOR_SCALES[currentChannel];
    const { min, max } = dataBounds;
    const range = max - min || 1;
    
    for (let py = 0; py < height; py++) {
      for (let px = 0; px < width; px++) {
        // Map pixel to grid coordinates
        const gx = (px / width) * gridSize;
        const gy = (py / height) * gridSize;
        
        let value;
        if (smoothing) {
          // Bilinear interpolation for smooth rendering
          value = bilinearInterpolate(currentData, gx, gy, gridSize);
        } else {
          // Nearest neighbor
          const ix = Math.min(Math.floor(gx), gridSize - 1);
          const iy = Math.min(Math.floor(gy), gridSize - 1);
          value = currentData[iy][ix];
        }
        
        // Normalize to 0-1
        const normalizedValue = (value - min) / range;
        
        // Get color
        const color = interpolateColor(normalizedValue, colorScale);
        
        // Set pixel (with full opacity in imageData, we'll apply overlay opacity separately)
        const idx = (py * width + px) * 4;
        data[idx] = color.r;
        data[idx + 1] = color.g;
        data[idx + 2] = color.b;
        data[idx + 3] = 255;
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
  }, [currentData, currentChannel, width, height, smoothing, dataBounds]);
  
  // Handle mouse interaction for value display
  const handleMouseMove = useCallback((e) => {
    if (!currentData) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const gridSize = currentData.length;
    const gx = Math.floor((x / width) * gridSize);
    const gy = Math.floor((y / height) * gridSize);
    
    if (gx >= 0 && gx < gridSize && gy >= 0 && gy < gridSize) {
      setHoveredValue(currentData[gy][gx]);
      setMousePos({ x, y });
    }
  }, [currentData, width, height]);
  
  const handleMouseLeave = useCallback(() => {
    setHoveredValue(null);
    setMousePos(null);
  }, []);
  
  if (!physics || availableChannels.length === 0) {
    return (
      <div 
        className="flex items-center justify-center bg-white/5 rounded-lg text-white/40"
        style={{ width, height }}
      >
        No physics data available
      </div>
    );
  }
  
  const config = CHANNEL_CONFIG[currentChannel];
  
  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <ChannelToggle
            activeChannel={currentChannel}
            onChannelChange={handleChannelChange}
            channels={availableChannels}
          />
          <OpacitySlider
            opacity={currentOpacity}
            onOpacityChange={handleOpacityChange}
          />
        </div>
      )}
      
      {/* Canvas Container */}
      <div className="relative" style={{ width, height }}>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="rounded-lg cursor-crosshair"
          style={{ 
            opacity: currentOpacity,
            imageRendering: smoothing ? 'auto' : 'pixelated',
          }}
        />
        
        {/* Hover tooltip */}
        {hoveredValue !== null && mousePos && (
          <div
            className="absolute pointer-events-none bg-black/90 backdrop-blur-sm 
                       rounded-lg px-3 py-2 text-sm shadow-xl border border-white/10
                       transform -translate-x-1/2 -translate-y-full"
            style={{ 
              left: mousePos.x,
              top: mousePos.y - 10,
            }}
          >
            <div className="flex items-center gap-2">
              <span className="text-white/60">{config.icon}</span>
              <span className="text-white font-medium">
                {hoveredValue.toFixed(3)}
              </span>
              <span className="text-white/40 text-xs">{config.unit}</span>
            </div>
          </div>
        )}
      </div>
      
      {/* Legend */}
      {showLegend && (
        <div className="flex justify-center">
          <ColorLegend channel={currentChannel} width={Math.min(width - 40, 300)} />
        </div>
      )}
    </div>
  );
};

// ============================================================================
// OVERLAY MODE (for stacking on geometry)
// ============================================================================

/**
 * PhysicsOverlayCanvas - Pure canvas component for direct overlay use
 * Renders just the canvas without any controls, for compositing over geometry
 */
export const PhysicsOverlayCanvas = ({
  physics,
  channel = 'rf',
  width = 600,
  height = 400,
  smoothing = true,
  className = '',
  style = {},
}) => {
  const canvasRef = useRef(null);
  
  const currentData = physics?.[channel];
  
  const dataBounds = useMemo(() => {
    if (!currentData) return { min: 0, max: 1 };
    
    let min = Infinity;
    let max = -Infinity;
    
    for (const row of currentData) {
      for (const val of row) {
        if (val < min) min = val;
        if (val > max) max = val;
      }
    }
    
    return { min, max };
  }, [currentData]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentData) return;
    
    const ctx = canvas.getContext('2d');
    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;
    
    const gridSize = currentData.length;
    const colorScale = COLOR_SCALES[channel];
    const { min, max } = dataBounds;
    const range = max - min || 1;
    
    for (let py = 0; py < height; py++) {
      for (let px = 0; px < width; px++) {
        const gx = (px / width) * gridSize;
        const gy = (py / height) * gridSize;
        
        let value;
        if (smoothing) {
          value = bilinearInterpolate(currentData, gx, gy, gridSize);
        } else {
          const ix = Math.min(Math.floor(gx), gridSize - 1);
          const iy = Math.min(Math.floor(gy), gridSize - 1);
          value = currentData[iy][ix];
        }
        
        const normalizedValue = (value - min) / range;
        const color = interpolateColor(normalizedValue, colorScale);
        
        const idx = (py * width + px) * 4;
        data[idx] = color.r;
        data[idx + 1] = color.g;
        data[idx + 2] = color.b;
        data[idx + 3] = 255;
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
  }, [currentData, channel, width, height, smoothing, dataBounds]);
  
  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`${className}`}
      style={{ imageRendering: smoothing ? 'auto' : 'pixelated', ...style }}
    />
  );
};

export default PhysicsOverlay;
