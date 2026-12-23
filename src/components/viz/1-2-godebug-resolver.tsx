"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";

type Val = "—" | "0" | "1";
type GoVer = "1.20" | "1.21" | "1.26";

/**
 * panicnil sozlamasi qaysi qatlamdan olinishini ko'rsatuvchi interaktiv simulyator.
 * Ustuvorlik (pastdan yuqoriga): toolchain → go.mod `go` → go.mod `godebug` → //go:debug → GODEBUG env.
 * Natijalar Go 1.26 toolchain'da haqiqiy tajriba bilan tekshirilgan.
 */
export function GodebugResolver() {
  const [goVer, setGoVer] = useState<GoVer>("1.26");
  const [modLine, setModLine] = useState<Val>("—");
  const [directive, setDirective] = useState<Val>("—");
  const [env, setEnv] = useState<Val>("—");

  const layers = [
    { key: "toolchain", label: "Toolchain standarti (Go 1.26)", value: "0" as const, active: true },
    { key: "gomod", label: `go.mod: go ${goVer}`, value: goVer === "1.20" ? ("1" as const) : ("0" as const), active: goVer === "1.20" },
    { key: "godebug", label: "go.mod: godebug panicnil=…", value: modLine, active: modLine !== "—" },
    { key: "directive", label: "main.go: //go:debug panicnil=…", value: directive, active: directive !== "—" },
    { key: "env", label: "Muhit: GODEBUG=panicnil=…", value: env, active: env !== "—" },
  ];
  // Eng yuqori faol qatlam g'olib
  const winner = [...layers].reverse().find((l) => l.active)!;
  const panicnil = winner.value;

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-4 text-sm font-semibold text-zinc-200">GODEBUG simulyatori: <code>panic(nil)</code> qanday ishlaydi?</div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3 text-sm">
          <Control label="go.mod dagi go versiyasi" options={["1.20", "1.21", "1.26"]} value={goVer} onChange={(v) => setGoVer(v as GoVer)} />
          <Control label="go.mod: godebug panicnil" options={["—", "0", "1"]} value={modLine} onChange={(v) => setModLine(v as Val)} />
          <Control label="//go:debug panicnil" options={["—", "0", "1"]} value={directive} onChange={(v) => setDirective(v as Val)} />
          <Control label="GODEBUG muhit o'zgaruvchisi" options={["—", "0", "1"]} value={env} onChange={(v) => setEnv(v as Val)} />
        </div>

        <div>
          <div className="flex flex-col-reverse gap-1.5">
            {layers.map((l, i) => {
              const isWinner = l.key === winner.key;
              return (
                <motion.div
                  key={l.key}
                  layout
                  className={cn(
                    "flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs transition-colors",
                    isWinner ? "border-go bg-go/15 text-white" : l.active ? "border-white/15 bg-white/[0.04] text-zinc-400" : "border-dashed border-white/10 text-zinc-600",
                  )}
                >
                  <span>
                    <span className="mr-2 text-zinc-600">{i + 1}</span>
                    {l.label}
                  </span>
                  <span>
                    {l.active ? `panicnil=${l.value}` : "—"}
                    {isWinner && <span className="ml-2 text-go">◀ g'olib</span>}
                  </span>
                </motion.div>
              );
            })}
          </div>
          <div className="mt-1 text-center text-[11px] text-zinc-600">↑ yuqoridagi qatlam pastdagisini bosib o'tadi</div>

          <AnimatePresence mode="wait">
            <motion.div
              key={panicnil}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className={cn(
                "mt-4 rounded-xl border p-3 font-mono text-[13px]",
                panicnil === "1" ? "border-amber-500/40 bg-amber-500/10 text-amber-200" : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
              )}
            >
              {panicnil === "1" ? "recover() = <nil> (<nil>)" : "recover() = panic called with nil argument (*runtime.PanicNilError)"}
              <div className="mt-1 font-sans text-xs text-zinc-400">
                {panicnil === "1" ? "Eski (Go 1.20) xatti-harakat: panic sodir bo'lganini aniqlab bo'lmaydi." : "Yangi (Go 1.21+) xatti-harakat: panic aniq ko'rinadi."}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Control({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-zinc-400">{label}</span>
      <div className="flex overflow-hidden rounded-lg border border-white/10">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            className={cn("px-3 py-1 font-mono text-xs transition", value === o ? "bg-go text-black" : "text-zinc-400 hover:bg-white/5")}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
