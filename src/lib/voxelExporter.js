/**
 * PhysForm Voxel Exporter
 * 
 * Converts BuildingModeler3D wall data to a voxel grid format
 * for the physics simulation backend.
 * 
 * @version 1.0.0
 */

import { MATERIALS } from '../data/materials';

// Grid configuration matching the backend expectations
const DEFAULT_GRID_SIZE = 32;  // 32x32 grid
const DEFAULT_HEIGHT = 8;      // 8 voxel layers (for ~3 floors)
const VOXELS_PER_FLOOR = 3;    // Each floor takes 3 voxel layers
const WALL_THICKNESS_VOXELS = 1; // Wall thickness in voxels

// Scale factor: BuildingModeler3D uses 16x16, we export 32x32
const MODELER_GRID_SIZE = 16;
const SCALE_FACTOR = DEFAULT_GRID_SIZE / MODELER_GRID_SIZE;

/**
 * Create material ID mapping from the materials database
 * Maps material IDs (strings) to numeric indices for the voxel grid
 */
export function createMaterialMap() {
  const materialMap = { 0: 'air' }; // 0 is always air/empty
  const idToIndex = { air: 0 };
  
  // Assign numeric IDs to each material
  MATERIALS.forEach((material, index) => {
    const numericId = index + 1; // Start from 1 (0 is air)
    materialMap[numericId] = material.id;
    idToIndex[material.id] = numericId;
  });
  
  return { materialMap, idToIndex };
}

/**
 * Create an empty 3D voxel grid
 * @param {number} sizeX - Grid size in X dimension
 * @param {number} sizeY - Grid size in Y dimension (vertical/height)
 * @param {number} sizeZ - Grid size in Z dimension
 * @returns {number[][][]} 3D array filled with zeros (air)
 */
function createEmptyGrid(sizeX, sizeY, sizeZ) {
  const grid = [];
  for (let x = 0; x < sizeX; x++) {
    grid[x] = [];
    for (let y = 0; y < sizeY; y++) {
      grid[x][y] = new Array(sizeZ).fill(0);
    }
  }
  return grid;
}

/**
 * Rasterize a line segment into grid cells using Bresenham's algorithm
 * @param {number} x0 - Start X
 * @param {number} z0 - Start Z
 * @param {number} x1 - End X
 * @param {number} z1 - End Z
 * @returns {Array<{x: number, z: number}>} Array of grid cells the line passes through
 */
function rasterizeLine(x0, z0, x1, z1) {
  const cells = [];
  
  const dx = Math.abs(x1 - x0);
  const dz = Math.abs(z1 - z0);
  const sx = x0 < x1 ? 1 : -1;
  const sz = z0 < z1 ? 1 : -1;
  let err = dx - dz;
  
  let x = x0;
  let z = z0;
  
  while (true) {
    cells.push({ x, z });
    
    if (x === x1 && z === z1) break;
    
    const e2 = 2 * err;
    if (e2 > -dz) {
      err -= dz;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      z += sz;
    }
  }
  
  return cells;
}

/**
 * Add wall thickness to a line of cells
 * @param {Array<{x: number, z: number}>} cells - Line cells
 * @param {number} thickness - Thickness in voxels
 * @returns {Array<{x: number, z: number}>} Expanded cells with thickness
 */
function addWallThickness(cells, thickness) {
  if (thickness <= 1 || cells.length < 2) {
    return cells;
  }
  
  const expanded = new Set();
  
  cells.forEach(cell => {
    // Add the cell itself
    expanded.add(`${cell.x},${cell.z}`);
    
    // Add neighboring cells for thickness
    for (let dx = -Math.floor(thickness / 2); dx <= Math.floor(thickness / 2); dx++) {
      for (let dz = -Math.floor(thickness / 2); dz <= Math.floor(thickness / 2); dz++) {
        expanded.add(`${cell.x + dx},${cell.z + dz}`);
      }
    }
  });
  
  return Array.from(expanded).map(key => {
    const [x, z] = key.split(',').map(Number);
    return { x, z };
  });
}

/**
 * Convert a wall from modeler coordinates to voxel grid coordinates
 * @param {Object} wall - Wall object from BuildingModeler3D
 * @param {number} gridSize - Target grid size
 * @returns {Object} Scaled wall coordinates
 */
function scaleWallToGrid(wall, _gridSize) {
  return {
    start: {
      x: Math.round(wall.start.x * SCALE_FACTOR),
      z: Math.round(wall.start.z * SCALE_FACTOR)
    },
    end: {
      x: Math.round(wall.end.x * SCALE_FACTOR),
      z: Math.round(wall.end.z * SCALE_FACTOR)
    },
    floor: wall.floor,
    materialId: wall.materialId
  };
}

/**
 * Get the Y voxel range for a floor
 * @param {number} floor - Floor number (1-indexed)
 * @param {number} voxelsPerFloor - Voxels per floor
 * @returns {{minY: number, maxY: number}} Y range
 */
function getFloorYRange(floor, voxelsPerFloor = VOXELS_PER_FLOOR) {
  const minY = (floor - 1) * voxelsPerFloor;
  const maxY = floor * voxelsPerFloor - 1;
  return { minY, maxY };
}

/**
 * Main export function: Convert building walls to voxel grid
 * 
 * @param {Array} walls - Array of wall objects from BuildingModeler3D
 * @param {number} floors - Number of floors (default 3)
 * @param {number} gridSize - Grid size (default 32)
 * @returns {Object} Voxel data for the backend
 */
export function exportBuildingToVoxels(walls, floors = 3, gridSize = DEFAULT_GRID_SIZE) {
  const height = floors * VOXELS_PER_FLOOR;
  
  // Create empty grid
  const grid = createEmptyGrid(gridSize, height, gridSize);
  
  // Create material mappings
  const { materialMap, idToIndex } = createMaterialMap();
  
  // Track bounds
  let minX = gridSize, maxX = 0;
  let minZ = gridSize, maxZ = 0;
  let maxFloor = 0;
  
  // Process each wall
  walls.forEach(wall => {
    // Scale wall to grid coordinates
    const scaledWall = scaleWallToGrid(wall, gridSize);
    
    // Get material ID
    const materialId = idToIndex[wall.materialId] || idToIndex['concrete_block_8in'] || 1;
    
    // Rasterize the wall line
    const cells = rasterizeLine(
      Math.min(Math.max(scaledWall.start.x, 0), gridSize - 1),
      Math.min(Math.max(scaledWall.start.z, 0), gridSize - 1),
      Math.min(Math.max(scaledWall.end.x, 0), gridSize - 1),
      Math.min(Math.max(scaledWall.end.z, 0), gridSize - 1)
    );
    
    // Add wall thickness
    const thickCells = addWallThickness(cells, WALL_THICKNESS_VOXELS);
    
    // Get Y range for this floor
    const { minY, maxY } = getFloorYRange(wall.floor);
    
    // Place voxels
    thickCells.forEach(cell => {
      if (cell.x >= 0 && cell.x < gridSize && cell.z >= 0 && cell.z < gridSize) {
        for (let y = minY; y <= Math.min(maxY, height - 1); y++) {
          grid[cell.x][y][cell.z] = materialId;
        }
        
        // Update bounds
        minX = Math.min(minX, cell.x);
        maxX = Math.max(maxX, cell.x);
        minZ = Math.min(minZ, cell.z);
        maxZ = Math.max(maxZ, cell.z);
      }
    });
    
    maxFloor = Math.max(maxFloor, wall.floor);
  });
  
  // Find valid start and goal positions
  const { start, goal } = findValidStartGoal(grid, gridSize, height);
  
  return {
    building: grid,
    materialMap,
    start,
    goal,
    bounds: {
      minX: walls.length > 0 ? minX : 0,
      maxX: walls.length > 0 ? maxX : gridSize - 1,
      minY: 0,
      maxY: height - 1,
      minZ: walls.length > 0 ? minZ : 0,
      maxZ: walls.length > 0 ? maxZ : gridSize - 1,
      floors: maxFloor || 1
    },
    metadata: {
      gridSize,
      height,
      voxelsPerFloor: VOXELS_PER_FLOOR,
      wallCount: walls.length,
      exportTime: new Date().toISOString()
    }
  };
}

/**
 * Find valid start and goal positions in the grid
 * Start is near one corner, goal is near the opposite corner
 * Both must be empty cells (air)
 * 
 * @param {number[][][]} grid - The voxel grid
 * @param {number} gridSize - Grid size
 * @param {number} height - Grid height
 * @returns {{start: [number, number], goal: [number, number]}} Start and goal positions
 */
export function findValidStartGoal(grid, gridSize = DEFAULT_GRID_SIZE, _height = DEFAULT_HEIGHT) {
  const groundLevel = 0; // Robots operate on ground level
  
  // Find empty cells
  const emptyCells = [];
  for (let x = 0; x < gridSize; x++) {
    for (let z = 0; z < gridSize; z++) {
      if (grid[x][groundLevel][z] === 0) {
        emptyCells.push([x, z]);
      }
    }
  }
  
  if (emptyCells.length === 0) {
    // No empty cells, return corners as fallback
    return {
      start: [1, 1],
      goal: [gridSize - 2, gridSize - 2]
    };
  }
  
  if (emptyCells.length === 1) {
    return {
      start: emptyCells[0],
      goal: emptyCells[0]
    };
  }
  
  // Find cell closest to (0, 0) for start
  let start = emptyCells[0];
  let startDist = start[0] + start[1];
  
  // Find cell closest to (max, max) for goal
  let goal = emptyCells[0];
  let goalDist = (gridSize - goal[0]) + (gridSize - goal[1]);
  
  emptyCells.forEach(cell => {
    const distFromOrigin = cell[0] + cell[1];
    const distFromEnd = (gridSize - cell[0]) + (gridSize - cell[1]);
    
    if (distFromOrigin < startDist) {
      startDist = distFromOrigin;
      start = cell;
    }
    
    if (distFromEnd < goalDist) {
      goalDist = distFromEnd;
      goal = cell;
    }
  });
  
  // Ensure start and goal are different
  if (start[0] === goal[0] && start[1] === goal[1]) {
    // Find the farthest empty cell from start
    let maxDist = 0;
    emptyCells.forEach(cell => {
      const dist = Math.abs(cell[0] - start[0]) + Math.abs(cell[1] - start[1]);
      if (dist > maxDist) {
        maxDist = dist;
        goal = cell;
      }
    });
  }
  
  return { start, goal };
}

/**
 * Validate that the building has valid path between start and goal
 * Uses simple flood fill to check connectivity
 * 
 * @param {number[][][]} grid - The voxel grid
 * @param {[number, number]} start - Start position
 * @param {[number, number]} goal - Goal position
 * @returns {boolean} True if path exists
 */
export function validatePath(grid, start, goal) {
  const gridSize = grid.length;
  const groundLevel = 0;
  
  // BFS to find path
  const visited = new Set();
  const queue = [[start[0], start[1]]];
  visited.add(`${start[0]},${start[1]}`);
  
  const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  
  while (queue.length > 0) {
    const [x, z] = queue.shift();
    
    if (x === goal[0] && z === goal[1]) {
      return true;
    }
    
    for (const [dx, dz] of directions) {
      const nx = x + dx;
      const nz = z + dz;
      const key = `${nx},${nz}`;
      
      if (
        nx >= 0 && nx < gridSize &&
        nz >= 0 && nz < gridSize &&
        !visited.has(key) &&
        grid[nx][groundLevel][nz] === 0
      ) {
        visited.add(key);
        queue.push([nx, nz]);
      }
    }
  }
  
  return false;
}

/**
 * Get a compact summary of the voxel data for debugging
 * 
 * @param {Object} voxelData - Output from exportBuildingToVoxels
 * @returns {Object} Summary statistics
 */
export function getVoxelSummary(voxelData) {
  const { building, start, goal, bounds } = voxelData;
  
  let totalVoxels = 0;
  let filledVoxels = 0;
  const materialCounts = {};
  
  for (let x = 0; x < building.length; x++) {
    for (let y = 0; y < building[x].length; y++) {
      for (let z = 0; z < building[x][y].length; z++) {
        totalVoxels++;
        const material = building[x][y][z];
        if (material !== 0) {
          filledVoxels++;
          materialCounts[material] = (materialCounts[material] || 0) + 1;
        }
      }
    }
  }
  
  const hasValidPath = validatePath(building, start, goal);
  
  return {
    dimensions: {
      x: building.length,
      y: building[0]?.length || 0,
      z: building[0]?.[0]?.length || 0
    },
    totalVoxels,
    filledVoxels,
    fillPercentage: ((filledVoxels / totalVoxels) * 100).toFixed(2) + '%',
    materialCounts,
    start,
    goal,
    bounds,
    hasValidPath
  };
}

/**
 * Convert voxel data to a format suitable for WebSocket transmission
 * Compresses the data for efficient transfer
 * 
 * @param {Object} voxelData - Output from exportBuildingToVoxels
 * @returns {Object} Compressed data for transmission
 */
export function prepareForTransmission(voxelData) {
  const { building, materialMap, start, goal, bounds, metadata } = voxelData;
  
  // Flatten the 3D grid to a 1D array for transmission
  // Format: Array of [x, y, z, materialId] for non-empty voxels only
  const filledVoxels = [];
  
  for (let x = 0; x < building.length; x++) {
    for (let y = 0; y < building[x].length; y++) {
      for (let z = 0; z < building[x][y].length; z++) {
        const material = building[x][y][z];
        if (material !== 0) {
          filledVoxels.push([x, y, z, material]);
        }
      }
    }
  }
  
  return {
    type: 'building',
    grid: {
      sizeX: building.length,
      sizeY: building[0]?.length || 0,
      sizeZ: building[0]?.[0]?.length || 0
    },
    voxels: filledVoxels,
    materials: materialMap,
    start,
    goal,
    bounds,
    metadata
  };
}

export default {
  exportBuildingToVoxels,
  findValidStartGoal,
  validatePath,
  getVoxelSummary,
  prepareForTransmission,
  createMaterialMap
};
