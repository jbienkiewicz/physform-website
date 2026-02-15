import React, { useState, useRef, useCallback, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, PerspectiveCamera, Html } from '@react-three/drei';
import * as THREE from 'three';
import { getMaterialById } from '../data/materials';

// Grid configuration
const GRID_SIZE = 16; // 16x16 cells
const CELL_SIZE = 1; // 1 meter per cell
const WALL_HEIGHT = 2.8; // 2.8 meters tall
const WALL_THICKNESS = 0.15; // 15cm thick walls

/**
 * Individual Wall Segment Component
 */
function WallSegment({ 
  position, 
  rotation, 
  length, 
  materialId, 
  isSelected, 
  onClick,
  isPreview = false,
}) {
  const material = getMaterialById(materialId) || { color: '#9CA3AF', name: 'Unknown' };
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  
  const color = useMemo(() => {
    if (isPreview) return '#60A5FA';
    if (isSelected) return '#3B82F6';
    if (hovered) return material.color;
    return material.color;
  }, [material.color, isSelected, hovered, isPreview]);
  
  return (
    <group position={position} rotation={rotation}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'default';
        }}
      >
        <boxGeometry args={[length, WALL_HEIGHT, WALL_THICKNESS]} />
        <meshStandardMaterial 
          color={color}
          transparent={isPreview}
          opacity={isPreview ? 0.5 : 1}
          roughness={0.7}
          metalness={0.1}
        />
      </mesh>
      {/* Selection outline */}
      {(isSelected || hovered) && !isPreview && (
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(length, WALL_HEIGHT, WALL_THICKNESS)]} />
          <lineBasicMaterial color={isSelected ? '#3B82F6' : '#60A5FA'} linewidth={2} />
        </lineSegments>
      )}
    </group>
  );
}

/**
 * Floor Plane with Grid
 */
function FloorPlane({ floor, onClick, showGrid = true }) {
  const floorY = (floor - 1) * WALL_HEIGHT;
  
  return (
    <group position={[0, floorY, 0]}>
      {/* Floor surface */}
      <mesh 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, 0.01, 0]}
        onClick={(e) => {
          e.stopPropagation();
          const point = e.point;
          onClick?.({
            x: Math.floor(point.x / CELL_SIZE + GRID_SIZE / 2),
            z: Math.floor(point.z / CELL_SIZE + GRID_SIZE / 2),
            floor,
          });
        }}
        receiveShadow
      >
        <planeGeometry args={[GRID_SIZE * CELL_SIZE, GRID_SIZE * CELL_SIZE]} />
        <meshStandardMaterial 
          color="#F8FAFC" 
          roughness={0.9}
          metalness={0}
        />
      </mesh>
      
      {/* Grid lines */}
      {showGrid && (
        <Grid
          position={[0, 0.02, 0]}
          args={[GRID_SIZE * CELL_SIZE, GRID_SIZE * CELL_SIZE]}
          cellSize={CELL_SIZE}
          cellThickness={0.5}
          cellColor="#E2E8F0"
          sectionSize={4}
          sectionThickness={1}
          sectionColor="#CBD5E1"
          fadeDistance={50}
          infiniteGrid={false}
        />
      )}
    </group>
  );
}

/**
 * Wall Preview during placement
 */
function WallPreview({ start, end, materialId, floor }) {
  if (!start || !end) return null;
  
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const length = Math.sqrt(dx * dx + dz * dz) * CELL_SIZE;
  
  if (length < 0.1) return null;
  
  const centerX = ((start.x + end.x) / 2 - GRID_SIZE / 2) * CELL_SIZE;
  const centerZ = ((start.z + end.z) / 2 - GRID_SIZE / 2) * CELL_SIZE;
  const floorY = (floor - 1) * WALL_HEIGHT + WALL_HEIGHT / 2;
  const angle = Math.atan2(dz, dx);
  
  return (
    <WallSegment
      position={[centerX, floorY, centerZ]}
      rotation={[0, -angle, 0]}
      length={length + WALL_THICKNESS}
      materialId={materialId}
      isPreview={true}
    />
  );
}

/**
 * Camera Controls with Reset
 */
function CameraController({ resetTrigger }) {
  const { camera } = useThree();
  const controlsRef = useRef();
  
  React.useEffect(() => {
    if (controlsRef.current) {
      camera.position.set(12, 15, 12);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [resetTrigger, camera]);
  
  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={5}
      maxDistance={50}
      maxPolarAngle={Math.PI / 2 - 0.1}
      target={[0, 0, 0]}
    />
  );
}

/**
 * Main 3D Building Modeler Component
 */
export default function BuildingModeler3D({
  walls = [],
  onWallsChange,
  selectedWallId,
  onWallSelect,
  currentMaterial,
  currentTool = 'wall',
  currentFloor = 1,
  className = '',
}) {
  const [placementStart, setPlacementStart] = useState(null);
  const [placementEnd, setPlacementEnd] = useState(null);
  const [cameraResetTrigger, setCameraResetTrigger] = useState(0);
  
  // Handle grid click for wall placement
  const handleGridClick = useCallback((point) => {
    if (currentTool === 'wall') {
      if (!placementStart) {
        setPlacementStart(point);
      } else {
        // Create new wall
        const newWall = {
          id: `wall-${Date.now()}`,
          start: { x: placementStart.x, z: placementStart.z },
          end: { x: point.x, z: point.z },
          floor: currentFloor,
          materialId: currentMaterial,
        };
        onWallsChange?.([...walls, newWall]);
        setPlacementStart(null);
        setPlacementEnd(null);
      }
    } else if (currentTool === 'erase') {
      // Find and remove wall at click point
      // (simplified - just deselects for now)
      onWallSelect?.(null);
    }
  }, [currentTool, placementStart, currentFloor, currentMaterial, walls, onWallsChange, onWallSelect]);
  
  // Handle wall click
  const handleWallClick = useCallback((wallId) => {
    if (currentTool === 'erase') {
      onWallsChange?.(walls.filter(w => w.id !== wallId));
      if (selectedWallId === wallId) {
        onWallSelect?.(null);
      }
    } else {
      onWallSelect?.(wallId);
    }
  }, [currentTool, walls, selectedWallId, onWallsChange, onWallSelect]);
  
  // Filter walls for current floor
  const floorWalls = useMemo(() => 
    walls.filter(w => w.floor === currentFloor),
    [walls, currentFloor]
  );
  
  // Reset camera
  const resetCamera = useCallback(() => {
    setCameraResetTrigger(t => t + 1);
  }, []);

  return (
    <div className={`relative bg-gradient-to-b from-slate-100 to-slate-200 rounded-xl overflow-hidden ${className}`}>
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[12, 15, 12]} fov={50} />
        <CameraController resetTrigger={cameraResetTrigger} />
        
        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <directionalLight position={[-10, 10, -10]} intensity={0.3} />
        
        {/* Environment */}
        <fog attach="fog" args={['#E2E8F0', 30, 80]} />
        
        {/* Floor */}
        <FloorPlane 
          floor={currentFloor} 
          onClick={handleGridClick}
        />
        
        {/* Rendered Walls */}
        {floorWalls.map((wall) => {
          const dx = wall.end.x - wall.start.x;
          const dz = wall.end.z - wall.start.z;
          const length = Math.sqrt(dx * dx + dz * dz) * CELL_SIZE;
          const centerX = ((wall.start.x + wall.end.x) / 2 - GRID_SIZE / 2) * CELL_SIZE;
          const centerZ = ((wall.start.z + wall.end.z) / 2 - GRID_SIZE / 2) * CELL_SIZE;
          const floorY = (wall.floor - 1) * WALL_HEIGHT + WALL_HEIGHT / 2;
          const angle = Math.atan2(dz, dx);
          
          return (
            <WallSegment
              key={wall.id}
              position={[centerX, floorY, centerZ]}
              rotation={[0, -angle, 0]}
              length={length + WALL_THICKNESS}
              materialId={wall.materialId}
              isSelected={selectedWallId === wall.id}
              onClick={() => handleWallClick(wall.id)}
            />
          );
        })}
        
        {/* Wall Preview */}
        {placementStart && (
          <WallPreview
            start={placementStart}
            end={placementEnd || placementStart}
            materialId={currentMaterial}
            floor={currentFloor}
          />
        )}
        
        {/* Placement start marker */}
        {placementStart && (
          <mesh 
            position={[
              (placementStart.x - GRID_SIZE / 2) * CELL_SIZE,
              (currentFloor - 1) * WALL_HEIGHT + 0.1,
              (placementStart.z - GRID_SIZE / 2) * CELL_SIZE
            ]}
          >
            <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
            <meshStandardMaterial color="#3B82F6" />
          </mesh>
        )}
      </Canvas>
      
      {/* Floor indicator */}
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
        <span className="text-xs font-medium text-gray-500">Floor</span>
        <span className="text-lg font-bold text-gray-900 ml-2">{currentFloor}</span>
      </div>
      
      {/* Camera reset button */}
      <button
        onClick={resetCamera}
        className="absolute top-4 right-4 bg-white/90 backdrop-blur p-2 rounded-lg border border-gray-200 shadow-sm hover:bg-gray-50 transition-colors"
        title="Reset camera"
      >
        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
        </svg>
      </button>
      
      {/* Instructions */}
      {currentTool === 'wall' && !placementStart && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
          <p className="text-sm text-gray-600">Click to start placing a wall</p>
        </div>
      )}
      {currentTool === 'wall' && placementStart && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg">
          <p className="text-sm font-medium">Click again to complete the wall</p>
        </div>
      )}
      {currentTool === 'erase' && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg">
          <p className="text-sm font-medium">Click a wall to delete it</p>
        </div>
      )}
    </div>
  );
}
