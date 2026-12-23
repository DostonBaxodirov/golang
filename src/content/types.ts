import type { ComponentType } from "react";

export type Level = "boshlang'ich" | "o'rta" | "yuqori" | "senior";

/** Har bir mavzu fayli shu metadata'ni `meta` nomi bilan eksport qiladi. */
export type TopicMeta = {
  /** curriculum.json dagi id, masalan "1.1" */
  id: string;
  /** 1–2 jumlali qisqa tavsif (karta va SEO uchun) */
  summary: string;
  level: Level;
  /** Taxminiy o'qish vaqti, daqiqada */
  minutes: number;
  /** Shu mavzudan oldin bilish kerak bo'lgan mavzular (slug'lar) */
  prerequisites?: string[];
};

export type TopicModule = {
  meta: TopicMeta;
  default: ComponentType;
};
