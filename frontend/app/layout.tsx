import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ConsentBar } from "@/components/ConsentBar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

// Microsoft Clarity sets cookies (after consent); the bar is the notice.
const CLARITY_ENABLED = Boolean(process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID);

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "arXivison",
  alternateName: ["arxivison", "arxiv visual", "research paper visualizer"],
  url: "https://arxivisual.org",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  description:
    "arXivison transforms arXiv research papers into interactive scrollytelling experiences with Manim-generated animated visualizations.",
  author: [
    { "@type": "Person", name: "Armaan Gupta", sameAs: "https://x.com/armaangupt0" },
    { "@type": "Person", name: "Nikhil Hooda", sameAs: "https://x.com/_nikhilhooda" },
    { "@type": "Person", name: "Raj Shah", sameAs: "https://x.com/_rajshah6" },
    { "@type": "Person", name: "Ajith Bondili", sameAs: "https://x.com/AjithBondili" },
  ],
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  keywords:
    "arXivison, arXiv, research paper visualizer, Manim, scrollytelling, AI, machine learning",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://arxivisual.org"),
  title: {
    default: "arXivison — arXiv Papers, Visualized",
    template: "%s · arXivison",
  },
  description:
    "arXivison transforms any arXiv research paper into an interactive scrollytelling experience with AI-generated Manim animations. Paste an arXiv URL and watch complex papers come to life.",
  applicationName: "arXivison",
  keywords: [
    "arXivison",
    "arxivison",
    "arxiv visual",
    "arxiv visuals",
    "arXiv",
    "arXiv paper visualizer",
    "research paper explainer",
    "Manim animations",
    "AI paper summary",
    "scrollytelling",
    "machine learning visualization",
    "academic paper visualization",
    "computer science",
    "AI research",
    "3Blue1Brown style",
    "interactive research",
    "paper to video",
  ],
  authors: [
    { name: "Armaan Gupta", url: "https://x.com/armaangupt0" },
    { name: "Nikhil Hooda", url: "https://x.com/_nikhilhooda" },
    { name: "Raj Shah", url: "https://x.com/_rajshah6" },
    { name: "Ajith Bondili", url: "https://x.com/AjithBondili" },
  ],
  creator: "arXivison",
  openGraph: {
    type: "website",
    url: "https://arxivisual.org",
    siteName: "arXivison",
    title: "arXivison — arXiv Papers, Visualized",
    description:
      "Transform any arXiv paper into an interactive scrollytelling experience with AI-generated Manim animations.",
    images: [
      {
        url: "/landing.jpeg",
        width: 1200,
        height: 630,
        alt: "arXivison — arXiv papers transformed into animated visual explanations",
      },
    ],
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    site: "@armaangupt0",
    creator: "@armaangupt0",
    title: "arXivison — arXiv Papers, Visualized",
    description:
      "Transform any arXiv paper into an interactive scrollytelling experience with AI-generated Manim animations.",
    images: ["/landing.jpeg"],
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/icon.png", sizes: "any" },
    ],
    apple: [{ url: "/icon.png", type: "image/png" }],
  },
  alternates: {
    canonical: "https://arxivisual.org",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('arxivison-theme');
    var theme = (saved === 'light' || saved === 'dark') ? saved : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased min-h-dvh bg-canvas text-ink`}
      >
        <div className="min-h-dvh">{children}</div>
        {CLARITY_ENABLED ? <ConsentBar /> : null}
      </body>
    </html>
  );
}
