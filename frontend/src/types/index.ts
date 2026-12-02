export interface VideoItem {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: string;
  hashtags: string[];
  target_audience: string;
  filename: string;
  filepath: string;
  duration: number;
  resolution: string;
  fps: number;
  audio_extracted: number;
  created_at: string;
}

export interface VideoAnalysis {
  id: string;
  video_id: string;
  hook_strength: number;
  content_category: string;
  main_topic: string;
  speech_clarity: number;
  visual_quality: number;
  storytelling: number;
  emotional_tone: string;
  information_value: number;
  audience_relevance: number;
  cta_quality: number;
  visual_pace: number;
  cuts_count: number;
  thumbnail_path: string;
  contact_sheet_path: string;
  retention_problems: string[];
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface Transcript {
  id: string;
  video_id: string;
  full_text: string;
  segments: TranscriptSegment[];
}

export interface VideoAnalysisResult {
  video_id: string;
  video_meta: VideoItem;
  video_analysis: VideoAnalysis;
  frames: ExtractedFrame[];
  transcript: Transcript;
}

export interface ExtractedFrame {
  id?: number;
  video_id: string;
  frame_index: number;
  timestamp_sec: number;
  image_path: string;
  scene_change: number;
  is_keyframe: number;
}

export interface Agent {
  id?: string;
  simulation_id?: string;
  agent_code: string;
  name: string;
  age: number;
  occupation: string;
  personality: string;
  attention_span: string;
  content_preference: string;
  engagement_tendency: number;
  sharing_tendency: number;
  commenting_tendency: number;
  network_influence: number;
  cluster_id: number;
  interests: string[];
  position: { x: number; y: number; z: number };
  avatar_emoji?: string;
  bio?: string;
  hook_sensitivity?: number;
  topic_familiarity?: string;
  comment_tone?: string;
  is_target_demographic?: boolean;
}

export interface AgentConnection {
  source: string;
  target: string;
  weight: number;
}

export interface AgentReaction {
  agent_code: string;
  name: string;
  occupation: string;
  personality: string;
  avatar_emoji?: string;
  state: 'unreached' | 'scrolling' | 'watching' | 'completed' | 'skipped' | 'liked' | 'commented' | 'shared';
  scroll_stopped: boolean | number;
  watch_time_pct: number;
  watch_time_seconds?: number;
  skip_second?: number;
  skip_reason?: string;
  total_video_duration?: number;
  completed: boolean | number;
  replayed: boolean | number;
  liked: boolean | number;
  commented: boolean | number;
  comment_text?: string;
  shared: boolean | number;
  followed: boolean | number;
  decision_reason: string;
}

export interface SimulationRound {
  id?: number;
  simulation_id?: string;
  round_number: number;
  stage_name: string;
  impressions: number;
  views: number;
  scroll_stops: number;
  completions: number;
  replays: number;
  likes: number;
  comments: number;
  shares: number;
  follows: number;
  skips: number;
  avg_retention_pct: number;
  reach_pct: number;
  active_shares: { from: string; to: string; weight: number }[];
  agent_reactions: AgentReaction[];
}

export interface FactorAttribution {
  type: 'positive' | 'negative';
  name: string;
  impact?: string;
  explanation: string;
}

export interface PlatformProjections {
  projected_views?: number;
  projected_likes?: number;
  projected_comments?: number;
  projected_shares?: number;
  estimated_views?: number;
  estimated_likes?: number;
  estimated_comments?: number;
  estimated_shares?: number;
  reach_tier?: string;
}

export interface CommonConcern {
  question: string;
  raised_by: string;
  segment: string;
}

export interface SegmentDisagreement {
  segment: string;
  participants: number;
  completion_rate: number;
  like_rate: number;
  avg_watch_sec: number;
}

export interface ChronologicalEvent {
  timestamp_sec: number;
  timestamp_str: string;
  persona_id: string;
  persona_name: string;
  avatar_emoji: string;
  archetype: string;
  category: string;
  label: string;
  observation: string;
  attribution: string;
}

export interface AudienceLabSummary {
  total_participants: number;
  interested_count: number;
  interested_pct: number;
  skeptical_count: number;
  skeptical_pct: number;
  confused_count: number;
  confused_pct: number;
  disengaged_count: number;
  disengaged_pct: number;
  common_concerns: CommonConcern[];
  positive_highlights: string[];
  segment_disagreements: SegmentDisagreement[];
  chronological_feed: ChronologicalEvent[];
}

export interface YouTubeShortsAlgorithm {
  score: number;
  status: string;
  diagnosis: string;
  viewed_vs_swiped_pct: number;
  apv_pct: number;
  completion_rate: number;
  loop_rate: number;
}

export interface InstagramReelsAlgorithm {
  score: number;
  status: string;
  diagnosis: string;
  shares_per_reach_pct: number;
  watch_through_rate: number;
  affinity_score: number;
  early_drop_penalty: number;
}

export interface PlatformAlgorithms {
  youtube_shorts: YouTubeShortsAlgorithm;
  instagram_reels: InstagramReelsAlgorithm;
}

export interface EngagementMetrics {
  total_impressions: number;
  views: number;
  scroll_stop_rate: number;
  completion_rate: number;
  replay_rate: number;
  engagement_rate: number;
  share_rate: number;
  like_rate?: number;
  comment_rate?: number;
  avg_watch_time: number;
  avg_retention: number;
  retention_curve: { timestamp_pct?: number; second?: number; retention_pct: number; timestamp_str?: string }[];
  factors?: FactorAttribution[];
  projections?: PlatformProjections;
  disclaimer?: string;
  audience_lab_summary?: AudienceLabSummary;
  analytics?: any;
  platform_algorithms?: PlatformAlgorithms;
}

export interface AudienceSegment {
  id?: number;
  segment_name: string;
  total_agents: number;
  reach_rate: number;
  avg_retention: number;
  engagement_rate: number;
  shares_count: number;
  compatibility_score: number;
}

export interface Recommendations {
  simulation_id?: string;
  strengths: string[];
  weaknesses: string[];
  recommended_changes: string[];
  alternative_hooks: string[];
  caption_improvements: string[];
  target_audience_advice: string;
  optimal_duration: string;
  next_experiment: string;
}

export interface SimulationSummary {
  id: string;
  video_id: string;
  viral_score: number;
  performance_grade: string;
  confidence_score: number;
  tier_badge?: string;
  tier_name?: string;
  tier_color?: string;
  tier_desc?: string;
  audience_size: number;
  rounds_count: number;
  ai_provider: string;
  created_at: string;
  scoring_weights?: Record<string, number>;
  // Joined fields for lists
  title?: string;
  description?: string;
  category?: string;
  duration?: number;
  resolution?: string;
  filename?: string;
  hook_strength?: number;
  visual_pace?: number;
  contact_sheet_path?: string;
  total_impressions?: number;
  views?: number;
  scroll_stop_rate?: number;
  completion_rate?: number;
  engagement_rate?: number;
}

export interface SimulationDetail {
  simulation: SimulationSummary;
  video: VideoItem;
  analysis: VideoAnalysis;
  transcript: Transcript | null;
  frames: ExtractedFrame[];
  agents: Agent[];
  connections: AgentConnection[];
  rounds: SimulationRound[];
  metrics: EngagementMetrics;
  segments: AudienceSegment[];
  recommendations: Recommendations;
}

export interface HealthStatus {
  status: string;
  service: string;
  ollama_connected: boolean;
  default_model: string;
  whisper_enabled: boolean;
}
