"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, CircleCheck, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { NavTree } from "@/lib/curriculum";
import { useCompleted } from "@/lib/progress";
import { cn } from "@/lib/cn";

export function Sidebar({ tree, written, onNavigate }: { tree: NavTree; written: string[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const activeSlug = pathname.startsWith("/learn/") ? pathname.split("/")[2] : null;
  const activeSection = useMemo(() => {
    if (!activeSlug) return null;
    for (const p of tree) for (const s of p.sections) if (s.topics.some((t) => t.slug === activeSlug)) return s.id;
    return null;
  }, [tree, activeSlug]);

  const [openSections, setOpenSections] = useState<Set<number>>(() => new Set(activeSection ? [activeSection] : []));
  const [q, setQ] = useState("");
  const done = useCompleted();
  const writtenSet = useMemo(() => new Set(written), [written]);

  // Boshqa bo'limdagi mavzuga o'tilganda o'sha bo'limni ochamiz.
  const [prevActive, setPrevActive] = useState(activeSection);
  if (activeSection !== prevActive) {
    setPrevActive(activeSection);
    if (activeSection) setOpenSections((s) => new Set(s).add(activeSection));
  }

  useEffect(() => {
    document.getElementById(`nav-${activeSlug}`)?.scrollIntoView({ block: "center" });
  }, [activeSlug]);

  const query = q.trim().toLowerCase();
  const toggle = (id: number) =>
    setOpenSections((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <nav className="flex h-full flex-col">
      <div className="relative px-3 pb-3">
        <Search size={15} className="pointer-events-none absolute left-6 top-2.5 text-zinc-500" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Mavzu qidirish…"
          className="w-full rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-9 pr-3 text-sm text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-go/50"
        />
      </div>
      <div className="flex-1 overflow-y-auto px-2 pb-10">
        {tree.map((p) => (
          <div key={p.part} className="mb-4">
            <div className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              {p.part}-qism · {p.title}
            </div>
            {p.sections.map((s) => {
              const list = query ? s.topics.filter((t) => t.title.toLowerCase().includes(query) || t.id.startsWith(query)) : s.topics;
              if (query && list.length === 0) return null;
              const open = query ? true : openSections.has(s.id);
              const doneCount = s.topics.filter((t) => done.has(t.slug)).length;
              return (
                <div key={s.id}>
                  <button type="button" onClick={() => toggle(s.id)} className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-sm text-zinc-300 hover:bg-white/5">
                    <ChevronRight size={14} className={cn("shrink-0 text-zinc-500 transition", open && "rotate-90")} />
                    <span className="flex-1 truncate">{s.id}. {s.title}</span>
                    <span className="font-mono text-[10px] text-zinc-600">{doneCount}/{s.topics.length}</span>
                  </button>
                  {open && (
                    <ul className="mb-1 ml-4 border-l border-white/10">
                      {list.map((t) => {
                        const active = t.slug === activeSlug;
                        return (
                          <li key={t.slug}>
                            <Link
                              id={`nav-${t.slug}`}
                              href={`/learn/${t.slug}`}
                              onClick={onNavigate}
                              className={cn(
                                "-ml-px flex items-center gap-2 border-l py-1 pl-3 pr-2 text-[13px] transition",
                                active ? "border-go bg-go/10 text-go" : "border-transparent text-zinc-400 hover:border-zinc-500 hover:text-zinc-200",
                                !writtenSet.has(t.slug) && !active && "text-zinc-600",
                              )}
                            >
                              <span className="w-9 shrink-0 font-mono text-[10px] text-zinc-600">{t.id}</span>
                              <span className="flex-1 truncate">{t.title}</span>
                              {done.has(t.slug) && <CircleCheck size={13} className="shrink-0 text-emerald-500" />}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
