/**
 * PhysForm Material Assemblies Database
 * 
 * Comprehensive building material physics data for multi-channel simulation.
 * Values derived from ASHRAE Fundamentals, ITU-R P.2040, ASTM standards,
 * and manufacturer specifications.
 * 
 * @version 2.0.0
 * @author PhysForm Team
 */

// =============================================================================
// PHYSICS CHANNEL METADATA
// =============================================================================

export const PHYSICS_CHANNELS = [
  // RF/Electromagnetic Properties (ITU-R P.2040)
  {
    id: 'rf_permittivity',
    name: 'RF Permittivity',
    unit: 'εr',
    min: 1,
    max: 80,
    description: 'Relative permittivity (dielectric constant). Affects RF wave propagation speed and reflection.',
    category: 'electromagnetic'
  },
  {
    id: 'rf_conductivity',
    name: 'RF Conductivity',
    unit: 'S/m',
    min: 0,
    max: 1e7,
    description: 'Electrical conductivity. Higher values cause more RF absorption and shielding.',
    category: 'electromagnetic'
  },
  {
    id: 'rf_penetration_loss',
    name: 'RF Penetration Loss',
    unit: 'dB',
    min: 0,
    max: 100,
    description: 'Signal attenuation through material at 2.4 GHz (Wi-Fi/Bluetooth). Higher values indicate more blocking.',
    category: 'electromagnetic'
  },
  // Thermal Properties (ASHRAE)
  {
    id: 'thermal_conductivity',
    name: 'Thermal Conductivity',
    unit: 'W/m·K',
    min: 0.01,
    max: 400,
    description: 'Rate of heat transfer through material. Lower values indicate better insulation.',
    category: 'thermal'
  },
  {
    id: 'thermal_resistance',
    name: 'Thermal Resistance',
    unit: 'm²·K/W',
    min: 0.01,
    max: 15,
    description: 'R-value per unit thickness. Higher values indicate better insulation.',
    category: 'thermal'
  },
  {
    id: 'specific_heat',
    name: 'Specific Heat Capacity',
    unit: 'J/kg·K',
    min: 100,
    max: 5000,
    description: 'Energy required to raise temperature by 1°C. Affects thermal mass and response time.',
    category: 'thermal'
  },
  // Physical Properties
  {
    id: 'density',
    name: 'Density',
    unit: 'kg/m³',
    min: 10,
    max: 8000,
    description: 'Mass per unit volume. Affects structural loads and acoustic mass law.',
    category: 'physical'
  },
  // Acoustic Properties
  {
    id: 'acoustic_absorption',
    name: 'Acoustic Absorption',
    unit: 'NRC',
    min: 0,
    max: 1,
    description: 'Noise Reduction Coefficient. Fraction of sound absorbed. 0 = reflective, 1 = absorptive.',
    category: 'acoustic'
  },
  // Surface/Mechanical Properties
  {
    id: 'friction_static',
    name: 'Static Friction',
    unit: 'μs',
    min: 0,
    max: 1.5,
    description: 'Coefficient of static friction. Resistance to initial motion. Critical for robot traction.',
    category: 'mechanical'
  },
  {
    id: 'friction_dynamic',
    name: 'Dynamic Friction',
    unit: 'μd',
    min: 0,
    max: 1.2,
    description: 'Coefficient of kinetic friction. Resistance during sliding. Typically 70-90% of static.',
    category: 'mechanical'
  },
  // Optical/Sensor Properties
  {
    id: 'lidar_reflectance',
    name: 'LiDAR Reflectance',
    unit: 'ρ',
    min: 0,
    max: 1,
    description: 'Surface reflectance at 905nm (LiDAR wavelength). Affects sensor range and accuracy.',
    category: 'optical'
  }
];

// =============================================================================
// MATERIAL CATEGORIES
// =============================================================================

export const CATEGORIES = [
  { id: 'walls', name: 'Exterior Walls', icon: '🧱' },
  { id: 'partitions', name: 'Interior Partitions', icon: '🚪' },
  { id: 'floors', name: 'Floors', icon: '⬛' },
  { id: 'ceilings', name: 'Ceilings', icon: '⬜' },
  { id: 'doors', name: 'Doors', icon: '🚪' },
  { id: 'windows', name: 'Windows', icon: '🪟' },
  { id: 'special', name: 'Special Purpose', icon: '⚡' }
];

// =============================================================================
// MATERIAL ASSEMBLIES DATABASE
// =============================================================================

export const MATERIALS = [
  // ===========================================================================
  // EXTERIOR WALLS
  // ===========================================================================
  {
    id: 'brick_veneer_wood_frame',
    name: 'Brick Veneer on Wood Frame',
    category: 'walls',
    layers: ['brick', 'air_gap', 'sheathing', 'insulation', 'gypsum'],
    color: '#8B4513',
    thickness: 0.305, // meters
    physics: {
      rf_penetration_loss: 10.2,
      rf_permittivity: 4.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.12,
      thermal_resistance: 3.52,
      acoustic_absorption: 0.03,
      friction_static: 0.65,
      friction_dynamic: 0.55,
      density: 1920,
      specific_heat: 840,
      lidar_reflectance: 0.8
    },
    description: 'Traditional residential exterior with 100mm brick, 25mm air gap, OSB sheathing, R-13 batt insulation, and 12mm gypsum board.'
  },
  {
    id: 'brick_veneer_steel_stud',
    name: 'Brick Veneer on Steel Stud',
    category: 'walls',
    layers: ['brick', 'air_gap', 'sheathing', 'steel_stud', 'insulation', 'gypsum'],
    color: '#8B4513',
    thickness: 0.330,
    physics: {
      rf_penetration_loss: 12.5,
      rf_permittivity: 5.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.18,
      thermal_resistance: 2.64,
      acoustic_absorption: 0.03,
      friction_static: 0.65,
      friction_dynamic: 0.55,
      density: 1850,
      specific_heat: 820,
      lidar_reflectance: 0.6
    },
    description: 'Commercial brick veneer with steel stud backup, rigid insulation, and interior gypsum finish.'
  },
  {
    id: 'concrete_block_8in',
    name: '8" Concrete Block (CMU)',
    category: 'walls',
    layers: ['concrete_block'],
    color: '#808080',
    thickness: 0.203,
    physics: {
      rf_penetration_loss: 12.5,
      rf_permittivity: 3.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.4,
      thermal_resistance: 0.88,
      acoustic_absorption: 0.02,
      friction_static: 0.65,
      friction_dynamic: 0.55,
      density: 2000,
      specific_heat: 880,
      lidar_reflectance: 2.4
    },
    description: 'Standard 200mm hollow concrete masonry unit. Uninsulated, suitable for mild climates or interior fire walls.'
  },
  {
    id: 'concrete_block_insulated',
    name: '8" Insulated CMU Wall',
    category: 'walls',
    layers: ['concrete_block', 'foam_insert', 'furring', 'gypsum'],
    color: '#909090',
    thickness: 0.254,
    physics: {
      rf_penetration_loss: 14.8,
      rf_permittivity: 3.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.35,
      thermal_resistance: 2.82,
      acoustic_absorption: 0.04,
      friction_static: 0.65,
      friction_dynamic: 0.55,
      density: 1800,
      specific_heat: 860,
      lidar_reflectance: 1.2
    },
    description: 'CMU with foam-filled cores, metal furring, and gypsum board interior finish.'
  },
  {
    id: 'concrete_tilt_up',
    name: '6" Tilt-Up Concrete Panel',
    category: 'walls',
    layers: ['concrete'],
    color: '#A0A0A0',
    thickness: 0.152,
    physics: {
      rf_penetration_loss: 18.5,
      rf_permittivity: 5.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.7,
      thermal_resistance: 0.53,
      acoustic_absorption: 0.01,
      friction_static: 0.70,
      friction_dynamic: 0.60,
      density: 2400,
      specific_heat: 880,
      lidar_reflectance: 0.8
    },
    description: 'Cast-in-place or precast concrete panel. Common for industrial and warehouse construction.'
  },
  {
    id: 'concrete_sandwich_panel',
    name: 'Insulated Concrete Sandwich Panel',
    category: 'walls',
    layers: ['concrete', 'rigid_insulation', 'concrete'],
    color: '#B0B0B0',
    thickness: 0.254,
    physics: {
      rf_penetration_loss: 22.5,
      rf_permittivity: 6.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.18,
      thermal_resistance: 4.23,
      acoustic_absorption: 0.01,
      friction_static: 0.70,
      friction_dynamic: 0.60,
      density: 1800,
      specific_heat: 850,
      lidar_reflectance: 0.3
    },
    description: 'Precast concrete sandwich panel with 75mm EPS core. High thermal mass with excellent insulation.'
  },
  {
    id: 'curtain_wall_aluminum',
    name: 'Aluminum Curtain Wall',
    category: 'walls',
    layers: ['glass', 'air_cavity', 'glass', 'aluminum_frame'],
    color: '#4A90A4',
    thickness: 0.150,
    physics: {
      rf_penetration_loss: 6.2,
      rf_permittivity: 8.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.85,
      thermal_resistance: 0.56,
      acoustic_absorption: 0.04,
      friction_static: 0.35,
      friction_dynamic: 0.28,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: 'Standard aluminum-framed curtain wall with double glazing. Non-thermally broken frame.'
  },
  {
    id: 'curtain_wall_thermal',
    name: 'Thermally Broken Curtain Wall',
    category: 'walls',
    layers: ['glass_low_e', 'argon', 'glass', 'thermal_break', 'aluminum_frame'],
    color: '#5BA4B8',
    thickness: 0.165,
    physics: {
      rf_penetration_loss: 7.8,
      rf_permittivity: 9.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.42,
      thermal_resistance: 1.76,
      acoustic_absorption: 0.04,
      friction_static: 0.35,
      friction_dynamic: 0.28,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: 'High-performance curtain wall with Low-E coating, argon fill, and thermally broken aluminum frame.'
  },
  {
    id: 'metal_panel_insulated',
    name: 'Insulated Metal Panel (IMP)',
    category: 'walls',
    layers: ['metal_skin', 'polyiso_core', 'metal_skin'],
    color: '#C0C0C0',
    thickness: 0.102,
    physics: {
      rf_penetration_loss: 28.5,
      rf_permittivity: 12.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.023,
      thermal_resistance: 4.40,
      acoustic_absorption: 0.08,
      friction_static: 0.42,
      friction_dynamic: 0.35,
      density: 65,
      specific_heat: 1500,
      lidar_reflectance: 0.02
    },
    description: 'Factory-assembled metal sandwich panel with polyisocyanurate foam core. Excellent thermal, poor acoustic.'
  },
  {
    id: 'metal_panel_corrugated',
    name: 'Corrugated Metal Siding',
    category: 'walls',
    layers: ['metal_corrugated', 'air_gap', 'gypsum'],
    color: '#A8A8A8',
    thickness: 0.076,
    physics: {
      rf_penetration_loss: 32.0,
      rf_permittivity: 15.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 45.0,
      thermal_resistance: 0.18,
      acoustic_absorption: 0.12,
      friction_static: 0.45,
      friction_dynamic: 0.38,
      density: 7850,
      specific_heat: 500,
      lidar_reflectance: 0.0
    },
    description: 'Galvanized corrugated steel siding on girts. Minimal thermal value, often requires additional insulation.'
  },
  {
    id: 'eifs_system',
    name: 'EIFS (Synthetic Stucco)',
    category: 'walls',
    layers: ['acrylic_finish', 'reinforcement', 'eps_insulation', 'adhesive', 'sheathing', 'gypsum'],
    color: '#E8DCC8',
    thickness: 0.178,
    physics: {
      rf_penetration_loss: 4.2,
      rf_permittivity: 2.1,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.038,
      thermal_resistance: 3.87,
      acoustic_absorption: 0.06,
      friction_static: 0.55,
      friction_dynamic: 0.45,
      density: 320,
      specific_heat: 1400,
      lidar_reflectance: 5.0
    },
    description: 'Exterior Insulation and Finish System with 75mm EPS, glass fiber mesh, and acrylic finish.'
  },
  {
    id: 'icf_wall',
    name: 'Insulated Concrete Form (ICF)',
    category: 'walls',
    layers: ['eps', 'concrete', 'eps'],
    color: '#D0D0D0',
    thickness: 0.279,
    physics: {
      rf_penetration_loss: 16.8,
      rf_permittivity: 4.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.11,
      thermal_resistance: 4.05,
      acoustic_absorption: 0.03,
      friction_static: 0.60,
      friction_dynamic: 0.50,
      density: 1400,
      specific_heat: 950,
      lidar_reflectance: 0.5
    },
    description: 'Stay-in-place EPS forms with 150mm concrete core. Excellent thermal mass and insulation combination.'
  },
  {
    id: 'sip_panel',
    name: 'Structural Insulated Panel (SIP)',
    category: 'walls',
    layers: ['osb', 'eps_core', 'osb'],
    color: '#C4A66B',
    thickness: 0.165,
    physics: {
      rf_penetration_loss: 3.5,
      rf_permittivity: 1.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.039,
      thermal_resistance: 4.23,
      acoustic_absorption: 0.08,
      friction_static: 0.52,
      friction_dynamic: 0.42,
      density: 110,
      specific_heat: 1450,
      lidar_reflectance: 1.2
    },
    description: 'Prefabricated panel with OSB skins and 140mm EPS core. Rapid construction with excellent thermal performance.'
  },
  {
    id: 'stone_veneer_cmu',
    name: 'Stone Veneer on CMU',
    category: 'walls',
    layers: ['natural_stone', 'mortar', 'concrete_block', 'furring', 'insulation', 'gypsum'],
    color: '#8B7355',
    thickness: 0.356,
    physics: {
      rf_penetration_loss: 15.2,
      rf_permittivity: 4.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.42,
      thermal_resistance: 2.46,
      acoustic_absorption: 0.02,
      friction_static: 0.68,
      friction_dynamic: 0.58,
      density: 2200,
      specific_heat: 850,
      lidar_reflectance: 0.4
    },
    description: 'Natural stone veneer (100mm) on CMU backup with interior insulation and gypsum finish.'
  },

  // ===========================================================================
  // INTERIOR PARTITIONS
  // ===========================================================================
  {
    id: 'gypsum_wood_stud',
    name: 'Gypsum on Wood Stud',
    category: 'partitions',
    layers: ['gypsum', 'wood_stud', 'gypsum'],
    color: '#F5F5DC',
    thickness: 0.114,
    physics: {
      rf_penetration_loss: 2.8,
      rf_permittivity: 1.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.45,
      thermal_resistance: 0.79,
      acoustic_absorption: 0.05,
      friction_static: 0.50,
      friction_dynamic: 0.40,
      density: 650,
      specific_heat: 1090,
      lidar_reflectance: 35.0
    },
    description: 'Standard residential partition: 12mm gypsum board both sides on 89mm wood studs at 400mm o.c.'
  },
  {
    id: 'gypsum_steel_stud',
    name: 'Gypsum on Steel Stud',
    category: 'partitions',
    layers: ['gypsum', 'steel_stud', 'gypsum'],
    color: '#F0F0E8',
    thickness: 0.092,
    physics: {
      rf_penetration_loss: 3.2,
      rf_permittivity: 1.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.52,
      thermal_resistance: 0.62,
      acoustic_absorption: 0.05,
      friction_static: 0.50,
      friction_dynamic: 0.40,
      density: 580,
      specific_heat: 1050,
      lidar_reflectance: 38.0
    },
    description: 'Commercial partition: 12mm gypsum both sides on 64mm steel studs at 600mm o.c.'
  },
  {
    id: 'gypsum_double_layer',
    name: 'Double Layer Gypsum Partition',
    category: 'partitions',
    layers: ['gypsum', 'gypsum', 'steel_stud', 'insulation', 'gypsum', 'gypsum'],
    color: '#FFFAF0',
    thickness: 0.143,
    physics: {
      rf_penetration_loss: 5.5,
      rf_permittivity: 2.4,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.28,
      thermal_resistance: 2.11,
      acoustic_absorption: 0.06,
      friction_static: 0.50,
      friction_dynamic: 0.40,
      density: 720,
      specific_heat: 1080,
      lidar_reflectance: 28.0
    },
    description: 'Enhanced partition: double 12mm gypsum each side, 89mm studs with R-11 batt insulation.'
  },
  {
    id: 'gypsum_staggered_stud',
    name: 'Staggered Stud Partition',
    category: 'partitions',
    layers: ['gypsum', 'staggered_stud', 'insulation', 'gypsum'],
    color: '#FAF0E6',
    thickness: 0.178,
    physics: {
      rf_penetration_loss: 4.2,
      rf_permittivity: 1.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.22,
      thermal_resistance: 2.64,
      acoustic_absorption: 0.07,
      friction_static: 0.50,
      friction_dynamic: 0.40,
      density: 520,
      specific_heat: 1120,
      lidar_reflectance: 32.0
    },
    description: 'Acoustically decoupled: 2x4 studs staggered on 2x6 plate with batt insulation. Excellent sound isolation.'
  },
  {
    id: 'glass_partition_single',
    name: 'Single Glass Partition',
    category: 'partitions',
    layers: ['glass', 'aluminum_frame'],
    color: '#E0FFFF',
    thickness: 0.012,
    physics: {
      rf_penetration_loss: 2.5,
      rf_permittivity: 6.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.0,
      thermal_resistance: 0.18,
      acoustic_absorption: 0.02,
      friction_static: 0.30,
      friction_dynamic: 0.22,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: '12mm tempered glass in aluminum frame. Maximum transparency with minimal acoustic privacy.'
  },
  {
    id: 'glass_partition_double',
    name: 'Double Glass Partition',
    category: 'partitions',
    layers: ['glass', 'air_cavity', 'glass', 'aluminum_frame'],
    color: '#B0E0E6',
    thickness: 0.050,
    physics: {
      rf_penetration_loss: 4.8,
      rf_permittivity: 8.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.65,
      thermal_resistance: 0.56,
      acoustic_absorption: 0.03,
      friction_static: 0.30,
      friction_dynamic: 0.22,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: 'Double-glazed partition with 25mm air space. Improved acoustic and thermal performance.'
  },
  {
    id: 'glass_partition_laminated',
    name: 'Laminated Glass Partition',
    category: 'partitions',
    layers: ['glass', 'pvb_interlayer', 'glass'],
    color: '#AFEEEE',
    thickness: 0.013,
    physics: {
      rf_penetration_loss: 3.2,
      rf_permittivity: 7.0,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.95,
      thermal_resistance: 0.20,
      acoustic_absorption: 0.04,
      friction_static: 0.32,
      friction_dynamic: 0.24,
      density: 2480,
      specific_heat: 850,
      lidar_reflectance: 0.0
    },
    description: '6mm + 6mm laminated safety glass with PVB interlayer. Better acoustic than monolithic glass.'
  },
  {
    id: 'demountable_partition',
    name: 'Demountable Wall System',
    category: 'partitions',
    layers: ['steel_panel', 'honeycomb_core', 'steel_panel'],
    color: '#DCDCDC',
    thickness: 0.065,
    physics: {
      rf_penetration_loss: 18.5,
      rf_permittivity: 8.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.85,
      thermal_resistance: 0.44,
      acoustic_absorption: 0.15,
      friction_static: 0.45,
      friction_dynamic: 0.38,
      density: 280,
      specific_heat: 920,
      lidar_reflectance: 0.0
    },
    description: 'Relocatable steel-faced partition with honeycomb core. Quick reconfiguration for flexible offices.'
  },
  {
    id: 'concrete_block_partition',
    name: '4" CMU Partition',
    category: 'partitions',
    layers: ['concrete_block'],
    color: '#B8B8B8',
    thickness: 0.102,
    physics: {
      rf_penetration_loss: 8.5,
      rf_permittivity: 2.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.2,
      thermal_resistance: 0.53,
      acoustic_absorption: 0.02,
      friction_static: 0.65,
      friction_dynamic: 0.55,
      density: 1900,
      specific_heat: 880,
      lidar_reflectance: 2.8
    },
    description: '100mm lightweight CMU partition. Fire-rated, durable, commonly painted or directly finished.'
  },
  {
    id: 'toilet_partition_plastic',
    name: 'HDPE Toilet Partition',
    category: 'partitions',
    layers: ['hdpe'],
    color: '#4682B4',
    thickness: 0.025,
    physics: {
      rf_penetration_loss: 1.8,
      rf_permittivity: 0.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.45,
      thermal_resistance: 0.06,
      acoustic_absorption: 0.05,
      friction_static: 0.35,
      friction_dynamic: 0.28,
      density: 960,
      specific_heat: 1900,
      lidar_reflectance: 0.0
    },
    description: 'Solid plastic (HDPE) toilet partition. Moisture-proof, graffiti-resistant, low maintenance.'
  },

  // ===========================================================================
  // FLOORS
  // ===========================================================================
  {
    id: 'concrete_slab_on_grade',
    name: 'Concrete Slab on Grade',
    category: 'floors',
    layers: ['concrete', 'vapor_barrier', 'gravel'],
    color: '#A9A9A9',
    thickness: 0.150,
    physics: {
      rf_penetration_loss: 18.0,
      rf_permittivity: 5.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.7,
      thermal_resistance: 0.35,
      acoustic_absorption: 0.01,
      friction_static: 0.65,
      friction_dynamic: 0.55,
      density: 2400,
      specific_heat: 880,
      lidar_reflectance: 0.0
    },
    description: '150mm reinforced concrete on poly vapor barrier and compacted gravel base.'
  },
  {
    id: 'concrete_slab_insulated',
    name: 'Insulated Slab on Grade',
    category: 'floors',
    layers: ['concrete', 'rigid_insulation', 'vapor_barrier', 'gravel'],
    color: '#B0B0B0',
    thickness: 0.200,
    physics: {
      rf_penetration_loss: 19.5,
      rf_permittivity: 5.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.22,
      thermal_resistance: 2.11,
      acoustic_absorption: 0.01,
      friction_static: 0.65,
      friction_dynamic: 0.55,
      density: 2100,
      specific_heat: 870,
      lidar_reflectance: 0.0
    },
    description: '100mm slab on 50mm XPS insulation for heated slab or cold climate applications.'
  },
  {
    id: 'concrete_deck_composite',
    name: 'Composite Metal Deck Floor',
    category: 'floors',
    layers: ['concrete', 'metal_deck'],
    color: '#C0C0C0',
    thickness: 0.140,
    physics: {
      rf_penetration_loss: 22.5,
      rf_permittivity: 8.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.8,
      thermal_resistance: 0.26,
      acoustic_absorption: 0.02,
      friction_static: 0.62,
      friction_dynamic: 0.52,
      density: 2200,
      specific_heat: 860,
      lidar_reflectance: 0.0
    },
    description: 'Lightweight concrete on 75mm composite steel deck. Standard commercial/high-rise construction.'
  },
  {
    id: 'wood_frame_floor',
    name: 'Wood Frame Floor',
    category: 'floors',
    layers: ['hardwood', 'subfloor', 'floor_joist', 'gypsum'],
    color: '#DEB887',
    thickness: 0.330,
    physics: {
      rf_penetration_loss: 4.5,
      rf_permittivity: 1.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.35,
      thermal_resistance: 2.29,
      acoustic_absorption: 0.08,
      friction_static: 0.55,
      friction_dynamic: 0.45,
      density: 550,
      specific_heat: 1630,
      lidar_reflectance: 12.0
    },
    description: 'Residential wood-frame floor: 19mm hardwood, plywood subfloor, 2x10 joists, gypsum ceiling below.'
  },
  {
    id: 'wood_frame_floor_insulated',
    name: 'Insulated Wood Frame Floor',
    category: 'floors',
    layers: ['hardwood', 'subfloor', 'floor_joist', 'batt_insulation', 'gypsum'],
    color: '#D2B48C',
    thickness: 0.330,
    physics: {
      rf_penetration_loss: 4.8,
      rf_permittivity: 1.6,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.14,
      thermal_resistance: 4.76,
      acoustic_absorption: 0.12,
      friction_static: 0.55,
      friction_dynamic: 0.45,
      density: 480,
      specific_heat: 1580,
      lidar_reflectance: 15.0
    },
    description: 'Wood floor assembly with R-30 batt insulation in joist cavities. Improved thermal and acoustic.'
  },
  {
    id: 'raised_access_floor',
    name: 'Raised Access Floor',
    category: 'floors',
    layers: ['hpl_panel', 'steel_frame', 'pedestal', 'air_plenum'],
    color: '#C8C8C8',
    thickness: 0.450,
    physics: {
      rf_penetration_loss: 12.5,
      rf_permittivity: 5.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.95,
      thermal_resistance: 0.35,
      acoustic_absorption: 0.18,
      friction_static: 0.48,
      friction_dynamic: 0.40,
      density: 180,
      specific_heat: 1100,
      lidar_reflectance: 0.0
    },
    description: '600mm raised floor with HPL panels on steel pedestals. Under-floor air distribution for data centers/offices.'
  },
  {
    id: 'raised_access_floor_perforated',
    name: 'Perforated Access Floor Tile',
    category: 'floors',
    layers: ['perforated_steel', 'steel_frame', 'pedestal'],
    color: '#D0D0D0',
    thickness: 0.450,
    physics: {
      rf_penetration_loss: 8.5,
      rf_permittivity: 4.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.2,
      thermal_resistance: 0.15,
      acoustic_absorption: 0.35,
      friction_static: 0.52,
      friction_dynamic: 0.42,
      density: 160,
      specific_heat: 980,
      lidar_reflectance: 100.0
    },
    description: '25% open perforated steel tile for high airflow zones in data centers.'
  },
  {
    id: 'terrazzo_on_concrete',
    name: 'Terrazzo on Concrete',
    category: 'floors',
    layers: ['terrazzo', 'concrete_slab'],
    color: '#E0D5C8',
    thickness: 0.175,
    physics: {
      rf_penetration_loss: 19.5,
      rf_permittivity: 5.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.5,
      thermal_resistance: 0.32,
      acoustic_absorption: 0.01,
      friction_static: 0.45,
      friction_dynamic: 0.38,
      density: 2350,
      specific_heat: 880,
      lidar_reflectance: 0.0
    },
    description: '25mm poured terrazzo finish on 150mm concrete slab. Durable, polished, high-traffic finish.'
  },
  {
    id: 'carpet_on_concrete',
    name: 'Carpet on Concrete',
    category: 'floors',
    layers: ['carpet', 'pad', 'concrete_slab'],
    color: '#696969',
    thickness: 0.165,
    physics: {
      rf_penetration_loss: 17.8,
      rf_permittivity: 5.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.85,
      thermal_resistance: 0.68,
      acoustic_absorption: 0.35,
      friction_static: 0.65,
      friction_dynamic: 0.55,
      density: 2200,
      specific_heat: 920,
      lidar_reflectance: 2.5
    },
    description: 'Commercial carpet tile with 6mm pad on concrete slab. Good acoustic absorption.'
  },
  {
    id: 'vinyl_on_concrete',
    name: 'Sheet Vinyl on Concrete',
    category: 'floors',
    layers: ['vinyl_sheet', 'concrete_slab'],
    color: '#F5F5DC',
    thickness: 0.153,
    physics: {
      rf_penetration_loss: 18.2,
      rf_permittivity: 5.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.6,
      thermal_resistance: 0.36,
      acoustic_absorption: 0.03,
      friction_static: 0.50,
      friction_dynamic: 0.42,
      density: 2380,
      specific_heat: 880,
      lidar_reflectance: 0.0
    },
    description: '3mm commercial sheet vinyl on concrete. Healthcare/cleanroom finish.'
  },
  {
    id: 'epoxy_on_concrete',
    name: 'Epoxy Coating on Concrete',
    category: 'floors',
    layers: ['epoxy_coating', 'concrete_slab'],
    color: '#778899',
    thickness: 0.155,
    physics: {
      rf_penetration_loss: 18.5,
      rf_permittivity: 5.6,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.65,
      thermal_resistance: 0.34,
      acoustic_absorption: 0.02,
      friction_static: 0.55,
      friction_dynamic: 0.48,
      density: 2400,
      specific_heat: 880,
      lidar_reflectance: 0.0
    },
    description: 'Self-leveling epoxy floor coating (5mm) on concrete. Industrial/garage finish.'
  },

  // ===========================================================================
  // CEILINGS
  // ===========================================================================
  {
    id: 'acoustic_tile_standard',
    name: 'Standard Acoustic Tile',
    category: 'ceilings',
    layers: ['mineral_fiber_tile', 'grid', 'air_plenum'],
    color: '#FFFFF0',
    thickness: 0.019,
    physics: {
      rf_penetration_loss: 0.8,
      rf_permittivity: 0.3,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.058,
      thermal_resistance: 1.41,
      acoustic_absorption: 0.55,
      friction_static: 0.45,
      friction_dynamic: 0.35,
      density: 280,
      specific_heat: 840,
      lidar_reflectance: 25.0
    },
    description: '19mm mineral fiber acoustic tile in exposed grid. NRC 0.55, CAC 35. Standard office ceiling.'
  },
  {
    id: 'acoustic_tile_high_nrc',
    name: 'High-NRC Acoustic Tile',
    category: 'ceilings',
    layers: ['glass_fiber_tile', 'grid', 'air_plenum'],
    color: '#FFFAFA',
    thickness: 0.025,
    physics: {
      rf_penetration_loss: 0.6,
      rf_permittivity: 0.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.042,
      thermal_resistance: 1.76,
      acoustic_absorption: 0.85,
      friction_static: 0.42,
      friction_dynamic: 0.32,
      density: 85,
      specific_heat: 800,
      lidar_reflectance: 35.0
    },
    description: '25mm glass fiber acoustic tile with fabric face. NRC 0.85 for open offices and call centers.'
  },
  {
    id: 'gypsum_ceiling',
    name: 'Gypsum Board Ceiling',
    category: 'ceilings',
    layers: ['gypsum', 'furring_channel'],
    color: '#FFFAF0',
    thickness: 0.016,
    physics: {
      rf_penetration_loss: 1.8,
      rf_permittivity: 0.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.16,
      thermal_resistance: 0.56,
      acoustic_absorption: 0.05,
      friction_static: 0.50,
      friction_dynamic: 0.40,
      density: 700,
      specific_heat: 1090,
      lidar_reflectance: 35.0
    },
    description: '16mm gypsum board on metal furring. Paintable monolithic ceiling appearance.'
  },
  {
    id: 'gypsum_ceiling_double',
    name: 'Double Gypsum Ceiling',
    category: 'ceilings',
    layers: ['gypsum', 'gypsum', 'resilient_channel', 'joist'],
    color: '#FFF8DC',
    thickness: 0.032,
    physics: {
      rf_penetration_loss: 3.5,
      rf_permittivity: 1.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.16,
      thermal_resistance: 1.06,
      acoustic_absorption: 0.06,
      friction_static: 0.50,
      friction_dynamic: 0.40,
      density: 720,
      specific_heat: 1090,
      lidar_reflectance: 32.0
    },
    description: 'Double layer 16mm gypsum on resilient channel. STC 42 rating for multi-family separation.'
  },
  {
    id: 'metal_panel_ceiling',
    name: 'Metal Panel Ceiling',
    category: 'ceilings',
    layers: ['aluminum_panel', 'acoustic_backing', 'grid'],
    color: '#E8E8E8',
    thickness: 0.025,
    physics: {
      rf_penetration_loss: 22.5,
      rf_permittivity: 8.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 200,
      thermal_resistance: 0.15,
      acoustic_absorption: 0.45,
      friction_static: 0.35,
      friction_dynamic: 0.28,
      density: 2700,
      specific_heat: 900,
      lidar_reflectance: 0.0
    },
    description: 'Perforated aluminum panels with acoustic fleece backing. Modern aesthetic with good absorption.'
  },
  {
    id: 'wood_slat_ceiling',
    name: 'Wood Slat Ceiling',
    category: 'ceilings',
    layers: ['wood_slats', 'acoustic_backing', 'furring'],
    color: '#CD853F',
    thickness: 0.050,
    physics: {
      rf_penetration_loss: 2.2,
      rf_permittivity: 0.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.14,
      thermal_resistance: 0.88,
      acoustic_absorption: 0.35,
      friction_static: 0.48,
      friction_dynamic: 0.38,
      density: 550,
      specific_heat: 1630,
      lidar_reflectance: 8.0
    },
    description: 'Linear wood slat ceiling (25mm) with acoustic backer. Biophilic design element.'
  },
  {
    id: 'exposed_structure',
    name: 'Exposed Structure (No Ceiling)',
    category: 'ceilings',
    layers: ['concrete_deck', 'spray_fireproofing'],
    color: '#505050',
    thickness: 0.165,
    physics: {
      rf_penetration_loss: 20.5,
      rf_permittivity: 6.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.5,
      thermal_resistance: 0.35,
      acoustic_absorption: 0.04,
      friction_static: 0.68,
      friction_dynamic: 0.58,
      density: 2100,
      specific_heat: 880,
      lidar_reflectance: 5.0
    },
    description: 'Exposed concrete deck with spray-applied fireproofing. Industrial aesthetic, minimal acoustic treatment.'
  },
  {
    id: 'stretch_ceiling',
    name: 'Stretch Ceiling Membrane',
    category: 'ceilings',
    layers: ['pvc_membrane', 'air_cavity', 'structure'],
    color: '#FFFFFE',
    thickness: 0.001,
    physics: {
      rf_penetration_loss: 0.5,
      rf_permittivity: 0.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.14,
      thermal_resistance: 0.02,
      acoustic_absorption: 0.10,
      friction_static: 0.40,
      friction_dynamic: 0.32,
      density: 1400,
      specific_heat: 900,
      lidar_reflectance: 0.0
    },
    description: 'Tensioned PVC membrane ceiling. Smooth, seamless appearance. Can be backlit.'
  },

  // ===========================================================================
  // DOORS
  // ===========================================================================
  {
    id: 'wood_door_hollow',
    name: 'Hollow Core Wood Door',
    category: 'doors',
    layers: ['veneer', 'honeycomb_core', 'veneer'],
    color: '#8B4513',
    thickness: 0.035,
    physics: {
      rf_penetration_loss: 2.2,
      rf_permittivity: 0.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.15,
      thermal_resistance: 0.44,
      acoustic_absorption: 0.08,
      friction_static: 0.45,
      friction_dynamic: 0.38,
      density: 420,
      specific_heat: 1630,
      lidar_reflectance: 2.0
    },
    description: '35mm hollow core interior door with wood veneer faces. Minimal acoustic privacy.'
  },
  {
    id: 'wood_door_solid',
    name: 'Solid Core Wood Door',
    category: 'doors',
    layers: ['veneer', 'particle_core', 'veneer'],
    color: '#A0522D',
    thickness: 0.044,
    physics: {
      rf_penetration_loss: 3.8,
      rf_permittivity: 0.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.14,
      thermal_resistance: 0.62,
      acoustic_absorption: 0.06,
      friction_static: 0.48,
      friction_dynamic: 0.40,
      density: 680,
      specific_heat: 1630,
      lidar_reflectance: 1.5
    },
    description: '44mm solid particleboard core with wood veneer. Standard commercial interior door.'
  },
  {
    id: 'steel_door_insulated',
    name: 'Insulated Steel Door',
    category: 'doors',
    layers: ['steel_skin', 'polyurethane_core', 'steel_skin'],
    color: '#708090',
    thickness: 0.044,
    physics: {
      rf_penetration_loss: 28.5,
      rf_permittivity: 12.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.032,
      thermal_resistance: 2.29,
      acoustic_absorption: 0.04,
      friction_static: 0.42,
      friction_dynamic: 0.35,
      density: 145,
      specific_heat: 1400,
      lidar_reflectance: 0.0
    },
    description: 'Insulated steel entry door with polyurethane core. Exterior residential/commercial.'
  },
  {
    id: 'steel_door_hollow',
    name: 'Hollow Metal Door',
    category: 'doors',
    layers: ['steel_skin', 'honeycomb_core', 'steel_skin'],
    color: '#A9A9A9',
    thickness: 0.044,
    physics: {
      rf_penetration_loss: 32.0,
      rf_permittivity: 14.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 45.0,
      thermal_resistance: 0.18,
      acoustic_absorption: 0.03,
      friction_static: 0.42,
      friction_dynamic: 0.35,
      density: 280,
      specific_heat: 500,
      lidar_reflectance: 0.0
    },
    description: '18-gauge hollow metal door with kraft honeycomb core. Commercial/institutional use.'
  },
  {
    id: 'fire_door_90min',
    name: '90-Minute Fire Door',
    category: 'doors',
    layers: ['steel_skin', 'mineral_core', 'steel_skin'],
    color: '#CD5C5C',
    thickness: 0.057,
    physics: {
      rf_penetration_loss: 35.5,
      rf_permittivity: 15.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.25,
      thermal_resistance: 1.41,
      acoustic_absorption: 0.03,
      friction_static: 0.42,
      friction_dynamic: 0.35,
      density: 580,
      specific_heat: 850,
      lidar_reflectance: 0.0
    },
    description: 'UL-rated 90-minute fire door with mineral core. Stairwell and exit corridor applications.'
  },
  {
    id: 'glass_door_frameless',
    name: 'Frameless Glass Door',
    category: 'doors',
    layers: ['tempered_glass'],
    color: '#E0FFFF',
    thickness: 0.012,
    physics: {
      rf_penetration_loss: 2.5,
      rf_permittivity: 6.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.0,
      thermal_resistance: 0.18,
      acoustic_absorption: 0.02,
      friction_static: 0.30,
      friction_dynamic: 0.22,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: '12mm tempered glass with patch fittings. Frameless storefront/conference room entrance.'
  },
  {
    id: 'glass_door_aluminum_frame',
    name: 'Aluminum Frame Glass Door',
    category: 'doors',
    layers: ['glass', 'aluminum_frame'],
    color: '#B0C4DE',
    thickness: 0.050,
    physics: {
      rf_penetration_loss: 3.8,
      rf_permittivity: 7.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.82,
      thermal_resistance: 0.35,
      acoustic_absorption: 0.03,
      friction_static: 0.32,
      friction_dynamic: 0.25,
      density: 2500,
      specific_heat: 850,
      lidar_reflectance: 0.0
    },
    description: 'Single glass lite in narrow aluminum frame. Interior office/retail door.'
  },
  {
    id: 'acoustic_door_stc45',
    name: 'STC 45 Acoustic Door',
    category: 'doors',
    layers: ['steel_skin', 'lead_sheet', 'mineral_core', 'steel_skin'],
    color: '#4A4A4A',
    thickness: 0.064,
    physics: {
      rf_penetration_loss: 42.5,
      rf_permittivity: 18.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.35,
      thermal_resistance: 1.06,
      acoustic_absorption: 0.04,
      friction_static: 0.42,
      friction_dynamic: 0.35,
      density: 850,
      specific_heat: 650,
      lidar_reflectance: 0.0
    },
    description: 'Factory-assembled acoustic door with perimeter seals and automatic bottom seal. Studios/mech rooms.'
  },
  {
    id: 'acoustic_door_stc55',
    name: 'STC 55 Acoustic Door',
    category: 'doors',
    layers: ['steel_skin', 'lead_sheet', 'mineral_core', 'viscoelastic', 'steel_skin'],
    color: '#363636',
    thickness: 0.083,
    physics: {
      rf_penetration_loss: 48.5,
      rf_permittivity: 20.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.32,
      thermal_resistance: 1.41,
      acoustic_absorption: 0.04,
      friction_static: 0.42,
      friction_dynamic: 0.35,
      density: 980,
      specific_heat: 620,
      lidar_reflectance: 0.0
    },
    description: 'High-performance acoustic door assembly. Recording studios, concert halls, broadcast facilities.'
  },
  {
    id: 'overhead_sectional',
    name: 'Sectional Overhead Door',
    category: 'doors',
    layers: ['steel_skin', 'polyurethane_core', 'steel_skin'],
    color: '#D3D3D3',
    thickness: 0.044,
    physics: {
      rf_penetration_loss: 26.5,
      rf_permittivity: 11.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.038,
      thermal_resistance: 2.11,
      acoustic_absorption: 0.05,
      friction_static: 0.42,
      friction_dynamic: 0.35,
      density: 140,
      specific_heat: 1400,
      lidar_reflectance: 0.0
    },
    description: 'Insulated steel sectional garage/loading door. R-12 polyurethane core.'
  },

  // ===========================================================================
  // WINDOWS
  // ===========================================================================
  {
    id: 'single_glazed',
    name: 'Single Glazed Window',
    category: 'windows',
    layers: ['glass'],
    color: '#ADD8E6',
    thickness: 0.006,
    physics: {
      rf_penetration_loss: 2.0,
      rf_permittivity: 5.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.0,
      thermal_resistance: 0.15,
      acoustic_absorption: 0.02,
      friction_static: 0.30,
      friction_dynamic: 0.22,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: '6mm clear float glass. Minimal thermal/acoustic performance. Historic or warm climate use.'
  },
  {
    id: 'double_glazed_clear',
    name: 'Double Glazed (Clear)',
    category: 'windows',
    layers: ['glass', 'air_cavity', 'glass'],
    color: '#87CEEB',
    thickness: 0.024,
    physics: {
      rf_penetration_loss: 3.8,
      rf_permittivity: 7.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.65,
      thermal_resistance: 0.35,
      acoustic_absorption: 0.03,
      friction_static: 0.30,
      friction_dynamic: 0.22,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: '6mm clear + 12mm air + 6mm clear. Standard dual-pane IGU.'
  },
  {
    id: 'double_glazed_low_e',
    name: 'Double Glazed Low-E',
    category: 'windows',
    layers: ['glass_low_e', 'argon', 'glass'],
    color: '#7EC8E3',
    thickness: 0.024,
    physics: {
      rf_penetration_loss: 5.2,
      rf_permittivity: 8.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.42,
      thermal_resistance: 0.56,
      acoustic_absorption: 0.03,
      friction_static: 0.30,
      friction_dynamic: 0.22,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: '6mm Low-E + 12mm argon + 6mm clear. Standard energy-efficient residential/commercial window.'
  },
  {
    id: 'double_glazed_low_e_tinted',
    name: 'Double Glazed Low-E Tinted',
    category: 'windows',
    layers: ['glass_tinted', 'argon', 'glass_low_e'],
    color: '#4682B4',
    thickness: 0.025,
    physics: {
      rf_penetration_loss: 6.8,
      rf_permittivity: 9.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.40,
      thermal_resistance: 0.62,
      acoustic_absorption: 0.03,
      friction_static: 0.30,
      friction_dynamic: 0.22,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: '6mm gray tint + 12mm argon + 6mm Low-E. Solar control with reduced SHGC.'
  },
  {
    id: 'triple_glazed',
    name: 'Triple Glazed Window',
    category: 'windows',
    layers: ['glass_low_e', 'argon', 'glass', 'argon', 'glass_low_e'],
    color: '#6CA6CD',
    thickness: 0.044,
    physics: {
      rf_penetration_loss: 8.5,
      rf_permittivity: 11.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.28,
      thermal_resistance: 1.06,
      acoustic_absorption: 0.04,
      friction_static: 0.30,
      friction_dynamic: 0.22,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: '4mm Low-E + 12mm argon + 4mm clear + 12mm argon + 4mm Low-E. Passive House performance.'
  },
  {
    id: 'triple_glazed_vacuum',
    name: 'Triple Glazed Vacuum',
    category: 'windows',
    layers: ['glass_low_e', 'vacuum', 'glass', 'argon', 'glass_low_e'],
    color: '#5B8FB9',
    thickness: 0.028,
    physics: {
      rf_penetration_loss: 9.2,
      rf_permittivity: 12.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.18,
      thermal_resistance: 1.76,
      acoustic_absorption: 0.04,
      friction_static: 0.30,
      friction_dynamic: 0.22,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: 'Advanced vacuum-insulated glazing with thin profile. R-10+ in compact assembly.'
  },
  {
    id: 'laminated_acoustic',
    name: 'Laminated Acoustic Glass',
    category: 'windows',
    layers: ['glass', 'acoustic_pvb', 'glass', 'air_cavity', 'glass'],
    color: '#8DB6CD',
    thickness: 0.032,
    physics: {
      rf_penetration_loss: 5.5,
      rf_permittivity: 8.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.55,
      thermal_resistance: 0.44,
      acoustic_absorption: 0.05,
      friction_static: 0.32,
      friction_dynamic: 0.24,
      density: 2480,
      specific_heat: 850,
      lidar_reflectance: 0.0
    },
    description: '6mm laminated (acoustic PVB) + 12mm air + 6mm clear. STC 40 for noise-sensitive locations.'
  },
  {
    id: 'electrochromic',
    name: 'Electrochromic Smart Glass',
    category: 'windows',
    layers: ['glass_electrochromic', 'argon', 'glass_low_e'],
    color: '#4169E1',
    thickness: 0.028,
    physics: {
      rf_penetration_loss: 8.5,
      rf_permittivity: 10.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.38,
      thermal_resistance: 0.70,
      acoustic_absorption: 0.03,
      friction_static: 0.30,
      friction_dynamic: 0.22,
      density: 2550,
      specific_heat: 850,
      lidar_reflectance: 0.0
    },
    description: 'Electronically tintable IGU. Dynamic SHGC from 0.09-0.41. No shades required.'
  },
  {
    id: 'spandrel_panel',
    name: 'Spandrel Glass Panel',
    category: 'windows',
    layers: ['glass_opacified', 'insulation', 'metal_back'],
    color: '#2F4F4F',
    thickness: 0.075,
    physics: {
      rf_penetration_loss: 18.5,
      rf_permittivity: 8.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.035,
      thermal_resistance: 2.82,
      acoustic_absorption: 0.06,
      friction_static: 0.35,
      friction_dynamic: 0.28,
      density: 350,
      specific_heat: 1200,
      lidar_reflectance: 0.0
    },
    description: 'Opacified glass with 50mm mineral wool insulation. Conceals floor slabs in curtain wall.'
  },
  {
    id: 'skylight_double',
    name: 'Double Glazed Skylight',
    category: 'windows',
    layers: ['glass_tempered', 'air_cavity', 'glass_low_e', 'aluminum_frame'],
    color: '#B0E0E6',
    thickness: 0.030,
    physics: {
      rf_penetration_loss: 4.5,
      rf_permittivity: 7.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.52,
      thermal_resistance: 0.44,
      acoustic_absorption: 0.03,
      friction_static: 0.28,
      friction_dynamic: 0.20,
      density: 2500,
      specific_heat: 840,
      lidar_reflectance: 0.0
    },
    description: 'Unit skylight with tempered outer lite and Low-E inner. Thermally broken aluminum curb.'
  },

  // ===========================================================================
  // SPECIAL PURPOSE
  // ===========================================================================
  {
    id: 'rf_shielding_copper',
    name: 'RF Shielding (Copper Mesh)',
    category: 'special',
    layers: ['gypsum', 'copper_mesh', 'gypsum'],
    color: '#B87333',
    thickness: 0.028,
    physics: {
      rf_penetration_loss: 85.0,
      rf_permittivity: 22.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.25,
      thermal_resistance: 0.62,
      acoustic_absorption: 0.05,
      friction_static: 0.50,
      friction_dynamic: 0.40,
      density: 780,
      specific_heat: 950,
      lidar_reflectance: 25.0
    },
    description: 'EMI/RFI shielded partition with copper mesh. >80dB attenuation for SCIF, MRI, data centers.'
  },
  {
    id: 'rf_shielding_steel',
    name: 'RF Shielding (Steel Panel)',
    category: 'special',
    layers: ['steel_plate', 'gypsum'],
    color: '#696969',
    thickness: 0.020,
    physics: {
      rf_penetration_loss: 95.0,
      rf_permittivity: 25.0,
      rf_conductivity: 0.01,
      thermal_conductivity: 18.0,
      thermal_resistance: 0.08,
      acoustic_absorption: 0.02,
      friction_static: 0.55,
      friction_dynamic: 0.45,
      density: 4200,
      specific_heat: 520,
      lidar_reflectance: 0.0
    },
    description: '3mm welded steel plate RF enclosure. Maximum shielding for anechoic chambers.'
  },
  {
    id: 'server_room_wall',
    name: 'Data Center Wall Assembly',
    category: 'special',
    layers: ['steel_panel', 'mineral_wool', 'steel_stud', 'vapor_barrier', 'gypsum'],
    color: '#4A5568',
    thickness: 0.178,
    physics: {
      rf_penetration_loss: 35.5,
      rf_permittivity: 14.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.042,
      thermal_resistance: 4.23,
      acoustic_absorption: 0.08,
      friction_static: 0.50,
      friction_dynamic: 0.42,
      density: 420,
      specific_heat: 920,
      lidar_reflectance: 0.2
    },
    description: 'Fire-rated partition with enhanced thermal and RF properties. 2-hour UL assembly.'
  },
  {
    id: 'acoustic_panel_studio',
    name: 'Studio Acoustic Panel',
    category: 'special',
    layers: ['fabric', 'glass_fiber', 'air_cavity'],
    color: '#2C3E50',
    thickness: 0.100,
    physics: {
      rf_penetration_loss: 0.5,
      rf_permittivity: 0.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.038,
      thermal_resistance: 2.64,
      acoustic_absorption: 0.95,
      friction_static: 0.55,
      friction_dynamic: 0.45,
      density: 48,
      specific_heat: 850,
      lidar_reflectance: 50.0
    },
    description: '100mm glass fiber panel with fabric wrap. NRC 0.95 for recording studios and home theaters.'
  },
  {
    id: 'acoustic_panel_bass_trap',
    name: 'Corner Bass Trap',
    category: 'special',
    layers: ['fabric', 'mineral_wool', 'air_cavity'],
    color: '#34495E',
    thickness: 0.300,
    physics: {
      rf_penetration_loss: 0.4,
      rf_permittivity: 0.1,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.038,
      thermal_resistance: 7.92,
      acoustic_absorption: 0.85,
      friction_static: 0.55,
      friction_dynamic: 0.45,
      density: 85,
      specific_heat: 850,
      lidar_reflectance: 55.0
    },
    description: '300mm deep corner-mounted bass trap. Extended low-frequency absorption down to 80Hz.'
  },
  {
    id: 'cleanroom_panel',
    name: 'Cleanroom Wall Panel',
    category: 'special',
    layers: ['steel_coated', 'gypsum', 'insulation', 'gypsum', 'steel_coated'],
    color: '#F0F0F0',
    thickness: 0.076,
    physics: {
      rf_penetration_loss: 28.5,
      rf_permittivity: 12.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.065,
      thermal_resistance: 2.11,
      acoustic_absorption: 0.04,
      friction_static: 0.38,
      friction_dynamic: 0.30,
      density: 280,
      specific_heat: 1050,
      lidar_reflectance: 0.0
    },
    description: 'Powder-coated steel cleanroom panel with flush joints. ISO Class 5-8 pharmaceutical/electronics.'
  },
  {
    id: 'lead_lined_wall',
    name: 'Lead-Lined X-Ray Wall',
    category: 'special',
    layers: ['gypsum', 'lead_sheet', 'gypsum'],
    color: '#3D3D3D',
    thickness: 0.035,
    physics: {
      rf_penetration_loss: 55.0,
      rf_permittivity: 18.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.45,
      thermal_resistance: 0.44,
      acoustic_absorption: 0.04,
      friction_static: 0.50,
      friction_dynamic: 0.40,
      density: 3200,
      specific_heat: 720,
      lidar_reflectance: 0.0
    },
    description: '1.6mm lead sheet between gypsum layers. 1/16" Pb equivalent for diagnostic X-ray rooms.'
  },
  {
    id: 'blast_resistant_wall',
    name: 'Blast Resistant Wall',
    category: 'special',
    layers: ['concrete_reinforced', 'steel_plate', 'concrete_reinforced'],
    color: '#505050',
    thickness: 0.406,
    physics: {
      rf_penetration_loss: 45.0,
      rf_permittivity: 15.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.5,
      thermal_resistance: 0.62,
      acoustic_absorption: 0.01,
      friction_static: 0.72,
      friction_dynamic: 0.62,
      density: 2600,
      specific_heat: 860,
      lidar_reflectance: 0.1
    },
    description: '400mm reinforced concrete with embedded steel plate. GSA Level C blast resistance.'
  },
  {
    id: 'bulletproof_glass',
    name: 'Bulletproof Glass (UL Level 3)',
    category: 'special',
    layers: ['glass', 'polycarbonate', 'glass', 'polycarbonate', 'glass'],
    color: '#698B69',
    thickness: 0.032,
    physics: {
      rf_penetration_loss: 5.8,
      rf_permittivity: 8.5,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.65,
      thermal_resistance: 0.35,
      acoustic_absorption: 0.04,
      friction_static: 0.35,
      friction_dynamic: 0.28,
      density: 2350,
      specific_heat: 900,
      lidar_reflectance: 0.0
    },
    description: 'Glass-clad polycarbonate laminate. Stops .44 Magnum. Banks, embassies, secure facilities.'
  },
  {
    id: 'green_wall',
    name: 'Living Wall System',
    category: 'special',
    layers: ['plants', 'growing_medium', 'drainage', 'waterproof', 'gypsum'],
    color: '#228B22',
    thickness: 0.200,
    physics: {
      rf_penetration_loss: 4.5,
      rf_permittivity: 1.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.18,
      thermal_resistance: 1.76,
      acoustic_absorption: 0.65,
      friction_static: 0.75,
      friction_dynamic: 0.65,
      density: 450,
      specific_heat: 2800,
      lidar_reflectance: 45.0
    },
    description: 'Modular living wall with integrated irrigation. Biophilic design, improved IAQ, noise reduction.'
  },
  {
    id: 'thermal_mass_wall',
    name: 'Trombe Wall (Thermal Mass)',
    category: 'special',
    layers: ['glass', 'air_cavity', 'concrete_dark'],
    color: '#2F2F2F',
    thickness: 0.320,
    physics: {
      rf_penetration_loss: 22.5,
      rf_permittivity: 6.8,
      rf_conductivity: 0.01,
      thermal_conductivity: 1.4,
      thermal_resistance: 0.44,
      acoustic_absorption: 0.02,
      friction_static: 0.70,
      friction_dynamic: 0.60,
      density: 2350,
      specific_heat: 920,
      lidar_reflectance: 0.5
    },
    description: 'Passive solar wall: glazing + air gap + 300mm dark concrete mass. Thermal lag heating/cooling.'
  },
  {
    id: 'phase_change_wall',
    name: 'Phase Change Material Wall',
    category: 'special',
    layers: ['gypsum_pcm', 'insulation', 'sheathing'],
    color: '#6495ED',
    thickness: 0.115,
    physics: {
      rf_penetration_loss: 3.2,
      rf_permittivity: 1.2,
      rf_conductivity: 0.01,
      thermal_conductivity: 0.18,
      thermal_resistance: 2.29,
      acoustic_absorption: 0.06,
      friction_static: 0.50,
      friction_dynamic: 0.40,
      density: 820,
      specific_heat: 4500,
      lidar_reflectance: 18.0
    },
    description: 'PCM-infused gypsum with micro-encapsulated paraffin. Peak load shifting via latent heat storage.'
  }
];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get a material by its unique ID
 * @param {string} id - Material ID
 * @returns {Object|undefined} Material object or undefined if not found
 */
export function getMaterialById(id) {
  return MATERIALS.find(m => m.id === id);
}

/**
 * Get all materials in a category
 * @param {string} category - Category ID
 * @returns {Array} Array of materials in that category
 */
export function getMaterialsByCategory(category) {
  return MATERIALS.filter(m => m.category === category);
}

/**
 * Search materials by name or description
 * @param {string} query - Search query
 * @returns {Array} Matching materials
 */
export function searchMaterials(query) {
  const lowerQuery = query.toLowerCase();
  return MATERIALS.filter(m => 
    m.name.toLowerCase().includes(lowerQuery) ||
    m.description.toLowerCase().includes(lowerQuery) ||
    m.id.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get materials within a physics property range
 * @param {string} property - Physics property name
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {Array} Materials within range
 */
export function getMaterialsByPhysicsRange(property, min, max) {
  return MATERIALS.filter(m => {
    const value = m.physics[property];
    return value !== undefined && value >= min && value <= max;
  });
}

/**
 * Get physics channel metadata by ID
 * @param {string} id - Channel ID
 * @returns {Object|undefined} Channel metadata
 */
export function getPhysicsChannel(id) {
  return PHYSICS_CHANNELS.find(c => c.id === id);
}

/**
 * Calculate composite R-value for assembly
 * @param {Array<string>} materialIds - Array of material IDs (layered)
 * @returns {number} Combined R-value
 */
export function calculateCompositeRValue(materialIds) {
  return materialIds.reduce((total, id) => {
    const material = getMaterialById(id);
    return total + (material?.physics.thermal_resistance || 0);
  }, 0);
}

/**
 * Get materials sorted by a physics property
 * @param {string} property - Physics property name
 * @param {boolean} descending - Sort descending (default: true)
 * @returns {Array} Sorted materials
 */
export function getMaterialsSortedByPhysics(property, descending = true) {
  return [...MATERIALS].sort((a, b) => {
    const valA = a.physics[property] ?? 0;
    const valB = b.physics[property] ?? 0;
    return descending ? valB - valA : valA - valB;
  });
}

/**
 * Get category display info
 * @param {string} categoryId - Category ID
 * @returns {Object|undefined} Category info
 */
export function getCategoryInfo(categoryId) {
  return CATEGORIES.find(c => c.id === categoryId);
}

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default {
  MATERIALS,
  PHYSICS_CHANNELS,
  CATEGORIES,
  getMaterialById,
  getMaterialsByCategory,
  searchMaterials,
  getMaterialsByPhysicsRange,
  getPhysicsChannel,
  calculateCompositeRValue,
  getMaterialsSortedByPhysics,
  getCategoryInfo
};
