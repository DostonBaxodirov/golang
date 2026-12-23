"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";

export type QuizQuestion = {
  q: string;
  options: string[];
  /** to'g'ri javob indeksi */
  answer: number;
  /** nima uchun shu javob to'g'ri */
  explain: string;
};

/** Mavzuni mustahkamlash uchun interaktiv test. */
export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const score = picked.filter((p, i) => p === questions[i].answer).length;
  const done = picked.every((p) => p !== null);

  return (
    <div className="my-6 space-y-5">
      {questions.map((qq, qi) => {
        const sel = picked[qi];
        return (
          <div key={qi} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="mb-3 font-medium text-zinc-100">
              <span className="mr-2 text-go">{qi + 1}.</span>
              {qq.q}
            </p>
            <div className="grid gap-2">
              {qq.options.map((o, oi) => {
                const isRight = oi === qq.answer;
                const state = sel === null ? "idle" : isRight ? "right" : sel === oi ? "wrong" : "dim";
                return (
                  <motion.button
                    key={oi}
                    type="button"
                    disabled={sel !== null}
                    whileTap={{ scale: 0.98 }}
                    animate={state === "wrong" ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                    onClick={() => setPicked((p) => p.map((v, i) => (i === qi ? oi : v)))}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-left text-sm transition",
                      state === "idle" && "border-white/10 hover:border-go/50 hover:bg-go/5",
                      state === "right" && "border-emerald-500/60 bg-emerald-500/10 text-emerald-200",
                      state === "wrong" && "border-red-500/60 bg-red-500/10 text-red-200",
                      state === "dim" && "border-white/5 opacity-50",
                    )}
                  >
                    {o}
                  </motion.button>
                );
              })}
            </div>
            <AnimatePresence>
              {sel !== null && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-3 text-sm text-zinc-400"
                >
                  <b className={sel === qq.answer ? "text-emerald-400" : "text-red-400"}>
                    {sel === qq.answer ? "To'g'ri! " : "Noto'g'ri. "}
                  </b>
                  {qq.explain}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        );
      })}
      {done && (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center justify-between rounded-xl border border-go/40 bg-go/10 p-4">
          <span className="font-semibold text-white">Natija: {score} / {questions.length}</span>
          <button type="button" onClick={() => setPicked(questions.map(() => null))} className="rounded-lg bg-go px-3 py-1.5 text-sm font-semibold text-black">
            Qayta urinish
          </button>
        </motion.div>
      )}
    </div>
  );
}
