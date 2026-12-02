import React from 'react';
import { Agent, AgentConnection, SimulationRound } from '../types';
import { X, User, Share2, ThumbsUp, MessageSquare, Repeat, CheckCircle, UserPlus, Sparkles, Network } from 'lucide-react';

interface AgentInspectorProps {
  agent: Agent | null;
  connections: AgentConnection[];
  allAgents: Agent[];
  currentRound: SimulationRound | null;
  onClose: () => void;
  onSelectAgent: (agent: Agent) => void;
}

export const AgentInspector: React.FC<AgentInspectorProps> = ({
  agent,
  connections,
  allAgents,
  currentRound,
  onClose,
  onSelectAgent,
}) => {
  if (!agent) return null;

  // Find reaction in current round
  const reaction = currentRound?.agent_reactions.find((r) => r.agent_code === agent.agent_code);
  const state = reaction?.state || 'unreached';
  const watchTime = reaction?.watch_time_pct || 0;
  const reason = reaction?.decision_reason || 'Agent has not been exposed to this reel yet.';
  const comment = reaction?.comment_text;

  // Connected peers
  const connectedCodes = connections
    .filter((c) => c.source === agent.agent_code || c.target === agent.agent_code)
    .map((c) => (c.source === agent.agent_code ? c.target : c.source));

  const connectedAgents = allAgents.filter((a) => connectedCodes.includes(a.agent_code));

  const stateBadgeColor = {
    unreached: 'bg-[#333333] text-gray-300',
    scrolling: 'bg-[#3EA6FF]/20 text-[#3EA6FF] border border-[#3EA6FF]/40',
    watching: 'bg-[#3EA6FF]/20 text-[#3EA6FF] border border-[#3EA6FF]/40',
    completed: 'bg-[#2BA640]/20 text-[#2BA640] border border-[#2BA640]/40',
    liked: 'bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/40',
    commented: 'bg-[#FF9800]/20 text-[#FF9800] border border-[#FF9800]/40',
    shared: 'bg-[#FF0033]/20 text-[#FF0033] border border-[#FF0033]/40',
    skipped: 'bg-[#752525]/30 text-red-300 border border-red-500/30',
  }[state] || 'bg-[#333333] text-gray-300';

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-md bg-[#181818] border-l border-[#272727] z-50 shadow-2xl flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="p-5 border-b border-[#272727] flex items-center justify-between sticky top-0 bg-[#181818]/95 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#272727] border border-[#3A3A3A] flex items-center justify-center font-bold text-white text-base">
            {agent.avatar_emoji || agent.name.substring(0, 2)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">{agent.name}</h2>
              <span className="text-[10px] font-mono text-[#AAAAAA] px-1.5 py-0.5 rounded bg-[#222222]">
                {agent.agent_code}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${stateBadgeColor}`}>
                {state}
              </span>
              {agent.is_target_demographic && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#3EA6FF]/20 text-[#3EA6FF] border border-[#3EA6FF]/40">
                  🎯 Target Match
                </span>
              )}
            </div>
            <p className="text-xs text-[#AAAAAA]">
              {agent.age} yrs • {agent.occupation}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-[#272727] text-[#AAAAAA] hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body Content */}
      <div className="p-5 space-y-6">
        {/* Explainable Decision Reason Card */}
        <div className="bg-[#212121] p-4 rounded-xl border border-[#303030]">
          <div className="text-xs font-bold text-[#3EA6FF] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Independent Decision Reason
          </div>
          <p className="text-xs text-gray-200 leading-relaxed italic bg-[#181818] p-3 rounded-lg border border-[#2B2B2B]">
            "{reason}"
          </p>

          {/* Action Flags */}
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#2C2C2C] text-[11px]">
            <div className="flex items-center gap-1.5 text-gray-300">
              <span className={`w-2 h-2 rounded-full ${reaction?.scroll_stopped ? 'bg-[#2BA640]' : 'bg-red-500'}`} />
              <span>Scroll-Stopped: <strong>{reaction?.scroll_stopped ? 'Yes' : 'No'}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-300">
              <span className="w-2 h-2 rounded-full bg-[#3EA6FF]" />
              <span>
                Watch-Time:{' '}
                <strong>
                  {reaction?.watch_time_seconds !== undefined
                    ? `${reaction.watch_time_seconds}s (${watchTime}%)`
                    : `${watchTime}%`}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-300">
              <span className={`w-2 h-2 rounded-full ${reaction?.liked ? 'bg-[#00E676]' : 'bg-[#444444]'}`} />
              <span>Liked: <strong>{reaction?.liked ? 'Yes' : 'No'}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-300">
              <span className={`w-2 h-2 rounded-full ${reaction?.shared ? 'bg-[#FF0033]' : 'bg-[#444444]'}`} />
              <span>Shared: <strong>{reaction?.shared ? 'Yes' : 'No'}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-300">
              <span className={`w-2 h-2 rounded-full ${reaction?.replayed ? 'bg-purple-400' : 'bg-[#444444]'}`} />
              <span>Replayed: <strong>{reaction?.replayed ? 'Yes' : 'No'}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-300">
              <span className={`w-2 h-2 rounded-full ${reaction?.followed ? 'bg-[#FBC02D]' : 'bg-[#444444]'}`} />
              <span>Followed: <strong>{reaction?.followed ? 'Yes' : 'No'}</strong></span>
            </div>
          </div>

          {comment && (
            <div className="mt-3 bg-[#181818] p-3 rounded-lg border border-[#2B2B2B]">
              <div className="text-[10px] uppercase font-bold text-[#FF9800] mb-1 flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                Simulated Comment
              </div>
              <p className="text-xs text-gray-200">"{comment}"</p>
            </div>
          )}
        </div>

        {/* Profile & Psychographics */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#AAAAAA] uppercase tracking-wider">
            Agent Profile & Preferences
          </h3>
          <div className="bg-[#212121] p-4 rounded-xl border border-[#303030] space-y-2.5 text-xs">
            {agent.bio && (
              <div className="pb-2 mb-2 border-b border-[#2C2C2C] text-[#DDDDDD] italic text-[11px] leading-relaxed">
                "{agent.bio}"
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#AAAAAA]">Persona Archetype</span>
              <span className="text-white font-medium">{agent.occupation}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#AAAAAA]">Personality & Tone</span>
              <span className="text-white font-medium">{agent.personality}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#AAAAAA]">Attention Span</span>
              <span className="text-white font-medium">{agent.attention_span}</span>
            </div>
            {agent.hook_sensitivity !== undefined && (
              <div className="flex justify-between">
                <span className="text-[#AAAAAA]">Hook Sensitivity</span>
                <span className="text-[#3EA6FF] font-mono font-bold">
                  {Math.round(agent.hook_sensitivity * 100)}%
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#AAAAAA]">Preferred Content</span>
              <span className="text-white font-medium text-right max-w-[200px] truncate">{agent.content_preference}</span>
            </div>
          </div>
        </div>

        {/* Behavioral Weights */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#AAAAAA] uppercase tracking-wider">
            Behavioral Tendencies
          </h3>
          <div className="bg-[#212121] p-4 rounded-xl border border-[#303030] space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-300">Engagement Tendency</span>
                <span className="text-white font-mono">{Math.round(agent.engagement_tendency * 100)}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#333333] rounded-full overflow-hidden">
                <div className="h-full bg-[#00E676] rounded-full" style={{ width: `${agent.engagement_tendency * 100}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-300">Sharing Tendency</span>
                <span className="text-white font-mono">{Math.round(agent.sharing_tendency * 100)}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#333333] rounded-full overflow-hidden">
                <div className="h-full bg-[#FF0033] rounded-full" style={{ width: `${agent.sharing_tendency * 100}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-300">Commenting Tendency</span>
                <span className="text-white font-mono">{Math.round(agent.commenting_tendency * 100)}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#333333] rounded-full overflow-hidden">
                <div className="h-full bg-[#FF9800] rounded-full" style={{ width: `${agent.commenting_tendency * 100}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-300">Network Influence Index</span>
                <span className="text-white font-mono">{agent.network_influence} / 1.0</span>
              </div>
              <div className="w-full h-1.5 bg-[#333333] rounded-full overflow-hidden">
                <div className="h-full bg-[#3EA6FF] rounded-full" style={{ width: `${agent.network_influence * 100}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Interests */}
        <div>
          <h3 className="text-xs font-bold text-[#AAAAAA] uppercase tracking-wider mb-2">
            Interests
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {agent.interests.map((int, i) => (
              <span key={i} className="px-2.5 py-1 rounded-md bg-[#212121] text-xs text-gray-200 border border-[#303030]">
                {int}
              </span>
            ))}
          </div>
        </div>

        {/* Connected Peer Agents */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-[#AAAAAA] uppercase tracking-wider">
              Connected Virtual Agents ({connectedAgents.length})
            </h3>
            <span className="text-[10px] text-[#3EA6FF]">Network Synapses</span>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {connectedAgents.map((peer) => (
              <button
                key={peer.agent_code}
                onClick={() => onSelectAgent(peer)}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-[#212121] hover:bg-[#282828] border border-[#2D2D2D] transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-2 h-2 rounded-full bg-[#3EA6FF]" />
                  <span className="text-xs font-semibold text-white">{peer.name}</span>
                  <span className="text-[11px] text-[#AAAAAA] truncate">({peer.occupation})</span>
                </div>
                <span className="text-[10px] text-[#888888] font-mono shrink-0">
                  Inf {peer.network_influence}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
