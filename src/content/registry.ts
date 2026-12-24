import type { TopicModule } from "./types";

/**
 * Yozib bo'lingan mavzular ro'yxati.
 * Kalit — slug ("1.1" -> "1-1"), qiymat — lazy import.
 * Yangi mavzu yozilganda shu yerga bitta qator qo'shiladi.
 */
export const registry: Record<string, () => Promise<TopicModule>> = {
  "1-1": () => import("./topics/1-1"),
  "1-2": () => import("./topics/1-2"),
  "1-3": () => import("./topics/1-3"),
  "1-4": () => import("./topics/1-4"),
  "1-5": () => import("./topics/1-5"),
  "1-6": () => import("./topics/1-6"),
  "1-7": () => import("./topics/1-7"),
  "1-8": () => import("./topics/1-8"),
  "1-9": () => import("./topics/1-9"),
  "1-10": () => import("./topics/1-10"),
  "1-11": () => import("./topics/1-11"),
  "1-12": () => import("./topics/1-12"),
  "1-13": () => import("./topics/1-13"),
  "1-14": () => import("./topics/1-14"),
};

export const isWritten = (slug: string) => slug in registry;
export const writtenSlugs = () => Object.keys(registry);
