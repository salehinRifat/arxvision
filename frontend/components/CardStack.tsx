"use client";

import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState, memo, startTransition } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";
import { StackCard } from "@/components/StackCard";
import type { ScrollySectionModel } from "@/lib/section-model";
import { cn } from "@/lib/utils";

const SCROLL_PER_SECTION = 2; // 200vh scroll per section
const EXIT_FRACTION = 0.25;
const CONTENT_FRACTION = 1 - EXIT_FRACTION;

const viewport = { current: { w: 1000, h: 696 } };
function useViewportRef() {
  useEffect(() => {
    const read = () => {
      viewport.current = { w: window.innerWidth, h: window.innerHeight };
    };
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
}

const SlideCard = memo(function SlideCard({
  section,
  index,
  totalSections,
  scrollYProgress,
  isActive,
  contentHeightsRef,
  onContentHeight,
}: {
  section: ScrollySectionModel;
  index: number;
  totalSections: number;
  scrollYProgress: MotionValue<number>;
  isActive: boolean;
  contentHeightsRef: React.RefObject<number[]>;
  onContentHeight: (index: number, height: number) => void;
}) {
  const N = totalSections;
  const segStart = index / N;
  const segEnd = (index + 1) / N;
  const segLen = segEnd - segStart;
  const contentEnd = segStart + segLen * CONTENT_FRACTION;

  const prevSegStart = (index - 1) / N;
  const prevSegLen = 1 / N;
  const prevExitStart = prevSegStart + prevSegLen * CONTENT_FRACTION;

  const slideX = useTransform(scrollYProgress, (v) => {
    const vw = viewport.current.w;
    if (index > 0 && v < prevExitStart) return vw;
    if (index === 0 && v < contentEnd) return 0;
    if (index > 0 && v >= prevExitStart && v < segStart) {
      const enterProgress = (v - prevExitStart) / (segStart - prevExitStart);
      return vw * (1 - enterProgress);
    }
    if (v >= segStart && v < contentEnd) return 0;
    if (v >= contentEnd && v < segEnd) {
      const exitProgress = (v - contentEnd) / (segEnd - contentEnd);
      return -vw * exitProgress;
    }
    if (v >= segEnd) return -vw;
    return 0;
  });

  const slideOpacity = useTransform(scrollYProgress, (v) => {
    if (index > 0 && v < prevExitStart) return 0;
    if (index === 0 && v < contentEnd) return 1;
    if (index > 0 && v >= prevExitStart && v < segStart) {
      const enterProgress = (v - prevExitStart) / (segStart - prevExitStart);
      return enterProgress;
    }
    if (v >= segStart && v < contentEnd) return 1;
    if (v >= contentEnd && v < segEnd) {
      const exitProgress = (v - contentEnd) / (segEnd - contentEnd);
      return 1 - exitProgress;
    }
    if (v >= segEnd) return 0;
    return 1;
  });

  const contentY = useTransform(scrollYProgress, (v) => {
    const contentHeight = contentHeightsRef.current?.[index] || 0;
    const cardViewportHeight = viewport.current.h - 128;
    const maxScroll = Math.max(0, contentHeight - cardViewportHeight);

    if (v < segStart) return 0;
    if (v >= segStart && v < contentEnd) {
      const contentPhaseProgress = (v - segStart) / (contentEnd - segStart);
      return -contentPhaseProgress * maxScroll;
    }
    return -maxScroll;
  });

  const zIndex = useMemo(() => {
    if (isActive) return N + 1;
    return N - Math.abs(index);
  }, [isActive, N, index]);

  return (
    <StackCard
      section={section}
      index={index}
      totalSections={N}
      isActive={isActive}
      cardX={slideX}
      cardOpacity={slideOpacity}
      contentY={contentY}
      zIndex={zIndex}
      onContentHeight={onContentHeight}
    />
  );
});

export function CardStack({
  sections,
  heroContent,
  onProgressChange,
}: {
  sections: ScrollySectionModel[];
  heroContent?: ReactNode;
  onProgressChange?: (progress: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const N = sections.length;
  const totalScrollVh = N * SCROLL_PER_SECTION * 100;

  const contentHeightsRef = useRef<number[]>(new Array(N).fill(0));

  const handleContentHeight = useCallback(
    (index: number, height: number) => {
      contentHeightsRef.current[index] = height;
    },
    []
  );

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  useViewportRef();

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const newActive = Math.min(Math.floor(latest * N), N - 1);
    if (newActive >= 0 && newActive !== activeIndexRef.current) {
      activeIndexRef.current = newActive;
      startTransition(() => setActiveIndex(newActive));
    }
  });

  useEffect(() => {
    if (onProgressChange && N > 1) {
      onProgressChange(activeIndex / (N - 1));
    }
  }, [activeIndex, N, onProgressChange]);

  const visibleIndices = useMemo(() => {
    const indices: number[] = [];
    for (let i = activeIndex - 1; i <= activeIndex + 1; i++) {
      if (i >= 0 && i < N) indices.push(i);
    }
    return indices;
  }, [activeIndex, N]);

  const indicatorOpacity = useTransform(
    scrollYProgress,
    [0, 0.95, 1],
    [1, 1, 0]
  );

  return (
    <div>
      {heroContent}

      {/* Scroll track */}
      <div
        ref={trackRef}
        style={{ height: `${totalScrollVh}vh` }}
        className="relative"
      >
        {/* Sticky viewport below top-nav (56px) */}
        <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-hidden">
          {visibleIndices.map((i) => (
            <SlideCard
              key={sections[i].id}
              section={sections[i]}
              index={i}
              totalSections={N}
              scrollYProgress={scrollYProgress}
              isActive={i === activeIndex}
              contentHeightsRef={contentHeightsRef}
              onContentHeight={handleContentHeight}
            />
          ))}

          {/* Section counter indicator */}
          <motion.div
            className="absolute bottom-3 left-1/2 z-[100] -translate-x-1/2"
            style={{ opacity: indicatorOpacity }}
          >
            <div className="flex items-center gap-3 rounded-full border border-hairline bg-surface-2 px-4 py-1.5">
              <span className="font-mono text-[12px] text-ink-muted">
                {activeIndex + 1} / {N}
              </span>
              <div className="flex items-center gap-1">
                {sections.map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-1 rounded-full transition-all duration-200",
                      i === activeIndex
                        ? "w-4 bg-primary"
                        : i < activeIndex
                          ? "w-1.5 bg-ink-subtle"
                          : "w-1.5 bg-hairline"
                    )}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* End of paper */}
      <div className="mt-16 flex flex-col items-center gap-4 py-8">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-4 px-6 text-[13px] text-ink-tertiary">
          <div className="h-px flex-1 bg-hairline" />
          <span>End of paper</span>
          <div className="h-px flex-1 bg-hairline" />
        </div>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="linear-btn-secondary"
        >
          Back to top
        </button>
      </div>
    </div>
  );
}
