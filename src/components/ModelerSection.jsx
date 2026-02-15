import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import BuildingModeler3D from './BuildingModeler3D';
import MaterialInspector, { MaterialInspectorCompact } from './MaterialInspector';
import LiveArena from './LiveArena';
import { MATERIALS, CATEGORIES, getMaterialById } from '../data/materials';
import { exportBuildingToVoxels, prepareForTransmission, getVoxelSummary } from '../lib/voxelExporter';

// Tool definitions
const TOOLS = [
  { id: 'wall', name: 'Wall', icon: '🧱', description: 'Draw walls' },
  { id: 'room', name: 'Room', icon: '🏠', description: 'Draw rooms' },
  { id: 'door', name: 'Door', icon: '🚪', description: 'Place doors' },
  { id: 'window', name: 'Window', icon: '🪟', description: 'Place windows' },
  { id: 'erase', name: 'Erase', icon: '🗑️', description: 'Delete elements' },
];

// Default material for new walls
const DEFAULT_MATERIAL = 'gypsum_drywall_single';

// Sample starter walls for demo
const STARTER_WALLS = [
  // Outer walls (concrete block)
  { id: 'w1', start: { x: 2, z: 2 }, end: { x: 14, z: 2 }, floor: 1, materialId: 'concrete_block_8in' },
  { id: 'w2', start: { x: 14, z: 2 }, end: { x: 14, z: 14 }, floor: 1, materialId: 'concrete_block_8in' },
  { id: 'w3', start: { x: 14, z: 14 }, end: { x: 2, z: 14 }, floor: 1, materialId: 'concrete_block_8in' },
  { id: 'w4', start: { x: 2, z: 14 }, end: { x: 2, z: 2 }, floor: 1, materialId: 'concrete_block_8in' },
  // Interior partition (gypsum)
  { id: 'w5', start: { x: 8, z: 2 }, end: { x: 8, z: 10 }, floor: 1, materialId: 'gypsum_drywall_single' },
];

/**
 * Get materials grouped by category
 */
function getGroupedMaterials() {
  const grouped = {};
  CATEGORIES.forEach(cat => {
    grouped[cat.id] = {
      ...cat,
      materials: MATERIALS.filter(m => m.category === cat.id)
    };
  });
  return grouped;
}

/**
 * Material Picker Dropdown Component
 */
function MaterialPicker({ value, onChange, className = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const groupedMaterials = useMemo(() => getGroupedMaterials(), []);
  const selectedMaterial = getMaterialById(value) || { name: 'Select Material', color: '#E5E7EB', category: '' };
  const categoryInfo = CATEGORIES.find(c => c.id === selectedMaterial.category);
  
  return (
    <div className={`relative ${className}`}>
      {/* Selected Material Display */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-3 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors text-left"
      >
        <div 
          className="w-6 h-6 rounded border border-gray-300 flex-shrink-0"
          style={{ backgroundColor: selectedMaterial.color }}
        />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-gray-900 truncate">{selectedMaterial.name}</div>
          <div className="text-xs text-gray-500 truncate">{categoryInfo?.name || ''}</div>
        </div>
        <svg 
          className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      {/* Dropdown */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-80 overflow-y-auto">
            {Object.entries(groupedMaterials).map(([categoryId, category]) => {
              if (category.materials.length === 0) return null;
              return (
                <div key={categoryId}>
                  <div className="px-3 py-2 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide sticky top-0 flex items-center gap-2">
                    <span>{category.icon}</span>
                    <span>{category.name}</span>
                  </div>
                  {category.materials.map((material) => (
                    <button
                      key={material.id}
                      onClick={() => {
                        onChange(material.id);
                        setIsOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 hover:bg-blue-50 transition-colors ${
                        value === material.id ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div 
                        className="w-5 h-5 rounded border border-gray-300 flex-shrink-0"
                        style={{ backgroundColor: material.color }}
                      />
                      <span className="text-sm text-gray-700 truncate flex-1 text-left">{material.name}</span>
                      {value === material.id && (
                        <svg className="w-4 h-4 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Tool Button Component
 */
function ToolButton({ tool, isSelected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
        isSelected
          ? 'bg-gray-900 text-white shadow-md'
          : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300 hover:bg-gray-50'
      }`}
      title={tool.description}
    >
      <span className="text-base">{tool.icon}</span>
      <span className="hidden sm:inline">{tool.name}</span>
    </button>
  );
}

/**
 * Floor Selector Component
 */
function FloorSelector({ value, onChange, maxFloors = 3 }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-gray-600">Floor:</span>
      <div className="flex gap-1">
        {Array.from({ length: maxFloors }, (_, i) => i + 1).map((floor) => (
          <button
            key={floor}
            onClick={() => onChange(floor)}
            className={`w-8 h-8 rounded-lg font-semibold text-sm transition-all ${
              value === floor
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300'
            }`}
          >
            {floor}
          </button>
        ))}
      </div>
    </div>
  );
}

// WebSocket connection URL (configurable via env or default)
const WS_URL = typeof window !== 'undefined' 
  ? (window.__PHYSFORM_WS_URL__ || 'wss://demo.physform.ai/ws')
  : 'wss://demo.physform.ai/ws';

/**
 * Main ModelerSection Component
 */
export default function ModelerSection() {
  // State
  const [walls, setWalls] = useState(STARTER_WALLS);
  const [selectedWallId, setSelectedWallId] = useState(null);
  const [currentMaterial, setCurrentMaterial] = useState(DEFAULT_MATERIAL);
  const [currentTool, setCurrentTool] = useState('wall');
  const [currentFloor, setCurrentFloor] = useState(1);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  
  // Race/WebSocket state
  const [raceStatus, setRaceStatus] = useState('idle'); // idle, connecting, connected, racing, error
  const [raceError, setRaceError] = useState(null);
  const [raceResult, setRaceResult] = useState(null);
  const [showArena, setShowArena] = useState(false);
  const [raceBuildingData, setRaceBuildingData] = useState(null);
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  
  // Get selected wall's material
  const selectedWall = useMemo(() => 
    walls.find(w => w.id === selectedWallId),
    [walls, selectedWallId]
  );
  
  const inspectedMaterial = selectedWall?.materialId || null;
  
  // Check if building has enough walls for a race
  const canStartRace = walls.length >= 2;
  
  // Clean up WebSocket on unmount
  useEffect(() => {
    const ws = wsRef.current;
    const timeout = reconnectTimeoutRef.current;
    return () => {
      if (ws) {
        ws.close();
      }
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, []);
  
  // Handle WebSocket messages
  const handleWsMessage = useCallback((event) => {
    try {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case 'race_started':
          setRaceStatus('racing');
          setRaceResult(null);
          console.log('[PhysForm] Race started:', data);
          break;
          
        case 'race_progress':
          // Could update a progress indicator here
          console.log('[PhysForm] Race progress:', data);
          break;
          
        case 'race_complete':
          setRaceStatus('connected');
          setRaceResult(data.result);
          console.log('[PhysForm] Race complete:', data.result);
          break;
          
        case 'race_error':
          setRaceStatus('error');
          setRaceError(data.error || 'Race failed');
          console.error('[PhysForm] Race error:', data.error);
          break;
          
        case 'building_accepted':
          console.log('[PhysForm] Building accepted by server');
          break;
          
        default:
          console.log('[PhysForm] Unknown message type:', data.type);
      }
    } catch (err) {
      console.error('[PhysForm] Failed to parse WebSocket message:', err);
    }
  }, []);
  
  // Connect to WebSocket (reserved for future manual connection control)
  const _connectWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return Promise.resolve(wsRef.current);
    }
    
    return new Promise((resolve, reject) => {
      setRaceStatus('connecting');
      setRaceError(null);
      
      try {
        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;
        
        ws.onopen = () => {
          console.log('[PhysForm] WebSocket connected');
          setRaceStatus('connected');
          resolve(ws);
        };
        
        ws.onmessage = handleWsMessage;
        
        ws.onerror = (error) => {
          console.error('[PhysForm] WebSocket error:', error);
          setRaceStatus('error');
          setRaceError('Connection failed');
          reject(error);
        };
        
        ws.onclose = () => {
          console.log('[PhysForm] WebSocket closed');
          if (raceStatus === 'racing') {
            setRaceStatus('error');
            setRaceError('Connection lost during race');
          } else {
            setRaceStatus('idle');
          }
          wsRef.current = null;
        };
        
        // Timeout after 10 seconds
        setTimeout(() => {
          if (ws.readyState !== WebSocket.OPEN) {
            ws.close();
            setRaceStatus('error');
            setRaceError('Connection timeout');
            reject(new Error('Connection timeout'));
          }
        }, 10000);
        
      } catch (err) {
        setRaceStatus('error');
        setRaceError(err.message);
        reject(err);
      }
    });
  }, [handleWsMessage, raceStatus]);
  
  // Start a race
  const handleStartRace = useCallback(async () => {
    if (!canStartRace) {
      setRaceError('Add at least 2 walls to start a race');
      return;
    }
    
    try {
      // Export building to voxel format
      const voxelData = exportBuildingToVoxels(walls, currentFloor, 32);
      const summary = getVoxelSummary(voxelData);
      
      console.log('[PhysForm] Building exported:', summary);
      
      // Check if path is valid
      if (!summary.hasValidPath) {
        setRaceError('No valid path between start and goal. Try opening a gap in your walls.');
        return;
      }
      
      // Prepare building data for LiveArena
      const transmissionData = prepareForTransmission(voxelData);
      setRaceBuildingData({
        building: transmissionData.building,
        start: transmissionData.start,
        goal: transmissionData.goal,
        walls: walls, // Also pass wall data for 3D rendering
      });
      
      // Show the arena
      setShowArena(true);
      setRaceStatus('racing');
      setRaceResult(null);
      setRaceError(null);
      
    } catch (err) {
      console.error('[PhysForm] Failed to start race:', err);
      setRaceError(err.message || 'Failed to start race');
      setRaceStatus('error');
    }
  }, [walls, currentFloor, canStartRace]);
  
  // Handle race completion
  const handleRaceComplete = useCallback((result) => {
    setRaceResult(result);
    setRaceStatus('idle');
  }, []);
  
  // Close arena
  const handleCloseArena = useCallback(() => {
    setShowArena(false);
    setRaceBuildingData(null);
    setRaceStatus('idle');
  }, []);
  
  // Handlers
  const handleWallSelect = useCallback((wallId) => {
    setSelectedWallId(wallId);
    // On mobile, open inspector when selecting a wall
    if (wallId && window.innerWidth < 1024) {
      setMobileInspectorOpen(true);
    }
  }, []);
  
  const handleClearAll = useCallback(() => {
    setWalls([]);
    setSelectedWallId(null);
  }, []);
  
  const handleLoadDemo = useCallback(() => {
    setWalls(STARTER_WALLS);
    setSelectedWallId(null);
  }, []);
  
  return (
    <section id="modeler" className="py-20 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: '#FAFAFA' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Design buildings. See the physics.
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Place walls with real material assemblies. Every surface has RF loss, thermal resistance, 
            acoustic properties—11 physics channels derived from engineering standards.
          </p>
        </div>
        
        {/* Main Layout */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left: 3D Canvas */}
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              {/* 3D Modeler */}
              <BuildingModeler3D
                className="h-[400px] sm:h-[500px] lg:h-[600px]"
                walls={walls}
                onWallsChange={setWalls}
                selectedWallId={selectedWallId}
                onWallSelect={handleWallSelect}
                currentMaterial={currentMaterial}
                currentTool={currentTool}
                currentFloor={currentFloor}
              />
              
              {/* Bottom Toolbar */}
              <div className="px-4 py-4 border-t border-gray-100 bg-gray-50">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
                  {/* Tools */}
                  <div className="flex flex-wrap gap-2">
                    {TOOLS.map((tool) => (
                      <ToolButton
                        key={tool.id}
                        tool={tool}
                        isSelected={currentTool === tool.id}
                        onClick={() => setCurrentTool(tool.id)}
                      />
                    ))}
                  </div>
                  
                  {/* Floor & Actions */}
                  <div className="flex items-center gap-4">
                    <FloorSelector
                      value={currentFloor}
                      onChange={setCurrentFloor}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleLoadDemo}
                        className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        Load Demo
                      </button>
                      <button
                        onClick={handleClearAll}
                        className="px-3 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        Clear All
                      </button>
                      
                      {/* Race Button */}
                      <button
                        onClick={handleStartRace}
                        disabled={!canStartRace || raceStatus === 'racing' || raceStatus === 'connecting'}
                        className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all flex items-center gap-2 ${
                          !canStartRace || raceStatus === 'racing' || raceStatus === 'connecting'
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg'
                        }`}
                        title={!canStartRace ? 'Add at least 2 walls to start' : 'Start physics race simulation'}
                      >
                        {raceStatus === 'connecting' && (
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                        )}
                        {raceStatus === 'racing' && (
                          <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                          </span>
                        )}
                        {raceStatus === 'idle' && '🏁'}
                        {raceStatus === 'connected' && '🏁'}
                        {raceStatus === 'error' && '⚠️'}
                        {raceStatus === 'connecting' ? 'Connecting...' : 
                         raceStatus === 'racing' ? 'Racing...' : 
                         'Race!'}
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Race Error Message */}
                {raceError && (
                  <div className="mt-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                    <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm text-red-700">{raceError}</p>
                    <button 
                      onClick={() => setRaceError(null)}
                      className="ml-auto text-red-400 hover:text-red-600"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                )}
                
                {/* Race Result */}
                {raceResult && (
                  <div className="mt-3 px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🏆</span>
                      <div>
                        <p className="text-sm font-semibold text-green-800">Race Complete!</p>
                        <p className="text-xs text-green-600">
                          Winner: <span className="font-medium">{raceResult.winner || 'Robot A'}</span>
                          {raceResult.time && ` • Time: ${raceResult.time}s`}
                          {raceResult.rfSignalLoss && ` • RF Loss: ${raceResult.rfSignalLoss}dB`}
                        </p>
                      </div>
                      <button 
                        onClick={() => setRaceResult(null)}
                        className="ml-auto text-green-400 hover:text-green-600"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Right: Material Picker & Inspector (Desktop) */}
          <div className="hidden lg:flex flex-col w-80 gap-4">
            {/* Material Picker */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Wall Material
              </h3>
              <MaterialPicker
                value={currentMaterial}
                onChange={setCurrentMaterial}
              />
              <p className="text-xs text-gray-400 mt-2">
                Select a material for new walls
              </p>
            </div>
            
            {/* Divider */}
            <div className="flex items-center gap-2">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400 font-medium">INSPECTOR</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
            
            {/* Material Inspector */}
            <MaterialInspector
              materialId={inspectedMaterial}
              className="flex-1"
            />
          </div>
        </div>
        
        {/* Mobile: Material Picker (always visible) */}
        <div className="lg:hidden mt-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                Wall Material
              </h3>
              {inspectedMaterial && (
                <button
                  onClick={() => setMobileInspectorOpen(true)}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  View Details →
                </button>
              )}
            </div>
            <MaterialPicker
              value={currentMaterial}
              onChange={setCurrentMaterial}
            />
          </div>
          
          {/* Selected wall info */}
          {inspectedMaterial && (
            <div className="mt-3">
              <MaterialInspectorCompact materialId={inspectedMaterial} />
            </div>
          )}
        </div>
        
        {/* Mobile: Slide-up Inspector Panel */}
        {mobileInspectorOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setMobileInspectorOpen(false)}
            />
            
            {/* Panel */}
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl max-h-[80vh] overflow-y-auto animate-slide-up">
              {/* Handle */}
              <div className="sticky top-0 bg-white pt-3 pb-2 px-4 border-b border-gray-100">
                <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-3" />
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">Material Properties</h3>
                  <button
                    onClick={() => setMobileInspectorOpen(false)}
                    className="p-2 -mr-2 text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              
              {/* Content */}
              <div className="p-4">
                <MaterialInspector materialId={inspectedMaterial} />
              </div>
            </div>
          </div>
        )}
        
        {/* Footer Note */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-500">
            💡 <span className="font-medium">Tip:</span> Click a wall to inspect its physics properties. 
            All values derived from ASHRAE, ITU-R, and ASTM standards.
          </p>
        </div>
      </div>
      
      {/* Race Arena Modal */}
      {showArena && raceBuildingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-6xl mx-4 bg-gray-900 rounded-2xl overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
              <div>
                <h3 className="text-xl font-bold text-white">🏁 Robot Race</h3>
                <p className="text-sm text-gray-400">Physics-aware vs Geometry-only navigation</p>
              </div>
              <button
                onClick={handleCloseArena}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Arena */}
            <div className="p-6">
              <LiveArena
                building={raceBuildingData.building}
                start={raceBuildingData.start}
                goal={raceBuildingData.goal}
                onRaceComplete={handleRaceComplete}
                showDeadZones={true}
              />
            </div>
            
            {/* Result Banner */}
            {raceResult && (
              <div className="px-6 py-4 bg-gradient-to-r from-green-900/50 to-emerald-900/50 border-t border-green-700">
                <div className="flex items-center justify-between">
                  <div className="text-white">
                    <span className="font-bold text-green-400">
                      {raceResult.winner === 'physics' ? '🏆 Physics Robot Wins!' : 
                       raceResult.winner === 'baseline' ? '🤖 Baseline Robot Wins!' : '🤝 Tie!'}
                    </span>
                    <span className="ml-4 text-gray-300">
                      Physics: {raceResult.physics_drops || 0} drops | 
                      Baseline: {raceResult.baseline_drops || 0} drops
                    </span>
                  </div>
                  <button
                    onClick={handleCloseArena}
                    className="px-4 py-2 bg-white text-gray-900 font-medium rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Back to Editor
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Animation styles */}
      <style>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </section>
  );
}
