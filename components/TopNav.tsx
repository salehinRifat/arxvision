"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/explore", label: "Explore" },
];

export function BrandMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5"
        fill="#5e6ad2"
      />
      <path
        d="M12 6.5L17.5 16.5H6.5L12 6.5Z"
        stroke="#ffffff"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M12 6.5V16.5"
        stroke="#ffffff"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TopNav({
  rightExtra,
}: {
  rightExtra?: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between px-6">
        {/* Left: Brand mark + wordmark */}
        <Link
          href="/"
          prefetch={false}
          className="inline-flex items-center gap-2.5 text-[14px] font-semibold tracking-[-0.2px] text-ink transition-opacity hover:opacity-90"
        >
          <BrandMark className="h-5 w-5 shrink-0" />
          <span>arXivison</span>
        </Link>

        {/* Center: Primary navigation links (desktop) */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                className={`rounded-[8px] px-3 py-1.5 text-[14px] font-normal transition-colors ${
                  active
                    ? "bg-surface-2 text-ink"
                    : "text-ink-subtle hover:text-ink-muted"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Actions + theme toggle (desktop) */}
        <div className="hidden items-center gap-2 md:flex">
          {rightExtra}
          <ThemeToggle />
          <Link href="/abs/1706.03762" prefetch={false} className="linear-btn-primary">
            Launch demo
          </Link>
        </div>

        {/* Mobile controls (< 768px) */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[8px] border border-hairline bg-surface-1 text-ink transition-colors hover:border-hairline-strong hover:bg-surface-2"
          >
            {mobileOpen ? (
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M3 6h14M3 10h14M3 14h14" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-hairline bg-surface-1 px-6 py-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-[8px] px-3 text-[14px] transition-colors ${
                    active
                      ? "bg-surface-2 text-ink"
                      : "text-ink-subtle hover:bg-surface-2 hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-hairline pt-4">
            <Link
              href="/abs/1706.03762"
              prefetch={false}
              onClick={() => setMobileOpen(false)}
              className="linear-btn-primary w-full"
            >
              Launch demo
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
