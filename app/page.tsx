'use client';

import { useState, useMemo } from 'react';
import { RotateCcw } from 'lucide-react';
import TheaterScene from '@/components/TheaterScene';
import ControlPanel from '@/components/ControlPanel';

export default function Home() {
  const [seatPosition, setSeatPosition] = useState<[number, number, number]>([0, 0, 0]);
  const [isDefaultView, setIsDefaultView] = useState<boolean>(true);
  const [screenType, setScreenType] = useState<string>('Standard / 2D');

  const activeSeatLabel = useMemo(() => {
    if (isDefaultView) return "Overview Mode";
    
    const rowLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const rows = 6;
    const blockColumns = 6;

    for (let r = 0; r < rows; r++) {
      const targetZ = r * 2.8 - 2;

      if (Math.abs(seatPosition[2] - targetZ) < 0.01) {
        // Left Block Column Check
        for (let c = 0; c < blockColumns; c++) {
          const leftX = -12.5 + (c * 1.3);
          if (Math.abs(seatPosition[0] - leftX) < 0.01) return `ROW ${rowLetters[r]} • SEAT ${c + 1} (LEFT)`;
        }
        // Center Block Column Check
        for (let c = 0; c < blockColumns; c++) {
          const centerX = -3.25 + (c * 1.3);
          const seatNum = 7 + c;
          const isSweetSpot = (rowLetters[r] === 'C' || rowLetters[r] === 'D') && (seatNum >= 8 && seatNum <= 11);
          return `ROW ${rowLetters[r]} • SEAT ${seatNum} ${isSweetSpot ? '(CENTER GOLDEN SEAT)' : '(CENTER)'}`;
        }
        // Right Block Column Check
        for (let c = 0; c < blockColumns; c++) {
          const rightX = 6.0 + (c * 1.3);
          if (Math.abs(seatPosition[0] - rightX) < 0.01) return `ROW ${rowLetters[r]} • SEAT ${13 + c} (RIGHT)`;
        }
      }
    }
    return "PREMIUM EXPANSION SUITE";
  }, [seatPosition, isDefaultView]);

  const handleSelectBestSeat = () => {
    const bestRowIndex = 3; // Row D
    const bestSeatIndexInCenter = 2; // Seat 9
    const targetX = -3.25 + (bestSeatIndexInCenter * 1.3);
    const targetY = bestRowIndex * 0.9;
    const targetZ = bestRowIndex * 2.8 - 2;

    setSeatPosition([targetX, targetY, targetZ]);
    setIsDefaultView(false);
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black select-none text-white">
      
      {!isDefaultView && (
        <button
          onClick={() => setIsDefaultView(true)}
          className="absolute top-6 left-6 z-50 px-5 py-3 bg-neutral-900/90 hover:bg-blue-500 hover:text-black text-neutral-200 text-xs font-mono tracking-widest rounded-xl backdrop-blur-md border border-neutral-800 hover:border-blue-400 transition-all duration-300 shadow-2xl flex items-center gap-2.5"
        >
          <RotateCcw size={13} />
          <span>[ LEAVE_SEAT ]</span>
        </button>
      )}

      <TheaterScene 
        seatPosition={seatPosition} 
        screenType={screenType} 
        isDefaultView={isDefaultView}
        onSeatSelect={(pos) => {
          setSeatPosition(pos);
          setIsDefaultView(false);
        }} 
      />

      <ControlPanel 
        currentScreen={screenType} 
        setScreenType={setScreenType}
        seatLabel={activeSeatLabel}
        isDefaultView={isDefaultView}
        onSelectBestSeat={handleSelectBestSeat}
      />
    </main>
  );
}