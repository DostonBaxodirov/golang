import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isWritten } from "@/content/registry";
import { curriculum, getSection, sectionTopics } from "@/lib/curriculum";

export function generateStaticParams() {
  return curriculum.parts.flatMap((p) => p.sections.map((s) => ({ id: String(s.id) })));
}

export async function generateMetadata({ params }: PageProps<"/section/[id]">): Promise<Metadata> {
  const { id } = await params;
  const s = getSection(Number(id));
  return s ? { title: `${s.section.id}. ${s.section.title}` } : {};
}

export default function SectionPage({ params }: PageProps<"/section/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-4xl animate-pulse px-6 py-10"><div className="h-10 w-1/2 rounded bg-white/10" /></div>}>
      <SectionView params={params} />
    </Suspense>
  );
}

async function SectionView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const found = getSection(Number(id));
  if (!found) notFound();
  const { part, section } = found;
  const list = sectionTopics(section.id);

  // group bo'yicha guruhlash (agar mavjud bo'lsa)
  const groups = new Map<string, typeof list>();
  for (const t of list) {
    const k = t.group ?? "";
    groups.set(k, [...(groups.get(k) ?? []), t]);
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="text-xs text-zinc-500">{part.part}-qism · {part.title}</div>
      <h1 className="mt-2 text-3xl font-black text-white">{section.id}. {section.title}</h1>
      <p className="mt-2 text-zinc-400">{list.length} ta mavzu</p>

      {[...groups].map(([g, items]) => (
        <div key={g} className="mt-8">
          {g && <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-go">{g}</h2>}
          <ol className="divide-y divide-white/5 overflow-hidden rounded-xl border border-white/10">
            {items.map((t) => (
              <li key={t.slug}>
                <Link href={`/learn/${t.slug}`} className="flex items-center gap-4 px-4 py-3 hover:bg-white/[0.03]">
                  <span className="w-12 font-mono text-xs text-zinc-500">{t.id}</span>
                  <span className={isWritten(t.slug) ? "flex-1 text-zinc-100" : "flex-1 text-zinc-500"}>{t.title}</span>
                  {t.since && <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-300">Go {t.since}+</span>}
                  {isWritten(t.slug) ? <span className="text-[10px] text-emerald-400">tayyor</span> : <span className="text-[10px] text-zinc-600">tez orada</span>}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </main>
  );
}
