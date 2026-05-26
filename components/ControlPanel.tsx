'use client';

import { useState } from 'react';
import { Sliders, X, Monitor, Layers, Maximize2, Tv, Sparkles, Film, Award, Link2, Zap, Award as GoldIcon } from 'lucide-react';

interface ControlPanelProps {
  currentScreen: string;
  setScreenType: (type: string) => void;
  seatLabel: string;
  viewMode: 'overview' | 'seated' | 'topCenter';
  onSelectBestSeat: () => void;
  videoUrl: string;
  setVideoUrl: (url: string) => void;
}

const CINEMATIC_PROFILES = [
  { name: 'Standard / 2D', icon: Monitor, desc: 'Flat reference production view layout configuration.' },
  { name: '3D', icon: Layers, desc: 'Stereoscopic format with split wing block corridors.' },
  { name: '4DX', icon: Sparkles, desc: 'Environmental synchronization motion base layout.' },
  { name: '4PXL', icon: Zap, desc: 'Extra legroom sections with back recliner rows.' },
  { name: 'Dolby Cinema', icon: Tv, desc: 'Dolby Atmos premium split dual wide core layout.' },
  { name: 'GOLD', icon: GoldIcon, desc: 'Luxury twin-sleeper spacious modular arrangement.' },
  { name: 'IMAX', icon: Maximize2, desc: 'Vertical screen scale layout with picture perfect center.' },
  { name: 'LASER', icon: Monitor, desc: 'Expanded width blueprint setup with side exit corridors.' },
  { name: 'ScreenX', icon: Film, desc: 'Wrap-around multi-wall wide layout configuration.' }
];

export default function ControlPanel({ 
  currentScreen, 
  setScreenType, 
  seatLabel, 
  viewMode, 
  onSelectBestSeat,
  videoUrl,
  setVideoUrl
}: ControlPanelProps) {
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
            <p className="text-xs text-neutral-400 mt-1">Adaptive matrix configuration nodes active.</p>
          </div>

          <div className="bg-neutral-900/40 border border-neutral-800 rounded-xl p-3.5 flex flex-col gap-2">
            <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider flex items-center gap-1.5 font-mono">
              <Link2 size={11} className="text-blue-400" />
              Custom Video Stream URL
            </span>
            <input
              type="text"
              placeholder="Paste direct .mp4 link here..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 focus:border-blue-500 rounded-lg p-2.5 text-xs font-mono text-neutral-200 placeholder-neutral-600 outline-none transition-all"
            />
          </div>

          <button
            onClick={() => {
              onSelectBestSeat();
              setIsOpen(false);
            }}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-neutral-950 rounded-xl font-bold font-mono text-xs tracking-wider transition-all shadow-lg hover:scale-[1.02] active:scale-[0.98]"
          >
            <Award size={15} />
            <span>BOOK BEST SEATING SPOT</span>
          </button>

          <div className="bg-neutral-900/60 border border-neutral-800 rounded-xl p-4 shadow-inner">
            <span className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider block mb-1">
              Active Seating Viewport
            </span>
            <div className="font-semibold text-sm text-cyan-400 font-mono flex items-center gap-1.5">
              {viewMode === 'overview' && "🗺️ MAIN_OVERVIEW"}
              {viewMode === 'topCenter' && "🛸 BALCONY_BIRDSEYE"}
              {viewMode === 'seated' && "💺 PROFILE_SEATED_VIEW"}
            </div>
            <p className="text-[11px] text-neutral-400 mt-1.5 leading-relaxed font-mono text-[10px]">
              {seatLabel}
            </p>
          </div>

          <hr className="border-neutral-900" />

          <div className="flex flex-col gap-2">
            <span className="text-[10px] uppercase font-bold text-neutral-500 tracking-widest block mb-2">
              Auditorium Formats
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
                      ? 'bg-purple-600/10 border-purple-400 text-purple-300 shadow-md'
                      : 'bg-neutral-900/30 border-transparent hover:bg-neutral-900/70 text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <div className={`p-2 rounded-lg mt-0.5 ${isSelected ? 'bg-purple-500 text-black' : 'bg-neutral-800 text-neutral-400'}`}>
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
          SYSTEM_ENGINE // SCREEN_LAYOUTS_COMPLETE_OK
        </div>
      </div>
    </>
  );
}