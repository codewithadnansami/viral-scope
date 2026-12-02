import React from 'react';
import { SimulationDetail, SimulationRound } from '../types';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid
} from 'recharts';
import { Eye, ThumbsUp, MessageSquare, Share2, Repeat, UserPlus, TrendingUp, AlertCircle, Award } from 'lucide-react';
import { PlatformAlgorithmCard } from './PlatformAlgorithmCard';

interface StudioAnalyticsProps {
  simulationDetail: SimulationDetail;
  currentRound: SimulationRound;
}

export const StudioAnalytics: React.FC<StudioAnalyticsProps> = ({
  simulationDetail,
  currentRound,
}) => {
  const { simulation, video, metrics, segments } = simulationDetail;
  const retentionCurve = metrics?.retention_curve || [];
  const isSecondBased = retentionCurve.length > 0 && retentionCurve[0].second !== undefined;
  const xKey = isSecondBased ? 'second' : 'timestamp_pct';
  const projections = metrics?.projections;

  return (
    <div className="space-y-6">
      {/* Privacy Notice */}
      <div className="glass-panel border border-white/10 px-4 py-3 rounded-2xl flex items-center justify-between gap-3 text-xs text-gray-400">
        <div className="flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-[#3EA6FF] shrink-0" />
          <span>
            <strong className="text-white">Authoritative Studio Lab:</strong> All metrics, scroll-stops, watch times, and reactions derive from a single deterministic seed across synthetic audience cohorts.
          </span>
        </div>
        {simulation.tier_badge && (
          <span
            className="px-3 py-1 rounded-lg text-[10px] font-bold uppercase shrink-0 font-mono border"
            style={{
              backgroundColor: `${simulation.tier_color || '#FF4D4D'}15`,
              color: simulation.tier_color || '#FF4D4D',
              borderColor: `${simulation.tier_color || '#FF4D4D'}35`
            }}
          >
            {simulation.tier_badge}
          </span>
        )}
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="glass-panel p-4 rounded-xl border border-white/10 hover:border-white/20 transition-colors">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider font-mono">Simulated Views</span>
            <Eye className="w-4 h-4 text-[#3EA6FF]" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{metrics?.views ?? currentRound?.views ?? 0}</div>
          <div className="text-[11px] text-gray-400 mt-1">
            Cohort: <span className="text-[#3EA6FF] font-semibold">{metrics?.total_impressions ?? 0} Agents</span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-white/10 hover:border-white/20 transition-colors">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider font-mono">Scroll-Stop</span>
            <TrendingUp className="w-4 h-4 text-[#00E676]" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{metrics?.scroll_stop_rate ?? 0}%</div>
          <div className="text-[11px] text-[#00E676] mt-1 font-semibold">
            {(metrics?.scroll_stop_rate ?? 0) >= 80 ? 'High Hook Power' : 'Moderate Hook'}
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-white/10 hover:border-white/20 transition-colors">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider font-mono">Completion</span>
            <Award className="w-4 h-4 text-[#2BA640]" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{metrics?.completion_rate ?? 0}%</div>
          <div className="text-[11px] text-gray-400 mt-1">
            Watch: <span className="text-white font-mono">{metrics?.avg_watch_time ? `${metrics.avg_watch_time}s` : `${Math.round((metrics?.completion_rate ?? 0) * (video.duration || 30) / 100)}s`}</span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-white/10 hover:border-white/20 transition-colors">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider font-mono">Replay Rate</span>
            <Repeat className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{metrics?.replay_rate ?? 0}%</div>
          <div className="text-[11px] text-gray-400 mt-1">
            Engagement: <span className="text-purple-400 font-semibold">{metrics?.engagement_rate ?? 0}%</span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-white/10 hover:border-white/20 transition-colors">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider font-mono">Share Rate</span>
            <Share2 className="w-4 h-4 text-[#FF0033]" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{metrics?.share_rate ?? 0}%</div>
          <div className="text-[11px] text-[#FF0033] mt-1 font-semibold">
            Propagation
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-white/10 hover:border-white/20 transition-colors">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider font-mono">Like Rate</span>
            <ThumbsUp className="w-4 h-4 text-[#00E676]" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{metrics?.like_rate ?? 0}%</div>
          <div className="text-[11px] text-gray-400 mt-1">
            Affinity
          </div>
        </div>
      </div>

      {/* YouTube Shorts & Instagram Reels Recommendation Engines */}
      <PlatformAlgorithmCard metrics={metrics} />

      {/* Retention Curve Chart */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              {isSecondBased ? `Audience Retention Curve (0s - ${Math.round(video.duration)}s)` : 'Audience Retention Curve (0% - 100%)'}
            </h3>
            <p className="text-xs text-gray-400">Estimated viewer drop-off and sustained attention across video timeline</p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3EA6FF]" />
              <span className="text-gray-400">Retention %</span>
            </div>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={retentionCurve} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="retentionGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3EA6FF" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3EA6FF" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#22232B" vertical={false} />
              <XAxis
                dataKey={xKey}
                stroke="#666677"
                tickFormatter={(v) => (isSecondBased ? `${v}s` : `${v}%`)}
                fontSize={11}
              />
              <YAxis stroke="#666677" domain={[0, 100]} fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#121218', borderColor: '#333344', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}
                itemStyle={{ color: '#3EA6FF' }}
                formatter={(val: any) => [`${val}%`, 'Retention']}
                labelFormatter={(lbl) => (isSecondBased ? `Timestamp: ${lbl}s` : `Video Progress: ${lbl}%`)}
              />
              <Area type="monotone" dataKey="retention_pct" stroke="#3EA6FF" strokeWidth={2.5} fillOpacity={1} fill="url(#retentionGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Audience Cohorts Breakdown */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10">
        <h3 className="text-sm font-bold text-white mb-1 tracking-wide">Audience Cohort Compatibility</h3>
        <p className="text-xs text-gray-400 mb-4">Comparing engagement rate and retention across virtual human cohorts</p>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={segments} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#22232B" vertical={false} />
              <XAxis dataKey="segment_name" stroke="#666677" fontSize={10} angle={-15} textAnchor="end" />
              <YAxis stroke="#666677" domain={[0, 100]} fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#121218', borderColor: '#333344', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}
                formatter={(val: any, name: any) => [`${val}%`, name === 'engagement_rate' ? 'Engagement Rate' : 'Avg Retention']}
              />
              <Bar dataKey="engagement_rate" fill="#00E676" radius={[4, 4, 0, 0]} name="Engagement Rate" />
              <Bar dataKey="avg_retention" fill="#3EA6FF" radius={[4, 4, 0, 0]} name="Avg Retention" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
