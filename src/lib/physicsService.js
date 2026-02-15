/**
 * PhysForm Physics Prediction Service
 * 
 * Mock physics engine that simulates realistic RF, thermal, and acoustic behavior.
 * Designed to feel real - not random noise. Can be swapped for real API calls later.
 */

// Material properties for physics simulation
const MATERIAL_PROPERTIES = {
  0: { // Air
    rfAttenuation: 0.02,     // dB/cell - minimal RF loss
    thermalConductivity: 0.05, // W/m·K - poor thermal conductor
    acousticReflection: 0.1,  // Low reflection coefficient
    name: 'air'
  },
  1: { // Concrete (exterior walls)
    rfAttenuation: 0.85,     // High RF blocking
    thermalConductivity: 0.3, // Medium thermal conductor
    acousticReflection: 0.9,  // High reflection
    name: 'concrete'
  },
  2: { // Gypsum (interior walls)
    rfAttenuation: 0.35,     // Moderate RF attenuation
    thermalConductivity: 0.2, // Low-medium thermal
    acousticReflection: 0.6,  // Medium reflection
    name: 'gypsum'
  },
  3: { // Glass (windows)
    rfAttenuation: 0.15,     // Low RF attenuation
    thermalConductivity: 0.85, // High thermal - heat escapes
    acousticReflection: 0.4,  // Medium-low reflection
    name: 'glass'
  },
  4: { // Metal (ductwork, structural)
    rfAttenuation: 0.95,     // Very high RF blocking
    thermalConductivity: 0.9, // Very high thermal
    acousticReflection: 0.95, // Very high reflection
    name: 'metal'
  }
};

/**
 * Simulate RF propagation using ray-marching approximation
 * RF sources from multiple points, attenuated by materials
 */
function computeRfField(geometry, size = 32) {
  const rf = Array(size).fill(null).map(() => Array(size).fill(0));
  
  // Place virtual RF sources (e.g., access points, cell towers)
  const sources = [
    { x: 16, y: 8, power: 1.0 },   // Center-top (interior AP)
    { x: 8, y: 24, power: 0.8 },   // Bottom-left (secondary AP)
    { x: 24, y: 24, power: 0.8 },  // Bottom-right (secondary AP)
    { x: 0, y: 16, power: 0.6 },   // External signal (cell tower)
  ];
  
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let totalSignal = 0;
      
      for (const source of sources) {
        // Calculate path from source to this cell
        const dx = x - source.x;
        const dy = y - source.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance === 0) {
          totalSignal += source.power;
          continue;
        }
        
        // Ray march along the path, accumulating attenuation
        let attenuation = 0;
        const steps = Math.ceil(distance);
        
        for (let step = 0; step < steps; step++) {
          const t = step / steps;
          const sampleX = Math.floor(source.x + dx * t);
          const sampleY = Math.floor(source.y + dy * t);
          
          if (sampleX >= 0 && sampleX < size && sampleY >= 0 && sampleY < size) {
            const mat = geometry[sampleY][sampleX];
            const props = MATERIAL_PROPERTIES[mat] || MATERIAL_PROPERTIES[0];
            attenuation += props.rfAttenuation;
          }
        }
        
        // Free-space path loss + material attenuation
        const freeSpaceLoss = 0.02 * distance;
        const signalStrength = source.power * Math.exp(-(attenuation + freeSpaceLoss) * 0.5);
        totalSignal += signalStrength;
      }
      
      // Clamp and normalize
      rf[y][x] = Math.min(1, Math.max(0, totalSignal));
    }
  }
  
  // Add some subtle noise for realism
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const noise = (Math.random() - 0.5) * 0.05;
      rf[y][x] = Math.min(1, Math.max(0, rf[y][x] + noise));
    }
  }
  
  return rf;
}

/**
 * Simulate thermal field using heat diffusion from exterior
 * Exterior walls conduct heat, glass allows more thermal transfer
 */
function computeThermalField(geometry, size = 32) {
  const thermal = Array(size).fill(null).map(() => Array(size).fill(0.5));
  
  // Initialize exterior temperature (assume winter: exterior is cold)
  // Mark cells adjacent to exterior as heat sinks
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const isEdge = x === 0 || x === size - 1 || y === 0 || y === size - 1;
      if (isEdge) {
        thermal[y][x] = 0.0; // Cold exterior
      }
    }
  }
  
  // Add interior heat sources (occupants, equipment)
  const heatSources = [
    { x: 8, y: 8, intensity: 0.9 },
    { x: 24, y: 8, intensity: 0.85 },
    { x: 16, y: 20, intensity: 0.95 },
    { x: 8, y: 26, intensity: 0.8 },
    { x: 24, y: 26, intensity: 0.8 },
  ];
  
  // Heat diffusion simulation (simplified)
  const iterations = 15;
  
  for (let iter = 0; iter < iterations; iter++) {
    const newThermal = thermal.map(row => [...row]);
    
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const mat = geometry[y][x];
        const props = MATERIAL_PROPERTIES[mat] || MATERIAL_PROPERTIES[0];
        
        // Skip solid walls for internal diffusion
        if (mat === 1 || mat === 4) continue;
        
        // Average of neighbors weighted by material conductivity
        let sum = 0;
        let weight = 0;
        
        const neighbors = [
          [y-1, x], [y+1, x], [y, x-1], [y, x+1]
        ];
        
        for (const [ny, nx] of neighbors) {
          const neighborMat = geometry[ny][nx];
          const neighborProps = MATERIAL_PROPERTIES[neighborMat] || MATERIAL_PROPERTIES[0];
          const conductivity = (props.thermalConductivity + neighborProps.thermalConductivity) / 2;
          
          sum += thermal[ny][nx] * conductivity;
          weight += conductivity;
        }
        
        if (weight > 0) {
          newThermal[y][x] = sum / weight;
        }
      }
    }
    
    // Apply heat sources
    for (const source of heatSources) {
      const { x, y, intensity } = source;
      if (x > 0 && x < size - 1 && y > 0 && y < size - 1) {
        const mat = geometry[y][x];
        if (mat === 0) { // Only in air
          newThermal[y][x] = Math.max(newThermal[y][x], intensity);
        }
      }
    }
    
    // Copy back
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        thermal[y][x] = newThermal[y][x];
      }
    }
  }
  
  // Glass windows leak more heat
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (geometry[y][x] === 3) { // Glass
        // Heat loss near glass
        const isExterior = x <= 1 || x >= size - 2 || y <= 1 || y >= size - 2;
        if (isExterior) {
          thermal[y][x] = 0.2;
          // Cool nearby air cells
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              const ny = y + dy;
              const nx = x + dx;
              if (ny >= 0 && ny < size && nx >= 0 && nx < size) {
                if (geometry[ny][nx] === 0) {
                  const dist = Math.sqrt(dx * dx + dy * dy);
                  thermal[ny][nx] *= (0.6 + 0.4 * (dist / 2.5));
                }
              }
            }
          }
        }
      }
    }
  }
  
  // Normalize
  let maxVal = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      maxVal = Math.max(maxVal, thermal[y][x]);
    }
  }
  if (maxVal > 0) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        thermal[y][x] = thermal[y][x] / maxVal;
      }
    }
  }
  
  return thermal;
}

/**
 * Simulate acoustic field using reflection zones
 * Hard surfaces create echoes, absorption zones are quieter
 */
function computeAcousticField(geometry, size = 32) {
  const acoustic = Array(size).fill(null).map(() => Array(size).fill(0.5));
  
  // Sound sources (conversations, equipment)
  const soundSources = [
    { x: 10, y: 10, intensity: 1.0 },
    { x: 22, y: 12, intensity: 0.8 },
    { x: 16, y: 22, intensity: 0.9 },
  ];
  
  // Calculate base sound levels from sources
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let totalSound = 0;
      
      for (const source of soundSources) {
        const dx = x - source.x;
        const dy = y - source.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance === 0) {
          totalSound += source.intensity;
          continue;
        }
        
        // Check for walls blocking sound
        let blocked = false;
        const steps = Math.ceil(distance);
        
        for (let step = 0; step < steps && !blocked; step++) {
          const t = step / steps;
          const sampleX = Math.floor(source.x + dx * t);
          const sampleY = Math.floor(source.y + dy * t);
          
          if (sampleX >= 0 && sampleX < size && sampleY >= 0 && sampleY < size) {
            const mat = geometry[sampleY][sampleX];
            if (mat === 1 || mat === 4) { // Concrete or metal blocks sound
              blocked = true;
            }
          }
        }
        
        if (!blocked) {
          // Sound intensity drops with distance squared
          const falloff = 1 / (1 + distance * 0.15);
          totalSound += source.intensity * falloff;
        }
      }
      
      acoustic[y][x] = Math.min(1, totalSound);
    }
  }
  
  // Calculate reflection intensity near reflective surfaces
  const reflections = Array(size).fill(null).map(() => Array(size).fill(0));
  
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const mat = geometry[y][x];
      if (mat === 0) { // Air
        // Check for nearby reflective surfaces
        let reflectionSum = 0;
        
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const ny = y + dy;
            const nx = x + dx;
            if (ny >= 0 && ny < size && nx >= 0 && nx < size) {
              const neighborMat = geometry[ny][nx];
              const props = MATERIAL_PROPERTIES[neighborMat] || MATERIAL_PROPERTIES[0];
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist > 0 && dist <= 3) {
                reflectionSum += props.acousticReflection * (1 / dist) * acoustic[ny][nx] * 0.3;
              }
            }
          }
        }
        
        reflections[y][x] = Math.min(0.5, reflectionSum);
      }
    }
  }
  
  // Combine direct sound with reflections
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      acoustic[y][x] = Math.min(1, acoustic[y][x] + reflections[y][x]);
    }
  }
  
  // Walls and solid materials have zero acoustic presence
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const mat = geometry[y][x];
      if (mat !== 0) {
        acoustic[y][x] = 0;
      }
    }
  }
  
  return acoustic;
}

/**
 * Main prediction function - takes geometry, returns physics fields
 * 
 * @param {number[][]} geometry - 32x32 grid of material IDs (0=air, 1=concrete, 2=gypsum, 3=glass, 4=metal)
 * @param {Object} options - Configuration options
 * @returns {Promise<{rf: number[][], thermal: number[][], acoustic: number[][]}>}
 */
export async function predictPhysics(geometry, options = {}) {
  const { 
    size = 32, 
    simulateLatency = true,
    latencyMs = 150 
  } = options;
  
  // Simulate network latency for realistic feel
  if (simulateLatency) {
    await new Promise(resolve => setTimeout(resolve, latencyMs + Math.random() * 100));
  }
  
  // Validate geometry
  if (!geometry || !Array.isArray(geometry) || geometry.length !== size) {
    throw new Error(`Invalid geometry: expected ${size}x${size} array`);
  }
  
  // Compute all physics channels
  const rf = computeRfField(geometry, size);
  const thermal = computeThermalField(geometry, size);
  const acoustic = computeAcousticField(geometry, size);
  
  return {
    rf,
    thermal,
    acoustic,
    meta: {
      model: 'PhysForm Encoder v1.0',
      size,
      timestamp: Date.now(),
      channels: ['rf', 'thermal', 'acoustic']
    }
  };
}

/**
 * Sample geometry presets for demo
 */
export const GEOMETRY_PRESETS = {
  office: {
    name: 'Modern Office',
    description: 'Open-plan office with meeting rooms',
    geometry: generateOfficeGeometry()
  },
  home: {
    name: 'Residential Home',
    description: 'Two-bedroom apartment layout',
    geometry: generateHomeGeometry()
  },
  warehouse: {
    name: 'Warehouse',
    description: 'Industrial space with metal structures',
    geometry: generateWarehouseGeometry()
  },
  empty: {
    name: 'Empty Room',
    description: 'Blank slate - start drawing!',
    geometry: generateEmptyGeometry()
  }
};

function generateEmptyGeometry() {
  const size = 32;
  const geometry = Array(size).fill(null).map(() => Array(size).fill(0));
  
  // Concrete exterior walls
  for (let i = 0; i < size; i++) {
    geometry[0][i] = 1;
    geometry[size - 1][i] = 1;
    geometry[i][0] = 1;
    geometry[i][size - 1] = 1;
  }
  
  return geometry;
}

function generateOfficeGeometry() {
  const size = 32;
  const geometry = Array(size).fill(null).map(() => Array(size).fill(0));
  
  // Concrete exterior walls
  for (let i = 0; i < size; i++) {
    geometry[0][i] = 1;
    geometry[size - 1][i] = 1;
    geometry[i][0] = 1;
    geometry[i][size - 1] = 1;
  }
  
  // Glass windows on north side
  for (let i = 10; i < 22; i++) {
    geometry[0][i] = 3;
  }
  
  // Meeting room (left side)
  for (let y = 4; y <= 12; y++) {
    geometry[y][10] = 2; // Gypsum wall
  }
  for (let x = 4; x <= 10; x++) {
    geometry[12][x] = 2;
  }
  geometry[8][10] = 0; // Door opening
  
  // Meeting room (right side)
  for (let y = 4; y <= 12; y++) {
    geometry[y][21] = 2;
  }
  for (let x = 21; x <= 27; x++) {
    geometry[12][x] = 2;
  }
  geometry[8][21] = 0; // Door opening
  
  // Central corridor divider
  for (let x = 5; x <= 26; x++) {
    if (x < 10 || x > 12) {
      if (x < 19 || x > 21) {
        geometry[20][x] = 2;
      }
    }
  }
  
  return geometry;
}

function generateHomeGeometry() {
  const size = 32;
  const geometry = Array(size).fill(null).map(() => Array(size).fill(0));
  
  // Concrete exterior walls
  for (let i = 0; i < size; i++) {
    geometry[0][i] = 1;
    geometry[size - 1][i] = 1;
    geometry[i][0] = 1;
    geometry[i][size - 1] = 1;
  }
  
  // Living room windows (south wall)
  for (let i = 8; i < 16; i++) {
    geometry[size - 1][i] = 3;
  }
  
  // Bedroom window
  for (let i = 20; i < 28; i++) {
    geometry[size - 1][i] = 3;
  }
  
  // Interior walls
  // Bedroom divider
  for (let y = size - 12; y < size - 1; y++) {
    geometry[y][17] = 2;
  }
  geometry[size - 6][17] = 0; // Door
  
  // Kitchen/bathroom area
  for (let x = 2; x < 14; x++) {
    geometry[10][x] = 2;
  }
  for (let y = 2; y < 10; y++) {
    geometry[y][14] = 2;
  }
  geometry[10][8] = 0; // Kitchen door
  geometry[6][14] = 0; // Bathroom door
  
  // Bathroom
  for (let x = 2; x < 8; x++) {
    geometry[6][x] = 2;
  }
  geometry[6][5] = 0; // Door
  
  return geometry;
}

function generateWarehouseGeometry() {
  const size = 32;
  const geometry = Array(size).fill(null).map(() => Array(size).fill(0));
  
  // Concrete exterior walls
  for (let i = 0; i < size; i++) {
    geometry[0][i] = 1;
    geometry[size - 1][i] = 1;
    geometry[i][0] = 1;
    geometry[i][size - 1] = 1;
  }
  
  // Metal storage racks (vertical)
  for (let y = 4; y < 28; y++) {
    geometry[y][8] = 4;
    geometry[y][16] = 4;
    geometry[y][24] = 4;
  }
  
  // Gaps in racks for aisles
  for (let row of [10, 16, 22]) {
    geometry[row][8] = 0;
    geometry[row][16] = 0;
    geometry[row][24] = 0;
  }
  
  // Office section (corner)
  for (let x = 2; x <= 6; x++) {
    geometry[6][x] = 2;
  }
  for (let y = 2; y <= 6; y++) {
    geometry[y][6] = 2;
  }
  geometry[6][4] = 0; // Door
  
  // Loading dock (glass/metal doors)
  for (let i = 12; i < 20; i++) {
    geometry[0][i] = 4; // Metal roll-up door
  }
  
  return geometry;
}

export const MATERIAL_PROPERTIES_PUBLIC = MATERIAL_PROPERTIES;
