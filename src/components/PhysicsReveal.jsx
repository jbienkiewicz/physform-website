import React, { useRef, useMemo, useState, useCallback, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float, RoundedBox, Line, Html } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';

// ============================================================================
// CONSTANTS & CONFIGURATION
// ============================================================================

const NVIDIA_GREEN = '#76B900';
const ENCODER_BLUE = '#00D4FF';
const RF_BLUE = '#3B82F6';
const THERMAL_ORANGE = '#F97316';
const ACOUSTIC_PURPLE = '#A855F7';
const DEAD_ZONE_RED = '#EF4444';

// Building layout - realistic office floor
const BUILDING = {
  width: 12,
  depth: 10,
  height: 3,
  wallHeight: 2.5,
  wallThickness: 0.15,
};

// Room definitions
const ROOMS = [
  { id: 'lobby', x: 0, z: 0, w: 4, d: 4, name: 'Lobby', material: 'glass', dbLoss: 8 },
  { id: 'office-a', x: 4.5, z: 0, w: 3.5, d: 4, name: 'Office A', material: 'drywall', dbLoss: 12 },
  { id: 'core', x: 8.5, z: 0, w: 3, d: 4, name: 'Core', material: 'concrete', dbLoss: 45, isCore: true },
  { id: 'conference', x: 0, z: 4.5, w: 5, d: 3.5, name: 'Conference', material: 'glass', dbLoss: 8 },
  { id: 'server', x: 5.5, z: 4.5, w: 3, d: 3.5, name: 'Server Room', material: 'steel', dbLoss: 52 },
  { id: 'break', x: 9, z: 4.5, w: 2.5, d: 3.5, name: 'Break Room', material: 'drywall', dbLoss: 12 },
  { id: 'hallway', x: 0, z: 8.5, w: 11.5, d: 1.5, name: 'Hallway', material: 'open', dbLoss: 0 },
];

// Material properties (standards-based)
const MATERIALS = {
  glass: { color: '#1E3A5F', opacity: 0.3, dbLoss: 8, thermal: 0.95, label: 'Glass • ITU-R P.2040' },
  drywall: { color: '#2D3748', opacity: 0.7, dbLoss: 12, thermal: 0.32, label: 'Drywall • ASHRAE 90.1' },
  concrete: { color: '#1A1A2E', opacity: 0.95, dbLoss: 45, thermal: 1.7, label: 'Concrete Core • 45 dB/m' },
  steel: { color: '#0F0F1A', opacity: 0.98, dbLoss: 52, thermal: 50, label: 'Steel Panel • 52 dB/m' },
  open: { color: '#000000', opacity: 0, dbLoss: 0, thermal: 0, label: '' },
};

// WiFi source location
const WIFI_SOURCE = { x: 2, y: 1.5, z: 2 };

// ============================================================================
// OMNIVERSE GRID FLOOR
// ============================================================================

function OmniverseGrid({ size = 20 }) {
  const gridRef = useRef();
  
  useFrame(({ clock }) => {
    if (gridRef.current) {
      // Subtle pulse animation
      gridRef.current.material.opacity = 0.15 + Math.sin(clock.elapsedTime * 0.5) * 0.02;
    }
  });
  
  return (
    <group position={[0, -0.01, 0]}>
      {/* Main grid */}
      <gridHelper 
        ref={gridRef}
        args={[size, size * 4, '#1a1a3a', '#0a0a1a']} 
      />
      {/* Subtle ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial 
          color="#050510" 
          transparent 
          opacity={0.9}
        />
      </mesh>
    </group>
  );
}

// ============================================================================
// 3D BUILDING STRUCTURE
// ============================================================================

function Wall({ start, end, height, thickness, material, dbLoss, showPhysics, encoderProgress }) {
  const matProps = MATERIALS[material] || MATERIALS.drywall;
  const midX = (start[0] + end[0]) / 2;
  const midZ = (start[1] + end[1]) / 2;
  const length = Math.sqrt(
    Math.pow(end[0] - start[0], 2) + Math.pow(end[1] - start[1], 2)
  );
  const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
  
  // Physics visualization intensity
  const physicsAlpha = showPhysics ? Math.min(1, encoderProgress) : 0;
  
  // Wall glow color based on RF attenuation
  const glowIntensity = (dbLoss / 52) * physicsAlpha;
  const glowColor = dbLoss > 30 ? DEAD_ZONE_RED : dbLoss > 15 ? THERMAL_ORANGE : ENCODER_BLUE;
  
  return (
    <group position={[midX, height / 2, midZ]} rotation={[0, -angle, 0]}>
      {/* Main wall */}
      <RoundedBox args={[length, height, thickness]} radius={0.02} smoothness={4}>
        <meshStandardMaterial
          color={matProps.color}
          transparent
          opacity={Math.max(0.3, matProps.opacity - physicsAlpha * 0.3)}
          metalness={0.3}
          roughness={0.7}
        />
      </RoundedBox>
      
      {/* Physics edge glow */}
      {showPhysics && dbLoss > 0 && (
        <mesh scale={[1.02, 1.02, 1.5]}>
          <boxGeometry args={[length, height, thickness]} />
          <meshBasicMaterial
            color={glowColor}
            transparent
            opacity={glowIntensity * 0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}
      
      {/* dB label */}
      {showPhysics && dbLoss > 0 && encoderProgress > 0.5 && (
        <Html
          position={[0, height / 2 + 0.3, 0]}
          center
          distanceFactor={15}
          style={{
            opacity: Math.min(1, (encoderProgress - 0.5) * 2),
            transition: 'opacity 0.3s',
          }}
        >
          <div style={{
            background: 'rgba(0,0,0,0.85)',
            border: `1px solid ${glowColor}`,
            borderRadius: '4px',
            padding: '3px 8px',
            fontSize: '11px',
            fontFamily: 'SF Mono, monospace',
            color: glowColor,
            whiteSpace: 'nowrap',
            boxShadow: `0 0 10px ${glowColor}40`,
          }}>
            {dbLoss} dB
          </div>
        </Html>
      )}
    </group>
  );
}

function BuildingFloor({ showPhysics, encoderProgress }) {
  // Generate walls from room definitions
  const walls = useMemo(() => {
    const w = [];
    const offset = { x: -BUILDING.width / 2, z: -BUILDING.depth / 2 };
    
    ROOMS.forEach(room => {
      const rx = room.x + offset.x;
      const rz = room.z + offset.z;
      const rw = room.w;
      const rd = room.d;
      const mat = room.material;
      const db = room.dbLoss;
      
      // Only add walls for non-open rooms
      if (mat !== 'open') {
        // North wall
        w.push({ start: [rx, rz], end: [rx + rw, rz], material: mat, dbLoss: db });
        // East wall
        w.push({ start: [rx + rw, rz], end: [rx + rw, rz + rd], material: mat, dbLoss: db });
        // South wall  
        w.push({ start: [rx, rz + rd], end: [rx + rw, rz + rd], material: mat, dbLoss: db });
        // West wall
        w.push({ start: [rx, rz], end: [rx, rz + rd], material: mat, dbLoss: db });
      }
    });
    
    return w;
  }, []);
  
  return (
    <group>
      {/* Floor plate with subtle extrusion */}
      <RoundedBox 
        args={[BUILDING.width + 0.5, 0.15, BUILDING.depth + 0.5]} 
        radius={0.05}
        position={[0, -0.075, 0]}
      >
        <meshStandardMaterial
          color="#0a0a15"
          metalness={0.5}
          roughness={0.6}
        />
      </RoundedBox>
      
      {/* Floor grid lines (Omniverse style) */}
      <gridHelper 
        args={[BUILDING.width, 24, '#1a1a40', '#0f0f25']}
        position={[0, 0.01, 0]}
      />
      
      {/* Room labels */}
      {ROOMS.map(room => {
        const offset = { x: -BUILDING.width / 2, z: -BUILDING.depth / 2 };
        const rx = room.x + offset.x + room.w / 2;
        const rz = room.z + offset.z + room.d / 2;
        
        return (
          <Text
            key={room.id}
            position={[rx, 0.02, rz]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.25}
            color="#4a4a6a"
            anchorX="center"
            anchorY="middle"
            font="/Inter-Medium.woff"
          >
            {room.name}
          </Text>
        );
      })}
      
      {/* Walls */}
      {walls.map((wall, i) => (
        <Wall
          key={i}
          start={wall.start}
          end={wall.end}
          height={BUILDING.wallHeight}
          thickness={BUILDING.wallThickness}
          material={wall.material}
          dbLoss={wall.dbLoss}
          showPhysics={showPhysics}
          encoderProgress={encoderProgress}
        />
      ))}
      
      {/* Building boundary frame */}
      <Line
        points={[
          [-BUILDING.width/2 - 0.25, 0, -BUILDING.depth/2 - 0.25],
          [BUILDING.width/2 + 0.25, 0, -BUILDING.depth/2 - 0.25],
          [BUILDING.width/2 + 0.25, 0, BUILDING.depth/2 + 0.25],
          [-BUILDING.width/2 - 0.25, 0, BUILDING.depth/2 + 0.25],
          [-BUILDING.width/2 - 0.25, 0, -BUILDING.depth/2 - 0.25],
        ]}
        color="#3a3a5a"
        lineWidth={2}
      />
    </group>
  );
}

// ============================================================================
// WIFI / RF SOURCE
// ============================================================================

function WifiSource({ position, showPhysics, encoderProgress }) {
  const groupRef = useRef();
  const ringsRef = useRef([]);
  
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    
    // Pulse animation
    const pulse = Math.sin(clock.elapsedTime * 3) * 0.1 + 1;
    groupRef.current.scale.setScalar(pulse);
    
    // Ring animations
    ringsRef.current.forEach((ring, i) => {
      if (ring) {
        const phase = (clock.elapsedTime * 1.5 + i * 0.4) % 2;
        const scale = 0.5 + phase * 1.5;
        const opacity = Math.max(0, 1 - phase * 0.6);
        ring.scale.setScalar(scale);
        ring.material.opacity = opacity * encoderProgress * 0.6;
      }
    });
  });
  
  const offset = { x: -BUILDING.width / 2, z: -BUILDING.depth / 2 };
  const pos = [position.x + offset.x, position.y, position.z + offset.z];
  
  return (
    <group position={pos}>
      {/* Core AP */}
      <group ref={groupRef}>
        <mesh>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshBasicMaterial color={RF_BLUE} />
        </mesh>
        <mesh scale={1.3}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshBasicMaterial
            color={RF_BLUE}
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
      
      {/* Expanding rings (when physics shown) */}
      {showPhysics && [0, 1, 2, 3].map(i => (
        <mesh
          key={i}
          ref={el => ringsRef.current[i] = el}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.8, 0.9, 32]} />
          <meshBasicMaterial
            color={RF_BLUE}
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
      
      {/* Label */}
      <Html position={[0, 0.5, 0]} center distanceFactor={15}>
        <div style={{
          background: 'rgba(0,0,0,0.8)',
          border: `1px solid ${RF_BLUE}`,
          borderRadius: '4px',
          padding: '2px 8px',
          fontSize: '10px',
          fontFamily: 'SF Mono, monospace',
          color: RF_BLUE,
          whiteSpace: 'nowrap',
        }}>
          WiFi AP • 2.4GHz
        </div>
      </Html>
    </group>
  );
}

// ============================================================================
// VOLUMETRIC RF FIELD
// ============================================================================

// Seeded pseudo-random for deterministic particle positions
function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function VolumetricRFField({ showPhysics, encoderProgress, physicsChannel }) {
  const particlesRef = useRef();
  const particleCount = 2000;
  
  // Generate particle positions based on RF propagation
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const col = new Float32Array(particleCount * 3);
    
    const offset = { x: -BUILDING.width / 2, z: -BUILDING.depth / 2 };
    // Source position for future distance-based calculations
    const _sourceX = WIFI_SOURCE.x + offset.x;
    const _sourceZ = WIFI_SOURCE.z + offset.z;
    void _sourceX; void _sourceZ; // Mark as intentionally unused for now
    
    // Color based on physics channel
    const channelColors = {
      rf: new THREE.Color(RF_BLUE),
      thermal: new THREE.Color(THERMAL_ORANGE),
      acoustic: new THREE.Color(ACOUSTIC_PURPLE),
    };
    const baseColor = channelColors[physicsChannel] || channelColors.rf;
    const deadZoneColor = new THREE.Color(DEAD_ZONE_RED);
    
    for (let i = 0; i < particleCount; i++) {
      // Deterministic position using seeded random
      const x = (seededRandom(i * 3 + 1) - 0.5) * BUILDING.width;
      const y = seededRandom(i * 3 + 2) * BUILDING.wallHeight;
      const z = (seededRandom(i * 3 + 3) - 0.5) * BUILDING.depth;
      
      // Check if behind concrete core (simplified)
      const behindCore = x > 2 && x < 5 && z < 0;
      
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      
      // Color interpolation based on signal strength
      const color = behindCore ? deadZoneColor : baseColor;
      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;
    }
    
    return { positions: pos, colors: col };
  }, [physicsChannel]);
  
  useFrame(({ clock }) => {
    if (!particlesRef.current || !showPhysics) return;
    
    const positions = particlesRef.current.geometry.attributes.position.array;
    const time = clock.elapsedTime;
    
    // Subtle floating animation
    for (let i = 0; i < particleCount; i++) {
      const y = positions[i * 3 + 1];
      const baseY = (y % BUILDING.wallHeight);
      positions[i * 3 + 1] = baseY + Math.sin(time + i * 0.1) * 0.02;
    }
    
    particlesRef.current.geometry.attributes.position.needsUpdate = true;
  });
  
  if (!showPhysics || encoderProgress < 0.3) return null;
  
  const alpha = Math.min(1, (encoderProgress - 0.3) / 0.7);
  
  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particleCount}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        vertexColors
        transparent
        opacity={alpha * 0.7}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

// ============================================================================
// DEAD ZONE VISUALIZATION
// ============================================================================

function DeadZone({ position, size, showPhysics, encoderProgress }) {
  const meshRef = useRef();
  
  useFrame(({ clock }) => {
    if (!meshRef.current || !showPhysics) return;
    
    // Pulsing effect
    const pulse = Math.sin(clock.elapsedTime * 2) * 0.1 + 0.9;
    meshRef.current.material.opacity = encoderProgress * 0.3 * pulse;
  });
  
  if (!showPhysics || encoderProgress < 0.5) return null;
  
  const offset = { x: -BUILDING.width / 2, z: -BUILDING.depth / 2 };
  
  return (
    <group position={[position.x + offset.x, position.y, position.z + offset.z]}>
      {/* Dead zone volume */}
      <mesh ref={meshRef}>
        <boxGeometry args={size} />
        <meshBasicMaterial
          color={DEAD_ZONE_RED}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      
      {/* Danger stripes */}
      <Line
        points={[
          [-size[0]/2, 0, -size[2]/2],
          [size[0]/2, size[1], size[2]/2],
        ]}
        color={DEAD_ZONE_RED}
        lineWidth={1}
        transparent
        opacity={encoderProgress * 0.5}
      />
      <Line
        points={[
          [size[0]/2, 0, -size[2]/2],
          [-size[0]/2, size[1], size[2]/2],
        ]}
        color={DEAD_ZONE_RED}
        lineWidth={1}
        transparent
        opacity={encoderProgress * 0.5}
      />
      
      {/* Label */}
      {encoderProgress > 0.7 && (
        <Html position={[0, size[1] + 0.3, 0]} center distanceFactor={15}>
          <div style={{
            background: 'rgba(0,0,0,0.9)',
            border: `1px solid ${DEAD_ZONE_RED}`,
            borderRadius: '4px',
            padding: '4px 10px',
            fontSize: '11px',
            fontFamily: 'SF Mono, monospace',
            color: DEAD_ZONE_RED,
            whiteSpace: 'nowrap',
            textAlign: 'center',
            boxShadow: `0 0 15px ${DEAD_ZONE_RED}60`,
          }}>
            <div style={{ fontWeight: 600 }}>-92 dBm</div>
            <div style={{ fontSize: '9px', opacity: 0.8 }}>DEAD ZONE</div>
          </div>
        </Html>
      )}
    </group>
  );
}

// ============================================================================
// NEURAL NETWORK SCAN EFFECT
// ============================================================================

function EncoderScanEffect({ isProcessing, progress }) {
  const planeRef = useRef();
  
  useFrame(() => {
    if (!planeRef.current || !isProcessing) return;
    
    // Sweep the scan plane across the building
    const z = -BUILDING.depth / 2 + progress * (BUILDING.depth + 1);
    planeRef.current.position.z = z;
    planeRef.current.material.opacity = 0.4 * Math.sin(progress * Math.PI);
  });
  
  if (!isProcessing) return null;
  
  return (
    <mesh ref={planeRef} rotation={[0, 0, 0]}>
      <planeGeometry args={[BUILDING.width + 2, BUILDING.wallHeight + 1]} />
      <meshBasicMaterial
        color={ENCODER_BLUE}
        transparent
        opacity={0}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

// ============================================================================
// 3D SCENE
// ============================================================================

function Scene({ showPhysics, encoderProgress, isProcessing, physicsChannel }) {
  return (
    <>
      {/* Camera controls */}
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={10}
        maxDistance={35}
        maxPolarAngle={Math.PI / 2.2}
        minPolarAngle={Math.PI / 6}
        autoRotate={!showPhysics}
        autoRotateSpeed={0.3}
      />
      
      {/* Lighting */}
      <ambientLight intensity={0.15} />
      <directionalLight position={[10, 15, 5]} intensity={0.4} color="#6688aa" />
      <pointLight position={[-5, 10, -5]} intensity={0.3} color="#4466aa" />
      <pointLight position={[5, 5, 5]} intensity={0.2} color="#aa6644" />
      
      {/* Omniverse-style grid */}
      <OmniverseGrid size={25} />
      
      {/* Building structure */}
      <BuildingFloor 
        showPhysics={showPhysics}
        encoderProgress={encoderProgress}
      />
      
      {/* WiFi source */}
      <WifiSource 
        position={WIFI_SOURCE}
        showPhysics={showPhysics}
        encoderProgress={encoderProgress}
      />
      
      {/* Volumetric physics field */}
      <VolumetricRFField
        showPhysics={showPhysics}
        encoderProgress={encoderProgress}
        physicsChannel={physicsChannel}
      />
      
      {/* Dead zones */}
      <DeadZone
        position={{ x: 9.5, y: BUILDING.wallHeight / 2, z: 2 }}
        size={[2.5, BUILDING.wallHeight, 3]}
        showPhysics={showPhysics}
        encoderProgress={encoderProgress}
      />
      <DeadZone
        position={{ x: 7, y: BUILDING.wallHeight / 2, z: 5.5 }}
        size={[2, BUILDING.wallHeight, 2.5]}
        showPhysics={showPhysics}
        encoderProgress={encoderProgress}
      />
      
      {/* Encoder scan effect */}
      <EncoderScanEffect
        isProcessing={isProcessing}
        progress={encoderProgress}
      />
      
      {/* Post-processing */}
      <EffectComposer>
        <Bloom
          intensity={showPhysics ? 1.2 : 0.6}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          radius={0.8}
        />
        <Vignette darkness={0.6} offset={0.3} />
      </EffectComposer>
    </>
  );
}

// ============================================================================
// PIPELINE VISUAL
// ============================================================================

function PipelineVisual({ showPhysics, encoderProgress }) {
  const steps = [
    { 
      icon: '🏢', 
      label: 'Building Geometry',
      sub: 'USD / BIM / CAD',
      active: true,
    },
    { 
      icon: '🧠', 
      label: 'PhysForm Encoder',
      sub: '3D UNet • r=0.74',
      active: showPhysics && encoderProgress > 0.1,
      highlight: showPhysics && encoderProgress > 0 && encoderProgress < 1,
    },
    { 
      icon: '📊', 
      label: '11 Physics Channels',
      sub: 'RF • Thermal • Acoustic',
      active: showPhysics && encoderProgress > 0.5,
    },
    { 
      icon: '📦', 
      label: 'USD Export',
      sub: 'Physics-Labeled Scene',
      active: showPhysics && encoderProgress > 0.8,
    },
    { 
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" 
                stroke={NVIDIA_GREEN} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ), 
      label: 'Isaac Sim Ready',
      sub: 'NVIDIA Omniverse',
      active: showPhysics && encoderProgress === 1,
      nvidia: true,
    },
  ];
  
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      padding: '16px 24px',
      background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(12px)',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.1)',
      flexWrap: 'wrap',
    }}>
      {steps.map((step, i) => (
        <React.Fragment key={i}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '12px 16px',
            borderRadius: '8px',
            background: step.highlight ? 'rgba(0,212,255,0.15)' : 
                        step.nvidia && step.active ? 'rgba(118,185,0,0.15)' : 
                        step.active ? 'rgba(255,255,255,0.05)' : 'transparent',
            border: step.highlight ? `1px solid ${ENCODER_BLUE}` :
                   step.nvidia && step.active ? `1px solid ${NVIDIA_GREEN}` :
                   '1px solid transparent',
            opacity: step.active ? 1 : 0.4,
            transition: 'all 0.4s ease',
            boxShadow: step.highlight ? `0 0 20px ${ENCODER_BLUE}30` :
                      step.nvidia && step.active ? `0 0 20px ${NVIDIA_GREEN}30` : 'none',
            minWidth: '110px',
          }}>
            <div style={{ fontSize: '20px', marginBottom: '6px' }}>
              {typeof step.icon === 'string' ? step.icon : step.icon}
            </div>
            <div style={{
              fontSize: '12px',
              fontWeight: 600,
              color: step.nvidia && step.active ? NVIDIA_GREEN : 
                    step.highlight ? ENCODER_BLUE : '#fff',
              textAlign: 'center',
              lineHeight: 1.2,
            }}>
              {step.label}
            </div>
            <div style={{
              fontSize: '10px',
              color: '#666',
              marginTop: '4px',
              textAlign: 'center',
            }}>
              {step.sub}
            </div>
          </div>
          
          {i < steps.length - 1 && (
            <svg width="24" height="24" viewBox="0 0 24 24" style={{
              opacity: steps[i + 1].active ? 0.6 : 0.2,
              transition: 'opacity 0.4s ease',
              flexShrink: 0,
            }}>
              <path 
                d="M5 12h14M13 5l7 7-7 7" 
                stroke={steps[i + 1].active && steps[i + 1].nvidia ? NVIDIA_GREEN : '#666'}
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              />
            </svg>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

// ============================================================================
// STATS BADGES
// ============================================================================

function StatsBadges({ showPhysics }) {
  const stats = [
    { value: 'r = 0.74', label: 'Encoder Accuracy', color: '#22C55E' },
    { value: '11', label: 'Physics Channels', color: ENCODER_BLUE },
    { value: '45+', label: 'Materials', color: THERMAL_ORANGE },
    { value: '0.125m', label: 'Voxel Resolution', color: ACOUSTIC_PURPLE },
  ];
  
  return (
    <div style={{
      display: 'flex',
      gap: '12px',
      flexWrap: 'wrap',
      justifyContent: 'center',
    }}>
      {stats.map((stat, i) => (
        <div key={i} style={{
          padding: '10px 16px',
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          borderRadius: '8px',
          border: '1px solid rgba(255,255,255,0.1)',
          opacity: showPhysics ? 1 : 0.5,
          transform: showPhysics ? 'translateY(0)' : 'translateY(4px)',
          transition: `all 0.4s ease ${i * 0.1}s`,
          textAlign: 'center',
        }}>
          <div style={{
            fontSize: '18px',
            fontWeight: 700,
            color: stat.color,
            fontFamily: 'SF Mono, monospace',
          }}>
            {stat.value}
          </div>
          <div style={{
            fontSize: '10px',
            color: '#888',
            marginTop: '2px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}>
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// STANDARDS BADGE
// ============================================================================

function StandardsBadge() {
  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 16px',
      background: 'rgba(0,0,0,0.5)',
      backdropFilter: 'blur(8px)',
      borderRadius: '6px',
      border: '1px solid rgba(255,255,255,0.1)',
      fontSize: '11px',
      color: '#888',
      fontFamily: 'SF Mono, monospace',
    }}>
      <span style={{ color: '#666' }}>Standards:</span>
      <span>ASHRAE 90.1</span>
      <span style={{ color: '#444' }}>•</span>
      <span>ITU-R P.2040</span>
      <span style={{ color: '#444' }}>•</span>
      <span>ASTM E413</span>
    </div>
  );
}

// ============================================================================
// ISAAC SIM BADGE
// ============================================================================

function IsaacSimBadge({ active }) {
  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 16px',
      background: active ? 'rgba(118,185,0,0.15)' : 'rgba(0,0,0,0.5)',
      backdropFilter: 'blur(8px)',
      borderRadius: '6px',
      border: `1px solid ${active ? NVIDIA_GREEN : 'rgba(255,255,255,0.1)'}`,
      transition: 'all 0.4s ease',
      boxShadow: active ? `0 0 20px ${NVIDIA_GREEN}30` : 'none',
    }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" 
              stroke={active ? NVIDIA_GREEN : '#666'} 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"/>
      </svg>
      <span style={{
        fontSize: '12px',
        fontWeight: 600,
        color: active ? NVIDIA_GREEN : '#666',
      }}>
        Isaac Sim Compatible
      </span>
    </div>
  );
}

// ============================================================================
// ENCODER STATUS
// ============================================================================

function EncoderStatus({ isProcessing, encoderProgress, channelCount }) {
  let statusText = 'Geometry Only';
  let statusColor = '#666';
  
  if (isProcessing && encoderProgress < 0.3) {
    statusText = 'Encoder scanning...';
    statusColor = ENCODER_BLUE;
  } else if (isProcessing && encoderProgress < 0.7) {
    statusText = 'Predicting physics...';
    statusColor = ENCODER_BLUE;
  } else if (isProcessing && encoderProgress < 1) {
    statusText = 'Extracting channels...';
    statusColor = ENCODER_BLUE;
  } else if (encoderProgress === 1) {
    statusText = `${channelCount} channels extracted`;
    statusColor = '#22C55E';
  }
  
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '10px 18px',
      background: 'rgba(0,0,0,0.7)',
      backdropFilter: 'blur(12px)',
      borderRadius: '100px',
      border: `1px solid ${isProcessing || encoderProgress === 1 ? statusColor : 'rgba(255,255,255,0.1)'}`,
      transition: 'all 0.3s ease',
      boxShadow: isProcessing ? `0 0 20px ${statusColor}30` : 'none',
    }}>
      {/* Spinning loader or check */}
      {isProcessing && encoderProgress < 1 ? (
        <div style={{
          width: '16px',
          height: '16px',
          border: `2px solid ${statusColor}`,
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
      ) : encoderProgress === 1 ? (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3 8l4 4 6-8" stroke={statusColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ) : (
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: '#444',
        }} />
      )}
      
      <span style={{
        fontSize: '13px',
        fontWeight: 500,
        color: statusColor,
        fontFamily: 'SF Mono, monospace',
      }}>
        {statusText}
      </span>
    </div>
  );
}

// ============================================================================
// PHYSICS CHANNEL SELECTOR
// ============================================================================

function ChannelSelector({ channel, setChannel, disabled }) {
  const channels = [
    { id: 'rf', label: 'RF Signal', icon: '📡', color: RF_BLUE },
    { id: 'thermal', label: 'Thermal', icon: '🌡️', color: THERMAL_ORANGE },
    { id: 'acoustic', label: 'Acoustic', icon: '🔊', color: ACOUSTIC_PURPLE },
  ];
  
  return (
    <div style={{
      display: 'flex',
      gap: '8px',
      padding: '8px',
      background: 'rgba(0,0,0,0.5)',
      backdropFilter: 'blur(8px)',
      borderRadius: '10px',
      border: '1px solid rgba(255,255,255,0.1)',
      opacity: disabled ? 0.5 : 1,
      pointerEvents: disabled ? 'none' : 'auto',
      transition: 'opacity 0.3s ease',
    }}>
      {channels.map(ch => (
        <button
          key={ch.id}
          onClick={() => setChannel(ch.id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 14px',
            background: channel === ch.id ? `${ch.color}20` : 'transparent',
            border: channel === ch.id ? `1px solid ${ch.color}` : '1px solid transparent',
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            color: channel === ch.id ? ch.color : '#888',
            fontSize: '12px',
            fontWeight: 500,
            fontFamily: 'inherit',
          }}
        >
          <span>{ch.icon}</span>
          <span>{ch.label}</span>
        </button>
      ))}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

// ============================================================================
// MOBILE FALLBACK - Simple 2D Canvas visualization
// ============================================================================

function MobileFallback({ showPhysics, physicsChannel, encoderProgress }) {
  const canvasRef = useRef(null);
  
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    // Guard against zero dimensions
    const width = rect.width || 300;
    const height = rect.height || 400;
    
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    
    // Dark background
    ctx.fillStyle = '#0a0a15';
    ctx.fillRect(0, 0, width, height);
    
    // Grid
    ctx.strokeStyle = '#1a1a2a';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    
    // Building layout
    const padding = 30;
    const buildingW = width - padding * 2;
    const buildingH = height - padding * 2;
    
    // Rooms
    const rooms = [
      { x: 0, y: 0, w: 0.33, h: 0.45, name: 'Lobby', dbLoss: 8 },
      { x: 0.35, y: 0, w: 0.3, h: 0.45, name: 'Office', dbLoss: 12 },
      { x: 0.67, y: 0, w: 0.33, h: 0.45, name: 'Core', dbLoss: 45, isCore: true },
      { x: 0, y: 0.5, w: 0.4, h: 0.35, name: 'Conference', dbLoss: 8 },
      { x: 0.42, y: 0.5, w: 0.25, h: 0.35, name: 'Server', dbLoss: 52 },
      { x: 0.69, y: 0.5, w: 0.31, h: 0.35, name: 'Break', dbLoss: 12 },
    ];
    
    // Draw physics overlay if enabled
    if (showPhysics && encoderProgress > 0) {
      const alpha = encoderProgress * 0.4;
      
      // WiFi source
      const sourceX = padding + buildingW * 0.15;
      const sourceY = padding + buildingH * 0.2;
      
      // Signal gradient
      const maxRadius = Math.max(buildingW, buildingH);
      for (let r = maxRadius; r > 0; r -= 20) {
        const intensity = 1 - (r / maxRadius);
        ctx.beginPath();
        ctx.arc(sourceX, sourceY, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(59, 130, 246, ${intensity * alpha * 0.15})`;
        ctx.fill();
      }
      
      // Dead zone behind core
      const coreX = padding + buildingW * 0.67;
      const coreY = padding;
      const coreW = buildingW * 0.33;
      const coreH = buildingH * 0.45;
      ctx.fillStyle = `rgba(239, 68, 68, ${alpha * 0.5})`;
      ctx.fillRect(coreX, coreY, coreW, coreH);
      
      // Dead zone label
      ctx.fillStyle = '#EF4444';
      ctx.font = 'bold 11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('DEAD ZONE', coreX + coreW/2, coreY + coreH/2 - 8);
      ctx.fillText('-92 dBm', coreX + coreW/2, coreY + coreH/2 + 8);
    }
    
    // Draw rooms
    rooms.forEach(room => {
      const rx = padding + buildingW * room.x;
      const ry = padding + buildingH * room.y;
      const rw = buildingW * room.w;
      const rh = buildingH * room.h;
      
      // Room fill
      ctx.fillStyle = room.isCore ? '#1a1a2e' : '#0f0f1a';
      ctx.fillRect(rx, ry, rw, rh);
      
      // Room border
      ctx.strokeStyle = showPhysics && room.dbLoss > 30 ? '#EF4444' : '#333';
      ctx.lineWidth = showPhysics && room.dbLoss > 30 ? 3 : 1;
      ctx.strokeRect(rx, ry, rw, rh);
      
      // Room name
      ctx.fillStyle = '#666';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(room.name, rx + rw/2, ry + rh/2);
      
      // dB loss if physics shown
      if (showPhysics && encoderProgress > 0.5 && room.dbLoss > 0) {
        ctx.fillStyle = room.dbLoss > 30 ? '#EF4444' : '#888';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`${room.dbLoss} dB`, rx + rw/2, ry + rh/2 + 14);
      }
    });
    
    // WiFi source indicator
    const sourceX = padding + buildingW * 0.15;
    const sourceY = padding + buildingH * 0.2;
    ctx.beginPath();
    ctx.arc(sourceX, sourceY, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#3B82F6';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 8px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('📡', sourceX, sourceY + 3);
    
    // Building border
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 2;
    ctx.strokeRect(padding, padding, buildingW, buildingH);
    
    // Label
    ctx.fillStyle = '#888';
    ctx.font = '12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(
      showPhysics ? 'What PhysForm reveals' : 'What your AI sees', 
      width/2, 
      height - 10
    );
    
  }, [showPhysics, physicsChannel, encoderProgress]);
  
  return (
    <canvas 
      ref={canvasRef}
      style={{ 
        width: '100%', 
        height: '100%',
        display: 'block',
      }}
    />
  );
}

// Mobile detection hook - check synchronously to avoid flash
function useIsMobile() {
  // Check immediately on first render (works client-side)
  const getIsMobile = () => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768 || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  };
  
  const [isMobile, setIsMobile] = useState(getIsMobile);
  
  React.useEffect(() => {
    const checkMobile = () => setIsMobile(getIsMobile());
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  return isMobile;
}

export default function PhysicsReveal() {
  const [showPhysics, setShowPhysics] = useState(false);
  const [encoderProgress, setEncoderProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [physicsChannel, setPhysicsChannel] = useState('rf');
  const isMobile = useIsMobile();
  
  // Handle toggle with encoder animation
  const handleToggle = useCallback(() => {
    if (!showPhysics) {
      // Start encoder animation
      setShowPhysics(true);
      setIsProcessing(true);
      setEncoderProgress(0);
      
      // Animate progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += 0.02;
        setEncoderProgress(Math.min(1, progress));
        
        if (progress >= 1) {
          clearInterval(interval);
          setIsProcessing(false);
        }
      }, 30);
    } else {
      // Reset
      setShowPhysics(false);
      setEncoderProgress(0);
      setIsProcessing(false);
    }
  }, [showPhysics]);
  
  return (
    <section style={{
      background: 'linear-gradient(180deg, #000000 0%, #0a0a15 50%, #050510 100%)',
      minHeight: '100vh',
      padding: '60px 24px 80px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* CSS for spinner animation */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
      
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '40px',
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            background: 'rgba(118,185,0,0.1)',
            border: `1px solid ${NVIDIA_GREEN}40`,
            borderRadius: '100px',
            marginBottom: '20px',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" 
                    stroke={NVIDIA_GREEN} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span style={{
              fontSize: '12px',
              fontWeight: 600,
              color: NVIDIA_GREEN,
              letterSpacing: '0.5px',
            }}>
              NVIDIA Inception Ready
            </span>
          </div>
          
          <h1 style={{
            fontSize: 'clamp(36px, 6vw, 64px)',
            fontWeight: 700,
            color: '#fff',
            letterSpacing: '-2px',
            lineHeight: 1.1,
            marginBottom: '16px',
          }}>
            See what your AI is missing.
          </h1>
          
          <p style={{
            fontSize: '18px',
            color: '#888',
            maxWidth: '600px',
            margin: '0 auto 24px',
            lineHeight: 1.6,
          }}>
            Buildings have invisible physics that govern RF signals, heat transfer, and sound propagation.
            One toggle reveals what geometry alone cannot show.
          </p>
          
          <StandardsBadge />
        </div>
        
        {/* 3D Demo */}
        <div style={{
          position: 'relative',
          borderRadius: '16px',
          overflow: 'hidden',
          background: '#000',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 0 60px rgba(0,0,0,0.5)',
        }}>
          {/* 3D Canvas or Mobile Fallback */}
          <div style={{ height: isMobile ? '400px' : '550px', position: 'relative' }}>
            {isMobile ? (
              /* Mobile Fallback - Simple 2D visualization */
              <MobileFallback 
                showPhysics={showPhysics} 
                physicsChannel={physicsChannel}
                encoderProgress={encoderProgress}
              />
            ) : (
            <Suspense fallback={
              <div style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#666',
              }}>
                Loading 3D scene...
              </div>
            }>
              <Canvas
                camera={{ position: [15, 12, 15], fov: 45 }}
                dpr={[1, 2]}
                gl={{
                  antialias: true,
                  alpha: true,
                  powerPreference: 'high-performance',
                }}
              >
                <Scene
                  showPhysics={showPhysics}
                  encoderProgress={encoderProgress}
                  isProcessing={isProcessing}
                  physicsChannel={physicsChannel}
                />
              </Canvas>
            </Suspense>
            )}
            
            {/* Encoder status overlay - simplified on mobile */}
            {!isMobile && (
            <div style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
            }}>
              <EncoderStatus
                isProcessing={isProcessing}
                encoderProgress={encoderProgress}
                channelCount={11}
              />
            </div>
            )}
            
            {/* Isaac Sim badge - hide on mobile */}
            {!isMobile && (
            <div style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
            }}>
              <IsaacSimBadge active={showPhysics && encoderProgress === 1} />
            </div>
            )}
            
            {/* Channel selector - hide on mobile for simplicity */}
            {!isMobile && (
            <div style={{
              position: 'absolute',
              bottom: '20px',
              left: '20px',
            }}>
              <ChannelSelector
                channel={physicsChannel}
                setChannel={setPhysicsChannel}
                disabled={!showPhysics}
              />
            </div>
            )}
            
            {/* View hint - desktop only */}
            {!isMobile && (
            <div style={{
              position: 'absolute',
              bottom: '20px',
              right: '20px',
              fontSize: '11px',
              color: '#555',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              Drag to orbit • Scroll to zoom
            </div>
            )}
          </div>
          
          {/* Toggle Control */}
          <div style={{
            padding: '20px',
            display: 'flex',
            justifyContent: 'center',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            background: 'rgba(0,0,0,0.3)',
          }}>
            <button
              onClick={handleToggle}
              disabled={isProcessing}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 32px',
                background: showPhysics 
                  ? `linear-gradient(135deg, ${ENCODER_BLUE} 0%, #0088cc 100%)`
                  : 'linear-gradient(135deg, #222 0%, #111 100%)',
                border: showPhysics 
                  ? `2px solid ${ENCODER_BLUE}`
                  : '2px solid #333',
                borderRadius: '100px',
                cursor: isProcessing ? 'wait' : 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: showPhysics 
                  ? `0 0 30px ${ENCODER_BLUE}50`
                  : '0 4px 20px rgba(0,0,0,0.3)',
                transform: isProcessing ? 'scale(0.98)' : 'scale(1)',
                color: '#fff',
                fontSize: '15px',
                fontWeight: 600,
                fontFamily: 'inherit',
              }}
            >
              <span style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: showPhysics 
                  ? 'rgba(255,255,255,0.2)'
                  : 'rgba(255,255,255,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
              }}>
                {showPhysics ? '👁️' : '◯'}
              </span>
              {showPhysics ? 'Hide Physics Layer' : 'Run PhysForm Encoder'}
            </button>
          </div>
        </div>
        
        {/* Stats */}
        {/* Stats - simplified on mobile */}
        <div style={{ marginTop: '32px' }}>
          <StatsBadges showPhysics={showPhysics} encoderProgress={encoderProgress} />
        </div>
        
        {/* Pipeline Visual - hide on mobile */}
        {!isMobile && (
        <div style={{ marginTop: '32px' }}>
          <PipelineVisual showPhysics={showPhysics} encoderProgress={encoderProgress} />
        </div>
        )}
        
        {/* Bottom tagline */}
        <div style={{
          textAlign: 'center',
          marginTop: '40px',
          color: '#666',
          fontSize: '14px',
        }}>
          <p style={{ marginBottom: '8px' }}>
            <strong style={{ color: '#888' }}>11 physics channels.</strong>{' '}
            45+ materials. Engineering standards, not guesswork.
          </p>
          <p style={{ fontSize: '12px', color: '#555' }}>
            Validated in NVIDIA Isaac Sim across 10 building types • Encoder accuracy: r = 0.74 vs ground truth
          </p>
        </div>
      </div>
    </section>
  );
}
