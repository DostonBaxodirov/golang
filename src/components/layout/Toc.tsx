"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/** Dars ichidagi bo'limlar mundarijasi — h2[data-toc] lardan avtomatik yig'iladi. */
export function Toc() {
  const [items, setItems] = useState<{ id: string; title: string }[]>([]);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const heads = Array.from(document.querySelectorAll<HTMLElement>("h2[data-toc]"));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- DOM'dan bir martalik o'qish
    setItems(heads.map((h) => ({ id: h.closest("section")?.id ?? "", title: h.dataset.toc ?? "" })));
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.closest("section")?.id ?? null);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    heads.forEach((h) => obs.observe(h));
    return () => obs.disconnect();
  }, []);

  if (!items.length) return null;
  return (
    <div className="text-sm">
      <div className="mb-3 text-[11px] font-bold uppercase tracking-widest text-zinc-500">Ushbu darsda</div>
      <ul className="space-y-1 border-l border-white/10">
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className={cn("-ml-px block border-l py-1 pl-3 transition", active === it.id ? "border-go text-go" : "border-transparent text-zinc-500 hover:text-zinc-300")}>
              {it.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
