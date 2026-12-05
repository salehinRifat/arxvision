"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TopNav } from "@/components/TopNav";
import { Footer } from "@/components/Footer";
import { VideoPlayer } from "@/components/VideoPlayer";
import { MarkdownContent } from "@/components/MarkdownContent";

function extractArxivId(inputRaw: string): string | null {
  const input = inputRaw.trim();
  if (!input) return null;

  const directNew = input.match(/^\d{4}\.\d{4,5}(v\d+)?$/i);
  if (directNew) return directNew[0];

  const directOld = input.match(/^[a-z-]+(\.[a-z]{2})?\/\d{7}(v\d+)?$/i);
  if (directOld) return directOld[0];

  const urlAbs = input.match(/arxiv\.org\/abs\/([^?\s#]+)/i);
  if (urlAbs?.[1]) return decodeURIComponent(urlAbs[1]).replace(/\/$/, "");

  const urlPdf = input.match(/arxiv\.org\/pdf\/([^?\s#]+?)(?:\.pdf)?$/i);
  if (urlPdf?.[1]) return decodeURIComponent(urlPdf[1]).replace(/\/$/, "");

  return null;
}

const QUICK_EXAMPLES = [
  { id: "1706.03762", label: "Attention Is All You Need" },
  { id: "2005.14165", label: "Language Models are Few-Shot Learners" },
  { id: "2303.08774", label: "GPT-4 Technical Report" },
];

const SHOWCASE_SCENES = [
  {
    id: "scaled-attention",
    tabLabel: "Scaled Attention",
    paperId: "1706.03762",
    paperTitle: "Attention Is All You Need",
    sectionNumber: "02",
    title: "Scaled Dot-Product Attention",
    videoUrl: "/videos/demo/ScaledDotproductAttention.mp4",
    summary:
      "Computes how well each **Query** matches every **Key**, scales scores by $\\sqrt{d_k}$ to preserve gradient stability, and blends **Values** via softmax.\n\n$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$",
  },
  {
    id: "multi-head",
    tabLabel: "Multi-Head",
    paperId: "1706.03762",
    paperTitle: "Attention Is All You Need",
    sectionNumber: "03",
    title: "Multi-Head Attention",
    videoUrl: "/videos/demo/MultiheadAttention.mp4",
    summary:
      "Runs 8 parallel attention projections so distinct subspaces can track syntactic structure, semantic roles, and positional relationships simultaneously.\n\n$$\\text{MultiHead}(Q, K, V) = \\text{Concat}(\\text{head}_1, \\ldots, \\text{head}_h)W^O$$",
  },
  {
    id: "positional-encoding",
    tabLabel: "Positional Encoding",
    paperId: "1706.03762",
    paperTitle: "Attention Is All You Need",
    sectionNumber: "04",
    title: "Sinusoidal Positional Encoding",
    videoUrl: "/videos/demo/SinusoidalPositionalEncoding.mp4",
    summary:
      "Injects deterministic sine and cosine wave coordinates across embedding dimensions so non-recurrent layers preserve token order and relative offsets.\n\n$$PE_{(pos, 2i)} = \\sin\\left(\\frac{pos}{10000^{2i/d_{\\text{model}}}}\\right)$$",
  },
  {
    id: "scaling-laws",
    tabLabel: "GPT-4 Scaling Laws",
    paperId: "2303.08774",
    paperTitle: "GPT-4 Technical Report",
    sectionNumber: "04",
    title: "Predictable Scaling Laws",
    videoUrl: "/videos/demo/scaling_laws_for_few_shot_learning.mp4",
    summary:
      "Fits power-law curves across smaller training runs to forecast final loss on frontier compute budgets before full-scale training begins.\n\n$$L(C) = aC^{-\\alpha} + b$$",
  },
];

const PIPELINE_STEPS = [
  {
    index: "01",
    title: "Section & LaTeX Ingestion",
    description:
      "Parses arXiv papers into structured sections, abstracts, and clean KaTeX display equations without stripping mathematical rigor.",
  },
  {
    index: "02",
    title: "Manim Scene Synthesis",
    description:
      "Generates 3Blue1Brown-style animated geometry and matrix visualizations paired with paced voiceover narration.",
  },
  {
    index: "03",
    title: "Scrollytelling Reader",
    description:
      "Locks prose, equations, and rendered animations into sequential section cards built for deep technical reading.",
  },
];

export default function Home() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const [activeSceneId, setActiveSceneId] = useState(SHOWCASE_SCENES[0].id);

  const parsedId = useMemo(() => extractArxivId(value), [value]);
  const canSubmit = Boolean(parsedId);

  const activeScene = useMemo(
    () => SHOWCASE_SCENES.find((s) => s.id === activeSceneId) ?? SHOWCASE_SCENES[0],
    [activeSceneId]
  );

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!parsedId) return;
    router.push(`/abs/${encodeURIComponent(parsedId)}`);
  }

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <TopNav />

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-[1280px] px-6 pt-16 pb-16 sm:pt-24 sm:pb-24">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="type-eyebrow uppercase text-ink-subtle">
                Visual Research Engine
              </span>
              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[12px] text-ink-muted">
                Manim + KaTeX Scrollytelling
              </span>
            </div>

            <h1 className="type-display-xl mt-5 text-ink">
              Turn arXiv papers into visual stories.
            </h1>

            <p className="mt-6 max-w-2xl text-[18px] leading-[1.5] tracking-[-0.1px] text-ink-subtle">
              Paste any arXiv URL or identifier. arXivison breaks dense papers
              into structured sections, renders display math, and embeds
              narrated 3Blue1Brown-style animations inside a focused reader.
            </p>

            {/* Primary Paper Input Form */}
            <form
              onSubmit={onSubmit}
              className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <label htmlFor="arxiv-input" className="sr-only">
                arXiv URL or paper ID
              </label>
              <input
                id="arxiv-input"
                type="text"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setTouched(true);
                }}
                placeholder="Paste arXiv URL or ID (e.g. 1706.03762 or https://arxiv.org/abs/2005.14165)"
                className="linear-input w-full flex-1 font-mono text-[14px]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={!canSubmit && touched && value.length > 0}
                  className="linear-btn-primary w-full sm:w-auto"
                >
                  <span>Visualize paper</span>
                  <span aria-hidden="true">&rarr;</span>
                </button>
                <Link
                  href="/explore"
                  prefetch={false}
                  className="linear-btn-secondary shrink-0"
                >
                  Browse library
                </Link>
              </div>
            </form>

            {/* Validation / Detection Status */}
            <div className="mt-3 min-h-[24px] text-[13px]">
              {parsedId ? (
                <div className="inline-flex items-center gap-2 text-ink-muted">
                  <span
                    className="inline-block h-2 w-2 rounded-full bg-success"
                    aria-hidden="true"
                  />
                  <span>Detected arXiv ID</span>
                  <code className="rounded-[4px] border border-hairline bg-surface-2 px-2 py-0.5 font-mono text-[12px] text-ink">
                    {parsedId}
                  </code>
                </div>
              ) : touched && value.trim().length > 0 ? (
                <p className="text-ink-subtle">
                  Enter a valid arXiv URL (arxiv.org/abs/...) or ID such as{" "}
                  <code className="font-mono text-ink-muted">1706.03762</code>.
                </p>
              ) : (
                <p className="text-ink-tertiary">
                  Supports <span className="font-mono">YYMM.NNNNN</span> IDs,{" "}
                  <span className="font-mono">/abs/</span> links, and{" "}
                  <span className="font-mono">/pdf/</span> links.
                </p>
              )}
            </div>

            {/* Quick Demo Paper Presets */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[12px] text-ink-tertiary">
                Instant demos:
              </span>
              {QUICK_EXAMPLES.map((example) => (
                <button
                  key={example.id}
                  type="button"
                  onClick={() => {
                    setValue(example.id);
                    setTouched(true);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-2 rounded-[8px] border border-hairline bg-surface-1 px-3 py-1.5 text-[13px] text-ink-muted transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-ink"
                >
                  <span className="font-mono text-[12px] text-ink-subtle">
                    {example.id}
                  </span>
                  <span className="text-ink-tertiary">/</span>
                  <span>{example.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Product UI Showcase Panel (Protagonist) */}
          <div className="linear-showcase mt-14 p-4 sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-4 lg:flex-row lg:items-center">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-surface-2 px-2.5 py-0.5 font-mono text-[12px] text-ink-muted">
                  {activeScene.paperId}
                </span>
                <span className="text-[14px] font-medium text-ink">
                  {activeScene.paperTitle}
                </span>
              </div>

              {/* Tab toggles */}
              <div
                role="tablist"
                aria-label="Demo visualization scenes"
                className="flex flex-wrap items-center gap-1.5"
              >
                {SHOWCASE_SCENES.map((scene) => {
                  const selected = scene.id === activeScene.id;
                  return (
                    <button
                      key={scene.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => setActiveSceneId(scene.id)}
                      className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                        selected
                          ? "border border-hairline-strong bg-surface-2 text-ink"
                          : "border border-transparent bg-canvas text-ink-subtle hover:text-ink-muted"
                      }`}
                    >
                      {scene.tabLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <VideoPlayer
                  src={activeScene.videoUrl}
                  title={activeScene.title}
                  preload="metadata"
                />
              </div>

              <div className="flex flex-col justify-between rounded-[12px] border border-hairline bg-surface-2 p-6 lg:col-span-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-[4px] border border-hairline-strong bg-surface-3 px-2 py-0.5 font-mono text-[12px] text-ink-muted">
                      SECTION {activeScene.sectionNumber}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-subtle">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      Rendered
                    </span>
                  </div>

                  <h2 className="type-card-title mt-4 text-ink">
                    {activeScene.title}
                  </h2>

                  <div className="mt-4">
                    <MarkdownContent content={activeScene.summary} />
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4">
                  <span className="text-[12px] text-ink-subtle">
                    Full scrollytelling reader
                  </span>
                  <Link
                    href={`/abs/${encodeURIComponent(activeScene.paperId)}`}
                    prefetch={false}
                    className="linear-btn-primary"
                  >
                    <span>Open paper</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture / Feature Grid */}
        <section className="border-t border-hairline py-24">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="max-w-2xl">
              <p className="type-eyebrow uppercase text-ink-subtle">
                Pipeline Architecture
              </p>
              <h2 className="type-display-md mt-3 text-ink">
                Built for mathematical clarity.
              </h2>
              <p className="mt-4 text-[16px] leading-[1.5] text-ink-subtle">
                Every paper moves through deterministic section parsing,
                equation extraction, and narrated Manim scene generation.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {PIPELINE_STEPS.map((step) => (
                <div key={step.index} className="linear-panel p-6">
                  <span className="inline-block rounded-[4px] border border-hairline bg-surface-2 px-2 py-0.5 font-mono text-[12px] text-ink-subtle">
                    {step.index}
                  </span>
                  <h3 className="type-card-title mt-4 text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-[1.5] text-ink-subtle">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Direct Paper Access / Closing CTA Banner */}
        <section className="border-t border-hairline py-24">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="linear-panel flex flex-col justify-between gap-8 p-8 sm:p-12 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <p className="type-eyebrow uppercase text-ink-subtle">
                  Direct Reader Route
                </p>
                <h2 className="type-headline mt-3 text-ink">
                  Jump directly to any arXiv paper inside arXivison.
                </h2>
                <p className="mt-3 text-[15px] leading-[1.5] text-ink-subtle">
                  Pass any identifier under{" "}
                  <code className="font-mono text-ink-muted">/abs/&lt;id&gt;</code>{" "}
                  to open its structured sections, display equations, and Manim animations.
                </p>

                <div className="mt-5 rounded-[8px] border border-hairline bg-surface-2 p-4 font-mono text-[13px]">
                  <div className="text-ink-subtle">
                    https://arxiv.org/abs/1706.03762
                  </div>
                  <div className="mt-1.5 text-ink">
                    <span className="text-primary">arXivison</span>/abs/1706.03762
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/abs/1706.03762"
                  prefetch={false}
                  className="linear-btn-primary"
                >
                  Open Attention Paper
                </Link>
                <Link
                  href="/explore"
                  prefetch={false}
                  className="linear-btn-secondary"
                >
                  Explore Library
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
