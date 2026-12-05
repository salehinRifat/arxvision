import Link from "next/link";
import { BrandMark } from "@/components/TopNav";

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-canvas px-6 py-16 text-[12px] leading-[1.4] text-ink-subtle">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-2.5 text-[14px] font-semibold tracking-[-0.2px] text-ink"
          >
            <BrandMark className="h-5 w-5" />
            <span>arXivison</span>
          </Link>
          <p className="mt-3 max-w-xs text-[14px] leading-[1.5] text-ink-subtle">
            Transform arXiv research papers into narrated Manim animations and
            scrollytelling explanations.
          </p>
          <p className="mt-4 font-mono text-[12px] text-ink-tertiary">
            arxivison &middot; /abs/&lt;arxiv-id&gt;
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
          <div>
            <h3 className="text-[12px] font-medium text-ink-muted">Demo Papers</h3>
            <ul className="mt-3 space-y-2.5 text-[14px]">
              <li>
                <Link
                  href="/abs/1706.03762"
                  prefetch={false}
                  className="text-ink-subtle transition-colors hover:text-ink"
                >
                  Attention Is All You Need
                </Link>
              </li>
              <li>
                <Link
                  href="/abs/2005.14165"
                  prefetch={false}
                  className="text-ink-subtle transition-colors hover:text-ink"
                >
                  GPT-3 Few-Shot Learners
                </Link>
              </li>
              <li>
                <Link
                  href="/abs/2303.08774"
                  prefetch={false}
                  className="text-ink-subtle transition-colors hover:text-ink"
                >
                  GPT-4 Technical Report
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-medium text-ink-muted">Workspace</h3>
            <ul className="mt-3 space-y-2.5 text-[14px]">
              <li>
                <Link
                  href="/"
                  prefetch={false}
                  className="text-ink-subtle transition-colors hover:text-ink"
                >
                  Visualize a Paper
                </Link>
              </li>
              <li>
                <Link
                  href="/explore"
                  prefetch={false}
                  className="text-ink-subtle transition-colors hover:text-ink"
                >
                  Explore Library
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-medium text-ink-muted">Ecosystem</h3>
            <ul className="mt-3 space-y-2.5 text-[14px]">
              <li>
                <a
                  href="https://arxiv.org"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink-subtle transition-colors hover:text-ink"
                >
                  arXiv
                </a>
              </li>
              <li>
                <a
                  href="https://www.manim.community/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink-subtle transition-colors hover:text-ink"
                >
                  Manim Community
                </a>
              </li>
              <li>
                <a
                  href="https://www.3blue1brown.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink-subtle transition-colors hover:text-ink"
                >
                  3Blue1Brown
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-[1280px] flex-col items-start justify-between gap-4 border-t border-hairline pt-6 sm:flex-row sm:items-center">
        <span className="text-ink-tertiary">
          Visualizing mathematics, one paper at a time.
        </span>
        <span className="font-mono text-[12px] text-ink-tertiary">
          Next.js · KaTeX · Manim
        </span>
      </div>
    </footer>
  );
}
