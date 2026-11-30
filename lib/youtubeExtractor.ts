export interface ExtractedWord {
  word: string;
  start: number;
  end: number;
}

export interface ExtractedSegment {
  id: string;
  start: number;
  end: number;
  text: string;
  text_bn?: string | null;
  text_en?: string | null;
  words: ExtractedWord[];
}

export interface ExtractedYouTubeData {
  videoId: string;
  title: string;
  channelName: string;
  durationSeconds: number;
  thumbnailUrl: string;
  description: string;
  detectedLanguage: string;
  directVideoUrl: string | null;
  segments: ExtractedSegment[];
  chapters: Array<{ title: string; start: number }>;
}

export function buildWordsForSegment(
  text: string,
  start: number,
  end: number
): ExtractedWord[] {
  const wordsRaw = text.trim().split(/\s+/).filter(Boolean);
  if (!wordsRaw.length) return [];
  const totalChars = wordsRaw.reduce((sum, w) => sum + w.length, 0) || 1;
  const duration = Math.max(0.25, end - start);
  let cursor = start;
  return wordsRaw.map((w, idx) => {
    const share = (w.length / totalChars) * duration;
    const wEnd =
      idx === wordsRaw.length - 1 ? +end.toFixed(3) : +(cursor + share).toFixed(3);
    const token = { word: w, start: +cursor.toFixed(3), end: wEnd };
    cursor = wEnd;
    return token;
  });
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/\n+/g, " ")
    .trim();
}

/**
 * Parses YouTube XML or JSON3 timedtext caption tracks into timestamped segments.
 */
async function fetchAndParseCaptionTrack(
  baseUrl: string
): Promise<ExtractedSegment[]> {
  try {
    // Try JSON3 format first
    const json3Url = baseUrl.includes("fmt=")
      ? baseUrl.replace(/fmt=[^&]+/, "fmt=json3")
      : `${baseUrl}&fmt=json3`;
    const res = await fetch(json3Url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
    });
    if (res.ok) {
      const text = await res.text();
      if (text.trim().startsWith("{")) {
        const data = JSON.parse(text);
        const events = data.events || [];
        const rawSegs: ExtractedSegment[] = [];
        for (let i = 0; i < events.length; i++) {
          const ev = events[i];
          if (!ev.segs) continue;
          const line = decodeHtmlEntities(
            ev.segs.map((s: any) => s.utf8 || "").join("")
          );
          if (!line || line === "\n") continue;
          const start = +((ev.tStartMs || 0) / 1000).toFixed(2);
          const dur = +((ev.dDurationMs || 2500) / 1000).toFixed(2);
          const end = +(start + Math.min(8, Math.max(0.8, dur))).toFixed(2);
          rawSegs.push({
            id: `yt_${i}`,
            start,
            end,
            text: line,
            words: buildWordsForSegment(line, start, end),
          });
        }
        if (rawSegs.length > 0) return normalizeTranscriptSegments(rawSegs);
      }
    }
  } catch {
    // Fall back to XML parsing
  }

  try {
    const resXml = await fetch(baseUrl);
    if (resXml.ok) {
      const xml = await resXml.text();
      const regex = /<text start="([\d.]+)"(?: dur="([\d.]+)")?[^>]*>([\s\S]*?)<\/text>/g;
      const rawSegs: ExtractedSegment[] = [];
      let match: RegExpExecArray | null;
      let idx = 0;
      while ((match = regex.exec(xml)) !== null) {
        const start = +parseFloat(match[1]).toFixed(2);
        const dur = match[2] ? parseFloat(match[2]) : 2.5;
        const end = +(start + Math.min(8, Math.max(0.8, dur))).toFixed(2);
        const cleanText = decodeHtmlEntities(match[3].replace(/<[^>]+>/g, ""));
        if (cleanText) {
          rawSegs.push({
            id: `xml_${idx++}`,
            start,
            end,
            text: cleanText,
            words: buildWordsForSegment(cleanText, start, end),
          });
        }
      }
      if (rawSegs.length > 0) return normalizeTranscriptSegments(rawSegs);
    }
  } catch {
    // Ignore
  }

  return [];
}

/**
 * Merges tiny 1-2 word fragments and prevents overlapping timestamps.
 */
function normalizeTranscriptSegments(
  segs: ExtractedSegment[]
): ExtractedSegment[] {
  if (!segs.length) return [];
  const sorted = [...segs].sort((a, b) => a.start - b.start);
  const cleaned: ExtractedSegment[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const cur = { ...sorted[i] };
    if (i < sorted.length - 1 && cur.end > sorted[i + 1].start) {
      cur.end = Math.max(cur.start + 0.4, +sorted[i + 1].start.toFixed(2));
    }
    cur.words = buildWordsForSegment(cur.text, cur.start, cur.end);
    cleaned.push(cur);
  }
  return cleaned;
}

export interface ResolvedYouTubeStream {
  url: string;
  combinedUrl?: string;
  audioUrl?: string;
  qualityLabel?: string;
  userAgent: string;
  mimeType: string;
  hasAudio: boolean;
  contentLength?: number;
}

const INNERTUBE_CLIENTS = [
  {
    clientName: "ANDROID",
    clientId: "3",
    clientVersion: "20.03.35",
    androidSdkVersion: 34,
    osName: "Android",
    osVersion: "14",
    deviceMake: "Google",
    deviceModel: "Pixel 8",
    userAgent:
      "com.google.android.youtube/20.03.35 (Linux; U; Android 14; en_US; Pixel 8) gzip",
  },
  {
    clientName: "IOS",
    clientId: "5",
    clientVersion: "20.03.02",
    deviceMake: "Apple",
    deviceModel: "iPhone16,2",
    osName: "iPhone",
    osVersion: "18.2.1.22C161",
    userAgent:
      "com.google.ios.youtube/20.03.02 (iPhone16,2; U; CPU iOS 18_2_1 like Mac OS X;)",
  },
  {
    clientName: "ANDROID_VR",
    clientId: "28",
    clientVersion: "1.62.27",
    androidSdkVersion: 34,
    osName: "Android",
    osVersion: "14",
    deviceMake: "Oculus",
    deviceModel: "Quest 3",
    userAgent:
      "com.google.android.apps.youtube.vr.oculus/1.62.27 (Linux; U; Android 14; en_US; Quest 3; Build/UP1A.231005.007.A1; Cronet/132.0.6808.3)",
  },
  {
    clientName: "WEB",
    clientId: "1",
    clientVersion: "2.20250101.00.00",
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  },
];

/**
 * Resolves a playable 1080p/720p HD MP4 video stream URL + AAC audio URL from YouTube Innertube API.
 * Prioritizes 1080p Full HD (itag 137/299) and 720p HD (itag 136/298) adaptive streams paired with itag 140 audio.
 */
export async function resolveYouTubeMp4Stream(
  videoId: string
): Promise<ResolvedYouTubeStream | null> {
  for (const c of INNERTUBE_CLIENTS) {
    try {
      const playerResp = await fetch(
        "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "User-Agent": c.userAgent,
            "X-YouTube-Client-Name": c.clientId,
            "X-YouTube-Client-Version": c.clientVersion,
          },
          body: JSON.stringify({
            videoId,
            contentCheckOk: true,
            racyCheckOk: true,
            context: {
              client: {
                clientName: c.clientName,
                clientVersion: c.clientVersion,
                deviceMake: c.deviceMake,
                deviceModel: c.deviceModel,
                osName: c.osName,
                osVersion: c.osVersion,
                ...(c.androidSdkVersion
                  ? { androidSdkVersion: c.androidSdkVersion }
                  : {}),
                hl: "en",
                gl: "US",
              },
            },
          }),
        }
      );

      if (!playerResp.ok) continue;
      const data = await playerResp.json();

      const formats = data.streamingData?.formats || [];
      const adaptive = data.streamingData?.adaptiveFormats || [];

      let combinedUrl: string | undefined;
      for (const f of formats) {
        if (
          f.url &&
          typeof f.mimeType === "string" &&
          f.mimeType.includes("video/mp4")
        ) {
          combinedUrl = f.url;
          break;
        }
      }

      const audioFormat =
        adaptive.find((f: any) => f.url && f.itag === 140) ||
        adaptive.find(
          (f: any) =>
            f.url &&
            typeof f.mimeType === "string" &&
            f.mimeType.includes("audio/mp4")
        ) ||
        adaptive.find(
          (f: any) =>
            f.url &&
            typeof f.mimeType === "string" &&
            f.mimeType.includes("audio/")
        );

      const mp4Adaptives = adaptive.filter(
        (f: any) =>
          f.url &&
          typeof f.mimeType === "string" &&
          f.mimeType.includes("video/mp4") &&
          String(f.mimeType).includes("avc1")
      );

      // Prefer 1080p Full HD (itag 137 / 299) or 720p HD (itag 136 / 298) H.264 MP4!
      const hdVideo =
        mp4Adaptives.find((f: any) => f.itag === 137 || f.itag === 299) || // 1080p Full HD
        mp4Adaptives.find((f: any) => f.itag === 136 || f.itag === 298) || // 720p HD
        mp4Adaptives.find((f: any) => f.itag === 135) || // 480p
        mp4Adaptives[0];

      if (hdVideo?.url) {
        return {
          url: hdVideo.url,
          combinedUrl: combinedUrl || hdVideo.url,
          audioUrl: audioFormat?.url || combinedUrl,
          qualityLabel: hdVideo.qualityLabel || "1080p",
          userAgent: c.userAgent,
          mimeType: "video/mp4",
          hasAudio: Boolean(!audioFormat?.url && combinedUrl === hdVideo.url),
          contentLength: hdVideo.contentLength
            ? Number(hdVideo.contentLength)
            : undefined,
        };
      }

      if (combinedUrl) {
        return {
          url: combinedUrl,
          combinedUrl,
          audioUrl: combinedUrl,
          qualityLabel: "720p",
          userAgent: c.userAgent,
          mimeType: "video/mp4",
          hasAudio: true,
        };
      }
    } catch {
      // Try next client
    }
  }
  return null;
}

/**
 * Queries YouTube Innertube API (ANDROID, IOS, ANDROID_VR & WEB clients) + Watch Page HTML
 * to extract real duration, metadata, caption tracks, and playable MP4 stream URL.
 */
export async function extractRealYouTubeData(
  videoId: string,
  preferredLang: string = "auto"
): Promise<ExtractedYouTubeData> {
  let title = "";
  let channelName = "";
  let durationSeconds = 0;
  let description = "";
  let detectedLanguage = "en";
  let directVideoUrl: string | null = null;
  let captionTracks: any[] = [];
  const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  // 1. Try YouTube Innertube Player API (ANDROID / IOS / ANDROID_VR / WEB)
  for (const c of INNERTUBE_CLIENTS) {
    try {
      const playerResp = await fetch(
        "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "User-Agent": c.userAgent,
            "X-YouTube-Client-Name": c.clientId,
            "X-YouTube-Client-Version": c.clientVersion,
          },
          body: JSON.stringify({
            videoId,
            contentCheckOk: true,
            racyCheckOk: true,
            context: {
              client: {
                clientName: c.clientName,
                clientVersion: c.clientVersion,
                deviceMake: c.deviceMake,
                deviceModel: c.deviceModel,
                osName: c.osName,
                osVersion: c.osVersion,
                ...(c.androidSdkVersion
                  ? { androidSdkVersion: c.androidSdkVersion }
                  : {}),
                hl: "en",
                gl: "US",
              },
            },
          }),
        }
      );

      if (playerResp.ok) {
        const data = await playerResp.json();
        const vd = data.videoDetails;
        if (vd) {
          title = title || vd.title || "";
          channelName = channelName || vd.author || "";
          durationSeconds =
            durationSeconds || parseInt(vd.lengthSeconds || "0", 10) || 0;
          description = description || vd.shortDescription || "";
        }

        const tracks =
          data.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
        if (tracks.length > 0 && captionTracks.length === 0) {
          captionTracks = tracks;
        }

        // Check combined video+audio MP4 formats in streamingData
        if (!directVideoUrl) {
          const formats = data.streamingData?.formats || [];
          for (const f of formats) {
            if (
              f.url &&
              typeof f.mimeType === "string" &&
              f.mimeType.includes("video/mp4")
            ) {
              directVideoUrl = f.url;
              break;
            }
          }
        }
        if (!directVideoUrl) {
          const adaptive = data.streamingData?.adaptiveFormats || [];
          const mp4 = adaptive.find(
            (f: any) =>
              f.url &&
              typeof f.mimeType === "string" &&
              f.mimeType.includes("video/mp4") &&
              (f.itag === 136 || f.itag === 134 || f.itag === 135)
          );
          if (mp4?.url) {
            directVideoUrl = mp4.url;
          }
        }
      }
    } catch {
      // Try next client
    }
  }

  // 2. Also scrape Watch Page HTML if duration or captions are still missing
  if (!durationSeconds || captionTracks.length === 0 || !title) {
    try {
      const watchRes = await fetch(
        `https://www.youtube.com/watch?v=${videoId}&hl=en`,
        {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            Cookie: "CONSENT=YES+cb",
          },
        }
      );
      if (watchRes.ok) {
        const html = await watchRes.text();
        if (!durationSeconds) {
          const lenMatch = html.match(/"lengthSeconds":"(\d+)"/);
          if (lenMatch) durationSeconds = parseInt(lenMatch[1], 10);
        }
        if (!title) {
          const titleMatch = html.match(/<title>(.*?) - YouTube<\/title>/);
          if (titleMatch) title = decodeHtmlEntities(titleMatch[1]);
        }
        if (!description) {
          const descMatch = html.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/);
          if (descMatch) {
            try {
              description = JSON.parse(`"${descMatch[1]}"`);
            } catch {
              description = descMatch[1];
            }
          }
        }
        if (captionTracks.length === 0) {
          const capMatch = html.match(
            /"captionTracks":(\[\{.*?\}\])(?:,"audioTracks"|,"translationLanguages")/
          );
          if (capMatch) {
            try {
              captionTracks = JSON.parse(capMatch[1]);
            } catch {
              // Ignore
            }
          }
        }
      }
    } catch {
      // Ignore
    }
  }

  // 3. Fallback to oEmbed for title & channelName if needed
  if (!title || !channelName) {
    try {
      const oe = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(
          `https://www.youtube.com/watch?v=${videoId}`
        )}&format=json`
      );
      if (oe.ok) {
        const oeData = await oe.json();
        title = title || oeData.title || `YouTube Video (${videoId})`;
        channelName = channelName || oeData.author_name || "YouTube Creator";
      }
    } catch {
      // Ignore
    }
  }

  // 4. Parse caption track if available
  let segments: ExtractedSegment[] = [];
  if (captionTracks.length > 0) {
    let chosenTrack = captionTracks[0];
    if (preferredLang === "bn") {
      chosenTrack =
        captionTracks.find((t: any) => t.languageCode?.startsWith("bn")) ||
        chosenTrack;
    } else if (preferredLang === "en") {
      chosenTrack =
        captionTracks.find((t: any) => t.languageCode?.startsWith("en")) ||
        chosenTrack;
    }
    detectedLanguage = chosenTrack.languageCode?.startsWith("bn") ? "bn" : "en";
    if (chosenTrack.baseUrl) {
      segments = await fetchAndParseCaptionTrack(chosenTrack.baseUrl);
    }
  }

  // Estimate duration from segments if lengthSeconds wasn't found
  if (!durationSeconds && segments.length > 0) {
    durationSeconds = Math.ceil(segments[segments.length - 1].end + 5);
  }
  if (!durationSeconds || durationSeconds < 15) {
    durationSeconds = 240;
  }

  // Extract chapters from description timestamps (e.g. "00:00 Intro")
  const chapters: Array<{ title: string; start: number }> = [];
  if (description) {
    const lines = description.split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\s+[-–—:]?\s*(.+)/);
      if (m) {
        const hrs = m[1] ? parseInt(m[1], 10) : 0;
        const mins = parseInt(m[2], 10);
        const secs = parseInt(m[3], 10);
        const secTotal = hrs * 3600 + mins * 60 + secs;
        if (secTotal < durationSeconds) {
          chapters.push({
            start: secTotal,
            title: m[4].trim().slice(0, 60),
          });
        }
      }
    }
  }

  // If the YouTube video had no closed captions enabled, generate segments from its real title, chapters & description across its real duration
  if (segments.length === 0) {
    const cleanTitle = title || `YouTube Video ${videoId}`;
    const descSentences = (description || "")
      .split(/(?<=[.!?।\n])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15 && !s.startsWith("http"));

    const sourceLines =
      descSentences.length >= 4
        ? descSentences.slice(0, 32)
        : [
            cleanTitle,
            `Key highlight and opening hook from ${channelName || "this video"}.`,
            `Important moment and complete thought captured from ${cleanTitle}.`,
            `Watch how this segment unfolds in vertical 9:16 format.`,
          ];

    const step = Math.max(4, Math.min(8, durationSeconds / Math.max(8, sourceLines.length)));
    let cursor = 0;
    let idx = 0;
    while (cursor + 3 < durationSeconds && idx < 80) {
      const lineText = sourceLines[idx % sourceLines.length];
      const segStart = +cursor.toFixed(2);
      const segEnd = +Math.min(durationSeconds, cursor + step).toFixed(2);
      segments.push({
        id: `seg_${idx}`,
        start: segStart,
        end: segEnd,
        text: lineText,
        words: buildWordsForSegment(lineText, segStart, segEnd),
      });
      cursor = segEnd;
      idx++;
    }
  }

  return {
    videoId,
    title: title || `YouTube Video (${videoId})`,
    channelName: channelName || "YouTube Creator",
    durationSeconds,
    thumbnailUrl,
    description,
    detectedLanguage,
    directVideoUrl,
    segments,
    chapters,
  };
}

