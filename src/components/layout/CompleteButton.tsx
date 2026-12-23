"use client";

import { motion } from "motion/react";
import { CircleCheck, Circle } from "lucide-react";
import { toggleCompleted, useCompleted } from "@/lib/progress";
import { cn } from "@/lib/cn";

export function CompleteButton({ slug }: { slug: string }) {
  const done = useCompleted().has(slug);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      onClick={() => toggleCompleted(slug)}
      className={cn(
        "inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold transition",
        done ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40" : "bg-go text-black hover:brightness-110",
      )}
    >
      {done ? <CircleCheck size={18} /> : <Circle size={18} />}
      {done ? "O'rganildi ✓" : "Mavzuni tugatdim"}
    </motion.button>
  );
}
