'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useRef, useEffect, useState, useMemo } from 'react';
import * as THREE from 'three';

function CameraController({ 
  seatPosition, 
  viewMode, 
  controlsRef 
}: { 
  seatPosition: [number, number, number]; 
  viewMode: 'overview' | 'seated' | 'topCenter';
  controlsRef: React.RefObject<any>;
}) {
  const { camera } = useThree();
  
  useFrame(() => {
    const targetCamPos = new THREE.Vector3();
    const screenCenter = new THREE.Vector3(0, 5.0, -22); 

    if (viewMode === 'overview') {
      targetCamPos.set(0, 9.5, 19);
      camera.position.lerp(targetCamPos, 0.05);
      
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 55, 0.05);
        camera.updateProjectionMatrix();
      }
      if (controlsRef.current) {
        controlsRef.current.target.lerp(screenCenter, 0.05);
      }
    } 
    else if (viewMode === 'topCenter') {
      targetCamPos.set(0, 19.5, 28.0); 
      camera.position.lerp(targetCamPos, 0.05);
      
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 56, 0.05);
        camera.updateProjectionMatrix();
      }
      
      const arenaCenterAnchor = new THREE.Vector3(0, 1.5, -1);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(arenaCenterAnchor, 0.05);
      }
    } 
    // VIEW POSITION 3: FIRST-PERSON IMMERSIVE CHAIR SEATED INTERFACE
    else {
      // 🚀 FIX: Increased height offset from +1.15 to +1.65 to lift your eyes over the seats in front.
      // 🚀 FIX: Shifted forward on the Z-axis (+0.1 to -0.25) so the headrest of your own seat doesn't clip your view.
      targetCamPos.set(seatPosition[0], seatPosition[1] + 1.65, seatPosition[2] - 0.25);
      camera.position.lerp(targetCamPos, 0.07);
      
      if (camera instanceof THREE.PerspectiveCamera) {
        // 🚀 FIX: Expanded the FOV slightly from 38 to 44 to emulate realistic human peripheral vision.
        camera.fov = THREE.MathUtils.lerp(camera.fov, 44, 0.07);
        camera.updateProjectionMatrix();
      }

      if (controlsRef.current) {
        const forwardVector = new THREE.Vector3(0, 0, -1)
          .applyQuaternion(camera.quaternion)
          .normalize();
        
        const panLookTarget = new THREE.Vector3()
          .copy(camera.position)
          .add(forwardVector);

        if (camera.position.distanceTo(targetCamPos) > 0.5) {
          // 🚀 FIX: Raised looking target slightly to [0, 5.5, -22] to lock perfectly onto the center of the screen
          const adjustedScreenCenter = new THREE.Vector3(0, 5.5, -22);
          controlsRef.current.target.lerp(adjustedScreenCenter, 0.07);
        } else {
          controlsRef.current.target.copy(panLookTarget);
        }
      }
    }
  });

  return null;
}

function createSeatNumberTexture(text: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 64);
    ctx.font = 'bold 32px monospace';
    ctx.fillStyle = '#00ffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 8;
    ctx.fillText(text, 64, 32);
  }
  return new THREE.CanvasTexture(canvas);
}

function LuxuryCinemaSeat({ 
  position, 
  rotationY,
  isSelected, 
  isBestSeat,
  rowLabel,
  seatNumber,
  screenType,
  viewMode,
  onClick 
}: { 
  position: [number, number, number]; 
  rotationY: number;
  isSelected: boolean; 
  isBestSeat: boolean;
  rowLabel: string;
  seatNumber: number;
  screenType: string;
  viewMode: 'overview' | 'seated' | 'topCenter';
  onClick: () => void; 
}) {
  const groupRef = useRef<THREE.Group>(null);
  const glowMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const textTexture = useMemo(() => createSeatNumberTexture(`${rowLabel}${seatNumber}`), [rowLabel, seatNumber]);

  useEffect(() => {
    return () => { textTexture.dispose(); };
  }, [textTexture]);

  useFrame((state) => {
    if (groupRef.current && glowMaterialRef.current) {
      if ((screenType === '4DX' || screenType === 'MX4D') && viewMode === 'seated' && isSelected) {
        groupRef.current.position.y = position[1] + Math.sin(state.clock.getElapsedTime() * 20) * 0.02;
        groupRef.current.position.x = position[0] + Math.cos(state.clock.getElapsedTime() * 16) * 0.01;
      } else {
        groupRef.current.position.y = position[1];
        groupRef.current.position.x = position[0];
      }
      const pulse = Math.sin(state.clock.getElapsedTime() * 4) * 0.25 + 0.75;
      glowMaterialRef.current.opacity = isSelected ? 0.12 : hovered ? 0.9 : pulse * 0.35;
    }
  });

  const activeNeonColor = useMemo(() => {
    if (isSelected) return '#ff0055'; 
    if (hovered) return '#00ffff';    
    if (isBestSeat) return '#e0a91b';  
    if (screenType === '3D' || screenType === '4DX') return '#a855f7'; 
    if (screenType === 'GOLD') return '#d97706';
    if (screenType === 'IMAX') return '#0284c7';
    return '#3b82f6';                 
  }, [isSelected, hovered, isBestSeat, screenType]);

  const isRecliner = rowLabel === 'P' && (screenType === '4PXL' || screenType === 'SCREEN_X');

  return (
    <group 
      ref={groupRef}
      position={position} 
      rotation={[0, rotationY, 0]} 
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh position={[-0.4, -0.2, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.5]} />
        <meshStandardMaterial color="#0a0a0c" metalness={0.8} />
      </mesh>
      <mesh position={[0.4, -0.2, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.5]} />
        <meshStandardMaterial color="#0a0a0c" metalness={0.8} />
      </mesh>

      <mesh castShadow receiveShadow position={[0, 0.15, isRecliner ? 0.15 : 0.05]}>
        <boxGeometry args={[0.85, 0.18, isRecliner ? 1.0 : 0.75]} />
        <meshStandardMaterial 
          color={isSelected ? '#1c040d' : isBestSeat ? '#241902' : hovered ? '#061f24' : isRecliner ? '#262626' : '#111115'} 
          roughness={0.6}
        />
      </mesh>

      <mesh castShadow position={[0, 0.7, isRecliner ? -0.4 : -0.28]} rotation={[isRecliner ? 0.25 : 0.06, 0, 0]}>
        <boxGeometry args={[0.85, 0.95, 0.16]} />
        <meshStandardMaterial color={isSelected ? '#240612' : isBestSeat ? '#332303' : isRecliner ? '#1c1917' : '#18181f'} roughness={0.7} />
      </mesh>

      <mesh position={[0, 1.18, isRecliner ? -0.35 : -0.25]} rotation={[-0.1, 0, 0]}>
        <planeGeometry args={[0.4, 0.2]} />
        <meshBasicMaterial map={textTexture} transparent opacity={isSelected ? 0.2 : 1} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[-0.47, 0.38, 0.05]}>
        <boxGeometry args={[0.1, 0.42, isRecliner ? 0.9 : 0.72]} />
        <meshStandardMaterial color="#08080a" roughness={0.8} />
      </mesh>
      <mesh position={[0.47, 0.38, 0.05]}>
        <boxGeometry args={[0.1, 0.42, isRecliner ? 0.9 : 0.72]} />
        <meshStandardMaterial color="#08080a" roughness={0.8} />
      </mesh>

      <mesh position={[0, -0.24, 0.05]}>
        <boxGeometry args={[0.9, 0.02, isRecliner ? 1.0 : 0.8]} />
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

function VideoScreen({ screenType, runtimeVideoUrl }: { screenType: string; runtimeVideoUrl: string }) {
  const activeSourceTarget = useMemo(() => {
    return runtimeVideoUrl.trim() !== '' ? runtimeVideoUrl : "/DILBAR.mp4";
  }, [runtimeVideoUrl]);

  const [video, setVideo] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    const vid = document.createElement('video');
    vid.src = activeSourceTarget;
    vid.crossOrigin = 'anonymous';
    vid.loop = true;
    vid.muted = true;
    vid.playsInline = true;
    
    vid.play().catch((err) => console.warn("Video stream notice:", err));
    setVideo(vid);

    return () => { 
      vid.pause();
      vid.src = "";
      vid.load();
    };
  }, [activeSourceTarget]);

  // Create explicit textures so we can manipulate mapping coordinate settings safely
  const textures = useMemo(() => {
    if (!video) return null;
    
    const mainTex = new THREE.VideoTexture(video);
    const leftTex = new THREE.VideoTexture(video);
    const rightTex = new THREE.VideoTexture(video);

    // Fix horizontal texture mirroring on the left wall projection plane
    leftTex.wrapS = THREE.RepeatWrapping;
    leftTex.repeat.x = -1;

    return { mainTex, leftTex, rightTex };
  }, [video]);

  const layoutMetrics = useMemo(() => {
    switch (screenType) {
      case 'IMAX': return { size: [38, 22.0] as [number, number] };
      case '3D':
      case '4DX': return { size: [30, 15.5] as [number, number] };
      case 'ScreenX': return { size: [32, 15.0] as [number, number] };
      default: return { size: [28, 14.5] as [number, number] }; 
    }
  }, [screenType]);

  if (!video || !textures) return null;

  const isScreenX = screenType === 'ScreenX';
  const halfWidth = layoutMetrics.size[0] / 2;
  const screenHeight = layoutMetrics.size[1];

  return (
    <group>
      {/* 📺 1. FRONT CENTRAL MAIN SCREEN */}
      <group position={[0, 6.5, -22]}>
        <mesh>
          <planeGeometry args={[layoutMetrics.size[0], screenHeight]} />
          <meshBasicMaterial map={textures.mainTex} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.05]}>
          <boxGeometry args={[layoutMetrics.size[0] + 0.4, screenHeight + 0.4, 0.05]} />
          <meshStandardMaterial color="#020202" roughness={0.9} />
        </mesh>
      </group>

      {/* 🎬 270-DEGREE IMMERSION WALLS (SCREENX WINGS) */}
      {isScreenX && (
        <>
          {/* LEFT PROJECTION SCREEN WALL */}
          <group position={[-halfWidth, 6.5, -22 + 20]} rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <planeGeometry args={[40, screenHeight]} />
              {/* Using meshStandardMaterial with emissive properties keeps screens glowing without blowing out the room's global lighting look */}
              <meshStandardMaterial 
                map={textures.leftTex} 
                emissiveMap={textures.leftTex}
                emissive={new THREE.Color('#ffffff')}
                emissiveIntensity={0.6}
                roughness={0.4} 
                side={THREE.DoubleSide} 
              />
            </mesh>
            <mesh position={[0, 0, -0.02]}>
              <boxGeometry args={[40.2, screenHeight + 0.1, 0.02]} />
              <meshStandardMaterial color="#050508" roughness={0.95} />
            </mesh>
          </group>

          {/* RIGHT PROJECTION SCREEN WALL */}
          <group position={[halfWidth, 6.5, -22 + 20]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <planeGeometry args={[40, screenHeight]} />
              <meshStandardMaterial 
                map={textures.rightTex} 
                emissiveMap={textures.rightTex}
                emissive={new THREE.Color('#ffffff')}
                emissiveIntensity={0.6}
                roughness={0.4} 
                side={THREE.DoubleSide} 
              />
            </mesh>
            <mesh position={[0, 0, -0.02]}>
              <boxGeometry args={[40.2, screenHeight + 0.1, 0.02]} />
              <meshStandardMaterial color="#050508" roughness={0.95} />
            </mesh>
          </group>
        </>
      )}
    </group>
  );
}

interface TheaterSceneProps {
  seatPosition: [number, number, number];
  screenType: string;
  viewMode: 'overview' | 'seated' | 'topCenter';
  videoUrl: string;
  onSeatSelect: (pos: [number, number, number]) => void;
}

export default function TheaterScene({ seatPosition, screenType, viewMode, videoUrl, onSeatSelect }: TheaterSceneProps) {
  const orbitControlsRef = useRef<any>(null);
  
  const currentSeatLayoutStructure = useMemo(() => {
    const result: { id: string; pos: [number, number, number]; rotY: number; row: string; num: number; isBest: boolean }[] = [];

    // ==========================================
    // 🌟 1. 3D / 4DX SPECIFIC MATRIX BLOCK MAP
    // ==========================================
    if (screenType === '3D' || screenType === '4DX') {
      const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
      rows.forEach((rowName, rIndex) => {
        const isPrimeRow = ['D', 'E', 'F', 'G'].includes(rowName);
        const z = rIndex * 2.4 - 4;
        const y = isPrimeRow ? (rIndex * 0.85) + 0.2 : rIndex * 0.7;

        for (let seatIndex = 1; seatIndex <= 12; seatIndex++) {
          let x = 0;
          let isBestSpot = (rowName === 'D' || rowName === 'E') && (seatIndex >= 5 && seatIndex <= 8);

          if (rowName === 'A' || rowName === 'B') {
            if (seatIndex <= 3) x = -10.5 + (seatIndex * 1.25);
            else if (seatIndex >= 4 && seatIndex <= 7) x = -3.2 + ((seatIndex - 4) * 1.25);
            else x = 4.2 + ((seatIndex - 8) * 1.25);
          } else {
            if (seatIndex <= 4) x = -11.5 + (seatIndex * 1.25);
            else if (seatIndex >= 5 && seatIndex <= 8) x = -3.5 + ((seatIndex - 5) * 1.25);
            else x = 4.5 + ((seatIndex - 9) * 1.25);
          }
          result.push({ id: `3D4DX-${rowName}-${seatIndex}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row: rowName, num: seatIndex, isBest: isBestSpot });
        }
      });
      return result;
    }

    // ==========================================
    // 🌟 2. 4PXL THEATER FORMAT BLOCK MAP
    // ==========================================
    if (screenType === '4PXL') {
      const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P'];
      rows.forEach((row, rIdx) => {
        const z = rIdx * 2.0 - 6;
        const y = rIdx * 0.55;

        if (row === 'A') {
          [8, 7, 6, 3].forEach((num, idx) => {
            const x = num > 5 ? -10 + (idx * 1.25) : 8;
            result.push({ id: `4PXL-${row}-${num}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num, isBest: false });
          });
        } else if (row === 'B') {
          for (let n = 19; n >= 10; n--) { const x = -14 + ((19 - n) * 1.25); result.push({ id: `4PXL-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
          for (let n = 9; n >= 1; n--) { const x = 3 + ((9 - n) * 1.25); result.push({ id: `4PXL-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        } else if (['C', 'D', 'E', 'F', 'G', 'H', 'J'].includes(row)) {
          for (let n = 24; n >= 13; n--) { const x = -17 + ((24 - n) * 1.25); result.push({ id: `4PXL-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: row === 'G' && n <= 18 && n >= 13 }); }
          for (let n = 12; n >= 1; n--) { const x = 2 + ((12 - n) * 1.25); result.push({ id: `4PXL-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: row === 'G' && n >= 7 && n <= 12 }); }
        } else if (row === 'K') {
          for (let n = 25; n >= 14; n--) { const x = -17.5 + ((25 - n) * 1.25); result.push({ id: `4PXL-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: true }); }
          for (let n = 13; n >= 1; n--) { const x = 1.5 + ((13 - n) * 1.25); result.push({ id: `4PXL-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: true }); }
        } else if (['L', 'M', 'N'].includes(row)) {
          for (let n = 26; n >= 16; n--) { const x = -18.5 + ((26 - n) * 1.25); result.push({ id: `4PXL-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
          for (let n = 15; n >= 1; n--) { const x = 0.5 + ((15 - n) * 1.25); result.push({ id: `4PXL-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        } else if (row === 'P') {
          // Recliners
          for (let n = 1; n <= 24; n++) { const x = -16 + (n * 1.35); result.push({ id: `4PXL-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        }
      });
      return result;
    }

    // ==========================================
    // 🌟 3. DOLBY ATMOS THEATER FORMAT BLOCK MAP
    // ==========================================
    if (screenType === 'Dolby Cinema') {
      const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P'];
      rows.forEach((row, rIdx) => {
        const z = rIdx * 2.0 - 5;
        const y = rIdx * 0.5;

        if (row === 'A') {
          for (let n = 1; n <= 6; n++) { const x = -15 + (n * 1.2); result.push({ id: `ATMOS-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
          for (let n = 11; n <= 20; n++) { const x = 0.5 + ((n - 11) * 1.2); result.push({ id: `ATMOS-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        } else if (row === 'B') {
          for (let n = 1; n <= 8; n++) { const x = -16 + (n * 1.2); result.push({ id: `ATMOS-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
          for (let n = 9; n <= 20; n++) { const x = -1.5 + ((n - 9) * 1.2); result.push({ id: `ATMOS-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        } else if (['C', 'D', 'E', 'F', 'G', 'H', 'J'].includes(row)) {
          for (let n = 1; n <= 8; n++) { const x = -16 + (n * 1.2); result.push({ id: `ATMOS-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: ['F', 'G'].includes(row) }); }
          for (let n = 9; n <= 20; n++) { const x = -1.5 + ((n - 9) * 1.2); result.push({ id: `ATMOS-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: ['F', 'G'].includes(row) }); }
        } else if (['K', 'L', 'M', 'N', 'P'].includes(row)) {
          const totalSeats = row === 'K' ? 24 : 24;
          for (let n = 1; n <= totalSeats; n++) {
            let x = -17 + (n * 1.2);
            if (n >= 13) x += 1.0; // split aisle pathway gap
            result.push({ id: `ATMOS-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: row === 'L' && n >= 8 && n <= 16 });
          }
        }
      });
      return result;
    }

    // ==========================================
    // 🌟 4. GOLD SUITE FORMAT BLOCK MAP
    // ==========================================
    if (screenType === 'GOLD') {
      const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
      rows.forEach((row, rIdx) => {
        const z = rIdx * 2.6 - 2;
        const y = rIdx * 0.7;

        for (let n = 1; n <= 8; n++) {
          let x = 0;
          if (n <= 2) x = -8 + (n * 1.5);
          else if (n >= 3 && n <= 6) x = -3.5 + ((n - 3) * 1.5);
          else x = 4.5 + ((n - 7) * 1.5);

          result.push({ id: `GOLD-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: ['C', 'D'].includes(row) && n >= 3 && n <= 6 });
        }
      });
      return result;
    }

    // ==========================================
    // 🌟 5. IMAX EXTRA FORMAT BLOCK MAP
    // ==========================================
    if (screenType === 'IMAX') {
      const rows = ['B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N'];
      rows.forEach((row, rIdx) => {
        const z = rIdx * 2.1 - 5;
        const y = rIdx * 0.6;

        if (['B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'].includes(row)) {
          for (let n = 1; n <= 8; n++) { const x = -18 + (n * 1.25); result.push({ id: `IMAX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
          for (let n = 9; n <= 23; n++) { const x = -6 + ((n - 9) * 1.25); result.push({ id: `IMAX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: ['F', 'G'].includes(row) && n >= 13 && n <= 19 }); }
        } else if (['K', 'L'].includes(row)) {
          for (let n = 1; n <= 6; n++) { const x = -15 + (n * 1.25); result.push({ id: `IMAX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
          for (let n = 7; n <= 21; n++) { const x = -5 + ((n - 7) * 1.25); result.push({ id: `IMAX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: true }); }
        } else if (row === 'M') {
          for (let n = 1; n <= 6; n++) { const x = -15 + (n * 1.25); result.push({ id: `IMAX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
          for (let n = 7; n <= 21; n++) { const x = -5 + ((n - 7) * 1.25); result.push({ id: `IMAX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        } else if (row === 'N') {
          for (let n = 1; n <= 22; n++) { const x = -14 + (n * 1.25); result.push({ id: `IMAX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        }
      });
      return result;
    }

    // ==========================================
    // 🌟 6. LASER HIGH DEFINITION AUDITORIUM MAP
    // ==========================================
    if (screenType === 'LASER') {
      const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K'];
      rows.forEach((row, rIdx) => {
        const z = rIdx * 1.9 - 6;
        const y = rIdx * 0.5;

        if (['A', 'B', 'C', 'D', 'E', 'F', 'G'].includes(row)) {
          for (let n = 1; n <= 14; n++) { const x = -16.5 + (n * 1.2); result.push({ id: `LASER-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: ['D', 'E'].includes(row) && n >= 6 && n <= 10 }); }
          for (let n = 15; n <= 18; n++) { const x = 3.5 + ((n - 15) * 1.2); result.push({ id: `LASER-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        } else if (['H', 'J', 'K'].includes(row)) {
          for (let n = 1; n <= 3; n++) { const x = -21.5 + (n * 1.2); result.push({ id: `LASER-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
          for (let n = 4; n <= 17; n++) { const x = -16.0 + ((n - 4) * 1.2); result.push({ id: `LASER-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: row === 'H' }); }
          for (let n = 18; n <= 21; n++) { const x = 4.0 + ((n - 18) * 1.2); result.push({ id: `LASER-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        }
      });
      return result;
    }

    // ==========================================
    // 🌟 7. SCREENX WRAP-AROUND THEATER MAP
    // ==========================================
    if (screenType === 'ScreenX') {
      const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M'];
      rows.forEach((row, rIdx) => {
        const z = rIdx * 2.0 - 5;
        const y = rIdx * 0.55;

        if (row === 'A') {
          for (let n = 12; n >= 3; n--) { const x = -9.5 + ((12 - n) * 1.25); result.push({ id: `SCRX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        } else if (['B', 'C', 'D', 'E', 'F', 'G'].includes(row)) {
          for (let n = 14; n >= 1; n--) { const x = -11 + ((14 - n) * 1.25); result.push({ id: `SCRX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: ['E', 'F'].includes(row) && n >= 5 && n <= 10 }); }
        } else if (['H', 'J', 'K', 'L'].includes(row)) {
          for (let n = 17; n >= 5; n--) { const x = -14 + ((17 - n) * 1.25); result.push({ id: `SCRX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: row === 'H' }); }
          for (let n = 4; n >= 1; n--) { const x = 5.5 + ((4 - n) * 1.25); result.push({ id: `SCRX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        } else if (row === 'M') {
          // Recliners row
          for (let n = 1; n <= 16; n++) { const x = -12 + (n * 1.4); result.push({ id: `SCRX-${row}-${n}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row, num: n, isBest: false }); }
        }
      });
      return result;
    }

    // ==========================================
    // 🌟 DEFAULT STANDARD FALLBACK 2D SYSTEM
    // ==========================================
    const defaultRows = ['A', 'B', 'C', 'D', 'E', 'F'];
    for (let r = 0; r < 6; r++) {
      const y = r * 0.9; const z = r * 2.8 - 2;
      for (let c = 0; c < 6; c++) { const x = -12.5 + (c * 1.3); result.push({ id: `L-${r}-${c}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row: defaultRows[r], num: c + 1, isBest: false }); }
      for (let c = 0; c < 6; c++) { const x = -3.25 + (c * 1.3); const seatNum = 7 + c; result.push({ id: `C-${r}-${c}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row: defaultRows[r], num: seatNum, isBest: (defaultRows[r] === 'C' || defaultRows[r] === 'D') && seatNum >= 8 && seatNum <= 11 }); }
      for (let c = 0; c < 6; c++) { const x = 6.0 + (c * 1.3); result.push({ id: `R-${r}-${c}`, pos: [x, y, z], rotY: Math.atan2(x, z - (-22)), row: defaultRows[r], num: 13 + c, isBest: false }); }
    }
    return result;
  }, [screenType]);

  const activeWallColor = useMemo(() => {
    if (screenType === '3D' || screenType === '4DX') return '#7c3aed';
    if (screenType === 'Dolby Cinema') return '#cc0044';
    if (screenType === 'GOLD') return '#b45309';
    if (screenType === 'IMAX') return '#0369a1';
    return '#1e3a8a';
  }, [screenType]);

  return (
    <div className="w-full h-screen bg-black cursor-grab active:cursor-grabbing">
      <Canvas 
        shadows={{ type: THREE.PCFShadowMap }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ fov: 55, near: 0.1, far: 120 }}
      >
        <ambientLight intensity={viewMode === 'seated' ? 0.003 : 0.04} />
        <directionalLight position={[0, 10, -20]} intensity={viewMode === 'seated' ? 0.05 : 0.4} color={activeWallColor} />
        <pointLight position={[-20, 6, -5]} intensity={viewMode === 'seated' ? 0.15 : 1.4} distance={35} color={activeWallColor} />
        <pointLight position={[20, 6, -5]} intensity={viewMode === 'seated' ? 0.15 : 1.4} distance={35} color={activeWallColor} />

        <CameraController seatPosition={seatPosition} viewMode={viewMode} controlsRef={orbitControlsRef} />
        <VideoScreen screenType={screenType} runtimeVideoUrl={videoUrl} />

        {currentSeatLayoutStructure.map((seat) => {
          const isSelected = viewMode === 'seated' && Math.abs(seat.pos[0] - seatPosition[0]) < 0.01 && Math.abs(seat.pos[2] - seatPosition[2]) < 0.01;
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
              viewMode={viewMode} 
              onClick={() => onSeatSelect(seat.pos)}
            />
          );
        })}

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
          <planeGeometry args={[65, 65]} />
          <meshStandardMaterial color="#040406" roughness={0.95} />
        </mesh>
        
        <mesh position={[0, 10, -25]}>
          <planeGeometry args={[70, 40]} />
          <meshStandardMaterial color="#02030f" roughness={0.8} />
        </mesh>

        <OrbitControls 
          ref={orbitControlsRef}
          enableZoom={viewMode !== 'seated'}
          enablePan={false}
          maxPolarAngle={viewMode === 'seated' ? Math.PI / 1.7 : Math.PI / 1.3} 
          minPolarAngle={viewMode === 'seated' ? Math.PI / 2.3 : Math.PI / 6}
          rotateSpeed={0.55}
        />
      </Canvas>
    </div>
  );
}