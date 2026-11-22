export interface WordTimestamp {
  word: string;
  start: number;
  end: number;
}

export interface SubtitleSegment {
  id: string;
  start: number;
  end: number;
  text: string;
  text_bn?: string | null;
  text_en?: string | null;
  words: WordTimestamp[];
}

export type SubtitlePreset =
  | "word_highlight"
  | "colorful_animated"
  | "modern_creator"
  | "bold"
  | "minimal"
  | "karaoke";

export interface SubtitleStyleConfig {
  preset: SubtitlePreset;
  font_family: string;
  font_size: number;
  text_color: string;
  highlight_color: string;
  secondary_color: string;
  stroke_color: string;
  stroke_width: number;
  background_enabled: boolean;
  background_color: string;
  background_opacity: number;
  position_y_percent: number;
  animation_style: "pop" | "slide_up" | "glow" | "karaoke_fill" | "fade" | "none";
  uppercase: boolean;
  words_per_line: number;
}

export interface TextOverlayConfig {
  enabled: boolean;
  text: string;
  position_y_percent: number;
  font_size: number;
  text_color: string;
  bg_color: string;
  style: "pill" | "banner" | "minimal";
  progress_bar_enabled?: boolean;
  progress_bar_color?: string;
  watermark_enabled?: boolean;
  watermark_text?: string;
  cta_sticker_enabled?: boolean;
  cta_sticker_text?: string;
  auto_zoom_enabled?: boolean;
  bgm_mood?: "none" | "phonk" | "cinematic" | "lofi" | "tech";
  bgm_volume?: number;
  camera_pan_mode?:
    | "auto_track"
    | "full_frame"
    | "left"
    | "center"
    | "right"
    | "custom";
  camera_pan_x?: number;
  camera_pan_y?: number;
  show_tracking_hud?: boolean;
  canvas_aspect_ratio?:
    | "9:16"
    | "9:16_tiktok"
    | "1:1"
    | "4:5"
    | "16:9"
    | "3:4"
    | "4:3";
  canvas_zoom?: number;
  canvas_align_y?: "top" | "center" | "bottom";
  canvas_fit_mode?: "fit" | "fill";
}

export interface EditHistoryEntry {
  timestamp: string;
  action: string;
}

export interface ViralSocialKit {
  viral_titles: string[];
  social_caption: string;
  hashtags: string[];
  voiceover_hook: string;
  thumbnail_idea: string;
}

export interface ClipItem {
  id: string;
  project_id: string;
  video_id?: string | null;
  rank_order: number;
  title: string;
  hook_text: string;
  reasoning: string;
  category: string;
  start_time: number;
  end_time: number;
  duration: number;
  overall_score: number;
  hook_score: number;
  conversation_score: number;
  emotion_info_score: number;
  storytelling_score: number;
  completeness_score: number;
  analytics_retention_boost: boolean;
  framing_mode: "auto" | "face_tracking" | "center" | "original";
  video_quality: "1080p_high" | "1080p_balanced" | "720p_fast";
  background_fill: "blur" | "black" | "gradient";
  text_overlay_json: TextOverlayConfig;
  subtitles_enabled: boolean;
  subtitle_language: "auto" | "bn" | "en" | "bn_en";
  subtitle_style_json: SubtitleStyleConfig;
  subtitle_segments_json: SubtitleSegment[];
  viral_kit_json?: ViralSocialKit;
  edit_history_json: EditHistoryEntry[];
  render_status: "pending" | "rendering" | "ready" | "failed";
  render_progress: number;
  render_error?: string | null;
  video_url?: string | null;
  thumbnail_url?: string | null;
  file_size_bytes: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  source_type: "youtube" | "upload" | "direct_url";
  source_url?: string | null;
  video_id?: string | null;
  channel_name?: string | null;
  thumbnail_url?: string | null;
  duration_seconds: number;
  width: number;
  height: number;
  fps: number;
  target_clip_duration: number;
  default_framing_mode: "auto" | "face_tracking" | "center" | "original";
  subtitle_language: "auto" | "bn" | "en" | "bn_en";
  detected_language: string;
  permission_confirmed: boolean;
  used_youtube_analytics: boolean;
  status:
    | "queued"
    | "validating"
    | "downloading"
    | "extracting_audio"
    | "transcribing"
    | "analyzing_moments"
    | "generating_clips"
    | "completed"
    | "failed";
  stage_message: string;
  progress: number;
  error_message?: string | null;
  transcript_json: SubtitleSegment[];
  analysis_summary_json: {
    engine?: string;
    summary?: string;
    disclaimer?: string;
    used_youtube_analytics?: boolean;
    total_segments?: number;
  };
  default_subtitle_style_json: SubtitleStyleConfig;
  editing_history_json: EditHistoryEntry[];
  created_at: string;
  updated_at: string;
  clip_count?: number;
  clips: ClipItem[];
}

export interface DownloadRecordItem {
  id: string;
  project_id: string;
  clip_id?: string | null;
  title: string;
  download_type: "mp4" | "zip_bundle";
  resolution: string;
  file_size_bytes: number;
  downloaded_at: string;
}

export interface DashboardStatsResponse {
  total_projects: number;
  total_clips_created: number;
  active_processing_count: number;
  total_downloads: number;
  storage_used_bytes: number;
  active_jobs: ProjectItem[];
  recent_projects: ProjectItem[];
  recent_clips: ClipItem[];
  download_history: DownloadRecordItem[];
}

export interface SystemStatusResponse {
  status: string;
  require_auth: boolean;
  ffmpeg_available: boolean;
  ai_provider: string;
  llm_key_configured: boolean;
  transcription_engine: string;
  youtube_analytics_connected: boolean;
  storage_used_bytes: number;
}

