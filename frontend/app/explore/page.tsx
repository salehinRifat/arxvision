"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { TopNav } from "@/components/TopNav";
import { Footer } from "@/components/Footer";
import { CardSkeleton } from "@/components/LoadingState";
import { listPapers } from "@/lib/api";
import { track } from "@/lib/analytics";
import type { PaperSummary } from "@/lib/types";

type ExploreState =
  | { type: "loading" }
  | { type: "empty" }
  | { type: "ready"; papers: PaperSummary[] }
  | { type: "error"; message: string };

type FilterTab = "all" | "ready" | "processing";

function formatAuthors(authors: string[]): string {
  if (!authors || authors.length === 0) return "Unknown authors";
  if (authors.length <= 3) return authors.join(", ");
  return `${authors.slice(0, 3).join(", ")}, et al.`;
}

function formatDate(iso: string): string | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ExplorePage() {
  const [state, setState] = useState<ExploreState>({ type: "loading" });
  const [query, setQuery] = useState("");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");

  const load = useCallback(() => {
    listPapers()
      .then((papers) => {
        if (papers.length === 0) {
          setState({ type: "empty" });
          return;
        }
        setState({ type: "ready", papers });
      })
      .catch((err: unknown) => {
        console.error("Error loading papers:", err);
        setState({
          type: "error",
          message: err instanceof Error ? err.message : "Failed to load papers",
        });
      });
  }, []);

  const retry = useCallback(() => {
    setState({ type: "loading" });
    load();
  }, [load]);

  useEffect(() => {
    load();
  }, [load]);

  const visiblePapers = useMemo(() => {
    if (state.type !== "ready") return [];
    const base = state.papers.filter(
      (p) => p.status !== "empty" && p.status !== "stale"
    );
    const byStatus =
      filterTab === "all"
        ? base
        : base.filter((p) => (p.status ?? "ready") === filterTab);

    const q = query.trim().toLowerCase();
    if (!q) return byStatus;
    return byStatus.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.paper_id.toLowerCase().includes(q) ||
        p.authors.some((a) => a.toLowerCase().includes(q))
    );
  }, [state, filterTab, query]);

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <TopNav />

      <main className="mx-auto w-full max-w-[1280px] px-6 pt-16 pb-24">
        {/* Header */}
        <header className="border-b border-hairline pb-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="type-eyebrow uppercase text-ink-subtle">
              The Library
            </span>
            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[12px] text-ink-muted">
              Visualized Archive
            </span>
          </div>

          <h1 className="type-display-lg mt-4 text-ink">
            Explore Visualized Papers
          </h1>

          <p className="mt-4 max-w-2xl text-[18px] leading-[1.5] tracking-[-0.1px] text-ink-subtle">
            Browse research papers already parsed into structured sections,
            equations, and narrated Manim animations.
          </p>

          {/* Search + Tab filter row */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <label htmlFor="library-search" className="sr-only">
                Search visualized papers
              </label>
              <input
                id="library-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by title, author, or ID..."
                className="linear-input w-full text-[14px]"
              />
            </div>

            <div className="flex items-center gap-1.5" role="tablist" aria-label="Filter papers by status">
              {(
                [
                  { id: "all", label: "All papers" },
                  { id: "ready", label: "Ready" },
                  { id: "processing", label: "Processing" },
                ] as const
              ).map((tab) => {
                const selected = filterTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFilterTab(tab.id)}
                    className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                      selected
                        ? "border border-hairline-strong bg-surface-2 text-ink"
                        : "border border-transparent bg-canvas text-ink-subtle hover:text-ink-muted"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Content states */}
        <div className="mt-10">
          {state.type === "loading" && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          )}

          {state.type === "error" && (
            <ExploreMessage
              title="Couldn't load the library"
              body={state.message}
              action={
                <button
                  type="button"
                  onClick={retry}
                  className="linear-btn-primary"
                >
                  Try again
                </button>
              }
            />
          )}

          {state.type === "empty" && (
            <ExploreMessage
              title="No papers yet"
              body="Nothing has been visualized so far. Paste an arXiv paper ID to generate your first scrollytelling breakdown."
              action={
                <Link href="/" prefetch={false} className="linear-btn-primary">
                  Visualize a paper
                </Link>
              }
            />
          )}

          {state.type === "ready" && visiblePapers.length === 0 && (
            <ExploreMessage
              title="No matching papers"
              body="No papers in the library match your current search or filter."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setFilterTab("all");
                  }}
                  className="linear-btn-secondary"
                >
                  Reset filters
                </button>
              }
            />
          )}

          {state.type === "ready" && visiblePapers.length > 0 && (
            <>
              <p className="mb-6 text-[13px] text-ink-subtle">
                Showing{" "}
                <span className="font-mono text-ink-muted">
                  {visiblePapers.length}
                </span>{" "}
                {visiblePapers.length === 1 ? "paper" : "papers"}
              </p>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visiblePapers.map((paper, i) => (
                  <PaperCard key={paper.paper_id} paper={paper} index={i} />
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

function PaperCard({ paper, index }: { paper: PaperSummary; index: number }) {
  const date = formatDate(paper.processed_at);
  const isProcessing = paper.status === "processing";

  return (
    <Link
      href={`/abs/${encodeURIComponent(paper.paper_id)}`}
      prefetch={false}
      onClick={() =>
        track("paper_open", { arxiv_id: paper.paper_id, position: index })
      }
      className="linear-panel-interactive group flex h-full flex-col p-6"
    >
      {/* Top row: status-badge + mono arxiv id */}
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-0.5 text-[12px] text-ink-muted">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isProcessing ? "animate-pulse bg-primary" : "bg-success"
            }`}
          />
          {isProcessing ? (
            "Processing…"
          ) : (
            <>
              {paper.visualization_count}{" "}
              {paper.visualization_count === 1 ? "visual" : "visuals"}
            </>
          )}
        </span>

        <span className="font-mono text-[12px] text-ink-tertiary">
          {paper.paper_id}
        </span>
      </div>

      {/* Title */}
      <h2 className="type-card-title mt-5 line-clamp-3 text-ink">
        {paper.title}
      </h2>

      {/* Authors */}
      <p className="mt-3 line-clamp-2 text-[14px] leading-[1.5] text-ink-subtle">
        {formatAuthors(paper.authors)}
      </p>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between border-t border-hairline pt-4 text-[12px]">
        <span className="text-ink-tertiary">{date ?? "Archive"}</span>
        <span className="inline-flex items-center gap-1 font-medium text-ink-muted transition-colors group-hover:text-primary">
          <span>Open reader</span>
          <span aria-hidden="true">&rarr;</span>
        </span>
      </div>
    </Link>
  );
}

function ExploreMessage({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <div className="linear-panel p-8">
        <h2 className="type-headline text-ink">{title}</h2>
        <p className="mt-3 text-[15px] leading-[1.5] text-ink-subtle">{body}</p>
        {action && <div className="mt-6 flex justify-center">{action}</div>}
      </div>
    </div>
  );
}
