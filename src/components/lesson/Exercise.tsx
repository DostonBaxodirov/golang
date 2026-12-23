"use client";

import { AnimatePresence, motion } from "motion/react";
import { Dumbbell, Eye, EyeOff } from "lucide-react";
import { type ReactNode, useState } from "react";

/** Amaliy mashq: shart + (yashirin) yechim. */
export function Exercise({ title, level = "o'rta", children, solution }: { title: string; level?: string; children: ReactNode; solution?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="my-6 rounded-2xl border border-violet-500/30 bg-violet-500/[0.04] p-5">
      <div className="mb-2 flex items-center gap-2">
        <Dumbbell size={18} className="text-violet-400" />
        <h4 className="font-semibold text-white">{title}</h4>
        <span className="ml-auto rounded-full bg-violet-500/20 px-2 py-0.5 text-xs text-violet-300">{level}</span>
      </div>
      <div className="text-zinc-300">{children}</div>
      {solution && (
        <>
          <button type="button" onClick={() => setOpen((o) => !o)} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-violet-500/40 px-3 py-1.5 text-sm text-violet-200 hover:bg-violet-500/10">
            {open ? <EyeOff size={15} /> : <Eye size={15} />}
            {open ? "Yechimni yashirish" : "Yechimni ko'rish"}
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                {solution}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
