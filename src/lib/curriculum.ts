import raw from "@/data/curriculum.json";

export type RawTopic = {
  id: string;
  title: string;
  group: string | null;
  since: string | null;
};

export type Section = {
  id: number;
  title: string;
  topics: RawTopic[];
};

export type Part = {
  part: number;
  title: string;
  sections: Section[];
};

export type Curriculum = {
  language: string;
  version: string;
  total_sections: number;
  total_topics: number;
  parts: Part[];
};

/** Tekis ro'yxatdagi mavzu: qaysi bo'lim/qismga tegishli ekani bilan. */
export type Topic = RawTopic & {
  slug: string;
  index: number; // 0 dan boshlanadigan global tartib raqami
  sectionId: number;
  sectionTitle: string;
  partNo: number;
  partTitle: string;
};

export const curriculum = raw as Curriculum;

/** "1.10" -> "1-10" (URL uchun) */
export const toSlug = (id: string) => id.replace(/\./g, "-");
/** "1-10" -> "1.10" */
export const fromSlug = (slug: string) => slug.replace(/-/g, ".");

export const topics: Topic[] = (() => {
  const out: Topic[] = [];
  for (const p of curriculum.parts) {
    for (const s of p.sections) {
      for (const t of s.topics) {
        out.push({
          ...t,
          slug: toSlug(t.id),
          index: out.length,
          sectionId: s.id,
          sectionTitle: s.title,
          partNo: p.part,
          partTitle: p.title,
        });
      }
    }
  }
  return out;
})();

const bySlug = new Map(topics.map((t) => [t.slug, t]));

export const getTopic = (slug: string) => bySlug.get(slug);

export const getNeighbors = (slug: string) => {
  const t = bySlug.get(slug);
  if (!t) return { prev: undefined, next: undefined };
  return { prev: topics[t.index - 1], next: topics[t.index + 1] };
};

export const getSection = (id: number) => {
  for (const p of curriculum.parts) {
    const s = p.sections.find((x) => x.id === id);
    if (s) return { part: p, section: s };
  }
  return undefined;
};

export const sectionTopics = (id: number) => topics.filter((t) => t.sectionId === id);

/** Sidebar uchun yengil navigatsiya daraxti (client'ga uzatiladi). */
export type NavTree = {
  part: number;
  title: string;
  sections: { id: number; title: string; topics: { slug: string; id: string; title: string; since: string | null }[] }[];
}[];

export const navTree: NavTree = curriculum.parts.map((p) => ({
  part: p.part,
  title: p.title,
  sections: p.sections.map((s) => ({
    id: s.id,
    title: s.title,
    topics: s.topics.map((t) => ({ slug: toSlug(t.id), id: t.id, title: t.title, since: t.since })),
  })),
}));
