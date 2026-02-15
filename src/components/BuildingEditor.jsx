import { useState, useRef, useEffect, useCallback } from 'react';

// Material definitions with colors and properties
const MATERIALS = {
  0: { name: 'Air', color: 'transparent', displayColor: '#f8fafc', shortcut: '0' },
  1: { name: 'Concrete', color: '#4b5563', displayColor: '#4b5563', shortcut: '1' },
  2: { name: 'Brick', color: '#b45309', displayColor: '#b45309', shortcut: '2' },
  3: { name: 'Glass', color: '#0ea5e9', displayColor: '#0ea5e9', shortcut: '3' },
  4: { name: 'Gypsum', color: '#e5e7eb', displayColor: '#d1d5db', shortcut: '4' },
  5: { name: 'Metal', color: '#64748b', displayColor: '#64748b', shortcut: '5' },
};

const TOOLS = {
  WALL: 'wall',
  ROOM: 'room',
  ERASER: 'eraser',
};

// Grid configuration
const GRID_SIZE = 32;
const CELL_SIZE = 20; // pixels per cell
const CANVAS_WIDTH = GRID_SIZE * CELL_SIZE; // 640px
const CANVAS_HEIGHT = GRID_SIZE * CELL_SIZE; // 640px

// Create empty grid
const createEmptyGrid = () => 
  Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(0));

export default function BuildingEditor({ onGeometryChange, className = '' }) {
  const canvasRef = useRef(null);
  const [grid, setGrid] = useState(createEmptyGrid);
  const [selectedMaterial, setSelectedMaterial] = useState(1); // Default: concrete
  const [selectedTool, setSelectedTool] = useState(TOOLS.WALL);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastCell, setLastCell] = useState(null);
  const [roomCorners, setRoomCorners] = useState([]);
  const [hoveredCell, setHoveredCell] = useState(null);
  const [showGridLines, setShowGridLines] = useState(true);

  // Notify parent of geometry changes
  useEffect(() => {
    if (onGeometryChange) {
      onGeometryChange(grid);
    }
  }, [grid, onGeometryChange]);

  // Convert mouse position to grid cell
  const getCell = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = Math.floor((e.clientX - rect.left) * scaleX / CELL_SIZE);
    const y = Math.floor((e.clientY - rect.top) * scaleY / CELL_SIZE);
    
    if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
      return { x, y };
    }
    return null;
  }, []);

  // Draw line between two cells (Bresenham's algorithm)
  const drawLine = useCallback((x0, y0, x1, y1, materialId, currentGrid) => {
    const newGrid = currentGrid.map(row => [...row]);
    
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;

    let x = x0;
    let y = y0;

    while (true) {
      if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
        newGrid[y][x] = materialId;
      }
      
      if (x === x1 && y === y1) break;
      
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        x += sx;
      }
      if (e2 < dx) {
        err += dx;
        y += sy;
      }
    }
    
    return newGrid;
  }, []);

  // Fill polygon (room tool) - scanline algorithm
  const fillPolygon = useCallback((corners, materialId, currentGrid) => {
    if (corners.length < 3) return currentGrid;
    
    const newGrid = currentGrid.map(row => [...row]);
    
    // Find bounding box
    const minY = Math.min(...corners.map(c => c.y));
    const maxY = Math.max(...corners.map(c => c.y));
    
    // Scanline fill
    for (let y = minY; y <= maxY; y++) {
      const intersections = [];
      
      for (let i = 0; i < corners.length; i++) {
        const j = (i + 1) % corners.length;
        const y1 = corners[i].y;
        const y2 = corners[j].y;
        
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
          const x1 = corners[i].x;
          const x2 = corners[j].x;
          const x = x1 + (y - y1) / (y2 - y1) * (x2 - x1);
          intersections.push(Math.round(x));
        }
      }
      
      intersections.sort((a, b) => a - b);
      
      for (let i = 0; i < intersections.length; i += 2) {
        if (i + 1 < intersections.length) {
          for (let x = intersections[i]; x <= intersections[i + 1]; x++) {
            if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
              newGrid[y][x] = materialId;
            }
          }
        }
      }
    }
    
    // Also draw the outline
    for (let i = 0; i < corners.length; i++) {
      const j = (i + 1) % corners.length;
      const result = drawLine(
        corners[i].x, corners[i].y,
        corners[j].x, corners[j].y,
        materialId,
        newGrid
      );
      for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          if (result[y][x] !== currentGrid[y][x]) {
            newGrid[y][x] = result[y][x];
          }
        }
      }
    }
    
    return newGrid;
  }, [drawLine]);

  // Render the canvas
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Clear canvas with background
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw grid cells
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const materialId = grid[y][x];
        const material = MATERIALS[materialId];
        
        if (materialId !== 0) {
          ctx.fillStyle = material.displayColor;
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        }
      }
    }
    
    // Draw grid lines
    if (showGridLines) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
      ctx.lineWidth = 0.5;
      
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, CANVAS_HEIGHT);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(CANVAS_WIDTH, i * CELL_SIZE);
        ctx.stroke();
      }
    }
    
    // Draw room corners in progress
    if (selectedTool === TOOLS.ROOM && roomCorners.length > 0) {
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      
      // Draw lines between corners
      if (roomCorners.length > 1) {
        ctx.beginPath();
        ctx.moveTo(
          roomCorners[0].x * CELL_SIZE + CELL_SIZE / 2,
          roomCorners[0].y * CELL_SIZE + CELL_SIZE / 2
        );
        for (let i = 1; i < roomCorners.length; i++) {
          ctx.lineTo(
            roomCorners[i].x * CELL_SIZE + CELL_SIZE / 2,
            roomCorners[i].y * CELL_SIZE + CELL_SIZE / 2
          );
        }
        ctx.stroke();
      }
      
      // Draw corner points
      roomCorners.forEach((corner, i) => {
        ctx.beginPath();
        ctx.arc(
          corner.x * CELL_SIZE + CELL_SIZE / 2,
          corner.y * CELL_SIZE + CELL_SIZE / 2,
          6,
          0,
          Math.PI * 2
        );
        ctx.fill();
        
        // Number the corners
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          String(i + 1),
          corner.x * CELL_SIZE + CELL_SIZE / 2,
          corner.y * CELL_SIZE + CELL_SIZE / 2
        );
        ctx.fillStyle = '#fbbf24';
      });
      
      // Draw preview line to hovered cell
      if (hoveredCell && roomCorners.length > 0) {
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(
          roomCorners[roomCorners.length - 1].x * CELL_SIZE + CELL_SIZE / 2,
          roomCorners[roomCorners.length - 1].y * CELL_SIZE + CELL_SIZE / 2
        );
        ctx.lineTo(
          hoveredCell.x * CELL_SIZE + CELL_SIZE / 2,
          hoveredCell.y * CELL_SIZE + CELL_SIZE / 2
        );
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    
    // Draw hover highlight
    if (hoveredCell) {
      ctx.strokeStyle = selectedTool === TOOLS.ERASER ? '#ef4444' : '#3b82f6';
      ctx.lineWidth = 2;
      ctx.strokeRect(
        hoveredCell.x * CELL_SIZE + 1,
        hoveredCell.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      );
    }
  }, [grid, roomCorners, hoveredCell, selectedTool, showGridLines]);

  // Re-render when state changes
  useEffect(() => {
    render();
  }, [render]);

  // Mouse event handlers
  const handleMouseDown = useCallback((e) => {
    const cell = getCell(e);
    if (!cell) return;

    if (selectedTool === TOOLS.WALL) {
      setIsDrawing(true);
      setLastCell(cell);
      setGrid(prev => {
        const newGrid = prev.map(row => [...row]);
        newGrid[cell.y][cell.x] = selectedMaterial;
        return newGrid;
      });
    } else if (selectedTool === TOOLS.ERASER) {
      setIsDrawing(true);
      setLastCell(cell);
      setGrid(prev => {
        const newGrid = prev.map(row => [...row]);
        newGrid[cell.y][cell.x] = 0;
        return newGrid;
      });
    } else if (selectedTool === TOOLS.ROOM) {
      // Check if clicking near first corner to close the polygon
      if (roomCorners.length >= 3) {
        const first = roomCorners[0];
        const dist = Math.sqrt(
          Math.pow(cell.x - first.x, 2) + Math.pow(cell.y - first.y, 2)
        );
        if (dist < 2) {
          // Close and fill the polygon
          setGrid(prev => fillPolygon(roomCorners, selectedMaterial, prev));
          setRoomCorners([]);
          return;
        }
      }
      setRoomCorners(prev => [...prev, cell]);
    }
  }, [selectedTool, selectedMaterial, getCell, roomCorners, fillPolygon]);

  const handleMouseMove = useCallback((e) => {
    const cell = getCell(e);
    setHoveredCell(cell);

    if (!cell || !isDrawing) return;

    if (selectedTool === TOOLS.WALL && lastCell) {
      setGrid(prev => drawLine(lastCell.x, lastCell.y, cell.x, cell.y, selectedMaterial, prev));
      setLastCell(cell);
    } else if (selectedTool === TOOLS.ERASER && lastCell) {
      setGrid(prev => drawLine(lastCell.x, lastCell.y, cell.x, cell.y, 0, prev));
      setLastCell(cell);
    }
  }, [isDrawing, selectedTool, selectedMaterial, lastCell, getCell, drawLine]);

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false);
    setLastCell(null);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsDrawing(false);
    setLastCell(null);
    setHoveredCell(null);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Material shortcuts
      const materialId = parseInt(e.key);
      if (!isNaN(materialId) && materialId >= 0 && materialId <= 5) {
        setSelectedMaterial(materialId);
        if (materialId === 0) {
          setSelectedTool(TOOLS.ERASER);
        } else {
          setSelectedTool(TOOLS.WALL);
        }
      }
      
      // Tool shortcuts
      if (e.key === 'w' || e.key === 'W') setSelectedTool(TOOLS.WALL);
      if (e.key === 'r' || e.key === 'R') setSelectedTool(TOOLS.ROOM);
      if (e.key === 'e' || e.key === 'E') setSelectedTool(TOOLS.ERASER);
      if (e.key === 'Escape') setRoomCorners([]);
      if (e.key === 'g' || e.key === 'G') setShowGridLines(prev => !prev);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Clear all
  const handleClear = useCallback(() => {
    setGrid(createEmptyGrid());
    setRoomCorners([]);
  }, []);

  // Export geometry
  const handleExport = useCallback(() => {
    const json = JSON.stringify(grid);
    navigator.clipboard.writeText(json).then(() => {
      // Could show a toast notification here
    });
    return grid;
  }, [grid]);

  // Calculate statistics
  const stats = grid.flat().reduce((acc, val) => {
    acc[val] = (acc[val] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          Building Editor
        </h3>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span>{GRID_SIZE}×{GRID_SIZE} grid</span>
          <span className="text-slate-600">|</span>
          <span>0.5m per cell</span>
        </div>
      </div>

      <div className="flex gap-4">
        {/* Canvas */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="rounded-lg border border-slate-700 cursor-crosshair bg-slate-900"
            style={{ width: 600, height: 600 }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
          />
          
          {/* Coordinate display */}
          {hoveredCell && (
            <div className="absolute bottom-2 left-2 bg-slate-900/90 px-2 py-1 rounded text-xs text-slate-300 font-mono">
              ({hoveredCell.x}, {hoveredCell.y})
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4 w-56">
          {/* Tools */}
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Tools</div>
            <div className="flex gap-1">
              <button
                onClick={() => setSelectedTool(TOOLS.WALL)}
                className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                  selectedTool === TOOLS.WALL
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
                title="Wall Tool (W)"
              >
                <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <button
                onClick={() => setSelectedTool(TOOLS.ROOM)}
                className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                  selectedTool === TOOLS.ROOM
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
                title="Room Tool (R)"
              >
                <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
                </svg>
              </button>
              <button
                onClick={() => setSelectedTool(TOOLS.ERASER)}
                className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                  selectedTool === TOOLS.ERASER
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
                title="Eraser (E)"
              >
                <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
            {selectedTool === TOOLS.ROOM && roomCorners.length > 0 && (
              <div className="mt-2 text-xs text-amber-400">
                {roomCorners.length} corner{roomCorners.length !== 1 ? 's' : ''} placed
                {roomCorners.length >= 3 && ' — click near first to close'}
              </div>
            )}
          </div>

          {/* Materials */}
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Materials</div>
            <div className="space-y-1">
              {Object.entries(MATERIALS).slice(1).map(([id, material]) => (
                <button
                  key={id}
                  onClick={() => {
                    setSelectedMaterial(parseInt(id));
                    if (selectedTool === TOOLS.ERASER) setSelectedTool(TOOLS.WALL);
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-all ${
                    selectedMaterial === parseInt(id) && selectedTool !== TOOLS.ERASER
                      ? 'bg-slate-600 ring-2 ring-blue-500'
                      : 'bg-slate-700/50 hover:bg-slate-700'
                  }`}
                >
                  <div
                    className="w-4 h-4 rounded-sm border border-slate-500"
                    style={{ backgroundColor: material.displayColor }}
                  />
                  <span className="text-slate-300 flex-1 text-left">{material.name}</span>
                  <span className="text-slate-500 text-xs">{id}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Statistics */}
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Coverage</div>
            <div className="space-y-1">
              {Object.entries(MATERIALS).slice(1).map(([id, material]) => {
                const count = stats[parseInt(id)] || 0;
                const percent = (count / (GRID_SIZE * GRID_SIZE) * 100).toFixed(1);
                return count > 0 ? (
                  <div key={id} className="flex items-center gap-2 text-xs">
                    <div
                      className="w-2 h-2 rounded-sm"
                      style={{ backgroundColor: material.displayColor }}
                    />
                    <span className="text-slate-400 flex-1">{material.name}</span>
                    <span className="text-slate-500">{percent}%</span>
                  </div>
                ) : null;
              })}
              {Object.values(stats).filter((_, i) => i > 0).every(v => !v) && (
                <div className="text-xs text-slate-500 italic">No materials placed</div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-auto">
            <button
              onClick={handleClear}
              className="flex-1 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-md text-sm font-medium transition-colors"
            >
              Clear All
            </button>
            <button
              onClick={handleExport}
              className="flex-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md text-sm font-medium transition-colors"
            >
              Copy Grid
            </button>
          </div>

          {/* Keyboard shortcuts */}
          <div className="text-xs text-slate-500 space-y-0.5">
            <div className="font-medium text-slate-400 mb-1">Shortcuts</div>
            <div><kbd className="px-1 bg-slate-700 rounded">W</kbd> Wall • <kbd className="px-1 bg-slate-700 rounded">R</kbd> Room • <kbd className="px-1 bg-slate-700 rounded">E</kbd> Eraser</div>
            <div><kbd className="px-1 bg-slate-700 rounded">1-5</kbd> Materials • <kbd className="px-1 bg-slate-700 rounded">G</kbd> Grid</div>
            <div><kbd className="px-1 bg-slate-700 rounded">Esc</kbd> Cancel room</div>
          </div>
        </div>
      </div>
    </div>
  );
}
