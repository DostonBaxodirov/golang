"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type Probe = { where: string; path: string; ok: boolean };
type Mode = {
  key: string;
  name: string;
  setup: string;
  probes: Probe[];
  result: { ok: boolean; text: string; note: string };
};

/**
 * `import "github.com/ali/greet"` qanday hal qilinadi: eski GOPATH rejimi va modul rejimi.
 * Natijalar Go 1.26 da (GO111MODULE=off va modul rejimi) tekshirilgan.
 */
const modes: Mode[] = [
  {
    key: "gopath",
    name: "GOPATH rejimi (eski)",
    setup: "GO111MODULE=off  GOPATH=/home/user/go",
    probes: [
      { where: "$GOROOT/src", path: "/usr/local/go/src/github.com/ali/greet", ok: false },
      { where: "$GOPATH/src", path: "/home/user/go/src/github.com/ali/greet", ok: true },
    ],
    result: {
      ok: true,
      text: "/home/user/go/src/github.com/ali/greet",
      note: "Versiya degan tushuncha yo'q: papkada nima tursa, o'sha ishlatiladi. Ikki loyiha bitta paketning turli versiyasini talab qilsa, yechim yo'q.",
    },
  },
  {
    key: "multi",
    name: "GOPATH=/work:/home/user/go",
    setup: "GO111MODULE=off  GOPATH=/work:/home/user/go",
    probes: [
      { where: "$GOROOT/src", path: "/usr/local/go/src/github.com/ali/greet", ok: false },
      { where: "GOPATH[0]/src", path: "/work/src/github.com/ali/greet", ok: true },
      { where: "GOPATH[1]/src", path: "(tekshirilmaydi — birinchisi topildi)", ok: false },
    ],
    result: {
      ok: true,
      text: "/work/src/github.com/ali/greet",
      note: "Ro'yxat chapdan o'ngga qidiriladi, birinchi topilgani yutadi. Bir paketning ikki nusxasi bo'lsa, qaysi biri ishlashi GOPATH tartibiga bog'liq: bu yashirin xatolar manbai edi.",
    },
  },
  {
    key: "missing",
    name: "Paket topilmadi",
    setup: "GO111MODULE=off  GOPATH=/home/user/go",
    probes: [
      { where: "$GOROOT/src", path: "/usr/local/go/src/github.com/ali/nope", ok: false },
      { where: "$GOPATH/src", path: "/home/user/go/src/github.com/ali/nope", ok: false },
    ],
    result: {
      ok: false,
      text: 'cannot find package "github.com/ali/nope" in any of:\n  /usr/local/go/src/github.com/ali/nope (from $GOROOT)\n  /home/user/go/src/github.com/ali/nope (from $GOPATH)',
      note: "Go 1.26 aynan shu matnni chiqaradi: qidirilgan har bir joy ro'yxatda ko'rinadi.",
    },
  },
  {
    key: "module",
    name: "Modul rejimi (hozirgi)",
    setup: "go.mod: require github.com/ali/greet v1.2.0",
    probes: [
      { where: "stdlib?", path: "github.com/... — stdlib emas (birinchi qismda nuqta bor)", ok: false },
      { where: "go.mod", path: "github.com/ali/greet → v1.2.0 (aniq versiya)", ok: true },
      { where: "go.sum", path: "h1:… xesh mos ✓", ok: true },
      { where: "GOMODCACHE", path: "/home/user/go/pkg/mod/github.com/ali/greet@v1.2.0", ok: true },
    ],
    result: {
      ok: true,
      text: "/home/user/go/pkg/mod/github.com/ali/greet@v1.2.0",
      note: "Loyiha qayerda turgani ahamiyatsiz. Versiya go.mod da, xesh go.sum da qayd etilgan. Keshda bo'lmasa, GOPROXY dan yuklab olinadi va ochiladi.",
    },
  },
];

export function ImportResolver() {
  const [sel, setSel] = useState(0);
  const [step, setStep] = useState(0);
  const m = modes[sel];
  const total = m.probes.length + 1;

  useEffect(() => {
    if (step >= total) return;
    const t = setTimeout(() => setStep((x) => x + 1), 900);
    return () => clearTimeout(t);
  }, [step, total]);

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-3 text-sm font-semibold text-zinc-200">
        <code>import &quot;github.com/ali/greet&quot;</code> qayerdan olinadi?
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {modes.map((x, i) => (
          <button
            key={x.key}
            type="button"
            onClick={() => {
              setSel(i);
              setStep(0);
            }}
            className={cn(
              "rounded-lg border px-3 py-1 text-xs transition",
              i === sel ? "border-go bg-go text-black" : "border-white/10 text-zinc-400 hover:bg-white/5",
            )}
          >
            {x.name}
          </button>
        ))}
      </div>

      <div className="mb-4 rounded-lg border border-white/10 bg-black/60 px-3 py-2 font-mono text-xs text-zinc-300">
        <span className="text-go">⚙</span> {m.setup}
      </div>

      <div className="space-y-2">
        {m.probes.map((p, i) => (
          <AnimatePresence key={`${m.key}-${i}`}>
            {step > i && (
              <motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "flex flex-col gap-1 rounded-lg border px-3 py-2 text-sm sm:flex-row sm:items-center sm:justify-between",
                  p.ok ? "border-go/50 bg-go/10 text-zinc-100" : "border-white/10 bg-white/[0.02] text-zinc-500",
                )}
              >
                <span className="shrink-0">
                  <span className="mr-2 font-mono text-xs text-zinc-600">{i + 1}</span>
                  {p.where}
                </span>
                <span className="break-all font-mono text-xs">
                  {p.path} {p.ok ? "✓" : "✗"}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step >= total && (
          <motion.div
            key={m.key}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              "mt-4 rounded-xl border p-3",
              m.result.ok ? "border-emerald-500/40 bg-emerald-500/10" : "border-red-500/40 bg-red-500/10",
            )}
          >
            <pre className={cn("whitespace-pre-wrap break-all font-mono text-[13px]", m.result.ok ? "text-emerald-200" : "text-red-200")}>
              {m.result.ok ? `→ ${m.result.text}` : m.result.text}
            </pre>
            <p className="mt-1 text-sm text-zinc-400">{m.result.note}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-3 flex justify-end">
        <button type="button" onClick={() => setStep(0)} className="text-xs text-zinc-500 hover:text-zinc-300">
          ↻ qayta
        </button>
      </div>
    </div>
  );
}
