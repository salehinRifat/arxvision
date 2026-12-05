"use client";

import { useState } from "react";
import { sendSiteFeedback } from "@/lib/api";

export function SiteFeedback() {
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit() {
    const trimmed = comment.trim();
    if (!trimmed || state === "sending") return;
    setState("sending");
    try {
      await sendSiteFeedback(trimmed.slice(0, 2000));
      setState("sent");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <p className="text-[14px] text-success">
        Thanks — your suggestion was logged.
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-[14px] text-ink-subtle underline decoration-hairline-strong underline-offset-4 transition-colors hover:text-ink"
      >
        Suggest a feature or report a display issue
      </button>
    );
  }

  return (
    <div className="linear-panel w-full max-w-md space-y-3 p-4">
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        maxLength={2000}
        placeholder="What should arXivison do better? A feature, a paper type it struggles with, anything."
        className="linear-input w-full resize-none text-[14px]"
      />
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={submit}
            disabled={!comment.trim() || state === "sending"}
            className="linear-btn-primary"
          >
            {state === "sending" ? "Sending…" : "Send feedback"}
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="linear-btn-tertiary"
          >
            Cancel
          </button>
        </div>
        {state === "error" && (
          <span className="text-[12px] text-ink-subtle">
            Couldn&apos;t send — try again.
          </span>
        )}
      </div>
    </div>
  );
}
