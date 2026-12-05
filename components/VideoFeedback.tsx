"use client";

import { useState, useSyncExternalStore } from "react";
import { sendVideoFeedback } from "@/lib/api";

const DOWN_REASONS = [
  "Overlapping text",
  "Elements cut off",
  "Audio issue",
  "Wrong concept",
];

type Stage = "vote" | "reason" | "done";

export function VideoFeedback({ vizId }: { vizId: string }) {
  const storageKey = `arxivison-fb-${vizId}`;
  const [stage, setStage] = useState<Stage>("vote");
  const [thanked, setThanked] = useState(false);

  const alreadyVoted = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return localStorage.getItem(storageKey) !== null;
      } catch {
        return false;
      }
    },
    () => false
  );

  function submitVote(v: "up" | "down", reason?: string) {
    sendVideoFeedback(vizId, v, reason).catch(() => {});
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // Storage unavailable
    }
    setThanked(true);
    setStage("done");
  }

  if (alreadyVoted && stage === "vote") return null;

  if (stage === "done") {
    return thanked ? (
      <p className="mt-2.5 text-[12px] text-ink-subtle">
        Feedback recorded — helps refine future renders.
      </p>
    ) : null;
  }

  if (stage === "reason") {
    return (
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-ink-subtle">What went wrong?</span>
        {DOWN_REASONS.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => submitVote("down", r)}
            className="rounded-[6px] border border-hairline bg-surface-1 px-2.5 py-1 text-[12px] text-ink-muted transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-ink"
          >
            {r}
          </button>
        ))}
        <button
          type="button"
          onClick={() => submitVote("down")}
          className="px-2 py-1 text-[12px] text-ink-tertiary transition-colors hover:text-ink-muted"
        >
          Skip
        </button>
      </div>
    );
  }

  return (
    <div className="mt-2.5 flex items-center gap-2">
      <span className="text-[12px] text-ink-subtle">Was this visualization helpful?</span>
      <button
        type="button"
        aria-label="Yes, helpful"
        onClick={() => submitVote("up")}
        className="rounded-[6px] border border-hairline bg-surface-1 px-2.5 py-1 text-[12px] text-ink-muted transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-ink"
      >
        Helpful
      </button>
      <button
        type="button"
        aria-label="No, something is off"
        onClick={() => setStage("reason")}
        className="rounded-[6px] border border-hairline bg-surface-1 px-2.5 py-1 text-[12px] text-ink-subtle transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-ink-muted"
      >
        Needs work
      </button>
    </div>
  );
}
