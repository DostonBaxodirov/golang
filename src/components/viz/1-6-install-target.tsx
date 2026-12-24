"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * `go install` binary'ni qayerga va qanday nom bilan yozishini hisoblaydi.
 * Barcha qoidalar va xato matnlari Go 1.26 da tekshirilgan.
 */
const gobins = [
  { key: "", label: "o'rnatilmagan" },
  { key: "/home/user/bin", label: "/home/user/bin" },
  { key: "bin", label: "bin (nisbiy)" },
] as const;

const gopaths = [
  { key: "/home/user/go", label: "standart (~/go)" },
  { key: "/work:/home/user/go", label: "/work:/home/user/go" },
] as const;

const targets = [
  { key: "native", label: "linux/amd64 (o'z mashinam)" },
  { key: "windows", label: "GOOS=windows" },
  { key: "arm64", label: "GOARCH=arm64" },
] as const;

const pkgs = [
  { key: "example.com/tool/v2", label: "modul ildizi: example.com/tool/v2", name: "tool", main: true, note: "Oxirgi element /v2 — major versiya qo'shimchasi, shuning uchun nom undan oldingi elementdan olinadi." },
  { key: "./cmd/api", label: "./cmd/api", name: "api", main: true, note: "Nom = paket yo'lining oxirgi elementi." },
  { key: "golang.org/x/tools/gopls@latest", label: "golang.org/x/tools/gopls@latest", name: "gopls", main: true, note: "@version bilan: joriy go.mod e'tiborga olinmaydi, istalgan papkadan ishlaydi." },
  { key: "./internal/db", label: "./internal/db (kutubxona)", name: "", main: false, note: "" },
] as const;

type Result = { ok: boolean; path?: string; text: string; note: string };

function compute(gobin: string, gopath: string, target: string, pkg: (typeof pkgs)[number]): Result {
  if (!pkg.main) {
    return {
      ok: true,
      text: "hech narsa yozilmaydi",
      note: "Kutubxona paketi uchun go install faqat kompilyatsiya qilib, natijani build keshiga (GOCACHE) qo'yadi. Go 1.20 dan beri .a fayllar GOPATH/pkg ga yozilmaydi. Xato ham, ogohlantirish ham chiqmaydi.",
    };
  }
  if (gobin === "bin") {
    return { ok: false, text: "cannot install, GOBIN must be an absolute path", note: "go env -w GOBIN=bin buni qabul qiladi (tekshirmaydi), lekin go install yiqiladi. Faqat to'liq yo'l." };
  }
  const cross = target !== "native";
  if (gobin && cross) {
    return {
      ok: false,
      text: "go: cannot install cross-compiled binaries when GOBIN is set",
      note: "GOBIN bitta papka: boshqa platforma binary'si u yerda mahalliy dasturlar bilan aralashib ketardi. Cross-compile uchun go build -o ishlating.",
    };
  }
  const first = gopath.split(":")[0];
  let dir = gobin || `${first}/bin`;
  if (cross) dir += target === "windows" ? "/windows_amd64" : "/linux_arm64";
  const file = pkg.name + (target === "windows" ? ".exe" : "");
  const notes: string[] = [pkg.note];
  if (!gobin) notes.push(gopath.includes(":") ? "GOBIN yo'q → GOPATH ro'yxatining BIRINCHI elementi + /bin." : "GOBIN yo'q → $GOPATH/bin.");
  if (cross) notes.push("Boshqa platforma binary'si GOOS_GOARCH papkasiga ajratiladi, PATH dagi dasturlarni buzmaslik uchun.");
  if (target === "windows") notes.push("Windows uchun .exe qo'shiladi.");
  return { ok: true, path: `${dir}/${file}`, text: `${dir}/${file}`, note: notes.join(" ") };
}

function Choice<T extends string>({
  title,
  items,
  value,
  onChange,
}: {
  title: string;
  items: readonly { key: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <div className="mb-1.5 text-xs uppercase tracking-wide text-zinc-500">{title}</div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((x) => (
          <button
            key={x.key || "empty"}
            type="button"
            onClick={() => onChange(x.key)}
            className={cn(
              "rounded-lg border px-2.5 py-1 font-mono text-[11px] transition",
              x.key === value ? "border-go bg-go text-black" : "border-white/10 text-zinc-400 hover:bg-white/5",
            )}
          >
            {x.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function InstallTarget() {
  const [gobin, setGobin] = useState<(typeof gobins)[number]["key"]>("");
  const [gopath, setGopath] = useState<(typeof gopaths)[number]["key"]>("/home/user/go");
  const [target, setTarget] = useState<(typeof targets)[number]["key"]>("native");
  const [pkgKey, setPkgKey] = useState<(typeof pkgs)[number]["key"]>("example.com/tool/v2");
  const pkg = pkgs.find((p) => p.key === pkgKey) ?? pkgs[0];
  const r = compute(gobin, gopath, target, pkg);

  const envPrefix = [
    gobin && `GOBIN=${gobin}`,
    gopath !== "/home/user/go" && `GOPATH=${gopath}`,
    target === "windows" && "GOOS=windows",
    target === "arm64" && "GOARCH=arm64",
  ]
    .filter(Boolean)
    .join(" ");
  const arg = pkg.key.startsWith("./") || pkg.key.includes("@") ? pkg.key : ".";

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-4 text-sm font-semibold text-zinc-200">
        <code>go install</code> binary'ni qayerga yozadi?
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice title="GOBIN" items={gobins} value={gobin} onChange={setGobin} />
        <Choice title="GOPATH" items={gopaths} value={gopath} onChange={setGopath} />
        <Choice title="Maqsad platforma" items={targets} value={target} onChange={setTarget} />
        <Choice title="Paket" items={pkgs} value={pkgKey} onChange={setPkgKey} />
      </div>

      <div className="mt-5 rounded-lg border border-white/10 bg-black/60 px-3 py-2 font-mono text-xs text-zinc-300">
        <span className="text-go">$</span> {envPrefix && <span className="text-amber-300">{envPrefix} </span>}go install {arg}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${gobin}|${gopath}|${target}|${pkgKey}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className={cn("mt-3 rounded-xl border p-3", r.ok ? "border-emerald-500/40 bg-emerald-500/10" : "border-red-500/40 bg-red-500/10")}
        >
          <div className={cn("break-all font-mono text-[13px]", r.ok ? "text-emerald-200" : "text-red-200")}>
            {r.path ? `→ ${r.text}` : r.text}
          </div>
          <p className="mt-1 text-sm text-zinc-400">{r.note}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
