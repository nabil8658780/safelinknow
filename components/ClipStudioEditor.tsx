"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Play,
  Pause,
  Download,
  RefreshCw,
  Trash2,
  Type,
  Scissors,
  Crop,
  Sparkles,
  Check,
  Clock,
  ChevronLeft,
  Layers,
  FileArchive,
  Volume2,
  VolumeX,
  RotateCcw,
  Edit3,
} from "lucide-react";
import {
  ClipItem,
  ProjectItem,
  SubtitlePreset,
  SubtitleSegment,
  SubtitleStyleConfig,
  TextOverlayConfig,
} from "@/types/clipper";
import {
  updateClipSettings,
  regenerateSingleClip,
  applyGeminiAiMagic,
  generateGeminiViralKit,
  applyAutoEmojiSubtitles,
  translateClipSubtitles,
  deleteClipById,
  getClipDownloadUrl,
  getProjectZipDownloadUrl,
  downloadClipVideoFile,
} from "@/lib/clipperApi";
import YouTubeVerticalPlayer from "@/components/YouTubeVerticalPlayer";

interface ClipStudioEditorProps {
  project: ProjectItem;
  initialClipId?: string;
  onClose: () => void;
  onProjectUpdated: (updatedProject: ProjectItem) => void;
}

const SUBTITLE_PRESETS: {
  id: SubtitlePreset;
  name: string;
  badge: string;
  previewBg: string;
  previewText: string;
  defaults: Partial<SubtitleStyleConfig>;
}[] = [
  {
    id: "word_highlight",
    name: "Word Pop",
    badge: "জনপ্রিয়",
    previewBg: "bg-zinc-900",
    previewText: "text-yellow-400",
    defaults: {
      preset: "word_highlight",
      text_color: "#FFFFFF",
      highlight_color: "#FACC15",
      stroke_width: 5,
      animation_style: "pop",
      background_enabled: false,
    },
  },
  {
    id: "colorful_animated",
    name: "Colorful",
    badge: "রঙিন",
    previewBg: "bg-zinc-900",
    previewText: "text-cyan-400",
    defaults: {
      preset: "colorful_animated",
      text_color: "#FFFFFF",
      highlight_color: "#22D3EE",
      secondary_color: "#C084FC",
      stroke_width: 5,
      animation_style: "pop",
      background_enabled: false,
    },
  },
  {
    id: "modern_creator",
    name: "Creator Box",
    badge: "বক্স স্টাইল",
    previewBg: "bg-black",
    previewText: "text-cyan-300",
    defaults: {
      preset: "modern_creator",
      text_color: "#FFFFFF",
      highlight_color: "#22D3EE",
      stroke_width: 3,
      background_enabled: true,
      background_color: "#09090B",
      background_opacity: 0.8,
      animation_style: "pop",
    },
  },
  {
    id: "bold",
    name: "Bold Headline",
    badge: "বড় ফন্ট",
    previewBg: "bg-zinc-900",
    previewText: "text-amber-400",
    defaults: {
      preset: "bold",
      font_size: 66,
      text_color: "#FACC15",
      highlight_color: "#FFFFFF",
      stroke_width: 7,
      uppercase: true,
      animation_style: "slide_up",
      background_enabled: false,
    },
  },
  {
    id: "minimal",
    name: "Clean Minimal",
    badge: "সিম্পল",
    previewBg: "bg-zinc-800",
    previewText: "text-zinc-100",
    defaults: {
      preset: "minimal",
      font_size: 46,
      text_color: "#F4F4F5",
      highlight_color: "#FFFFFF",
      stroke_width: 2,
      uppercase: false,
      animation_style: "fade",
      background_enabled: true,
      background_opacity: 0.55,
    },
  },
  {
    id: "karaoke",
    name: "Karaoke Fill",
    badge: "কারাওকে",
    previewBg: "bg-zinc-900",
    previewText: "text-purple-400",
    defaults: {
      preset: "karaoke",
      text_color: "#FFFFFF",
      highlight_color: "#C084FC",
      stroke_width: 5,
      animation_style: "karaoke_fill",
      background_enabled: false,
    },
  },
];

const COLOR_SWATCHES = [
  { name: "White", hex: "#FFFFFF" },
  { name: "Yellow", hex: "#FACC15" },
  { name: "Cyan", hex: "#22D3EE" },
  { name: "Purple", hex: "#C084FC" },
  { name: "Green", hex: "#34D399" },
  { name: "Red/Pink", hex: "#FB7185" },
  { name: "Orange", hex: "#F59E0B" },
  { name: "Black", hex: "#09090B" },
];

const FONT_OPTIONS = [
  { label: "Hind Siliguri (বাংলা ও English)", value: "Hind Siliguri" },
  { label: "Inter (Modern Clean)", value: "Inter" },
  { label: "Montserrat (Bold Creator)", value: "Montserrat" },
  { label: "Space Grotesk (Studio)", value: "Space Grotesk" },
  { label: "Bebas Neue (Tall Impact)", value: "Bebas Neue" },
];

const COLORFUL_CYCLE = ["#FACC15", "#22D3EE", "#C084FC", "#34D399"];

export function formatSeconds(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = (s % 60).toFixed(1);
  return `${mins}:${Number(rem) < 10 ? "0" : ""}${rem}`;
}

export default function ClipStudioEditor({
  project,
  initialClipId,
  onClose,
  onProjectUpdated,
}: ClipStudioEditorProps) {
  const [clips, setClips] = useState<ClipItem[]>(project.clips || []);
  const [selectedClipId, setSelectedClipId] = useState<string>(
    initialClipId || project.clips?.[0]?.id || ""
  );

  const activeClip = useMemo(
    () => clips.find((c) => c.id === selectedClipId) || clips[0] || null,
    [clips, selectedClipId]
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [seekRequestTime, setSeekRequestTime] = useState<number | null>(null);
  const [videoLoadFailed, setVideoLoadFailed] = useState(false);
  const effectiveYoutubeId = project.video_id || activeClip?.video_id || null;

  // 5 Simple Editor Tabs: "style" | "trim" | "text" | "frame" | "viral"
  const [activeTab, setActiveTab] = useState<
    "style" | "trim" | "text" | "frame" | "viral"
  >("style");
  const [isGeneratingViralKit, setIsGeneratingViralKit] = useState(false);
  const [isAddingEmojis, setIsAddingEmojis] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSpeakingHook, setIsSpeakingHook] = useState(false);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  // Local editable state synced with activeClip
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(30);
  const [framingMode, setFramingMode] = useState<ClipItem["framing_mode"]>("auto");
  const [videoQuality, setVideoQuality] =
    useState<ClipItem["video_quality"]>("1080p_balanced");
  const [backgroundFill, setBackgroundFill] =
    useState<ClipItem["background_fill"]>("blur");
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [subtitleLanguage, setSubtitleLanguage] =
    useState<ClipItem["subtitle_language"]>("auto");
  const [styleConfig, setStyleConfig] = useState<SubtitleStyleConfig>({
    preset: "word_highlight",
    font_family: "Hind Siliguri",
    font_size: 58,
    text_color: "#FFFFFF",
    highlight_color: "#FACC15",
    secondary_color: "#22D3EE",
    stroke_color: "#09090B",
    stroke_width: 5,
    background_enabled: false,
    background_color: "#09090B",
    background_opacity: 0.72,
    position_y_percent: 76,
    animation_style: "pop",
    uppercase: false,
    words_per_line: 4,
  });
  const [segments, setSegments] = useState<SubtitleSegment[]>([]);
  const [textOverlay, setTextOverlay] = useState<TextOverlayConfig>({
    enabled: false,
    text: "",
    position_y_percent: 14,
    font_size: 42,
    text_color: "#FFFFFF",
    bg_color: "#E11D48",
    style: "pill",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isDownloadingVideo, setIsDownloadingVideo] = useState(false);
  const [isLiveCapturing, setIsLiveCapturing] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isApplyingAiMagic, setIsApplyingAiMagic] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [isDraggingHand, setIsDraggingHand] = useState(false);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    startPanX: number;
    startPanY: number;
    moved: boolean;
  } | null>(null);

  // Listen for live stage video capture events so the player seeks to start, unmutes, and hides HUD
  useEffect(() => {
    const onPrepareLive = (e: Event) => {
      const custom = e as CustomEvent<{ recording: boolean; startTime?: number }>;
      if (custom.detail?.recording) {
        setIsLiveCapturing(true);
        setIsMuted(false);
        setCurrentTime(0);
        setSeekRequestTime(0);
        setIsPlaying(true);
      } else {
        setIsLiveCapturing(false);
      }
    };
    window.addEventListener("kinetic:prepare-live-record", onPrepareLive);
    return () => {
      window.removeEventListener("kinetic:prepare-live-record", onPrepareLive);
    };
  }, []);

  // Sync local editor state when switching clips
  useEffect(() => {
    if (!activeClip) return;
    setTitle(activeClip.title);
    setStartTime(activeClip.start_time);
    setEndTime(activeClip.end_time);
    setFramingMode(activeClip.framing_mode || "auto");
    setVideoQuality(activeClip.video_quality || "1080p_balanced");
    setBackgroundFill(activeClip.background_fill || "blur");
    setSubtitlesEnabled(activeClip.subtitles_enabled ?? true);
    setSubtitleLanguage(activeClip.subtitle_language || "auto");
    setStyleConfig({
      preset: activeClip.subtitle_style_json?.preset || "word_highlight",
      font_family: activeClip.subtitle_style_json?.font_family || "Hind Siliguri",
      font_size: activeClip.subtitle_style_json?.font_size ?? 58,
      text_color: activeClip.subtitle_style_json?.text_color || "#FFFFFF",
      highlight_color: activeClip.subtitle_style_json?.highlight_color || "#FACC15",
      secondary_color: activeClip.subtitle_style_json?.secondary_color || "#22D3EE",
      stroke_color: activeClip.subtitle_style_json?.stroke_color || "#09090B",
      stroke_width: activeClip.subtitle_style_json?.stroke_width ?? 5,
      background_enabled: activeClip.subtitle_style_json?.background_enabled ?? false,
      background_color: activeClip.subtitle_style_json?.background_color || "#09090B",
      background_opacity: activeClip.subtitle_style_json?.background_opacity ?? 0.72,
      position_y_percent: activeClip.subtitle_style_json?.position_y_percent ?? 76,
      animation_style: activeClip.subtitle_style_json?.animation_style || "pop",
      uppercase: activeClip.subtitle_style_json?.uppercase ?? false,
      words_per_line: activeClip.subtitle_style_json?.words_per_line ?? 4,
    });
    setSegments(activeClip.subtitle_segments_json || []);
    setTextOverlay({
      enabled: activeClip.text_overlay_json?.enabled ?? false,
      text: activeClip.text_overlay_json?.text || "",
      position_y_percent: activeClip.text_overlay_json?.position_y_percent ?? 14,
      font_size: activeClip.text_overlay_json?.font_size ?? 42,
      text_color: activeClip.text_overlay_json?.text_color || "#FFFFFF",
      bg_color: activeClip.text_overlay_json?.bg_color || "#E11D48",
      style: activeClip.text_overlay_json?.style || "pill",
      progress_bar_enabled:
        activeClip.text_overlay_json?.progress_bar_enabled ?? true,
      progress_bar_color:
        activeClip.text_overlay_json?.progress_bar_color || "#FACC15",
      watermark_enabled:
        activeClip.text_overlay_json?.watermark_enabled ?? false,
      watermark_text:
        activeClip.text_overlay_json?.watermark_text || "@MyChannel",
      cta_sticker_enabled:
        activeClip.text_overlay_json?.cta_sticker_enabled ?? true,
      cta_sticker_text:
        activeClip.text_overlay_json?.cta_sticker_text ||
        "🔔 ফলো ও সাবস্ক্রাইব করুন",
      auto_zoom_enabled:
        activeClip.text_overlay_json?.auto_zoom_enabled ?? true,
      bgm_mood: activeClip.text_overlay_json?.bgm_mood || "none",
      bgm_volume: activeClip.text_overlay_json?.bgm_volume ?? 0.25,
      camera_pan_mode:
        activeClip.text_overlay_json?.camera_pan_mode || "auto_track",
      camera_pan_x: activeClip.text_overlay_json?.camera_pan_x ?? 0,
      camera_pan_y: activeClip.text_overlay_json?.camera_pan_y ?? 0,
      show_tracking_hud:
        activeClip.text_overlay_json?.show_tracking_hud ?? true,
      canvas_aspect_ratio:
        activeClip.text_overlay_json?.canvas_aspect_ratio || "9:16",
      canvas_zoom: activeClip.text_overlay_json?.canvas_zoom ?? 1,
      canvas_align_y: activeClip.text_overlay_json?.canvas_align_y || "center",
      canvas_fit_mode: activeClip.text_overlay_json?.canvas_fit_mode || "fill",
    });
    setCurrentTime(0);
    setSeekRequestTime(0);
    setVideoLoadFailed(false);
    setIsPlaying(true);
  }, [activeClip?.id]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (v && activeClip?.video_url && !videoLoadFailed) {
      if (v.paused) {
        v.play().catch(() => {});
        setIsPlaying(true);
      } else {
        v.pause();
        setIsPlaying(false);
      }
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleSaveAndRender = async (reRender: boolean = true) => {
    if (!activeClip) return;
    setIsSaving(true);
    setStatusBanner("পরিবর্তনগুলো সেভ করা হচ্ছে (Saving your clip changes)...");
    try {
      const updatedClip = await updateClipSettings(activeClip.id, {
        title,
        start_time: startTime,
        end_time: endTime,
        framing_mode: framingMode,
        video_quality: videoQuality,
        background_fill: backgroundFill,
        subtitles_enabled: subtitlesEnabled,
        subtitle_language: subtitleLanguage,
        subtitle_style: styleConfig,
        subtitle_segments: segments,
        text_overlay: textOverlay,
        re_render: reRender,
      });
      const nextClips = clips.map((c) => (c.id === updatedClip.id ? updatedClip : c));
      setClips(nextClips);
      onProjectUpdated({ ...project, clips: nextClips });
      setStatusBanner("✓ সফলভাবে সেভ হয়েছে! (Saved successfully)");
      setTimeout(() => setStatusBanner(null), 3000);
      return updatedClip;
    } catch (err: unknown) {
      setStatusBanner(err instanceof Error ? err.message : "Failed to save clip");
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadVideo = async (
    mode: "auto" | "live_capture" | "raw_mp4" = "auto"
  ) => {
    if (!activeClip || isDownloadingVideo) return;
    setIsDownloadingVideo(true);
    try {
      const saved = await handleSaveAndRender(true);
      const clipToExport: ClipItem = saved || {
        ...activeClip,
        video_id: effectiveYoutubeId || activeClip.video_id,
        title,
        start_time: startTime,
        end_time: endTime,
        duration: Math.max(1, +(endTime - startTime).toFixed(1)),
        framing_mode: framingMode,
        video_quality: videoQuality,
        background_fill: backgroundFill,
        subtitles_enabled: subtitlesEnabled,
        subtitle_language: subtitleLanguage,
        subtitle_style_json: styleConfig,
        subtitle_segments_json: segments,
        text_overlay_json: textOverlay,
      };
      await downloadClipVideoFile(
        clipToExport,
        (msg) => {
          setStatusBanner(msg);
        },
        mode
      );
      setTimeout(() => setStatusBanner(null), 4000);
    } catch (err: unknown) {
      setStatusBanner(
        err instanceof Error ? err.message : "ভিডিও ডাউনলোড করতে সমস্যা হয়েছে"
      );
    } finally {
      setIsDownloadingVideo(false);
    }
  };

  const handleGeminiAiMagic = async () => {
    if (!activeClip) return;
    setIsApplyingAiMagic(true);
    setStatusBanner("✨ Gemini AI সেরা সাবটাইটেল স্টাইল, রঙ ও বাংলা/English ক্যাপশন সেট করছে...");
    try {
      const updatedClip = await applyGeminiAiMagic(
        activeClip.id,
        subtitleLanguage
      );
      const nextClips = clips.map((c) =>
        c.id === updatedClip.id ? updatedClip : c
      );
      setClips(nextClips);
      onProjectUpdated({ ...project, clips: nextClips });
      setSubtitlesEnabled(true);
      if (updatedClip.subtitle_style_json) {
        setStyleConfig((prev) => ({
          ...prev,
          ...updatedClip.subtitle_style_json,
        }));
      }
      if (updatedClip.text_overlay_json) {
        setTextOverlay((prev) => ({
          ...prev,
          ...updatedClip.text_overlay_json,
        }));
      }
      if (updatedClip.subtitle_segments_json) {
        setSegments(updatedClip.subtitle_segments_json);
      }
      setStatusBanner("✨ Gemini AI অটো-ডিজাইন সফলভাবে প্রয়োগ হয়েছে!");
      setTimeout(() => setStatusBanner(null), 3500);
    } catch (err: unknown) {
      setStatusBanner(
        err instanceof Error ? err.message : "Failed to apply Gemini AI design"
      );
    } finally {
      setIsApplyingAiMagic(false);
    }
  };

  const handleGenerateViralKit = async () => {
    if (!activeClip) return;
    setIsGeneratingViralKit(true);
    setStatusBanner("🚀 Gemini AI ভাইরাল টাইটেল, ক্যাপশন ও হ্যাশট্যাগ তৈরি করছে...");
    try {
      const updatedClip = await generateGeminiViralKit(activeClip.id);
      const nextClips = clips.map((c) =>
        c.id === updatedClip.id ? updatedClip : c
      );
      setClips(nextClips);
      onProjectUpdated({ ...project, clips: nextClips });
      setStatusBanner("✓ নতুন ভাইরাল টাইটেল, ক্যাপশন ও হ্যাশট্যাগ তৈরি হয়েছে!");
      setTimeout(() => setStatusBanner(null), 3500);
    } catch (err: unknown) {
      setStatusBanner(
        err instanceof Error ? err.message : "Failed to generate viral kit"
      );
    } finally {
      setIsGeneratingViralKit(false);
    }
  };

  const handleAutoEmojiSubtitles = async () => {
    if (!activeClip) return;
    setIsAddingEmojis(true);
    setStatusBanner("🔥 সাবটাইটেলে অটোমেটিক আকর্ষণীয় ইমোজি যুক্ত করা হচ্ছে...");
    try {
      const updatedClip = await applyAutoEmojiSubtitles(activeClip.id);
      const nextClips = clips.map((c) =>
        c.id === updatedClip.id ? updatedClip : c
      );
      setClips(nextClips);
      onProjectUpdated({ ...project, clips: nextClips });
      setSegments(updatedClip.subtitle_segments_json || []);
      setStatusBanner("🔥 সাবটাইটেলে ইমোজি যুক্ত হয়েছে!");
      setTimeout(() => setStatusBanner(null), 3000);
    } catch (err: unknown) {
      setStatusBanner(
        err instanceof Error ? err.message : "Failed to add emojis"
      );
    } finally {
      setIsAddingEmojis(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedLabel(label);
    setTimeout(() => setCopiedLabel(null), 2000);
  };

  const handleTranslateSubtitles = async (
    targetLang: "bn" | "en" | "banglish"
  ) => {
    if (!activeClip) return;
    setIsTranslating(true);
    const langLabel =
      targetLang === "bn"
        ? "বাংলা"
        : targetLang === "banglish"
        ? "Banglish"
        : "English";
    setStatusBanner(
      `🌐 Gemini AI সবগুলো সাবটাইটেল ${langLabel} ভাষায় অনুবাদ করছে...`
    );
    try {
      const updatedClip = await translateClipSubtitles(
        activeClip.id,
        targetLang
      );
      const nextClips = clips.map((c) =>
        c.id === updatedClip.id ? updatedClip : c
      );
      setClips(nextClips);
      onProjectUpdated({ ...project, clips: nextClips });
      setSegments(updatedClip.subtitle_segments_json || []);
      setSubtitleLanguage(updatedClip.subtitle_language);
      setStatusBanner(`✓ সবগুলো সাবটাইটেল ${langLabel} ভাষায় অনুবাদ হয়েছে!`);
      setTimeout(() => setStatusBanner(null), 3500);
    } catch (err: unknown) {
      setStatusBanner(
        err instanceof Error ? err.message : "Translation failed"
      );
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSpeakVoiceover = (textToSpeak: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("আপনার ব্রাউজারে অটো ভয়েসওভার সাপোর্ট করছে না।");
      return;
    }
    window.speechSynthesis.cancel();
    if (isSpeakingHook) {
      setIsSpeakingHook(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    const hasBangla = /[\u0980-\u09FF]/.test(textToSpeak);
    utter.lang = hasBangla ? "bn-BD" : "en-US";
    utter.rate = 1.02;
    utter.pitch = 1.05;
    utter.onend = () => setIsSpeakingHook(false);
    utter.onerror = () => setIsSpeakingHook(false);
    setIsSpeakingHook(true);
    window.speechSynthesis.speak(utter);
  };

  const handleDownloadSrtFile = () => {
    const srtContent = segments
      .map((s, idx) => {
        const fmt = (sec: number) => {
          const hrs = Math.floor(sec / 3600);
          const mins = Math.floor((sec % 3600) / 60);
          const secs = Math.floor(sec % 60);
          const ms = Math.round((sec % 1) * 1000);
          return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(
            2,
            "0"
          )}:${String(secs).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
        };
        return `${idx + 1}\n${fmt(s.start)} --> ${fmt(s.end)}\n${s.text}\n`;
      })
      .join("\n");
    const blob = new Blob([srtContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(title || "clip").replace(/[^a-z0-9]/gi, "_").slice(0, 35)}.srt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Web Audio API Procedural Background Music Synthesizer
  useEffect(() => {
    const mood = textOverlay.bgm_mood || "none";
    if (!isPlaying || isMuted || mood === "none" || typeof window === "undefined") {
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const vol = Math.max(0.02, Math.min(0.6, (textOverlay.bgm_volume ?? 0.25) * 0.25));
    const notesByMood: Record<string, number[]> = {
      phonk: [110, 130.81, 146.83, 130.81, 98, 110],
      cinematic: [65.41, 73.42, 82.41, 73.42],
      lofi: [220, 261.63, 329.63, 293.66],
      tech: [196, 246.94, 293.66, 392],
    };
    const notes = notesByMood[mood] || notesByMood.lofi;
    let step = 0;

    const interval = setInterval(() => {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = mood === "phonk" ? "sawtooth" : mood === "cinematic" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(notes[step % notes.length], ctx.currentTime);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.44);
      step++;
    }, mood === "phonk" ? 380 : 520);

    return () => {
      clearInterval(interval);
      ctx.close().catch(() => {});
    };
  }, [isPlaying, isMuted, textOverlay.bgm_mood, textOverlay.bgm_volume]);

  const handleRegenerateClip = async () => {
    if (!activeClip) return;
    setIsRegenerating(true);
    setStatusBanner("ভিডিওর নতুন একটি আকর্ষণীয় অংশ খোঁজা হচ্ছে...");
    try {
      const updatedClip = await regenerateSingleClip(
        activeClip.id,
        Math.max(10, endTime - startTime)
      );
      const nextClips = clips.map((c) => (c.id === updatedClip.id ? updatedClip : c));
      setClips(nextClips);
      onProjectUpdated({ ...project, clips: nextClips });
      setStartTime(updatedClip.start_time);
      setEndTime(updatedClip.end_time);
      setSegments(updatedClip.subtitle_segments_json || []);
      setStatusBanner("✓ নতুন অংশ থেকে ক্লিপ তৈরি হয়েছে!");
      setTimeout(() => setStatusBanner(null), 3500);
    } catch (err: unknown) {
      setStatusBanner(err instanceof Error ? err.message : "Failed to regenerate clip");
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleDeleteClip = async (clipId: string) => {
    if (clips.length <= 1) {
      alert("কমপক্ষে একটি ক্লিপ রাখতে হবে।");
      return;
    }
    try {
      await deleteClipById(clipId);
      const remaining = clips.filter((c) => c.id !== clipId);
      setClips(remaining);
      if (selectedClipId === clipId && remaining[0]) {
        setSelectedClipId(remaining[0].id);
      }
      onProjectUpdated({ ...project, clips: remaining });
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete clip");
    }
  };

  // Compute active subtitle segment & active word chunk for live 60fps overlay preview
  const liveSubtitleRender = useMemo(() => {
    if (!subtitlesEnabled || !segments.length) return null;
    const seg = segments.find(
      (s) => currentTime >= s.start && currentTime < s.end
    );
    if (!seg) return null;

    let primaryText = seg.text;
    if (subtitleLanguage === "bn" && seg.text_bn) primaryText = seg.text_bn;
    else if (subtitleLanguage === "en" && seg.text_en) primaryText = seg.text_en;
    else if (subtitleLanguage === "bn_en") primaryText = seg.text_bn || seg.text;

    const secondaryLine =
      subtitleLanguage === "bn_en"
        ? seg.text_en && seg.text_en !== primaryText
          ? seg.text_en
          : null
        : null;

    const words = primaryText
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w, idx, arr) => {
        const dur = Math.max(0.2, seg.end - seg.start);
        const step = dur / Math.max(1, arr.length);
        return {
          word: w,
          start: +(seg.start + idx * step).toFixed(3),
          end: +(seg.start + (idx + 1) * step).toFixed(3),
        };
      });

    const wordsPerLine = Math.max(2, Math.min(6, styleConfig.words_per_line || 3));
    let activeChunk = words.slice(0, wordsPerLine);
    let chunkIndex = 0;

    for (let i = 0; i < words.length; i += wordsPerLine) {
      const slice = words.slice(i, i + wordsPerLine);
      if (
        slice.length > 0 &&
        currentTime >= slice[0].start &&
        currentTime <= slice[slice.length - 1].end + 0.05
      ) {
        activeChunk = slice;
        chunkIndex = i;
        break;
      }
    }

    return {
      chunk: activeChunk,
      chunkIndex,
      secondaryLine,
    };
  }, [
    subtitlesEnabled,
    segments,
    currentTime,
    subtitleLanguage,
    styleConfig.words_per_line,
  ]);

  if (!activeClip) return null;

  const clipDuration = Math.max(1, +(endTime - startTime).toFixed(1));

  return (
    <div className="fixed inset-0 z-[70] flex flex-col w-full max-w-full bg-zinc-50 dark:bg-obsidian-950 text-zinc-900 dark:text-zinc-100 overflow-x-hidden overflow-y-hidden">
      {/* TOP BAR — Mobile & Desktop Friendly */}
      <header className="px-3 sm:px-6 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 shrink-0 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors shrink-0"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">ব্যাকে</span>
            <span className="hidden sm:inline">ব্যাকে যান (Back)</span>
          </button>

          {/* Editable Clip Title on Desktop */}
          <div className="hidden md:flex items-center gap-2 min-w-0 flex-1 max-w-md mx-4">
            <Edit3 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-sm font-bold bg-transparent border-b border-zinc-300 dark:border-zinc-700 focus:border-amber-500 focus:outline-none truncate py-0.5"
              placeholder="Clip title..."
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSaveAndRender(true)}
              disabled={isSaving}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-sm transition-all disabled:opacity-50 shrink-0"
            >
              {isSaving ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4 stroke-[2.5]" />
              )}
              <span className="sm:hidden">সেভ</span><span className="hidden sm:inline">সেভ করুন (Save)</span>
            </button>

            {isLiveCapturing ? (
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("kinetic:stop-live-record"))
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-red-600 hover:bg-red-500 text-white shadow-sm animate-pulse transition-all"
              >
                <span className="w-2.5 h-2.5 rounded-sm bg-white" />
                <span>⏹️ এখনই সেভ ও ডাউনলোড করুন</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleDownloadVideo("auto")}
                  disabled={isDownloadingVideo}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-sm transition-all disabled:opacity-50 shrink-0"
                >
                  {isDownloadingVideo ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>
                    {isDownloadingVideo ? "ভিডিও তৈরি হচ্ছে..." : "ডাউনলোড"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadVideo("raw_mp4")}
                  disabled={isDownloadingVideo}
                  title="সরাসরি আসল MP4 ভিডিও ফাইল ডাউনলোড"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-zinc-950 shadow-sm transition-all disabled:opacity-50"
                >
                  <span>⚡ সরাসরি MP4</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadVideo("live_capture")}
                  disabled={isDownloadingVideo}
                  title="লাইভ চলমান ভিডিও ও অডিও ক্যাপচার ডাউনলোড"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-sm transition-all disabled:opacity-50"
                >
                  <span>🎥 চলমান ভিডিও রেকর্ড</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* EASY CLIP SWITCHER BAR — Switch between Clip #1, Clip #2, Clip #3, Clip #4 with 1 tap! */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-[11px] font-semibold text-zinc-400 shrink-0">
            ক্লিপ পরিবর্তন করুন:
          </span>
          {clips.map((c, idx) => {
            const isSelected = c.id === activeClip.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedClipId(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 border transition-all ${
                  isSelected
                    ? "bg-amber-500 text-zinc-950 border-amber-500 shadow-sm"
                    : "bg-zinc-100 dark:bg-obsidian-850 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50"
                }`}
              >
                <span>ক্লিপ #{idx + 1}</span>
                <span className="text-[10px] font-mono opacity-80">
                  ({formatSeconds(c.start_time)}–{formatSeconds(c.end_time)})
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Status Toast */}
      {statusBanner && (
        <div className="bg-emerald-500/15 border-b border-emerald-500/30 px-4 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-3 shrink-0">
          <span className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            {statusBanner}
          </span>
          <div className="flex items-center gap-3">
            {isLiveCapturing && (
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("kinetic:stop-live-record"))
                }
                className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold hover:bg-red-500"
              >
                ⏹️ রেকর্ডিং শেষ করে সেভ করুন
              </button>
            )}
            <button onClick={() => setStatusBanner(null)} className="underline">
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}

      {/* MAIN RESPONSIVE BODY: Stacked on Mobile, Side-by-Side on Desktop */}
      <div className="flex-1 flex flex-col lg:grid lg:grid-cols-12 min-h-0 overflow-y-auto lg:overflow-hidden">
        {/* VIDEO PREVIEW AREA (Top on Mobile, Left/Center 6 cols on Desktop) */}
        <main className="lg:col-span-6 flex flex-col items-center justify-start p-3 sm:p-4 bg-zinc-100 dark:bg-obsidian-950 shrink-0 lg:min-h-0 lg:overflow-y-auto">
          {/* Dynamic Multi-Ratio Canvas Frame — Supports Direct Hand/Finger Dragging to Lock Fixed Position! */}
          <div
            id="clip-canvas-stage"
            onPointerDown={(e) => {
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore
              }
              dragStartRef.current = {
                x: e.clientX,
                y: e.clientY,
                startPanX: textOverlay.camera_pan_x ?? 0,
                startPanY: textOverlay.camera_pan_y ?? 0,
                moved: false,
              };
            }}
            onPointerMove={(e) => {
              if (!dragStartRef.current) return;
              const dx = e.clientX - dragStartRef.current.x;
              const dy = e.clientY - dragStartRef.current.y;
              if (!dragStartRef.current.moved && Math.hypot(dx, dy) < 6) {
                return;
              }
              dragStartRef.current.moved = true;
              if (!isDraggingHand) setIsDraggingHand(true);
              const nextPanX = Math.max(
                -34,
                Math.min(34, Math.round(dragStartRef.current.startPanX - dx * 0.22))
              );
              const nextPanY = Math.max(
                -25,
                Math.min(25, Math.round(dragStartRef.current.startPanY + dy * 0.16))
              );
              setTextOverlay((prev) => ({
                ...prev,
                camera_pan_mode: "custom",
                camera_pan_x: nextPanX,
                camera_pan_y: nextPanY,
              }));
            }}
            onPointerUp={() => {
              const wasMoved = dragStartRef.current?.moved;
              dragStartRef.current = null;
              setIsDraggingHand(false);
              if (!wasMoved) {
                togglePlay();
              }
            }}
            onPointerCancel={() => {
              dragStartRef.current = null;
              setIsDraggingHand(false);
            }}
            className={`relative shrink-0 touch-none ${
              isLiveCapturing
                ? textOverlay.canvas_aspect_ratio === "1:1"
                  ? "h-[82vh] aspect-square"
                  : textOverlay.canvas_aspect_ratio === "4:5"
                  ? "h-[82vh] aspect-[4/5]"
                  : textOverlay.canvas_aspect_ratio === "16:9"
                  ? "w-[90vw] max-w-[1280px] aspect-video"
                  : textOverlay.canvas_aspect_ratio === "3:4"
                  ? "h-[82vh] aspect-[3/4]"
                  : textOverlay.canvas_aspect_ratio === "4:3"
                  ? "h-[82vh] aspect-[4/3]"
                  : "h-[84vh] aspect-[9/16]"
                : textOverlay.canvas_aspect_ratio === "1:1"
                ? "w-[290px] sm:w-[360px] lg:w-[400px] aspect-square"
                : textOverlay.canvas_aspect_ratio === "4:5"
                ? "w-[275px] sm:w-[330px] lg:w-[355px] aspect-[4/5]"
                : textOverlay.canvas_aspect_ratio === "16:9"
                ? "w-full max-w-[480px] lg:max-w-[540px] aspect-video"
                : textOverlay.canvas_aspect_ratio === "3:4"
                ? "w-[275px] sm:w-[330px] lg:w-[350px] aspect-[3/4]"
                : textOverlay.canvas_aspect_ratio === "4:3"
                ? "w-full max-w-[440px] lg:max-w-[480px] aspect-[4/3]"
                : "w-[255px] sm:w-[295px] lg:w-[315px] aspect-[9/16]"
            } ${
              isLiveCapturing ? "rounded-none border-0" : "rounded-2xl border-2"
            } overflow-hidden bg-black shadow-2xl ${
              isDraggingHand
                ? "border-amber-400 cursor-grabbing"
                : "border-zinc-800 cursor-grab"
            } flex items-center justify-center select-none transition-all duration-300`}
          >
            <div
              className={`w-full h-full transition-transform duration-700 ease-out ${
                textOverlay.auto_zoom_enabled &&
                (textOverlay.camera_pan_mode || "auto_track") === "auto_track" &&
                Math.floor(currentTime / 3.5) % 2 === 1
                  ? "scale-[1.06]"
                  : "scale-100"
              }`}
            >
              {effectiveYoutubeId ? (
                <YouTubeVerticalPlayer
                  videoId={effectiveYoutubeId}
                  startTime={startTime}
                  endTime={endTime}
                  isPlaying={isPlaying}
                  isMuted={isMuted}
                  seekRequestTime={seekRequestTime}
                  framingMode={framingMode}
                  backgroundFill={backgroundFill}
                  thumbnailUrl={activeClip.thumbnail_url || project.thumbnail_url}
                  cameraPanMode={textOverlay.camera_pan_mode || "auto_track"}
                  cameraPanX={textOverlay.camera_pan_x ?? 0}
                  cameraPanY={textOverlay.camera_pan_y ?? 0}
                  isDraggingHand={isDraggingHand}
                  showTrackingHud={
                    !isLiveCapturing && (textOverlay.show_tracking_hud ?? true)
                  }
                  canvasAspectRatio={textOverlay.canvas_aspect_ratio || "9:16"}
                  canvasZoom={textOverlay.canvas_zoom ?? 1}
                  canvasAlignY={textOverlay.canvas_align_y || "center"}
                  canvasFitMode={textOverlay.canvas_fit_mode || "fill"}
                  segments={segments}
                  onTimeUpdate={setCurrentTime}
                  onPlayStateChange={setIsPlaying}
                />
              ) : activeClip.video_url && !videoLoadFailed ? (
                <video
                  ref={videoRef}
                  key={activeClip.video_url}
                  src={activeClip.video_url}
                  poster={activeClip.thumbnail_url || undefined}
                  muted={isMuted}
                  playsInline
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  onError={() => setVideoLoadFailed(true)}
                  style={{
                    transform: `translateX(${-(textOverlay.camera_pan_x ?? 0)}%) translateY(${
                      (textOverlay.canvas_align_y === "top"
                        ? -12
                        : textOverlay.canvas_align_y === "bottom"
                        ? 12
                        : 0) + (textOverlay.camera_pan_y ?? 0)
                    }%) scale(${textOverlay.canvas_zoom ?? 1})`,
                  }}
                  className={`w-full h-full ${
                    isDraggingHand ? "transition-none" : "transition-transform duration-300"
                  } ${
                    textOverlay.canvas_fit_mode === "fit"
                      ? "object-contain"
                      : "object-cover"
                  }`}
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-center text-zinc-400">
                  <RefreshCw className="w-8 h-8 animate-spin text-amber-500 mb-3" />
                  <p className="text-sm font-medium text-white">ভিডিও লোড হচ্ছে...</p>
                </div>
              )}
            </div>

            {/* Channel Watermark Badge */}
            {textOverlay.watermark_enabled && textOverlay.watermark_text && (
              <div className="absolute top-3 left-3 z-20 pointer-events-none px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-[10px] font-bold text-white/90">
                {textOverlay.watermark_text}
              </div>
            )}

            {/* Animated CTA Subscribe / Follow Sticker */}
            {textOverlay.cta_sticker_enabled && textOverlay.cta_sticker_text && (
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                <div className="px-2.5 py-0.5 rounded-full bg-red-600/90 text-white text-[10px] font-extrabold shadow-md border border-white/25 whitespace-nowrap">
                  {textOverlay.cta_sticker_text}
                </div>
              </div>
            )}

            {/* Glowing Viral Progress Bar at Bottom */}
            {textOverlay.progress_bar_enabled && (
              <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/20 z-30 pointer-events-none">
                <div
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, (currentTime / clipDuration) * 100)
                    )}%`,
                    backgroundColor:
                      textOverlay.progress_bar_color ||
                      styleConfig.highlight_color ||
                      "#FACC15",
                  }}
                  className="h-full transition-all duration-100 shadow-[0_0_10px_#FACC15]"
                />
              </div>
            )}

            {/* Top Hook Banner Preview */}
            {textOverlay.enabled && textOverlay.text && (
              <div
                style={{ top: `${Math.min(22, textOverlay.position_y_percent)}%` }}
                className="absolute left-3 right-3 flex justify-center pointer-events-none z-20"
              >
                <div
                  style={{
                    backgroundColor: textOverlay.bg_color,
                    color: textOverlay.text_color,
                    fontSize: `${Math.max(
                      11,
                      Math.min(16, Math.round(textOverlay.font_size * 0.34))
                    )}px`,
                    fontFamily: styleConfig.font_family,
                  }}
                  className="px-3 py-1 rounded-xl font-extrabold shadow-lg text-center border border-white/20 max-w-[92%] line-clamp-2 leading-tight"
                >
                  {textOverlay.text}
                </div>
              </div>
            )}

            {/* Live Animated Subtitles Overlay */}
            {subtitlesEnabled && liveSubtitleRender && (
              <div
                style={{
                  top: `${
                    textOverlay.canvas_aspect_ratio === "1:1" ||
                    textOverlay.canvas_aspect_ratio === "16:9" ||
                    textOverlay.canvas_aspect_ratio === "4:3"
                      ? Math.min(72, styleConfig.position_y_percent)
                      : styleConfig.position_y_percent
                  }%`,
                  fontFamily: styleConfig.font_family,
                }}
                className="absolute left-2.5 right-2.5 -translate-y-1/2 flex flex-col items-center justify-center text-center pointer-events-none z-20 px-2"
              >
                <div
                  style={{
                    backgroundColor: styleConfig.background_enabled
                      ? `${styleConfig.background_color}${Math.round(
                          styleConfig.background_opacity * 255
                        )
                          .toString(16)
                          .padStart(2, "0")}`
                      : "transparent",
                    fontSize: `${Math.max(
                      14,
                      Math.round(styleConfig.font_size * 0.4)
                    )}px`,
                    textTransform: styleConfig.uppercase ? "uppercase" : "none",
                  }}
                  className="px-3 py-1 rounded-xl font-black leading-snug flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5"
                >
                  {liveSubtitleRender.chunk.map((w, idx) => {
                    const isActive =
                      currentTime >= w.start - 0.05 && currentTime <= w.end + 0.08;
                    let activeWordColor = styleConfig.highlight_color;
                    if (styleConfig.preset === "colorful_animated") {
                      activeWordColor =
                        COLORFUL_CYCLE[
                          (liveSubtitleRender.chunkIndex + idx) % COLORFUL_CYCLE.length
                        ];
                    }
                    const color = isActive ? activeWordColor : styleConfig.text_color;
                    const scaleClass =
                      isActive && styleConfig.animation_style === "pop"
                        ? "scale-110 -translate-y-0.5"
                        : "scale-100";

                    return (
                      <span
                        key={`${w.word}-${idx}`}
                        style={{
                          color,
                          WebkitTextStroke: `${Math.max(
                            1,
                            Math.round(styleConfig.stroke_width * 0.35)
                          )}px ${styleConfig.stroke_color}`,
                          paintOrder: "stroke fill",
                          textShadow: "0 2px 8px rgba(0,0,0,0.7)",
                        }}
                        className={`inline-block transition-transform duration-75 ${scaleClass}`}
                      >
                        {w.word}
                      </span>
                    );
                  })}
                </div>

                {liveSubtitleRender.secondaryLine && (
                  <div
                    style={{
                      color: styleConfig.secondary_color,
                      fontSize: `${Math.max(
                        11,
                        Math.round(styleConfig.font_size * 0.26)
                      )}px`,
                      textShadow: "0 2px 6px rgba(0,0,0,0.85)",
                    }}
                    className="mt-1 px-2.5 py-0.5 rounded bg-black/70 font-semibold"
                  >
                    {liveSubtitleRender.secondaryLine}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Simple Player Scrubber Bar */}
          <div className="w-full max-w-md shrink-0 mt-3 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 flex items-center gap-3 shadow-sm">
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 flex items-center justify-center transition-colors shrink-0 shadow-sm"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </button>

            <div className="flex-1">
              <input
                type="range"
                min={0}
                max={clipDuration}
                step={0.05}
                value={Math.min(clipDuration, currentTime)}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setCurrentTime(val);
                  setSeekRequestTime(val);
                  if (videoRef.current) videoRef.current.currentTime = val;
                }}
                className="w-full accent-amber-500 cursor-pointer h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg"
              />
              <div className="flex justify-between text-[11px] font-mono text-zinc-500 mt-1">
                <span>
                  {formatSeconds(startTime)} থেকে {formatSeconds(endTime)}
                </span>
                <span className="font-bold text-amber-500">{clipDuration} সেকেন্ড</span>
              </div>
            </div>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-red-400" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* INSHOT / CAPCUT STYLE "CANVAS" VIDEO SIZE, ZOOM & ALIGNMENT PANEL (Matches User Screenshot) */}
          <div className="w-full max-w-md shrink-0 mt-2.5 px-3.5 py-3 rounded-2xl bg-zinc-900 text-white border border-zinc-800 space-y-3 shadow-xl">
            {/* Row 1: "Canvas" Title + Checkmark */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <span className="text-[11px] font-medium text-zinc-400">
                Pinch / Slide to zoom ({Math.round((textOverlay.canvas_zoom ?? 1) * 100)}%)
              </span>
              <span className="text-sm font-bold tracking-wide text-white">
                Canvas
              </span>
              <button
                type="button"
                onClick={() => handleSaveAndRender(true)}
                title="Save Canvas Size"
                className="p-1 rounded-lg hover:bg-zinc-800 text-white transition-colors"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Row 2: Align Top (↑), Align Bottom (↓), Smooth Zoom Slider, and Fit/Fill Toggle (⛶) */}
            <div className="flex items-center gap-3 px-1">
              {/* Align Top Button */}
              <button
                type="button"
                onClick={() =>
                  setTextOverlay({
                    ...textOverlay,
                    canvas_align_y:
                      textOverlay.canvas_align_y === "top" ? "center" : "top",
                  })
                }
                title="উপরে অ্যালাইন করুন (Align Top)"
                className={`p-1.5 rounded-lg transition-colors ${
                  textOverlay.canvas_align_y === "top"
                    ? "bg-white text-zinc-950"
                    : "text-zinc-300 hover:bg-zinc-800"
                }`}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="4" x2="19" y2="4" />
                  <line x1="12" y1="9" x2="12" y2="20" />
                  <polyline points="8 13 12 9 16 13" />
                </svg>
              </button>

              {/* Align Bottom Button */}
              <button
                type="button"
                onClick={() =>
                  setTextOverlay({
                    ...textOverlay,
                    canvas_align_y:
                      textOverlay.canvas_align_y === "bottom" ? "center" : "bottom",
                  })
                }
                title="নিচে অ্যালাইন করুন (Align Bottom)"
                className={`p-1.5 rounded-lg transition-colors ${
                  textOverlay.canvas_align_y === "bottom"
                    ? "bg-white text-zinc-950"
                    : "text-zinc-300 hover:bg-zinc-800"
                }`}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="4" x2="12" y2="15" />
                  <polyline points="8 11 12 15 16 11" />
                  <line x1="5" y1="20" x2="19" y2="20" />
                </svg>
              </button>

              {/* Smooth Zoom Slider */}
              <div className="flex-1 flex items-center px-1">
                <input
                  type="range"
                  min={0.5}
                  max={2.2}
                  step={0.05}
                  value={textOverlay.canvas_zoom ?? 1}
                  onChange={(e) =>
                    setTextOverlay({
                      ...textOverlay,
                      canvas_zoom: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-white h-1 bg-zinc-700 rounded-lg cursor-pointer"
                />
              </div>

              {/* Fit / Fill 4-Corner Toggle Button */}
              <button
                type="button"
                onClick={() =>
                  setTextOverlay({
                    ...textOverlay,
                    canvas_fit_mode:
                      textOverlay.canvas_fit_mode === "fit" ? "fill" : "fit",
                    canvas_zoom: 1,
                    canvas_align_y: "center",
                  })
                }
                title="ফিট / ফিল টগল (Fit / Fill Canvas)"
                className={`p-1.5 rounded-lg transition-colors ${
                  textOverlay.canvas_fit_mode === "fit"
                    ? "bg-white text-zinc-950"
                    : "text-zinc-300 hover:bg-zinc-800"
                }`}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 9V5a1 1 0 0 1 1-1h4" />
                  <path d="M20 9V5a1 1 0 0 0-1-1h-4" />
                  <path d="M4 15v4a1 1 0 0 0 1 1h4" />
                  <path d="M20 15v4a1 1 0 0 1-1 1h-4" />
                </svg>
              </button>
            </div>

            {/* Row 3: Proportional Canvas Video Size Cards (1:1, 4:5, 9:16 Reels, 16:9 YouTube, 9:16 TikTok, 3:4, 4:3) */}
            <div className="flex items-end justify-between gap-2 overflow-x-auto pt-1 pb-0.5 no-scrollbar">
              {[
                {
                  id: "1:1",
                  label: "1:1",
                  heightClass: "h-14 w-14",
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                    </svg>
                  ),
                },
                {
                  id: "4:5",
                  label: "4:5",
                  heightClass: "h-16 w-14",
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                    </svg>
                  ),
                },
                {
                  id: "9:16",
                  label: "9:16",
                  heightClass: "h-20 w-14",
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="3" />
                      <line x1="3" y1="8" x2="21" y2="8" />
                      <polygon points="10 12 15 14.5 10 17 10 12" fill="currentColor" />
                    </svg>
                  ),
                },
                {
                  id: "16:9",
                  label: "16:9",
                  heightClass: "h-12 w-16",
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M21.8 8.001a2.75 2.75 0 0 0-1.94-1.94C18.14 5.6 12 5.6 12 5.6s-6.14 0-7.86.46a2.75 2.75 0 0 0-1.94 1.94A28.8 28.8 0 0 0 1.74 12c0 1.38.15 2.73.46 4a2.75 2.75 0 0 0 1.94 1.94c1.72.46 7.86.46 7.86.46s6.14 0 7.86-.46a2.75 2.75 0 0 0 1.94-1.94c.31-1.27.46-2.62.46-4 0-1.38-.15-2.73-.46-4ZM9.95 15.02V8.98L15.2 12l-5.25 3.02Z" />
                    </svg>
                  ),
                },
                {
                  id: "9:16_tiktok",
                  label: "9:16",
                  heightClass: "h-20 w-14",
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
                    </svg>
                  ),
                },
                {
                  id: "3:4",
                  label: "3:4",
                  heightClass: "h-16 w-14",
                  icon: null,
                },
                {
                  id: "4:3",
                  label: "4:3",
                  heightClass: "h-12 w-14",
                  icon: null,
                },
              ].map((ratio) => {
                const isSelected =
                  (textOverlay.canvas_aspect_ratio || "9:16") === ratio.id;
                return (
                  <button
                    key={ratio.id}
                    type="button"
                    onClick={() =>
                      setTextOverlay({
                        ...textOverlay,
                        canvas_aspect_ratio:
                          ratio.id as TextOverlayConfig["canvas_aspect_ratio"],
                      })
                    }
                    className={`${ratio.heightClass} shrink-0 rounded-lg flex flex-col items-center justify-center gap-1 text-[11px] font-extrabold transition-all ${
                      isSelected
                        ? "bg-white text-zinc-950 shadow-md scale-[1.03]"
                        : "bg-zinc-800/90 text-zinc-200 hover:bg-zinc-700"
                    }`}
                  >
                    {ratio.icon}
                    <span>{ratio.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AUTO MOVE + HAND FIXED MOVE BAR right below video */}
          <div className="w-full max-w-md shrink-0 mt-2 mb-4 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-amber-500 flex items-center gap-1">
                🎯 ক্যামেরা মুভমেন্ট: অটো মুভ অথবা হাত দিয়ে ফিক্সড করুন
              </span>
              <span className="text-[10px] font-mono text-emerald-500">
                {(textOverlay.camera_pan_mode || "auto_track") === "auto_track"
                  ? "🤖 Auto Move চালু"
                  : "✋ Fixed লক করা"}
              </span>
            </div>

            {/* 2 Primary Mode Buttons: Auto Move vs Hand Fixed Move */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setTextOverlay({
                    ...textOverlay,
                    camera_pan_mode: "auto_track",
                    camera_pan_x: 0,
                    camera_pan_y: 0,
                  })
                }
                className={`py-2 px-2.5 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1.5 transition-all ${
                  (textOverlay.camera_pan_mode || "auto_track") === "auto_track"
                    ? "border-amber-500 bg-amber-500 text-zinc-950 shadow-sm"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-obsidian-950 text-zinc-600 dark:text-zinc-300"
                }`}
              >
                <span>🤖 অটো মুভ (Auto Move)</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setTextOverlay({
                    ...textOverlay,
                    camera_pan_mode: "custom",
                  })
                }
                className={`py-2 px-2.5 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1.5 transition-all ${
                  (textOverlay.camera_pan_mode || "auto_track") !== "auto_track"
                    ? "border-emerald-500 bg-emerald-500 text-zinc-950 shadow-sm"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-obsidian-950 text-zinc-600 dark:text-zinc-300"
                }`}
              >
                <span>✋ হাত দিয়ে ফিক্সড (Fixed)</span>
              </button>
            </div>

            {/* Hand Slide / Drag Fixed Position Bar (Slide left/right or drag directly on video screen!) */}
            <div className="px-2.5 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                <span>✋ ভিডিওর ওপর আঙুল দিয়ে টানুন বা স্লাইডার সরিয়ে ফিক্সড করুন:</span>
                <span className="font-mono text-amber-500">
                  {textOverlay.camera_pan_x || 0}%
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-zinc-400">⬅️ বাম</span>
                <input
                  type="range"
                  min={-34}
                  max={34}
                  step={1}
                  value={textOverlay.camera_pan_x ?? 0}
                  onChange={(e) =>
                    setTextOverlay({
                      ...textOverlay,
                      camera_pan_mode: "custom",
                      camera_pan_x: parseInt(e.target.value, 10),
                    })
                  }
                  className="flex-1 accent-emerald-500 h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg cursor-pointer"
                />
                <span className="text-[10px] font-bold text-zinc-400">ডান ➡️</span>
              </div>
            </div>

            {/* Quick 1-Tap Fixed Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                { id: "left", label: "⬅️ বামে ফিক্সড", panX: -32 },
                { id: "center", label: "🎯 মাঝে ফিক্সড", panX: 0 },
                { id: "right", label: "➡️ ডানে ফিক্সড", panX: 32 },
                { id: "full_frame", label: "🖼️ পুরা ফ্রেম", panX: 0 },
              ].map((m) => {
                const isActive =
                  (textOverlay.camera_pan_mode || "auto_track") === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setTextOverlay({
                        ...textOverlay,
                        camera_pan_mode:
                          m.id as TextOverlayConfig["camera_pan_mode"],
                        camera_pan_x: m.panX,
                        camera_pan_y: 0,
                      })
                    }
                    className={`py-1.5 px-1.5 rounded-xl text-[10px] font-extrabold border transition-all ${
                      isActive
                        ? "border-emerald-500 bg-emerald-500/20 text-emerald-500 shadow-sm"
                        : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-obsidian-950 text-zinc-600 dark:text-zinc-300"
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        </main>

        {/* EASY 4-TAB EDITOR PANEL (Bottom on Mobile, Right 6 cols on Desktop) */}
        <aside className="lg:col-span-6 border-t lg:border-t-0 lg:border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 flex flex-col lg:min-h-0">
          {/* 5 Big Touch-Friendly Tabs */}
          <div className="flex overflow-x-auto no-scrollbar sm:grid sm:grid-cols-5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-obsidian-950/60 shrink-0">
            <button
              onClick={() => setActiveTab("style")}
              className={`py-2.5 px-2.5 sm:px-1.5 flex-shrink-0 sm:flex-shrink flex flex-col sm:flex-row items-center justify-center gap-1 text-[11px] sm:text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === "style"
                  ? "border-amber-500 text-amber-600 dark:text-amber-400 bg-white dark:bg-obsidian-900"
                  : "border-transparent text-zinc-500"
              }`}
            >
              <Type className="w-4 h-4" />
              <span>সাবটাইটেল স্টাইল</span>
            </button>

            <button
              onClick={() => setActiveTab("viral")}
              className={`py-2.5 px-2.5 sm:px-1.5 flex-shrink-0 sm:flex-shrink flex flex-col sm:flex-row items-center justify-center gap-1 text-[11px] sm:text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === "viral"
                  ? "border-amber-500 text-amber-600 dark:text-amber-400 bg-white dark:bg-obsidian-900"
                  : "border-transparent text-zinc-500"
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>🚀 ভাইরাল কিট</span>
            </button>

            <button
              onClick={() => setActiveTab("trim")}
              className={`py-2.5 px-2.5 sm:px-1.5 flex-shrink-0 sm:flex-shrink flex flex-col sm:flex-row items-center justify-center gap-1 text-[11px] sm:text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === "trim"
                  ? "border-amber-500 text-amber-600 dark:text-amber-400 bg-white dark:bg-obsidian-900"
                  : "border-transparent text-zinc-500"
              }`}
            >
              <Scissors className="w-4 h-4" />
              <span>টাইম ও কাটছাঁট</span>
            </button>

            <button
              onClick={() => setActiveTab("text")}
              className={`py-2.5 px-2.5 sm:px-1.5 flex-shrink-0 sm:flex-shrink flex flex-col sm:flex-row items-center justify-center gap-1 text-[11px] sm:text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === "text"
                  ? "border-amber-500 text-amber-600 dark:text-amber-400 bg-white dark:bg-obsidian-900"
                  : "border-transparent text-zinc-500"
              }`}
            >
              <Edit3 className="w-4 h-4" />
              <span>লেখা পরিবর্তন</span>
            </button>

            <button
              onClick={() => setActiveTab("frame")}
              className={`py-2.5 px-2.5 sm:px-1.5 flex-shrink-0 sm:flex-shrink flex flex-col sm:flex-row items-center justify-center gap-1 text-[11px] sm:text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === "frame"
                  ? "border-amber-500 text-amber-600 dark:text-amber-400 bg-white dark:bg-obsidian-900"
                  : "border-transparent text-zinc-500"
              }`}
            >
              <Crop className="w-4 h-4" />
              <span>ফ্রেম ও সাইজ</span>
            </button>
          </div>

          {/* Scrollable Tab Controls */}
          <div className="flex-1 lg:overflow-y-auto p-4 sm:p-6 space-y-6">
            {/* TAB 1: SUBTITLE STYLE & COLORS */}
            {activeTab === "style" && (
              <div className="space-y-5">
                {/* GEMINI AI 1-CLICK AUTO DESIGN BANNER */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-cyan-500/15 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5 text-amber-500">
                      <Sparkles className="w-4 h-4" />
                      <span>✨ Gemini AI অটো-ডিজাইন (AI Magic Subtitle &amp; Style)</span>
                    </div>
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-0.5">
                      এক ক্লিকে এই ক্লিপের জন্য সেরা অ্যানিমেটেড সাবটাইটেল ডিজাইন, হাইলাইট রঙ এবং উপরের হেডলাইন সেট করুন।
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={handleGeminiAiMagic}
                      disabled={isApplyingAiMagic}
                      className="px-3.5 py-2.5 rounded-xl text-xs font-extrabold bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-md flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      {isApplyingAiMagic ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      <span>AI অটো-ডিজাইন</span>
                    </button>

                    <button
                      onClick={handleAutoEmojiSubtitles}
                      disabled={isAddingEmojis}
                      className="px-3.5 py-2.5 rounded-xl text-xs font-extrabold bg-purple-500 hover:bg-purple-400 text-white shadow-md flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      <span>🔥 অটো-ইমোজি সাবটাইটেল</span>
                    </button>
                  </div>
                </div>

                {/* Turn Subtitles On/Off */}
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800">
                  <div>
                    <div className="text-sm font-bold">সাবটাইটেল (Subtitles)</div>
                    <div className="text-xs text-zinc-500">
                      ভিডিওর ওপর অ্যানিমেটেড লেখা চালু বা বন্ধ করুন
                    </div>
                  </div>
                  <button
                    onClick={() => setSubtitlesEnabled(!subtitlesEnabled)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                      subtitlesEnabled
                        ? "bg-amber-500 text-zinc-950"
                        : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"
                    }`}
                  >
                    {subtitlesEnabled ? "✓ চালু আছে (ON)" : "বন্ধ আছে (OFF)"}
                  </button>
                </div>

                {/* Language Mode */}
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-2">
                    সাবটাইটেলের ভাষা (Subtitle Language)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: "auto", label: "অটো (Auto)" },
                      { id: "bn", label: "বাংলা" },
                      { id: "en", label: "English" },
                      { id: "bn_en", label: "বাংলা + English" },
                    ].map((lang) => (
                      <button
                        key={lang.id}
                        onClick={() =>
                          setSubtitleLanguage(lang.id as ClipItem["subtitle_language"])
                        }
                        className={`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition-all ${
                          subtitleLanguage === lang.id
                            ? "border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                            : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-obsidian-850"
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 6 Visual Style Cards */}
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-2">
                    অ্যানিমেশন স্টাইল বেছে নিন (Choose Caption Style)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {SUBTITLE_PRESETS.map((p) => {
                      const active = styleConfig.preset === p.id;
                      return (
                        <button
                          key={p.id}
                          onClick={() =>
                            setStyleConfig((prev) => ({
                              ...prev,
                              ...p.defaults,
                              preset: p.id,
                            }))
                          }
                          className={`p-3 rounded-2xl border text-left transition-all ${
                            active
                              ? "border-amber-500 bg-amber-500/10 ring-1 ring-amber-500"
                              : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-obsidian-850"
                          }`}
                        >
                          <div
                            className={`${p.previewBg} ${p.previewText} rounded-lg py-1.5 px-2 text-center font-black text-xs mb-2 tracking-wide`}
                          >
                            {p.name}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold">{p.name}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800">
                              {p.badge}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Highlight & Text Colors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-zinc-500">
                        হাইলাইট রঙ (Highlight Color)
                      </span>
                      <input
                        type="color"
                        value={styleConfig.highlight_color}
                        onChange={(e) =>
                          setStyleConfig({
                            ...styleConfig,
                            highlight_color: e.target.value,
                          })
                        }
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                      />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {COLOR_SWATCHES.map((sw) => (
                        <button
                          key={`hl-${sw.hex}`}
                          onClick={() =>
                            setStyleConfig({ ...styleConfig, highlight_color: sw.hex })
                          }
                          style={{ backgroundColor: sw.hex }}
                          className={`w-7 h-7 rounded-full border-2 transition-transform ${
                            styleConfig.highlight_color.toUpperCase() === sw.hex
                              ? "border-amber-500 scale-110 shadow-md"
                              : "border-zinc-300 dark:border-zinc-700"
                          }`}
                          title={sw.name}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-zinc-500">
                        সাধারণ লেখার রঙ (Text Color)
                      </span>
                      <input
                        type="color"
                        value={styleConfig.text_color}
                        onChange={(e) =>
                          setStyleConfig({ ...styleConfig, text_color: e.target.value })
                        }
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                      />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {COLOR_SWATCHES.map((sw) => (
                        <button
                          key={`txt-${sw.hex}`}
                          onClick={() =>
                            setStyleConfig({ ...styleConfig, text_color: sw.hex })
                          }
                          style={{ backgroundColor: sw.hex }}
                          className={`w-7 h-7 rounded-full border-2 transition-transform ${
                            styleConfig.text_color.toUpperCase() === sw.hex
                              ? "border-amber-500 scale-110 shadow-md"
                              : "border-zinc-300 dark:border-zinc-700"
                          }`}
                          title={sw.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Font Size, Vertical Position & Font Family */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-zinc-500">লেখার আকার (Font Size)</span>
                      <span className="font-mono text-amber-500">
                        {styleConfig.font_size}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={36}
                      max={86}
                      value={styleConfig.font_size}
                      onChange={(e) =>
                        setStyleConfig({
                          ...styleConfig,
                          font_size: parseInt(e.target.value, 10),
                        })
                      }
                      className="w-full accent-amber-500 h-2"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-zinc-500">উপরে / নিচে পজিশন (Position)</span>
                      <span className="font-mono text-amber-500">
                        {styleConfig.position_y_percent}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={88}
                      value={styleConfig.position_y_percent}
                      onChange={(e) =>
                        setStyleConfig({
                          ...styleConfig,
                          position_y_percent: parseInt(e.target.value, 10),
                        })
                      }
                      className="w-full accent-amber-500 h-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 mb-1">
                      ফন্ট (Font Family)
                    </label>
                    <select
                      value={styleConfig.font_family}
                      onChange={(e) =>
                        setStyleConfig({ ...styleConfig, font_family: e.target.value })
                      }
                      className="w-full px-3 py-2.5 rounded-xl text-xs font-medium bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800"
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-4 pt-5">
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={styleConfig.background_enabled}
                        onChange={(e) =>
                          setStyleConfig({
                            ...styleConfig,
                            background_enabled: e.target.checked,
                          })
                        }
                        className="w-4 h-4 rounded accent-amber-500"
                      />
                      <span>পেছনে কালো বক্স (Box)</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: GEMINI AI VIRAL SOCIAL KIT (Titles, Description, Hashtags, Hook Script) */}
            {activeTab === "viral" && (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-emerald-500/15 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold text-amber-500 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>🚀 Gemini AI ভাইরাল সোশ্যাল মিডিয়া কিট</span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5">
                      YouTube Shorts, Facebook Reels এবং TikTok-এ আপলোড করার জন্য রেডিমেড ভাইরাল টাইটেল, ক্যাপশন এবং হ্যাশট্যাগ।
                    </p>
                  </div>
                  <button
                    onClick={handleGenerateViralKit}
                    disabled={isGeneratingViralKit}
                    className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-md flex items-center justify-center gap-1.5 shrink-0 transition-all disabled:opacity-50"
                  >
                    {isGeneratingViralKit ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span>নতুন AI টাইটেল ও ট্যাগ জেনারেট করুন</span>
                  </button>
                </div>

                {copiedLabel && (
                  <div className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-500">
                    ✓ {copiedLabel} কপি হয়েছে! এখন যেকোনো জায়গায় পেস্ট করতে পারবেন।
                  </div>
                )}

                {/* 1. 3 Viral Titles */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                  <div className="text-xs font-bold text-zinc-500">
                    🔥 ৩টি ভাইরাল টাইটেল আইডিয়া (Viral Shorts/Reels Titles)
                  </div>
                  {(
                    activeClip.viral_kit_json?.viral_titles || [
                      `🔥 ${activeClip.title} — শেষ পর্যন্ত দেখুন!`,
                      `😱 ৯৯% মানুষ এই বিষয়টি জানে না!`,
                      `💡 মাত্র ${Math.round(clipDuration)} সেকেন্ডে জেনে নিন আসল রহস্য!`,
                    ]
                  ).map((vTitle, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-bold">{vTitle}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => {
                            setTitle(vTitle);
                            setStatusBanner("✓ ক্লিপের টাইটেল আপডেট করা হয়েছে!");
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/15 text-amber-500 hover:bg-amber-500/25"
                        >
                          ব্যবহার করুন
                        </button>
                        <button
                          onClick={() => copyToClipboard(vTitle, "টাইটেল")}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200"
                        >
                          📋 কপি
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 2. Ready-to-Post Social Caption */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-500">
                      📝 রেডিমেড পোস্ট ক্যাপশন ও ডেসক্রিপশন (Facebook / YouTube)
                    </span>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          activeClip.viral_kit_json?.social_caption ||
                            activeClip.hook_text,
                          "পোস্ট ক্যাপশন"
                        )
                      }
                      className="px-3 py-1 rounded-lg text-xs font-bold bg-amber-500 text-zinc-950"
                    >
                      📋 ক্যাপশন কপি করুন
                    </button>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs whitespace-pre-line leading-relaxed">
                    {activeClip.viral_kit_json?.social_caption ||
                      `🔥 "${activeClip.hook_text}"\n\nভিডিওটি ভালো লাগলে লাইক দিন ও শেয়ার করুন! 👇✨`}
                  </div>
                </div>

                {/* 3. Viral Hashtags Pack */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-500">
                      #️⃣ ট্রেন্ডিং ভাইরাল হ্যাশট্যাগ (Viral Hashtags)
                    </span>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          (
                            activeClip.viral_kit_json?.hashtags || [
                              "#Shorts",
                              "#BanglaShorts",
                              "#ViralVideo",
                              "#ReelsBD",
                              "#TikTokBD",
                            ]
                          ).join(" "),
                          "সবগুলো হ্যাশট্যাগ"
                        )
                      }
                      className="px-3 py-1 rounded-lg text-xs font-bold bg-emerald-500 text-zinc-950"
                    >
                      📋 সব ট্যাগ কপি করুন
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      activeClip.viral_kit_json?.hashtags || [
                        "#Shorts",
                        "#ViralShorts",
                        "#BanglaShorts",
                        "#ReelsBD",
                        "#TikTokBD",
                        "#Trending",
                        "#ViralVideo",
                        "#FYP",
                        "#YouTubeShorts",
                      ]
                    ).map((tag, idx) => (
                      <span
                        key={idx}
                        onClick={() => copyToClipboard(tag, tag)}
                        className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-amber-600 dark:text-amber-400 cursor-pointer hover:border-amber-500"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 4. AI 3-Second Opening Hook / Voiceover Script + Speak Aloud */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-bold text-zinc-500">
                      🎙️ প্রথম ৩ সেকেন্ডের AI ওপেনিং ভয়েসওভার স্ক্রিপ্ট
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() =>
                          handleSpeakVoiceover(
                            activeClip.viral_kit_json?.voiceover_hook ||
                              activeClip.hook_text
                          )
                        }
                        className="px-3 py-1 rounded-lg text-xs font-extrabold bg-purple-500 text-white flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>
                          {isSpeakingHook
                            ? "■ ভয়েস থামান"
                            : "🔊 AI ভয়েসওভার শুনুন"}
                        </span>
                      </button>
                      <button
                        onClick={() =>
                          copyToClipboard(
                            activeClip.viral_kit_json?.voiceover_hook ||
                              activeClip.hook_text,
                            "হুক স্ক্রিপ্ট"
                          )
                        }
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-zinc-200 dark:bg-zinc-800"
                      >
                        📋 কপি
                      </button>
                    </div>
                  </div>
                  <p className="text-xs font-medium text-zinc-700 dark:text-zinc-200 italic">
                    &ldquo;
                    {activeClip.viral_kit_json?.voiceover_hook ||
                      `আপনি কি জানেন? ${activeClip.hook_text} — শেষ পর্যন্ত দেখুন!`}
                    &rdquo;
                  </p>
                </div>

                {/* 5. OpusClip-Style 5-Metric AI Virality Radar & Retention Graph */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-amber-500">
                      📊 AI ভাইরালিটি অ্যানালিটিক্স ও রিটেনশন গ্রাফ (Virality Score: {activeClip.overall_score}%)
                    </span>
                    <button
                      onClick={handleDownloadSrtFile}
                      className="px-3 py-1 rounded-lg text-xs font-bold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                    >
                      📥 .SRT সাবটাইটেল ডাউনলোড
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { label: "🪝 Hook Power", score: activeClip.hook_score || 95 },
                      {
                        label: "💬 Conversation",
                        score: activeClip.conversation_score || 90,
                      },
                      {
                        label: "❤️ Emotion",
                        score: activeClip.emotion_info_score || 92,
                      },
                      {
                        label: "📖 Storytelling",
                        score: activeClip.storytelling_score || 91,
                      },
                    ].map((m) => (
                      <div
                        key={m.label}
                        className="p-2.5 rounded-xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700"
                      >
                        <div className="text-[11px] text-zinc-500">{m.label}</div>
                        <div className="text-sm font-black text-emerald-500 mt-0.5">
                          {m.score}/100
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Retention Curve Sparkline */}
                  <div>
                    <div className="text-[11px] text-zinc-500 mb-1">
                      📈 দর্শক ধরে রাখার সম্ভাব্য গ্রাফ (Audience Retention Curve):
                    </div>
                    <div className="flex items-end gap-1 h-12 pt-2 px-2 rounded-xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700">
                      {[98, 95, 92, 94, 89, 91, 96, 93, 90, 94, 97, 95].map(
                        (val, i) => (
                          <div
                            key={i}
                            style={{ height: `${val}%` }}
                            className="flex-1 rounded-t bg-gradient-to-t from-amber-500 to-emerald-400 opacity-85"
                            title={`Retention: ${val}%`}
                          />
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: EASY START & END TIME TRIMMING */}
            {activeTab === "trim" && (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-1">
                  <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    ক্লিপের শুরুর এবং শেষের সময় পরিবর্তন করুন
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300">
                    নিচের বাটনগুলোতে চাপ দিয়ে খুব সহজেই ক্লিপটি কোথায় শুরু হবে এবং কোথায় শেষ হবে তা ঠিক করুন।
                  </p>
                </div>

                {/* Start Time Card */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-amber-500" />
                      শুরুর সময় (Start Time)
                    </span>
                    <span className="font-mono text-sm font-bold text-amber-500">
                      {formatSeconds(startTime)} ({startTime}s)
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    <button
                      onClick={() => setStartTime(Math.max(0, +(startTime - 5).toFixed(1)))}
                      className="py-2 rounded-xl text-xs font-bold bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 hover:border-amber-500"
                    >
                      -5s
                    </button>
                    <button
                      onClick={() => setStartTime(Math.max(0, +(startTime - 1).toFixed(1)))}
                      className="py-2 rounded-xl text-xs font-bold bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 hover:border-amber-500"
                    >
                      -1s
                    </button>
                    <input
                      type="number"
                      step="0.5"
                      value={startTime}
                      onChange={(e) =>
                        setStartTime(Math.max(0, parseFloat(e.target.value) || 0))
                      }
                      className="text-center font-mono text-xs font-bold rounded-xl bg-white dark:bg-obsidian-900 border border-amber-500"
                    />
                    <button
                      onClick={() =>
                        setStartTime(Math.min(endTime - 3, +(startTime + 1).toFixed(1)))
                      }
                      className="py-2 rounded-xl text-xs font-bold bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 hover:border-amber-500"
                    >
                      +1s
                    </button>
                    <button
                      onClick={() =>
                        setStartTime(Math.min(endTime - 3, +(startTime + 5).toFixed(1)))
                      }
                      className="py-2 rounded-xl text-xs font-bold bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 hover:border-amber-500"
                    >
                      +5s
                    </button>
                  </div>
                </div>

                {/* End Time Card */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-emerald-500" />
                      শেষের সময় (End Time)
                    </span>
                    <span className="font-mono text-sm font-bold text-emerald-500">
                      {formatSeconds(endTime)} ({endTime}s)
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    <button
                      onClick={() =>
                        setEndTime(Math.max(startTime + 3, +(endTime - 5).toFixed(1)))
                      }
                      className="py-2 rounded-xl text-xs font-bold bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 hover:border-amber-500"
                    >
                      -5s
                    </button>
                    <button
                      onClick={() =>
                        setEndTime(Math.max(startTime + 3, +(endTime - 1).toFixed(1)))
                      }
                      className="py-2 rounded-xl text-xs font-bold bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 hover:border-amber-500"
                    >
                      -1s
                    </button>
                    <input
                      type="number"
                      step="0.5"
                      value={endTime}
                      onChange={(e) =>
                        setEndTime(
                          Math.max(startTime + 3, parseFloat(e.target.value) || 15)
                        )
                      }
                      className="text-center font-mono text-xs font-bold rounded-xl bg-white dark:bg-obsidian-900 border border-emerald-500"
                    />
                    <button
                      onClick={() => setEndTime(+(endTime + 1).toFixed(1))}
                      className="py-2 rounded-xl text-xs font-bold bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 hover:border-amber-500"
                    >
                      +1s
                    </button>
                    <button
                      onClick={() => setEndTime(+(endTime + 5).toFixed(1))}
                      className="py-2 rounded-xl text-xs font-bold bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 hover:border-amber-500"
                    >
                      +5s
                    </button>
                  </div>
                </div>

                {/* Regenerate & Delete Clip Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={handleRegenerateClip}
                    disabled={isRegenerating}
                    className="flex-1 py-3 px-4 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-700 hover:border-amber-500 flex items-center justify-center gap-2 transition-colors"
                  >
                    <RotateCcw
                      className={`w-4 h-4 text-amber-500 ${
                        isRegenerating ? "animate-spin" : ""
                      }`}
                    />
                    <span>ভিডিওর অন্য অংশ থেকে ক্লিপ নিন (Regenerate)</span>
                  </button>

                  <button
                    onClick={() => handleDeleteClip(activeClip.id)}
                    className="py-3 px-4 rounded-xl text-xs font-bold bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20 flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>ডিলিট ক্লিপ</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: SUBTITLE TEXT & TOP HOOK BANNER EDITOR */}
            {activeTab === "text" && (
              <div className="space-y-5">
                {/* Top Hook Banner Input */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-cyan-500/10 border border-amber-500/35 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-extrabold text-amber-500 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>🌐 Gemini AI লাইভ সাবটাইটেল অনুবাদক (1-Click AI Translator)</span>
                    </span>
                    <button
                      onClick={handleAutoEmojiSubtitles}
                      disabled={isAddingEmojis}
                      className="px-3 py-1 rounded-lg text-xs font-bold bg-purple-500 text-white"
                    >
                      🔥 অটো-ইমোজি যোগ করুন
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleTranslateSubtitles("bn")}
                      disabled={isTranslating}
                      className="py-2 px-3 rounded-xl text-xs font-extrabold bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-sm disabled:opacity-50"
                    >
                      🇧🇩 বাংলায় অনুবাদ
                    </button>
                    <button
                      onClick={() => handleTranslateSubtitles("en")}
                      disabled={isTranslating}
                      className="py-2 px-3 rounded-xl text-xs font-extrabold bg-cyan-500 hover:bg-cyan-400 text-zinc-950 shadow-sm disabled:opacity-50"
                    >
                      🇺🇸 English অনুবাদ
                    </button>
                    <button
                      onClick={() => handleTranslateSubtitles("banglish")}
                      disabled={isTranslating}
                      className="py-2 px-3 rounded-xl text-xs font-extrabold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-sm disabled:opacity-50"
                    >
                      🔤 Banglish অনুবাদ
                    </button>
                  </div>
                </div>

                {/* Top Hook Banner Input */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-amber-500" />
                      ভিডিওর উপরে হেডলাইন ব্যানার (Top Hook Text)
                    </label>
                    <input
                      type="checkbox"
                      checked={textOverlay.enabled}
                      onChange={(e) =>
                        setTextOverlay({ ...textOverlay, enabled: e.target.checked })
                      }
                      className="w-4 h-4 rounded accent-amber-500"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="যেমন: শেষ পর্যন্ত দেখুন অবাক হয়ে যাবেন..."
                    value={textOverlay.text}
                    onChange={(e) =>
                      setTextOverlay({
                        ...textOverlay,
                        text: e.target.value,
                        enabled: e.target.value.length > 0 ? true : textOverlay.enabled,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Subtitle Lines List */}
                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-zinc-500">
                    সাবটাইটেলের লেখা পরিবর্তন করুন ({segments.length} লাইন)
                  </div>
                  {segments.map((seg, idx) => (
                    <div
                      key={seg.id || idx}
                      className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                        <button
                          onClick={() => {
                            setCurrentTime(seg.start);
                            setSeekRequestTime(seg.start);
                            if (videoRef.current) videoRef.current.currentTime = seg.start;
                          }}
                          className="text-amber-500 font-bold hover:underline"
                        >
                          ▶ {formatSeconds(seg.start)} – {formatSeconds(seg.end)}
                        </button>
                        <button
                          onClick={() =>
                            setSegments(segments.filter((_, sIdx) => sIdx !== idx))
                          }
                          className="text-zinc-400 hover:text-red-500"
                        >
                          মুছে ফেলুন
                        </button>
                      </div>

                      <textarea
                        rows={2}
                        value={seg.text}
                        onChange={(e) => {
                          const newText = e.target.value;
                          const next = [...segments];
                          const wordsRaw = newText.trim().split(/\s+/).filter(Boolean);
                          const dur = Math.max(0.2, seg.end - seg.start);
                          const step = dur / Math.max(1, wordsRaw.length);
                          next[idx] = {
                            ...seg,
                            text: newText,
                            words: wordsRaw.map((w, wIdx) => ({
                              word: w,
                              start: +(seg.start + wIdx * step).toFixed(3),
                              end: +(seg.start + (wIdx + 1) * step).toFixed(3),
                            })),
                          };
                          setSegments(next);
                        }}
                        className="w-full p-2.5 rounded-xl text-xs bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: CANVAS VIDEO SIZES, 9:16 VERTICAL FRAMING & QUALITY */}
            {activeTab === "frame" && (
              <div className="space-y-5">
                {/* Canvas Aspect Ratio & Zoom Selector inside Frame Tab */}
                <div className="p-4 rounded-2xl bg-zinc-900 text-white border border-zinc-800 space-y-3.5 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-amber-400">
                      📐 ক্যানভাস ভিডিও সাইজ ও জুম (Canvas Video Ratios)
                    </span>
                    <span className="text-[11px] font-mono text-zinc-300">
                      সাইজ: {textOverlay.canvas_aspect_ratio === "9:16_tiktok" ? "9:16 TikTok" : textOverlay.canvas_aspect_ratio || "9:16"} • জুম: {Math.round((textOverlay.canvas_zoom ?? 1) * 100)}%
                    </span>
                  </div>

                  {/* Alignment & Zoom Bar */}
                  <div className="flex items-center gap-3 bg-zinc-950/70 px-3 py-2 rounded-xl border border-zinc-800">
                    <button
                      type="button"
                      onClick={() =>
                        setTextOverlay({
                          ...textOverlay,
                          canvas_align_y:
                            textOverlay.canvas_align_y === "top" ? "center" : "top",
                        })
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                        textOverlay.canvas_align_y === "top"
                          ? "bg-white text-zinc-950"
                          : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                      }`}
                    >
                      <span>⬆️ উপরে</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setTextOverlay({
                          ...textOverlay,
                          canvas_align_y:
                            textOverlay.canvas_align_y === "bottom"
                              ? "center"
                              : "bottom",
                        })
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                        textOverlay.canvas_align_y === "bottom"
                          ? "bg-white text-zinc-950"
                          : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                      }`}
                    >
                      <span>⬇️ নিচে</span>
                    </button>

                    <input
                      type="range"
                      min={0.5}
                      max={2.2}
                      step={0.05}
                      value={textOverlay.canvas_zoom ?? 1}
                      onChange={(e) =>
                        setTextOverlay({
                          ...textOverlay,
                          canvas_zoom: parseFloat(e.target.value),
                        })
                      }
                      className="flex-1 accent-white h-1.5 bg-zinc-700 rounded-lg cursor-pointer"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setTextOverlay({
                          ...textOverlay,
                          canvas_fit_mode:
                            textOverlay.canvas_fit_mode === "fit" ? "fill" : "fit",
                          canvas_zoom: 1,
                          canvas_align_y: "center",
                        })
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        textOverlay.canvas_fit_mode === "fit"
                          ? "bg-white text-zinc-950"
                          : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                      }`}
                    >
                      ⛶ {textOverlay.canvas_fit_mode === "fit" ? "Fit" : "Fill"}
                    </button>
                  </div>

                  {/* 7 Canvas Size Cards */}
                  <div className="flex items-end justify-between gap-2 overflow-x-auto pt-1 pb-1">
                    {[
                      { id: "1:1", label: "1:1", sub: "Insta", h: "h-14 w-14" },
                      { id: "4:5", label: "4:5", sub: "Portrait", h: "h-16 w-14" },
                      { id: "9:16", label: "9:16", sub: "Reels", h: "h-20 w-14" },
                      { id: "16:9", label: "16:9", sub: "YouTube", h: "h-12 w-16" },
                      { id: "9:16_tiktok", label: "9:16", sub: "TikTok", h: "h-20 w-14" },
                      { id: "3:4", label: "3:4", sub: "Ratio", h: "h-16 w-14" },
                      { id: "4:3", label: "4:3", sub: "Classic", h: "h-12 w-14" },
                    ].map((r) => {
                      const active =
                        (textOverlay.canvas_aspect_ratio || "9:16") === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() =>
                            setTextOverlay({
                              ...textOverlay,
                              canvas_aspect_ratio:
                                r.id as TextOverlayConfig["canvas_aspect_ratio"],
                            })
                          }
                          className={`${r.h} shrink-0 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all ${
                            active
                              ? "bg-white text-zinc-950 font-black shadow-lg scale-105"
                              : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700 font-bold"
                          }`}
                        >
                          <span className="text-xs">{r.label}</span>
                          <span className="text-[9px] opacity-75">{r.sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-2">
                    ৯:১৬ ভার্টিক্যাল সাইজ ও ফ্রেমিং (Vertical Framing)
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      {
                        id: "auto",
                        name: "Auto Speaker Crop",
                        desc: "ফুল স্ক্রিন ৯:১৬ (বক্তাকে মাঝখানে রাখবে)",
                      },
                      {
                        id: "face_tracking",
                        name: "Face Tracking",
                        desc: "বক্তার মুখ ট্র্যাক করে ৯:১৬ ফ্রেম করবে",
                      },
                      {
                        id: "center",
                        name: "Center Crop",
                        desc: "ভিডিওর ঠিক মাঝখান থেকে ৯:১৬ কাটবে",
                      },
                      {
                        id: "original",
                        name: "Full 16:9 + Blur",
                        desc: "পুরো ভিডিও দেখাবে এবং পেছনে ব্লার থাকবে",
                      },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() =>
                          setFramingMode(mode.id as ClipItem["framing_mode"])
                        }
                        className={`p-3.5 rounded-2xl border text-left transition-all ${
                          framingMode === mode.id
                            ? "border-amber-500 bg-amber-500/10 ring-1 ring-amber-500"
                            : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-obsidian-850"
                        }`}
                      >
                        <div className="text-xs font-bold">{mode.name}</div>
                        <div className="text-[11px] text-zinc-500 mt-1">{mode.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-2">
                    ভিডিও কোয়ালিটি (Export Quality)
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      {
                        id: "1080p_high",
                        label: "1080p Full HD (1080 × 1920 — সর্বোচ্চ কোয়ালিটি)",
                      },
                      {
                        id: "1080p_balanced",
                        label: "1080p Social Ready (TikTok / Reels / Shorts এর জন্য সেরা)",
                      },
                      {
                        id: "720p_fast",
                        label: "720p Fast (দ্রুত ডাউনলোড ও কম মেগাবাইট)",
                      },
                    ].map((q) => (
                      <button
                        key={q.id}
                        onClick={() =>
                          setVideoQuality(q.id as ClipItem["video_quality"])
                        }
                        className={`p-3 rounded-xl text-xs font-bold border text-left flex items-center justify-between ${
                          videoQuality === q.id
                            ? "border-amber-500 bg-amber-500/10 text-amber-500"
                            : "border-zinc-200 dark:border-zinc-800"
                        }`}
                      >
                        <span>{q.label}</span>
                        {videoQuality === q.id && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* NEW: PRO STUDIO OVERLAYS & VIRAL BGM MIXER */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200 dark:border-zinc-800 space-y-4">
                  <div className="text-xs font-extrabold text-amber-500 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>🎬 প্রো স্টুডিও ইফেক্টস ও ভাইরাল ওভারলে (Pro Studio Effects)</span>
                  </div>

                  {/* Manual Left-to-Right Camera Pan Slider */}
                  <div className="p-3 rounded-xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>🎥 ম্যানুয়াল ক্যামেরা পজিশন স্লাইডার (বাম ⬅️ ↔ ➡️ ডান)</span>
                      <span className="font-mono text-amber-500">
                        {textOverlay.camera_pan_mode === "auto_track"
                          ? "🤖 AI Auto-Moving"
                          : `${textOverlay.camera_pan_x || 0}%`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-34}
                      max={34}
                      step={1}
                      value={textOverlay.camera_pan_x ?? 0}
                      onChange={(e) =>
                        setTextOverlay({
                          ...textOverlay,
                          camera_pan_mode: "custom",
                          camera_pan_x: parseInt(e.target.value, 10),
                        })
                      }
                      className="w-full accent-amber-500 h-2 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-zinc-500">
                      <span>⬅️ একদম বামে (-34%)</span>
                      <button
                        type="button"
                        onClick={() =>
                          setTextOverlay({
                            ...textOverlay,
                            camera_pan_mode: "auto_track",
                            camera_pan_x: 0,
                          })
                        }
                        className="text-amber-500 font-bold underline"
                      >
                        🤖 আবার AI অটো-মুভ চালু করুন
                      </button>
                      <span>একদম ডানে (+34%) ➡️</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 cursor-pointer">
                      <span className="text-xs font-bold">
                        🔍 অটো ডায়নামিক জুম (Auto Punch-In Zoom)
                      </span>
                      <input
                        type="checkbox"
                        checked={textOverlay.auto_zoom_enabled ?? true}
                        onChange={(e) =>
                          setTextOverlay({
                            ...textOverlay,
                            auto_zoom_enabled: e.target.checked,
                          })
                        }
                        className="w-4 h-4 rounded accent-amber-500"
                      />
                    </label>

                    <label className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 cursor-pointer">
                      <span className="text-xs font-bold">
                        📊 নিচের প্রোগ্রেস বার (Viral Progress Bar)
                      </span>
                      <input
                        type="checkbox"
                        checked={textOverlay.progress_bar_enabled ?? true}
                        onChange={(e) =>
                          setTextOverlay({
                            ...textOverlay,
                            progress_bar_enabled: e.target.checked,
                          })
                        }
                        className="w-4 h-4 rounded accent-amber-500"
                      />
                    </label>
                  </div>

                  {/* Custom Watermark & CTA Subscribe Sticker */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">
                          🏷️ চ্যানেল ওয়াটারমার্ক (@Handle)
                        </span>
                        <input
                          type="checkbox"
                          checked={textOverlay.watermark_enabled ?? false}
                          onChange={(e) =>
                            setTextOverlay({
                              ...textOverlay,
                              watermark_enabled: e.target.checked,
                            })
                          }
                          className="w-4 h-4 rounded accent-amber-500"
                        />
                      </div>
                      <input
                        type="text"
                        value={textOverlay.watermark_text || ""}
                        onChange={(e) =>
                          setTextOverlay({
                            ...textOverlay,
                            watermark_text: e.target.value,
                            watermark_enabled: true,
                          })
                        }
                        placeholder="@MyBanglaChannel"
                        className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-zinc-50 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-700"
                      />
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">
                          🔔 সাবস্ক্রাইব / ফলো স্টিকার (CTA)
                        </span>
                        <input
                          type="checkbox"
                          checked={textOverlay.cta_sticker_enabled ?? true}
                          onChange={(e) =>
                            setTextOverlay({
                              ...textOverlay,
                              cta_sticker_enabled: e.target.checked,
                            })
                          }
                          className="w-4 h-4 rounded accent-amber-500"
                        />
                      </div>
                      <input
                        type="text"
                        value={textOverlay.cta_sticker_text || ""}
                        onChange={(e) =>
                          setTextOverlay({
                            ...textOverlay,
                            cta_sticker_text: e.target.value,
                            cta_sticker_enabled: true,
                          })
                        }
                        placeholder="🔔 ফলো ও সাবস্ক্রাইব করুন"
                        className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-zinc-50 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-700"
                      />
                    </div>
                  </div>

                  {/* Viral Background Music Mixer */}
                  <div className="p-3 rounded-xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">
                        🎵 ব্যাকগ্রাউন্ড মিউজিক বিট (Viral BGM Beat Mixer)
                      </span>
                      <span className="text-[11px] font-mono text-amber-500">
                        ভলিউম: {Math.round((textOverlay.bgm_volume ?? 0.25) * 100)}%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      {[
                        { id: "none", label: "🔇 বন্ধ (Off)" },
                        { id: "phonk", label: "🔥 Phonk Beat" },
                        { id: "cinematic", label: "🎬 Cinematic" },
                        { id: "lofi", label: "✨ Lo-Fi Chill" },
                        { id: "tech", label: "💡 Tech Pulse" },
                      ].map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() =>
                            setTextOverlay({
                              ...textOverlay,
                              bgm_mood: b.id as TextOverlayConfig["bgm_mood"],
                            })
                          }
                          className={`py-2 px-2 rounded-lg text-[11px] font-bold border transition-all ${
                            (textOverlay.bgm_mood || "none") === b.id
                              ? "border-amber-500 bg-amber-500 text-zinc-950"
                              : "border-zinc-200 dark:border-zinc-700"
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={0.8}
                      step={0.05}
                      value={textOverlay.bgm_volume ?? 0.25}
                      onChange={(e) =>
                        setTextOverlay({
                          ...textOverlay,
                          bgm_volume: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-amber-500 h-1.5"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
