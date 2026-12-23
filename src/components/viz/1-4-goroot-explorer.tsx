"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";

type Node = { path: string; depth: number; size?: string; title: string; body: string; tip?: string };

/** GOROOT tuzilishi (Go 1.26, linux/amd64). Hajmlar `du -sh` bilan o'lchangan. */
const nodes: Node[] = [
  { path: "bin/", depth: 0, title: "Foydalanuvchi buyruqlari", body: "Faqat ikkita fayl: go va gofmt. PATH ga aynan shu papka qo'shiladi.", tip: "Boshqa hech narsa bu yerga qo'yilmaydi. O'zingiz o'rnatgan vositalar (gopls, dlv) GOBIN ga (~/go/bin) tushadi." },
  { path: "pkg/tool/linux_amd64/", depth: 0, size: "65M", title: "Ichki vositalar (GOTOOLDIR)", body: "compile, link, asm, cgo, cover, vet, fix, preprofile. go buyrug'i ularni o'zi chaqiradi. go env GOTOOLDIR shu yo'lni ko'rsatadi.", tip: "go o'z GOROOT'ini aynan shu pkg/tool papkasi borligiga qarab taniydi. pprof, trace, nm Go 1.25 dan beri bu yerda yo'q: go tool ularni talab bo'yicha quradi." },
  { path: "pkg/include/", depth: 0, title: "Assembler sarlavhalari", body: "Go assembler (.s) fayllari uchun textflag.h, funcdata.h. Faqat assembly yozganda kerak bo'ladi." },
  { path: "src/", depth: 0, size: "156M", title: "Standart kutubxona va toolchain manbasi", body: "Distributivning eng katta qismi. Har bir import \"fmt\" aslida $GOROOT/src/fmt papkasi.", tip: "Go 1.20 dan beri oldindan kompilyatsiya qilingan stdlib (.a fayllar) distributivda yo'q: stdlib ham sizning kodingiz kabi manbadan build keshiga kompilyatsiya qilinadi." },
  { path: "src/fmt, src/net/http, …", depth: 1, title: "Standart paketlar", body: "go list std hozir 362 ta paketni ko'rsatadi. Ularning hammasini o'qish, debugger bilan ichiga kirish mumkin.", tip: "IDE'da Println ustida “Go to Definition” bossangiz, aynan shu yerga tushasiz." },
  { path: "src/runtime/", depth: 1, title: "Runtime", body: "Scheduler, garbage collector, map va channel implementatsiyasi. Har bir Go binary ichiga kiradi. 4-qismda shu kodni o'qiymiz." },
  { path: "src/cmd/", depth: 1, title: "Toolchain manbasi", body: "go, compile, link, gofmt va boshqa vositalarning manbasi. Go o'zi Go'da yozilgan (2015-yildan, Go 1.5)." },
  { path: "src/internal/, src/vendor/", depth: 1, title: "Faqat stdlib uchun", body: "internal paketlarni tashqaridan import qilib bo'lmaydi. vendor/ ichida golang.org/x/crypto, net, sys, text nusxalari bor: stdlib ularga tayanadi." },
  { path: "lib/time/zoneinfo.zip", depth: 0, title: "Vaqt zonalari bazasi", body: "time.LoadLocation tizimda zona bazasi topmasa, shu faylga murojaat qiladi.", tip: "Production konteynerda GOROOT yo'q! Shuning uchun scratch/distroless image'larda import _ \"time/tzdata\" kerak bo'ladi." },
  { path: "lib/wasm/", depth: 0, title: "WebAssembly yordamchilari", body: "wasm_exec.js va Node uchun ishga tushirgich. Go 1.24 da misc/wasm dan shu yerga ko'chirildi." },
  { path: "api/", depth: 0, size: "8.7M", title: "Moslik va'dasining “daftari”", body: "go1.txt, go1.1.txt … har bir relizda qo'shilgan har bir eksport qilingan API ro'yxati.", tip: "Go jamoasi CI'da bu fayllarni tekshiradi: ro'yxatdan biror narsa yo'qolsa, build to'xtaydi. 1.2-darsdagi va'da shunday nazorat qilinadi." },
  { path: "test/", depth: 0, size: "20M", title: "Kompilyator testlari", body: "Til spetsifikatsiyasining chekka holatlarini tekshiruvchi minglab kichik dasturlar. Til qoidasiga shubha qilsangiz, misol shu yerdan topiladi." },
  { path: "go.env", depth: 0, title: "Standart sozlamalar", body: "GOPROXY=https://proxy.golang.org,direct, GOSUMDB=sum.golang.org, GOTOOLCHAIN=auto.", tip: "Ustuvorlik: muhit o'zgaruvchisi > go env -w (foydalanuvchi go/env fayli) > $GOROOT/go.env. Bu faylni tahrirlamang, Go yangilanganda o'chib ketadi." },
  { path: "VERSION", depth: 0, title: "Versiya", body: "Birinchi qatorda go1.26.0, ikkinchisida reliz vaqti. go version shu yerdan emas, binary ichidan o'qiydi." },
];

export function GorootExplorer() {
  const [sel, setSel] = useState(3);
  const n = nodes[sel];
  return (
    <div className="my-6 grid gap-4 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="font-mono text-[13px]">
        <div className="mb-2 text-zinc-500">$GOROOT = /usr/local/go</div>
        {nodes.map((x, i) => (
          <button
            key={x.path}
            type="button"
            onClick={() => setSel(i)}
            style={{ paddingLeft: `${0.75 + x.depth * 1.25}rem` }}
            className={cn(
              "flex w-full items-center justify-between rounded-md py-1 pr-2 text-left transition",
              i === sel ? "bg-go/15 text-white" : "text-zinc-400 hover:bg-white/5",
            )}
          >
            <span>
              {x.depth > 0 ? "└ " : x.path.endsWith("/") ? "▸ " : "· "}
              {x.path}
            </span>
            {x.size && <span className="text-[11px] text-zinc-600">{x.size}</span>}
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
          <div className="font-mono text-xs text-go">$GOROOT/{n.path}</div>
          <div className="mt-1 text-base font-semibold text-zinc-100">{n.title}</div>
          <p className="mt-2 text-sm text-zinc-300">{n.body}</p>
          {n.tip && <p className="mt-3 rounded-lg border-l-2 border-go bg-go/5 px-3 py-2 text-sm text-zinc-300">💡 {n.tip}</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
