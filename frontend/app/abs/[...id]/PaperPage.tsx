"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useCallback, useMemo, useRef, use } from "react";
import { TopNav } from "@/components/TopNav";
import { Footer } from "@/components/Footer";
import { CardStack } from "@/components/CardStack";
import { MarkdownContent } from "@/components/MarkdownContent";
import { SiteFeedback } from "@/components/SiteFeedback";
import { LoadingState as SpinnerLoadingState } from "@/components/LoadingState";
import {
  TURNSTILE_ACTION,
  TurnstileWidget,
  isTurnstileConfigured,
  turnstileCData,
} from "@/components/TurnstileWidget";
import type { ScrollySectionModel } from "@/lib/section-model";
import type { Paper, ProcessingStatus } from "@/lib/types";
import { DEMO_PAPER_IDS, getDemoPaper } from "@/lib/mock-data";
import { normalizeArxivId } from "@/lib/arxiv-id";
import { track } from "@/lib/analytics";
import {
  getPaper,
  processArxivPaper,
  getProcessingStatus,
  toProcessingStatus,
} from "@/lib/api";

const DEMO_DURATION_MS = 3500;
const DEMO_TICK_MS = 50;
const DEMO_STEPS = [
  { label: "Fetching paper from arXiv", at: 0 },
  { label: "Parsing sections and equations", at: 0.2 },
  { label: "Analyzing concepts for visualization", at: 0.4 },
  { label: "Generating Manim scenes", at: 0.6 },
  { label: "Rendering narrated videos", at: 0.8 },
];

function countVideos(paper: Paper): number {
  return paper.sections.filter((s) => s.video_url).length;
}

type PageState =
  | { type: "loading" }
  | { type: "not_found"; arxivId: string }
  | { type: "processing"; status: ProcessingStatus; paperPreview?: Paper | null }
  | { type: "ready"; paper: Paper; notice?: string }
  | { type: "error"; message: string };

function useCompletionNotifier() {
  const [enabled, setEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const enable = useCallback(async () => {
    try {
      audioCtxRef.current = audioCtxRef.current ?? new AudioContext();
      await audioCtxRef.current.resume();
    } catch {
      // no audio
    }
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        // denied or unsupported
      }
    }
    setEnabled(true);
  }, []);

  const fire = useCallback(
    (title: string, body: string) => {
      if (!enabled) return;
      const ctx = audioCtxRef.current;
      if (ctx) {
        try {
          [
            [1318.5, 0],
            [987.8, 0.18],
          ].forEach(([freq, delay]) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
            gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + delay + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + 0.5);
            osc.connect(gain).connect(ctx.destination);
            osc.start(ctx.currentTime + delay);
            osc.stop(ctx.currentTime + delay + 0.55);
          });
        } catch {
          // audio failed
        }
      }
      if (document.hidden) {
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          try {
            new Notification(title, { body });
          } catch {
            // notification failed
          }
        }
        const originalTitle = document.title;
        document.title = `Ready: ${title}`;
        const restore = () => {
          document.title = originalTitle;
          document.removeEventListener("visibilitychange", restore);
        };
        document.addEventListener("visibilitychange", restore);
      }
    },
    [enabled]
  );

  return useMemo(() => ({ enabled, enable, fire }), [enabled, enable, fire]);
}

function clampLevel(level: number): 1 | 2 | 3 {
  if (level <= 1) return 1;
  if (level === 2) return 2;
  return 3;
}

export function PaperPage({
  params,
}: {
  params: Promise<{ id?: string[] }>;
}) {
  const resolvedParams = use(params);
  const pathname = usePathname();
  const pathSegments = pathname?.startsWith("/abs/")
    ? pathname.slice("/abs/".length).split("/").filter(Boolean)
    : undefined;
  const effectiveSegments =
    pathSegments && pathSegments.length > 0 && pathSegments[0] !== "fallback"
      ? pathSegments
      : resolvedParams.id;
  const arxivId = normalizeArxivId(effectiveSegments);
  const absUrl = arxivId ? `https://arxiv.org/abs/${arxivId}` : "https://arxiv.org";

  const [state, setState] = useState<PageState>({ type: "loading" });
  const [jobId, setJobId] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [startingJob, setStartingJob] = useState(false);
  const demoSimRunning = useRef(false);
  const previewRef = useRef<Paper | null>(null);
  const pollTickRef = useRef(0);
  const notifier = useCompletionNotifier();

  const loadPaper = useCallback(async () => {
    if (!arxivId) {
      setState({ type: "error", message: "No arXiv ID provided" });
      return;
    }

    if (DEMO_PAPER_IDS.has(arxivId)) {
      const demoData = getDemoPaper(arxivId);
      const sectionCount = demoData?.sections.length ?? 5;
      demoSimRunning.current = true;
      setState({
        type: "processing",
        status: {
          job_id: "demo",
          status: "processing",
          progress: 0,
          sections_completed: 0,
          sections_total: sectionCount,
          current_step: DEMO_STEPS[0].label,
        },
      });
      return;
    }

    try {
      const paper = await getPaper(arxivId);
      if (paper) {
        setState({ type: "ready", paper });
        return;
      }
      setState({ type: "not_found", arxivId });
    } catch (err) {
      console.error("Error loading paper:", err);
      setState({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to load paper",
      });
    }
  }, [arxivId]);

  const startProcessing = useCallback(
    async (turnstileToken?: string | null) => {
      if (!arxivId || startingJob) return;
      setStartingJob(true);

      try {
        const response = await processArxivPaper(arxivId, turnstileToken);
        track("paper_start", { arxiv_id: arxivId, job_id: response.job_id });
        setJobId(response.job_id);
        setState({
          type: "processing",
          status: {
            job_id: response.job_id,
            status: response.status,
            progress: 0,
            sections_completed: 0,
            sections_total: 0,
            current_step: "Starting...",
          },
        });
      } catch (err) {
        console.error("Error starting processing:", err);
        track("paper_start_rejected", {
          arxiv_id: arxivId,
          reason: (err instanceof Error ? err.message : String(err)).slice(0, 200),
        });
        setState({
          type: "error",
          message: err instanceof Error ? err.message : "Failed to start processing",
        });
      } finally {
        setStartingJob(false);
      }
    },
    [arxivId, startingJob]
  );

  const demoSectionsTotal =
    state.type === "processing" ? state.status.sections_total : 0;

  useEffect(() => {
    if (state.type !== "processing" || !demoSimRunning.current) return;

    const totalSections = demoSectionsTotal;
    const startTime = Date.now();
    const timer = setInterval(async () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / DEMO_DURATION_MS, 1);

      let currentStep = DEMO_STEPS[0].label;
      for (const step of DEMO_STEPS) {
        if (progress >= step.at) currentStep = step.label;
      }

      if (progress >= 1) {
        clearInterval(timer);
        setState({
          type: "processing",
          status: {
            job_id: "demo",
            status: "processing",
            progress: 1,
            sections_completed: totalSections,
            sections_total: totalSections,
            current_step: "Complete",
          },
        });
        setTimeout(async () => {
          demoSimRunning.current = false;
          const paper = await getPaper(arxivId);
          if (paper) {
            setState({ type: "ready", paper });
          }
        }, 450);
        return;
      }

      setState({
        type: "processing",
        status: {
          job_id: "demo",
          status: "processing",
          progress,
          sections_completed: Math.floor(progress * totalSections),
          sections_total: totalSections,
          current_step: currentStep,
        },
      });
    }, DEMO_TICK_MS);

    return () => {
      clearInterval(timer);
      demoSimRunning.current = false;
    };
  }, [state.type, demoSectionsTotal, arxivId]);

  useEffect(() => {
    if (state.type !== "processing" || !jobId || demoSimRunning.current) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      if (cancelled) return;
      timer = setTimeout(poll, pollTickRef.current < 15 ? 2000 : 5000);
    };
    const poll = async () => {
      if (cancelled) return;
      let done = false;
      try {
        const response = await getProcessingStatus(jobId);
        const status = toProcessingStatus(response);

        if (response.status === "completed") {
          done = true;
          const paper = await getPaper(arxivId);
          if (paper) {
            track("paper_ready", {
              arxiv_id: arxivId,
              job_id: jobId,
              videos: countVideos(paper),
            });
            notifier.fire(
              "Your paper is ready",
              "The visualizations finished rendering — come take a look."
            );
            setState({ type: "ready", paper });
          } else {
            track("paper_failed", {
              arxiv_id: arxivId,
              job_id: jobId,
              reason: "completed_but_paper_missing",
            });
            setState({
              type: "error",
              message: "Paper processing completed but paper not found",
            });
          }
        } else if (response.status === "failed") {
          done = true;
          const paper = await getPaper(arxivId).catch(() => null);
          track("paper_failed", {
            arxiv_id: arxivId,
            job_id: jobId,
            reason: response.error || "unknown",
            partial: paper !== null,
          });
          if (paper) {
            notifier.fire(
              "Paper processed with problems",
              "The text is readable, but some visualizations failed."
            );
            setState({
              type: "ready",
              paper,
              notice:
                response.error ||
                "Some visualizations failed to render. The paper text is available below.",
            });
          } else {
            notifier.fire(
              "Processing failed",
              response.error || "The paper could not be processed."
            );
            setState({
              type: "error",
              message: response.error || "Processing failed",
            });
          }
        } else {
          pollTickRef.current += 1;
          const shouldFetchPreview =
            response.progress >= 0.3 &&
            (previewRef.current === null ||
              (response.progress >= 0.75 && pollTickRef.current % 2 === 0));
          if (shouldFetchPreview) {
            const preview = await getPaper(arxivId).catch(() => null);
            if (preview) previewRef.current = preview;
          }
          setState({
            type: "processing",
            status,
            paperPreview: previewRef.current,
          });
        }
      } catch (err) {
        console.error("Error polling status:", err);
      } finally {
        if (!done) schedule();
      }
    };
    schedule();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [state.type, jobId, arxivId, notifier]);

  useEffect(() => {
    loadPaper();
  }, [loadPaper]);

  const missingVideoCount =
    state.type === "ready"
      ? state.paper.sections.filter((s) => !s.video_url).length
      : 0;
  useEffect(() => {
    if (missingVideoCount === 0 || !arxivId) return;
    let retries = 0;
    const maxRetries = 12;
    const refetchInterval = setInterval(async () => {
      retries++;
      if (retries > maxRetries) return clearInterval(refetchInterval);
      const paper = await getPaper(arxivId).catch(() => null);
      if (!paper) return;
      const stillMissing = paper.sections.filter((s) => !s.video_url).length;
      if (stillMissing < missingVideoCount) {
        setState((prev) => ({
          type: "ready",
          paper,
          notice: prev.type === "ready" ? prev.notice : undefined,
        }));
        clearInterval(refetchInterval);
      }
    }, 10000);
    return () => clearInterval(refetchInterval);
  }, [missingVideoCount, arxivId]);

  const onProgressChange = useCallback((progress: number) => {
    setScrollProgress(progress);
  }, []);

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      {/* Fixed top scroll progress hairline when reading */}
      {state.type === "ready" && (
        <div className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-hairline">
          <div
            className="h-full bg-primary transition-[width] duration-200 ease-out"
            style={{ width: `${Math.round(scrollProgress * 100)}%` }}
          />
        </div>
      )}

      <TopNav
        rightExtra={
          arxivId ? (
            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 font-mono text-[12px] text-ink-subtle">
              {arxivId}
            </span>
          ) : null
        }
      />

      <main className="min-h-[calc(100dvh-3.5rem)]">
        {state.type === "loading" && (
          <SpinnerLoadingState message="Loading paper..." size="lg" />
        )}

        {state.type === "not_found" && (
          <NotFoundState
            arxivId={state.arxivId}
            onProcess={startProcessing}
            starting={startingJob}
          />
        )}

        {state.type === "processing" && !state.paperPreview && (
          <ProcessingState status={state.status} notifier={notifier} />
        )}

        {state.type === "processing" && state.paperPreview && (
          <>
            <ReadyState
              paper={state.paperPreview}
              absUrl={absUrl}
              onProgressChange={onProgressChange}
            />
            <ProcessingPill status={state.status} notifier={notifier} />
          </>
        )}

        {state.type === "error" && (
          <ErrorState message={state.message} onRetry={loadPaper} />
        )}

        {state.type === "ready" && (
          <>
            {state.notice && <NoticeBanner notice={state.notice} />}
            <ReadyState
              paper={state.paper}
              absUrl={absUrl}
              onProgressChange={onProgressChange}
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

function ReadyState({
  paper,
  absUrl,
  onProgressChange,
}: {
  paper: Paper;
  absUrl: string;
  onProgressChange: (progress: number) => void;
}) {
  const scrollySections: ScrollySectionModel[] = useMemo(
    () =>
      [...paper.sections]
        .sort((a, b) => a.order_index - b.order_index)
        .map((s) => ({
          id: s.id,
          title: s.title,
          content: s.summary || s.content,
          level: clampLevel(s.level),
          equations: s.equations,
          videoUrl: s.video_url,
          vizId: s.viz_id,
          videos: (s.videos ?? []).map((v) => ({
            vizId: v.viz_id,
            videoUrl: v.video_url,
            concept: v.concept,
          })),
        })),
    [paper]
  );

  const heroContent = useMemo(
    () => (
      <div className="mb-12">
        <div className="space-y-5 pt-8 pb-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="type-eyebrow uppercase text-ink-subtle">
              Research Paper
            </span>
            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 font-mono text-[12px] text-ink-muted">
              {paper.paper_id}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-0.5 text-[12px] text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              {paper.sections.length} sections
            </span>
          </div>

          <h1 className="type-display-lg text-ink">{paper.title}</h1>

          <p className="max-w-3xl text-[15px] leading-[1.5] text-ink-subtle">
            {paper.authors.slice(0, 5).join(", ")}
            {paper.authors.length > 5 && ", et al."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={absUrl}
              target="_blank"
              rel="noreferrer"
              className="linear-btn-secondary"
            >
              View on arXiv &nearr;
            </a>
            <Link href="/explore" prefetch={false} className="linear-btn-tertiary">
              &larr; Back to Library
            </Link>
          </div>
        </div>

        {/* Abstract Panel */}
        <div className="linear-panel p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="rounded-[4px] border border-hairline bg-surface-2 px-2 py-0.5 font-mono text-[12px] text-ink-muted">
              ABSTRACT
            </span>
          </div>
          <MarkdownContent content={paper.abstract} />
        </div>

        {/* Scroll guidance */}
        <div className="mt-8 flex items-center justify-center gap-3 text-[12px] uppercase tracking-[0.4px] text-ink-tertiary">
          <div className="h-px flex-1 bg-hairline" />
          <span>Scroll through section cards below</span>
          <div className="h-px flex-1 bg-hairline" />
        </div>
      </div>
    ),
    [paper, absUrl]
  );

  return (
    <div className="px-6 py-8">
      <div className="mx-auto max-w-[1280px]">
        <CardStack
          sections={scrollySections}
          heroContent={heroContent}
          onProgressChange={onProgressChange}
        />

        <div className="mt-12 flex justify-center">
          <SiteFeedback />
        </div>

        <div className="mt-8 mb-12 flex items-center justify-center gap-6 text-[13px]">
          <a
            href={absUrl}
            target="_blank"
            rel="noreferrer"
            className="text-ink-subtle transition-colors hover:text-ink"
          >
            View on arXiv
          </a>
          <span className="text-hairline-strong">/</span>
          <Link
            href="/explore"
            prefetch={false}
            className="text-ink-subtle transition-colors hover:text-ink"
          >
            Explore another paper
          </Link>
        </div>
      </div>
    </div>
  );
}

function NotFoundState({
  arxivId,
  onProcess,
  starting,
}: {
  arxivId: string;
  onProcess: (turnstileToken?: string | null) => void;
  starting: boolean;
}) {
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  return (
    <div className="flex items-center justify-center px-6 py-24">
      <div className="linear-panel w-full max-w-lg p-8 text-center">
        <span className="inline-block rounded-full bg-surface-2 px-2.5 py-0.5 font-mono text-[12px] text-ink-muted">
          {arxivId}
        </span>

        <h2 className="type-headline mt-4 text-ink">
          Paper Not Yet Processed
        </h2>
        <p className="mt-3 text-[15px] leading-[1.5] text-ink-subtle">
          This paper hasn&apos;t been visualized yet. Start the pipeline to
          extract sections and generate narrated Manim animations.
        </p>

        <div className="mt-8 space-y-4">
          <TurnstileWidget
            onToken={setTurnstileToken}
            action={TURNSTILE_ACTION}
            cData={turnstileCData(arxivId)}
          />
          <button
            type="button"
            onClick={() => onProcess(turnstileToken)}
            disabled={starting || (isTurnstileConfigured() && !turnstileToken)}
            className="linear-btn-primary w-full sm:w-auto"
          >
            {starting
              ? "Starting…"
              : isTurnstileConfigured() && !turnstileToken
                ? "Verifying you're human…"
                : "Start Processing"}
          </button>

          <p className="text-[12px] text-ink-tertiary">
            Usually takes 3–5 minutes depending on paper length.
          </p>
        </div>
      </div>
    </div>
  );
}

function formatTimeLeft(seconds: number): string {
  if (seconds <= 0) return "almost done";
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  if (mins > 0) return `~${mins}m ${secs}s`;
  return `~${secs}s`;
}

const PIPELINE_PHASES = [
  {
    label: "Fetching & parsing the paper",
    start: 0.0,
    end: 0.3,
    code: "01",
    estSeconds: 40,
  },
  {
    label: "AI designs & writes the animations",
    start: 0.3,
    end: 0.75,
    code: "02",
    estSeconds: 110,
  },
  {
    label: "Rendering narrated videos",
    start: 0.75,
    end: 1.0,
    code: "03",
    estSeconds: 240,
  },
] as const;

function estimateSecondsLeft(status: ProcessingStatus): number {
  const p = status.progress;
  let remaining = 0;
  for (const phase of PIPELINE_PHASES) {
    if (p >= phase.end) continue;
    if (p <= phase.start) {
      remaining += phase.estSeconds;
    } else {
      remaining += phase.estSeconds * ((phase.end - p) / (phase.end - phase.start));
    }
  }
  if (p >= 0.75 && status.sections_total > 0) {
    const videosLeft = Math.max(0, status.sections_total - status.sections_completed);
    remaining = videosLeft * 55;
  }
  return Math.round(remaining);
}

function NotifyButton({
  notifier,
  compact = false,
}: {
  notifier: ReturnType<typeof useCompletionNotifier>;
  compact?: boolean;
}) {
  if (notifier.enabled) {
    return (
      <span
        className={`inline-flex items-center gap-2 text-ink-subtle ${
          compact ? "text-[12px]" : "text-[14px]"
        }`}
      >
        <span className="h-2 w-2 rounded-full bg-success" />
        We&apos;ll notify you when ready
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={notifier.enable}
      className={compact ? "linear-btn-secondary !min-h-[32px] !px-3 !py-1 !text-[12px]" : "linear-btn-secondary"}
    >
      Notify me when it&apos;s ready
    </button>
  );
}

function ProcessingState({
  status,
  notifier,
}: {
  status: ProcessingStatus;
  notifier: ReturnType<typeof useCompletionNotifier>;
}) {
  const progressPercent = Math.round(status.progress * 100);
  const isRendering = status.progress >= 0.75;
  const estimatedSecondsLeft =
    progressPercent >= 100 ? 0 : estimateSecondsLeft(status);

  return (
    <div className="flex items-center justify-center px-6 py-20">
      <div className="linear-panel w-full max-w-2xl p-8">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 shrink-0 animate-spin rounded-full border-2 border-hairline border-t-primary" />
          <div>
            <h2 className="type-headline text-ink">Processing Paper</h2>
            <p className="mt-1 text-[14px] text-ink-subtle">
              {status.current_step || "Preparing..."}
            </p>
          </div>
        </div>

        {/* Progress track */}
        <div className="mt-8">
          <div className="mb-2.5 flex items-center justify-between text-[13px]">
            <span className="text-ink-subtle">Overall Progress</span>
            <span className="flex items-center gap-3">
              {progressPercent < 100 && status.job_id !== "demo" && (
                <span className="text-ink-subtle">
                  {formatTimeLeft(estimatedSecondsLeft)} left
                </span>
              )}
              <span className="font-mono text-ink">{progressPercent}%</span>
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full border border-hairline bg-surface-2">
            <div
              className="h-full bg-primary transition-[width] duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {isRendering && status.sections_total > 0 && (
          <div className="mt-4 flex items-center gap-2.5 text-[13px]">
            <span className="text-ink-subtle">Videos rendered:</span>
            <span className="rounded-[4px] border border-hairline bg-surface-2 px-2 py-0.5 font-mono text-ink">
              {status.sections_completed} / {status.sections_total}
            </span>
          </div>
        )}

        {status.job_id !== "demo" && (
          <div className="mt-6">
            <NotifyButton notifier={notifier} />
          </div>
        )}

        {/* Pipeline phases */}
        <div className="mt-8 rounded-[12px] border border-hairline bg-surface-2 p-5">
          <div className="type-eyebrow mb-4 uppercase text-ink-tertiary">
            Pipeline Progress
          </div>
          <ol className="space-y-3.5">
            {PIPELINE_PHASES.map((phase, i) => {
              const isDone = status.progress >= phase.end;
              const isCurrent =
                status.progress >= phase.start && status.progress < phase.end;

              return (
                <li key={phase.code} className="flex items-center gap-3.5">
                  <span
                    className={`rounded-[4px] border px-1.5 py-0.5 font-mono text-[12px] ${
                      isDone || isCurrent
                        ? "border-hairline-strong bg-surface-3 text-ink-muted"
                        : "border-hairline bg-surface-1 text-ink-tertiary"
                    }`}
                  >
                    {phase.code}
                  </span>
                  <span
                    className={`flex-1 text-[14px] ${
                      isDone || isCurrent ? "text-ink" : "text-ink-tertiary"
                    }`}
                  >
                    {phase.label}
                    {isCurrent && i === 1 && (
                      <span className="mt-0.5 block text-[12px] text-ink-subtle">
                        Each concept gets its own storyboard, Manim code, and narration.
                      </span>
                    )}
                  </span>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-3 px-2 py-0.5 text-[12px] text-ink-muted">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                      In progress
                    </span>
                  )}
                  {isDone && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-3 px-2 py-0.5 text-[12px] text-success">
                      Done
                    </span>
                  )}
                </li>
              );
            })}
          </ol>

          {status.progress >= 0.3 && (
            <p className="mt-4 text-[12px] text-ink-subtle">
              Loading the paper text&hellip; it will appear as soon as it&apos;s parsed.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function ProcessingPill({
  status,
  notifier,
}: {
  status: ProcessingStatus;
  notifier: ReturnType<typeof useCompletionNotifier>;
}) {
  const progressPercent = Math.round(status.progress * 100);
  const isRendering = status.progress >= 0.75;

  return (
    <div className="processing-pill fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-hairline-strong bg-surface-2 px-4 py-2">
      <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
      <span className="whitespace-nowrap text-[13px] text-ink-muted">
        {isRendering && status.sections_total > 0
          ? `Rendering videos ${status.sections_completed}/${status.sections_total}`
          : `${status.current_step || "Processing"} · ${progressPercent}%`}
      </span>
      <span className="hidden sm:block">
        <NotifyButton notifier={notifier} compact />
      </span>
    </div>
  );
}

function NoticeBanner({ notice }: { notice: string }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <div className="mx-auto mt-4 flex max-w-[1280px] items-center justify-between gap-3 px-6">
      <div className="flex w-full items-center justify-between gap-3 rounded-[12px] border border-hairline-strong bg-surface-2 px-4 py-3 text-[13px] text-ink-muted">
        <span>{notice}</span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="text-ink-subtle transition-colors hover:text-ink"
          aria-label="Dismiss"
        >
          &times;
        </button>
      </div>
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex items-center justify-center px-6 py-24">
      <div className="linear-panel w-full max-w-lg p-8 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-[12px] border border-hairline-strong bg-surface-2 font-mono text-[18px] text-ink">
          !
        </div>
        <h2 className="type-headline mt-5 text-ink">Something Went Wrong</h2>
        <p className="mt-3 text-[15px] leading-[1.5] text-ink-subtle">
          {message}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={onRetry} className="linear-btn-primary">
            Try again
          </button>
          <Link href="/" prefetch={false} className="linear-btn-secondary">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
