"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  src: string;
  title?: string;
  className?: string;
  autoPlay?: boolean;
  pauseWhenInactive?: boolean;
  preload?: "none" | "metadata" | "auto";
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function VideoPlayer({
  src,
  title = "Visualization video",
  className,
  autoPlay = false,
  pauseWhenInactive = false,
  preload = "metadata",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hadError, setHadError] = useState(false);
  const retriedForSrc = useRef<string | null>(null);
  const retryTimer = useRef<number | undefined>(undefined);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const progressPct = useMemo(() => {
    if (!duration) return 0;
    return Math.max(0, Math.min(100, (currentTime / duration) * 100));
  }, [currentTime, duration]);

  const [prevSrc, setPrevSrc] = useState(src);
  if (prevSrc !== src) {
    setPrevSrc(src);
    setIsPlaying(false);
    setIsReady(false);
    setHadError(false);
    setCurrentTime(0);
    setDuration(0);
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
    } else {
      v.pause();
    }
  }

  function onTimeUpdate() {
    const v = videoRef.current;
    if (!v) return;
    setCurrentTime(v.currentTime);
    setDuration(v.duration || 0);
  }

  function onSeek(e: React.MouseEvent<HTMLDivElement>) {
    const v = videoRef.current;
    if (!v || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    v.currentTime = Math.max(0, Math.min(duration, pct * duration));
  }

  async function toggleFullscreen() {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (container.requestFullscreen) {
        await container.requestFullscreen();
        return;
      }
    } catch {
      // Fall back to iOS video fullscreen below.
    }

    const iosVideo = video as HTMLVideoElement & {
      webkitEnterFullscreen?: () => void;
    };
    if (typeof iosVideo.webkitEnterFullscreen === "function") {
      iosVideo.webkitEnterFullscreen();
    }
  }

  useEffect(() => {
    function onFullscreenChange() {
      const fsEl = document.fullscreenElement;
      setIsFullscreen(
        Boolean(
          fsEl &&
            (fsEl === containerRef.current || fsEl === videoRef.current)
        )
      );
    }

    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, []);

  useEffect(() => () => window.clearTimeout(retryTimer.current), []);

  useEffect(() => {
    if (!pauseWhenInactive) return;
    const v = videoRef.current;
    if (!v || v.paused) return;
    v.pause();
  }, [pauseWhenInactive]);

  if (!src) return null;

  return (
    <div
      ref={containerRef}
      className={[
        "overflow-hidden rounded-[12px] border border-hairline bg-[#010102]",
        className ?? "",
      ].join(" ")}
    >
      {/* Manim video stage remains dark-backed for native video contrast */}
      <div className="relative bg-[#010102]">
        <video
          ref={videoRef}
          src={src}
          className="block w-full aspect-video object-contain bg-[#010102]"
          playsInline
          preload={preload}
          autoPlay={autoPlay}
          muted={autoPlay}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onLoadedData={() => setIsReady(true)}
          onLoadedMetadata={() => {
            const v = videoRef.current;
            if (!v) return;
            setDuration(v.duration || 0);
            setIsReady(true);
          }}
          onTimeUpdate={onTimeUpdate}
          onError={() => {
            const v = videoRef.current;
            if (v && retriedForSrc.current !== src) {
              retriedForSrc.current = src;
              retryTimer.current = window.setTimeout(() => v.load(), 2000);
              return;
            }
            setHadError(true);
          }}
        />

        {/* Click-to-play surface */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause video" : "Play video"}
          className="absolute inset-0 grid place-items-center bg-[#010102]/20 transition-colors hover:bg-[#010102]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-focus/50"
        >
          {!isPlaying && (
            <div className="grid h-12 w-12 place-items-center rounded-[8px] border border-hairline-strong bg-surface-1 text-ink transition-colors hover:border-primary hover:bg-surface-2">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 translate-x-[1px]"
                fill="currentColor"
                aria-hidden
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          )}
        </button>

        {/* Top-left concept badge */}
        <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-hairline bg-surface-2 px-2.5 py-0.5 text-[12px] text-ink-muted">
          {title}
        </div>
      </div>

      {/* Bottom control bar */}
      <div className="border-t border-hairline bg-surface-1 px-3 py-2.5">
        {hadError ? (
          <div className="rounded-[8px] border border-hairline-strong bg-surface-2 px-3 py-2 text-[12px] text-ink-muted">
            Couldn&apos;t load this video. The URL may be temporary or blocked.
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-hairline bg-surface-2 text-ink transition-colors hover:border-hairline-strong hover:bg-surface-3"
            >
              {isPlaying ? (
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
                  <rect x="3" y="2.5" width="3.5" height="11" rx="0.75" />
                  <rect x="9.5" y="2.5" width="3.5" height="11" rx="0.75" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 translate-x-[0.5px]" fill="currentColor" aria-hidden>
                  <path d="M4.5 2.75l8.5 5.25-8.5 5.25V2.75z" />
                </svg>
              )}
            </button>

            <span className="shrink-0 font-mono text-[12px] text-ink-subtle">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            <div
              role="progressbar"
              aria-label="Video progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progressPct)}
              onClick={onSeek}
              className="h-2 flex-1 cursor-pointer overflow-hidden rounded-full border border-hairline bg-surface-2"
            >
              <div
                className="h-full w-full origin-left bg-primary transition-transform duration-100"
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>

            <span className="hidden rounded-full bg-surface-2 px-2 py-0.5 text-[12px] text-ink-subtle sm:inline-block">
              {isReady ? "HD" : "Loading"}
            </span>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="inline-flex h-8 shrink-0 items-center rounded-[8px] border border-hairline bg-surface-2 px-2.5 text-[12px] font-medium text-ink-muted transition-colors hover:border-hairline-strong hover:bg-surface-3 hover:text-ink"
            >
              {isFullscreen ? "Exit" : "Fullscreen"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
