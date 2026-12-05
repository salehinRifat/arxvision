"use client";

import { memo, useMemo, useRef, useEffect, useCallback } from "react";
import { motion, type MotionValue } from "framer-motion";
import { VideoFeedback } from "@/components/VideoFeedback";
import { VideoPlayer } from "@/components/VideoPlayer";
import { MarkdownContent } from "@/components/MarkdownContent";
import { cn } from "@/lib/utils";

function mergeContentWithEquations(content: string, equations?: string[]): string {
  if (!equations || equations.length === 0) return content;

  let result = content;
  const equationsToAppend: string[] = [];

  for (const eq of equations) {
    const normalizedEq = eq.replace(/\s+/g, "");
    const normalizedContent = result.replace(/\s+/g, "");

    const alreadyPresent =
      normalizedContent.includes(normalizedEq) ||
      normalizedContent.includes(`$${normalizedEq}$`) ||
      normalizedContent.includes(`$$${normalizedEq}$$`);

    if (!alreadyPresent) {
      equationsToAppend.push(eq);
    }
  }

  if (equationsToAppend.length > 0) {
    const equationBlocks = equationsToAppend
      .map((eq) => {
        const trimmed = eq.trim();
        if (trimmed.startsWith("$$") && trimmed.endsWith("$$")) return trimmed;
        if (trimmed.startsWith("$") && trimmed.endsWith("$") && !trimmed.startsWith("$$")) {
          return `$${trimmed}$`;
        }
        return `$$${trimmed}$$`;
      })
      .join("\n\n");

    result = `${result}\n\n${equationBlocks}`;
  }

  return result;
}

interface StackCardProps {
  section: {
    id: string;
    title: string;
    content: string;
    level?: 1 | 2 | 3;
    equations?: string[];
    videoUrl?: string;
    vizId?: string;
    videos?: { vizId: string; videoUrl: string; concept: string }[];
  };
  index: number;
  totalSections: number;
  isActive: boolean;
  cardX: MotionValue<number>;
  cardOpacity: MotionValue<number>;
  contentY: MotionValue<number>;
  zIndex: number;
  onContentHeight?: (index: number, height: number) => void;
}

export const StackCard = memo(function StackCard({
  section,
  index,
  totalSections,
  isActive,
  cardX,
  cardOpacity,
  contentY,
  zIndex,
  onContentHeight,
}: StackCardProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  const headingClass = useMemo(() => {
    const level = section.level ?? 1;
    if (level === 1) return "text-[24px] sm:text-[28px] leading-[1.2] tracking-[-0.6px]";
    if (level === 2) return "text-[20px] sm:text-[22px] leading-[1.25] tracking-[-0.4px]";
    return "text-[18px] sm:text-[20px] leading-[1.3] tracking-[-0.2px]";
  }, [section.level]);

  const unifiedContent = useMemo(
    () => mergeContentWithEquations(section.content, section.equations),
    [section.content, section.equations]
  );

  const reportHeight = useCallback(() => {
    if (contentRef.current && onContentHeight) {
      onContentHeight(index, contentRef.current.scrollHeight);
    }
  }, [index, onContentHeight]);

  useEffect(() => {
    reportHeight();

    const el = contentRef.current;
    if (!el) return;

    const observer = new ResizeObserver(() => reportHeight());
    observer.observe(el);
    return () => observer.disconnect();
  }, [reportHeight]);

  const sectionNumber = String(index + 1).padStart(2, "0");

  return (
    <motion.section
      data-card-index={index}
      aria-hidden={!isActive}
      className={cn(
        "absolute inset-x-3 top-3 bottom-14 sm:inset-x-6 sm:top-5 sm:bottom-16",
        "overflow-hidden rounded-[16px] border bg-surface-1 will-change-transform [contain:paint]",
        isActive
          ? "border-hairline-strong shadow-[inset_0_1px_0_var(--panel-highlight-strong)]"
          : "border-hairline"
      )}
      style={{
        x: cardX,
        opacity: cardOpacity,
        zIndex,
        pointerEvents: isActive ? "auto" : "none",
      }}
    >
      <div className="relative h-full overflow-hidden">
        <motion.div
          ref={contentRef}
          style={{ y: contentY }}
          className="mx-auto max-w-4xl px-6 pt-6 pb-12 sm:px-10 sm:pt-8 sm:pb-14 will-change-transform [contain:layout_paint]"
        >
          {/* Section metadata row */}
          <div className="mb-4 flex items-center gap-2.5">
            <span className="rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[12px] text-ink-muted">
              {sectionNumber}
            </span>
            <span className="type-eyebrow uppercase text-ink-tertiary">
              Section {index + 1} of {totalSections}
            </span>
          </div>

          {/* Section title */}
          <h2 className={cn("font-semibold text-ink", headingClass)}>
            {section.title}
          </h2>

          {/* Section content */}
          <div className="mt-5">
            <MarkdownContent content={unifiedContent} />
          </div>

          {/* Visualizations */}
          {(section.videos && section.videos.length > 0
            ? section.videos
            : section.videoUrl
              ? [{ vizId: section.vizId ?? "", videoUrl: section.videoUrl, concept: "Visualization" }]
              : []
          ).map((video, i) => (
            <div className={i === 0 ? "mt-7" : "mt-5"} key={video.vizId || video.videoUrl}>
              <VideoPlayer
                src={video.videoUrl}
                title={video.concept || "Visualization"}
                preload={isActive ? "metadata" : "none"}
                pauseWhenInactive={!isActive}
              />
              {video.vizId && <VideoFeedback vizId={video.vizId} />}
            </div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
});
