import { useRef, useMemo, useState, useEffect, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Text, Line, Html } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Play, Pause, RotateCcw, Radio, Thermometer, Volume2, Wifi, WifiOff } from 'lucide-react';

// ============================================================================
// BUILDING LAYOUT - Office floor plan with RF-affecting materials
// ============================================================================

const BUILDING = {
  width: 12,
  depth: 10,
  height: 2.5,
  walls: [
    // Outer walls (glass/aluminum - low attenuation)
    { x: 0, z: 0, w: 12, d: 0.15, h: 2.5, material: 'glass', attenuation: 3 },
    { x: 0, z: 9.85, w: 12, d: 0.15, h: 2.5, material: 'glass', attenuation: 3 },
    { x: 0, z: 0, w: 0.15, d: 10, h: 2.5, material: 'glass', attenuation: 3 },
    { x: 11.85, z: 0, w: 0.15, d: 10, h: 2.5, material: 'glass', attenuation: 3 },
    
    // Concrete core (center) - HIGH attenuation (45dB)
    { x: 5, z: 3.5, w: 2, d: 3, h: 2.5, material: 'concrete', attenuation: 45, core: true },
    
    // Interior drywall partitions (low attenuation)
    { x: 3.5, z: 0.15, w: 0.1, d: 3.2, h: 2.5, material: 'drywall', attenuation: 5 },
    { x: 8.5, z: 0.15, w: 0.1, d: 3.2, h: 2.5, material: 'drywall', attenuation: 5 },
    { x: 3.5, z: 6.65, w: 0.1, d: 3.2, h: 2.5, material: 'drywall', attenuation: 5 },
    { x: 8.5, z: 6.65, w: 0.1, d: 3.2, h: 2.5, material: 'drywall', attenuation: 5 },
  ],
  rooms: [
    { name: 'Office A', x: 0.15, z: 0.15, w: 3.35, d: 3.2 },
    { name: 'Office B', x: 8.5, z: 0.15, w: 3.35, d: 3.2 },
    { name: 'Office C', x: 0.15, z: 6.65, w: 3.35, d: 3.2 },
    { name: 'Office D', x: 8.5, z: 6.65, w: 3.35, d: 3.2 },
    { name: 'Core', x: 5, z: 3.5, w: 2, d: 3 },
    { name: 'Corridor', x: 3.6, z: 3.35, w: 4.8, d: 3.3 },
  ],
  wifiSource: { x: 1.5, z: 1.5 }, // WiFi router in Office A
  start: { x: 1.5, z: 8.5 },      // Start in Office C
  goal: { x: 10.5, z: 1.5 },      // Goal in Office B
};

// ============================================================================
// RF SIGNAL FIELD GENERATOR
// ============================================================================

function generateRFField(resolution = 48) {
  const field = new Float32Array(resolution * resolution);
  const { width, depth, wifiSource, walls } = BUILDING;
  
  for (let iz = 0; iz < resolution; iz++) {
    for (let ix = 0; ix < resolution; ix++) {
      const x = (ix / resolution) * width;
      const z = (iz / resolution) * depth;
      
      // Distance from WiFi source
      const dx = x - wifiSource.x;
      const dz = z - wifiSource.z;
      const distance = Math.sqrt(dx * dx + dz * dz);
      
      // Base signal (inverse square law)
      let signal = Math.max(0, 1 - distance * 0.08);
      
      // Calculate attenuation from walls between source and point
      for (const wall of walls) {
        // Simple ray-box intersection for attenuation
        if (wall.core) {
          // Check if line from source to point passes through concrete core
          const coreX1 = wall.x, coreX2 = wall.x + wall.w;
          const coreZ1 = wall.z, coreZ2 = wall.z + wall.d;
          
          // Simplified: check if point is "behind" core relative to source
          const sourceToPoint = { x: x - wifiSource.x, z: z - wifiSource.z };
          const sourceToCore = { 
            x: (coreX1 + coreX2) / 2 - wifiSource.x, 
            z: (coreZ1 + coreZ2) / 2 - wifiSource.z 
          };
          
          // Check if we need to pass through core
          const dot = sourceToPoint.x * sourceToCore.x + sourceToPoint.z * sourceToCore.z;
          const coreDist = Math.sqrt(sourceToCore.x ** 2 + sourceToCore.z ** 2);
          const pointDist = Math.sqrt(sourceToPoint.x ** 2 + sourceToPoint.z ** 2);
          
          if (dot > 0 && pointDist > coreDist * 0.8) {
            // Check if point is on far side of core
            const coreCenter = { x: (coreX1 + coreX2) / 2, z: (coreZ1 + coreZ2) / 2 };
            const distToCore = Math.sqrt((x - coreCenter.x) ** 2 + (z - coreCenter.z) ** 2);
            
            // Apply heavy attenuation for concrete core
            if (distToCore < 3) {
              const attenuationFactor = Math.exp(-wall.attenuation / 15);
              signal *= attenuationFactor;
            }
          }
        }
      }
      
      // Clamp to [0, 1]
      field[iz * resolution + ix] = Math.max(0, Math.min(1, signal));
    }
  }
  
  return field;
}

// Generate thermal field (heat sources at core + equipment)
function generateThermalField(resolution = 48) {
  const field = new Float32Array(resolution * resolution);
  const { width, depth } = BUILDING;
  
  const heatSources = [
    { x: 6, z: 5, intensity: 1.0 },    // Core (mechanical)
    { x: 10, z: 2, intensity: 0.6 },   // Server rack
    { x: 2, z: 8, intensity: 0.4 },    // Office equipment
  ];
  
  for (let iz = 0; iz < resolution; iz++) {
    for (let ix = 0; ix < resolution; ix++) {
      const x = (ix / resolution) * width;
      const z = (iz / resolution) * depth;
      
      let heat = 0.15; // Ambient
      
      for (const source of heatSources) {
        const dx = x - source.x;
        const dz = z - source.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        heat += source.intensity * Math.exp(-dist * 0.4);
      }
      
      field[iz * resolution + ix] = Math.min(1, heat);
    }
  }
  
  return field;
}

// Generate acoustic field (sound sources)
function generateAcousticField(resolution = 48, time = 0) {
  const field = new Float32Array(resolution * resolution);
  const { width, depth } = BUILDING;
  
  const acousticSource = { x: 6, z: 5 }; // HVAC in core
  
  for (let iz = 0; iz < resolution; iz++) {
    for (let ix = 0; ix < resolution; ix++) {
      const x = (ix / resolution) * width;
      const z = (iz / resolution) * depth;
      
      const dx = x - acousticSource.x;
      const dz = z - acousticSource.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      
      // Expanding wave pattern
      const waveRadius = (time * 3) % 15;
      const wave = Math.exp(-Math.pow(dist - waveRadius, 2) * 0.3) * 0.7;
      
      // Standing waves
      const standing = Math.abs(Math.sin(x * 0.8) * Math.sin(z * 0.8)) * 0.3;
      
      field[iz * resolution + ix] = Math.min(1, wave + standing * Math.exp(-dist * 0.1));
    }
  }
  
  return field;
}

// ============================================================================
// ROBOT PATHS
// ============================================================================

// Physics-aware path (avoids dead zones, goes around core)
const PHYSICS_PATH = [
  { x: 1.5, z: 8.5, t: 0 },
  { x: 2.0, z: 7.0, t: 1.5 },
  { x: 2.5, z: 5.5, t: 3 },
  { x: 3.0, z: 4.5, t: 4.5 },
  { x: 3.5, z: 3.8, t: 6 },      // Enter corridor from left side
  { x: 4.5, z: 3.5, t: 7.5 },
  { x: 4.8, z: 2.5, t: 9 },      // Go AROUND the core (north side)
  { x: 5.5, z: 1.5, t: 10.5 },
  { x: 6.5, z: 1.2, t: 12 },
  { x: 7.5, z: 1.5, t: 13.5 },
  { x: 8.5, z: 2.0, t: 15 },
  { x: 9.5, z: 1.8, t: 16.5 },
  { x: 10.5, z: 1.5, t: 18 },    // GOAL!
];

// Geometry-only path (shortest route - goes through core dead zone)
const GEOMETRY_PATH = [
  { x: 1.5, z: 8.5, t: 0 },
  { x: 2.5, z: 7.0, t: 1.5 },
  { x: 3.5, z: 5.5, t: 3 },
  { x: 4.5, z: 4.5, t: 4.5 },
  { x: 5.5, z: 4.0, t: 6 },      // Heading straight toward core
  { x: 6.0, z: 3.5, t: 7.5 },    // ENTERS DEAD ZONE (next to core)
  { x: 6.5, z: 3.0, t: 9 },      // Still in dead zone
  { x: 7.0, z: 2.8, t: 10.5 },   // CONNECTION LOST - stuck
  { x: 7.2, z: 2.6, t: 12 },     // Struggling...
  { x: 7.3, z: 2.5, t: 13.5 },   // Barely moving
  { x: 7.5, z: 2.3, t: 15 },     // Still stuck
  { x: 8.0, z: 2.0, t: 16.5 },   // Finally escaping
  { x: 9.0, z: 1.8, t: 18 },     // But physics robot already won
  { x: 10.5, z: 1.5, t: 22 },    // Arrives late
];

const MAX_TIME = Math.max(
  PHYSICS_PATH[PHYSICS_PATH.length - 1].t,
  GEOMETRY_PATH[GEOMETRY_PATH.length - 1].t
);

// Interpolate position along path
function interpolatePath(path, time) {
  if (time <= path[0].t) return { x: path[0].x, z: path[0].z };
  if (time >= path[path.length - 1].t) return { x: path[path.length - 1].x, z: path[path.length - 1].z };
  
  for (let i = 0; i < path.length - 1; i++) {
    if (time >= path[i].t && time <= path[i + 1].t) {
      const progress = (time - path[i].t) / (path[i + 1].t - path[i].t);
      return {
        x: path[i].x + (path[i + 1].x - path[i].x) * progress,
        z: path[i].z + (path[i + 1].z - path[i].z) * progress,
      };
    }
  }
  return { x: path[0].x, z: path[0].z };
}

// Get signal strength at a position
function getSignalStrength(x, z, rfField, resolution = 48) {
  const ix = Math.floor((x / BUILDING.width) * resolution);
  const iz = Math.floor((z / BUILDING.depth) * resolution);
  const idx = Math.min(resolution - 1, Math.max(0, iz)) * resolution + Math.min(resolution - 1, Math.max(0, ix));
  return rfField[idx] || 0;
}

// ============================================================================
// 3D COMPONENTS
// ============================================================================

function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[BUILDING.width / 2, 0, BUILDING.depth / 2]} receiveShadow>
      <planeGeometry args={[BUILDING.width, BUILDING.depth]} />
      <meshStandardMaterial color="#1a1a2e" metalness={0.3} roughness={0.8} />
    </mesh>
  );
}

function GridLines() {
  return (
    <gridHelper 
      args={[Math.max(BUILDING.width, BUILDING.depth), 24, '#333355', '#222244']} 
      position={[BUILDING.width / 2, 0.01, BUILDING.depth / 2]} 
    />
  );
}

function Walls({ showCore = true }) {
  return (
    <group>
      {BUILDING.walls.map((wall, i) => {
        const isCore = wall.core;
        if (isCore && !showCore) return null;
        
        let color = '#2a2a4a';
        let opacity = 0.6;
        
        if (wall.material === 'concrete') {
          color = '#4a3a3a';
          opacity = 0.85;
        } else if (wall.material === 'glass') {
          color = '#3a4a6a';
          opacity = 0.3;
        } else if (wall.material === 'drywall') {
          color = '#3a3a5a';
          opacity = 0.5;
        }
        
        return (
          <mesh
            key={i}
            position={[wall.x + wall.w / 2, wall.h / 2, wall.z + wall.d / 2]}
            castShadow
          >
            <boxGeometry args={[wall.w, wall.h, wall.d]} />
            <meshStandardMaterial 
              color={color}
              transparent
              opacity={opacity}
              metalness={0.1}
              roughness={0.7}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function WiFiSource() {
  const meshRef = useRef();
  const { wifiSource } = BUILDING;
  
  useFrame((state) => {
    if (meshRef.current) {
      const pulse = Math.sin(state.clock.elapsedTime * 3) * 0.15 + 1;
      meshRef.current.scale.setScalar(pulse);
    }
  });
  
  return (
    <group position={[wifiSource.x, 0.5, wifiSource.z]}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshBasicMaterial color="#00aaff" />
      </mesh>
      {/* Glow effect */}
      <mesh scale={1.5}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshBasicMaterial 
          color="#00aaff" 
          transparent 
          opacity={0.3}
        />
      </mesh>
      {/* Label */}
      <Html position={[0, 0.5, 0]} center>
        <div style={{ 
          background: 'rgba(0,170,255,0.2)', 
          padding: '2px 8px', 
          borderRadius: '4px',
          fontSize: '10px',
          color: '#00aaff',
          whiteSpace: 'nowrap',
          border: '1px solid rgba(0,170,255,0.3)'
        }}>
          WiFi Source
        </div>
      </Html>
    </group>
  );
}

function Markers() {
  const { start, goal } = BUILDING;
  
  return (
    <>
      {/* Start marker */}
      <group position={[start.x, 0.02, start.z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.4, 32]} />
          <meshBasicMaterial color="#00d4ff" side={THREE.DoubleSide} />
        </mesh>
        <Html position={[0, 0.6, 0]} center>
          <div style={{ 
            fontSize: '11px', 
            color: '#00d4ff', 
            fontWeight: '600',
            textShadow: '0 0 10px rgba(0,212,255,0.5)'
          }}>
            START
          </div>
        </Html>
      </group>
      
      {/* Goal marker */}
      <group position={[goal.x, 0.02, goal.z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.4, 32]} />
          <meshBasicMaterial color="#00ff88" side={THREE.DoubleSide} />
        </mesh>
        <Html position={[0, 0.6, 0]} center>
          <div style={{ 
            fontSize: '11px', 
            color: '#00ff88', 
            fontWeight: '600',
            textShadow: '0 0 10px rgba(0,255,136,0.5)'
          }}>
            GOAL
          </div>
        </Html>
      </group>
    </>
  );
}

// ============================================================================
// PHYSICS FIELD VISUALIZATION
// ============================================================================

function PhysicsField({ physicsType, time, opacity = 0.7 }) {
  const resolution = 48;
  
  const fieldData = useMemo(() => {
    switch (physicsType) {
      case 'rf': return generateRFField(resolution);
      case 'thermal': return generateThermalField(resolution);
      case 'acoustic': return generateAcousticField(resolution, time);
      default: return generateRFField(resolution);
    }
  }, [physicsType, time]);
  
  const instances = useMemo(() => {
    const colorMaps = {
      rf: { low: new THREE.Color(0xff2222), mid: new THREE.Color(0xffaa00), high: new THREE.Color(0x00ff88) },
      thermal: { low: new THREE.Color(0x0044aa), mid: new THREE.Color(0xff6600), high: new THREE.Color(0xff2200) },
      acoustic: { low: new THREE.Color(0x110033), mid: new THREE.Color(0x6633ff), high: new THREE.Color(0x00ffaa) },
    };
    const colorMap = colorMaps[physicsType];
    const positions = [];
    const colors = [];
    const tempColor = new THREE.Color();
    
    for (let iz = 0; iz < resolution; iz++) {
      for (let ix = 0; ix < resolution; ix++) {
        const value = fieldData[iz * resolution + ix];
        
        if (value > 0.08) {
          const x = (ix / resolution) * BUILDING.width + BUILDING.width / (resolution * 2);
          const z = (iz / resolution) * BUILDING.depth + BUILDING.depth / (resolution * 2);
          
          positions.push({ x, y: 0.3 + value * 0.4, z, scale: 0.08 + value * 0.12 });
          
          // Color interpolation
          if (value < 0.5) {
            tempColor.lerpColors(colorMap.low, colorMap.mid, value * 2);
          } else {
            tempColor.lerpColors(colorMap.mid, colorMap.high, (value - 0.5) * 2);
          }
          colors.push(tempColor.clone());
        }
      }
    }
    
    return { positions, colors };
  }, [fieldData, physicsType]);
  
  return (
    <group>
      {instances.positions.map((pos, i) => (
        <mesh key={i} position={[pos.x, pos.y, pos.z]}>
          <sphereGeometry args={[pos.scale, 6, 4]} />
          <meshBasicMaterial 
            color={instances.colors[i]}
            transparent
            opacity={opacity * 0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

// ============================================================================
// ROBOT COMPONENTS
// ============================================================================

function Robot({ position, color, signalStrength, isPhysicsAware, trail, hasReachedGoal }) {
  const meshRef = useRef();
  const signalColor = signalStrength > 0.5 ? '#00ff88' : signalStrength > 0.2 ? '#ffaa00' : '#ff4444';
  const isDisconnected = signalStrength < 0.2;
  
  useFrame((state) => {
    if (meshRef.current) {
      // Wobble effect when disconnected
      if (isDisconnected && !isPhysicsAware) {
        meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 15) * 0.1;
        meshRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 12) * 0.08;
      } else {
        meshRef.current.rotation.z = 0;
        meshRef.current.rotation.x = 0;
      }
    }
  });
  
  return (
    <group position={[position.x, 0.25, position.z]}>
      {/* Trail */}
      {trail.length > 1 && (
        <Line
          points={trail.map(p => [p.x, 0.05, p.z])}
          color={isPhysicsAware ? '#00ff88' : '#ff6666'}
          lineWidth={2}
          opacity={0.5}
          transparent
        />
      )}
      
      {/* Signal ring */}
      {signalStrength > 0.1 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
          <ringGeometry args={[0.3 + signalStrength * 0.3, 0.35 + signalStrength * 0.35, 32]} />
          <meshBasicMaterial color={signalColor} transparent opacity={signalStrength * 0.4} side={THREE.DoubleSide} />
        </mesh>
      )}
      
      {/* Robot body */}
      <mesh ref={meshRef} castShadow>
        <cylinderGeometry args={[0.2, 0.25, 0.3, 16]} />
        <meshStandardMaterial 
          color={isDisconnected && !isPhysicsAware ? '#ff4444' : color}
          metalness={0.5}
          roughness={0.3}
          emissive={isDisconnected && !isPhysicsAware ? '#ff0000' : color}
          emissiveIntensity={isDisconnected && !isPhysicsAware ? 0.5 : 0.2}
        />
      </mesh>
      
      {/* Top indicator */}
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshBasicMaterial color={isDisconnected && !isPhysicsAware ? '#ff0000' : signalColor} />
      </mesh>
      
      {/* Status label */}
      <Html position={[0, 0.6, 0]} center>
        <div style={{ 
          fontSize: '10px',
          fontWeight: '600',
          padding: '3px 8px',
          borderRadius: '4px',
          whiteSpace: 'nowrap',
          background: isPhysicsAware 
            ? 'rgba(0,255,136,0.15)' 
            : isDisconnected 
              ? 'rgba(255,68,68,0.2)'
              : 'rgba(255,102,102,0.15)',
          color: isPhysicsAware 
            ? '#00ff88' 
            : isDisconnected
              ? '#ff4444'
              : '#ff6666',
          border: `1px solid ${isPhysicsAware ? 'rgba(0,255,136,0.3)' : isDisconnected ? 'rgba(255,68,68,0.4)' : 'rgba(255,102,102,0.3)'}`,
        }}>
          {isPhysicsAware ? 'Physics' : 'Geometry'}
          {hasReachedGoal && ' ✓'}
          {isDisconnected && !isPhysicsAware && ' ✗'}
        </div>
      </Html>
      
      {/* Disconnected warning */}
      {isDisconnected && !isPhysicsAware && (
        <Html position={[0, 1.0, 0]} center>
          <div style={{
            fontSize: '9px',
            fontWeight: '700',
            color: '#ff4444',
            background: 'rgba(255,0,0,0.1)',
            padding: '2px 6px',
            borderRadius: '3px',
            border: '1px solid rgba(255,0,0,0.3)',
            animation: 'pulse 0.5s infinite alternate',
          }}>
            ⚠ SIGNAL LOST
          </div>
        </Html>
      )}
    </group>
  );
}

// ============================================================================
// MAIN SCENE
// ============================================================================

function Scene({ physicsType, time, isPlaying, rfField }) {
  // Calculate robot positions
  const physicsPos = useMemo(() => interpolatePath(PHYSICS_PATH, time), [time]);
  const geometryPos = useMemo(() => interpolatePath(GEOMETRY_PATH, time), [time]);
  
  // Get signal strengths
  const physicsSignal = useMemo(() => getSignalStrength(physicsPos.x, physicsPos.z, rfField), [physicsPos, rfField]);
  const geometrySignal = useMemo(() => getSignalStrength(geometryPos.x, geometryPos.z, rfField), [geometryPos, rfField]);
  
  // Build trails
  const physicsTrail = useMemo(() => {
    const trail = [];
    for (const p of PHYSICS_PATH) {
      if (p.t <= time) trail.push({ x: p.x, z: p.z });
    }
    if (trail.length > 0) trail.push(physicsPos);
    return trail;
  }, [time, physicsPos]);
  
  const geometryTrail = useMemo(() => {
    const trail = [];
    for (const p of GEOMETRY_PATH) {
      if (p.t <= time) trail.push({ x: p.x, z: p.z });
    }
    if (trail.length > 0) trail.push(geometryPos);
    return trail;
  }, [time, geometryPos]);
  
  // Check if reached goal
  const physicsReached = time >= PHYSICS_PATH[PHYSICS_PATH.length - 1].t;
  const geometryReached = time >= GEOMETRY_PATH[GEOMETRY_PATH.length - 1].t;
  
  return (
    <>
      <OrbitControls 
        enableDamping 
        dampingFactor={0.05}
        minDistance={5}
        maxDistance={25}
        maxPolarAngle={Math.PI / 2.1}
        minPolarAngle={Math.PI / 6}
        autoRotate={!isPlaying}
        autoRotateSpeed={0.3}
      />
      
      <Environment preset="night" />
      <ambientLight intensity={0.3} />
      <directionalLight position={[10, 15, 10]} intensity={0.6} castShadow />
      <pointLight position={[BUILDING.wifiSource.x, 3, BUILDING.wifiSource.z]} intensity={0.5} color="#0088ff" />
      
      <Floor />
      <GridLines />
      <Walls />
      <WiFiSource />
      <Markers />
      
      <PhysicsField physicsType={physicsType} time={time} />
      
      <Robot 
        position={physicsPos}
        color="#00ffcc"
        signalStrength={physicsSignal}
        isPhysicsAware={true}
        trail={physicsTrail}
        hasReachedGoal={physicsReached}
      />
      
      <Robot 
        position={geometryPos}
        color="#ff6666"
        signalStrength={geometrySignal}
        isPhysicsAware={false}
        trail={geometryTrail}
        hasReachedGoal={geometryReached}
      />
      
      <EffectComposer>
        <Bloom intensity={0.6} luminanceThreshold={0.3} luminanceSmoothing={0.9} />
        <Vignette darkness={0.4} offset={0.3} />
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
  isPlaying, 
  setIsPlaying, 
  onReset,
  time,
  physicsSignal,
  geometrySignal,
  physicsReached,
  geometryReached,
}) {
  const physicsOptions = [
    { id: 'rf', label: 'RF Signal', icon: Radio, color: '#00ff88' },
    { id: 'thermal', label: 'Thermal', icon: Thermometer, color: '#ff6600' },
    { id: 'acoustic', label: 'Acoustic', icon: Volume2, color: '#aa44ff' },
  ];
  
  return (
    <div className="absolute inset-x-0 bottom-0 p-4 pointer-events-none">
      <div className="max-w-4xl mx-auto flex flex-wrap items-end justify-between gap-4">
        {/* Left: Status cards */}
        <div className="flex gap-3 pointer-events-auto">
          {/* Physics robot status */}
          <div className={`bg-black/70 backdrop-blur-xl rounded-xl p-3 border ${
            physicsReached ? 'border-green-500/50' : 'border-cyan-500/30'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400" />
              <span className="text-xs font-semibold text-cyan-400">Physics-Aware</span>
              {physicsReached && <span className="text-green-400 text-xs">✓ DONE</span>}
            </div>
            <div className="flex items-center gap-2">
              {physicsSignal > 0.3 ? (
                <Wifi size={14} className="text-green-400" />
              ) : (
                <WifiOff size={14} className="text-yellow-400" />
              )}
              <span className={`text-xs font-mono ${physicsSignal > 0.3 ? 'text-green-400' : 'text-yellow-400'}`}>
                {Math.round(physicsSignal * 100)}%
              </span>
            </div>
          </div>
          
          {/* Geometry robot status */}
          <div className={`bg-black/70 backdrop-blur-xl rounded-xl p-3 border ${
            geometrySignal < 0.2 ? 'border-red-500/50' : 'border-red-400/30'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              <span className="text-xs font-semibold text-red-400">Geometry-Only</span>
              {geometryReached && <span className="text-gray-400 text-xs">Late</span>}
            </div>
            <div className="flex items-center gap-2">
              {geometrySignal > 0.2 ? (
                <Wifi size={14} className={geometrySignal > 0.5 ? 'text-green-400' : 'text-yellow-400'} />
              ) : (
                <WifiOff size={14} className="text-red-400" />
              )}
              <span className={`text-xs font-mono ${
                geometrySignal > 0.5 ? 'text-green-400' : geometrySignal > 0.2 ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {geometrySignal < 0.2 ? 'LOST' : `${Math.round(geometrySignal * 100)}%`}
              </span>
            </div>
          </div>
        </div>
        
        {/* Center: Playback controls */}
        <div className="bg-black/70 backdrop-blur-xl rounded-xl p-3 flex items-center gap-3 pointer-events-auto border border-white/10">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-2.5 rounded-lg transition-all ${
              isPlaying ? 'bg-blue-500/30 text-blue-400' : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
          
          <button
            onClick={onReset}
            className="p-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
          >
            <RotateCcw size={18} />
          </button>
          
          <div className="w-px h-6 bg-white/20" />
          
          {/* Progress */}
          <div className="flex items-center gap-2">
            <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-cyan-400 to-green-400 transition-all duration-100"
                style={{ width: `${(time / MAX_TIME) * 100}%` }}
              />
            </div>
            <span className="text-xs text-gray-400 font-mono w-8">
              {Math.round(time)}s
            </span>
          </div>
        </div>
        
        {/* Right: Physics type selector */}
        <div className="bg-black/70 backdrop-blur-xl rounded-xl p-2 flex gap-1 pointer-events-auto border border-white/10">
          {physicsOptions.map(({ id, label, icon: _Icon, color }) => (
            <button
              key={id}
              onClick={() => setPhysicsType(id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                physicsType === id 
                  ? 'text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
              style={{
                backgroundColor: physicsType === id ? `${color}25` : 'transparent',
                borderWidth: 1,
                borderColor: physicsType === id ? color : 'transparent',
              }}
            >
              <Icon size={14} style={{ color: physicsType === id ? color : undefined }} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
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
      gradient: 'linear-gradient(to right, #ff2222, #ffaa00, #00ff88)',
      low: 'Dead Zone',
      high: 'Strong',
    },
    thermal: {
      title: 'Temperature',
      gradient: 'linear-gradient(to right, #0044aa, #ff6600, #ff2200)',
      low: 'Cool',
      high: 'Hot',
    },
    acoustic: {
      title: 'Sound Level',
      gradient: 'linear-gradient(to right, #110033, #6633ff, #00ffaa)',
      low: 'Quiet',
      high: 'Loud',
    },
  };
  
  const legend = legends[physicsType];
  
  return (
    <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-xl rounded-xl p-3 border border-white/10">
      <div className="text-xs text-gray-400 mb-2">{legend.title}</div>
      <div 
        className="w-28 h-2.5 rounded-full mb-1"
        style={{ background: legend.gradient }}
      />
      <div className="flex justify-between text-[10px] text-gray-500">
        <span>{legend.low}</span>
        <span>{legend.high}</span>
      </div>
    </div>
  );
}

// ============================================================================
// COMPLETION MODAL
// ============================================================================

function CompletionModal({ onReplay, onClose }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-10">
      <div className="bg-slate-900/95 border border-white/10 rounded-2xl p-8 max-w-md mx-4 text-center">
        <h3 className="text-xl font-bold text-white mb-2">Race Complete!</h3>
        <p className="text-gray-400 text-sm mb-6">
          The physics-aware robot won by avoiding the RF dead zone behind the concrete core.
        </p>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4">
            <div className="text-cyan-400 font-semibold text-sm mb-1">Physics-Aware</div>
            <div className="text-2xl font-bold text-white">18s</div>
            <div className="text-xs text-cyan-400/70">✓ 100% connected</div>
          </div>
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            <div className="text-red-400 font-semibold text-sm mb-1">Geometry-Only</div>
            <div className="text-2xl font-bold text-white">22s</div>
            <div className="text-xs text-red-400/70">✗ Signal lost 2x</div>
          </div>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={onReplay}
            className="flex-1 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw size={16} />
            Watch Again
          </button>
          <button
            onClick={onClose}
            className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function UnifiedDemo({ className = '' }) {
  const [physicsType, setPhysicsType] = useState('rf');
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [showCompletion, setShowCompletion] = useState(false);
  const animationRef = useRef(null);
  
  // Pre-compute RF field
  const rfField = useMemo(() => generateRFField(48), []);
  
  // Get current signals for UI
  const physicsPos = useMemo(() => interpolatePath(PHYSICS_PATH, time), [time]);
  const geometryPos = useMemo(() => interpolatePath(GEOMETRY_PATH, time), [time]);
  const physicsSignal = useMemo(() => getSignalStrength(physicsPos.x, physicsPos.z, rfField), [physicsPos, rfField]);
  const geometrySignal = useMemo(() => getSignalStrength(geometryPos.x, geometryPos.z, rfField), [geometryPos, rfField]);
  const physicsReached = time >= PHYSICS_PATH[PHYSICS_PATH.length - 1].t;
  const geometryReached = time >= GEOMETRY_PATH[GEOMETRY_PATH.length - 1].t;
  
  // Animation loop
  useEffect(() => {
    if (!isPlaying) return;
    
    let lastTime = performance.now();
    
    const animate = (now) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      
      setTime(prev => {
        const newTime = prev + delta;
        if (newTime >= MAX_TIME) {
          setIsPlaying(false);
          setShowCompletion(true);
          return MAX_TIME;
        }
        return newTime;
      });
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying]);
  
  const handleReset = useCallback(() => {
    setTime(0);
    setIsPlaying(false);
    setShowCompletion(false);
  }, []);
  
  const handleReplay = useCallback(() => {
    setTime(0);
    setShowCompletion(false);
    setIsPlaying(true);
  }, []);
  
  return (
    <div className={`relative w-full h-full min-h-[600px] bg-gradient-to-b from-slate-950 via-slate-900 to-black rounded-2xl overflow-hidden ${className}`}>
      {/* Global CSS for pulse animation */}
      <style>{`
        @keyframes pulse {
          0% { opacity: 0.7; }
          100% { opacity: 1; }
        }
      `}</style>
      
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [12, 10, 14], fov: 50 }}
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
          time={time}
          isPlaying={isPlaying}
          rfField={rfField}
        />
      </Canvas>
      
      {/* Title */}
      <div className="absolute top-4 left-4 text-white">
        <h3 className="text-lg font-semibold tracking-tight">
          Physics vs Geometry Navigation
        </h3>
        <p className="text-xs text-gray-400 mt-0.5">
          Watch two robots race • Physics-aware avoids RF dead zones
        </p>
      </div>
      
      {/* Legend */}
      <Legend physicsType={physicsType} />
      
      {/* Control Panel */}
      <ControlPanel
        physicsType={physicsType}
        setPhysicsType={setPhysicsType}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        onReset={handleReset}
        time={time}
        physicsSignal={physicsSignal}
        geometrySignal={geometrySignal}
        physicsReached={physicsReached}
        geometryReached={geometryReached}
      />
      
      {/* Start prompt */}
      {time === 0 && !isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <button
            onClick={() => setIsPlaying(true)}
            className="pointer-events-auto px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all transform hover:scale-105 shadow-lg shadow-cyan-500/25 flex items-center gap-3"
          >
            <Play size={20} />
            Start Race
          </button>
        </div>
      )}
      
      {/* Completion modal */}
      {showCompletion && (
        <CompletionModal 
          onReplay={handleReplay}
          onClose={() => setShowCompletion(false)}
        />
      )}
    </div>
  );
}
