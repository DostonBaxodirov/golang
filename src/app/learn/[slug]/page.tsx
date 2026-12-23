import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, Clock, Hammer } from "lucide-react";
import { CompleteButton } from "@/components/layout/CompleteButton";
import { Toc } from "@/components/layout/Toc";
import { registry } from "@/content/registry";
import type { TopicMeta } from "@/content/types";
import { getNeighbors, getTopic, topics } from "@/lib/curriculum";

export function generateStaticParams() {
  return topics.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = getTopic(slug);
  if (!t) return {};
  const mod = registry[slug] ? await registry[slug]() : null;
  return { title: `${t.id} ${t.title}`, description: mod?.meta.summary ?? `${t.sectionTitle}: ${t.title}` };
}

export default function LessonPage({ params }: PageProps<"/learn/[slug]">) {
  return (
    <Suspense fallback={<LessonSkeleton />}>
      <Lesson params={params} />
    </Suspense>
  );
}

async function Lesson({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const mod = registry[slug] ? await registry[slug]() : null;
  const Content = mod?.default;
  const meta: TopicMeta | undefined = mod?.meta;
  const { prev, next } = getNeighbors(slug);

  return (
    <div className="mx-auto flex max-w-7xl gap-10 px-6 py-10">
      <article className="min-w-0 max-w-3xl flex-1">
        <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
          <span>{topic.partNo}-qism · {topic.partTitle}</span>
          <span>/</span>
          <Link href={`/section/${topic.sectionId}`} className="hover:text-go">{topic.sectionId}. {topic.sectionTitle}</Link>
          {topic.group && (<><span>/</span><span>{topic.group}</span></>)}
        </nav>

        <header className="mb-8 border-b border-white/10 pb-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-go/15 px-2 py-0.5 font-mono text-sm text-go">{topic.id}</span>
            {topic.since && <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-xs text-amber-300">Go {topic.since}+</span>}
            {meta && <span className="rounded-md bg-white/5 px-2 py-0.5 text-xs text-zinc-400">{meta.level}</span>}
            {meta && <span className="inline-flex items-center gap-1 text-xs text-zinc-500"><Clock size={12} /> {meta.minutes} daqiqa</span>}
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl">{topic.title}</h1>
          {meta && <p className="mt-3 text-lg text-zinc-400">{meta.summary}</p>}
        </header>

        {Content ? <Content /> : <ComingSoon />}

        <div className="mt-12 flex justify-center">
          <CompleteButton slug={slug} />
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {prev ? (
            <Link href={`/learn/${prev.slug}`} className="group rounded-xl border border-white/10 p-4 hover:border-go/40">
              <div className="flex items-center gap-1 text-xs text-zinc-500"><ArrowLeft size={13} /> Oldingi</div>
              <div className="mt-1 truncate text-zinc-200 group-hover:text-go">{prev.id} {prev.title}</div>
            </Link>
          ) : <div />}
          {next && (
            <Link href={`/learn/${next.slug}`} className="group rounded-xl border border-white/10 p-4 text-right hover:border-go/40">
              <div className="flex items-center justify-end gap-1 text-xs text-zinc-500">Keyingi <ArrowRight size={13} /></div>
              <div className="mt-1 truncate text-zinc-200 group-hover:text-go">{next.id} {next.title}</div>
            </Link>
          )}
        </div>
      </article>

      <aside className="sticky top-24 hidden h-fit w-56 shrink-0 xl:block">
        <Toc />
      </aside>
    </div>
  );
}

function ComingSoon() {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
      <Hammer className="mx-auto mb-3 text-go" size={28} />
      <h2 className="text-lg font-semibold text-white">Bu dars tayyorlanmoqda</h2>
      <p className="mt-2 text-sm text-zinc-400">Darslar ketma-ket yozilmoqda. Hozircha oldingi tayyor darslarni o&apos;rganing.</p>
    </div>
  );
}

function LessonSkeleton() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse px-6 py-10">
      <div className="h-3 w-48 rounded bg-white/5" />
      <div className="mt-6 h-6 w-16 rounded bg-white/5" />
      <div className="mt-4 h-10 w-2/3 rounded bg-white/10" />
      <div className="mt-4 h-5 w-full rounded bg-white/5" />
      <div className="mt-10 space-y-3">
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-4 rounded bg-white/5" />)}
      </div>
    </div>
  );
}
