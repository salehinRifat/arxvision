"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getStoredConsent, setClarityConsent, type ConsentChoice } from "@/lib/clarity-consent";

const listeners = new Set<() => void>();
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function readOpen(): boolean {
  return getStoredConsent() === null;
}
function readServerOpen(): boolean {
  return false;
}

export function ConsentBar() {
  const open = useSyncExternalStore(subscribe, readOpen, readServerOpen);

  useEffect(() => {
    if (!open) return;
    document.documentElement.setAttribute("data-consent-open", "");
    return () => document.documentElement.removeAttribute("data-consent-open");
  }, [open]);

  if (!open) return null;

  function choose(choice: ConsentChoice) {
    setClarityConsent(choice);
    listeners.forEach((listener) => listener());
  }

  return (
    <div
      role="region"
      aria-label="Cookie notice"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-4 sm:justify-end sm:pb-6 sm:pr-6"
    >
      <div className="linear-panel pointer-events-auto flex w-full max-w-2xl flex-col gap-3 bg-surface-2 p-4 sm:max-w-md sm:flex-row sm:items-center sm:gap-5 sm:px-5">
        <p className="text-[13px] leading-relaxed text-ink-subtle">
          We use Microsoft Clarity to understand usage. It loads only if you accept.{" "}
          <a
            href="https://learn.microsoft.com/clarity/setup-and-installation/clarity-cookies"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            Details
          </a>
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose("denied")}
            className="linear-btn-secondary"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => choose("granted")}
            className="linear-btn-primary"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
