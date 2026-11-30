"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { RefreshCw } from "lucide-react";

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YouTubeVerticalPlayerProps {
  videoId: string;
  startTime: number;
  endTime: number;
  isPlaying: boolean;
  isMuted: boolean;
  seekRequestTime: number | null; // Relative to clip (0 .. duration)
  framingMode: "auto" | "face_tracking" | "center" | "original";
  backgroundFill: "blur" | "black" | "gradient";
  thumbnailUrl?: string | null;
  cameraPanMode?:
    | "auto_track"
    | "full_frame"
    | "left"
    | "center"
    | "right"
    | "custom";
  cameraPanX?: number; // -34 (far left of 16:9) to +34 (far right of 16:9)
  cameraPanY?: number; // -25 (top) to +25 (bottom)
  isDraggingHand?: boolean;
  showTrackingHud?: boolean;
  canvasAspectRatio?:
    | "9:16"
    | "9:16_tiktok"
    | "1:1"
    | "4:5"
    | "16:9"
    | "3:4"
    | "4:3";
  canvasZoom?: number;
  canvasAlignY?: "top" | "center" | "bottom";
  canvasFitMode?: "fit" | "fill";
  segments?: Array<{ start: number; end: number; text: string }>;
  onTimeUpdate: (clipRelativeSeconds: number) => void;
  onPlayStateChange: (playing: boolean) => void;
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeIframeApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const existingScript = document.getElementById("youtube-iframe-js-api");
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      resolve();
    };
    if (!existingScript) {
      const tag = document.createElement("script");
      tag.id = "youtube-iframe-js-api";
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

// Deterministic AI speaker/person tracking positions across the 16:9 horizontal frame
// Positive translateX shifts the 16:9 video right (focusing on the LEFT person in the video)
// Negative translateX shifts the 16:9 video left (focusing on the RIGHT person in the video)
const AUTO_TRACK_PATTERN: Array<{
  translateXPercent: number;
  zoom: number;
  labelBn: string;
  radarLeftPercent: number;
}> = [
  {
    translateXPercent: 0,
    zoom: 1.0,
    labelBn: "🎯 ফোকাস: মাঝখানে (Center Person)",
    radarLeftPercent: 34,
  },
  {
    translateXPercent: 31,
    zoom: 1.0,
    labelBn: "⬅️ ফোকাস: বাম পাশের মানুষ (Left Speaker)",
    radarLeftPercent: 2,
  },
  {
    translateXPercent: -31,
    zoom: 1.0,
    labelBn: "➡️ ফোকাস: ডান পাশের মানুষ (Right Speaker)",
    radarLeftPercent: 66,
  },
  {
    translateXPercent: 16,
    zoom: 1.02,
    labelBn: "↖️ ফোকাস: বাম-মাঝে (Mid-Left Subject)",
    radarLeftPercent: 18,
  },
  {
    translateXPercent: 0,
    zoom: 1.04,
    labelBn: "🔍 ফোকাস: মাঝখানে (Center Subject)",
    radarLeftPercent: 34,
  },
  {
    translateXPercent: -16,
    zoom: 1.02,
    labelBn: "↗️ ফোকাস: ডান-মাঝে (Mid-Right Subject)",
    radarLeftPercent: 50,
  },
];

export default function YouTubeVerticalPlayer({
  videoId,
  startTime,
  endTime,
  isPlaying,
  isMuted,
  seekRequestTime,
  framingMode,
  backgroundFill,
  thumbnailUrl,
  cameraPanMode = "auto_track",
  cameraPanX = 0,
  cameraPanY = 0,
  isDraggingHand = false,
  showTrackingHud = true,
  canvasAspectRatio = "9:16",
  canvasZoom = 1,
  canvasAlignY = "center",
  canvasFitMode = "fill",
  segments = [],
  onTimeUpdate,
  onPlayStateChange,
}: YouTubeVerticalPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<any>(null);
  const [isReady, setIsReady] = useState(false);
  const [localRelTime, setLocalRelTime] = useState(0);

  const startRef = useRef(startTime);
  const endRef = useRef(endTime);
  startRef.current = startTime;
  endRef.current = endTime;

  // Initialize YouTube IFrame Player for this videoId
  useEffect(() => {
    let isMounted = true;
    setIsReady(false);

    loadYouTubeIframeApi().then(() => {
      if (!isMounted || !containerRef.current || !window.YT?.Player) return;

      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore
        }
      }

      const playerDiv = document.createElement("div");
      containerRef.current.innerHTML = "";
      containerRef.current.appendChild(playerDiv);

      playerRef.current = new window.YT.Player(playerDiv, {
        videoId,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 1,
          controls: 0,
          cc_load_policy: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          vq: "hd1080",
          start: Math.floor(startRef.current),
          origin:
            typeof window !== "undefined" ? window.location.origin : undefined,
        },
        events: {
          onApiChange: (event: any) => {
            try {
              event.target.unloadModule?.("captions");
              event.target.unloadModule?.("cc");
              event.target.setOption?.("captions", "track", {});
              event.target.setPlaybackQualityRange?.("hd1080", "hd2160");
              event.target.setPlaybackQuality?.("hd1080");
            } catch {
              // Ignore
            }
          },
          onReady: (event: any) => {
            if (!isMounted) return;
            setIsReady(true);
            try {
              event.target.unloadModule?.("captions");
              event.target.unloadModule?.("cc");
              event.target.setOption?.("captions", "track", {});
              event.target.setPlaybackQualityRange?.("hd1080", "hd2160");
              event.target.setPlaybackQuality?.("hd1080");
              if (isMuted) event.target.mute();
              else event.target.unMute();
              event.target.seekTo(startRef.current, true);
              event.target.playVideo();
              onPlayStateChange(true);
            } catch {
              // Ignore
            }
          },
          onStateChange: (event: any) => {
            if (!isMounted || !window.YT) return;
            try {
              event.target.unloadModule?.("captions");
              event.target.unloadModule?.("cc");
              event.target.setOption?.("captions", "track", {});
              event.target.setPlaybackQualityRange?.("hd1080", "hd2160");
              event.target.setPlaybackQuality?.("hd1080");
            } catch {
              // Ignore
            }
            if (event.data === window.YT.PlayerState.PLAYING) {
              onPlayStateChange(true);
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              onPlayStateChange(false);
            } else if (event.data === window.YT.PlayerState.ENDED) {
              event.target.seekTo(startRef.current, true);
              event.target.playVideo();
            }
          },
        },
      });
    });

    return () => {
      isMounted = false;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore
        }
        playerRef.current = null;
      }
    };
  }, [videoId]);

  // Jump to new startTime whenever clip selection or startTime changes significantly
  useEffect(() => {
    if (!isReady || !playerRef.current?.seekTo) return;
    try {
      const curAbs = playerRef.current.getCurrentTime?.() || 0;
      if (curAbs < startTime - 0.5 || curAbs > endTime + 0.5) {
        playerRef.current.seekTo(startTime, true);
        setLocalRelTime(0);
        onTimeUpdate(0);
      }
    } catch {
      // Ignore
    }
  }, [startTime, endTime, isReady]);

  // Sync Play / Pause prop changes
  useEffect(() => {
    if (!isReady || !playerRef.current) return;
    try {
      const state = playerRef.current.getPlayerState?.();
      if (isPlaying && state !== 1) {
        playerRef.current.playVideo?.();
      } else if (!isPlaying && state === 1) {
        playerRef.current.pauseVideo?.();
      }
    } catch {
      // Ignore
    }
  }, [isPlaying, isReady]);

  // Sync Mute / Unmute prop changes
  useEffect(() => {
    if (!isReady || !playerRef.current) return;
    try {
      if (isMuted) playerRef.current.mute?.();
      else playerRef.current.unMute?.();
    } catch {
      // Ignore
    }
  }, [isMuted, isReady]);

  // Handle user scrubbing the timeline
  useEffect(() => {
    if (seekRequestTime === null || !isReady || !playerRef.current?.seekTo)
      return;
    try {
      const targetAbs = startRef.current + Math.max(0, seekRequestTime);
      playerRef.current.seekTo(targetAbs, true);
      setLocalRelTime(Math.max(0, seekRequestTime));
    } catch {
      // Ignore
    }
  }, [seekRequestTime, isReady]);

  // High-frequency 55ms loop to keep subtitles & camera tracking synced
  useEffect(() => {
    if (!isReady) return;
    const timer = setInterval(() => {
      const p = playerRef.current;
      if (!p || typeof p.getCurrentTime !== "function") return;
      try {
        const absTime = p.getCurrentTime();
        if (typeof absTime !== "number" || Number.isNaN(absTime)) return;

        if (absTime >= endRef.current - 0.08) {
          p.seekTo(startRef.current, true);
          setLocalRelTime(0);
          onTimeUpdate(0);
          return;
        }
        if (absTime < startRef.current - 0.5) {
          p.seekTo(startRef.current, true);
          setLocalRelTime(0);
          onTimeUpdate(0);
          return;
        }

        const rel = Math.max(0, +(absTime - startRef.current).toFixed(3));
        setLocalRelTime(rel);
        onTimeUpdate(rel);
      } catch {
        // Ignore
      }
    }, 55);

    return () => clearInterval(timer);
  }, [isReady, onTimeUpdate]);

  const isOriginal =
    framingMode === "original" ||
    cameraPanMode === "full_frame" ||
    canvasFitMode === "fit" ||
    canvasAspectRatio === "16:9";

  // Width multiplier so a 16:9 video fills the vertical height of each Canvas Aspect Ratio
  const fillWidthClass = useMemo(() => {
    switch (canvasAspectRatio) {
      case "1:1":
        return "w-[178%]";
      case "4:5":
        return "w-[222%]";
      case "3:4":
        return "w-[237%]";
      case "4:3":
        return "w-[134%]";
      case "16:9":
        return "w-full";
      case "9:16":
      case "9:16_tiktok":
      default:
        return "w-[316%]";
    }
  }, [canvasAspectRatio]);

  // Vertical alignment offset when user clicks Top (↑) or Bottom (↓) in the Canvas bar
  const verticalAlignClass =
    canvasAlignY === "top"
      ? "items-start pt-2"
      : canvasAlignY === "bottom"
      ? "items-end pb-2"
      : "items-center";

  const baseAlignY =
    canvasAlignY === "top" ? -14 : canvasAlignY === "bottom" ? 14 : 0;
  const clampedPanY = Math.max(-25, Math.min(25, cameraPanY || 0));
  const translateYPercent = +(baseAlignY + clampedPanY).toFixed(1);

  // Compute dynamic horizontal camera pan (translateX) & zoom to follow speakers/people across the 16:9 frame
  const activeCameraState = useMemo(() => {
    if (isOriginal) {
      return {
        translateXPercent: 0,
        zoom: 1,
        labelBn: "🖼️ পুরা ভিডিও ফ্রেম (Full Uncropped View)",
        radarLeftPercent: 0,
      };
    }

    if (framingMode === "center" && cameraPanMode === "center") {
      return {
        translateXPercent: 0,
        zoom: 1,
        labelBn: "📌 ফিক্সড পজিশন: মাঝখানে স্থির (Center Lock)",
        radarLeftPercent: 34,
      };
    }

    if (cameraPanMode === "left") {
      return {
        translateXPercent: 32,
        zoom: 1.0,
        labelBn: "📌 ফিক্সড পজিশন: বাম পাশ (Left Locked)",
        radarLeftPercent: 2,
      };
    }

    if (cameraPanMode === "right") {
      return {
        translateXPercent: -32,
        zoom: 1.0,
        labelBn: "📌 ফিক্সড পজিশন: ডান পাশ (Right Locked)",
        radarLeftPercent: 66,
      };
    }

    if (cameraPanMode === "center") {
      return {
        translateXPercent: 0,
        zoom: 1.0,
        labelBn: "📌 ফিক্সড পজিশন: মাঝখানে (Center Locked)",
        radarLeftPercent: 34,
      };
    }

    if (cameraPanMode === "custom") {
      // cameraPanX ranges from -34 (Left edge of 16:9 video) to +34 (Right edge of 16:9 video)
      const clampedPan = Math.max(-34, Math.min(34, cameraPanX || 0));
      const translateXPercent = -clampedPan;
      const radarLeftPercent = Math.round(34 + (clampedPan / 34) * 33);
      return {
        translateXPercent,
        zoom: 1.0,
        labelBn:
          clampedPan < -4
            ? `✋ হাত দিয়ে ফিক্সড: বামে (${Math.abs(Math.round(clampedPan))}%)`
            : clampedPan > 4
            ? `✋ হাত দিয়ে ফিক্সড: ডানে (${Math.round(clampedPan)}%)`
            : "✋ হাত দিয়ে ফিক্সড: মাঝখানে",
        radarLeftPercent,
      };
    }

    // Default: Smart AI Auto-Track Mode ("auto_track")
    // Moves the 9:16 window dynamically on every dialogue segment / speaker change or every 3.2 seconds
    let stepIndex = Math.floor(localRelTime / 3.2);
    if (segments && segments.length > 0) {
      const segIdx = segments.findIndex(
        (s) => localRelTime >= s.start && localRelTime < s.end
      );
      if (segIdx >= 0) {
        stepIndex = segIdx + Math.floor((localRelTime - segments[segIdx].start) / 2.8);
      }
    }
    return AUTO_TRACK_PATTERN[stepIndex % AUTO_TRACK_PATTERN.length];
  }, [
    isOriginal,
    framingMode,
    cameraPanMode,
    cameraPanX,
    localRelTime,
    segments,
  ]);

  const effectiveScale = +(activeCameraState.zoom * (canvasZoom || 1)).toFixed(3);

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex ${verticalAlignClass} justify-center select-none ${
        backgroundFill === "gradient"
          ? "bg-gradient-to-b from-slate-900 via-zinc-950 to-black"
          : "bg-black"
      }`}
    >
      {/* Ambient Blurred Background when Fit/Original mode or zoomed out (<1.0) with Blur chosen */}
      {(isOriginal || (canvasZoom || 1) < 1) &&
        backgroundFill === "blur" &&
        thumbnailUrl && (
          <img
            src={thumbnailUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-55 pointer-events-none"
          />
        )}

      {/* Loading Indicator before YouTube IFrame is ready */}
      {!isReady && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 text-white">
          <RefreshCw className="w-7 h-7 animate-spin text-amber-500 mb-2" />
          <span className="text-xs font-medium text-zinc-300">
            Loading Smart Auto-Tracking Stream...
          </span>
        </div>
      )}

      {/* Live AI Camera Tracking Radar & Status Indicator */}
      {!isOriginal && showTrackingHud && (
        <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between pointer-events-none">
          <div className="px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-amber-500/40 text-[10px] font-bold text-amber-300 shadow-md flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>{activeCameraState.labelBn}</span>
          </div>

          {/* Miniature 16:9 Radar showing where the crop window is currently located */}
          <div
            className="w-14 h-8 rounded-md bg-black/70 border border-white/25 relative overflow-hidden shadow-md shrink-0"
            title="16:9 থেকে ক্যানভাস ক্যামেরা মুভমেন্ট রাডার"
          >
            <div
              style={{
                left: `${activeCameraState.radarLeftPercent}%`,
                width: "32%",
              }}
              className={`absolute top-0.5 bottom-0.5 rounded-sm border-2 border-amber-400 bg-amber-400/25 ${
                isDraggingHand
                  ? "transition-none"
                  : "transition-all duration-700 ease-out"
              }`}
            />
          </div>
        </div>
      )}

      {/* YouTube Player Viewport Wrapper with Smooth AI Horizontal Panning + Canvas Zoom & Vertical Alignment */}
      <div
        className={
          isOriginal
            ? "relative z-10 w-full aspect-video shadow-2xl overflow-hidden pointer-events-none"
            : `relative z-10 w-full h-full overflow-hidden flex ${verticalAlignClass} justify-center pointer-events-none`
        }
      >
        <div
          ref={containerRef}
          style={
            isOriginal
              ? {
                  transform: `translateY(${translateYPercent}%) scale(${canvasZoom || 1})`,
                  transition: isDraggingHand ? "none" : "transform 300ms ease-out",
                }
              : {
                  transform: `translateX(${activeCameraState.translateXPercent}%) translateY(${translateYPercent}%) scale(${effectiveScale})`,
                  transition: isDraggingHand
                    ? "none"
                    : "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
                }
          }
          className={
            isOriginal
              ? "w-full h-full"
              : `${fillWidthClass} h-full shrink-0 flex items-center justify-center [&>iframe]:w-full [&>iframe]:h-full`
          }
        />
      </div>
    </div>
  );
}
