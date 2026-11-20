"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Scissors,
  Sparkles,
  Upload,
  Link2,
  Play,
  Download,
  FolderOpen,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Film,
  HardDrive,
  Sun,
  Moon,
  Plus,
  Lock,
  ShieldCheck,
  FileArchive,
  Languages,
  Crop,
  History,
  Sliders,
  Edit3,
} from "lucide-react";
import {
  ClipItem,
  DashboardStatsResponse,
  ProjectItem,
  SubtitlePreset,
  SystemStatusResponse,
  TextOverlayConfig,
} from "@/types/clipper";
import {
  fetchSystemStatus,
  fetchDashboardStats,
  analyzeVideoUrl,
  uploadVideoFile,
  fetchProjectById,
  retryProjectPipeline,
  deleteProjectById,
  cleanupTempStorage,
  loginOwner,
  getClipDownloadUrl,
  getProjectZipDownloadUrl,
  getStoredGeminiKey,
  setStoredGeminiKey,
  applyGeminiAiMagic,
  generateGeminiViralKit,
  updateClipSettings,
  downloadClipVideoFile,
} from "@/lib/clipperApi";
import ClipStudioEditor, { formatSeconds } from "@/components/ClipStudioEditor";
import YouTubeVerticalPlayer from "@/components/YouTubeVerticalPlayer";

const DURATION_PRESETS = [
  { label: "15s", seconds: 15 },
  { label: "20s", seconds: 20 },
  { label: "30s", seconds: 30 },
  { label: "45s", seconds: 45 },
  { label: "60s", seconds: 60 },
  { label: "90s", seconds: 90 },
  { label: "2 min", seconds: 120 },
  { label: "Custom", seconds: -1 },
];

const PIPELINE_STAGES = [
  { key: "validating", label: "Validate & Metadata" },
  { key: "downloading", label: "Acquire Source Video" },
  { key: "transcribing", label: "Speech-to-Text" },
  { key: "analyzing_moments", label: "AI Moment Detection" },
  { key: "generating_clips", label: "9:16 Reframe & Subtitles" },
];

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 MB";
  const mb = bytes / (1024 * 1024);
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export default function VideoClipperStudio() {
  const [darkMode, setDarkMode] = useState(true);
  const [systemStatus, setSystemStatus] = useState<SystemStatusResponse | null>(
    null
  );
  const [dashboard, setDashboard] = useState<DashboardStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Owner Auth State
  const [needsAuth, setNeedsAuth] = useState(false);
  const [ownerPassword, setOwnerPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  // New Project / Analyzer Form State
  const urlInputRef = useRef<HTMLInputElement | null>(null);
  const clipsSectionRef = useRef<HTMLDivElement | null>(null);
  const [inputMode, setInputMode] = useState<"url" | "upload">("url");
  const [videoUrl, setVideoUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [durationChoice, setDurationChoice] = useState<number>(45);
  const [customDurationSec, setCustomDurationSec] = useState<number>(50);
  const [framingMode, setFramingMode] = useState<
    "auto" | "face_tracking" | "center" | "original"
  >("auto");
  const [subtitleLang, setSubtitleLang] = useState<
    "auto" | "bn" | "en" | "bn_en"
  >("auto");
  const [subtitlePreset, setSubtitlePreset] =
    useState<SubtitlePreset>("word_highlight");
  const [aiFocusMode, setAiFocusMode] = useState<string>(
    "Most viral & high-retention hook moments"
  );
  const [customAiFocus, setCustomAiFocus] = useState<string>("");
  const [permissionConfirmed, setPermissionConfirmed] = useState(true);
  const [viralKitModalClip, setViralKitModalClip] = useState<ClipItem | null>(
    null
  );
  const [copiedToast, setCopiedToast] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Active Project Studio Modal
  const [activeStudioProject, setActiveStudioProject] =
    useState<ProjectItem | null>(null);
  const [activeStudioClipId, setActiveStudioClipId] = useState<
    string | undefined
  >(undefined);
  const [playingDashboardClipId, setPlayingDashboardClipId] = useState<
    string | null
  >(null);
  const [downloadingClipId, setDownloadingClipId] = useState<string | null>(
    null
  );
  const [dashClipTime, setDashClipTime] = useState<number>(0);

  // Gemini API Key Settings Modal
  const [showGeminiModal, setShowGeminiModal] = useState(false);
  const [geminiApiKeyInput, setGeminiApiKeyInput] = useState("");
  const [hasSavedGeminiKey, setHasSavedGeminiKey] = useState(false);

  useEffect(() => {
    const existing = getStoredGeminiKey();
    if (existing) {
      setGeminiApiKeyInput(existing);
      setHasSavedGeminiKey(true);
    } else {
      const defaultKey =
        "AQ.Ab8RN6KvSReg4FutpB2fWFuImDkVNpDXrz4AxUo4v4om-qIenQ";
      setStoredGeminiKey(defaultKey);
      setGeminiApiKeyInput(defaultKey);
      setHasSavedGeminiKey(true);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  const loadAllData = useCallback(async () => {
    try {
      const [sys, dash] = await Promise.all([
        fetchSystemStatus(),
        fetchDashboardStats(),
      ]);
      setSystemStatus(sys);
      setDashboard(dash);
      setNeedsAuth(false);
    } catch (err: unknown) {
      if (err instanceof Error && err.message === "UNAUTHORIZED") {
        setNeedsAuth(true);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  useEffect(() => {
    const hasActiveJobs =
      (dashboard?.active_processing_count || 0) > 0 ||
      dashboard?.recent_projects?.some(
        (p) => p.status !== "completed" && p.status !== "failed"
      );
    if (!hasActiveJobs) return;

    const interval = setInterval(() => {
      loadAllData();
    }, 2200);
    return () => clearInterval(interval);
  }, [dashboard, loadAllData]);

  const handleOwnerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      await loginOwner(ownerPassword);
      setNeedsAuth(false);
      setOwnerPassword("");
      loadAllData();
    } catch (err: unknown) {
      setAuthError(
        err instanceof Error ? err.message : "Authentication failed"
      );
    }
  };

  const effectiveTargetDuration =
    durationChoice === -1
      ? Math.max(5, Math.min(300, Number(customDurationSec) || 45))
      : durationChoice;

  const handleStartAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!permissionConfirmed) {
      setSubmitError(
        "অনুগ্রহ করে নিচের টিক চিহ্নটি দিন যে ভিডিওটি এডিট করার অনুমতি আপনার আছে।"
      );
      return;
    }

    setIsSubmitting(true);
    try {
      if (inputMode === "url") {
        if (!videoUrl.trim()) {
          throw new Error("অনুগ্রহ করে একটি সঠিক YouTube ভিডিও লিংক পেস্ট করুন।");
        }
        const createdProj = await analyzeVideoUrl({
          url: videoUrl.trim(),
          target_duration: effectiveTargetDuration,
          framing_mode: framingMode,
          subtitle_language: subtitleLang,
          subtitle_preset: subtitlePreset,
          permission_confirmed: permissionConfirmed,
          ai_focus: customAiFocus.trim() || aiFocusMode,
        });
        setVideoUrl("");
        await loadAllData();
        if (createdProj.clips && createdProj.clips.length > 0) {
          setDashClipTime(0);
          setPlayingDashboardClipId(createdProj.clips[0].id);
          setTimeout(() => {
            clipsSectionRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }, 150);
        }
      } else {
        if (!selectedFile) {
          throw new Error("অনুগ্রহ করে একটি ভিডিও ফাইল (.mp4, .mov) সিলেক্ট করুন।");
        }
        const fd = new FormData();
        fd.append("file", selectedFile);
        fd.append("target_duration", String(effectiveTargetDuration));
        fd.append("framing_mode", framingMode);
        fd.append("subtitle_language", subtitleLang);
        fd.append("subtitle_preset", subtitlePreset);
        fd.append("permission_confirmed", String(permissionConfirmed));
        await uploadVideoFile(fd);
        setSelectedFile(null);
        await loadAllData();
      }
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to start analysis."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const openProjectInStudio = async (projectId: string, clipId?: string) => {
    setPlayingDashboardClipId(null);
    try {
      const fullProj = await fetchProjectById(projectId);
      setActiveStudioClipId(clipId);
      setActiveStudioProject(fullProj);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Unable to open project");
    }
  };

  const handleRetryProject = async (projectId: string) => {
    try {
      await retryProjectPipeline(projectId);
      await loadAllData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Retry failed");
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      await deleteProjectById(projectId);
      await loadAllData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleCleanupStorage = async () => {
    try {
      await cleanupTempStorage();
      await loadAllData();
    } catch {
      // Ignore
    }
  };

  if (needsAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-obsidian-950 p-4">
        <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-zinc-950 font-bold">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Kinetic Clip Studio</h1>
              <p className="text-xs text-zinc-500">Private Personal Login</p>
            </div>
          </div>

          <form onSubmit={handleOwnerLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1.5">
                Owner Password
              </label>
              <input
                type="password"
                required
                value={ownerPassword}
                onChange={(e) => setOwnerPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500"
              />
            </div>
            {authError && (
              <p className="text-xs text-red-500 font-medium">{authError}</p>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded-xl text-sm font-bold bg-amber-500 hover:bg-amber-400 text-zinc-950 transition-colors"
            >
              Unlock Studio
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Full Clip Editor Modal */}
      {activeStudioProject && (
        <ClipStudioEditor
          project={activeStudioProject}
          initialClipId={activeStudioClipId}
          onClose={() => {
            setActiveStudioProject(null);
            loadAllData();
          }}
          onProjectUpdated={(updated) => {
            setActiveStudioProject(updated);
            loadAllData();
          }}
        />
      )}

      {/* Gemini API Key Modal */}
      {viralKitModalClip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg p-5 sm:p-6 rounded-3xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-extrabold">
                  🚀 Gemini AI ভাইরাল ক্যাপশন, টাইটেল ও হ্যাশট্যাগ কিট
                </h3>
              </div>
              <button
                onClick={() => setViralKitModalClip(null)}
                className="px-3 py-1 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800"
              >
                ✕ বন্ধ করুন
              </button>
            </div>

            {copiedToast && (
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-500">
                ✓ {copiedToast} কপি হয়েছে! এখন YouTube / Facebook / TikTok-এ পেস্ট করুন।
              </div>
            )}

            {/* Viral Titles */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-zinc-500">
                🔥 ৩টি ভাইরাল টাইটেল (এক ক্লিকে কপি করুন):
              </div>
              {(
                viralKitModalClip.viral_kit_json?.viral_titles || [
                  `🔥 ${viralKitModalClip.title} — শেষ পর্যন্ত দেখুন!`,
                  `😱 ৯৯% মানুষ এই বিষয়টি জানে না!`,
                  `💡 মাত্র ${Math.round(
                    viralKitModalClip.duration
                  )} সেকেন্ডে জেনে নিন আসল রহস্য!`,
                ]
              ).map((t, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-zinc-50 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-bold">{t}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(t).catch(() => {});
                      setCopiedToast("ভাইরাল টাইটেল");
                      setTimeout(() => setCopiedToast(null), 2000);
                    }}
                    className="px-3 py-1 rounded-lg text-xs font-bold bg-amber-500 text-zinc-950 shrink-0"
                  >
                    📋 কপি
                  </button>
                </div>
              ))}
            </div>

            {/* Social Caption */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-500">
                  📝 রেডিমেড পোস্ট ক্যাপশন (Facebook Reels / YouTube Shorts):
                </span>
                <button
                  onClick={() => {
                    const cap =
                      viralKitModalClip.viral_kit_json?.social_caption ||
                      `🔥 "${viralKitModalClip.hook_text}"\n\nভিডিওটি ভালো লাগলে লাইক ও ফলো করুন!`;
                    navigator.clipboard.writeText(cap).catch(() => {});
                    setCopiedToast("পোস্ট ক্যাপশন");
                    setTimeout(() => setCopiedToast(null), 2000);
                  }}
                  className="px-3 py-1 rounded-lg text-xs font-bold bg-emerald-500 text-zinc-950"
                >
                  📋 ক্যাপশন কপি করুন
                </button>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800 text-xs whitespace-pre-line leading-relaxed">
                {viralKitModalClip.viral_kit_json?.social_caption ||
                  `🔥 "${viralKitModalClip.hook_text}"\n\nভিডিওটি ভালো লাগলে লাইক দিন ও শেয়ার করুন! 👇✨`}
              </div>
            </div>

            {/* Hashtags */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-500">
                  #️⃣ ভাইরাল হ্যাশট্যাগ প্যাক:
                </span>
                <button
                  onClick={() => {
                    const tags = (
                      viralKitModalClip.viral_kit_json?.hashtags || [
                        "#Shorts",
                        "#BanglaShorts",
                        "#ViralVideo",
                        "#ReelsBD",
                        "#TikTokBD",
                      ]
                    ).join(" ");
                    navigator.clipboard.writeText(tags).catch(() => {});
                    setCopiedToast("সবগুলো হ্যাশট্যাগ");
                    setTimeout(() => setCopiedToast(null), 2000);
                  }}
                  className="px-3 py-1 rounded-lg text-xs font-bold bg-purple-500 text-white"
                >
                  📋 সব ট্যাগ কপি করুন
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  viralKitModalClip.viral_kit_json?.hashtags || [
                    "#Shorts",
                    "#ViralShorts",
                    "#BanglaShorts",
                    "#ReelsBD",
                    "#TikTokBD",
                    "#Trending",
                    "#ViralVideo",
                    "#FYP",
                  ]
                ).map((tag, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-zinc-100 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800 text-amber-500"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={async () => {
                  try {
                    const refreshed = await generateGeminiViralKit(
                      viralKitModalClip.id
                    );
                    setViralKitModalClip(refreshed);
                    await loadAllData();
                  } catch {
                    // Ignore
                  }
                }}
                className="px-4 py-2 rounded-xl text-xs font-extrabold bg-amber-500 text-zinc-950 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>নতুন AI ক্যাপশন ও ট্যাগ তৈরি করুন</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showGeminiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md p-6 rounded-3xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-extrabold">
                  Google Gemini AI Key সেটআপ
                </h3>
              </div>
              <button
                onClick={() => setShowGeminiModal(false)}
                className="text-xs font-bold text-zinc-400 hover:text-zinc-200"
              >
                ✕ বন্ধ করুন
              </button>
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              আপনার <strong>Gemini API Key</strong> দিলে সিস্টেমটি স্বয়ংক্রিয়ভাবে ভিডিওর সবচেয়ে ভাইরাল অংশগুলো খুঁজে বের করবে, বাংলা ও ইংরেজি সাবটাইটেল তৈরি করবে এবং প্রতিটি ক্লিপের জন্য সেরা সাবটাইটেল ডিজাইন ও রঙ সিলেক্ট করবে।
            </p>

            <div>
              <label className="block text-xs font-bold text-zinc-500 mb-1.5">
                Gemini API Key (AIzaSy...)
              </label>
              <input
                type="password"
                value={geminiApiKeyInput}
                onChange={(e) => setGeminiApiKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-4 py-3 rounded-xl text-xs font-mono bg-zinc-50 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              {hasSavedGeminiKey && (
                <button
                  type="button"
                  onClick={() => {
                    setStoredGeminiKey("");
                    setGeminiApiKeyInput("");
                    setHasSavedGeminiKey(false);
                    setShowGeminiModal(false);
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-red-500 bg-red-500/10"
                >
                  মুছে ফেলুন
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setStoredGeminiKey(geminiApiKeyInput);
                  setHasSavedGeminiKey(Boolean(geminiApiKeyInput.trim()));
                  setShowGeminiModal(false);
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-sm"
              >
                ✓ সেভ করুন (Save Key)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile-Responsive Header */}
      <header className="sticky top-0 z-30 h-15 px-4 sm:px-8 py-3 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-obsidian-950/90 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-zinc-950 shadow-sm shrink-0">
            <Scissors className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <span className="font-extrabold tracking-tight text-sm sm:text-base block leading-tight">
              AI Viral Video Clipper
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
              ৯:১৬ শর্টস মেকার ও অ্যানিমেটেড সাবটাইটেল স্টুডিও
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGeminiModal(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              hasSavedGeminiKey || systemStatus?.llm_key_configured
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {hasSavedGeminiKey || systemStatus?.llm_key_configured
                ? "✓ Gemini AI চালু"
                : "🔑 Gemini Key দিন"}
            </span>
          </button>

          <button
            onClick={() => {
              setInputMode("url");
              urlInputRef.current?.focus();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-zinc-950 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="hidden sm:inline">নতুন ভিডিও</span>
          </button>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 text-zinc-600 dark:text-zinc-300"
            title="লাইট / ডার্ক মোড"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-5 sm:py-8 space-y-8">
        {/* STEP 1: SUPER SIMPLE YOUTUBE URL / UPLOAD BOX */}
        <section className="rounded-3xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight">
                  YouTube লিংক থেকে অটোমেটিক ভাইরাল শর্ট ক্লিপ তৈরি করুন
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                  ১. YouTube লিংক পেস্ট করুন → ২. সময় ও ভাষা সিলেক্ট করুন → ৩. Analyze Video চাপুন
                </p>
              </div>

              {/* URL vs File Upload Toggle */}
              <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800 self-start shrink-0">
                <button
                  type="button"
                  onClick={() => setInputMode("url")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    inputMode === "url"
                      ? "bg-white dark:bg-obsidian-800 text-zinc-900 dark:text-white shadow-sm"
                      : "text-zinc-500"
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" />
                  YouTube লিংক
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("upload")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    inputMode === "upload"
                      ? "bg-white dark:bg-obsidian-800 text-zinc-900 dark:text-white shadow-sm"
                      : "text-zinc-500"
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  ফাইল আপলোড
                </button>
              </div>
            </div>

            <form onSubmit={handleStartAnalysis} className="space-y-4">
              {inputMode === "url" ? (
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Link2 className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      ref={urlInputRef}
                      type="url"
                      required
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="এখানে YouTube ভিডিওর লিংক পেস্ট করুন (https://youtu.be/...)"
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm bg-zinc-50 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-extrabold bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-md transition-all disabled:opacity-50 shrink-0"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        ক্লিপ তৈরি হচ্ছে...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Analyze Video (ক্লিপ তৈরি করুন)
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <label className="flex-1 flex items-center justify-between px-4 py-3.5 rounded-2xl bg-zinc-50 dark:bg-obsidian-950 border border-dashed border-zinc-300 dark:border-zinc-700 cursor-pointer hover:border-amber-500">
                    <div className="flex items-center gap-3">
                      <Upload className="w-4 h-4 text-amber-500" />
                      <span className="text-sm text-zinc-600 dark:text-zinc-300">
                        {selectedFile
                          ? `${selectedFile.name} (${formatBytes(
                              selectedFile.size
                            )})`
                          : "ফোন বা কম্পিউটার থেকে ভিডিও ফাইল (.mp4) সিলেক্ট করুন..."}
                      </span>
                    </div>
                    <input
                      type="file"
                      accept="video/mp4,video/quicktime,video/webm,video/x-matroska,.mp4,.mov,.webm,.mkv"
                      onChange={(e) =>
                        setSelectedFile(e.target.files?.[0] || null)
                      }
                      className="hidden"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={isSubmitting || !selectedFile}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-extrabold bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-md transition-all disabled:opacity-50 shrink-0"
                  >
                    <Sparkles className="w-4 h-4" />
                    Analyze Video
                  </button>
                </div>
              )}

              {/* Simple Settings Row: Duration, Language, Framing, Style */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
                {/* Clip Duration Buttons */}
                <div className="lg:col-span-6 space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    ক্লিপের সময় কতটুকু হবে? (Clip Duration)
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {DURATION_PRESETS.map((d) => {
                      const active = durationChoice === d.seconds;
                      return (
                        <button
                          key={d.label}
                          type="button"
                          onClick={() => setDurationChoice(d.seconds)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                            active
                              ? "border-amber-500 bg-amber-500 text-zinc-950 shadow-sm"
                              : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-obsidian-950 text-zinc-600 dark:text-zinc-300"
                          }`}
                        >
                          {d.label}
                        </button>
                      );
                    })}

                    {durationChoice === -1 && (
                      <div className="inline-flex items-center gap-1.5">
                        <input
                          type="number"
                          min={5}
                          max={300}
                          value={customDurationSec}
                          onChange={(e) =>
                            setCustomDurationSec(
                              parseInt(e.target.value, 10) || 30
                            )
                          }
                          className="w-20 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold bg-zinc-50 dark:bg-obsidian-950 border border-amber-500"
                        />
                        <span className="text-xs text-zinc-500">সেকেন্ড</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Language, Framing & Style Dropdowns */}
                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-xs font-bold text-zinc-500 flex items-center gap-1 mb-1">
                      <Languages className="w-3.5 h-3.5 text-amber-500" />
                      সাবটাইটেল ভাষা
                    </label>
                    <select
                      value={subtitleLang}
                      onChange={(e) =>
                        setSubtitleLang(
                          e.target.value as "auto" | "bn" | "en" | "bn_en"
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-zinc-50 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800"
                    >
                      <option value="auto">অটো ডিটেক্ট (Auto)</option>
                      <option value="bn">বাংলা (Bengali)</option>
                      <option value="en">English</option>
                      <option value="bn_en">বাংলা + English</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-500 flex items-center gap-1 mb-1">
                      <Crop className="w-3.5 h-3.5 text-amber-500" />
                      ৯:১৬ সাইজ ফ্রেম
                    </label>
                    <select
                      value={framingMode}
                      onChange={(e) =>
                        setFramingMode(
                          e.target.value as
                            | "auto"
                            | "face_tracking"
                            | "center"
                            | "original"
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-zinc-50 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800"
                    >
                      <option value="auto">Auto Full 9:16</option>
                      <option value="face_tracking">Face Tracking 9:16</option>
                      <option value="center">Center Crop 9:16</option>
                      <option value="original">Full 16:9 + Blur</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-500 flex items-center gap-1 mb-1">
                      <Sliders className="w-3.5 h-3.5 text-amber-500" />
                      সাবটাইটেল স্টাইল
                    </label>
                    <select
                      value={subtitlePreset}
                      onChange={(e) =>
                        setSubtitlePreset(e.target.value as SubtitlePreset)
                      }
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-zinc-50 dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800"
                    >
                      <option value="word_highlight">Word Pop (হলুদ)</option>
                      <option value="colorful_animated">Colorful (রঙিন)</option>
                      <option value="modern_creator">Creator Box</option>
                      <option value="bold">Bold Headline</option>
                      <option value="minimal">Minimal Clean</option>
                      <option value="karaoke">Karaoke Fill</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* NEW: GEMINI AI VIRAL TOPIC / MOMENT FINDER */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-cyan-500/10 border border-amber-500/30 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-xs font-extrabold text-amber-500 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>✨ Gemini AI ভিডিও থেকে কোন ধরনের অংশ কাটবে? (AI Moment Finder)</span>
                  </label>
                  <span className="text-[11px] font-bold text-emerald-500">
                    ✓ Powered by Gemini 2.5 Flash
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    {
                      label: "🔥 সবচেয়ে ভাইরাল হুক (Best Viral)",
                      value: "Most viral & high-retention hook moments",
                    },
                    {
                      label: "😂 মজার ও ফানি অংশ (Funny Moments)",
                      value: "Funny, entertaining, and humorous moments",
                    },
                    {
                      label: "💡 শিক্ষণীয় ও টিপস (Educational Tips)",
                      value: "Key educational insights, tips, and advice",
                    },
                    {
                      label: "❤️ আবেগঘন ও স্টোরি (Emotional Story)",
                      value: "Emotional storytelling and inspiring moments",
                    },
                    {
                      label: "⚡ চমকপ্রদ তথ্য (Shocking / Secret)",
                      value: "Shocking facts, secrets, or debate moments",
                    },
                  ].map((item) => {
                    const active =
                      !customAiFocus && aiFocusMode === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          setAiFocusMode(item.value);
                          setCustomAiFocus("");
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                          active
                            ? "border-amber-500 bg-amber-500 text-zinc-950 shadow-sm"
                            : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-950 text-zinc-600 dark:text-zinc-300"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={customAiFocus}
                  onChange={(e) => setCustomAiFocus(e.target.value)}
                  placeholder="অথবা AI-কে নিজের ভাষায় নির্দেশ দিন (যেমন: 'যেখানে টাকা আয়ের কথা বলেছে সেই অংশগুলো কাটো')..."
                  className="w-full px-3.5 py-2 rounded-xl text-xs bg-white dark:bg-obsidian-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500"
                />
              </div>

              {submitError && (
                <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}
            </form>
          </div>
        </section>

        {/* STEP 2: GENERATED CLIPS — SHOWN IMMEDIATELY BELOW INPUT FOR EASY MOBILE ACCESS */}
        <div ref={clipsSectionRef} />
        {(dashboard?.recent_clips || []).length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-xl font-extrabold tracking-tight flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  তৈরি হওয়া ভাইরাল ক্লিপসমূহ ({dashboard?.recent_clips.length}টি)
                </h2>
                <p className="text-xs text-zinc-500">
                  প্রতিটি ক্লিপের নিচে <strong>&ldquo;ক্লিপ এডিট করুন&rdquo;</strong> বাটনে চাপ দিয়ে সাবটাইটেল, রঙ এবং শুরুর/শেষের সময় পরিবর্তন করতে পারবেন।
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {dashboard?.recent_clips.map((clip: ClipItem, index: number) => {
                const isInlinePlaying = playingDashboardClipId === clip.id;
                const parentProj = dashboard?.recent_projects?.find(
                  (p) => p.id === clip.project_id
                );
                const ytId = clip.video_id || parentProj?.video_id || null;
                const activeSeg = (clip.subtitle_segments_json || []).find(
                  (s) => dashClipTime >= s.start && dashClipTime < s.end
                );
                let activeChunkWords: Array<{
                  word: string;
                  start: number;
                  end: number;
                }> = [];
                if (activeSeg) {
                  const segWords =
                    activeSeg.words && activeSeg.words.length > 0
                      ? activeSeg.words
                      : activeSeg.text
                          .trim()
                          .split(/\s+/)
                          .map((w, wIdx, arr) => {
                            const dur = Math.max(
                              0.2,
                              activeSeg.end - activeSeg.start
                            );
                            const step = dur / Math.max(1, arr.length);
                            return {
                              word: w,
                              start: activeSeg.start + wIdx * step,
                              end: activeSeg.start + (wIdx + 1) * step,
                            };
                          });
                  activeChunkWords = segWords.slice(0, 3);
                  for (let i = 0; i < segWords.length; i += 3) {
                    const slice = segWords.slice(i, i + 3);
                    if (
                      slice.length > 0 &&
                      dashClipTime >= slice[0].start &&
                      dashClipTime <= slice[slice.length - 1].end + 0.05
                    ) {
                      activeChunkWords = slice;
                      break;
                    }
                  }
                }

                return (
                  <div
                    key={clip.id}
                    className="rounded-3xl bg-white dark:bg-obsidian-900 border-2 border-zinc-200/90 dark:border-zinc-800/90 overflow-hidden flex flex-col justify-between shadow-md"
                  >
                    {/* Dynamic Canvas Video Player / Preview Card */}
                    <div
                      className={`relative ${
                        clip.text_overlay_json?.canvas_aspect_ratio === "1:1"
                          ? "aspect-square"
                          : clip.text_overlay_json?.canvas_aspect_ratio === "4:5"
                          ? "aspect-[4/5]"
                          : clip.text_overlay_json?.canvas_aspect_ratio === "16:9"
                          ? "aspect-video"
                          : clip.text_overlay_json?.canvas_aspect_ratio === "3:4"
                          ? "aspect-[3/4]"
                          : clip.text_overlay_json?.canvas_aspect_ratio === "4:3"
                          ? "aspect-[4/3]"
                          : "aspect-[9/16]"
                      } bg-zinc-950 overflow-hidden flex items-center justify-center transition-all duration-300`}
                    >
                      {isInlinePlaying && ytId ? (
                        <>
                          <YouTubeVerticalPlayer
                            videoId={ytId}
                            startTime={clip.start_time}
                            endTime={clip.end_time}
                            isPlaying={true}
                            isMuted={false}
                            seekRequestTime={null}
                            framingMode={clip.framing_mode || "auto"}
                            backgroundFill={clip.background_fill || "blur"}
                            thumbnailUrl={clip.thumbnail_url}
                            cameraPanMode={
                              clip.text_overlay_json?.camera_pan_mode ||
                              "auto_track"
                            }
                            cameraPanX={
                              clip.text_overlay_json?.camera_pan_x ?? 0
                            }
                            cameraPanY={
                              clip.text_overlay_json?.camera_pan_y ?? 0
                            }
                            showTrackingHud={true}
                            canvasAspectRatio={
                              clip.text_overlay_json?.canvas_aspect_ratio ||
                              "9:16"
                            }
                            canvasZoom={
                              clip.text_overlay_json?.canvas_zoom ?? 1
                            }
                            canvasAlignY={
                              clip.text_overlay_json?.canvas_align_y || "center"
                            }
                            canvasFitMode={
                              clip.text_overlay_json?.canvas_fit_mode || "fill"
                            }
                            segments={clip.subtitle_segments_json}
                            onTimeUpdate={setDashClipTime}
                            onPlayStateChange={() => {}}
                          />
                          {/* Top Hook Banner on Card */}
                          {clip.text_overlay_json?.enabled &&
                            clip.text_overlay_json?.text && (
                              <div className="absolute top-12 left-3 right-3 z-20 pointer-events-none flex justify-center">
                                <div
                                  style={{
                                    backgroundColor:
                                      clip.text_overlay_json.bg_color ||
                                      "#E11D48",
                                    color:
                                      clip.text_overlay_json.text_color ||
                                      "#FFFFFF",
                                  }}
                                  className="px-3 py-1 rounded-xl text-[11px] font-extrabold shadow-lg text-center border border-white/20"
                                >
                                  {clip.text_overlay_json.text}
                                </div>
                              </div>
                            )}
                          {/* Synchronized Animated Subtitles on Card */}
                          {clip.subtitles_enabled &&
                            activeChunkWords.length > 0 && (
                              <div className="absolute bottom-14 left-3 right-3 z-20 pointer-events-none text-center">
                                <div className="inline-flex flex-wrap items-center justify-center gap-x-1.5 px-3 py-1.5 rounded-xl bg-black/65 font-extrabold text-sm leading-snug">
                                  {activeChunkWords.map((w, wIdx) => {
                                    const isWordActive =
                                      dashClipTime >= w.start - 0.04 &&
                                      dashClipTime <= w.end + 0.06;
                                    return (
                                      <span
                                        key={`${w.word}-${wIdx}`}
                                        style={{
                                          color: isWordActive
                                            ? clip.subtitle_style_json
                                                ?.highlight_color || "#FACC15"
                                            : clip.subtitle_style_json
                                                ?.text_color || "#FFFFFF",
                                          WebkitTextStroke: "1.5px #09090B",
                                          paintOrder: "stroke fill",
                                          textShadow:
                                            "0 2px 8px rgba(0,0,0,0.9)",
                                        }}
                                      >
                                        {w.word}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          {/* CTA Sticker & Bottom Progress Bar on Card */}
                          {clip.text_overlay_json?.cta_sticker_enabled &&
                            clip.text_overlay_json?.cta_sticker_text && (
                              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                                <span className="px-2.5 py-0.5 rounded-full bg-red-600/95 text-white text-[10px] font-extrabold shadow animate-pulse whitespace-nowrap">
                                  {clip.text_overlay_json.cta_sticker_text}
                                </span>
                              </div>
                            )}
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-30 pointer-events-none">
                            <div
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(
                                    0,
                                    (dashClipTime /
                                      Math.max(1, clip.duration)) *
                                      100
                                  )
                                )}%`,
                                backgroundColor:
                                  clip.subtitle_style_json?.highlight_color ||
                                  "#FACC15",
                              }}
                              className="h-full transition-all duration-100"
                            />
                          </div>
                          <button
                            onClick={() => setPlayingDashboardClipId(null)}
                            className="absolute top-3 right-3 z-30 px-3 py-1 rounded-xl text-xs font-bold bg-red-500 text-white shadow-md"
                          >
                            ■ থামান (Stop)
                          </button>
                        </>
                      ) : (
                        <div
                          onClick={() => {
                            setDashClipTime(0);
                            setPlayingDashboardClipId(clip.id);
                          }}
                          className="w-full h-full cursor-pointer relative flex items-center justify-center group"
                        >
                          {clip.thumbnail_url ? (
                            <>
                              {/* Ambient Blurred 9:16 Vertical Backdrop */}
                              <img
                                src={clip.thumbnail_url}
                                alt=""
                                className="absolute inset-0 w-full h-full object-cover scale-125 blur-xl opacity-65 pointer-events-none"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/50 pointer-events-none" />
                              {/* 100% FULL UNCROPPED THUMBNAIL IN CENTER (পুরা থাম্বনেইল — কোনো অংশ কাটবে না) */}
                              <div className="absolute inset-x-2 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center pointer-events-none">
                                <img
                                  src={clip.thumbnail_url.replace(
                                    "/hqdefault.jpg",
                                    "/maxresdefault.jpg"
                                  )}
                                  onError={(e) => {
                                    const img = e.currentTarget;
                                    if (
                                      clip.thumbnail_url &&
                                      img.src !== clip.thumbnail_url
                                    ) {
                                      img.src = clip.thumbnail_url;
                                    }
                                  }}
                                  alt={clip.title}
                                  className="w-full aspect-video object-contain bg-black/40 rounded-2xl shadow-2xl border border-white/25 group-hover:scale-[1.02] transition-transform duration-300"
                                />
                              </div>
                            </>
                          ) : (
                            <Film className="w-8 h-8 text-zinc-700" />
                          )}

                          {/* Top Badges: Clip Number, Virality Score & Exact Timestamp */}
                          <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1">
                              <span className="px-2 py-1 rounded-lg text-xs font-extrabold bg-amber-500 text-zinc-950 shadow">
                                ক্লিপ #{index + 1}
                              </span>
                              <span className="px-2 py-1 rounded-lg text-[11px] font-extrabold bg-emerald-500 text-zinc-950 shadow">
                                🔥 {clip.overall_score || 95}%
                              </span>
                            </div>
                            <span className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-black/80 text-white border border-white/15">
                              {formatSeconds(clip.start_time)}–
                              {formatSeconds(clip.end_time)}
                            </span>
                          </div>

                          {/* Center Play Button */}
                          <div className="relative z-20 flex flex-col items-center gap-1.5">
                            <div className="w-12 h-12 rounded-full bg-amber-500/95 text-zinc-950 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform border-2 border-white/40">
                              <Play className="w-5 h-5 ml-0.5 fill-current" />
                            </div>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/80 text-white shadow">
                              চালিয়ে দেখুন (Tap to Play)
                            </span>
                          </div>

                          {/* Bottom Title & Hook Text */}
                          <div className="absolute bottom-3 left-3 right-3 z-20 text-white">
                            <div className="text-xs font-bold line-clamp-1">
                              {clip.title}
                            </div>
                            <p className="text-[11px] text-amber-300 line-clamp-2 mt-0.5 font-medium">
                              &ldquo;{clip.hook_text}&rdquo;
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Prominent Action Buttons on EVERY Clip Card */}
                    <div className="p-3.5 space-y-2 bg-zinc-50 dark:bg-obsidian-950/60">
                      {/* Quick 1-Tap Canvas Video Ratio Bar (1:1, 4:5, 9:16, 16:9, 9:16 TikTok, 3:4, 4:3) */}
                      <div className="p-2 rounded-xl bg-zinc-900 text-white border border-zinc-800 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-bold text-zinc-400 px-0.5">
                          <span>📐 Canvas ভিডিও সাইজ:</span>
                          <span className="text-amber-400 font-mono">
                            {clip.text_overlay_json?.canvas_aspect_ratio ===
                            "9:16_tiktok"
                              ? "9:16 TikTok"
                              : clip.text_overlay_json?.canvas_aspect_ratio ||
                                "9:16"}
                          </span>
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                          {[
                            { id: "1:1", label: "1:1" },
                            { id: "4:5", label: "4:5" },
                            { id: "9:16", label: "9:16" },
                            { id: "16:9", label: "16:9" },
                            { id: "9:16_tiktok", label: "TikTok" },
                            { id: "3:4", label: "3:4" },
                            { id: "4:3", label: "4:3" },
                          ].map((r) => {
                            const isSelected =
                              (clip.text_overlay_json?.canvas_aspect_ratio ||
                                "9:16") === r.id;
                            return (
                              <button
                                key={r.id}
                                type="button"
                                onClick={async () => {
                                  try {
                                    await updateClipSettings(clip.id, {
                                      text_overlay: {
                                        ...(clip.text_overlay_json || {
                                          enabled: false,
                                          text: "",
                                          position_y_percent: 14,
                                          font_size: 42,
                                          text_color: "#FFFFFF",
                                          bg_color: "#E11D48",
                                          style: "pill",
                                        }),
                                        canvas_aspect_ratio:
                                          r.id as TextOverlayConfig["canvas_aspect_ratio"],
                                      },
                                      re_render: false,
                                    });
                                    await loadAllData();
                                  } catch {
                                    // Ignore
                                  }
                                }}
                                className={`py-1 rounded-md text-[10px] font-extrabold transition-all ${
                                  isSelected
                                    ? "bg-white text-zinc-950 shadow-sm"
                                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                                }`}
                              >
                                {r.label}
                              </button>
                            );
                          })}
                        </div>

                        {/* Auto Move vs Hand Fixed Move Controls directly on Card */}
                        <div className="pt-1.5 border-t border-zinc-800 space-y-1.5">
                          <div className="grid grid-cols-4 gap-1">
                            {[
                              { id: "auto_track", label: "🤖 অটো মুভ", panX: 0 },
                              { id: "left", label: "⬅️ বামে", panX: -32 },
                              { id: "center", label: "🎯 মাঝে", panX: 0 },
                              { id: "right", label: "➡️ ডানে", panX: 32 },
                            ].map((m) => {
                              const activeMode =
                                (clip.text_overlay_json?.camera_pan_mode ||
                                  "auto_track") === m.id;
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await updateClipSettings(clip.id, {
                                        text_overlay: {
                                          ...(clip.text_overlay_json || {
                                            enabled: false,
                                            text: "",
                                            position_y_percent: 14,
                                            font_size: 42,
                                            text_color: "#FFFFFF",
                                            bg_color: "#E11D48",
                                            style: "pill",
                                          }),
                                          camera_pan_mode:
                                            m.id as TextOverlayConfig["camera_pan_mode"],
                                          camera_pan_x: m.panX,
                                        },
                                        re_render: false,
                                      });
                                      await loadAllData();
                                      setDashClipTime(0);
                                      setPlayingDashboardClipId(clip.id);
                                    } catch {
                                      // Ignore
                                    }
                                  }}
                                  className={`py-1 rounded-md text-[10px] font-extrabold transition-all ${
                                    activeMode
                                      ? "bg-amber-500 text-zinc-950"
                                      : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                                  }`}
                                >
                                  {m.label}
                                </button>
                              );
                            })}
                          </div>

                          {/* Hand Slide Bar for Fixed Position on Card */}
                          <div className="flex items-center gap-1.5 px-0.5">
                            <span className="text-[9px] font-bold text-zinc-400 shrink-0">
                              ✋ হাত দিয়ে ফিক্সড:
                            </span>
                            <input
                              type="range"
                              min={-34}
                              max={34}
                              step={2}
                              value={clip.text_overlay_json?.camera_pan_x ?? 0}
                              onChange={async (e) => {
                                const val = parseInt(e.target.value, 10);
                                try {
                                  await updateClipSettings(clip.id, {
                                    text_overlay: {
                                      ...(clip.text_overlay_json || {
                                        enabled: false,
                                        text: "",
                                        position_y_percent: 14,
                                        font_size: 42,
                                        text_color: "#FFFFFF",
                                        bg_color: "#E11D48",
                                        style: "pill",
                                      }),
                                      camera_pan_mode: "custom",
                                      camera_pan_x: val,
                                    },
                                    re_render: false,
                                  });
                                  await loadAllData();
                                } catch {
                                  // Ignore
                                }
                              }}
                              className="flex-1 accent-emerald-400 h-1.5 bg-zinc-700 rounded-lg cursor-pointer"
                            />
                            <span className="text-[9px] font-mono text-emerald-400 w-7 text-right">
                              {clip.text_overlay_json?.camera_pan_x ?? 0}%
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          openProjectInStudio(clip.project_id, clip.id)
                        }
                        className="w-full py-2.5 px-4 rounded-xl text-xs font-extrabold bg-amber-500 hover:bg-amber-400 text-zinc-950 flex items-center justify-center gap-2 shadow-sm transition-all"
                      >
                        <Edit3 className="w-4 h-4" />
                        <span>ক্লিপ এডিট করুন (Edit Clip &amp; Subtitles)</span>
                      </button>

                      <button
                        onClick={() => setViralKitModalClip(clip)}
                        className="w-full py-2 px-3 rounded-xl text-xs font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>🚀 ভাইরাল টাইটেল, ক্যাপশন ও #ট্যাগ কপি করুন</span>
                      </button>

                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          onClick={() => {
                            if (isInlinePlaying) {
                              setPlayingDashboardClipId(null);
                            } else {
                              setDashClipTime(0);
                              setPlayingDashboardClipId(clip.id);
                            }
                          }}
                          className="py-2 px-2 rounded-xl text-xs font-bold bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-center transition-colors"
                        >
                          {isInlinePlaying ? "■ থামান" : "▶ প্লে"}
                        </button>

                        <button
                          onClick={async () => {
                            try {
                              await applyGeminiAiMagic(
                                clip.id,
                                clip.subtitle_language
                              );
                              await loadAllData();
                              setDashClipTime(0);
                              setPlayingDashboardClipId(clip.id);
                            } catch {
                              // Ignore
                            }
                          }}
                          className="py-2 px-2 rounded-xl text-xs font-bold bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-500/30 hover:bg-purple-500/25 flex items-center justify-center gap-1 transition-colors"
                          title="Gemini AI দিয়ে অটো সাবটাইটেল স্টাইল ও রঙ পরিবর্তন করুন"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>AI ডিজাইন</span>
                        </button>

                        <button
                          type="button"
                          disabled={downloadingClipId === clip.id}
                          onClick={async () => {
                            setDownloadingClipId(clip.id);
                            try {
                              await downloadClipVideoFile({
                                ...clip,
                                video_id: ytId || clip.video_id,
                              });
                            } catch {
                              // Ignore
                            } finally {
                              setDownloadingClipId(null);
                            }
                          }}
                          className="py-2 px-2 rounded-xl text-xs font-bold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center gap-1 transition-colors disabled:opacity-50"
                        >
                          {downloadingClipId === clip.id ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {downloadingClipId === clip.id
                              ? "রেন্ডার..."
                              : "ডাউনলোড"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Active Processing Pipeline Status (When a video is being processed) */}
        {dashboard?.recent_projects?.some((p) => p.status !== "completed") && (
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 text-amber-500 animate-spin" />
              প্রসেসিং স্ট্যাটাস (Processing Status)
            </h2>
            <div className="space-y-3">
              {dashboard.recent_projects
                .filter((p) => p.status !== "completed")
                .map((job) => (
                  <div
                    key={job.id}
                    className="p-5 rounded-2xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-bold">{job.title}</span>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          {job.stage_message}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-amber-500">
                          {job.progress}%
                        </span>
                        {job.status === "failed" && (
                          <button
                            onClick={() => handleRetryProject(job.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-zinc-950"
                          >
                            আবার চেষ্টা করুন
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-obsidian-950 overflow-hidden">
                      <div
                        style={{ width: `${Math.max(4, job.progress)}%` }}
                        className="h-full bg-amber-500 transition-all duration-500"
                      />
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* Recent Projects List */}
        {(dashboard?.recent_projects || []).length > 0 && (
          <section className="space-y-4">
            <div>
              <h2 className="text-base font-bold tracking-tight">
                আপনার প্রজেক্টসমূহ (Saved Projects)
              </h2>
              <p className="text-xs text-zinc-500">
                যেকোনো প্রজেক্ট ওপেন করে সবগুলো ক্লিপ একসাথে এডিট করুন।
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboard?.recent_projects.map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-2xl bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col justify-between shadow-sm"
                >
                  <div className="flex items-center gap-3 p-3.5">
                    {proj.thumbnail_url ? (
                      <img
                        src={proj.thumbnail_url}
                        alt={proj.title}
                        className="w-24 h-16 rounded-xl object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-24 h-16 rounded-xl bg-zinc-800 flex items-center justify-center shrink-0">
                        <Film className="w-6 h-6 text-zinc-500" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-xs sm:text-sm line-clamp-1">
                        {proj.title}
                      </h3>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        {proj.clips?.length || 0}টি ক্লিপ •{" "}
                        {formatSeconds(proj.duration_seconds)}
                      </p>
                    </div>
                  </div>

                  <div className="px-3.5 py-2.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-obsidian-950/40">
                    <button
                      onClick={() => openProjectInStudio(proj.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-zinc-950"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>সবগুলো ক্লিপ এডিট করুন</span>
                    </button>

                    <button
                      onClick={() => handleDeleteProject(proj.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500"
                      title="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
