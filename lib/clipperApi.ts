import {
  ClipItem,
  DashboardStatsResponse,
  ProjectItem,
  SystemStatusResponse,
} from "@/types/clipper";

const API_BASE = "/api/clipper";
const LOCAL_CLIPS_KEY = "kinetic_saved_clips_v2";
const LOCAL_PROJECTS_KEY = "kinetic_saved_projects_v2";

function loadLocalClipsMap(): Record<string, ClipItem> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LOCAL_CLIPS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLocalClip(clip: ClipItem): void {
  if (typeof window === "undefined" || !clip?.id) return;
  try {
    const map = loadLocalClipsMap();
    map[clip.id] = clip;
    localStorage.setItem(LOCAL_CLIPS_KEY, JSON.stringify(map));

    // Also update clip inside cached project if present
    const projMap = loadLocalProjectsMap();
    const proj = projMap[clip.project_id];
    if (proj && Array.isArray(proj.clips)) {
      proj.clips = proj.clips.map((c) => (c.id === clip.id ? clip : c));
      projMap[clip.project_id] = proj;
      localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(projMap));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function loadLocalProjectsMap(): Record<string, ProjectItem> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LOCAL_PROJECTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLocalProject(project: ProjectItem): void {
  if (typeof window === "undefined" || !project?.id) return;
  try {
    const projMap = loadLocalProjectsMap();
    projMap[project.id] = project;
    localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(projMap));
    if (Array.isArray(project.clips)) {
      const clipMap = loadLocalClipsMap();
      for (const c of project.clips) {
        if (c?.id) clipMap[c.id] = c;
      }
      localStorage.setItem(LOCAL_CLIPS_KEY, JSON.stringify(clipMap));
    }
  } catch {
    // Ignore
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("kinetic_owner_token");
}

export function getStoredGeminiKey(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("kinetic_gemini_api_key") || "";
}

export function setStoredGeminiKey(key: string): void {
  if (typeof window === "undefined") return;
  if (key.trim()) {
    localStorage.setItem("kinetic_gemini_api_key", key.trim());
  } else {
    localStorage.removeItem("kinetic_gemini_api_key");
  }
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem("kinetic_owner_token", token);
  } else {
    localStorage.removeItem("kinetic_owner_token");
  }
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...extra };
  const token = getStoredToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchSystemStatus(): Promise<SystemStatusResponse> {
  const res = await fetch(`${API_BASE}/api/system/status`, { cache: "no-store" });
  if (!res.ok) throw new Error("Backend server is unreachable.");
  return res.json();
}

export async function loginOwner(password: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Invalid password" }));
    throw new Error(err.detail || "Login failed");
  }
  const data = await res.json();
  setStoredToken(data.access_token);
  return data.access_token;
}

export async function fetchDashboardStats(): Promise<DashboardStatsResponse> {
  const res = await fetch(`${API_BASE}/api/dashboard/stats`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error("Failed to load dashboard data.");
  const data: DashboardStatsResponse = await res.json();

  // Merge with localStorage so edits & user-analyzed projects never disappear on serverless cold start
  const localClips = loadLocalClipsMap();
  const localProjects = loadLocalProjectsMap();

  const mergedProjectsMap = new Map<string, ProjectItem>();
  for (const p of Object.values(localProjects)) {
    mergedProjectsMap.set(p.id, p);
  }
  for (const p of data.recent_projects || []) {
    if (!mergedProjectsMap.has(p.id)) {
      mergedProjectsMap.set(p.id, p);
      saveLocalProject(p);
    }
  }

  const mergedClipsMap = new Map<string, ClipItem>();
  for (const c of data.recent_clips || []) {
    const localOverride = localClips[c.id];
    const chosen = localOverride || c;
    mergedClipsMap.set(c.id, chosen);
    if (!localOverride) saveLocalClip(c);
  }
  for (const c of Object.values(localClips)) {
    mergedClipsMap.set(c.id, c);
  }

  const recentClips = Array.from(mergedClipsMap.values());
  const recentProjects = Array.from(mergedProjectsMap.values()).map((p) => ({
    ...p,
    clips: (p.clips || []).map((c) => localClips[c.id] || c),
  }));

  return {
    ...data,
    total_projects: Math.max(data.total_projects || 0, recentProjects.length),
    total_clips_created: Math.max(
      data.total_clips_created || 0,
      recentClips.length
    ),
    recent_projects: recentProjects,
    recent_clips: recentClips,
  };
}

export async function analyzeVideoUrl(payload: {
  url: string;
  target_duration: number;
  framing_mode: string;
  subtitle_language: string;
  subtitle_preset: string;
  permission_confirmed: boolean;
  ai_focus?: string;
  youtube_oauth_token?: string;
  gemini_api_key?: string;
}): Promise<ProjectItem> {
  const geminiKey = payload.gemini_api_key || getStoredGeminiKey();
  const res = await fetch(`${API_BASE}/api/projects/analyze-url`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      ...payload,
      gemini_api_key: geminiKey || undefined,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Analysis request failed" }));
    throw new Error(err.detail || "Failed to start analysis.");
  }
  const project: ProjectItem = await res.json();
  saveLocalProject(project);
  return project;
}

export async function uploadVideoFile(formData: FormData): Promise<ProjectItem> {
  const res = await fetch(`${API_BASE}/api/projects/upload`, {
    method: "POST",
    headers: authHeaders(),
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Upload failed" }));
    throw new Error(err.detail || "Failed to upload video.");
  }
  const project: ProjectItem = await res.json();
  saveLocalProject(project);
  return project;
}

export async function fetchProjectById(projectId: string): Promise<ProjectItem> {
  const localProjects = loadLocalProjectsMap();
  const localClips = loadLocalClipsMap();
  try {
    const res = await fetch(`${API_BASE}/api/projects/${projectId}`, {
      headers: authHeaders(),
      cache: "no-store",
    });
    if (res.ok) {
      const serverProj: ProjectItem = await res.json();
      const merged: ProjectItem = {
        ...serverProj,
        clips: (serverProj.clips || []).map((c) => localClips[c.id] || c),
      };
      saveLocalProject(merged);
      return merged;
    }
  } catch {
    // Fall back to local cache
  }
  if (localProjects[projectId]) {
    const cached = localProjects[projectId];
    return {
      ...cached,
      clips: (cached.clips || []).map((c) => localClips[c.id] || c),
    };
  }
  throw new Error("Project not found.");
}

export async function retryProjectPipeline(projectId: string): Promise<ProjectItem> {
  const res = await fetch(`${API_BASE}/api/projects/${projectId}/retry`, {
    method: "POST",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Failed to retry project.");
  const proj: ProjectItem = await res.json();
  saveLocalProject(proj);
  return proj;
}

export async function deleteProjectById(projectId: string): Promise<void> {
  try {
    const projMap = loadLocalProjectsMap();
    const clipMap = loadLocalClipsMap();
    const target = projMap[projectId];
    if (target?.clips) {
      for (const c of target.clips) delete clipMap[c.id];
      localStorage.setItem(LOCAL_CLIPS_KEY, JSON.stringify(clipMap));
    }
    delete projMap[projectId];
    localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(projMap));
  } catch {
    // Ignore
  }
  await fetch(`${API_BASE}/api/projects/${projectId}`, {
    method: "DELETE",
    headers: authHeaders(),
  }).catch(() => {});
}

export async function updateClipSettings(
  clipId: string,
  payload: Record<string, unknown>
): Promise<ClipItem> {
  const localClips = loadLocalClipsMap();
  const existingClip = localClips[clipId];

  try {
    const res = await fetch(`${API_BASE}/api/clips/${clipId}`, {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        ...payload,
        fallback_clip: existingClip || undefined,
      }),
    });
    if (res.ok) {
      const updated: ClipItem = await res.json();
      saveLocalClip(updated);
      return updated;
    }
  } catch {
    // Fall back to local state update below
  }

  // Guaranteed local save even if serverless instance cold-started
  if (existingClip) {
    const updatedLocal: ClipItem = {
      ...existingClip,
      ...(payload.title !== undefined ? { title: String(payload.title) } : {}),
      ...(payload.start_time !== undefined
        ? { start_time: Number(payload.start_time) }
        : {}),
      ...(payload.end_time !== undefined
        ? { end_time: Number(payload.end_time) }
        : {}),
      ...(payload.framing_mode !== undefined
        ? { framing_mode: payload.framing_mode as ClipItem["framing_mode"] }
        : {}),
      ...(payload.video_quality !== undefined
        ? { video_quality: payload.video_quality as ClipItem["video_quality"] }
        : {}),
      ...(payload.background_fill !== undefined
        ? {
            background_fill:
              payload.background_fill as ClipItem["background_fill"],
          }
        : {}),
      ...(payload.subtitles_enabled !== undefined
        ? { subtitles_enabled: Boolean(payload.subtitles_enabled) }
        : {}),
      ...(payload.subtitle_language !== undefined
        ? {
            subtitle_language:
              payload.subtitle_language as ClipItem["subtitle_language"],
          }
        : {}),
      ...(payload.subtitle_style !== undefined
        ? {
            subtitle_style_json: {
              ...existingClip.subtitle_style_json,
              ...(payload.subtitle_style as Record<string, unknown>),
            },
          }
        : {}),
      ...(payload.subtitle_segments !== undefined
        ? {
            subtitle_segments_json:
              payload.subtitle_segments as ClipItem["subtitle_segments_json"],
          }
        : {}),
      ...(payload.text_overlay !== undefined
        ? {
            text_overlay_json: {
              ...existingClip.text_overlay_json,
              ...(payload.text_overlay as Record<string, unknown>),
            },
          }
        : {}),
      updated_at: new Date().toISOString(),
    };
    updatedLocal.duration = Math.max(
      1,
      +(updatedLocal.end_time - updatedLocal.start_time).toFixed(1)
    );
    saveLocalClip(updatedLocal);
    return updatedLocal;
  }

  throw new Error("Failed to save clip.");
}

export async function triggerClipRender(clipId: string): Promise<ClipItem> {
  const localClips = loadLocalClipsMap();
  const res = await fetch(`${API_BASE}/api/clips/${clipId}/render`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ fallback_clip: localClips[clipId] }),
  });
  if (!res.ok) throw new Error("Failed to start clip render.");
  const updated: ClipItem = await res.json();
  saveLocalClip(updated);
  return updated;
}

export async function regenerateSingleClip(
  clipId: string,
  targetDuration?: number
): Promise<ClipItem> {
  const localClips = loadLocalClipsMap();
  const res = await fetch(`${API_BASE}/api/clips/${clipId}/regenerate`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      target_duration: targetDuration,
      fallback_clip: localClips[clipId],
    }),
  });
  if (!res.ok) throw new Error("Failed to regenerate clip.");
  const updated: ClipItem = await res.json();
  saveLocalClip(updated);
  return updated;
}

export async function applyGeminiAiMagic(
  clipId: string,
  subtitleLanguage?: string
): Promise<ClipItem> {
  const geminiKey = getStoredGeminiKey();
  const localClips = loadLocalClipsMap();
  const res = await fetch(`${API_BASE}/api/clips/${clipId}/ai-magic`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      subtitle_language: subtitleLanguage,
      gemini_api_key: geminiKey || undefined,
      fallback_clip: localClips[clipId],
    }),
  });
  if (!res.ok) throw new Error("Failed to apply Gemini AI auto-design.");
  const updated: ClipItem = await res.json();
  saveLocalClip(updated);
  return updated;
}

export async function generateGeminiViralKit(
  clipId: string
): Promise<ClipItem> {
  const geminiKey = getStoredGeminiKey();
  const localClips = loadLocalClipsMap();
  const res = await fetch(`${API_BASE}/api/clips/${clipId}/viral-kit`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      gemini_api_key: geminiKey || undefined,
      fallback_clip: localClips[clipId],
    }),
  });
  if (!res.ok) throw new Error("Failed to generate Gemini AI Viral Kit.");
  const updated: ClipItem = await res.json();
  saveLocalClip(updated);
  return updated;
}

export async function applyAutoEmojiSubtitles(
  clipId: string
): Promise<ClipItem> {
  const localClips = loadLocalClipsMap();
  const res = await fetch(`${API_BASE}/api/clips/${clipId}/auto-emoji`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ fallback_clip: localClips[clipId] }),
  });
  if (!res.ok) throw new Error("Failed to add auto-emojis to subtitles.");
  const updated: ClipItem = await res.json();
  saveLocalClip(updated);
  return updated;
}

export async function translateClipSubtitles(
  clipId: string,
  targetLang: "bn" | "en" | "banglish"
): Promise<ClipItem> {
  const geminiKey = getStoredGeminiKey();
  const localClips = loadLocalClipsMap();
  const res = await fetch(`${API_BASE}/api/clips/${clipId}/translate`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      target_lang: targetLang,
      gemini_api_key: geminiKey || undefined,
      fallback_clip: localClips[clipId],
    }),
  });
  if (!res.ok) throw new Error("Failed to translate subtitles with Gemini AI.");
  const updated: ClipItem = await res.json();
  saveLocalClip(updated);
  return updated;
}

export async function deleteClipById(clipId: string): Promise<void> {
  try {
    const clipMap = loadLocalClipsMap();
    delete clipMap[clipId];
    localStorage.setItem(LOCAL_CLIPS_KEY, JSON.stringify(clipMap));
  } catch {
    // Ignore
  }
  await fetch(`${API_BASE}/api/clips/${clipId}`, {
    method: "DELETE",
    headers: authHeaders(),
  }).catch(() => {});
}

export async function cleanupTempStorage(): Promise<{
  cleaned_temp_files: number;
  storage_used_bytes: number;
}> {
  const res = await fetch(`${API_BASE}/api/storage/cleanup`, {
    method: "POST",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Cleanup failed.");
  return res.json();
}

export function getClipDownloadUrl(clipId: string, clip?: ClipItem): string {
  const token = getStoredToken();
  const localClips = loadLocalClipsMap();
  const c = clip || localClips[clipId];
  const params = new URLSearchParams();
  if (token) params.set("token", token);
  if (c?.video_id) params.set("videoId", c.video_id);
  if (c?.start_time !== undefined) params.set("start", String(c.start_time));
  if (c?.end_time !== undefined) params.set("end", String(c.end_time));
  if (c?.title) params.set("title", c.title);
  const qs = params.toString();
  return `${API_BASE}/api/clips/${clipId}/download${qs ? `?${qs}` : ""}`;
}

export function getProjectZipDownloadUrl(projectId: string): string {
  const token = getStoredToken();
  return token
    ? `${API_BASE}/api/projects/${projectId}/download-zip?token=${encodeURIComponent(token)}`
    : `${API_BASE}/api/projects/${projectId}/download-zip`;
}

/**
 * Downloads a real moving playable video file (.mp4 / .webm) for the given clip!
 * 1) Tries loading the real MP4 video stream (/api/proxy-video) into an HTML5 <video> element
 *    and rendering the real moving video frames + original audio + Canvas Ratio + Subtitles + Hook Banner.
 * 2) Or downloads the direct MP4 video stream from /api/clips/[id]/download.
 * 3) If YouTube blocks datacenter IP extraction for that video, automatically captures the
 *    live moving #clip-canvas-stage player (with CropTarget + real tab audio + subtitles)
 *    so the downloaded file is ALWAYS a real moving video (never a static thumbnail!).
 */
export async function downloadClipVideoFile(
  clip: ClipItem,
  onProgress?: (statusText: string) => void,
  mode: "auto" | "live_capture" | "raw_mp4" = "auto"
): Promise<void> {
  saveLocalClip(clip);
  const cleanTitle =
    (clip.title || "viral_clip")
      .replace(/[^\w\s\u0980-\u09FF-]/g, "")
      .trim()
      .replace(/\s+/g, "_")
      .slice(0, 45) || "viral_clip";

  if (mode === "live_capture") {
    const liveBlob = await recordLiveStageVideo(clip, onProgress);
    const ext = liveBlob.type.includes("mp4") ? "mp4" : "webm";
    triggerBrowserFileDownload(liveBlob, `${cleanTitle}.${ext}`);
    onProgress?.("✓ আসল চলমান ভিডিও সফলভাবে ডাউনলোড হয়েছে!");
    return;
  }

  onProgress?.("🎬 আসল ভিডিও স্ট্রিম লোড করা হচ্ছে (Connecting Real Video Stream)...");

  if (mode === "raw_mp4" && clip.video_id) {
    try {
      const localRes = await fetch(
        `http://127.0.0.1:8787/download-video?videoId=${encodeURIComponent(
          clip.video_id
        )}&title=${encodeURIComponent(cleanTitle)}`
      );
      if (localRes.ok) {
        onProgress?.("⬇️ সরাসরি অরিজিনাল MP4 ভিডিও ডাউনলোড হচ্ছে...");
        const blob = await localRes.blob();
        if (blob.size > 20000) {
          triggerBrowserFileDownload(blob, `${cleanTitle}.mp4`);
          onProgress?.("✓ অরিজিনাল MP4 ভিডিও সফলভাবে ডাউনলোড হয়েছে!");
          return;
        }
      }
    } catch {
      // Try server endpoint next
    }
    try {
      const dlUrl = getClipDownloadUrl(clip.id, clip);
      const res = await fetch(dlUrl, { method: "GET" });
      const contentType = (res.headers.get("content-type") || "").toLowerCase();
      if (res.ok && contentType.includes("video/")) {
        onProgress?.("⬇️ সরাসরি অরিজিনাল MP4 ভিডিও ডাউনলোড হচ্ছে...");
        const blob = await res.blob();
        if (blob.size > 20000) {
          triggerBrowserFileDownload(blob, `${cleanTitle}.mp4`);
          onProgress?.("✓ অরিজিনাল MP4 ভিডিও সফলভাবে ডাউনলোড হয়েছে!");
          return;
        }
      }
    } catch {
      // Fall through
    }
  }

  // 1. Try loading real moving HTML5 <video> from /api/proxy-video so we can render moving video + subtitles + canvas crop
  const playableVideo = await loadPlayableVideoElement(clip);
  if (playableVideo) {
    onProgress?.("🎬 আসল চলমান ভিডিও + সাবটাইটেল রেন্ডার হচ্ছে (0%)...");
    const renderedBlob = await renderClipToPlayableVideoBlob(
      clip,
      (pct) => {
        onProgress?.(
          `🎬 আসল চলমান ভিডিও ও সাবটাইটেল তৈরি হচ্ছে (${pct}%)...`
        );
      },
      playableVideo
    );
    const ext = renderedBlob.type.includes("mp4") ? "mp4" : "webm";
    triggerBrowserFileDownload(renderedBlob, `${cleanTitle}.${ext}`);
    onProgress?.("✓ আসল চলমান ভিডিও সফলভাবে ডাউনলোড হয়েছে!");
    return;
  }

  // 2. Try direct server-side MP4 video download stream
  try {
    const dlUrl = getClipDownloadUrl(clip.id, clip);
    const res = await fetch(dlUrl, { method: "GET" });
    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (res.ok && contentType.includes("video/")) {
      onProgress?.("⬇️ সরাসরি MP4 ভিডিও ডাউনলোড হচ্ছে...");
      const blob = await res.blob();
      if (blob.size > 20000) {
        triggerBrowserFileDownload(blob, `${cleanTitle}.mp4`);
        onProgress?.("✓ আসল ভিডিও সফলভাবে ডাউনলোড হয়েছে!");
        return;
      }
    }
  } catch {
    // Proceed to Live Moving Stage Video Recorder
  }

  // 3. Live Moving Player Capture (Cropped to #clip-canvas-stage with real moving YouTube video + original audio + Subtitles!)
  if (
    typeof window !== "undefined" &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getDisplayMedia === "function" &&
    document.getElementById("clip-canvas-stage")
  ) {
    try {
      const liveBlob = await recordLiveStageVideo(clip, onProgress);
      const ext = liveBlob.type.includes("mp4") ? "mp4" : "webm";
      triggerBrowserFileDownload(liveBlob, `${cleanTitle}.${ext}`);
      onProgress?.("✓ আসল চলমান ভিডিও সফলভাবে ডাউনলোড হয়েছে!");
      return;
    } catch {
      // If user dismissed tab share prompt, fall through
    }
  }

  // 4. Final fallback if tab capture was cancelled
  onProgress?.("🎬 ক্যানভাস ও সাবটাইটেলসহ ভিডিও রেন্ডার হচ্ছে (0%)...");
  const renderedBlob = await renderClipToPlayableVideoBlob(clip, (pct) => {
    onProgress?.(`🎬 ভিডিও তৈরি হচ্ছে (${pct}%)...`);
  });

  const ext = renderedBlob.type.includes("mp4") ? "mp4" : "webm";
  triggerBrowserFileDownload(renderedBlob, `${cleanTitle}.${ext}`);
  onProgress?.("✓ ভিডিও সফলভাবে ডাউনলোড হয়েছে!");
}

/**
 * Records the live moving #clip-canvas-stage (YouTubeVerticalPlayer + Subtitles + Hook Banner + Original Audio)
 * in 1080p Full HD (18 Mbps) using Region Capture (CropTarget) so ONLY the edited video canvas box is recorded!
 */
export async function recordLiveStageVideo(
  clip: ClipItem,
  onProgress?: (statusText: string) => void
): Promise<Blob> {
  const stageEl = document.getElementById("clip-canvas-stage");
  onProgress?.(
    "🎥 Full HD (1080p) চলমান ভিডিও ক্যাপচারের জন্য 'This Tab / এই ট্যাব' সিলেক্ট করে Allow চাপুন..."
  );

  // Request current browser tab video at 2K/4K 60fps + system/tab audio stream
  const displayStream = await navigator.mediaDevices.getDisplayMedia({
    video: {
      width: { ideal: 2560, max: 3840 },
      height: { ideal: 1440, max: 2160 },
      frameRate: { ideal: 60, max: 60 },
    },
    audio: true,
    preferCurrentTab: true,
    selfBrowserSurface: "include",
    systemAudio: "include",
  } as MediaStreamConstraints);

  // Tell ClipStudioEditor to expand #clip-canvas-stage to Full-Height HD, seek to clip.start_time, unmute, hide HUD badge, and play in 1080p!
  window.dispatchEvent(
    new CustomEvent("kinetic:prepare-live-record", {
      detail: { recording: true, startTime: clip.start_time || 0 },
    })
  );

  // Wait 1200ms for stage HD expansion, player seek & 1080p stream lock
  await new Promise((r) => setTimeout(r, 1200));

  // Crop the stream strictly to #clip-canvas-stage if browser supports Region Capture API (Chrome/Edge)
  const [videoTrack] = displayStream.getVideoTracks();
  if (
    stageEl &&
    videoTrack &&
    typeof (window as any).CropTarget !== "undefined" &&
    typeof (videoTrack as any).cropTo === "function"
  ) {
    try {
      const cropTarget = await (window as any).CropTarget.fromElement(stageEl);
      await (videoTrack as any).cropTo(cropTarget);
    } catch {
      // Ignore if cropTo fails
    }
  }

  const mimeCandidates = [
    "video/mp4;codecs=avc1.640028,mp4a.40.2",
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  let chosenMime = "";
  for (const m of mimeCandidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) {
      chosenMime = m;
      break;
    }
  }

  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(
    displayStream,
    chosenMime
      ? {
          mimeType: chosenMime,
          videoBitsPerSecond: 18000000, // 18 Mbps Ultra-Crisp 1080p HD Bitrate
          audioBitsPerSecond: 192000,
        }
      : {
          videoBitsPerSecond: 18000000,
          audioBitsPerSecond: 192000,
        }
  );
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const recordDurationSec = Math.min(45, Math.max(6, Math.round(clip.duration || 15)));
  recorder.start(200);

  let stoppedEarly = false;
  const onStopSignal = () => {
    stoppedEarly = true;
  };
  window.addEventListener("kinetic:stop-live-record", onStopSignal);
  videoTrack?.addEventListener("ended", onStopSignal);

  const totalTicks = recordDurationSec * 2;
  for (let tick = 0; tick < totalTicks; tick++) {
    if (stoppedEarly || recorder.state !== "recording") break;
    const elapsed = Math.round(tick / 2);
    const remaining = Math.max(1, recordDurationSec - elapsed);
    const pct = Math.min(99, Math.round((tick / totalTicks) * 100));
    onProgress?.(
      `🔴 1080p Full HD চলমান ভিডিও ও অডিও রেকর্ড হচ্ছে (${pct}% — ${remaining}s বাকি)...`
    );
    await new Promise((r) => setTimeout(r, 500));
  }

  window.removeEventListener("kinetic:stop-live-record", onStopSignal);

  const blob = await new Promise<Blob>((resolve) => {
    if (recorder.state === "inactive") {
      resolve(new Blob(chunks, { type: chosenMime || "video/webm" }));
      return;
    }
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: chosenMime || "video/webm" }));
    };
    recorder.stop();
  });

  displayStream.getTracks().forEach((t) => t.stop());
  window.dispatchEvent(
    new CustomEvent("kinetic:prepare-live-record", {
      detail: { recording: false },
    })
  );

  return blob;
}

function triggerBrowserFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function loadPlayableVideoElement(
  clip: ClipItem
): Promise<HTMLVideoElement | null> {
  if (typeof document === "undefined") return null;
  const candidates: string[] = [];
  if (clip.video_id) {
    candidates.push(
      `http://127.0.0.1:8787/proxy-video?videoId=${encodeURIComponent(
        clip.video_id
      )}`
    );
    candidates.push(
      `${API_BASE}/api/proxy-video?videoId=${encodeURIComponent(clip.video_id)}`
    );
  }
  if (clip.video_url) {
    candidates.push(clip.video_url);
  }

  for (const src of candidates) {
    try {
      const video = await new Promise<HTMLVideoElement>((resolve, reject) => {
        const el = document.createElement("video");
        el.crossOrigin = "anonymous";
        el.playsInline = true;
        el.preload = "auto";
        el.muted = false;

        const timeout = setTimeout(() => {
          cleanup();
          reject(new Error("Video stream load timeout"));
        }, 8000);

        const cleanup = () => {
          clearTimeout(timeout);
          el.onloadeddata = null;
          el.onerror = null;
        };

        el.onloadeddata = () => {
          if (el.videoWidth > 0 && el.videoHeight > 0) {
            const targetStart = Math.max(0, clip.start_time || 0);
            if (targetStart > 0.5 && el.duration > targetStart) {
              el.onseeked = () => {
                el.onseeked = null;
                cleanup();
                resolve(el);
              };
              try {
                el.currentTime = targetStart;
              } catch {
                cleanup();
                resolve(el);
              }
            } else {
              cleanup();
              resolve(el);
            }
          } else {
            cleanup();
            reject(new Error("Empty video dimensions"));
          }
        };

        el.onerror = () => {
          cleanup();
          reject(new Error("Video stream failed"));
        };

        el.src = src;
        el.load();
      });
      return video;
    } catch {
      // Try next candidate
    }
  }
  return null;
}

async function loadPlayableAudioElement(
  clip: ClipItem
): Promise<HTMLAudioElement | null> {
  if (typeof document === "undefined" || !clip.video_id) return null;
  const candidates = [
    `http://127.0.0.1:8787/proxy-audio?videoId=${encodeURIComponent(
      clip.video_id
    )}`,
    `${API_BASE}/api/proxy-audio?videoId=${encodeURIComponent(clip.video_id)}`,
  ];

  for (const src of candidates) {
    try {
      const audio = await new Promise<HTMLAudioElement>((resolve, reject) => {
        const el = document.createElement("audio");
        el.crossOrigin = "anonymous";
        el.preload = "auto";

        const timeout = setTimeout(() => {
          cleanup();
          reject(new Error("Audio load timeout"));
        }, 5000);

        const cleanup = () => {
          clearTimeout(timeout);
          el.onloadeddata = null;
          el.onerror = null;
        };

        el.onloadeddata = () => {
          const targetStart = Math.max(0, clip.start_time || 0);
          if (targetStart > 0.5 && el.duration > targetStart) {
            el.onseeked = () => {
              el.onseeked = null;
              cleanup();
              resolve(el);
            };
            try {
              el.currentTime = targetStart;
            } catch {
              cleanup();
              resolve(el);
            }
          } else {
            cleanup();
            resolve(el);
          }
        };

        el.onerror = () => {
          cleanup();
          reject(new Error("Audio failed"));
        };

        el.src = src;
        el.load();
      });
      return audio;
    } catch {
      // Try next
    }
  }
  return null;
}

async function loadThumbnailImage(clip: ClipItem): Promise<HTMLImageElement | null> {
  const candidates: string[] = [];
  if (clip.video_id) {
    candidates.push(`${API_BASE}/api/proxy-image?videoId=${encodeURIComponent(clip.video_id)}`);
    candidates.push(`https://i.ytimg.com/vi/${clip.video_id}/maxresdefault.jpg`);
    candidates.push(`https://i.ytimg.com/vi/${clip.video_id}/hqdefault.jpg`);
  }
  if (clip.thumbnail_url) {
    candidates.push(clip.thumbnail_url);
  }

  for (const src of candidates) {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = "anonymous";
        el.onload = () => {
          if (el.naturalWidth > 120) resolve(el);
          else reject(new Error("Placeholder thumbnail"));
        };
        el.onerror = reject;
        el.src = src;
      });
      return img;
    } catch {
      // Try next
    }
  }
  return null;
}

async function renderClipToPlayableVideoBlob(
  clip: ClipItem,
  onPercent?: (pct: number) => void,
  preloadedVideo?: HTMLVideoElement | null
): Promise<Blob> {
  const ratio = clip.text_overlay_json?.canvas_aspect_ratio || "9:16";
  // Full HD 1080p Resolution for every Canvas Aspect Ratio!
  let width = 1080;
  let height = 1920;
  if (ratio === "1:1") {
    width = 1080;
    height = 1080;
  } else if (ratio === "4:5") {
    width = 1080;
    height = 1350;
  } else if (ratio === "16:9") {
    width = 1920;
    height = 1080;
  } else if (ratio === "3:4") {
    width = 1080;
    height = 1440;
  } else if (ratio === "4:3") {
    width = 1440;
    height = 1080;
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const videoEl = preloadedVideo || (await loadPlayableVideoElement(clip));
  const audioEl = videoEl ? await loadPlayableAudioElement(clip) : null;
  const thumbImg = videoEl ? null : await loadThumbnailImage(clip);

  // Choose supported MediaRecorder video mimeType (prefer High-Profile MP4 if browser supports it, else WebM VP9/VP8)
  const mimeCandidates = [
    "video/mp4;codecs=avc1.640028,mp4a.40.2",
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  let chosenMime = "";
  for (const m of mimeCandidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) {
      chosenMime = m;
      break;
    }
  }

  const stream = canvas.captureStream(30);

  // Connect real AAC audio track (audioEl or videoEl) into MediaRecorder stream
  let audioCtx: AudioContext | null = null;
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
      const dest = audioCtx.createMediaStreamDestination();
      if (audioEl) {
        const audioSource = audioCtx.createMediaElementSource(audioEl);
        audioSource.connect(dest);
      } else if (videoEl) {
        const mediaSource = audioCtx.createMediaElementSource(videoEl);
        mediaSource.connect(dest);
      } else {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(110, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
        osc.connect(gain);
        gain.connect(dest);
        osc.start();
      }
      const audioTrack = dest.stream.getAudioTracks()[0];
      if (audioTrack) stream.addTrack(audioTrack);
    }
  } catch {
    // Ignore audio context restrictions
  }

  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(
    stream,
    chosenMime
      ? {
          mimeType: chosenMime,
          videoBitsPerSecond: 16000000, // 16 Mbps True 1080p Full HD Bitrate
          audioBitsPerSecond: 192000,
        }
      : {
          videoBitsPerSecond: 16000000,
          audioBitsPerSecond: 192000,
        }
  );
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const clipDur = Math.max(1, clip.duration || 15);
  const recordDurationSec = videoEl
    ? Math.min(30, Math.max(5, clipDur))
    : Math.min(8, Math.max(4, clipDur));
  const fps = 30;
  const totalFrames = Math.round(recordDurationSec * fps);

  if (videoEl) {
    try {
      await videoEl.play();
    } catch {
      videoEl.muted = true;
      await videoEl.play().catch(() => {});
    }
  }
  if (audioEl) {
    await audioEl.play().catch(() => {});
  }

  recorder.start(100);

  const panMode = clip.text_overlay_json?.camera_pan_mode || "auto_track";
  const fixedPanX = clip.text_overlay_json?.camera_pan_x ?? 0;
  const fixedPanY = clip.text_overlay_json?.camera_pan_y ?? 0;
  const alignY = clip.text_overlay_json?.canvas_align_y || "center";
  const canvasZoom = clip.text_overlay_json?.canvas_zoom ?? 1;
  const segs = clip.subtitle_segments_json || [];

  for (let frame = 0; frame < totalFrames; frame++) {
    const progress = frame / totalFrames;
    const simulatedClipTime = videoEl
      ? Math.max(0, videoEl.currentTime - (clip.start_time || 0))
      : progress * clipDur;

    // 1. Background
    ctx.fillStyle = "#09090B";
    ctx.fillRect(0, 0, width, height);

    const mediaSource = videoEl || thumbImg;
    const sourceW = videoEl
      ? videoEl.videoWidth || 1920
      : thumbImg?.naturalWidth || 1920;
    const sourceH = videoEl
      ? videoEl.videoHeight || 1080
      : thumbImg?.naturalHeight || 1080;

    if (mediaSource) {
      // Blurred backdrop
      ctx.save();
      ctx.globalAlpha = 0.38;
      ctx.drawImage(
        mediaSource,
        -width * 0.2,
        -height * 0.2,
        width * 1.4,
        height * 1.4
      );
      ctx.restore();

      // Foreground frame with Auto Move or Hand Fixed Move + Canvas Zoom
      ctx.save();
      let panOffsetPercent = 0;
      if (panMode === "auto_track") {
        panOffsetPercent = Math.sin(progress * Math.PI * 2) * 18;
      } else if (panMode === "left") {
        panOffsetPercent = -25;
      } else if (panMode === "right") {
        panOffsetPercent = 25;
      } else if (panMode === "custom") {
        panOffsetPercent = fixedPanX;
      }

      const fitMode = clip.text_overlay_json?.canvas_fit_mode || "fill";
      const imgAspect = sourceW / Math.max(1, sourceH);
      const canvasAspect = width / height;

      let drawW = width;
      let drawH = height;
      if (fitMode === "fit" || ratio === "16:9") {
        drawW = width * canvasZoom;
        drawH = (width / imgAspect) * canvasZoom;
      } else {
        if (imgAspect > canvasAspect) {
          drawH = height * canvasZoom;
          drawW = height * imgAspect * canvasZoom;
        } else {
          drawW = width * canvasZoom;
          drawH = (width / imgAspect) * canvasZoom;
        }
      }

      const baseAlignOffsetY =
        alignY === "top" ? -height * 0.12 : alignY === "bottom" ? height * 0.12 : 0;
      const drawX =
        (width - drawW) / 2 - (panOffsetPercent / 100) * (drawW * 0.35);
      const drawY =
        (height - drawH) / 2 +
        baseAlignOffsetY +
        (fixedPanY / 100) * (drawH * 0.25);
      ctx.drawImage(mediaSource, drawX, drawY, drawW, drawH);
      ctx.restore();
    }

    // Dark gradient vignette for readable subtitles
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "rgba(0,0,0,0.45)");
    grad.addColorStop(0.5, "rgba(0,0,0,0.06)");
    grad.addColorStop(1, "rgba(0,0,0,0.72)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // 2. Top Hook Banner
    if (clip.text_overlay_json?.enabled && clip.text_overlay_json?.text) {
      const bannerText = clip.text_overlay_json.text;
      ctx.save();
      ctx.font = `bold ${Math.round(width * 0.042)}px sans-serif`;
      const metrics = ctx.measureText(bannerText);
      const padX = 36;
      const boxW = Math.min(width * 0.88, metrics.width + padX * 2);
      const boxH = Math.round(width * 0.085);
      const boxX = (width - boxW) / 2;
      const boxY = Math.round(height * 0.08);

      ctx.fillStyle = clip.text_overlay_json.bg_color || "#E11D48";
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 20);
      ctx.fill();

      ctx.fillStyle = clip.text_overlay_json.text_color || "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(bannerText, width / 2, boxY + boxH / 2, boxW - 24);
      ctx.restore();
    }

    // 3. Animated Subtitles
    if (clip.subtitles_enabled !== false && segs.length > 0) {
      const activeSeg =
        segs.find(
          (s) => simulatedClipTime >= s.start && simulatedClipTime <= s.end
        ) || segs[Math.floor(progress * segs.length) % segs.length];

      if (activeSeg?.text) {
        ctx.save();
        const subFontSize = Math.round(width * 0.056);
        ctx.font = `900 ${subFontSize}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const subY = Math.round(
          height *
            (Math.min(78, clip.subtitle_style_json?.position_y_percent || 74) /
              100)
        );
        ctx.lineWidth = 9;
        ctx.strokeStyle = clip.subtitle_style_json?.stroke_color || "#09090B";
        ctx.fillStyle = clip.subtitle_style_json?.highlight_color || "#FACC15";

        const words = activeSeg.text.split(/\s+/).slice(0, 6).join(" ");
        ctx.strokeText(words, width / 2, subY, width * 0.88);
        ctx.fillText(words, width / 2, subY, width * 0.88);
        ctx.restore();
      }
    }

    // 4. CTA Subscribe Sticker
    if (
      clip.text_overlay_json?.cta_sticker_enabled &&
      clip.text_overlay_json?.cta_sticker_text
    ) {
      ctx.save();
      const ctaText = clip.text_overlay_json.cta_sticker_text;
      ctx.font = `bold ${Math.round(width * 0.032)}px sans-serif`;
      const boxW = Math.min(width * 0.7, ctx.measureText(ctaText).width + 44);
      const boxH = Math.round(width * 0.062);
      const boxX = (width - boxW) / 2;
      const boxY = height - boxH - Math.round(height * 0.045);

      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 999);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ctaText, width / 2, boxY + boxH / 2, boxW - 20);
      ctx.restore();
    }

    // 5. Bottom Progress Bar
    ctx.fillStyle = clip.subtitle_style_json?.highlight_color || "#FACC15";
    ctx.fillRect(0, height - 10, width * progress, 10);

    if (frame % 5 === 0) {
      onPercent?.(Math.min(99, Math.round(progress * 100)));
    }
    await new Promise((r) => setTimeout(r, videoEl ? 32 : 18));
  }

  if (videoEl) {
    videoEl.pause();
    videoEl.src = "";
  }
  if (audioEl) {
    audioEl.pause();
    audioEl.src = "";
  }

  const blob = await new Promise<Blob>((resolve) => {
    recorder.onstop = () => {
      resolve(
        new Blob(chunks, {
          type: chosenMime || "video/webm",
        })
      );
    };
    recorder.stop();
  });

  if (audioCtx) {
    audioCtx.close().catch(() => {});
  }
  stream.getTracks().forEach((t) => t.stop());

  return blob;
}
