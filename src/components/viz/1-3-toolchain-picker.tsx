"use client";

import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { cn } from "@/lib/cn";

type Local = "1.26.0" | "1.27.4";
type GoLine = "1.25.0" | "1.26.0" | "1.27.4";
type TcLine = "—" | "go1.27.4";
type Env = "auto" | "local" | "go1.25.5";

/** Versiyalarni solishtirish: "1.26.0" < "1.27.4" */
function cmp(a: string, b: string) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

type Result =
  | { kind: "run"; version: string; why: string; download?: boolean }
  | { kind: "error"; message: string; why: string };

/**
 * `go` buyrug'i qaysi toolchain'ni ishga tushirishini hisoblaydi (go.dev/doc/toolchain qoidalari, soddalashtirilgan).
 * Barcha holatlar Go 1.26.0 o'rnatilgan mashinada GOTOOLCHAIN bilan haqiqiy tajribada tekshirilgan.
 */
function resolve(local: Local, goLine: GoLine, tc: TcLine, env: Env): Result {
  if (env === "local") {
    if (cmp(goLine, local) > 0)
      return {
        kind: "error",
        message: `go: go.mod requires go >= ${goLine} (running go ${local}; GOTOOLCHAIN=local)`,
        why: "local — faqat o'rnatilgan toolchain. go.mod undan yangiroq Go talab qilsa, yuklab olmaydi, xato beradi. toolchain qatori e'tiborga olinmaydi.",
      };
    return { kind: "run", version: local, why: "local — har doim o'rnatilgan toolchain ishlatiladi." };
  }
  if (env === "go1.25.5") {
    if (cmp(goLine, "1.25.5") > 0)
      return {
        kind: "error",
        message: `go: go.mod requires go >= ${goLine} (running go 1.25.5; GOTOOLCHAIN=go1.25.5)`,
        why: "Aniq versiya majburlangan (+auto siz). U go.mod talabidan eski bo'lsa — xato.",
      };
    return {
      kind: "run",
      version: "1.25.5",
      download: true,
      why: "Aniq versiya majburlangan: go.mod nima desa ham, aynan go1.25.5 ishlaydi (kerak bo'lsa yuklab olinadi).",
    };
  }
  // auto = local+auto
  const tcVer = tc === "—" ? null : tc.slice(2);
  const need = tcVer && cmp(tcVer, goLine) > 0 ? tcVer : goLine;
  if (cmp(local, need) >= 0)
    return {
      kind: "run",
      version: local,
      why: `O'rnatilgan ${local} talab qilingan minimumdan (${need}) eski emas — o'zi ishlaydi. toolchain qatori faqat minimal tavsiya.`,
    };
  return {
    kind: "run",
    version: need,
    download: true,
    why: `O'rnatilgan ${local} yetarli emas (kerak: ${need}). go buyrug'i go${need} ni modul keshiga yuklab oladi va unga ishni topshiradi.`,
  };
}

export function ToolchainPicker() {
  const [local, setLocal] = useState<Local>("1.26.0");
  const [goLine, setGoLine] = useState<GoLine>("1.25.0");
  const [tc, setTc] = useState<TcLine>("—");
  const [env, setEnv] = useState<Env>("auto");
  const r = resolve(local, goLine, tc, env);
  const key = `${local}-${goLine}-${tc}-${env}`;

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-4 text-sm font-semibold text-zinc-200">
        Toolchain tanlash simulyatori: <code>go run .</code> qaysi Go bilan ishlaydi?
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3 text-sm">
          <Control label="Kompyuterda o'rnatilgan Go" options={["1.26.0", "1.27.4"]} value={local} onChange={(v) => setLocal(v as Local)} />
          <Control label="go.mod: go …" options={["1.25.0", "1.26.0", "1.27.4"]} value={goLine} onChange={(v) => setGoLine(v as GoLine)} />
          <Control label="go.mod: toolchain …" options={["—", "go1.27.4"]} value={tc} onChange={(v) => setTc(v as TcLine)} />
          <Control label="GOTOOLCHAIN" options={["auto", "local", "go1.25.5"]} value={env} onChange={(v) => setEnv(v as Env)} />

          <pre className="mt-4 rounded-lg border border-white/10 bg-black/60 p-3 font-mono text-xs leading-relaxed text-zinc-300">
            <span className="text-zinc-500">{"// go.mod"}</span>
            {"\n"}module example.com/app{"\n\n"}go {goLine}
            {tc !== "—" && `\n\ntoolchain ${tc}`}
          </pre>
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-2 font-mono text-xs text-zinc-400">
            <Box active>$ go run .</Box>
            <Arrow />
            <Box active={r.kind === "run" && !r.download}>go {local} (lokal)</Box>
            <Arrow dim={!(r.kind === "run" && r.download)} />
            <Box active={r.kind === "run" && !!r.download}>{r.kind === "run" && r.download ? `go${r.version}` : "boshqa toolchain"}</Box>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-4 flex-1"
            >
              <div
                className={cn(
                  "rounded-xl border p-3 font-mono text-[13px]",
                  r.kind === "error" ? "border-red-500/40 bg-red-500/10 text-red-200" : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
                )}
              >
                {r.kind === "error" ? (
                  r.message
                ) : (
                  <>
                    {r.download && <div className="text-zinc-400">go: downloading go{r.version} (linux/amd64)</div>}
                    <div>Versiya: go{r.version}</div>
                  </>
                )}
              </div>
              <p className="mt-3 text-sm text-zinc-400">{r.why}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Box({ children, active }: { children: ReactNode; active?: boolean }) {
  return (
    <motion.span
      layout
      className={cn(
        "rounded-lg border px-2 py-1.5 text-center transition-colors",
        active ? "border-go bg-go/15 text-white" : "border-dashed border-white/10 text-zinc-600",
      )}
    >
      {children}
    </motion.span>
  );
}

function Arrow({ dim }: { dim?: boolean }) {
  return <span className={cn("shrink-0", dim ? "text-zinc-700" : "text-go")}>→</span>;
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
