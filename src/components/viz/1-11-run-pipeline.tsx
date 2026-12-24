"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type Kind = "go" | "flag" | "pkg" | "arg";
type Preset = { label: string; parts: [string, Kind][]; note: string };

/** Ajratish qoidasi: go run [build bayroqlari] [paket yoki .go fayllar] [dastur argumentlari]. Go 1.26 da tekshirilgan. */
const presets: Preset[] = [
  {
    label: "go run . -v a b",
    parts: [["go run", "go"], [".", "pkg"], ["-v", "arg"], ["a", "arg"], ["b", "arg"]],
    note: "Paketdan keyingi hamma narsa dasturga boradi: os.Args = [binary, -v, a, b].",
  },
  {
    label: "go run -v .",
    parts: [["go run", "go"], ["-v", "flag"], [".", "pkg"]],
    note: "Tuzoq: -v paketdan OLDIN — bu go'ning o'z bayrog'i (kompilyatsiya qilinayotgan paketlarni chiqarish). Dastur -v ni ko'rmaydi.",
  },
  {
    label: "go run -race . -code 3",
    parts: [["go run", "go"], ["-race", "flag"], [".", "pkg"], ["-code", "arg"], ["3", "arg"]],
    note: "Build bayroqlari (-race, -tags, -ldflags, -C) — paketdan oldin. -race bilan build sekinroq, lekin data race'lar ushlanadi.",
  },
  {
    label: "go run main.go util.go",
    parts: [["go run", "go"], ["main.go", "pkg"], ["util.go", "pkg"]],
    note: ".go bilan tugaydigan argumentlar — fayllar ro'yxati. Birinchi .go bo'lmagan argumentdan boshlab dastur argumentlari. Paketning boshqa fayllari kirmaydi!",
  },
  {
    label: "go run ./cmd/api -port 8080",
    parts: [["go run", "go"], ["./cmd/api", "pkg"], ["-port", "arg"], ["8080", "arg"]],
    note: "Ko'p dasturli loyihada kerakli main paketini yo'li bilan tanlaysiz (1.8 dars).",
  },
  {
    label: "go run rsc.io/hello@v1.0.0",
    parts: [["go run", "go"], ["rsc.io/hello@v1.0.0", "pkg"]],
    note: "@version bilan: joriy go.mod e'tiborga olinmaydi, modul keshga yuklab olinadi (1.6 dars). Bir martalik vositalar uchun qulay.",
  },
];

const kindStyle: Record<Kind, string> = {
  go: "bg-zinc-700 text-zinc-100",
  flag: "bg-amber-500/25 text-amber-200",
  pkg: "bg-go/25 text-sky-200",
  arg: "bg-emerald-500/20 text-emerald-200",
};
const kindName: Record<Kind, string> = { go: "buyruq", flag: "go bayrog'i", pkg: "paket / fayllar", arg: "dastur argumenti" };

const exits = [
  { key: "0", label: "os.Exit(0)", child: "0", out: "", goExit: "0" },
  { key: "3", label: "os.Exit(3)", child: "3", out: "exit status 3", goExit: "1" },
  { key: "panic", label: "panic", child: "2", out: "panic: ...\n\ngoroutine 1 [running]: ...\nexit status 2", goExit: "1" },
] as const;

export function RunPipeline() {
  const [pi, setPi] = useState(0);
  const [cached, setCached] = useState(false);
  const [ex, setEx] = useState<(typeof exits)[number]["key"]>("0");
  const [step, setStep] = useState(0);
  const p = presets[pi];
  const e = exits.find((x) => x.key === ex) ?? exits[0];

  const steps = [
    { t: "Paketni aniqlash", d: p.parts.some(([s]) => s.includes("@")) ? "modul keshidan / proxy'dan" : "go.mod + joriy papka" },
    { t: "Kompilyatsiya", d: cached ? "build keshidan ✓ (o'zgarish yo'q)" : "paketlar kompilyatsiya qilinadi" },
    {
      t: "Link",
      d: cached ? "tayyor binary: $GOCACHE/…-d/app (Go 1.24+)" : "vaqtinchalik: /tmp/go-build…/b001/exe/app → keshga saqlanadi",
    },
    { t: "Ishga tushirish", d: "go run bola jarayonni kutadi" },
    { t: "Natija", d: e.goExit === "0" ? "go run ham 0 qaytaradi" : `dastur ${e.child} → go run "exit status ${e.child}" va 1 qaytaradi` },
  ];

  useEffect(() => {
    if (step >= steps.length) return;
    const t = setTimeout(() => setStep((s) => s + 1), cached && step < 3 ? 250 : 700);
    return () => clearTimeout(t);
  }, [step, steps.length, cached]);

  const restart = () => setStep(0);

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-3 text-sm font-semibold text-zinc-200">go run buyrug'ini “o'qish”</div>
      <div className="mb-3 flex flex-wrap gap-2">
        {presets.map((x, i) => (
          <button
            key={x.label}
            type="button"
            onClick={() => {
              setPi(i);
              restart();
            }}
            className={cn(
              "rounded-lg border px-2.5 py-1 font-mono text-[11px] transition",
              i === pi ? "border-go bg-go text-black" : "border-white/10 text-zinc-400 hover:bg-white/5",
            )}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-black/60 px-3 py-3 font-mono text-[13px]">
        <span className="text-go">$</span>
        {p.parts.map(([s, k], i) => (
          <motion.span
            key={`${pi}-${i}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={cn("rounded px-1.5 py-0.5", kindStyle[k])}
          >
            {s}
          </motion.span>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-zinc-500">
        {(Object.keys(kindName) as Kind[]).map((k) => (
          <span key={k} className="flex items-center gap-1">
            <span className={cn("inline-block h-2.5 w-2.5 rounded-sm", kindStyle[k])} />
            {kindName[k]}
          </span>
        ))}
      </div>
      <p className="mt-2 text-sm text-zinc-400">{p.note}</p>

      <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={cached} onChange={(ev) => { setCached(ev.target.checked); restart(); }} />
          ikkinchi marta (kesh bor)
        </label>
        <span className="flex items-center gap-1.5">
          dastur tugashi:
          {exits.map((x) => (
            <button
              key={x.key}
              type="button"
              onClick={() => {
                setEx(x.key);
                restart();
              }}
              className={cn(
                "rounded-md border px-2 py-0.5 font-mono transition",
                x.key === ex ? "border-go text-go" : "border-white/10 text-zinc-500 hover:bg-white/5",
              )}
            >
              {x.label}
            </button>
          ))}
        </span>
        <button type="button" onClick={restart} className="ml-auto text-zinc-500 hover:text-zinc-300">
          ↻ qayta
        </button>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-5">
        {steps.map((s, i) => (
          <motion.div
            key={s.t}
            animate={{ opacity: step > i ? 1 : 0.25 }}
            className={cn("rounded-lg border p-2", step > i ? "border-go/50 bg-go/10" : "border-white/10")}
          >
            <div className="text-[11px] font-semibold text-zinc-200">
              {i + 1}. {s.t}
            </div>
            <div className="mt-1 text-[11px] text-zinc-400">{s.d}</div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {step >= steps.length && (
          <motion.pre
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 whitespace-pre-wrap rounded-lg border border-white/10 bg-black/60 p-3 font-mono text-[12px] text-zinc-300"
          >
            {(e.out ? e.out + "\n" : "") + `$ echo $?\n${e.goExit}`}
          </motion.pre>
        )}
      </AnimatePresence>
    </div>
  );
}
