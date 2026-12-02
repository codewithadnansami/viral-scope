import React, { useState } from 'react';
import { VideoAnalysis, Transcript, ExtractedFrame } from '../types';
import { Film, Mic, Eye, Zap, ChevronDown, ChevronUp, Clock, AlertTriangle, Layers, Grid } from 'lucide-react';

interface VideoIntelligencePanelProps {
  analysis: VideoAnalysis;
  transcript: Transcript | null;
  frames: ExtractedFrame[];
}

export const VideoIntelligencePanel: React.FC<VideoIntelligencePanelProps> = ({
  analysis,
  transcript,
  frames,
}) => {
  const [expanded, setExpanded] = useState<boolean>(true);
  const [activeSubTab, setActiveSubTab] = useState<'contact' | 'frames' | 'transcript'>('contact');

  return (
    <div className="bg-[#181818] rounded-2xl border border-[#272727] overflow-hidden shadow-lg">
      {/* Header Bar */}
      <div
        onClick={() => setExpanded(!expanded)}
        className="p-5 flex items-center justify-between cursor-pointer hover:bg-[#202020] transition-colors border-b border-[#272727]"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#212121] border border-[#333333] flex items-center justify-center">
            <Zap className="w-5 h-5 text-[#3EA6FF]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-wide">
                Video Intelligence Engine Analysis
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#3EA6FF]/20 text-[#3EA6FF] font-semibold uppercase">
                FFmpeg • Whisper • OpenCV
              </span>
            </div>
            <p className="text-xs text-[#AAAAAA] mt-0.5">
              Hook Dynamics: <span className="text-white font-mono font-bold">{analysis.hook_strength}/100</span> • Pacing:{' '}
              <span className="text-white font-mono font-bold">{analysis.visual_pace}/10</span> • Cuts:{' '}
              <span className="text-white font-mono font-bold">{analysis.cuts_count}</span>
            </p>
          </div>
        </div>

        <button className="text-[#AAAAAA] hover:text-white transition-colors">
          {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {expanded && (
        <div className="p-5 space-y-6">
          {/* Intelligence Score Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            <div className="bg-[#212121] p-3 rounded-xl border border-[#2B2B2B]">
              <span className="text-[11px] text-[#AAAAAA] block">0-2s Hook Dynamism</span>
              <span className="text-base font-bold text-white font-mono">{analysis.hook_strength}/100</span>
            </div>
            <div className="bg-[#212121] p-3 rounded-xl border border-[#2B2B2B]">
              <span className="text-[11px] text-[#AAAAAA] block">Visual Pace</span>
              <span className="text-base font-bold text-white font-mono">{analysis.visual_pace}/10</span>
            </div>
            <div className="bg-[#212121] p-3 rounded-xl border border-[#2B2B2B]">
              <span className="text-[11px] text-[#AAAAAA] block">Scene Cuts Count</span>
              <span className="text-base font-bold text-white font-mono">{analysis.cuts_count} cuts</span>
            </div>
            <div className="bg-[#212121] p-3 rounded-xl border border-[#2B2B2B]">
              <span className="text-[11px] text-[#AAAAAA] block">Speech Clarity</span>
              <span className="text-base font-bold text-white font-mono">{analysis.speech_clarity}%</span>
            </div>
            <div className="bg-[#212121] p-3 rounded-xl border border-[#2B2B2B]">
              <span className="text-[11px] text-[#AAAAAA] block">Storytelling</span>
              <span className="text-base font-bold text-white font-mono">{analysis.storytelling}%</span>
            </div>
            <div className="bg-[#212121] p-3 rounded-xl border border-[#2B2B2B]">
              <span className="text-[11px] text-[#AAAAAA] block">Audience Relevance</span>
              <span className="text-base font-bold text-white font-mono">{analysis.audience_relevance}%</span>
            </div>
          </div>

          {/* Subtabs for Visual Artifacts & Whisper Transcript */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#2B2B2B] pb-2 text-xs font-semibold">
              <button
                onClick={() => setActiveSubTab('contact')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                  activeSubTab === 'contact'
                    ? 'bg-[#262626] text-white border border-[#383838]'
                    : 'text-[#AAAAAA] hover:text-white'
                }`}
              >
                <Grid className="w-3.5 h-3.5 text-[#3EA6FF]" />
                Video Contact Sheet
              </button>
              <button
                onClick={() => setActiveSubTab('frames')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                  activeSubTab === 'frames'
                    ? 'bg-[#262626] text-white border border-[#383838]'
                    : 'text-[#AAAAAA] hover:text-white'
                }`}
              >
                <Film className="w-3.5 h-3.5 text-[#2BA640]" />
                Keyframes ({frames.length})
              </button>
              <button
                onClick={() => setActiveSubTab('transcript')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                  activeSubTab === 'transcript'
                    ? 'bg-[#262626] text-white border border-[#383838]'
                    : 'text-[#AAAAAA] hover:text-white'
                }`}
              >
                <Mic className="w-3.5 h-3.5 text-purple-400" />
                Whisper Audio Transcript
              </button>
            </div>

            {/* TAB: Contact Sheet */}
            {activeSubTab === 'contact' && (
              <div className="space-y-2">
                <p className="text-xs text-[#AAAAAA]">
                  Sequential timeline contact sheet generated via OpenCV frame sampling:
                </p>
                {analysis.contact_sheet_path ? (
                  <div className="rounded-xl overflow-hidden border border-[#303030] bg-[#0F0F0F] p-2 flex justify-center">
                    <img
                      src={analysis.contact_sheet_path}
                      alt="Video Contact Sheet"
                      className="max-h-[380px] object-contain rounded-lg shadow-md"
                    />
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-[#666666]">Contact sheet being processed</div>
                )}
              </div>
            )}

            {/* TAB: Extracted Keyframes */}
            {activeSubTab === 'frames' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {frames.map((f, i) => (
                  <div key={i} className="bg-[#212121] rounded-lg overflow-hidden border border-[#2B2B2B] group">
                    <div className="aspect-[9/16] bg-[#0F0F0F] relative">
                      <img src={f.image_path} alt="" className="w-full h-full object-cover" />
                      <span className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 rounded text-[10px] font-mono text-white">
                        {f.timestamp_sec}s
                      </span>
                    </div>
                    <div className="p-1.5 text-[10px] text-center text-[#AAAAAA] truncate">
                      {f.is_keyframe ? 'Key Moment' : `Frame #${f.frame_index}`}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB: Whisper Transcript */}
            {activeSubTab === 'transcript' && (
              <div className="space-y-3">
                <div className="bg-[#212121] p-4 rounded-xl border border-[#2C2C2C] max-h-56 overflow-y-auto space-y-2">
                  {transcript && transcript.segments && transcript.segments.length > 0 ? (
                    transcript.segments.map((seg, i) => (
                      <div key={i} className="flex items-start gap-3 text-xs leading-relaxed">
                        <span className="px-1.5 py-0.5 rounded bg-[#181818] text-[#3EA6FF] font-mono shrink-0 text-[10px]">
                          {seg.start}s - {seg.end}s
                        </span>
                        <span className="text-gray-200">{seg.text}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400 italic">
                      {transcript?.full_text || 'No speech segments detected in video audio track.'}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
