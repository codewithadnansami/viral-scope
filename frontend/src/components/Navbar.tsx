import React from 'react';
import { Play, Mic, Radio, Plus, Layers, Cpu } from 'lucide-react';
import { HealthStatus } from '../types';

interface NavbarProps {
  health: HealthStatus | null;
  onOpenNewSimulation: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ health, onOpenNewSimulation }) => {
  return (
    <header className="h-16 bg-[#090A0F]/80 backdrop-blur-xl border-b border-white/[0.08] px-4 md:px-6 flex items-center justify-between sticky top-0 z-40 select-none">
      {/* Brand with 3D Depth Icon */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF0033] to-[#B30024] flex items-center justify-center shadow-[0_0_20px_rgba(255,0,51,0.35)] border border-white/20 transform transition-transform duration-300 hover:scale-105">
          <Play className="w-5 h-5 fill-white text-white ml-0.5" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-base font-black tracking-tight text-white font-mono">
            VIRAL<span className="text-[#FF0033]">SCOPE</span>
          </span>
          <span className="text-[10px] uppercase font-bold tracking-widest text-gray-300 bg-white/[0.05] px-2 py-0.5 rounded border border-white/10 hidden sm:inline">
            STUDIO LAB
          </span>
        </div>
      </div>

      {/* Engine Status Badges (Human Crafted Platform Indicators) */}
      <div className="hidden lg:flex items-center gap-4 bg-white/[0.03] px-4 py-1.5 rounded-full border border-white/[0.08] text-xs backdrop-blur-md">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#00E676] animate-pulse" />
          <span className="text-gray-400 font-medium">Audience Network:</span>
          <span className="text-white font-semibold">Active</span>
        </div>
        <div className="w-px h-3.5 bg-white/10" />
        <div className="flex items-center gap-1.5">
          <Mic className="w-3.5 h-3.5 text-purple-400" />
          <span className="text-gray-400 font-medium">Audio Pipeline:</span>
          <span className="text-white font-semibold">Whisper</span>
        </div>
        <div className="w-px h-3.5 bg-white/10" />
        <div className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-[#3EA6FF]" />
          <span className="text-gray-400 font-medium">Platform Reach:</span>
          <span className="text-[#3EA6FF] font-mono text-[11px] font-semibold">Active</span>
        </div>
      </div>

      {/* Right Action */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenNewSimulation}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF0033] to-[#E6002E] hover:shadow-[0_0_20px_rgba(255,0,51,0.4)] text-white text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>New Simulation</span>
        </button>
      </div>
    </header>
  );
};
