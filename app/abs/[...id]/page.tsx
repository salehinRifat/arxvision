import type { Metadata } from "next";
import { normalizeArxivId } from "@/lib/arxiv-id";
import { paperMetadata } from "@/lib/paper-metadata";
import { PaperPage } from "./PaperPage";

type Params = Promise<{ id?: string[] }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    { id: ["1706.03762"] },
    { id: ["2005.14165"] },
    { id: ["2303.08774"] },
    { id: ["fallback"] },
  ];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  return paperMetadata(normalizeArxivId(id));
}

export default function Page({ params }: { params: Params }) {
  return <PaperPage params={params} />;
}
