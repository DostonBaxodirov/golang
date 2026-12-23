"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { NavTree } from "@/lib/curriculum";
import { useCompleted } from "@/lib/progress";
import { Sidebar } from "./Sidebar";

export function Shell({ tree, written, total, children }: { tree: NavTree; written: string[]; total: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const done = useCompleted();
  const pct = Math.round((done.size / total) * 100);

  // Sahifa almashganda mobil menyuni yopamiz.
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setOpen(false);
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-white/10 bg-[#07090d]/80 px-4 backdrop-blur-xl">
        <button type="button" aria-label="Menyu" className="rounded-md p-1.5 text-zinc-300 hover:bg-white/10 lg:hidden" onClick={() => setOpen(true)}>
          <Menu size={20} />
        </button>
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-white">
          <span className="grid size-8 place-items-center rounded-lg bg-go font-mono text-sm font-black text-black">Go</span>
          <span>Go Academy</span>
        </Link>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden text-xs text-zinc-400 sm:block">
            {done.size} / {total} mavzu
          </div>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-white/10" title={`${pct}%`}>
            <motion.div className="h-full bg-gradient-to-r from-go to-emerald-400" initial={false} animate={{ width: `${pct}%` }} />
          </div>
        </div>
      </header>

      <aside className="fixed bottom-0 left-0 top-14 hidden w-72 border-r border-white/10 bg-[#07090d] pt-3 lg:block">
        <Sidebar tree={tree} written={written} />
      </aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/60 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="fixed bottom-0 left-0 top-0 z-50 w-80 max-w-[85vw] border-r border-white/10 bg-[#07090d] pt-3 lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <div className="flex justify-end px-3 pb-2">
                <button type="button" aria-label="Yopish" onClick={() => setOpen(false)} className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10">
                  <X size={18} />
                </button>
              </div>
              <Sidebar tree={tree} written={written} onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-72">{children}</div>
    </div>
  );
}
