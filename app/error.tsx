"use client";

import { useEffect } from "react";
import Link from "next/link";
import { reportError } from "@/lib/analytics";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page crashed:", error);
    reportError(error, { boundary: "route", digest: error.digest });
  }, [error]);

  return (
    <main className="min-h-dvh bg-canvas text-ink">
      <div className="mx-auto max-w-xl px-6 py-24">
        <p className="type-eyebrow uppercase text-ink-subtle">Render error</p>
        <h1 className="type-headline mt-3 text-ink">
          This page hit an error while rendering.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-subtle">
          Your papers and videos are safe — this is a display problem. Trying again usually fixes it.
        </p>
        <pre className="mt-6 max-h-40 overflow-auto rounded-[8px] border border-hairline bg-surface-1 p-3 font-mono text-[13px] text-ink-subtle">
          {error.message}
          {error.digest ? `\n(digest ${error.digest})` : ""}
        </pre>
        <div className="mt-8 flex gap-3">
          <button type="button" onClick={reset} className="linear-btn-primary">
            Try again
          </button>
          <Link href="/" className="linear-btn-secondary">
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
