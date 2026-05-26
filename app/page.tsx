'use client';

import { useState, useMemo } from 'react';
import { RotateCcw, Eye } from 'lucide-react';
import TheaterScene from '@/components/TheaterScene';
import ControlPanel from '@/components/ControlPanel';

export default function Home() {
  const [seatPosition, setSeatPosition] = useState<[number, number, number]>([0, 0, 0]);
  const [viewMode, setViewMode] = useState<'overview' | 'seated' | 'topCenter'>('overview');
  const [screenType, setScreenType] = useState<string>('Standard / 2D');
  const [videoUrl, setVideoUrl] = useState<string>(''); 

  const activeSeatLabel = useMemo(() => {
    if (viewMode === 'overview') return "Overview Mode (Back Entrance)";
    if (viewMode === 'topCenter') return "Top-Center Hall Perspective";

    // Dynamic identifier mapping string parser
    return `SEATED IN FORMAT [${screenType}]`;
  }, [seatPosition, viewMode, screenType]);

  const handleSelectBestSeat = () => {
    // Structural vectors configuration selector routing map
    if (screenType === '3D' || screenType === '4DX') {
      setSeatPosition([-2.2, 2.75, 3.8]);
    } else if (screenType === '4PXL') {
      setSeatPosition([1.5, 4.95, 12.0]);
    } else if (screenType === 'Dolby Cinema') {
      setSeatPosition([-0.3, 5.5, 17.0]);
    } else if (screenType === 'GOLD') {
      setSeatPosition([-0.5, 2.1, 5.8]);
    } else if (screenType === 'IMAX') {
      setSeatPosition([1.25, 5.4, 13.9]);
    } else if (screenType === 'LASER') {
      setSeatPosition([-0.4, 3.5, 7.2]);
    } else if (screenType === 'ScreenX') {
      setSeatPosition([-0.25, 3.85, 9.0]);
    } else {
      setSeatPosition([-0.65, 2.7, 6.4]);
    }
    setViewMode('seated');
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black select-none text-white">
      
      <div className="absolute top-6 left-6 z-50 flex flex-col sm:flex-row gap-3">
        {viewMode !== 'overview' && (
          <button
            onClick={() => setViewMode('overview')}
            className="px-5 py-3 bg-neutral-900/90 hover:bg-blue-500 hover:text-black text-neutral-200 text-xs font-mono tracking-widest rounded-xl backdrop-blur-md border border-neutral-800 hover:border-blue-400 transition-all duration-300 shadow-2xl flex items-center gap-2.5"
          >
            <RotateCcw size={13} />
            <span> MAIN_VIEW </span>
          </button>
        )}

        {viewMode !== 'topCenter' && (
          <button
            onClick={() => setViewMode('topCenter')}
            className="px-5 py-3 bg-neutral-900/90 hover:bg-purple-500 hover:text-white text-neutral-200 text-xs font-mono tracking-widest rounded-xl backdrop-blur-md border border-neutral-800 hover:border-purple-400 transition-all duration-300 shadow-2xl flex items-center gap-2.5"
          >
            <Eye size={13} />
            <span> TOP_VIEW </span>
          </button>
        )}
      </div>

      <TheaterScene 
        seatPosition={seatPosition} 
        screenType={screenType} 
        viewMode={viewMode}
        videoUrl={videoUrl}
        onSeatSelect={(pos) => {
          setSeatPosition(pos);
          setViewMode('seated');
        }} 
      />

      <ControlPanel 
        currentScreen={screenType} 
        setScreenType={setScreenType}
        seatLabel={activeSeatLabel}
        viewMode={viewMode}
        onSelectBestSeat={handleSelectBestSeat}
        videoUrl={videoUrl}
        setVideoUrl={setVideoUrl}
      />
    </main>
  );
}