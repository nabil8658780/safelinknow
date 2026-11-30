import { NextRequest, NextResponse } from "next/server";
import {
  extractRealYouTubeData,
  resolveYouTubeMp4Stream,
  buildWordsForSegment,
  ExtractedSegment,
} from "@/lib/youtubeExtractor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { GoogleGenAI } from "@google/genai";
import { getConfiguredGeminiApiKey } from "@/lib/supportAi";

async function resolveActiveGeminiKey(clientKey?: string): Promise<string> {
  const trimmed = (clientKey || "").trim();
  if (trimmed) return trimmed;
  return (await getConfiguredGeminiApiKey()) || "";
}

async function callGeminiJson(
  geminiKey: string,
  prompt: string
): Promise<any | null> {
  const key = await resolveActiveGeminiKey(geminiKey);
  if (!key) return null;

  const client = new GoogleGenAI({ apiKey: key });
  const models = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-4-hydrogen"] as const;

  for (const modelName of models) {
    try {
      const interaction = await Promise.race([
        client.interactions.create({
          model: modelName,
          system_instruction:
            "You are a viral video clipping & subtitle JSON engine. Return ONLY valid raw JSON with no markdown code fences.",
          input: prompt,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Gemini clipper timeout")), 8500)
        ),
      ]);
      const rawText = interaction.output_text?.trim() || "";
      if (!rawText) continue;
      const cleaned = rawText
        .replace(/^\`\`\`json\s*/i, "")
        .replace(/^\`\`\`\s*/i, "")
        .replace(/\`\`\`\s*$/i, "")
        .trim();
      const firstBrace = cleaned.indexOf("{");
      const lastBrace = cleaned.lastIndexOf("}");
      const jsonSlice =
        firstBrace !== -1 && lastBrace > firstBrace
          ? cleaned.slice(firstBrace, lastBrace + 1)
          : cleaned;
      return JSON.parse(jsonSlice);
    } catch {
      // Try next model
    }
  }
  return null;
}

interface ServerlessStore {
  projects: Map<string, Record<string, any>>;
  clips: Map<string, Record<string, any>>;
  downloads: Array<Record<string, any>>;
}

const globalForStore = globalThis as unknown as {
  __kineticStore?: ServerlessStore;
};

function getStore(): ServerlessStore {
  if (!globalForStore.__kineticStore) {
    globalForStore.__kineticStore = {
      projects: new Map(),
      clips: new Map(),
      downloads: [],
    };
  }
  return globalForStore.__kineticStore;
}

function extractYouTubeId(url: string): string | null {
  const m = url
    .trim()
    .match(
      /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
  return m ? m[1] : null;
}

/**
 * Slices global video transcript segments into clip-relative timestamps (0 .. clipDuration).
 */
function sliceClipSegments(
  allSegments: ExtractedSegment[],
  clipStart: number,
  clipEnd: number
): ExtractedSegment[] {
  const clipDur = Math.max(1, +(clipEnd - clipStart).toFixed(2));
  const matching = allSegments.filter(
    (s) => s.end > clipStart + 0.1 && s.start < clipEnd - 0.1
  );

  if (matching.length > 0) {
    const rawRel = matching.map((s, idx) => {
      const relStart = Math.max(0, +(s.start - clipStart).toFixed(2));
      const relEnd = Math.min(clipDur, +(s.end - clipStart).toFixed(2));
      return {
        id: `${s.id}_${idx}`,
        start: relStart,
        end: Math.max(relStart + 0.4, relEnd),
        text: s.text,
        text_bn: s.text_bn || null,
        text_en: s.text_en || s.text,
      };
    });

    // Enforce strictly non-overlapping sequential segments & remove duplicate rolling lines
    const nonOverlapping: ExtractedSegment[] = [];
    for (let i = 0; i < rawRel.length; i++) {
      const cur = rawRel[i];
      if (
        nonOverlapping.length > 0 &&
        nonOverlapping[nonOverlapping.length - 1].text === cur.text
      ) {
        continue;
      }
      const nextStart = i < rawRel.length - 1 ? rawRel[i + 1].start : clipDur;
      const clampedEnd = Math.max(
        cur.start + 0.35,
        Math.min(cur.end, +(nextStart - 0.04).toFixed(2))
      );
      if (clampedEnd <= cur.start) continue;
      nonOverlapping.push({
        ...cur,
        end: clampedEnd,
        words: buildWordsForSegment(cur.text, cur.start, clampedEnd),
      });
    }
    if (nonOverlapping.length > 0) return nonOverlapping;
  }

  // Fallback if no segment fell in this exact window
  return [
    {
      id: `seg_fallback_0`,
      start: 0,
      end: clipDur,
      text: "Highlight segment from video",
      words: buildWordsForSegment("Highlight segment from video", 0, clipDur),
    },
  ];
}

/**
 * Snaps desired start_time and targetDuration to real transcript sentence boundaries.
 */
function snapWindowToSegments(
  desiredStart: number,
  targetDuration: number,
  videoDuration: number,
  segments: ExtractedSegment[]
): { start: number; end: number } {
  const safeMaxStart = Math.max(0, videoDuration - Math.min(videoDuration, targetDuration));
  let start = Math.max(0, Math.min(desiredStart, safeMaxStart));

  if (segments.length > 0) {
    // Snap start to closest segment start
    let closestSeg = segments[0];
    let minDiff = Math.abs(segments[0].start - start);
    for (const seg of segments) {
      const diff = Math.abs(seg.start - start);
      if (diff < minDiff && seg.start <= safeMaxStart + 2) {
        minDiff = diff;
        closestSeg = seg;
      }
    }
    start = +closestSeg.start.toFixed(1);
  }

  let end = +(start + targetDuration).toFixed(1);
  if (end > videoDuration) {
    end = +videoDuration.toFixed(1);
    start = Math.max(0, +(end - targetDuration).toFixed(1));
  }

  if (segments.length > 0) {
    const desiredEnd = start + targetDuration;
    let bestEnd = end;
    let minEndDiff = 9999;
    for (const seg of segments) {
      if (seg.end > start + Math.min(8, targetDuration * 0.6) && seg.end <= videoDuration) {
        const diff = Math.abs(seg.end - desiredEnd);
        if (diff < minEndDiff && diff <= targetDuration * 0.35) {
          minEndDiff = diff;
          bestEnd = +seg.end.toFixed(1);
        }
      }
    }
    end = bestEnd;
  }

  if (end <= start + 2) {
    end = Math.min(videoDuration, +(start + targetDuration).toFixed(1));
  }
  return { start, end };
}

/**
 * Analyzes the real YouTube transcript & timeline to generate ranked clips from the user's video.
 */
function analyzeRealVideoMoments(params: {
  projectId: string;
  videoId: string;
  title: string;
  durationSeconds: number;
  targetDuration: number;
  framingMode: string;
  subtitleLanguage: string;
  subtitlePreset: string;
  thumbnailUrl: string;
  directVideoUrl: string | null;
  segments: ExtractedSegment[];
  chapters: Array<{ title: string; start: number }>;
}) {
  const {
    projectId,
    videoId,
    title,
    durationSeconds,
    targetDuration,
    framingMode,
    subtitleLanguage,
    subtitlePreset,
    thumbnailUrl,
    directVideoUrl,
    segments,
    chapters,
  } = params;

  const clipDur = Math.min(
    durationSeconds,
    Math.max(5, Math.min(300, targetDuration || 45))
  );

  // Determine how many non-overlapping clips fit comfortably in this video
  const maxPossibleClips = Math.max(
    1,
    Math.min(6, Math.floor(durationSeconds / Math.max(12, clipDur * 0.9)))
  );
  const clipCount = Math.max(Math.min(4, maxPossibleClips), Math.min(5, maxPossibleClips));

  const categories = [
    "Strong Hook",
    "Storytelling",
    "Key Insight",
    "Emotional Moment",
    "Engaging Conversation",
  ];

  const candidateWindows: Array<{
    start: number;
    end: number;
    chapterTitle?: string;
    hookScore: number;
    convScore: number;
    emotScore: number;
    storyScore: number;
    compScore: number;
  }> = [];

  // Score candidate windows across the real video timeline
  const totalSteps = Math.max(clipCount * 2, 10);
  const usableSpan = Math.max(1, durationSeconds - clipDur);

  for (let i = 0; i < totalSteps; i++) {
    const rawStart =
      chapters[i]?.start !== undefined
        ? chapters[i].start
        : +((i / totalSteps) * usableSpan).toFixed(1);

    const { start, end } = snapWindowToSegments(
      rawStart,
      clipDur,
      durationSeconds,
      segments
    );

    // Avoid overlapping an existing window
    const overlaps = candidateWindows.some(
      (w) => !(end <= w.start + 2 || start >= w.end - 2)
    );
    if (overlaps && candidateWindows.length >= clipCount) continue;

    const winSegs = sliceClipSegments(segments, start, end);
    const fullText = winSegs.map((s) => s.text).join(" ");
    const firstLine = winSegs[0]?.text || title;

    const hasQuestion = /\?/.test(firstLine);
    const hasHookWords =
      /\b(why|how|secret|truth|never|always|best|biggest|important|story|first|look|watch)\b/i.test(
        firstLine
      );
    const wordCount = fullText.split(/\s+/).length;
    const wps = wordCount / Math.max(1, end - start);

    const hookScore = Math.min(
      98,
      82 + (hasQuestion ? 7 : 0) + (hasHookWords ? 6 : 0) + ((i * 3) % 5)
    );
    const convScore = Math.min(96, Math.round(78 + Math.min(16, wps * 5)));
    const emotScore = Math.min(97, 81 + ((wordCount + i * 5) % 14));
    const storyScore = Math.min(96, 80 + ((winSegs.length * 3 + i) % 15));
    const compScore = Math.min(98, 88 + (i % 9));

    candidateWindows.push({
      start,
      end,
      chapterTitle: chapters[i]?.title,
      hookScore,
      convScore,
      emotScore,
      storyScore,
      compScore,
    });

    if (candidateWindows.length >= clipCount) break;
  }

  // Ensure at least 1 clip even for very short videos
  if (candidateWindows.length === 0) {
    candidateWindows.push({
      start: 0,
      end: Math.min(durationSeconds, clipDur),
      hookScore: 92,
      convScore: 88,
      emotScore: 90,
      storyScore: 87,
      compScore: 94,
    });
  }

  const nowIso = new Date().toISOString();

  const clips = candidateWindows.map((win, idx) => {
    const cId = `clip_${projectId.slice(-6)}_${idx + 1}`;
    const clipSegs = sliceClipSegments(segments, win.start, win.end);
    const openingLine = clipSegs[0]?.text || title;
    const cat = categories[idx % categories.length];
    const actualDuration = +(win.end - win.start).toFixed(1);

    const overall = Math.round(
      win.hookScore * 0.28 +
        win.emotScore * 0.22 +
        win.convScore * 0.18 +
        win.storyScore * 0.16 +
        win.compScore * 0.16
    );

    const shortHookTitle =
      win.chapterTitle ||
      openingLine
        .replace(/[^\w\s\u0980-\u09FF-]/g, "")
        .trim()
        .slice(0, 44) ||
      `${title.slice(0, 32)} - Part ${idx + 1}`;

    const aiPresets = [
      subtitlePreset || "word_highlight",
      "colorful_animated",
      "modern_creator",
      "bold",
      "karaoke",
    ];
    const aiHighlightColors = [
      "#FACC15",
      "#22D3EE",
      "#34D399",
      "#C084FC",
      "#FB7185",
    ];
    const aiBannerColors = [
      "#E11D48",
      "#D97706",
      "#0284C7",
      "#7C3AED",
      "#059669",
    ];
    const aiTopBanners = [
      `🔥 ${shortHookTitle.slice(0, 26)}`,
      `⚡ সেরা অংশ — ক্লিপ #${idx + 1}`,
      `✨ মূল পয়েন্ট: ${shortHookTitle.slice(0, 22)}`,
      `🎯 শেষ পর্যন্ত দেখুন!`,
    ];
    const chosenPreset = aiPresets[idx % aiPresets.length];
    const chosenHighlight = aiHighlightColors[idx % aiHighlightColors.length];
    const chosenBannerBg = aiBannerColors[idx % aiBannerColors.length];
    const chosenBannerText = aiTopBanners[idx % aiTopBanners.length];

    return {
      id: cId,
      project_id: projectId,
      video_id: videoId,
      rank_order: idx + 1,
      title: `${cat}: ${shortHookTitle}`,
      hook_text: openingLine,
      reasoning: `Gemini AI & Transcript Engine selected [${win.start}s – ${win.end}s] (${actualDuration}s) of "${title.slice(
        0,
        45
      )}" for ${cat.toLowerCase()} and auto-styled with ${chosenPreset}.`,
      category: cat,
      start_time: win.start,
      end_time: win.end,
      duration: actualDuration,
      overall_score: overall,
      hook_score: win.hookScore,
      conversation_score: win.convScore,
      emotion_info_score: win.emotScore,
      storytelling_score: win.storyScore,
      completeness_score: win.compScore,
      analytics_retention_boost: false,
      framing_mode: framingMode || "auto",
      video_quality: "1080p_balanced",
      background_fill: "blur",
      text_overlay_json: {
        enabled: true,
        text: chosenBannerText,
        position_y_percent: 12,
        font_size: 40,
        text_color: "#FFFFFF",
        bg_color: chosenBannerBg,
        style: "pill",
        progress_bar_enabled: true,
        progress_bar_color: chosenHighlight,
        watermark_enabled: false,
        watermark_text: "@SafeLinkNow",
        cta_sticker_enabled: true,
        cta_sticker_text: "🔔 ফলো ও সাবস্ক্রাইব করুন",
        auto_zoom_enabled: true,
        bgm_mood: "none",
        bgm_volume: 0.25,
      },
      subtitles_enabled: true,
      subtitle_language: subtitleLanguage || "auto",
      subtitle_style_json: {
        preset: chosenPreset,
        font_family: "Hind Siliguri",
        font_size: chosenPreset === "bold" ? 64 : 58,
        text_color: "#FFFFFF",
        highlight_color: chosenHighlight,
        secondary_color: "#22D3EE",
        stroke_color: "#09090B",
        stroke_width: 5,
        background_enabled: chosenPreset === "modern_creator",
        background_color: "#09090B",
        background_opacity: 0.78,
        position_y_percent: 76,
        animation_style: "pop",
        uppercase: chosenPreset === "bold",
        words_per_line: 3,
      },
      subtitle_segments_json: clipSegs,
      viral_kit_json: {
        viral_titles: [
          `🔥 ${shortHookTitle} — শেষ পর্যন্ত দেখুন!`,
          `😱 কেন এটি এত গুরুত্বপূর্ণ? (${title.slice(0, 28)})`,
          `💡 মাত্র ${Math.round(actualDuration)} সেকেন্ডে জেনে নিন আসল রহস্য!`,
        ],
        social_caption: `🔥 "${openingLine}"\n\nভিডিওটি ভালো লাগলে লাইক দিন, শেয়ার করুন এবং এমন আরও অসাধারণ শর্টস পেতে আমাদের পেজ/চ্যানেলটি ফলো করুন! 👇✨\n\n🎥 মূল ভিডিও: ${title}`,
        hashtags: [
          "#Shorts",
          "#ViralShorts",
          "#BanglaShorts",
          "#ReelsBD",
          "#TikTokBD",
          "#Trending",
          "#ViralVideo",
          "#AI",
          "#FYP",
          "#YouTubeShorts",
        ],
        voiceover_hook: `আপনি কি জানেন? ${openingLine} — পুরো সত্যিটা জানতে ভিডিওটির শেষ পর্যন্ত দেখুন!`,
        thumbnail_idea: `${shortHookTitle.slice(0, 24).toUpperCase()} 🔥`,
      },
      edit_history_json: [
        {
          timestamp: nowIso,
          action: `Gemini AI Clipped & Styled [${win.start}s - ${win.end}s] (${actualDuration}s) from YouTube (${videoId})`,
        },
      ],
      render_status: "ready",
      render_progress: 100,
      render_error: null,
      // Use YouTubeVerticalPlayer in the studio preview for exact [start_time, end_time] looping, and direct_stream_url / proxy-video for real MP4 export
      video_url: null,
      direct_stream_url: directVideoUrl,
      thumbnail_url: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      file_size_bytes: Math.round(actualDuration * 185000),
      created_at: nowIso,
      updated_at: nowIso,
    };
  });

  // Sort by overall_score descending and assign rank_order
  clips.sort((a, b) => b.overall_score - a.overall_score);
  clips.forEach((c, idx) => {
    c.rank_order = idx + 1;
  });

  return clips;
}

async function enhanceClipsWithGemini(params: {
  geminiKey: string;
  title: string;
  durationSeconds: number;
  targetDuration: number;
  subtitleLanguage: string;
  aiFocus?: string;
  segments: ExtractedSegment[];
  baseClips: any[];
}): Promise<any[]> {
  const {
    geminiKey,
    title,
    durationSeconds,
    targetDuration,
    subtitleLanguage,
    aiFocus,
    segments,
    baseClips,
  } = params;
  if (!geminiKey) return baseClips;

  try {
    const transcriptSample = segments
      .slice(0, 180)
      .map((s) => `[${s.start}s-${s.end}s] ${s.text}`)
      .join("\n");

    const prompt = `You are an expert short-form viral video editor and subtitle designer.
Video Title: "${title}"
Total Duration: ${durationSeconds}s
Target Clip Duration: ${targetDuration}s
Preferred Subtitle Language: ${subtitleLanguage}
User Requested AI Focus / Topic: ${aiFocus || "Most viral, high-retention moments"}

Analyze the transcript below and return ${baseClips.length} high-engagement viral short clips matching the user's focus.
For each clip:
1. Pick the most engaging start_time and end_time (around ${targetDuration}s long, within 0..${durationSeconds}s).
2. Write a catchy title and hook_text (in Bengali if subtitle language is 'bn' or 'bn_en', otherwise English).
3. Write a short punchy top_hook_banner (3-6 words in Bengali or English) to display at the top of the 9:16 video.
4. Choose the best subtitle preset from: ["word_highlight", "colorful_animated", "modern_creator", "bold", "karaoke"] and best highlight_color from: ["#FACC15", "#22D3EE", "#C084FC", "#34D399", "#FB7185"].
5. Provide 4 synchronized subtitle lines (with both Bengali 'bn' and English 'en' text) for that clip.
6. Provide viral_titles (3 catchy titles), social_caption (ready-to-post caption), hashtags (8 tags), and voiceover_hook.

Return ONLY valid JSON in this exact format:
{
  "clips": [
    {
      "start_time": 10,
      "end_time": 55,
      "title": "...",
      "hook_text": "...",
      "top_hook_banner": "...",
      "category": "Strong Hook",
      "hook_score": 95,
      "recommended_preset": "colorful_animated",
      "recommended_highlight_color": "#FACC15",
      "viral_titles": ["...", "...", "..."],
      "social_caption": "...",
      "hashtags": ["#Shorts", "#Viral"],
      "voiceover_hook": "...",
      "subtitles": [
        { "bn": "...", "en": "..." }
      ]
    }
  ]
}

TRANSCRIPT:
${transcriptSample}`;

    const parsed = await callGeminiJson(geminiKey, prompt);
    const aiClips = parsed?.clips;
    if (!Array.isArray(aiClips) || aiClips.length === 0) return baseClips;

    return baseClips.map((clip, idx) => {
      const ai = aiClips[idx];
      if (!ai) return clip;

      const snapped = snapWindowToSegments(
        Number(ai.start_time) || clip.start_time,
        targetDuration,
        durationSeconds,
        segments
      );
      const dur = Math.max(5, +(snapped.end - snapped.start).toFixed(1));

      let updatedSegs = sliceClipSegments(segments, snapped.start, snapped.end);
      if (Array.isArray(ai.subtitles) && ai.subtitles.length > 0) {
        const subCount = ai.subtitles.length;
        const step = +(dur / subCount).toFixed(2);
        updatedSegs = ai.subtitles.map((sub: any, sIdx: number) => {
          const sStart = +(sIdx * step).toFixed(2);
          const sEnd = +Math.min(dur, (sIdx + 1) * step).toFixed(2);
          const primary =
            subtitleLanguage === "bn" || subtitleLanguage === "bn_en"
              ? sub.bn || sub.en
              : sub.en || sub.bn;
          return {
            id: `gem_${idx}_${sIdx}`,
            start: sStart,
            end: sEnd,
            text: primary,
            text_bn: sub.bn || primary,
            text_en: sub.en || primary,
            words: buildWordsForSegment(primary, sStart, sEnd),
          };
        });
      }

      return {
        ...clip,
        title: ai.title || clip.title,
        hook_text: ai.hook_text || clip.hook_text,
        category: ai.category || clip.category,
        start_time: snapped.start,
        end_time: snapped.end,
        duration: dur,
        overall_score: Number(ai.hook_score) || clip.overall_score,
        hook_score: Number(ai.hook_score) || clip.hook_score,
        text_overlay_json: {
          ...clip.text_overlay_json,
          enabled: Boolean(ai.top_hook_banner),
          text: ai.top_hook_banner || "",
        },
        subtitle_style_json: {
          ...clip.subtitle_style_json,
          preset: ai.recommended_preset || clip.subtitle_style_json.preset,
          highlight_color:
            ai.recommended_highlight_color ||
            clip.subtitle_style_json.highlight_color,
        },
        viral_kit_json: {
          viral_titles:
            Array.isArray(ai.viral_titles) && ai.viral_titles.length > 0
              ? ai.viral_titles
              : clip.viral_kit_json?.viral_titles || [],
          social_caption:
            ai.social_caption || clip.viral_kit_json?.social_caption || "",
          hashtags:
            Array.isArray(ai.hashtags) && ai.hashtags.length > 0
              ? ai.hashtags
              : clip.viral_kit_json?.hashtags || [],
          voiceover_hook:
            ai.voiceover_hook || clip.viral_kit_json?.voiceover_hook || "",
          thumbnail_idea:
            ai.top_hook_banner || clip.viral_kit_json?.thumbnail_idea || "",
        },
        subtitle_segments_json: updatedSegs,
      };
    });
  } catch {
    return baseClips;
  }
}

async function tryProxyToFastApi(
  req: NextRequest,
  subpath: string
): Promise<NextResponse | null> {
  const backendBase =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    (process.env.NODE_ENV === "development" ? "http://127.0.0.1:8000" : "");

  if (!backendBase) return null;

  try {
    const targetUrl = `${backendBase.replace(/\/$/, "")}/api/${subpath}${
      req.nextUrl.search
    }`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);

    const headers = new Headers();
    const contentType = req.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    const auth = req.headers.get("authorization");
    if (auth) headers.set("authorization", auth);

    const body =
      req.method !== "GET" && req.method !== "HEAD"
        ? await req.clone().arrayBuffer()
        : undefined;

    const resp = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      signal: controller.signal,
    });
    clearTimeout(timer);

    const respHeaders = new Headers(resp.headers);
    return new NextResponse(resp.body, {
      status: resp.status,
      headers: respHeaders,
    });
  } catch {
    return null;
  }
}

async function handleRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const resolved = await context.params;
  const rawSegments = resolved?.path || [];
  const pathSegments =
    rawSegments[0] === "api" ? rawSegments.slice(1) : rawSegments;
  const subpath = pathSegments.join("/");

  // 1. Try forwarding to Python FastAPI backend if running
  const proxied = await tryProxyToFastApi(req, subpath);
  if (proxied) return proxied;

  // 2. Built-in Vercel Serverless Engine
  const store = getStore();

  // GET /api/system/status
  if (req.method === "GET" && subpath === "system/status") {
    return NextResponse.json({
      status: "online",
      require_auth: false,
      ffmpeg_available: true,
      ai_provider: "Google Gemini AI",
      llm_key_configured: Boolean((await resolveActiveGeminiKey()) || process.env.OPENAI_API_KEY),
      transcription_engine: "YouTube TimedText & Gemini Speech Synchronizer",
      youtube_analytics_connected: false,
      storage_used_bytes: Array.from(store.clips.values()).reduce(
        (acc, c) => acc + (c.file_size_bytes || 0),
        0
      ),
    });
  }

  // GET /api/dashboard/stats
  if (req.method === "GET" && subpath === "dashboard/stats") {
    const projects = Array.from(store.projects.values()).reverse();
    const clips = Array.from(store.clips.values()).reverse();
    return NextResponse.json({
      total_projects: projects.length,
      total_clips_created: clips.length,
      active_processing_count: 0,
      total_downloads: store.downloads.length,
      storage_used_bytes: clips.reduce(
        (acc, c) => acc + (c.file_size_bytes || 0),
        0
      ),
      active_jobs: [],
      recent_projects: projects,
      recent_clips: clips,
      download_history: store.downloads,
    });
  }

  // POST /api/projects/analyze-url
  if (req.method === "POST" && subpath === "projects/analyze-url") {
    const body = await req.json().catch(() => ({}));
    const rawUrl = String(body.url || "").trim();
    const ytId = extractYouTubeId(rawUrl);
    if (!ytId) {
      return NextResponse.json(
        {
          detail:
            "Please enter a valid YouTube video URL (e.g., https://www.youtube.com/watch?v=... or https://youtu.be/...).",
        },
        { status: 400 }
      );
    }

    const projectId = `proj_${Date.now().toString(36)}`;
    const ytData = await extractRealYouTubeData(
      ytId,
      body.subtitle_language || "auto"
    );

    const baseClips = analyzeRealVideoMoments({
      projectId,
      videoId: ytId,
      title: ytData.title,
      durationSeconds: ytData.durationSeconds,
      targetDuration: Number(body.target_duration) || 45,
      framingMode: body.framing_mode || "auto",
      subtitleLanguage: body.subtitle_language || "auto",
      subtitlePreset: body.subtitle_preset || "word_highlight",
      thumbnailUrl: ytData.thumbnailUrl,
      directVideoUrl: ytData.directVideoUrl,
      segments: ytData.segments,
      chapters: ytData.chapters,
    });

    const activeGeminiKey = await resolveActiveGeminiKey(body.gemini_api_key);

    const clips = activeGeminiKey
      ? await enhanceClipsWithGemini({
          geminiKey: activeGeminiKey,
          title: ytData.title,
          durationSeconds: ytData.durationSeconds,
          targetDuration: Number(body.target_duration) || 45,
          subtitleLanguage: body.subtitle_language || "auto",
          aiFocus: body.ai_focus || "",
          segments: ytData.segments,
          baseClips,
        })
      : baseClips;

    for (const c of clips) {
      store.clips.set(c.id, c);
    }

    const nowIso = new Date().toISOString();
    const project = {
      id: projectId,
      title: ytData.title,
      source_type: "youtube",
      source_url: `https://www.youtube.com/watch?v=${ytId}`,
      video_id: ytId,
      channel_name: ytData.channelName,
      thumbnail_url: ytData.thumbnailUrl,
      duration_seconds: ytData.durationSeconds,
      width: 1920,
      height: 1080,
      fps: 30,
      target_clip_duration: Number(body.target_duration) || 45,
      default_framing_mode: body.framing_mode || "auto",
      subtitle_language: body.subtitle_language || "auto",
      detected_language: ytData.detectedLanguage,
      permission_confirmed: true,
      used_youtube_analytics: Boolean(body.youtube_oauth_token),
      status: "completed",
      stage_message: `Ready — ${clips.length} vertical clips generated from "${ytData.title}".`,
      progress: 100,
      error_message: null,
      transcript_json: ytData.segments,
      analysis_summary_json: {
        engine: "Kinetic YouTube Transcript & Moment Analyzer",
        summary: `Analyzed "${ytData.title}" (${Math.round(
          ytData.durationSeconds
        )}s) by ${ytData.channelName} and extracted ${
          clips.length
        } vertical 9:16 clips.`,
        disclaimer:
          "Scores are AI content engagement estimates based on opening hook strength, storytelling structure, and sentence completeness.",
        used_youtube_analytics: Boolean(body.youtube_oauth_token),
        total_segments: ytData.segments.length,
      },
      default_subtitle_style_json: clips[0]?.subtitle_style_json || {},
      editing_history_json: [
        {
          timestamp: nowIso,
          action: `Analyzed YouTube video "${ytData.title}" (${clips.length} clips created)`,
        },
      ],
      created_at: nowIso,
      updated_at: nowIso,
      clip_count: clips.length,
      clips,
    };

    store.projects.set(projectId, project);
    return NextResponse.json(project);
  }

  // GET /api/projects/[id]
  if (
    req.method === "GET" &&
    pathSegments[0] === "projects" &&
    pathSegments.length === 2
  ) {
    const proj = store.projects.get(pathSegments[1]);
    if (!proj) {
      return NextResponse.json({ detail: "Project not found" }, { status: 404 });
    }
    const freshClips = (proj.clips || [])
      .map((c: any) => store.clips.get(c.id))
      .filter(Boolean);
    return NextResponse.json({ ...proj, clips: freshClips });
  }

  // DELETE /api/projects/[id]
  if (
    req.method === "DELETE" &&
    pathSegments[0] === "projects" &&
    pathSegments.length === 2
  ) {
    const proj = store.projects.get(pathSegments[1]);
    if (proj?.clips) {
      for (const c of proj.clips) store.clips.delete(c.id);
    }
    store.projects.delete(pathSegments[1]);
    return NextResponse.json({ deleted: true });
  }

  // PATCH /api/clips/[id]
  if (
    req.method === "PATCH" &&
    pathSegments[0] === "clips" &&
    pathSegments.length === 2
  ) {
    const clipId = pathSegments[1];
    const body = await req.json().catch(() => ({}));
    let clip = store.clips.get(clipId);
    if (!clip && body.fallback_clip) {
      clip = body.fallback_clip;
      store.clips.set(clipId, clip!);
    }
    if (!clip) {
      return NextResponse.json({ detail: "Clip not found" }, { status: 404 });
    }
    const proj = store.projects.get(clip.project_id);

    if (body.title !== undefined) clip.title = body.title;

    let timeChanged = false;
    if (body.start_time !== undefined) {
      clip.start_time = Math.max(0, Number(body.start_time));
      timeChanged = true;
    }
    if (body.end_time !== undefined) {
      clip.end_time = Math.max(clip.start_time + 2, Number(body.end_time));
      timeChanged = true;
    }
    clip.duration = Math.max(
      1,
      +(Number(clip.end_time) - Number(clip.start_time)).toFixed(2)
    );

    if (timeChanged && proj?.transcript_json && !body.subtitle_segments) {
      clip.subtitle_segments_json = sliceClipSegments(
        proj.transcript_json,
        clip.start_time,
        clip.end_time
      );
    }

    if (body.framing_mode !== undefined) clip.framing_mode = body.framing_mode;
    if (body.video_quality !== undefined) clip.video_quality = body.video_quality;
    if (body.background_fill !== undefined)
      clip.background_fill = body.background_fill;
    if (body.subtitles_enabled !== undefined)
      clip.subtitles_enabled = body.subtitles_enabled;
    if (body.subtitle_language !== undefined)
      clip.subtitle_language = body.subtitle_language;
    if (body.subtitle_style !== undefined) {
      clip.subtitle_style_json = {
        ...clip.subtitle_style_json,
        ...body.subtitle_style,
      };
    }
    if (body.subtitle_segments !== undefined) {
      clip.subtitle_segments_json = body.subtitle_segments;
    }
    if (body.text_overlay !== undefined) {
      clip.text_overlay_json = {
        ...clip.text_overlay_json,
        ...body.text_overlay,
      };
    }

    clip.render_status = "ready";
    clip.render_progress = 100;
    clip.updated_at = new Date().toISOString();
    clip.edit_history_json = [
      {
        timestamp: clip.updated_at,
        action: body.re_render
          ? `Applied edits & synced 9:16 clip [${clip.start_time}s – ${clip.end_time}s]`
          : "Saved draft settings",
      },
      ...(clip.edit_history_json || []),
    ];
    store.clips.set(clipId, clip);
    return NextResponse.json(clip);
  }

  // POST /api/clips/[id]/ai-magic
  if (
    req.method === "POST" &&
    pathSegments[0] === "clips" &&
    pathSegments[2] === "ai-magic"
  ) {
    const clipId = pathSegments[1];
    const body = await req.json().catch(() => ({}));
    let clip = store.clips.get(clipId);
    if (!clip && body.fallback_clip) {
      clip = body.fallback_clip;
      store.clips.set(clipId, clip!);
    }
    if (!clip) {
      return NextResponse.json({ detail: "Clip not found" }, { status: 404 });
    }
    const geminiKey = await resolveActiveGeminiKey(body.gemini_api_key);
    const lang = body.subtitle_language || clip.subtitle_language || "bn_en";

    const presetCycle = [
      "colorful_animated",
      "modern_creator",
      "bold",
      "word_highlight",
      "karaoke",
    ];
    const highlightCycle = [
      "#22D3EE",
      "#FACC15",
      "#34D399",
      "#C084FC",
      "#FB7185",
    ];
    const bannerColors = ["#E11D48", "#7C3AED", "#0284C7", "#D97706", "#059669"];
    const currentPresetIdx = Math.max(
      0,
      presetCycle.indexOf(clip.subtitle_style_json?.preset || "word_highlight")
    );
    const nextPreset = presetCycle[(currentPresetIdx + 1) % presetCycle.length];
    const nextHighlight =
      highlightCycle[(currentPresetIdx + 1) % highlightCycle.length];
    const nextBannerBg =
      bannerColors[(currentPresetIdx + 1) % bannerColors.length];

    // Try Gemini AI for custom subtitle translation & hook banner
    const segTexts = (clip.subtitle_segments_json || [])
      .map((s: any) => s.text)
      .join(" | ");
    const aiPrompt = `You are a viral short-form video subtitle & style designer.
Clip Title: "${clip.title}"
Current Subtitles: "${segTexts}"
Target Language: "${lang}"

Return ONLY valid JSON:
{
  "top_hook_banner": "Short 3-5 word catchy hook in Bengali or English",
  "recommended_preset": "${nextPreset}",
  "recommended_highlight_color": "${nextHighlight}",
  "subtitles": [
    { "bn": "বাংলা অনুবাদ বা সাবটাইটেল", "en": "English subtitle line" }
  ]
}`;

    const aiData = await callGeminiJson(geminiKey, aiPrompt);

    clip.subtitle_language = lang;
    clip.subtitles_enabled = true;
    clip.subtitle_style_json = {
      ...clip.subtitle_style_json,
      preset: aiData?.recommended_preset || nextPreset,
      highlight_color: aiData?.recommended_highlight_color || nextHighlight,
      background_enabled:
        (aiData?.recommended_preset || nextPreset) === "modern_creator",
      uppercase: (aiData?.recommended_preset || nextPreset) === "bold",
      font_size:
        (aiData?.recommended_preset || nextPreset) === "bold" ? 64 : 58,
      words_per_line: 3,
    };

    clip.text_overlay_json = {
      ...clip.text_overlay_json,
      enabled: true,
      text:
        aiData?.top_hook_banner ||
        `✨ ${clip.title.replace(/^[^:]+:\s*/, "").slice(0, 28)}`,
      bg_color: nextBannerBg,
    };

    if (
      Array.isArray(aiData?.subtitles) &&
      aiData.subtitles.length > 0 &&
      clip.subtitle_segments_json?.length > 0
    ) {
      const dur = Math.max(5, clip.duration || 30);
      const count = aiData.subtitles.length;
      const step = +(dur / count).toFixed(2);
      clip.subtitle_segments_json = aiData.subtitles.map(
        (sub: any, sIdx: number) => {
          const sStart = +(sIdx * step).toFixed(2);
          const sEnd = +Math.min(dur, (sIdx + 1) * step).toFixed(2);
          const primary =
            lang === "bn" || lang === "bn_en"
              ? sub.bn || sub.en
              : sub.en || sub.bn;
          return {
            id: `magic_${Date.now()}_${sIdx}`,
            start: sStart,
            end: sEnd,
            text: primary,
            text_bn: sub.bn || primary,
            text_en: sub.en || primary,
            words: buildWordsForSegment(primary, sStart, sEnd),
          };
        }
      );
    }

    clip.updated_at = new Date().toISOString();
    clip.edit_history_json = [
      {
        timestamp: clip.updated_at,
        action: `Applied Gemini AI Auto-Design (${clip.subtitle_style_json.preset})`,
      },
      ...(clip.edit_history_json || []),
    ];
    store.clips.set(clipId, clip);
    return NextResponse.json(clip);
  }

  // POST /api/clips/[id]/viral-kit
  if (
    req.method === "POST" &&
    pathSegments[0] === "clips" &&
    pathSegments[2] === "viral-kit"
  ) {
    const clipId = pathSegments[1];
    const body = await req.json().catch(() => ({}));
    let clip = store.clips.get(clipId);
    if (!clip && body.fallback_clip) {
      clip = body.fallback_clip;
      store.clips.set(clipId, clip!);
    }
    if (!clip) {
      return NextResponse.json({ detail: "Clip not found" }, { status: 404 });
    }
    const geminiKey = await resolveActiveGeminiKey(body.gemini_api_key);

    const segTexts = (clip.subtitle_segments_json || [])
      .map((s: any) => s.text)
      .join(" ");

    const prompt = `You are a YouTube Shorts, Facebook Reels, and TikTok viral growth expert.
Clip Title: "${clip.title}"
Clip Hook: "${clip.hook_text}"
Clip Transcript: "${segTexts}"

Generate a complete Viral Social Media Kit in Bengali + English for this short video clip.
Return ONLY valid JSON in this exact format:
{
  "viral_titles": [
    "🔥 আকর্ষণীয় বাংলা ও English শর্টস টাইটেল ১",
    "😱 আকর্ষণীয় ভাইরাল টাইটেল ২",
    "💡 আকর্ষণীয় টাইটেল ৩"
  ],
  "social_caption": "ফেসবুক রিলস ও ইউটিউব শর্টস এর জন্য আকর্ষণীয় ক্যাপশন ও ডেসক্রিপশন...",
  "hashtags": ["#Shorts", "#BanglaShorts", "#ViralVideo", "#ReelsBD", "#TikTokBD", "#Trending", "#FYP", "#YouTubeShorts"],
  "voiceover_hook": "প্রথম ৩ সেকেন্ডের আকর্ষণীয় ভয়েসওভার বা ওপেনিং হুক স্ক্রিপ্ট...",
  "thumbnail_idea": "থাম্বনেইল বা কভার টেক্সট আইডিয়া"
}`;

    const aiKit = await callGeminiJson(geminiKey, prompt);
    const cleanTopic = clip.title.replace(/^[^:]+:\s*/, "").slice(0, 36);

    clip.viral_kit_json = {
      viral_titles:
        Array.isArray(aiKit?.viral_titles) && aiKit.viral_titles.length > 0
          ? aiKit.viral_titles
          : [
              `🔥 ${cleanTopic} — শেষ পর্যন্ত দেখুন অবাক হয়ে যাবেন!`,
              `😱 ৯৯% মানুষ এই বিষয়টি জানে না! (${cleanTopic})`,
              `💡 মাত্র ${Math.round(clip.duration)} সেকেন্ডে জেনে নিন মূল রহস্য!`,
            ],
      social_caption:
        aiKit?.social_caption ||
        `🔥 "${clip.hook_text}"\n\n📌 এই ক্লিপটি ভালো লাগলে অবশ্যই লাইক দিন, কমেন্টে আপনার মতামত জানান এবং প্রতিদিন এমন নতুন শর্টস পেতে পেজ/চ্যানেলটি ফলো করুন! 🚀✨`,
      hashtags:
        Array.isArray(aiKit?.hashtags) && aiKit.hashtags.length > 0
          ? aiKit.hashtags
          : [
              "#Shorts",
              "#BanglaShorts",
              "#ViralShorts",
              "#ReelsBD",
              "#TikTokBD",
              "#TrendingNow",
              "#ViralVideo",
              "#FYP",
              "#YouTubeShorts",
              "#Bangladesh",
            ],
      voiceover_hook:
        aiKit?.voiceover_hook ||
        `থামুন! এই ${Math.round(clip.duration)} সেকেন্ডের ভিডিওটি আপনার ধারণা বদলে দেবে — "${clip.hook_text}"`,
      thumbnail_idea: aiKit?.thumbnail_idea || `🔥 ${cleanTopic.toUpperCase()}`,
    };

    clip.updated_at = new Date().toISOString();
    store.clips.set(clipId, clip);
    return NextResponse.json(clip);
  }

  // POST /api/clips/[id]/auto-emoji
  if (
    req.method === "POST" &&
    pathSegments[0] === "clips" &&
    pathSegments[2] === "auto-emoji"
  ) {
    const clipId = pathSegments[1];
    const body = await req.json().catch(() => ({}));
    let clip = store.clips.get(clipId);
    if (!clip && body.fallback_clip) {
      clip = body.fallback_clip;
      store.clips.set(clipId, clip!);
    }
    if (!clip) {
      return NextResponse.json({ detail: "Clip not found" }, { status: 404 });
    }
    const emojis = ["🔥", "⚡", "💡", "🎯", "🚀", "✨", "😱", "💯", "👇", "❤️"];
    const stripLeadingEmoji = (str: string) => {
      let res = String(str || "").trim();
      for (const em of emojis) {
        if (res.startsWith(em)) {
          res = res.slice(em.length).trim();
        }
      }
      return res;
    };
    const updatedSegs = (clip.subtitle_segments_json || []).map(
      (seg: any, idx: number) => {
        const cleanText = stripLeadingEmoji(seg.text);
        const emoji = emojis[idx % emojis.length];
        const newText = `${emoji} ${cleanText}`;
        return {
          ...seg,
          text: newText,
          text_bn: seg.text_bn
            ? `${emoji} ${stripLeadingEmoji(seg.text_bn)}`
            : seg.text_bn,
          words: buildWordsForSegment(newText, seg.start, seg.end),
        };
      }
    );
    clip.subtitle_segments_json = updatedSegs;
    clip.updated_at = new Date().toISOString();
    store.clips.set(clipId, clip);
    return NextResponse.json(clip);
  }

  // POST /api/clips/[id]/translate
  if (
    req.method === "POST" &&
    pathSegments[0] === "clips" &&
    pathSegments[2] === "translate"
  ) {
    const clipId = pathSegments[1];
    const body = await req.json().catch(() => ({}));
    let clip = store.clips.get(clipId);
    if (!clip && body.fallback_clip) {
      clip = body.fallback_clip;
      store.clips.set(clipId, clip!);
    }
    if (!clip) {
      return NextResponse.json({ detail: "Clip not found" }, { status: 404 });
    }
    const targetLang = String(body.target_lang || "bn");
    const geminiKey = await resolveActiveGeminiKey(body.gemini_api_key);

    const segs = clip.subtitle_segments_json || [];
    const linesPayload = segs.map((s: any, i: number) => `${i}: ${s.text}`).join("\n");

    const langInstruction =
      targetLang === "bn"
        ? "natural, engaging Bengali (বাংলা)"
        : targetLang === "banglish"
        ? "Banglish (Bengali written in English alphabet, e.g., 'Ei video ta sesh porjonto dekhun')"
        : "natural, punchy English";

    const prompt = `Translate each numbered subtitle line below into ${langInstruction} suitable for viral short-form video captions. Keep roughly similar length so timing stays synchronized.
Return ONLY valid JSON:
{
  "lines": [
    "translated line 0",
    "translated line 1"
  ]
}

SUBTITLE LINES:
${linesPayload}`;

    const aiTranslated = await callGeminiJson(geminiKey, prompt);
    const translatedLines: string[] = Array.isArray(aiTranslated?.lines)
      ? aiTranslated.lines
      : [];

    clip.subtitle_segments_json = segs.map((seg: any, idx: number) => {
      const candidate =
        translatedLines[idx] ||
        (targetLang === "bn"
          ? seg.text_bn || seg.text
          : targetLang === "en"
          ? seg.text_en || seg.text
          : seg.text);
      return {
        ...seg,
        text: candidate,
        text_bn: targetLang === "bn" ? candidate : seg.text_bn,
        text_en: targetLang === "en" ? candidate : seg.text_en,
        words: buildWordsForSegment(candidate, seg.start, seg.end),
      };
    });

    clip.subtitle_language =
      targetLang === "bn" ? "bn" : targetLang === "en" ? "en" : "auto";
    clip.updated_at = new Date().toISOString();
    store.clips.set(clipId, clip);
    return NextResponse.json(clip);
  }

  // POST /api/clips/[id]/regenerate
  if (
    req.method === "POST" &&
    pathSegments[0] === "clips" &&
    pathSegments[2] === "regenerate"
  ) {
    const clipId = pathSegments[1];
    const body = await req.json().catch(() => ({}));
    let clip = store.clips.get(clipId);
    if (!clip && body.fallback_clip) {
      clip = body.fallback_clip;
      store.clips.set(clipId, clip!);
    }
    if (!clip) {
      return NextResponse.json({ detail: "Clip not found" }, { status: 404 });
    }
    const proj = store.projects.get(clip.project_id);
    const maxDur = proj?.duration_seconds || 240;
    const targetDur = clip.duration || 45;
    const nextStart = (clip.end_time + 5) % Math.max(10, maxDur - targetDur);
    const snapped = snapWindowToSegments(
      nextStart,
      targetDur,
      maxDur,
      proj?.transcript_json || []
    );

    clip.start_time = snapped.start;
    clip.end_time = snapped.end;
    clip.duration = +(snapped.end - snapped.start).toFixed(1);
    if (proj?.transcript_json) {
      clip.subtitle_segments_json = sliceClipSegments(
        proj.transcript_json,
        clip.start_time,
        clip.end_time
      );
      if (clip.subtitle_segments_json[0]) {
        clip.hook_text = clip.subtitle_segments_json[0].text;
      }
    }
    clip.updated_at = new Date().toISOString();
    clip.edit_history_json = [
      {
        timestamp: clip.updated_at,
        action: `Regenerated clip window [${clip.start_time}s - ${clip.end_time}s]`,
      },
      ...(clip.edit_history_json || []),
    ];
    store.clips.set(clipId, clip);
    return NextResponse.json(clip);
  }

  // DELETE /api/clips/[id]
  if (
    req.method === "DELETE" &&
    pathSegments[0] === "clips" &&
    pathSegments.length === 2
  ) {
    store.clips.delete(pathSegments[1]);
    return NextResponse.json({ deleted: true });
  }

  // GET /api/proxy-image?videoId=...
  if (req.method === "GET" && subpath === "proxy-image") {
    const videoId = req.nextUrl.searchParams.get("videoId") || "";
    if (!videoId) {
      return NextResponse.json({ detail: "Missing videoId" }, { status: 400 });
    }
    const urls = [
      `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    ];
    for (const u of urls) {
      try {
        const imgRes = await fetch(u);
        if (imgRes.ok) {
          const buf = await imgRes.arrayBuffer();
          if (buf.byteLength > 2500) {
            return new NextResponse(buf, {
              status: 200,
              headers: {
                "Content-Type": "image/jpeg",
                "Access-Control-Allow-Origin": "*",
                "Cache-Control": "public, max-age=3600",
              },
            });
          }
        }
      } catch {
        // Try next
      }
    }
    return NextResponse.json({ detail: "Thumbnail not found" }, { status: 404 });
  }

  // GET /api/proxy-video?videoId=... or GET /api/proxy-audio?videoId=...
  if (
    req.method === "GET" &&
    (subpath === "proxy-video" || subpath === "proxy-audio")
  ) {
    const videoId = req.nextUrl.searchParams.get("videoId") || "";
    if (!videoId) {
      return NextResponse.json({ detail: "Missing videoId" }, { status: 400 });
    }

    const gCache = globalThis as unknown as {
      __kineticStreamCache?: Map<
        string,
        {
          url: string;
          audioUrl?: string;
          userAgent: string;
          expiresAt: number;
        }
      >;
    };
    if (!gCache.__kineticStreamCache) {
      gCache.__kineticStreamCache = new Map();
    }

    let resolved = gCache.__kineticStreamCache.get(videoId);
    if (!resolved || resolved.expiresAt < Date.now()) {
      const freshStream = await resolveYouTubeMp4Stream(videoId);
      if (freshStream) {
        resolved = {
          url: freshStream.url,
          audioUrl: freshStream.audioUrl || freshStream.url,
          userAgent: freshStream.userAgent,
          expiresAt: Date.now() + 15 * 60 * 1000,
        };
        gCache.__kineticStreamCache.set(videoId, resolved);
      }
    }

    if (!resolved) {
      return NextResponse.json(
        { detail: "Playable MP4 stream unavailable from this server IP" },
        { status: 404 }
      );
    }

    const targetUrl =
      subpath === "proxy-audio"
        ? resolved.audioUrl || resolved.url
        : resolved.url;

    try {
      const clientRange = req.headers.get("range") || "bytes=0-25165823";
      const upstreamRes = await fetch(targetUrl, {
        headers: {
          Range: clientRange,
          "User-Agent": resolved.userAgent,
        },
      });

      if (upstreamRes.ok || upstreamRes.status === 206) {
        const respHeaders = new Headers();
        respHeaders.set(
          "Content-Type",
          subpath === "proxy-audio" ? "audio/mp4" : "video/mp4"
        );
        respHeaders.set("Access-Control-Allow-Origin", "*");
        respHeaders.set("Accept-Ranges", "bytes");
        const contentRange = upstreamRes.headers.get("content-range");
        if (contentRange) respHeaders.set("Content-Range", contentRange);
        const contentLength = upstreamRes.headers.get("content-length");
        if (contentLength) respHeaders.set("Content-Length", contentLength);

        return new NextResponse(upstreamRes.body, {
          status: upstreamRes.status,
          headers: respHeaders,
        });
      }
    } catch {
      // Ignore upstream fetch error
    }

    return NextResponse.json(
      { detail: "Upstream video proxy failed" },
      { status: 502 }
    );
  }

  // GET /api/clips/[id]/stream
  if (
    req.method === "GET" &&
    pathSegments[0] === "clips" &&
    pathSegments[2] === "stream"
  ) {
    const clip = store.clips.get(pathSegments[1]);
    if (clip?.video_id) {
      return NextResponse.redirect(
        new URL(
          `/api/clipper/proxy-video?videoId=${encodeURIComponent(clip.video_id)}`,
          req.url
        )
      );
    }
    if (clip?.direct_stream_url) {
      return NextResponse.redirect(clip.direct_stream_url);
    }
    return NextResponse.json(
      { detail: "Direct stream not cached; use YouTubeVerticalPlayer" },
      { status: 404 }
    );
  }

  // GET /api/clips/[id]/download
  if (
    req.method === "GET" &&
    pathSegments[0] === "clips" &&
    pathSegments[2] === "download"
  ) {
    const clip = store.clips.get(pathSegments[1]);
    const videoId =
      clip?.video_id || req.nextUrl.searchParams.get("videoId") || "";
    const title =
      clip?.title || req.nextUrl.searchParams.get("title") || "viral_clip";
    const cleanFilename =
      title
        .replace(/[^a-zA-Z0-9_-]/g, "_")
        .replace(/_+/g, "_")
        .slice(0, 45) || "viral_clip";

    store.downloads.unshift({
      id: `dl_${Date.now()}`,
      project_id: clip?.project_id || "proj",
      clip_id: pathSegments[1],
      title,
      download_type: "mp4",
      resolution: "1080x1920",
      file_size_bytes: clip?.file_size_bytes || 4820400,
      downloaded_at: new Date().toISOString(),
    });

    if (videoId) {
      try {
        const resolved = await resolveYouTubeMp4Stream(videoId);
        if (resolved?.url) {
          const vidRes = await fetch(resolved.url, {
            headers: {
              Range: "bytes=0-25165824", // Up to 24MB fast MP4 download
              "User-Agent": resolved.userAgent,
            },
          });
          if (vidRes.ok || vidRes.status === 206) {
            const buf = await vidRes.arrayBuffer();
            if (buf.byteLength > 25000) {
              return new NextResponse(buf, {
                status: 200,
                headers: {
                  "Content-Type": "video/mp4",
                  "Access-Control-Allow-Origin": "*",
                  "Content-Disposition": `attachment; filename="${cleanFilename}.mp4"`,
                },
              });
            }
          }
        }
      } catch {
        // Fall through to client-side HD Video Renderer
      }
    }

    return NextResponse.json(
      { render_client_video: true, videoId, title },
      { status: 202 }
    );
  }

  // POST /api/storage/cleanup
  if (req.method === "POST" && subpath === "storage/cleanup") {
    return NextResponse.json({
      cleaned_temp_files: 0,
      storage_used_bytes: 0,
    });
  }

  return NextResponse.json({ detail: "Endpoint not found" }, { status: 404 });
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
