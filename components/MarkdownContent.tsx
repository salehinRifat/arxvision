"use client";

import { memo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

type MarkdownContentProps = {
  content: string;
  className?: string;
};

const MARKDOWN_COMPONENTS: Components = {
  p: ({ children }) => (
    <p className="mb-5 last:mb-0 text-[16px] leading-[1.6] tracking-[-0.05px] text-ink-muted">
      {children}
    </p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-ink">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-ink">{children}</em>
  ),
  code: ({ children, className }) => {
    const isBlock = className?.includes("language-");
    if (isBlock) {
      return (
        <code className="block overflow-x-auto rounded-[8px] border border-hairline bg-surface-2 px-4 py-3 font-mono text-[13px] leading-[1.5] text-ink-muted">
          {children}
        </code>
      );
    }
    return (
      <code className="rounded-[4px] border border-hairline bg-surface-2 px-1.5 py-0.5 font-mono text-[13px] text-ink">
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="mb-5 overflow-x-auto rounded-[12px] border border-hairline bg-surface-2">
      {children}
    </pre>
  ),
  ul: ({ children }) => (
    <ul className="mb-5 ml-5 list-disc space-y-2 last:mb-0">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-5 ml-5 list-decimal space-y-2 last:mb-0">{children}</ol>
  ),
  li: ({ children }) => (
    <li className="pl-1 text-[16px] leading-[1.6] text-ink-muted">{children}</li>
  ),
  h1: ({ children }) => (
    <h1 className="mt-7 mb-3 text-[22px] font-medium tracking-[-0.4px] text-ink">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-6 mb-3 text-[20px] font-medium tracking-[-0.2px] text-ink">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-5 mb-2.5 text-[16px] font-semibold text-ink">
      {children}
    </h3>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mb-5 border-l-2 border-hairline-strong pl-4 text-ink-subtle last:mb-0">
      {children}
    </blockquote>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      className="text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:text-primary-hover hover:decoration-primary-hover"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ),
};

export const MarkdownContent = memo(function MarkdownContent({
  content,
  className = "",
}: MarkdownContentProps) {
  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={MARKDOWN_COMPONENTS}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});
