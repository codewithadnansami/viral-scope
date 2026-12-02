import React, { useState, useEffect } from 'react';
import {
  Upload, Film, Sparkles, AlertCircle, PlayCircle, Loader2, Users,
  CheckCircle2, Clock, Volume2, Video, ArrowLeft, FileText, ChevronRight,
  Eye, Zap
} from 'lucide-react';
import { fetchSampleInfo, analyzeVideo, createSimulation } from '../services/api';
import { SimulationDetail, VideoAnalysisResult } from '../types';

interface VideoUploaderProps {
  onSimulationCreated: (detail: SimulationDetail) => void;
}

const CATEGORIES = [
  'Tech & Gadgets',
  'Education & Science',
  'Gaming & Esports',
  'Entertainment & Comedy',
  'Finance & Business',
  'Lifestyle & Productivity',
  'Music & Art',
  'Fitness & Health',
];

export const VideoUploader: React.FC<VideoUploaderProps> = ({ onSimulationCreated }) => {
  const [file, setFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Tech & Gadgets');
  const [audienceSize, setAudienceSize] = useState(80);
  const [useSample, setUseSample] = useState(false);
  const [sampleInfo, setSampleInfo] = useState<any>(null);

  // 2-Step Workflow State
  const [analyzedResult, setAnalyzedResult] = useState<VideoAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStage, setAnalysisStage] = useState('');
  
  // Simulation Running State
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStage, setSimulationStage] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSampleInfo()
      .then((info) => setSampleInfo(info))
      .catch((err) => console.log('Sample info fetch failed', err));
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setUseSample(false);
      setAnalyzedResult(null);
      setVideoPreviewUrl(URL.createObjectURL(selected));
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
      }
    }
  };

  const handleToggleSample = () => {
    setAnalyzedResult(null);
    if (!useSample && sampleInfo) {
      setUseSample(true);
      setFile(null);
      setVideoPreviewUrl('/storage/videos/sample.mp4');
      setTitle(sampleInfo.title);
      setDescription(sampleInfo.description);
      setCategory(sampleInfo.category);
    } else {
      setUseSample(false);
      setVideoPreviewUrl(null);
      setTitle('');
      setDescription('');
    }
  };

  // STEP 1: Scan 1-sec-per-frame & Whisper Transcription
  const handleScanVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !useSample) {
      setError('Please upload an MP4 video or select the built-in sample reel.');
      return;
    }
    if (!title.trim()) {
      setError('Please provide a video title.');
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    setAnalysisStage('Extracting audio & scanning video metadata...');

    let t1: any;
    let t2: any;

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('use_sample', useSample.toString());
      if (file) {
        formData.append('video', file);
      }

      t1 = setTimeout(() => {
        setAnalysisStage('Extracting 1 frame per second timeline storyboard...');
      }, 1500);

      t2 = setTimeout(() => {
        setAnalysisStage('Whisper transcribing spoken script and timecodes...');
      }, 4000);

      const result = await analyzeVideo(formData);

      clearTimeout(t1);
      clearTimeout(t2);

      setAnalyzedResult(result);
      setIsAnalyzing(false);
    } catch (err: any) {
      clearTimeout(t1);
      clearTimeout(t2);
      setIsAnalyzing(false);
      setError(err.message || 'Video analysis failed. Please check the video format or try again.');
    }
  };

  // STEP 2: Run Audience Simulation
  const handleRunSimulation = async () => {
    if (!analyzedResult) {
      setError('Please scan the video before launching the simulation.');
      return;
    }

    setError(null);
    setIsSimulating(true);
    setSimulationStage(`Spawning ${audienceSize} diverse virtual agents with psychographic profiles...`);

    try {
      const formData = new FormData();
      formData.append('video_id', analyzedResult.video_id);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('hashtags', '');
      formData.append('target_audience', 'Broad Audience');
      formData.append('audience_size', audienceSize.toString());
      formData.append('rounds_count', '5');
      formData.append('use_sample', useSample.toString());

      const t1 = setTimeout(() => {
        setSimulationStage('Running multi-round recommendation engine & agent watch sessions...');
      }, 1200);

      const t2 = setTimeout(() => {
        setSimulationStage('Recording retention curves, reactions, and platform ranking scores...');
      }, 2800);

      const res = await createSimulation(formData);

      clearTimeout(t1);
      clearTimeout(t2);

      setIsSimulating(false);
      onSimulationCreated(res.data);
    } catch (err: any) {
      setIsSimulating(false);
      setError(err.message || 'Simulation execution failed.');
    }
  };

  const resetAnalysis = () => {
    setAnalyzedResult(null);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto glass-panel p-6 md:p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
      {/* Ambient 3D background glows */}
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-[#FF0033]/10 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-[#3EA6FF]/10 rounded-full blur-[90px] pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/10 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-bold text-[#FF0033] tracking-wider">
              Audience Studio Lab
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-white/[0.06] text-gray-300 font-mono">
              {analyzedResult ? 'Step 2: Storyboard & Script' : 'Step 1: Video Ingestion'}
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
            {analyzedResult ? 'Reel Intelligence & Script Verified' : 'Scan & Prepare Trial Reel'}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {analyzedResult
              ? 'Inspect the 1-second extracted frames and transcribed script before deploying virtual human agents.'
              : 'Upload your short-form reel to extract 1 frame per second and transcribe the audio script with Whisper.'}
          </p>
        </div>

        {!analyzedResult && sampleInfo?.has_sample && (
          <button
            type="button"
            onClick={handleToggleSample}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all border cursor-pointer ${
              useSample
                ? 'bg-[#3EA6FF]/20 text-[#3EA6FF] border-[#3EA6FF]'
                : 'bg-[#212121] text-[#AAAAAA] hover:text-white border-[#303030]'
            }`}
          >
            <PlayCircle className="w-4 h-4" />
            {useSample ? '✓ Using Sample Reel' : 'Use Bundled Sample Reel'}
          </button>
        )}

        {analyzedResult && (
          <button
            type="button"
            onClick={resetAnalysis}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#212121] hover:bg-[#2a2a2a] text-gray-300 border border-white/10 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Change / Re-upload Video</span>
          </button>
        )}
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-900/30 border border-red-500/40 text-red-200 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: UPLOAD & SCAN FORM */}
      {!analyzedResult && (
        <form onSubmit={handleScanVideo} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                Reel Video File (MP4)
              </label>
              <div className="relative border-2 border-dashed border-[#333333] hover:border-[#3EA6FF] rounded-xl p-6 text-center transition-colors bg-[#0F0F0F]/60">
                <input
                  type="file"
                  accept="video/mp4,video/*"
                  onChange={handleFileChange}
                  disabled={isAnalyzing || useSample}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                />
                <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                  <div className="w-12 h-12 rounded-full bg-[#212121] flex items-center justify-center border border-[#303030]">
                    <Upload className="w-6 h-6 text-[#3EA6FF]" />
                  </div>
                  <div className="text-xs font-medium text-white">
                    {file ? file.name : useSample ? 'Sample Video Loaded' : 'Drag & drop MP4 reel or click to browse'}
                  </div>
                  <div className="text-[11px] text-[#AAAAAA]">Vertical 9:16 or Standard MP4 • Max 100MB</div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                Reel Preview
              </label>
              <div className="w-full h-[170px] bg-[#0F0F0F] rounded-xl border border-[#272727] flex items-center justify-center overflow-hidden">
                {videoPreviewUrl ? (
                  <video src={videoPreviewUrl} controls className="w-full h-full object-contain" />
                ) : (
                  <div className="flex flex-col items-center text-center text-[#666666] p-4">
                    <Film className="w-8 h-8 mb-1" />
                    <span className="text-xs">No video loaded for preview</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Video Title & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                Reel Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 3 Tools That Saved My Agency 40 Hours"
                disabled={isAnalyzing}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#212121] border border-[#303030] text-sm text-white focus:outline-none focus:border-[#3EA6FF] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                Content Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isAnalyzing}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#212121] border border-[#303030] text-sm text-white focus:outline-none focus:border-[#3EA6FF] transition-colors"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
              Caption / Hook Context
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter your reel caption, opening hook context, or key takeaway..."
              disabled={isAnalyzing}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#212121] border border-[#303030] text-sm text-white focus:outline-none focus:border-[#3EA6FF] transition-colors resize-none"
            />
          </div>

          {/* Action Button: Scan Video & Transcribe */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isAnalyzing}
              className="w-full py-4 px-6 rounded-xl bg-[#3EA6FF] hover:bg-[#3494e6] disabled:bg-[#444444] text-white font-bold text-sm uppercase tracking-wider transition-all shadow-xl shadow-[#3EA6FF]/20 flex items-center justify-center gap-2.5 cursor-pointer disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{analysisStage || 'Scanning 1s Frames & Transcribing Script...'}</span>
                </>
              ) : (
                <>
                  <Eye className="w-5 h-5" />
                  <span>Scan Video (1s Per Frame) & Transcribe Script</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
            <p className="text-[11px] text-[#AAAAAA] text-center mt-2">
              Extracts high-resolution keyframes every 1 second and runs Whisper speech-to-text before audience deployment.
            </p>
          </div>
        </form>
      )}

      {/* STEP 2: SCANNED STORYBOARD & WHISPER TRANSCRIPT PREVIEW */}
      {analyzedResult && (
        <div className="space-y-6">
          {/* Quick Summary Pill Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#161822] p-3 rounded-xl border border-white/10">
              <span className="text-[10px] uppercase font-mono text-gray-400 block">Duration</span>
              <span className="text-base font-bold text-white font-mono flex items-center gap-1.5 mt-0.5">
                <Clock className="w-4 h-4 text-[#3EA6FF]" />
                {Math.round(analyzedResult.video_meta.duration)}s
              </span>
            </div>
            <div className="bg-[#161822] p-3 rounded-xl border border-white/10">
              <span className="text-[10px] uppercase font-mono text-gray-400 block">Scanned Frames</span>
              <span className="text-base font-bold text-[#00E676] font-mono flex items-center gap-1.5 mt-0.5">
                <Video className="w-4 h-4 text-[#00E676]" />
                {analyzedResult.frames.length} (1/sec)
              </span>
            </div>
            <div className="bg-[#161822] p-3 rounded-xl border border-white/10">
              <span className="text-[10px] uppercase font-mono text-gray-400 block">Hook Strength</span>
              <span className="text-base font-bold text-amber-400 font-mono flex items-center gap-1.5 mt-0.5">
                <Zap className="w-4 h-4 text-amber-400" />
                {analyzedResult.video_analysis.hook_strength}%
              </span>
            </div>
            <div className="bg-[#161822] p-3 rounded-xl border border-white/10">
              <span className="text-[10px] uppercase font-mono text-gray-400 block">Audio Clarity</span>
              <span className="text-base font-bold text-purple-400 font-mono flex items-center gap-1.5 mt-0.5">
                <Volume2 className="w-4 h-4 text-purple-400" />
                {analyzedResult.video_analysis.speech_clarity}%
              </span>
            </div>
          </div>

          {/* 1-Sec-Per-Frame Visual Storyboard Track */}
          <div className="bg-[#12131C] p-4 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-[#3EA6FF]" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Timeline Storyboard (1 Sec / Frame Extraction)
                </h3>
              </div>
              <span className="text-[11px] font-mono text-gray-400">
                {analyzedResult.frames.length} total frames sampled
              </span>
            </div>

            {/* Scrollable Frame Track */}
            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/20">
              {analyzedResult.frames.map((frame, idx) => (
                <div
                  key={idx}
                  className="shrink-0 w-28 group relative rounded-lg overflow-hidden border border-white/10 hover:border-[#3EA6FF] transition-all bg-[#1a1b26]"
                >
                  <div className="w-full h-36 bg-black flex items-center justify-center overflow-hidden">
                    <img
                      src={frame.image_path}
                      alt={`Frame ${frame.timestamp_sec}s`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="p-1.5 bg-[#0F0F14] flex items-center justify-between text-[10px] font-mono text-gray-300">
                    <span className="text-white font-bold">{Math.round(frame.timestamp_sec)}s</span>
                    {frame.scene_change === 1 ? (
                      <span className="px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px]">Cut</span>
                    ) : (
                      <span className="text-gray-500">#{frame.frame_index}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transcribed Script (Whisper) */}
          <div className="bg-[#12131C] p-4 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#00E676]" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Transcribed Video Script (Whisper AI)
                </h3>
              </div>
              <span className="text-[11px] font-mono text-gray-400">
                {analyzedResult.transcript.segments?.length || 0} spoken segments
              </span>
            </div>

            {analyzedResult.transcript.segments && analyzedResult.transcript.segments.length > 0 ? (
              <div className="max-h-48 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                {analyzedResult.transcript.segments.map((seg, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-white/[0.03] border border-white/5 flex items-start gap-3 text-xs"
                  >
                    <span className="shrink-0 px-2 py-0.5 rounded bg-white/10 font-mono text-[10px] text-[#3EA6FF]">
                      {Math.floor(seg.start)}s - {Math.ceil(seg.end)}s
                    </span>
                    <p className="text-gray-200 leading-relaxed font-sans">{seg.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-white/[0.03] text-xs text-gray-300 font-mono leading-relaxed">
                {analyzedResult.transcript.full_text || 'No spoken audio detected in this video.'}
              </div>
            )}
          </div>

          {/* Virtual Human Agents Selection */}
          <div className="bg-[#12131C] p-4 rounded-2xl border border-white/10">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#3EA6FF]" />
                <label className="text-xs font-bold text-white uppercase tracking-wider">
                  Audience Size for Simulation
                </label>
              </div>
              <span className="text-xs text-[#3EA6FF] font-mono font-bold">{audienceSize} Agents</span>
            </div>
            <input
              type="range"
              min={40}
              max={150}
              step={10}
              value={audienceSize}
              onChange={(e) => setAudienceSize(Number(e.target.value))}
              disabled={isSimulating}
              className="w-full h-1.5 bg-[#333333] rounded-lg appearance-none cursor-pointer accent-[#3EA6FF]"
            />
            <p className="text-[11px] text-[#AAAAAA] mt-1.5">
              Simulates real-world discovery where each agent makes individual scroll-stop, watch time, like, and share decisions based on the scanned script and frames.
            </p>
          </div>

          {/* Prominent Action Button: Run Audience Simulation */}
          <div className="pt-2 space-y-3">
            <button
              type="button"
              onClick={handleRunSimulation}
              disabled={isSimulating}
              className="w-full py-4 px-6 rounded-xl bg-[#FF0033] hover:bg-[#E6002E] disabled:bg-[#444444] text-white font-bold text-sm uppercase tracking-wider transition-all shadow-xl shadow-[#FF0033]/25 flex items-center justify-center gap-2.5 cursor-pointer disabled:cursor-not-allowed"
            >
              {isSimulating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{simulationStage || 'Deploying Agents & Simulating Discovery...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Run Audience Simulation ({audienceSize} Virtual Agents)</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
