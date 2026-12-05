<div align="center">

# arXivison

**Dense arXiv papers, unfolded into visual stories.**

[![Live App](https://img.shields.io/badge/Live-arxivision.netlify.app-5e6ad2?style=for-the-badge)](https://arxivision.netlify.app/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-0f1011?style=for-the-badge)](https://nextjs.org/)
[![Manim + KaTeX](https://img.shields.io/badge/Math-Manim%20%2B%20KaTeX-23252a?style=for-the-badge)](https://www.manim.community/)

[Explore Live App &rarr;](https://arxivision.netlify.app/) &nbsp;&middot;&nbsp; [Library](https://arxivision.netlify.app/explore) &nbsp;&middot;&nbsp; [Attention Demo](https://arxivision.netlify.app/abs/1706.03762)

</div>

---

## Overview

Research papers arrive as static PDF monoliths. **arXivison** turns any arXiv paper URL or identifier into an interactive, scroll-driven reading experience pairing structured section breakdowns and KaTeX mathematics with narrated, 3Blue1Brown-style [Manim](https://www.manim.community/) animations.

---

## Live Demo & Bundled Papers

Visit **[https://arxivision.netlify.app/](https://arxivision.netlify.app/)** to explore three pre-rendered interactive papers out of the box:

| Paper | arXiv ID | Visualized Scenes |
|---|---|---|
| *Attention Is All You Need* | `1706.03762` | Transformer Architecture, Scaled Dot-Product Attention, Multi-Head Attention, Positional Encoding, Self-Attention Path Length |
| *Language Models are Few-Shot Learners* (GPT-3) | `2005.14165` | In-Context Learning vs Fine-Tuning, Few-Shot Mechanism, Scaling Emergence, Power-Law Scaling, Weighted Data Sampling |
| *GPT-4 Technical Report* | `2303.08774` | Unidirectional vs Bidirectional Context, Multimodal In-Context Learning, Benchmark Scaling, Predictable Scaling Laws |

Any other valid arXiv ID or URL (`YYMM.NNNNN`, `/abs/...`, `/pdf/...`) also routes cleanly through the reader in standalone mock mode.

---

## Design Language (`DESIGN.md`)

The interface strictly follows [DESIGN.md](DESIGN.md):

- **Dual Theme Surface Ladder**:
  - **Dark Mode (Default)**: Deep `#010102` canvas, four-step charcoal surfaces (`#0f1011` → `#191a1b`), and `1px` `#23252a` / `#34343a` hairline borders.
  - **Light Mode**: Inverse `#ffffff` canvas with `#f5f6f6` / `#eceef1` / `#e4e7ec` surface steps and `#e4e6eb` hairlines, persisted via `localStorage` with zero-flicker pre-paint initialization.
- **Restrained Accent Discipline**: Single `#5e6ad2` lavender-blue accent reserved for brand mark, primary CTAs, focus rings, and reading progress—plus `#27a644` for status indicators.
- **Typography**: `Inter` (`600` tightly tracked display headings, `400` reading prose) paired with `JetBrains Mono` for arXiv identifiers, section numbers, and code snippets.
- **Zero Decorative Noise**: No background gradients, spotlight cards, or glass blur—Manim animations sit directly inside clean `12px`/`16px` hairline frames.

---

## Architecture

```mermaid
flowchart LR
    A[arXiv URL or ID] --> B[Parse & Normalize ID]
    B --> C[Demo Papers & Mock Store]
    C --> D[Scrollytelling CardStack Reader]
    D --> E[KaTeX Math + Synchronized VideoPlayer]
```

---

## Project Structure

```text
.
├── DESIGN.md                  # Design specification
├── netlify.toml               # Netlify build config (command="npm run build", publish="out")
├── next.config.ts             # Static export (output: "export")
├── app/
│   ├── page.tsx               # Landing hero, arXiv parser & interactive Manim showcase
│   ├── explore/               # Searchable & filterable paper library
│   └── abs/[...id]/           # Scrollytelling reader & static fallback shell
├── components/                # TopNav, Footer, ThemeToggle, CardStack, StackCard, VideoPlayer, MarkdownContent
├── lib/                       # arXiv ID parser, mock-data, API client (mock-by-default)
└── public/
    ├── _redirects             # Netlify static route rewrites
    ├── _headers               # Security response headers
    └── videos/demo/           # 16 pre-rendered Manim MP4 animations
```

---

## Local Development & Static Build

Requires **Node.js 20.9+**:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

To run TypeScript, ESLint, and generate the static `out/` bundle for Netlify:

```bash
npx tsc --noEmit && npm run lint && npm run build
```

Deploy `out/` directly via **Netlify Drop** or `netlify deploy --prod --dir=out`.
