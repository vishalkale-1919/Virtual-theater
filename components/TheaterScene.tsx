'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useRef, useEffect, useState, useMemo } from 'react';
import * as THREE from 'three';

// 1. BIOMETRIC FIRST-PERSON CAMERA CONTROLLER (FIXED TYPESCRIPT FOV ISSUE)
function CameraController({ 
  seatPosition, 
  isDefaultView, 
  controlsRef 
}: { 
  seatPosition: [number, number, number]; 
  isDefaultView: boolean;
  controlsRef: React.RefObject<any>;
}) {
  const { camera } = useThree();
  
  useFrame(() => {
    const targetCamPos = new THREE.Vector3();
    const screenCenter = new THREE.Vector3(0, 6.5, -22);

    if (isDefaultView) {
      // STANDING OVERVIEW VIEW: Back center aisle entry
      targetCamPos.set(0, 7.5, 17);
      camera.position.lerp(targetCamPos, 0.05);
      
      // FIX: Verify camera instance type before adjusting perspective properties
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 55, 0.05);
        camera.updateProjectionMatrix();
      }
      
      if (controlsRef.current) {
        controlsRef.current.target.lerp(screenCenter, 0.05);
      }
    } else {
      // SEATED VIEW: Placed precisely at the eye level of a person sitting in the chair
      targetCamPos.set(seatPosition[0], seatPosition[1] + 1.15, seatPosition[2] + 0.1);
      camera.position.lerp(targetCamPos, 0.07);
      
      // FIX: Verify camera instance type before adjusting perspective properties
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 38, 0.07);
        camera.updateProjectionMatrix();
      }

      if (controlsRef.current) {
        const forwardVector = new THREE.Vector3(0, 0, -1)
          .applyQuaternion(camera.quaternion)
          .normalize();
        
        const panLookTarget = new THREE.Vector3()
          .copy(camera.position)
          .add(forwardVector);

        // Transition from global view straight to looking forward out of the selected seat
        if (camera.position.distanceTo(targetCamPos) > 0.5) {
          controlsRef.current.target.lerp(screenCenter, 0.07);
        } else {
          // Locks look mechanics securely to rotate smoothly around your neck pivot point
          controlsRef.current.target.copy(panLookTarget);
        }
      }
    }
  });

  return null;
}

// 2. DIGITALLY EMBEDDED SEAT NUMBER LABELS
function createSeatNumberTexture(text: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  
  if (ctx) {
    ctx.clearRect(0, 0, 128, 64);
    ctx.font = 'bold 34px monospace';
    ctx.fillStyle = '#00ffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 8;
    ctx.fillText(text, 64, 32);
  }
  
  return new THREE.CanvasTexture(canvas);
}

// 3. SEATING SYSTEM NODE WITH RESPONSIVE AMBIENT LIGHT STRIPS
function LuxuryCinemaSeat({ 
  position, 
  rotationY,
  isSelected, 
  isBestSeat,
  rowLabel,
  seatNumber,
  screenType,
  isDefaultView,
  onClick 
}: { 
  position: [number, number, number]; 
  rotationY: number;
  isSelected: boolean; 
  isBestSeat: boolean;
  rowLabel: string;
  seatNumber: number;
  screenType: string;
  isDefaultView: boolean;
  onClick: () => void; 
}) {
  const groupRef = useRef<THREE.Group>(null);
  const glowMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const textTexture = useMemo(() => createSeatNumberTexture(`${rowLabel}${seatNumber}`), [rowLabel, seatNumber]);

  useFrame((state) => {
    if (groupRef.current && glowMaterialRef.current) {
      // Dynamic motion simulation algorithms for D-BOX & MX4D interactive profile options
      if ((screenType === 'D-BOX Motion Seats' || screenType === 'MX4D') && !isDefaultView && isSelected) {
        groupRef.current.position.y = position[1] + Math.sin(state.clock.getElapsedTime() * 22) * 0.018;
        groupRef.current.position.x = position[0] + Math.cos(state.clock.getElapsedTime() * 18) * 0.009;
      } else {
        groupRef.current.position.y = position[1];
        groupRef.current.position.x = position[0];
      }

      const pulse = Math.sin(state.clock.getElapsedTime() * 4) * 0.25 + 0.75;
      // Dim down seating lighting arrays when seated inside that viewing profile to maximize immersion
      glowMaterialRef.current.opacity = isSelected ? 0.12 : hovered ? 0.9 : pulse * 0.35;
    }
  });

  const activeNeonColor = useMemo(() => {
    if (isSelected) return '#ff0055'; 
    if (hovered) return '#00ffff';    
    if (isBestSeat) return '#e0a91b';  // Golden Sweet-Spot Matrix
    if (screenType === 'Gold Class Cinema' || screenType === 'VIP / Premium Lounge Screen') return '#caa42f';
    if (screenType === 'Kids Screen / Family Screen') return '#ffaa00';
    if (screenType === 'Laser Projection Screen') return '#00ff66';
    return '#3b82f6';                 
  }, [isSelected, hovered, isBestSeat, screenType]);

  return (
    <group 
      ref={groupRef}
      position={position} 
      rotation={[0, rotationY, 0]} 
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Support Legs */}
      <mesh position={[-0.4, -0.2, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.5]} />
        <meshStandardMaterial color="#0a0a0c" metalness={0.8} />
      </mesh>
      <mesh position={[0.4, -0.2, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.5]} />
        <meshStandardMaterial color="#0a0a0c" metalness={0.8} />
      </mesh>

      {/* Cushion base */}
      <mesh castShadow receiveShadow position={[0, 0.15, 0.05]}>
        <boxGeometry args={[0.85, 0.18, 0.75]} />
        <meshStandardMaterial 
          color={isSelected ? '#1c040d' : isBestSeat ? '#241902' : hovered ? '#061f24' : '#111115'} 
          roughness={0.6}
        />
      </mesh>

      {/* Backrest */}
      <mesh castShadow position={[0, 0.7, -0.28]} rotation={[0.06, 0, 0]}>
        <boxGeometry args={[0.85, 0.95, 0.16]} />
        <meshStandardMaterial color={isSelected ? '#240612' : isBestSeat ? '#332303' : '#18181f'} roughness={0.7} />
      </mesh>

      {/* Glowing Identification Label */}
      <mesh position={[0, 1.18, -0.25]} rotation={[-0.1, 0, 0]}>
        <planeGeometry args={[0.4, 0.2]} />
        <meshBasicMaterial map={textTexture} transparent opacity={isSelected ? 0.2 : 1} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Armrests */}
      <mesh position={[-0.47, 0.38, 0.05]}>
        <boxGeometry args={[0.1, 0.42, 0.72]} />
        <meshStandardMaterial color="#08080a" roughness={0.8} />
      </mesh>
      <mesh position={[0.47, 0.38, 0.05]}>
        <boxGeometry args={[0.1, 0.42, 0.72]} />
        <meshStandardMaterial color="#08080a" roughness={0.8} />
      </mesh>

      {/* Step Light Base Strip */}
      <mesh position={[0, -0.24, 0.05]}>
        <boxGeometry args={[0.9, 0.02, 0.8]} />
        <meshBasicMaterial 
          ref={glowMaterialRef}
          color={activeNeonColor}
          transparent
          opacity={0.5}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

// 4. TRANSFORMABLE CINEMATIC PROJECTION CANVAS SYSTEM (ALL 20 VARIANTS)
function VideoScreen({ screenType }: { screenType: string }) {
  //const videoUrl = "https://vjs.zencdn.net/v/oceans.mp4";
  const videoUrl = "/DILBAR.mp4";
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    const vid = document.createElement('video');
    vid.src = videoUrl;
    vid.crossOrigin = 'anonymous';
    vid.loop = true;
    vid.muted = true;
    vid.playsInline = true;
    vid.play().catch((err) => console.warn("Video stream configuration safeguard:", err));
    setVideo(vid);

    return () => { vid.pause(); };
  }, [videoUrl]);

  const layoutMetrics = useMemo(() => {
    switch (screenType) {
      case 'IMAX': return { size: [36, 19.5] as [number, number] };
      case 'RPX (Regal Premium Experience)': return { size: [33, 16.5] as [number, number] };
      case 'BigD Screen': return { size: [31, 15.5] as [number, number] };
      case 'XD Screen (Extreme Digital Cinema)': return { size: [30, 15] as [number, number] };
      case 'Dolby Cinema': return { size: [32, 13] as [number, number] };
      case 'ScreenX': return { size: [28, 10.5] as [number, number] };
      case 'Laser Projection Screen': return { size: [27, 13] as [number, number] };
      case 'ICE Immersive Screen': return { size: [26, 12.5] as [number, number] };
      case 'VIP / Premium Lounge Screen':
      case 'Gold Class Cinema':
      case 'Recliner / Luxury Screen':
      case 'Luxe Screen': return { size: [24, 11.5] as [number, number] };
      case 'Kids Screen / Family Screen': return { size: [22, 12.5] as [number, number] };
      case 'Open Air Theater':
      case 'Drive-In Theater': return { size: [25, 11] as [number, number] };
      default: return { size: [28, 14.5] as [number, number] }; 
    }
  }, [screenType]);

  if (!video) return null;

  return (
    <group position={[0, 6.5, -22]}>
      <mesh>
        <planeGeometry args={[layoutMetrics.size[0], layoutMetrics.size[1]]} />
        <meshBasicMaterial toneMapped={false}>
          <videoTexture attach="map" args={[video]} />
        </meshBasicMaterial>
      </mesh>

      {screenType === 'ScreenX' && (
        <group>
          <mesh position={[-layoutMetrics.size[0] / 2 - 5.9, -1, 6]} rotation={[0, Math.PI / 2.8, 0]}>
            <planeGeometry args={[13, layoutMetrics.size[1] - 2]} />
            <meshBasicMaterial transparent opacity={0.35} toneMapped={false}>
              <videoTexture attach="map" args={[video]} />
            </meshBasicMaterial>
          </mesh>
          <mesh position={[layoutMetrics.size[0] / 2 + 5.9, -1, 6]} rotation={[0, -Math.PI / 2.8, 0]}>
            <planeGeometry args={[13, layoutMetrics.size[1] - 2]} />
            <meshBasicMaterial transparent opacity={0.35} toneMapped={false}>
              <videoTexture attach="map" args={[video]} />
            </meshBasicMaterial>
          </mesh>
        </group>
      )}

      <mesh position={[0, 0, -0.1]}>
        <boxGeometry args={[layoutMetrics.size[0] + 0.5, layoutMetrics.size[1] + 0.5, 0.1]} />
        <meshStandardMaterial color="#020202" roughness={0.9} />
      </mesh>
    </group>
  );
}

// 5. CORE SCENE PIPELINE GRAPH (108 PREMIUM MULTI-BLOCK AUDITORIUM COORDINATES)
interface TheaterSceneProps {
  seatPosition: [number, number, number];
  screenType: string;
  isDefaultView: boolean;
  onSeatSelect: (pos: [number, number, number]) => void;
}

export default function TheaterScene({ seatPosition, screenType, isDefaultView, onSeatSelect }: TheaterSceneProps) {
  const orbitControlsRef = useRef<any>(null);
  
  const massiveLayout = useMemo(() => {
    const rows = 6;
    const blockColumns = 6; 
    const result: { id: string; pos: [number, number, number]; rotY: number; row: string; num: number; isBest: boolean }[] = [];
    const rowLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

    for (let r = 0; r < rows; r++) {
      const y = r * 0.9;
      const z = r * 2.8 - 2;

      // Left Wing Frame Block
      for (let c = 0; c < blockColumns; c++) {
        const x = -12.5 + (c * 1.3);
        const angle = Math.atan2(x, z - (-22));
        result.push({ id: `L-${r}-${c}`, pos: [x, y, z], rotY: angle, row: rowLetters[r], num: c + 1, isBest: false });
      }

      // Center Sweet-Spot Frame Block
      for (let c = 0; c < blockColumns; c++) {
        const x = -3.25 + (c * 1.3);
        const angle = Math.atan2(x, z - (-22));
        const seatNum = 7 + c;
        const isBestSpot = (rowLetters[r] === 'C' || rowLetters[r] === 'D') && (seatNum >= 8 && seatNum <= 11);

        result.push({ id: `C-${r}-${c}`, pos: [x, y, z], rotY: angle, row: rowLetters[r], num: seatNum, isBest: isBestSpot });
      }

      // Right Wing Frame Block
      for (let c = 0; c < blockColumns; c++) {
        const x = 6.0 + (c * 1.3);
        const angle = Math.atan2(x, z - (-22));
        result.push({ id: `R-${r}-${c}`, pos: [x, y, z], rotY: angle, row: rowLetters[r], num: 13 + c, isBest: false });
      }
    }
    return result;
  }, []);

  const activeWallColor = useMemo(() => {
    if (screenType === 'Dolby Cinema') return '#cc0044';
    if (screenType === 'Laser Projection Screen') return '#00ff66';
    if (screenType === 'ScreenX' || screenType === 'ICE Immersive Screen') return '#8800ff';
    if (screenType === 'Gold Class Cinema' || screenType === 'VIP / Premium Lounge Screen') return '#caa42f';
    if (screenType === 'Kids Screen / Family Screen') return '#ff5500';
    return '#1e3a8a';
  }, [screenType]);

  const lightDimIntensity = isDefaultView ? 1.4 : 0.15;
  const ambientDimIntensity = isDefaultView ? 0.04 : 0.003;

  return (
    <div className="w-full h-screen bg-black cursor-grab active:cursor-grabbing">
      <Canvas 
        shadows={{ type: THREE.PCFShadowMap }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ fov: 55, near: 0.1, far: 120 }}
      >
        <ambientLight intensity={screenType === 'Open Air Theater' ? 0.09 : ambientDimIntensity} />
        <directionalLight position={[0, 10, -20]} intensity={isDefaultView ? 0.4 : 0.05} color={activeWallColor} />

        <pointLight position={[-20, 6, -5]} intensity={screenType === 'Drive-In Theater' ? 0.1 : lightDimIntensity} distance={35} color={activeWallColor} />
        <pointLight position={[20, 6, -5]} intensity={screenType === 'Drive-In Theater' ? 0.1 : lightDimIntensity} distance={35} color={activeWallColor} />

        <CameraController seatPosition={seatPosition} isDefaultView={isDefaultView} controlsRef={orbitControlsRef} />
        <VideoScreen screenType={screenType} />

        {massiveLayout.map((seat) => {
          const isSelected = !isDefaultView && seat.pos[0] === seatPosition[0] && seat.pos[2] === seatPosition[2];
          return (
            <LuxuryCinemaSeat
              key={seat.id}
              position={seat.pos}
              rotationY={seat.rotY}
              isSelected={isSelected}
              isBestSeat={seat.isBest}
              rowLabel={seat.row}
              seatNumber={seat.num}
              screenType={screenType}
              isDefaultView={isDefaultView} 
              onClick={() => onSeatSelect(seat.pos)}
            />
          );
        })}

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color="#040406" roughness={0.95} />
        </mesh>
        
        {screenType !== 'Open Air Theater' && screenType !== 'Drive-In Theater' && (
          <mesh position={[0, 10, -25]}>
            <planeGeometry args={[65, 35]} />
            <meshStandardMaterial color="#02030f" roughness={0.8} />
          </mesh>
        )}

        <OrbitControls 
          ref={orbitControlsRef}
          enableZoom={isDefaultView}
          enablePan={false}
          maxPolarAngle={isDefaultView ? Math.PI / 1.3 : Math.PI / 1.7} 
          minPolarAngle={isDefaultView ? Math.PI / 6 : Math.PI / 2.3}
          rotateSpeed={0.55}
        />
      </Canvas>
    </div>
  );
}