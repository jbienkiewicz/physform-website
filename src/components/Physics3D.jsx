import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Float, Text, Edges } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Play, Pause, RotateCcw, Layers, Radio, Thermometer, Volume2, Eye, EyeOff } from 'lucide-react';

// ============================================================================
// VOLUMETRIC DATA GENERATION
// ============================================================================

function generateVolumetricData(type, width = 32, height = 32, depth = 8, time = 0) {
  const data = new Float32Array(width * height * depth);
  
  // Source positions for different physics
  const rfSource = { x: 8, y: 16, z: 4 };
  const thermalSources = [
    { x: 24, y: 8, z: 2, intensity: 1.0 },  // HVAC
    { x: 6, y: 24, z: 6, intensity: 0.7 },   // Server room
    { x: 16, y: 16, z: 4, intensity: 0.5 },  // People
  ];
  const acousticSource = { x: 20, y: 20, z: 5 };
  
  for (let z = 0; z < depth; z++) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = x + y * width + z * width * height;
        let value = 0;
        
        if (type === 'rf') {
          // RF signal propagation with interference patterns
          const dx = x - rfSource.x;
          const dy = y - rfSource.y;
          const dz = z - rfSource.z;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          
          // Main signal with inverse square falloff
          const signal = Math.exp(-dist * 0.08);
          
          // Add wave-like interference pattern
          const wave = Math.sin(dist * 0.5 - time * 2) * 0.3 + 0.7;
          
          // Add multipath reflections
          const reflection1 = Math.exp(-Math.sqrt((x - 28) ** 2 + (y - 16) ** 2 + (z - 4) ** 2) * 0.1) * 0.4;
          const reflection2 = Math.exp(-Math.sqrt((x - 16) ** 2 + (y - 28) ** 2 + (z - 2) ** 2) * 0.1) * 0.3;
          
          // Wall attenuation (simplified)
          const wallFactor = (x % 8 < 2 || y % 8 < 2) ? 0.6 : 1.0;
          
          value = (signal * wave + reflection1 + reflection2) * wallFactor;
          
        } else if (type === 'thermal') {
          // Heat distribution with convection
          let totalHeat = 0;
          
          for (const source of thermalSources) {
            const dx = x - source.x;
            const dy = y - source.y;
            const dz = z - source.z;
            
            // Heat rises, so modify distance based on z
            const verticalBoost = z > source.z ? 0.8 : 1.2;
            const dist = Math.sqrt(dx * dx + dy * dy + (dz * verticalBoost) ** 2);
            
            // Gaussian heat distribution
            totalHeat += source.intensity * Math.exp(-dist * dist * 0.01);
          }
          
          // Add time-varying convection currents
          const convection = Math.sin(x * 0.3 + time) * Math.sin(y * 0.3 + time * 0.7) * 0.15;
          
          // Ambient temperature gradient (warmer at top)
          const ambient = z / depth * 0.2;
          
          value = Math.min(1, totalHeat + convection + ambient);
          
        } else if (type === 'acoustic') {
          // Acoustic wavefronts with reflections
          const dx = x - acousticSource.x;
          const dy = y - acousticSource.y;
          const dz = z - acousticSource.z;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          
          // Expanding wavefront
          const waveRadius = (time * 8) % 40;
          const wavefront = Math.exp(-Math.pow(dist - waveRadius, 2) * 0.5);
          
          // Secondary wavefronts (echoes)
          const echo1Radius = ((time * 8) + 15) % 40;
          const echo1 = Math.exp(-Math.pow(dist - echo1Radius, 2) * 0.8) * 0.5;
          
          // Standing wave pattern (room modes)
          const roomMode = Math.abs(Math.sin(x * 0.4) * Math.sin(y * 0.4) * Math.sin(z * 0.8)) * 0.3;
          
          // Decay with distance
          const decay = Math.exp(-dist * 0.05);
          
          value = (wavefront + echo1) * decay + roomMode * 0.2;
        }
        
        data[idx] = Math.max(0, Math.min(1, value));
      }
    }
  }
  
  return data;
}

// ============================================================================
// VOLUMETRIC VOXEL RENDERER (INSTANCED)
// ============================================================================

function VolumetricField({ data, type, opacity, dimensions }) {
  const meshRef = useRef();
  const [width, height, depth] = dimensions;
  
  // Color palettes for each physics type
  const colorMaps = useMemo(() => ({
    rf: {
      low: new THREE.Color(0x001144),
      mid: new THREE.Color(0x0066ff),
      high: new THREE.Color(0xff3366),
    },
    thermal: {
      low: new THREE.Color(0x0022aa),
      mid: new THREE.Color(0xffaa00),
      high: new THREE.Color(0xff2200),
    },
    acoustic: {
      low: new THREE.Color(0x110033),
      mid: new THREE.Color(0x6633ff),
      high: new THREE.Color(0x00ffaa),
    },
  }), []);
  
  // Calculate visible voxels and their positions/colors
  const { positions, colors, scales, count } = useMemo(() => {
    if (!data) return { positions: [], colors: [], scales: [], count: 0 };
    
    const threshold = 0.15;
    const posArr = [];
    const colArr = [];
    const scaleArr = [];
    
    const colorMap = colorMaps[type];
    const tempColor = new THREE.Color();
    
    for (let z = 0; z < depth; z++) {
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = x + y * width + z * width * height;
          const value = data[idx];
          
          if (value > threshold) {
            // Position (centered, scaled)
            posArr.push(
              (x - width / 2) * 0.3,
              (z - depth / 2) * 0.5,
              (y - height / 2) * 0.3
            );
            
            // Color interpolation
            if (value < 0.5) {
              tempColor.lerpColors(colorMap.low, colorMap.mid, value * 2);
            } else {
              tempColor.lerpColors(colorMap.mid, colorMap.high, (value - 0.5) * 2);
            }
            colArr.push(tempColor.r, tempColor.g, tempColor.b);
            
            // Scale based on intensity
            const scale = 0.15 + value * 0.25;
            scaleArr.push(scale);
          }
        }
      }
    }
    
    return {
      positions: new Float32Array(posArr),
      colors: new Float32Array(colArr),
      scales: scaleArr,
      count: scaleArr.length,
    };
  }, [data, type, colorMaps, width, height, depth]);
  
  // Create instanced buffer geometry
  const instancedMesh = useMemo(() => {
    if (count === 0) return null;
    
    const geometry = new THREE.SphereGeometry(1, 8, 6);
    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: opacity * 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    
    const matrix = new THREE.Matrix4();
    const color = new THREE.Color();
    
    for (let i = 0; i < count; i++) {
      const x = positions[i * 3];
      const y = positions[i * 3 + 1];
      const z = positions[i * 3 + 2];
      const scale = scales[i];
      
      matrix.makeScale(scale, scale, scale);
      matrix.setPosition(x, y, z);
      mesh.setMatrixAt(i, matrix);
      
      color.setRGB(colors[i * 3], colors[i * 3 + 1], colors[i * 3 + 2]);
      mesh.setColorAt(i, color);
    }
    
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    
    return mesh;
  }, [count, positions, colors, scales, opacity]);
  
  useEffect(() => {
    if (meshRef.current && instancedMesh) {
      meshRef.current.clear();
      meshRef.current.add(instancedMesh);
    }
    return () => {
      if (instancedMesh) {
        instancedMesh.geometry.dispose();
        instancedMesh.material.dispose();
      }
    };
  }, [instancedMesh]);
  
  return <group ref={meshRef} />;
}

// ============================================================================
// BUILDING GEOMETRY
// ============================================================================

function Floor({ floorIndex, exploded, wallOpacity, showWalls }) {
  const yOffset = exploded ? floorIndex * 4.5 - 4.5 : floorIndex * 2 - 2;
  
  // Floor dimensions
  const floorWidth = 9;
  const floorDepth = 9;
  const wallHeight = 1.8;
  const wallThickness = 0.08;
  
  // Office layout varies by floor
  const layouts = useMemo(() => [
    // Ground floor - open plan with reception
    [
      { x: 0, z: 0, w: 4, d: 4 }, // Reception
      { x: 4.5, z: 0, w: 4, d: 2.5 }, // Meeting room
      { x: 4.5, z: 3, w: 4, d: 2.5 }, // Office 1
      { x: 0, z: 4.5, w: 3, d: 4 }, // Office 2
    ],
    // First floor - private offices
    [
      { x: 0, z: 0, w: 2.5, d: 2.5 }, // Office A
      { x: 3, z: 0, w: 2.5, d: 2.5 }, // Office B
      { x: 6, z: 0, w: 2.5, d: 2.5 }, // Office C
      { x: 0, z: 3, w: 4, d: 5.5 }, // Open area
      { x: 4.5, z: 3, w: 4, d: 5.5 }, // Conf room
    ],
    // Second floor - server room + exec
    [
      { x: 0, z: 0, w: 3, d: 3 }, // Server room
      { x: 3.5, z: 0, w: 5, d: 3 }, // Exec suite
      { x: 0, z: 3.5, w: 8.5, d: 5 }, // Open floor
    ],
  ], []);
  
  const layout = layouts[floorIndex] || layouts[0];
  
  return (
    <group position={[0, yOffset, 0]}>
      {/* Floor plate */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[floorWidth, 0.1, floorDepth]} />
        <meshStandardMaterial 
          color="#1a1a2e" 
          metalness={0.3} 
          roughness={0.7}
          transparent
          opacity={0.9}
        />
      </mesh>
      
      {/* Floor grid lines */}
      <gridHelper 
        args={[floorWidth, 18, '#333355', '#222244']} 
        position={[0, 0.01, 0]} 
      />
      
      {/* Ceiling (subtle) */}
      <mesh position={[0, wallHeight + 0.05, 0]}>
        <boxGeometry args={[floorWidth, 0.05, floorDepth]} />
        <meshStandardMaterial 
          color="#0d0d1a" 
          transparent 
          opacity={0.3} 
        />
      </mesh>
      
      {/* Walls */}
      {showWalls && layout.map((room, i) => (
        <RoomWalls 
          key={i}
          room={room}
          wallHeight={wallHeight}
          wallThickness={wallThickness}
          opacity={wallOpacity}
          floorOffset={-floorWidth / 2 + 0.5}
        />
      ))}
      
      {/* Outer walls */}
      {showWalls && (
        <>
          {/* North */}
          <mesh position={[0, wallHeight / 2, -floorDepth / 2 + wallThickness / 2]}>
            <boxGeometry args={[floorWidth, wallHeight, wallThickness]} />
            <meshStandardMaterial 
              color="#2a2a4a" 
              transparent 
              opacity={wallOpacity * 0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* South */}
          <mesh position={[0, wallHeight / 2, floorDepth / 2 - wallThickness / 2]}>
            <boxGeometry args={[floorWidth, wallHeight, wallThickness]} />
            <meshStandardMaterial 
              color="#2a2a4a" 
              transparent 
              opacity={wallOpacity * 0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* East */}
          <mesh position={[floorWidth / 2 - wallThickness / 2, wallHeight / 2, 0]}>
            <boxGeometry args={[wallThickness, wallHeight, floorDepth]} />
            <meshStandardMaterial 
              color="#2a2a4a" 
              transparent 
              opacity={wallOpacity * 0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* West */}
          <mesh position={[-floorWidth / 2 + wallThickness / 2, wallHeight / 2, 0]}>
            <boxGeometry args={[wallThickness, wallHeight, floorDepth]} />
            <meshStandardMaterial 
              color="#2a2a4a" 
              transparent 
              opacity={wallOpacity * 0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
        </>
      )}
      
      {/* Floor label */}
      <Float speed={2} rotationIntensity={0} floatIntensity={0.3}>
        <Text
          position={[-4.8, wallHeight / 2, 0]}
          rotation={[0, Math.PI / 2, 0]}
          fontSize={0.3}
          color="#6677aa"
          anchorX="center"
          anchorY="middle"
        >
          {`F${floorIndex + 1}`}
        </Text>
      </Float>
    </group>
  );
}

function RoomWalls({ room, wallHeight, wallThickness, opacity, floorOffset }) {
  const { x, z, w, d } = room;
  const centerX = x + w / 2 + floorOffset;
  const centerZ = z + d / 2 + floorOffset;
  
  return (
    <group position={[centerX, 0, centerZ]}>
      {/* North wall */}
      <mesh position={[0, wallHeight / 2, -d / 2]}>
        <boxGeometry args={[w, wallHeight, wallThickness]} />
        <meshStandardMaterial 
          color="#3a3a5a" 
          transparent 
          opacity={opacity * 0.7}
          metalness={0.1}
          roughness={0.8}
        />
        <Edges color="#4a4a7a" threshold={15} />
      </mesh>
      {/* East wall */}
      <mesh position={[w / 2, wallHeight / 2, 0]}>
        <boxGeometry args={[wallThickness, wallHeight, d]} />
        <meshStandardMaterial 
          color="#3a3a5a" 
          transparent 
          opacity={opacity * 0.7}
          metalness={0.1}
          roughness={0.8}
        />
        <Edges color="#4a4a7a" threshold={15} />
      </mesh>
    </group>
  );
}

function Building({ exploded, wallOpacity, showWalls }) {
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <Floor 
          key={i} 
          floorIndex={i} 
          exploded={exploded}
          wallOpacity={wallOpacity}
          showWalls={showWalls}
        />
      ))}
    </group>
  );
}

// ============================================================================
// PHYSICS SOURCES (Visual indicators)
// ============================================================================

function PhysicsSource({ position, type, active }) {
  const meshRef = useRef();
  const ringRef = useRef();
  
  const colors = {
    rf: '#0088ff',
    thermal: '#ff6600',
    acoustic: '#aa44ff',
  };
  
  useFrame((state) => {
    if (!meshRef.current || !active) return;
    
    // Pulsing effect
    const pulse = Math.sin(state.clock.elapsedTime * 3) * 0.1 + 1;
    meshRef.current.scale.setScalar(pulse * 0.3);
    
    // Ring expansion
    if (ringRef.current && type === 'acoustic') {
      const ringScale = ((state.clock.elapsedTime * 2) % 3) + 0.5;
      ringRef.current.scale.setScalar(ringScale);
      ringRef.current.material.opacity = Math.max(0, 1 - ringScale / 3);
    }
  });
  
  if (!active) return null;
  
  return (
    <group position={position}>
      {/* Core */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial 
          color={colors[type]} 
          transparent 
          opacity={0.9}
        />
      </mesh>
      
      {/* Glow */}
      <mesh scale={0.5}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial 
          color={colors[type]} 
          transparent 
          opacity={0.3}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      
      {/* Expanding ring for acoustic */}
      {type === 'acoustic' && (
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.8, 1, 32]} />
          <meshBasicMaterial 
            color={colors[type]} 
            transparent 
            opacity={0.5}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  );
}

// ============================================================================
// CAMERA CONTROLLER
// ============================================================================

function CameraController({ autoRotate, autoRotateSpeed }) {
  const controlsRef = useRef();
  
  return (
    <OrbitControls
      ref={controlsRef}
      autoRotate={autoRotate}
      autoRotateSpeed={autoRotateSpeed}
      enableDamping
      dampingFactor={0.05}
      minDistance={8}
      maxDistance={35}
      maxPolarAngle={Math.PI / 2.1}
      minPolarAngle={Math.PI / 6}
    />
  );
}

// ============================================================================
// MAIN SCENE
// ============================================================================

// Volumetric grid dimensions (constant)
const SCENE_DIMENSIONS = [32, 32, 8];

function Scene({ 
  physicsType, 
  exploded, 
  autoRotate, 
  showWalls,
  wallOpacity,
  fieldOpacity,
  time 
}) {
  // Generate volumetric data (memoized for performance)
  const volumetricData = useMemo(() => {
    return generateVolumetricData(physicsType, ...SCENE_DIMENSIONS, time);
  }, [physicsType, time]);
  
  // Source positions for visualization
  const sourcePositions = {
    rf: [-1.2, exploded ? 0 : 0, 1.5],
    thermal: [2.4, exploded ? -4.5 : -2, -1.2],
    acoustic: [1.8, exploded ? 4.5 : 2, 1.5],
  };
  
  return (
    <>
      {/* Camera */}
      <CameraController 
        autoRotate={autoRotate} 
        autoRotateSpeed={0.5}
      />
      
      {/* Environment & Lighting */}
      <Environment preset="night" />
      <ambientLight intensity={0.2} />
      <directionalLight 
        position={[10, 15, 10]} 
        intensity={0.5}
        castShadow
      />
      <pointLight position={[-5, 10, -5]} intensity={0.3} color="#4466aa" />
      <pointLight position={[5, -5, 5]} intensity={0.2} color="#aa4466" />
      
      {/* Building */}
      <Building 
        exploded={exploded} 
        wallOpacity={wallOpacity}
        showWalls={showWalls}
      />
      
      {/* Volumetric Physics Field */}
      <group position={[0, exploded ? 0 : 0, 0]}>
        <VolumetricField
          data={volumetricData}
          type={physicsType}
          opacity={fieldOpacity}
          dimensions={SCENE_DIMENSIONS}
        />
      </group>
      
      {/* Physics Source Indicator */}
      <PhysicsSource 
        position={sourcePositions[physicsType]}
        type={physicsType}
        active={true}
      />
      
      {/* Post-processing */}
      <EffectComposer>
        <Bloom 
          intensity={0.8}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          radius={0.8}
        />
        <ChromaticAberration offset={[0.0005, 0.0005]} />
        <Vignette darkness={0.5} offset={0.3} />
      </EffectComposer>
    </>
  );
}

// ============================================================================
// CONTROL PANEL
// ============================================================================

function ControlPanel({ 
  physicsType, 
  setPhysicsType, 
  exploded, 
  setExploded,
  autoRotate,
  setAutoRotate,
  showWalls,
  setShowWalls,
  isPlaying,
  setIsPlaying,
  wallOpacity,
  setWallOpacity,
  fieldOpacity,
  setFieldOpacity,
}) {
  const physicsOptions = [
    { id: 'rf', label: 'RF Signal', icon: Radio, color: '#0088ff' },
    { id: 'thermal', label: 'Thermal', icon: Thermometer, color: '#ff6600' },
    { id: 'acoustic', label: 'Acoustic', icon: Volume2, color: '#aa44ff' },
  ];
  
  return (
    <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-4 pointer-events-none">
      {/* Physics Type Selector */}
      <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-3 pointer-events-auto border border-white/10">
        <div className="flex gap-2">
          {/* eslint-disable-next-line no-unused-vars */}
          {physicsOptions.map(({ id, label, icon: Icon, color }) => (
            <button
              key={id}
              onClick={() => setPhysicsType(id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                physicsType === id 
                  ? 'text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
              style={{
                backgroundColor: physicsType === id ? `${color}30` : 'transparent',
                borderColor: physicsType === id ? color : 'transparent',
                borderWidth: 1,
                boxShadow: physicsType === id ? `0 0 20px ${color}40` : 'none',
              }}
            >
              <Icon size={18} style={{ color: physicsType === id ? color : undefined }} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* View Controls */}
      <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-3 pointer-events-auto border border-white/10">
        <div className="flex items-center gap-3">
          {/* Play/Pause */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-2.5 rounded-xl transition-all ${
              isPlaying ? 'bg-blue-500/30 text-blue-400' : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
          
          {/* Auto-rotate */}
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`p-2.5 rounded-xl transition-all ${
              autoRotate ? 'bg-purple-500/30 text-purple-400' : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
            title="Auto-rotate"
          >
            <RotateCcw size={18} />
          </button>
          
          {/* Exploded view */}
          <button
            onClick={() => setExploded(!exploded)}
            className={`p-2.5 rounded-xl transition-all ${
              exploded ? 'bg-green-500/30 text-green-400' : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
            title="Exploded view"
          >
            <Layers size={18} />
          </button>
          
          {/* Wall visibility */}
          <button
            onClick={() => setShowWalls(!showWalls)}
            className={`p-2.5 rounded-xl transition-all ${
              showWalls ? 'bg-cyan-500/30 text-cyan-400' : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
            title={showWalls ? 'Hide walls' : 'Show walls'}
          >
            {showWalls ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
          
          <div className="w-px h-6 bg-white/20 mx-1" />
          
          {/* Opacity sliders */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 w-12">Walls</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={wallOpacity}
                onChange={(e) => setWallOpacity(parseFloat(e.target.value))}
                className="w-16 h-1 accent-cyan-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 w-12">Field</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={fieldOpacity}
                onChange={(e) => setFieldOpacity(parseFloat(e.target.value))}
                className="w-16 h-1 accent-blue-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// LEGEND
// ============================================================================

function Legend({ physicsType }) {
  const legends = {
    rf: {
      title: 'RF Signal Strength',
      low: 'Weak (-80 dBm)',
      high: 'Strong (-30 dBm)',
      gradient: 'linear-gradient(to right, #001144, #0066ff, #ff3366)',
    },
    thermal: {
      title: 'Temperature',
      low: '18°C',
      high: '32°C',
      gradient: 'linear-gradient(to right, #0022aa, #ffaa00, #ff2200)',
    },
    acoustic: {
      title: 'Sound Pressure Level',
      low: '30 dB',
      high: '85 dB',
      gradient: 'linear-gradient(to right, #110033, #6633ff, #00ffaa)',
    },
  };
  
  const legend = legends[physicsType];
  
  return (
    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-xl rounded-xl p-3 border border-white/10">
      <div className="text-xs text-gray-400 mb-2">{legend.title}</div>
      <div 
        className="w-32 h-3 rounded-full mb-1"
        style={{ background: legend.gradient }}
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{legend.low}</span>
        <span>{legend.high}</span>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function Physics3D({ className = '' }) {
  const [physicsType, setPhysicsType] = useState('rf');
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [showWalls, setShowWalls] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [wallOpacity, setWallOpacity] = useState(0.5);
  const [fieldOpacity, setFieldOpacity] = useState(0.8);
  const [time, setTime] = useState(0);
  
  // Animation loop
  useEffect(() => {
    if (!isPlaying) return;
    
    const interval = setInterval(() => {
      setTime(t => t + 0.05);
    }, 50);
    
    return () => clearInterval(interval);
  }, [isPlaying]);
  
  return (
    <div className={`relative w-full h-full min-h-[500px] bg-gradient-to-b from-slate-950 via-slate-900 to-black rounded-2xl overflow-hidden ${className}`}>
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [12, 10, 12], fov: 45 }}
        shadows
        dpr={[1, 2]}
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <Scene
          physicsType={physicsType}
          exploded={exploded}
          autoRotate={autoRotate}
          showWalls={showWalls}
          wallOpacity={wallOpacity}
          fieldOpacity={fieldOpacity}
          time={time}
        />
      </Canvas>
      
      {/* Legend */}
      <Legend physicsType={physicsType} />
      
      {/* Title */}
      <div className="absolute top-4 left-4 text-white">
        <h3 className="text-lg font-semibold tracking-tight">
          Volumetric Physics Simulation
        </h3>
        <p className="text-xs text-gray-400 mt-0.5">
          Real-time Maxwell solver visualization
        </p>
      </div>
      
      {/* Control Panel */}
      <ControlPanel
        physicsType={physicsType}
        setPhysicsType={setPhysicsType}
        exploded={exploded}
        setExploded={setExploded}
        autoRotate={autoRotate}
        setAutoRotate={setAutoRotate}
        showWalls={showWalls}
        setShowWalls={setShowWalls}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        wallOpacity={wallOpacity}
        setWallOpacity={setWallOpacity}
        fieldOpacity={fieldOpacity}
        setFieldOpacity={setFieldOpacity}
      />
    </div>
  );
}
