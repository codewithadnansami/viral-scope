import React from 'react';
import { SimulationSummary } from '../types';
import {
  Sparkles, TrendingUp, Users, Play, Award, ArrowUpRight,
  Plus, Trash2, Film, Zap, Layers, Network, ShieldCheck
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Card3D } from '../components/Card3D';
import { Hero3DCanvas } from '../components/Hero3DCanvas';

interface DashboardPageProps {
  simulations: SimulationSummary[];
  onSelectSimulation: (id: string) => void;
  onNewSimulation: () => void;
  onDeleteSimulation?: (id: string) => void;
  onClearAll?: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  simulations,
  onSelectSimulation,
  onNewSimulation,
  onDeleteSimulation,
  onClearAll,
}) => {
  const totalSims = simulations.length;
  const avgViralScore =
    totalSims > 0
      ? Math.round(simulations.reduce((acc, s) => acc + s.viral_score, 0) / totalSims)
      : 0;

  const totalAudienceReached = simulations.reduce(
    (acc, s) => acc + (s.views || s.audience_size || 60),
    0
  );

  const bestSim =
    simulations.length > 0
      ? [...simulations].sort((a, b) => b.viral_score - a.viral_score)[0]
      : null;

  // Category performance
  const categoryStats: Record<string, { count: number; totalScore: number }> = {};
  simulations.forEach((s) => {
    const cat = s.category || 'General';
    if (!categoryStats[cat]) {
      categoryStats[cat] = { count: 0, totalScore: 0 };
    }
    categoryStats[cat].count += 1;
    categoryStats[cat].totalScore += s.viral_score;
  });

  const chartData = Object.keys(categoryStats).map((cat) => ({
    category: cat,
    avgScore: Math.round(categoryStats[cat].totalScore / categoryStats[cat].count),
    simCount: categoryStats[cat].count,
  }));

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* 3D Hero Section */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-white/10 p-6 md:p-8 lg:p-10 shadow-2xl">
        {/* Ambient atmospheric backlights */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#FF0033]/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#3EA6FF]/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-xs text-gray-300 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-[#FF0033] animate-pulse" />
              <span className="font-semibold uppercase tracking-wider text-[11px] text-gray-200">
                Audience Simulation Engine
              </span>
              <span className="text-gray-500">•</span>
              <span className="text-[#3EA6FF] font-mono text-[11px]">v2.4 Staged Release</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-[1.15]">
              Simulate Reel Virality <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-[#FF0033] via-[#FF5252] to-[#3EA6FF] bg-clip-text text-transparent">
                Before Hitting Publish
              </span>
            </h1>

            <p className="text-sm md:text-base text-gray-400 max-w-xl leading-relaxed">
              Run short-form reels through hundreds of realistic simulated audience personas. Detect second-by-second drop-offs, hook strength, loop rates, and algorithmic distribution velocity.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onNewSimulation}
                className="group relative inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#FF0033] to-[#E6002E] text-white font-bold text-xs uppercase tracking-wider transition-all duration-300 hover:shadow-[0_0_25px_rgba(255,0,51,0.45)] hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Plus className="w-4 h-4 transition-transform group-hover:rotate-90 duration-300" />
                <span>New Simulation</span>
              </button>

              {simulations.length > 0 && (
                <button
                  onClick={() => onSelectSimulation(simulations[0].id)}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-gray-200 font-semibold text-xs transition-all border border-white/10 cursor-pointer backdrop-blur-sm"
                >
                  <Network className="w-4 h-4 text-[#3EA6FF]" />
                  <span>Inspect Latest Run</span>
                </button>
              )}
            </div>

            {/* Feature Pills */}
            <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-3 text-left">
              <div>
                <div className="text-[11px] font-mono text-gray-400">AUDIO ANALYSIS</div>
                <div className="text-xs font-semibold text-white mt-0.5">Whisper Transcript</div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-gray-400">VISION PACE</div>
                <div className="text-xs font-semibold text-white mt-0.5">OpenCV Scene Cuts</div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-gray-400">RETENTION PROFILE</div>
                <div className="text-xs font-semibold text-white mt-0.5">Continuous Drop-off</div>
              </div>
            </div>
          </div>

          {/* Hero Right: Interactive 3D Canvas */}
          <div className="lg:col-span-5">
            <Hero3DCanvas onInteractiveClick={onNewSimulation} />
          </div>
        </div>
      </div>

      {/* 3D Interactive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 perspective-container">
        <Card3D glowColor="rgba(62, 166, 255, 0.2)">
          <div className="p-5">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider font-mono">Total Simulations</span>
              <div className="w-8 h-8 rounded-lg bg-[#3EA6FF]/10 flex items-center justify-center border border-[#3EA6FF]/20">
                <Film className="w-4 h-4 text-[#3EA6FF]" />
              </div>
            </div>
            <div className="text-3xl font-black text-white font-mono">{totalSims}</div>
            <div className="text-xs text-gray-400 mt-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3EA6FF]" />
              <span>Full behavioral test history</span>
            </div>
          </div>
        </Card3D>

        <Card3D glowColor="rgba(0, 230, 118, 0.2)">
          <div className="p-5">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider font-mono">Average Virality</span>
              <div className="w-8 h-8 rounded-lg bg-[#00E676]/10 flex items-center justify-center border border-[#00E676]/20">
                <TrendingUp className="w-4 h-4 text-[#00E676]" />
              </div>
            </div>
            <div className="text-3xl font-black text-white font-mono">{avgViralScore}<span className="text-lg text-gray-500">/100</span></div>
            <div className="text-xs text-[#00E676] mt-2 font-semibold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00E676]" />
              <span>{avgViralScore >= 80 ? 'High Viral Propensity' : avgViralScore >= 65 ? 'Consistent Growth' : 'Niche Reach'}</span>
            </div>
          </div>
        </Card3D>

        <Card3D glowColor="rgba(168, 85, 247, 0.2)">
          <div className="p-5">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider font-mono">Audience Exposures</span>
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                <Users className="w-4 h-4 text-purple-400" />
              </div>
            </div>
            <div className="text-3xl font-black text-white font-mono">{totalAudienceReached.toLocaleString()}</div>
            <div className="text-xs text-gray-400 mt-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
              <span>Virtual persona interactions</span>
            </div>
          </div>
        </Card3D>

        <Card3D glowColor="rgba(251, 192, 45, 0.2)">
          <div className="p-5">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider font-mono">Top Reel Score</span>
              <div className="w-8 h-8 rounded-lg bg-[#FBC02D]/10 flex items-center justify-center border border-[#FBC02D]/20">
                <Award className="w-4 h-4 text-[#FBC02D]" />
              </div>
            </div>
            <div className="text-3xl font-black text-white font-mono">
              {bestSim ? `${bestSim.viral_score}` : '--'}<span className="text-lg text-gray-500">{bestSim ? '/100' : ''}</span>
            </div>
            <div className="text-xs text-gray-400 truncate mt-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FBC02D]" />
              <span className="truncate">{bestSim ? bestSim.title : 'Ready for test run'}</span>
            </div>
          </div>
        </Card3D>
      </div>

      {/* Analytics & History Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Performance Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-white/10 lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold text-white tracking-wide">Performance by Niche</h3>
              <span className="text-[10px] font-mono text-[#3EA6FF] bg-[#3EA6FF]/10 px-2 py-0.5 rounded border border-[#3EA6FF]/20 font-bold">
                Averages
              </span>
            </div>
            <p className="text-xs text-gray-400 mb-6">Viral score distribution across content categories</p>
          </div>

          <div className="h-60 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#22232B" vertical={false} />
                  <XAxis dataKey="category" stroke="#666677" fontSize={10} angle={-20} textAnchor="end" />
                  <YAxis stroke="#666677" domain={[0, 100]} fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#121218', borderColor: '#333344', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}
                    formatter={(val: any) => [`${val}/100`, 'Avg Virality']}
                  />
                  <Bar dataKey="avgScore" fill="#3EA6FF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-xs text-gray-500">
                <Layers className="w-8 h-8 mb-2 opacity-40 text-gray-400" />
                <span>Upload reels to benchmark niches</span>
              </div>
            )}
          </div>
        </div>

        {/* Recent Simulations List */}
        <div className="glass-panel p-6 rounded-2xl border border-white/10 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">Simulation History</h3>
              <p className="text-xs text-gray-400">Stored runs with full 4-step cognitive telemetry</p>
            </div>
            {simulations.length > 0 && onClearAll && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm('Clear all simulation history from the database?')) {
                    onClearAll();
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-xs text-gray-400 hover:text-red-400 border border-white/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
          </div>

          {simulations.length === 0 ? (
            <div className="py-14 text-center rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <Film className="w-10 h-10 mx-auto mb-3 text-gray-600" />
              <p className="text-sm text-gray-300 font-semibold">No trial reels simulated yet</p>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                Upload your first video to see how hundreds of virtual audience personas react.
              </p>
              <button
                onClick={onNewSimulation}
                className="mt-4 px-4 py-2 rounded-xl bg-[#FF0033] hover:bg-[#E6002E] text-xs font-bold text-white shadow-lg shadow-[#FF0033]/20 cursor-pointer"
              >
                Start First Simulation
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {simulations.map((sim) => {
                const scoreBadge =
                  sim.viral_score >= 85
                    ? { text: 'text-[#00E676]', bg: 'bg-[#00E676]/10', border: 'border-[#00E676]/30', label: 'Very Strong' }
                    : sim.viral_score >= 70
                    ? { text: 'text-[#3EA6FF]', bg: 'bg-[#3EA6FF]/10', border: 'border-[#3EA6FF]/30', label: 'Strong' }
                    : { text: 'text-[#FF9800]', bg: 'bg-[#FF9800]/10', border: 'border-[#FF9800]/30', label: 'Moderate' };

                return (
                  <div
                    key={sim.id}
                    onClick={() => onSelectSimulation(sim.id)}
                    className="flex flex-wrap items-center justify-between p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] hover:border-white/[0.18] transition-all duration-200 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-16 h-12 rounded-lg bg-[#0F0F13] border border-white/10 overflow-hidden flex items-center justify-center shrink-0 relative">
                        {sim.video_id ? (
                          <img
                            src={`/storage/thumbnails/${sim.video_id}.jpg`}
                            alt=""
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <Film className="w-5 h-5 text-gray-500" />
                        )}
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white group-hover:text-[#3EA6FF] transition-colors truncate">
                          {sim.title || 'Untitled Reel'}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-gray-400 mt-0.5">
                          <span className="text-gray-300 font-medium">{sim.category}</span>
                          <span>•</span>
                          <span>{Math.round(sim.duration || 0)}s</span>
                          <span>•</span>
                          <span>Hook: {sim.hook_strength || 75}/100</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-2 sm:mt-0">
                      <div className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold ${scoreBadge.text} ${scoreBadge.bg} ${scoreBadge.border}`}>
                        Score {sim.viral_score}
                      </div>

                      {onDeleteSimulation && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`Delete simulation "${sim.title}"?`)) {
                              onDeleteSimulation(sim.id);
                            }
                          }}
                          className="p-1.5 rounded-lg hover:bg-white/10 text-gray-500 hover:text-red-400 transition-colors cursor-pointer"
                          title="Delete simulation"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <div className="w-7 h-7 rounded-lg bg-white/[0.04] group-hover:bg-white/[0.1] flex items-center justify-center transition-colors">
                        <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
