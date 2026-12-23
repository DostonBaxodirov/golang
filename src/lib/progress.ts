"use client";

import { useSyncExternalStore } from "react";

/**
 * O'quvchining o'qib tugatgan mavzulari — localStorage'da saqlanadi.
 * useSyncExternalStore orqali SSR/hydration bilan xavfsiz ishlaydi.
 */
const KEY = "go-academy:completed:v1";
const EMPTY: ReadonlySet<string> = new Set();

let cache: ReadonlySet<string> | null = null;
const listeners = new Set<() => void>();

function read(): ReadonlySet<string> {
  if (cache) return cache;
  try {
    const arr = JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
    cache = new Set(arr);
  } catch {
    cache = new Set();
  }
  return cache;
}

function write(next: Set<string>) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify([...next]));
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCompleted(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function toggleCompleted(slug: string) {
  const next = new Set(read());
  if (next.has(slug)) next.delete(slug);
  else next.add(slug);
  write(next);
}
