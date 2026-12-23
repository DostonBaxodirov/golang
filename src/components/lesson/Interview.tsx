"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { type ReactNode, useState } from "react";
import { cn } from "@/lib/cn";

/** Texnik intervyuda beriladigan savollar va namunaviy javoblar. */
export function Interview({ items }: { items: { q: string; a: ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="my-6 divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
      {items.map((it, i) => (
        <div key={i}>
          <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.03]">
            <span className="font-mono text-xs text-go">Q{i + 1}</span>
            <span className="flex-1 font-medium text-zinc-200">{it.q}</span>
            <ChevronDown size={16} className={cn("text-zinc-500 transition", open === i && "rotate-180")} />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="px-4 pb-4 pl-12 text-sm text-zinc-400">{it.a}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
