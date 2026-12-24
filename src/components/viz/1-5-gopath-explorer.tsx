"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";

type Node = { path: string; depth: number; legacy?: boolean; title: string; body: string; tip?: string };

/** Zamonaviy GOPATH (~/go) tuzilishi. Go 1.26 da izolyatsiyalangan GOPATH bilan tekshirilgan. */
const nodes: Node[] = [
  {
    path: "bin/",
    depth: 0,
    title: "go install qilingan dasturlar",
    body: "go install golang.org/x/tools/gopls@latest kabi buyruqlar tayyor binary'ni shu yerga yozadi (GOBIN o'rnatilmagan bo'lsa).",
    tip: "Terminalda gopls, dlv, golangci-lint kabi vositalar to'g'ridan-to'g'ri ishlashi uchun shu papkani PATH ga qo'shing. GOBIN keyingi darsda (1.6).",
  },
  {
    path: "pkg/mod/",
    depth: 0,
    title: "Modul keshi (GOMODCACHE)",
    body: "Har bir yuklab olingan modul versiyasi alohida papkada ochilgan holda turadi. Bir mashinadagi barcha loyihalar shu bitta keshdan foydalanadi.",
    tip: "Haqiqiy loyihalar bilan ishlaydigan dasturchida bu papka bir necha GB bo'lishi oddiy hol. Tozalash: go clean -modcache.",
  },
  {
    path: "github.com/google/uuid@v1.6.0/",
    depth: 1,
    title: "Ochilgan modul: yo'l@versiya",
    body: "Kompilyator import qilingan paketning manbasini aynan shu yerdan o'qiydi. Bir modulning bir nechta versiyasi yonma-yon turishi mumkin: uuid@v1.5.0, uuid@v1.6.0.",
    tip: "Fayllar va papkalar faqat o'qish uchun (-r--r--r--). Bu ataylab qilingan: kesh go.sum dagi xesh bilan tasdiqlangan, uni tahrirlash build'ni yolg'onga aylantiradi.",
  },
  {
    path: "github.com/!burnt!sushi/toml@v1.4.0/",
    depth: 1,
    title: "Katta harflar kodlanadi",
    body: "github.com/BurntSushi/toml keshda !burnt!sushi bo'lib saqlanadi: har bir katta harf o'rniga ! va kichik harf.",
    tip: "Sabab: macOS va Windows fayl tizimlari odatda katta-kichik harfni farqlamaydi. Kodlash ikki xil yozilgan yo'lning bitta papkaga tushib qolishining oldini oladi.",
  },
  {
    path: "golang.org/toolchain@v0.0.1-go1.27.4…/",
    depth: 1,
    title: "Yuklab olingan toolchain'lar",
    body: "GOTOOLCHAIN tufayli yuklab olingan Go versiyalari ham oddiy modul sifatida shu keshga tushadi (1.3 va 1.4 darslar).",
    tip: "go clean -modcache bu toolchain'larni ham o'chiradi. Keyingi safar kerak bo'lganda ular qayta yuklab olinadi.",
  },
  {
    path: "cache/download/",
    depth: 1,
    title: "Yuklangan xom fayllar",
    body: "Har bir versiya uchun @v/ papkasida: .info (versiya va vaqt), .mod (go.mod nusxasi), .zip (manba arxivi), .ziphash (xesh), list (ma'lum versiyalar).",
    tip: "Bu tuzilish GOPROXY protokoli bilan bir xil. Shuning uchun GOPROXY=file:///.../cache/download bilan internetsiz ishlash yoki keshni boshqa mashinaga ko'chirish mumkin.",
  },
  {
    path: "cache/vcs/",
    depth: 1,
    title: "Git klonlari",
    body: "GOPROXY=direct yoki GOPRIVATE modullari proxy'siz, to'g'ridan-to'g'ri git'dan olinganda repozitoriy nusxalari shu yerda saqlanadi.",
  },
  {
    path: "cache/lock",
    depth: 1,
    title: "Qulf fayli",
    body: "Bir vaqtda ishlayotgan bir nechta go buyrug'i (masalan, IDE va terminal) keshni buzmasligi uchun ishlatiladi.",
  },
  {
    path: "pkg/sumdb/",
    depth: 0,
    title: "Checksum database holati",
    body: "sum.golang.org dan oxirgi tekshirilgan holat (latest). go modul xeshlarini global, o'zgartirib bo'lmaydigan jurnal bilan solishtiradi.",
    tip: "Xavfsizlik zanjiri: go.sum → pkg/sumdb → sum.golang.org. 9-bo'limda (modullar) batafsil.",
  },
  {
    path: "src/",
    depth: 0,
    legacy: true,
    title: "Eski GOPATH rejimi: barcha manba kod",
    body: "Modullardan oldin (Go 1.11 gacha) BARCHA kod shu yerda bo'lishi shart edi: src/github.com/ali/hello. Import yo'li papka yo'lidan aniqlanardi.",
    tip: "Zamonaviy Go'da src/ kerak emas va yangi o'rnatishda umuman yaratilmaydi. Loyihalaringizni istalgan joyda saqlang: ~/code, ~/projects.",
  },
  {
    path: "pkg/linux_amd64/",
    depth: 0,
    legacy: true,
    title: "Eski rejim: kompilyatsiya qilingan paketlar (.a)",
    body: "GOPATH rejimida go install kutubxonalarni .a fayl ko'rinishida shu yerga yozardi.",
    tip: "Go 1.10 dan beri build natijalari GOCACHE (~/.cache/go-build) ga yoziladi. Hozir go install kutubxona uchun hech narsa yozmaydi.",
  },
];

export function GopathExplorer() {
  const [sel, setSel] = useState(1);
  const n = nodes[sel];
  return (
    <div className="my-6 grid gap-4 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="font-mono text-[13px]">
        <div className="mb-2 text-zinc-500">$GOPATH = /home/user/go</div>
        {nodes.map((x, i) => (
          <button
            key={x.path}
            type="button"
            onClick={() => setSel(i)}
            style={{ paddingLeft: `${0.75 + x.depth * 1.25}rem` }}
            className={cn(
              "flex w-full items-center justify-between gap-2 rounded-md py-1 pr-2 text-left transition",
              i === sel ? "bg-go/15 text-white" : x.legacy ? "text-zinc-600 hover:bg-white/5" : "text-zinc-400 hover:bg-white/5",
            )}
          >
            <span className={cn("truncate", x.legacy && "line-through decoration-zinc-600")}>
              {x.depth > 0 ? "└ " : x.path.endsWith("/") ? "▸ " : "· "}
              {x.path}
            </span>
            {x.legacy && <span className="shrink-0 rounded bg-amber-500/15 px-1.5 text-[10px] text-amber-300">eski</span>}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={n.path}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-xl border border-white/10 bg-black/40 p-4"
        >
          <div className="break-all font-mono text-xs text-go">
            {n.depth > 0 ? "$GOPATH/pkg/mod/" : "$GOPATH/"}
            {n.path}
          </div>
          <div className="mt-1 text-base font-semibold text-zinc-100">{n.title}</div>
          <p className="mt-2 text-sm text-zinc-300">{n.body}</p>
          {n.tip && <p className="mt-3 rounded-lg border-l-2 border-go bg-go/5 px-3 py-2 text-sm text-zinc-300">💡 {n.tip}</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
