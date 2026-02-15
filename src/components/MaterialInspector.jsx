import React, { useState, useMemo } from 'react';
import { PHYSICS_CHANNELS, CATEGORIES, MATERIALS } from '../data/materials';

/**
 * MaterialInspector - Displays all 11 physics channels for a material assembly
 * 
 * Features:
 * - Header with material name, category badge, layer visualization
 * - Collapsible physics channel sections (RF, Thermal, Acoustic, Surface)
 * - Visual value bars with color coding
 * - Tooltips for each channel
 * - Optional comparison mode
 */

// Convert array-based PHYSICS_CHANNELS to lookup object
const CHANNELS_MAP = PHYSICS_CHANNELS.reduce((acc, ch) => {
  acc[ch.id] = ch;
  return acc;
}, {});

// Physics channel categories for grouping
const PHYSICS_CATEGORIES = {
  electromagnetic: {
    id: 'electromagnetic',
    name: 'RF / Wireless',
    icon: '📡',
    description: 'Radio frequency propagation',
    channels: ['rf_penetration_loss', 'rf_reflection_loss'],
    colorScale: 'red', // higher = worse
  },
  thermal: {
    id: 'thermal',
    name: 'Thermal',
    icon: '🌡️',
    description: 'Heat transfer and insulation',
    channels: ['thermal_conductivity', 'thermal_r_value', 'specific_heat'],
    colorScale: 'neutral',
  },
  acoustic: {
    id: 'acoustic',
    name: 'Acoustic',
    icon: '🔊',
    description: 'Sound transmission and absorption',
    channels: ['acoustic_transmission_loss', 'acoustic_absorption'],
    colorScale: 'green', // higher = better
  },
  mechanical: {
    id: 'mechanical',
    name: 'Surface / Friction',
    icon: '🦶',
    description: 'Friction and surface properties',
    channels: ['friction_static', 'friction_dynamic'],
    colorScale: 'green',
  },
  physical: {
    id: 'physical',
    name: 'Physical',
    icon: '⚖️',
    description: 'Physical properties',
    channels: ['density'],
    colorScale: 'neutral',
  },
  hygrothermal: {
    id: 'hygrothermal',
    name: 'Moisture',
    icon: '💧',
    description: 'Moisture transport',
    channels: ['moisture_permeability'],
    colorScale: 'neutral',
  },
};

// Determine color scale for a channel
const getChannelColorScale = (channelId) => {
  // Higher is worse (red scale)
  if (['rf_penetration_loss', 'rf_reflection_loss', 'thermal_conductivity'].includes(channelId)) {
    return 'red';
  }
  // Higher is better (green scale)
  if (['thermal_r_value', 'acoustic_transmission_loss', 'acoustic_absorption', 'friction_static', 'friction_dynamic'].includes(channelId)) {
    return 'green';
  }
  // Neutral (context dependent)
  return 'neutral';
};

// Icons as SVG components
const Icons = {
  ChevronDown: ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  ),
  ChevronUp: ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
    </svg>
  ),
  Pin: ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
    </svg>
  ),
  PinFilled: ({ className }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
    </svg>
  ),
  Info: ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  X: ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
};

/**
 * Tooltip component with hover state
 */
const Tooltip = ({ children, content }) => {
  const [isVisible, setIsVisible] = useState(false);
  
  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
      >
        {children}
      </div>
      {isVisible && content && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg max-w-xs whitespace-normal">
          {content}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1">
            <div className="border-4 border-transparent border-t-gray-900" />
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Layer visualization - shows material assembly layers
 */
const LayerVisualization = ({ layers, layerData: _layerData }) => {
  if (!layers || layers.length === 0) return null;
  
  // Simple color mapping for layer types
  const layerColors = {
    brick: '#B91C1C',
    concrete: '#6B7280',
    cmu: '#9CA3AF',
    gypsum: '#F5F5F4',
    drywall: '#F5F5F4',
    insulation: '#FDE68A',
    steel_stud: '#4B5563',
    wood_stud: '#B45309',
    air_gap: '#E0F2FE',
    sheathing: '#A16207',
    glass: '#93C5FD',
    metal: '#94A3B8',
    carpet: '#78716C',
    acoustic: '#A5B4FC',
    membrane: '#374151',
    default: '#D1D5DB',
  };
  
  const getLayerColor = (layerName) => {
    const name = layerName.toLowerCase();
    for (const [key, color] of Object.entries(layerColors)) {
      if (name.includes(key)) return color;
    }
    return layerColors.default;
  };
  
  return (
    <div className="flex items-center gap-0.5 h-6 rounded overflow-hidden border border-gray-200">
      {layers.map((layer, idx) => (
        <Tooltip key={idx} content={typeof layer === 'string' ? layer : layer.material}>
          <div
            className="h-full min-w-[8px] cursor-help flex-1"
            style={{
              backgroundColor: typeof layer === 'string' ? getLayerColor(layer) : (layer.color || getLayerColor(layer.material)),
            }}
          />
        </Tooltip>
      ))}
    </div>
  );
};

/**
 * Value bar with color coding
 */
const ValueBar = ({ value, min, max, colorScale, comparison }) => {
  // Normalize value to 0-1 range
  const normalizedValue = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const percentWidth = normalizedValue * 100;
  
  // Determine color based on scale type
  const getColor = (normalized) => {
    if (colorScale === 'red') {
      // Higher is worse (e.g., RF loss)
      if (normalized < 0.33) return '#22C55E'; // green
      if (normalized < 0.66) return '#EAB308'; // yellow
      return '#EF4444'; // red
    } else if (colorScale === 'green') {
      // Higher is better (e.g., insulation)
      if (normalized < 0.33) return '#EF4444'; // red
      if (normalized < 0.66) return '#EAB308'; // yellow
      return '#22C55E'; // green
    } else {
      // Neutral - use blue accent
      return '#3B82F6';
    }
  };
  
  const barColor = getColor(normalizedValue);
  
  // Comparison indicator
  let comparisonNormalized = null;
  if (comparison !== undefined && comparison !== null) {
    comparisonNormalized = Math.max(0, Math.min(1, (comparison - min) / (max - min)));
  }
  
  return (
    <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
      {/* Main value bar */}
      <div
        className="absolute h-full rounded-full transition-all duration-300"
        style={{
          width: `${percentWidth}%`,
          backgroundColor: barColor,
        }}
      />
      {/* Comparison marker */}
      {comparisonNormalized !== null && (
        <div
          className="absolute h-full w-0.5 bg-gray-800 transition-all duration-300"
          style={{
            left: `${comparisonNormalized * 100}%`,
          }}
        />
      )}
    </div>
  );
};

/**
 * Single channel display row
 */
const ChannelRow = ({ channelId, value, comparisonValue }) => {
  const channel = CHANNELS_MAP[channelId];
  if (!channel) return null;
  
  const colorScale = getChannelColorScale(channelId);
  
  // Format value for display
  const formatValue = (val, _unit) => {
    if (val === undefined || val === null) return '—';
    
    // Handle very small or very large numbers
    if (Math.abs(val) < 0.01 && val !== 0) {
      return val.toExponential(1);
    }
    if (Math.abs(val) >= 1000) {
      return val.toLocaleString(undefined, { maximumFractionDigits: 0 });
    }
    if (Math.abs(val) >= 100) {
      return val.toFixed(0);
    }
    if (Math.abs(val) >= 10) {
      return val.toFixed(1);
    }
    return val.toFixed(2);
  };
  
  const formattedValue = formatValue(value, channel.unit);
  const formattedComparison = comparisonValue !== undefined ? formatValue(comparisonValue, channel.unit) : null;
  
  // Calculate difference for comparison
  let diffIndicator = null;
  if (comparisonValue !== undefined && value !== undefined) {
    const diff = value - comparisonValue;
    const diffPercent = comparisonValue !== 0 ? ((diff / comparisonValue) * 100).toFixed(0) : '—';
    const isBetter = (colorScale === 'red' && diff < 0) || (colorScale === 'green' && diff > 0);
    const isWorse = (colorScale === 'red' && diff > 0) || (colorScale === 'green' && diff < 0);
    
    if (Math.abs(diff) > 0.01) {
      diffIndicator = (
        <span className={`text-xs ml-1 ${isWorse ? 'text-red-500' : isBetter ? 'text-green-500' : 'text-gray-500'}`}>
          {diff > 0 ? '+' : ''}{diffPercent}%
        </span>
      );
    }
  }
  
  // Get short name from full name
  const shortName = channel.name.replace('Sound ', '').replace('Thermal ', '').replace('Moisture ', '').replace(' Coefficient', '').replace(' Capacity', '');
  
  return (
    <div className="py-2.5 border-b border-gray-100 last:border-b-0">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900">{shortName}</span>
          <Tooltip content={channel.description}>
            <Icons.Info className="w-3.5 h-3.5 text-gray-400 cursor-help" />
          </Tooltip>
        </div>
        <div className="flex items-center gap-2">
          {formattedComparison && (
            <span className="text-xs text-gray-400 font-mono">{formattedComparison}</span>
          )}
          <span className="text-sm font-semibold text-gray-900 font-mono min-w-[55px] text-right">
            {formattedValue}
          </span>
          <span className="text-xs text-gray-500 min-w-[40px]">{channel.unit}</span>
          {diffIndicator}
        </div>
      </div>
      <ValueBar
        value={value}
        min={channel.min}
        max={channel.max}
        colorScale={colorScale}
        comparison={comparisonValue}
      />
    </div>
  );
};

/**
 * Collapsible section for channel categories
 */
const CategorySection = ({ categoryId: _categoryId, category, physicsData, comparisonData, defaultExpanded = true }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  
  if (!category) return null;
  
  // Filter to only channels that have data
  const activeChannels = category.channels.filter(ch => physicsData?.[ch] !== undefined);
  if (activeChannels.length === 0) return null;
  
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden mb-3 last:mb-0">
      {/* Section header */}
      <button
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">{category.icon}</span>
          <span className="font-semibold text-gray-900">{category.name}</span>
          <span className="text-xs text-gray-500">({activeChannels.length})</span>
        </div>
        {isExpanded ? (
          <Icons.ChevronUp className="w-4 h-4 text-gray-500" />
        ) : (
          <Icons.ChevronDown className="w-4 h-4 text-gray-500" />
        )}
      </button>
      
      {/* Section content */}
      {isExpanded && (
        <div className="px-4 py-2 bg-white">
          {activeChannels.map(channelId => (
            <ChannelRow
              key={channelId}
              channelId={channelId}
              value={physicsData?.[channelId]}
              comparisonValue={comparisonData?.[channelId]}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/**
 * Main MaterialInspector component
 */
const MaterialInspector = ({ 
  material, 
  comparisonMaterial,
  onPin,
  onUnpin,
  isPinned = false,
  className = '',
}) => {
  // Handle missing material
  if (!material) {
    return (
      <div className={`bg-white border border-gray-200 rounded-xl p-6 ${className}`}>
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-3">📦</div>
          <p className="text-sm">Select a material to inspect</p>
        </div>
      </div>
    );
  }
  
  // Find category info
  const categoryInfo = CATEGORIES?.find(c => c.id === material.category);
  
  // Get category color
  const getCategoryColor = (categoryId) => {
    const colors = {
      walls: '#6B7280',
      partitions: '#8B5CF6',
      floors: '#059669',
      ceilings: '#3B82F6',
      doors: '#F59E0B',
      windows: '#06B6D4',
      special: '#EC4899',
    };
    return colors[categoryId] || '#6B7280';
  };
  
  return (
    <div className={`bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm ${className}`}>
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="text-lg font-bold text-gray-900">{material.name}</h3>
              {categoryInfo && (
                <span 
                  className="px-2 py-0.5 text-xs font-medium rounded-full text-white"
                  style={{ backgroundColor: getCategoryColor(material.category) }}
                >
                  {categoryInfo.name}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500">
              {material.layers?.length || 0} layer{material.layers?.length !== 1 ? 's' : ''} • 
              {material.thickness ? ` ${(material.thickness * 1000).toFixed(0)}mm thick` : ''}
            </p>
          </div>
          
          {/* Pin button */}
          {(onPin || onUnpin) && (
            <button
              className={`p-2 rounded-lg transition-colors ${
                isPinned 
                  ? 'text-blue-600 bg-blue-50 hover:bg-blue-100' 
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
              onClick={() => isPinned ? onUnpin?.() : onPin?.(material)}
              title={isPinned ? 'Unpin material' : 'Pin for comparison'}
            >
              {isPinned ? (
                <Icons.PinFilled className="w-5 h-5" />
              ) : (
                <Icons.Pin className="w-5 h-5" />
              )}
            </button>
          )}
        </div>
        
        {/* Layer visualization */}
        {material.layers && material.layers.length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-1.5">Layer Assembly</p>
            <LayerVisualization layers={material.layers} />
            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
              {material.layers.slice(0, 6).map((layer, idx) => {
                const layerName = typeof layer === 'string' ? layer.replace(/_/g, ' ') : layer.material;
                return (
                  <div key={idx} className="flex items-center gap-1.5 text-xs text-gray-600 capitalize">
                    <span>•</span>
                    <span>{layerName}</span>
                  </div>
                );
              })}
              {material.layers.length > 6 && (
                <span className="text-xs text-gray-400">+{material.layers.length - 6} more</span>
              )}
            </div>
          </div>
        )}
        
        {/* Description */}
        {material.description && (
          <p className="mt-3 text-xs text-gray-600 leading-relaxed">{material.description}</p>
        )}
        
        {/* Comparison indicator */}
        {comparisonMaterial && (
          <div className="mt-3 flex items-center justify-between p-2 bg-gray-100 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-0.5 h-4 bg-gray-800 rounded-full" />
              <span className="text-xs text-gray-600">
                Comparing to: <strong>{comparisonMaterial.name}</strong>
              </span>
            </div>
            {onUnpin && (
              <button
                className="p-1 text-gray-400 hover:text-gray-600"
                onClick={onUnpin}
              >
                <Icons.X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
      
      {/* Physics channels by category */}
      <div className="p-4">
        {Object.entries(PHYSICS_CATEGORIES).map(([catId, cat]) => (
          <CategorySection
            key={catId}
            categoryId={catId}
            category={cat}
            physicsData={material.physics}
            comparisonData={comparisonMaterial?.physics}
            defaultExpanded={['electromagnetic', 'thermal', 'acoustic'].includes(catId)}
          />
        ))}
      </div>
      
      {/* Footer */}
      <div className="px-5 py-3 bg-gray-50 border-t border-gray-200">
        <p className="text-xs text-gray-500">
          <strong>Legend:</strong>{' '}
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500" /> good
          </span>{' '}
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-yellow-500" /> moderate
          </span>{' '}
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500" /> poor
          </span>{' '}
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-500" /> neutral
          </span>
        </p>
      </div>
    </div>
  );
};

/**
 * Standalone comparison panel wrapper
 * Shows two materials side by side
 */
export const MaterialComparisonPanel = ({ 
  materialA, 
  materialB, 
  onClearA, 
  onClearB,
  className = '' 
}) => {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${className}`}>
      <div className="relative">
        {materialA && onClearA && (
          <button
            className="absolute top-2 right-2 z-10 p-1.5 bg-white rounded-full shadow border border-gray-200 text-gray-400 hover:text-gray-600"
            onClick={onClearA}
          >
            <Icons.X className="w-4 h-4" />
          </button>
        )}
        <MaterialInspector
          material={materialA}
          comparisonMaterial={materialB}
        />
      </div>
      <div className="relative">
        {materialB && onClearB && (
          <button
            className="absolute top-2 right-2 z-10 p-1.5 bg-white rounded-full shadow border border-gray-200 text-gray-400 hover:text-gray-600"
            onClick={onClearB}
          >
            <Icons.X className="w-4 h-4" />
          </button>
        )}
        <MaterialInspector
          material={materialB}
          comparisonMaterial={materialA}
        />
      </div>
    </div>
  );
};

/**
 * Compact inspector for sidebar use - takes materialId and looks up material
 */
export const MaterialInspectorCompact = ({ materialId, className = '' }) => {
  // Find material from MATERIALS array
  const material = useMemo(() => {
    if (!materialId || !MATERIALS) return null;
    return Array.isArray(MATERIALS) 
      ? MATERIALS.find(m => m.id === materialId)
      : MATERIALS[materialId];
  }, [materialId]);
  
  if (!material) {
    return (
      <div className={`bg-gray-50 rounded-lg p-3 ${className}`}>
        <div className="text-sm text-gray-500">No material selected</div>
      </div>
    );
  }
  
  // Get key physics values
  const keyChannels = ['rf_penetration_loss', 'thermal_r_value', 'acoustic_transmission_loss'];
  
  return (
    <div className={`bg-gray-50 border border-gray-200 rounded-lg overflow-hidden ${className}`}>
      {/* Header */}
      <div className="px-3 py-2 bg-white border-b border-gray-100">
        <h4 className="text-sm font-semibold text-gray-900 truncate">{material.name}</h4>
        <p className="text-xs text-gray-500">
          {material.layers?.length || 0} layers • {material.thickness ? `${(material.thickness * 1000).toFixed(0)}mm` : '—'}
        </p>
      </div>
      
      {/* Key values grid */}
      <div className="p-3 grid grid-cols-3 gap-2">
        {keyChannels.map(channelId => {
          const channel = CHANNELS_MAP[channelId];
          const value = material.physics?.[channelId];
          if (!channel || value === undefined) return null;
          
          const normalized = Math.max(0, Math.min(1, (value - channel.min) / (channel.max - channel.min)));
          const colorScale = getChannelColorScale(channelId);
          const getColor = (n) => {
            if (colorScale === 'red') {
              return n < 0.33 ? '#22C55E' : n < 0.66 ? '#EAB308' : '#EF4444';
            } else if (colorScale === 'green') {
              return n < 0.33 ? '#EF4444' : n < 0.66 ? '#EAB308' : '#22C55E';
            }
            return '#3B82F6';
          };
          
          const shortLabels = {
            rf_penetration_loss: 'RF',
            thermal_r_value: 'R-val',
            acoustic_transmission_loss: 'STC',
          };
          
          return (
            <div key={channelId} className="text-center">
              <div className="text-xs text-gray-500 mb-1">{shortLabels[channelId] || channelId}</div>
              <div 
                className="text-sm font-bold"
                style={{ color: getColor(normalized) }}
              >
                {typeof value === 'number' ? value.toFixed(1) : value}
              </div>
              <div className="text-[10px] text-gray-400">{channel.unit}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MaterialInspector;
