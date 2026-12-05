"use client";

import { useEffect } from "react";
import Link from "next/link";
import { reportError } from "@/lib/analytics";

export default function PaperPageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Paper page crashed:", error);
    reportError(error, { boundary: "paper", digest: error.digest });
  }, [error]);

  return (
    <main className="min-h-dvh bg-canvas text-ink">
      <div className="mx-auto max-w-xl px-6 py-24">
        <p className="type-eyebrow uppercase text-ink-subtle">Reader error</p>
        <h1 className="type-headline mt-3 text-ink">
          This paper view hit an error while rendering.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-subtle">
          The paper data is safe — this is a display problem. Reloading usually fixes it.
        </p>
        <pre className="mt-6 max-h-40 overflow-auto rounded-[8px] border border-hairline bg-surface-1 p-3 font-mono text-[13px] text-ink-subtle">
          {error.message}
          {error.digest ? `\n(digest ${error.digest})` : ""}
        </pre>
        <div className="mt-8 flex gap-3">
          <button type="button" onClick={reset} className="linear-btn-primary">
            Try again
          </button>
          <Link href="/explore" className="linear-btn-secondary">
            Back to Explore
          </Link>
        </div>
      </div>
    </main>
  );
}
