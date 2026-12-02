import React, { useState } from 'react';
import { PlatformAlgorithms, EngagementMetrics } from '../types';
import { Play, Share2, Eye, TrendingUp, Sparkles, CheckCircle2, AlertTriangle, ArrowRight, Zap, Repeat } from 'lucide-react';

interface PlatformAlgorithmCardProps {
  metrics?: EngagementMetrics;
}

export const PlatformAlgorithmCard: React.FC<PlatformAlgorithmCardProps> = ({ metrics }) => {
  const [activePlatform, setActivePlatform] = useState<'both' | 'youtube' | 'instagram'>('both');

  const algos = metrics?.platform_algorithms;
  if (!algos) return null;

  const yt = algos.youtube_shorts;
  const ig = algos.instagram_reels;

  return (
    <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-6">
      {/* Header and Platform Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] uppercase font-bold tracking-widest text-[#FF0033] bg-[#FF0033]/10 px-2 py-0.5 rounded border border-[#FF0033]/20 font-mono">
              ALGORITHMIC INTELLIGENCE
            </span>
            <span className="text-xs text-gray-400 font-mono">Real-world Heuristics</span>
          </div>
          <h3 className="text-lg font-black text-white tracking-wide">
            YouTube Shorts & Instagram Reels Recommendation Engines
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Simulated ranking signals evaluated against YouTube's Viewed vs Swiped and Instagram's DM Share velocity.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10 text-xs">
          <button
            onClick={() => setActivePlatform('both')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
              activePlatform === 'both'
                ? 'bg-white/15 text-white font-bold shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            All Platforms
          </button>
          <button
            onClick={() => setActivePlatform('youtube')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
              activePlatform === 'youtube'
                ? 'bg-[#FF0033] text-white font-bold shadow-[0_0_15px_rgba(255,0,51,0.4)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>YouTube Shorts</span>
          </button>
          <button
            onClick={() => setActivePlatform('instagram')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
              activePlatform === 'instagram'
                ? 'bg-gradient-to-r from-[#E1306C] to-[#833AB4] text-white font-bold shadow-[0_0_15px_rgba(225,48,108,0.4)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Instagram Reels</span>
          </button>
        </div>
      </div>

      {/* Dual Platform Side-by-Side Grid */}
      <div className={`grid gap-6 ${activePlatform === 'both' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
        {/* YOUTUBE SHORTS ALGORITHM */}
        {(activePlatform === 'both' || activePlatform === 'youtube') && (
          <div className="relative rounded-2xl p-5 bg-[#FF0033]/[0.03] border border-[#FF0033]/20 space-y-4 overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FF0033] flex items-center justify-center shadow-lg shadow-[#FF0033]/30">
                  <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    YouTube Shorts Recommendation Algorithm
                  </h4>
                  <span className="text-[10px] text-gray-400 font-mono">Shorts Shelf Gate Model</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black font-mono text-[#FF0033]">{yt.score}<span className="text-xs text-gray-500">/100</span></div>
                <div className="text-[10px] text-gray-400 font-mono uppercase">Shorts Rank Index</div>
              </div>
            </div>

            {/* Verdict Badge */}
            <div className="px-3.5 py-2 rounded-xl bg-[#FF0033]/15 border border-[#FF0033]/30 flex items-center justify-between">
              <span className="text-xs font-bold text-white tracking-wide">{yt.status}</span>
              <span className="text-[10px] font-mono font-semibold text-[#FF0033]">
                {yt.score >= 70 ? 'PASSES FEED GATE' : 'SUPPRESSION RISK'}
              </span>
            </div>

            {/* Core Ranking Signals */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-black/40 p-3 rounded-xl border border-white/[0.06]">
                <div className="text-[10px] text-gray-400 font-mono uppercase flex items-center justify-between">
                  <span>Viewed vs Swiped</span>
                  <span className={yt.viewed_vs_swiped_pct >= 70 ? 'text-[#00E676]' : 'text-amber-400'}>
                    Target: &gt;70%
                  </span>
                </div>
                <div className="text-lg font-bold font-mono text-white mt-1">
                  {yt.viewed_vs_swiped_pct}%
                </div>
                <div className="text-[10px] text-gray-400 mt-0.5">Primary Shorts gatekeeper</div>
              </div>

              <div className="bg-black/40 p-3 rounded-xl border border-white/[0.06]">
                <div className="text-[10px] text-gray-400 font-mono uppercase flex items-center justify-between">
                  <span>Avg % Viewed (APV)</span>
                  <span className={yt.apv_pct >= 90 ? 'text-[#00E676]' : 'text-gray-400'}>
                    With Loops
                  </span>
                </div>
                <div className="text-lg font-bold font-mono text-white mt-1">
                  {yt.apv_pct}%
                </div>
                <div className="text-[10px] text-gray-400 mt-0.5">Duration + Loop retention</div>
              </div>
            </div>

            {/* Algorithmic Diagnosis */}
            <div className="p-3.5 rounded-xl bg-black/30 border border-white/[0.06] text-xs text-gray-300 leading-relaxed">
              <span className="font-bold text-white block mb-0.5">Algorithm Verdict:</span>
              {yt.diagnosis}
            </div>
          </div>
        )}

        {/* INSTAGRAM REELS ALGORITHM */}
        {(activePlatform === 'both' || activePlatform === 'instagram') && (
          <div className="relative rounded-2xl p-5 bg-[#E1306C]/[0.03] border border-[#E1306C]/20 space-y-4 overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#FD1D1D] to-[#833AB4] flex items-center justify-center shadow-lg shadow-[#E1306C]/30">
                  <Share2 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    Instagram Reels Recommendation Algorithm
                  </h4>
                  <span className="text-[10px] text-gray-400 font-mono">DM Send & Explore Heuristic</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black font-mono text-[#E1306C]">{ig.score}<span className="text-xs text-gray-500">/100</span></div>
                <div className="text-[10px] text-gray-400 font-mono uppercase">Reels Rank Index</div>
              </div>
            </div>

            {/* Verdict Badge */}
            <div className="px-3.5 py-2 rounded-xl bg-[#E1306C]/15 border border-[#E1306C]/30 flex items-center justify-between">
              <span className="text-xs font-bold text-white tracking-wide">{ig.status}</span>
              <span className="text-[10px] font-mono font-semibold text-[#E1306C]">
                {ig.score >= 70 ? 'EXPLORE CANDIDATE' : 'LIMITED TO FOLLOWERS'}
              </span>
            </div>

            {/* Core Ranking Signals */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-black/40 p-3 rounded-xl border border-white/[0.06]">
                <div className="text-[10px] text-gray-400 font-mono uppercase flex items-center justify-between">
                  <span>DM Sends per Reach</span>
                  <span className={ig.shares_per_reach_pct >= 10 ? 'text-[#00E676]' : 'text-amber-400'}>
                    Target: &gt;10%
                  </span>
                </div>
                <div className="text-lg font-bold font-mono text-white mt-1">
                  {ig.shares_per_reach_pct}%
                </div>
                <div className="text-[10px] text-gray-400 mt-0.5">Instagram #1 ranking factor</div>
              </div>

              <div className="bg-black/40 p-3 rounded-xl border border-white/[0.06]">
                <div className="text-[10px] text-gray-400 font-mono uppercase flex items-center justify-between">
                  <span>Watch-Through Rate</span>
                  <span className={ig.watch_through_rate >= 50 ? 'text-[#00E676]' : 'text-gray-400'}>
                    100% Complete
                  </span>
                </div>
                <div className="text-lg font-bold font-mono text-white mt-1">
                  {ig.watch_through_rate}%
                </div>
                <div className="text-[10px] text-gray-400 mt-0.5">Full video completion</div>
              </div>
            </div>

            {/* Algorithmic Diagnosis */}
            <div className="p-3.5 rounded-xl bg-black/30 border border-white/[0.06] text-xs text-gray-300 leading-relaxed">
              <span className="font-bold text-white block mb-0.5">Algorithm Verdict:</span>
              {ig.diagnosis}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
