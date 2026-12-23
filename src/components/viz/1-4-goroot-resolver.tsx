"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type Check = { label: string; detail: string; ok: boolean | null };
type Scenario = {
  key: string;
  name: string;
  cmd: string;
  checks: Check[];
  result: { ok: boolean; text: string; note: string };
};

/**
 * `go` buyrug'i GOROOT ni qanday topishini qadam-baqadam ko'rsatadi.
 * Algoritm: src/cmd/go/internal/cfg/cfg.go → findGOROOT (Go 1.26). Natijalar haqiqiy tajribada tekshirilgan.
 */
const scenarios: Scenario[] = [
  {
    key: "normal",
    name: "Oddiy o'rnatish",
    cmd: "/usr/local/go/bin/go env GOROOT",
    checks: [
      { label: "GOROOT muhit o'zgaruvchisi?", detail: "o'rnatilmagan", ok: false },
      { label: "go/env faylida GOROOT?", detail: "yo'q", ok: false },
      { label: "exe/../.. → /usr/local/go", detail: "pkg/tool bor ✓", ok: true },
    ],
    result: { ok: true, text: "/usr/local/go", note: "Eng ko'p uchraydigan holat: go o'zi turgan joydan ikki daraja yuqoriga chiqadi." },
  },
  {
    key: "symlink",
    name: "~/bin/go symlink",
    cmd: "~/bin/go env GOROOT   # ~/bin/go → /usr/local/go/bin/go",
    checks: [
      { label: "GOROOT muhit o'zgaruvchisi?", detail: "o'rnatilmagan", ok: false },
      { label: "exe/../.. → /home/user", detail: "pkg/tool yo'q ✗", ok: false },
      { label: "exe/../../.. → /home", detail: "pkg/tool yo'q ✗", ok: false },
      { label: "EvalSymlinks → /usr/local/go/bin/go", detail: "../.. → pkg/tool bor ✓", ok: true },
    ],
    result: { ok: true, text: "/usr/local/go", note: "Symlink yechiladi va GOROOT haqiqiy joydan topiladi, shuning uchun symlink bilan ham hech narsa sozlash shart emas. (Linux'da os.Executable symlink'ni o'zi yechib beradi, 2–3-qadamlar macOS kabi tizimlarda ko'rinadi.)" },
  },
  {
    key: "moved",
    name: "Papka ko'chirildi",
    cmd: "/opt/go/bin/go env GOROOT   # cp -a /usr/local/go /opt/go",
    checks: [
      { label: "GOROOT muhit o'zgaruvchisi?", detail: "o'rnatilmagan", ok: false },
      { label: "exe/../.. → /opt/go", detail: "pkg/tool bor ✓", ok: true },
    ],
    result: { ok: true, text: "/opt/go", note: "Distributiv relocatable: qayerga ko'chirsangiz ham ishlaydi. Build vaqtidagi yo'l (/usr/local/go) ishlatilmaydi." },
  },
  {
    key: "bad",
    name: "GOROOT=/nope",
    cmd: "GOROOT=/nope go build .",
    checks: [{ label: "GOROOT muhit o'zgaruvchisi?", detail: "/nope — so'zsiz qabul qilinadi", ok: true }],
    result: { ok: false, text: "go: cannot find GOROOT directory: /nope", note: "Muhit o'zgaruvchisi hamma narsadan ustun — go uni tekshirmasdan oladi. Noto'g'ri bo'lsa, hech qanday buyruq ishlamaydi." },
  },
  {
    key: "mismatch",
    name: "Boshqa versiyaning GOROOT'i",
    cmd: "GOROOT=~/sdk/go1.25.5 go build .   # go o'zi 1.26.0",
    checks: [
      { label: "GOROOT muhit o'zgaruvchisi?", detail: "~/sdk/go1.25.5", ok: true },
      { label: "papka mavjudmi?", detail: "ha ✓", ok: true },
    ],
    result: {
      ok: false,
      text: 'compile: version "go1.25.5" does not match go tool version "go1.26.0"',
      note: "Eng ayyor holat: go 1.26 buyrug'i 1.25 ning kompilyatori va stdlib'ini ishlatmoqchi bo'ladi. Eski qo'llanmadan ko'chirilgan export GOROOT=... Go yangilangandan keyin aynan shunga olib keladi.",
    },
  },
];

export function GorootResolver() {
  const [sel, setSel] = useState(0);
  const [step, setStep] = useState(0);
  const s = scenarios[sel];
  const total = s.checks.length + 1; // + natija

  useEffect(() => {
    if (step >= total) return;
    const t = setTimeout(() => setStep((x) => x + 1), 900);
    return () => clearTimeout(t);
  }, [step, total]);

  const choose = (i: number) => {
    setSel(i);
    setStep(0);
  };

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-3 text-sm font-semibold text-zinc-200">
        <code>go</code> GOROOT'ni qanday topadi?
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {scenarios.map((x, i) => (
          <button
            key={x.key}
            type="button"
            onClick={() => choose(i)}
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
        <span className="text-go">$</span> {s.cmd}
      </div>

      <div className="space-y-2">
        {s.checks.map((c, i) => (
          <AnimatePresence key={`${s.key}-${i}`}>
            {step > i && (
              <motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "flex items-center justify-between rounded-lg border px-3 py-2 text-sm",
                  c.ok ? "border-go/50 bg-go/10 text-zinc-100" : "border-white/10 bg-white/[0.02] text-zinc-500",
                )}
              >
                <span>
                  <span className="mr-2 font-mono text-xs text-zinc-600">{i + 1}</span>
                  {c.label}
                </span>
                <span className="font-mono text-xs">{c.detail}</span>
              </motion.div>
            )}
          </AnimatePresence>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step >= total && (
          <motion.div
            key={s.key}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              "mt-4 rounded-xl border p-3",
              s.result.ok ? "border-emerald-500/40 bg-emerald-500/10" : "border-red-500/40 bg-red-500/10",
            )}
          >
            <div className={cn("font-mono text-[13px]", s.result.ok ? "text-emerald-200" : "text-red-200")}>
              {s.result.ok ? `GOROOT = ${s.result.text}` : s.result.text}
            </div>
            <p className="mt-1 text-sm text-zinc-400">{s.result.note}</p>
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
