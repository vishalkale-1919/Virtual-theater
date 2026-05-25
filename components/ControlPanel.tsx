'use client';

import { useState } from 'react';
import { Sliders, X, Monitor, Layers, Maximize2, Tv, Sparkles, Film, Eye, Compass, Sun, Car, Shield, Zap, Sparkle, Target, Award, Heart } from 'lucide-react';

interface ControlPanelProps {
  currentScreen: string;
  setScreenType: (type: string) => void;
  seatLabel: string;
  isDefaultView: boolean;
  onSelectBestSeat: () => void;
}

const CINEMATIC_PROFILES = [
  { name: 'Standard / 2D', icon: Monitor, desc: 'Flat reference production view.' },
  { name: '3D', icon: Layers, desc: 'Stereoscopic projection profile alignment.' },
  { name: 'IMAX', icon: Maximize2, desc: 'Massive vertical field signature aspect scale geometry.' },
  { name: 'Dolby Cinema', icon: Tv, desc: 'Vibrant wide contrast ratio ambient wall glow.' },
  { name: '4DX', icon: Sparkles, desc: 'Environmental physical synchronization rig.' },
  { name: 'ScreenX', icon: Film, desc: '270-degree triple-wall multi-projection panorama wrap.' },
  { name: 'MX4D', icon: Zap, desc: 'Integrated interactive structure vibration rumble filters.' },
  { name: 'Laser Projection Screen', icon: Target, desc: 'Crisp dynamic high-contrast green laser illumination.' },
  { name: 'Recliner / Luxury Screen', icon: Heart, desc: 'Ultra-wide spacious leather relaxation seating layout.' },
  { name: 'VIP / Premium Lounge Screen', icon: Shield, desc: 'Exclusive minimal-capacity corporate row grid.' },
  { name: 'Open Air Theater', icon: Sun, desc: 'Outdoor amphitheater format with low directional fill.' },
  { name: 'Drive-In Theater', icon: Car, desc: 'Vehicular parking alignment simulation nodes.' },
  { name: 'RPX (Regal Premium Experience)', icon: CrownIcon, desc: 'Giant custom format tracking and sound profile modifications.' },
  { name: 'XD Screen (Extreme Digital Cinema)', icon: Compass, desc: 'Wall-to-wall giant digital silver matrix architecture.' },
  { name: 'BigD Screen', icon: Sparkle, desc: 'Extraordinarily large specialized luxury stadium scale.' },
  { name: 'D-BOX Motion Seats', icon: ActivityIcon, desc: 'In-seat responsive motion vectors linked to camera frames.' },
  { name: 'ICE Immersive Screen', icon: Eye, desc: 'Side visual panels illuminating ambient contextual rays.' },
  { name: 'Gold Class Cinema', icon: Award, desc: 'First-class spacious rows with distinctive gold accentuation.' },
  { name: 'Luxe Screen', icon: Award, desc: 'Premium materials upgrade processing parameters.' },
  { name: 'Kids Screen / Family Screen', icon: Heart, desc: 'Bright, high-visibility playful auditorium conditions.' }
];

function CrownIcon(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z"/></svg>;
}
function ActivityIcon(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>;
}

export default function ControlPanel({ currentScreen, setScreenType, seatLabel, isDefaultView, onSelectBestSeat }: ControlPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute top-6 right-6 z-50 p-4 bg-neutral-900/80 hover:bg-neutral-800 text-white rounded-full backdrop-blur-md border border-neutral-800 transition-all shadow-2xl flex items-center justify-center"
      >
        {isOpen ? <X size={20} /> : <Sliders size={20} />}
      </button>

      <div
        className={`absolute top-0 right-0 h-full w-96 z-40 bg-neutral-950/96 backdrop-blur-xl border-l border-neutral-900 text-white p-6 shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-5 mt-16 overflow-y-auto pr-1 h-full scrollbar-thin scrollbar-thumb-neutral-900 scrollbar-track-transparent">
          <div>
            <h2 className="text-lg font-bold tracking-wide text-blue-400 font-mono">Cinema Seat Engine</h2>
            <p className="text-xs text-neutral-400 mt-1">Explore scale profiles over all 20 major layout configs.</p>
          </div>

          <button
            onClick={() => {
              onSelectBestSeat();
              setIsOpen(false);
            }}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-neutral-950 rounded-xl font-bold font-mono text-xs tracking-wider transition-all shadow-lg shadow-amber-500/10 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Award size={15} />
            <span>BOOK BEST SEATING SPOT</span>
          </button>

          <div className="bg-neutral-900/60 border border-neutral-800 rounded-xl p-4 shadow-inner">
            <span className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider block mb-1">
              Active Seating Viewport
            </span>
            <div className="font-semibold text-sm text-cyan-400 font-mono flex items-center gap-1.5">
              {isDefaultView ? "🗺️ MAIN_OVERVIEW" : `💺 ${seatLabel}`}
            </div>
            <p className="text-[11px] text-neutral-400 mt-1.5 leading-relaxed">
              {isDefaultView 
                ? "Looking down from the back aisle entrance. Choose any seating node directly inside the frame grid to sit down." 
                : "Seated look mode active. Click and hold down left-mouse button to freely turn your head direction."}
            </p>
          </div>

          <hr className="border-neutral-900" />

          <div className="flex flex-col gap-2">
            <span className="text-[10px] uppercase font-bold text-neutral-500 tracking-widest block mb-2">
              Auditorium Formats ({CINEMATIC_PROFILES.length})
            </span>
            
            {CINEMATIC_PROFILES.map((option) => {
              const IconComponent = option.icon;
              const isSelected = currentScreen === option.name;
              
              return (
                <button
                  key={option.name}
                  onClick={() => setScreenType(option.name)}
                  className={`flex items-start gap-3.5 p-3 rounded-xl border text-left transition-all duration-150 ${
                    isSelected
                      ? 'bg-blue-600/10 border-blue-400 text-blue-300 shadow-md'
                      : 'bg-neutral-900/30 border-transparent hover:bg-neutral-900/70 text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <div className={`p-2 rounded-lg mt-0.5 ${isSelected ? 'bg-blue-500 text-black' : 'bg-neutral-800 text-neutral-400'}`}>
                    <IconComponent size={14} />
                  </div>
                  <div>
                    <div className="font-bold text-xs tracking-wide">{option.name}</div>
                    <p className="text-[10px] text-neutral-500 mt-0.5 leading-normal">{option.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="text-[10px] text-neutral-500 bg-neutral-900/20 border border-neutral-900/60 p-2.5 rounded-xl text-center font-mono mt-4">
          SYSTEM_ENGINE // 20_PROFILES_OPERATIONAL
        </div>
      </div>
    </>
  );
}