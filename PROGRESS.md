# Go Academy — loyiha talablari va holat

> **Har bir session boshida shu faylni o'qing. Session oxirida "Joriy holat" va "Session jurnali" bo'limlarini yangilang.**

---

## 1. Maqsad

`../Subjects/go_full.json` dagi **558 ta mavzu** (28 bo'lim, 7 qism, Go 1.27) bo'yicha o'zbek tilidagi
interaktiv o'quv platformasi. Kursni tugatgan o'quvchi **Senior Go developer** darajasiga chiqishi kerak.

Yondashuv: **professional Go developer + tajribali o'qituvchi**. Faqat to'g'ri, ishlaydigan, zamonaviy (Go 1.27)
kod; "nima" bilan birga "nima uchun" va "qachon ishlatmaslik kerak" ham tushuntiriladi.

## 2. Asosiy qoidalar

1. **Bitta task = bitta mavzu.** Har bir sessionda faqat **1 ta** mavzu (curriculum.json'dagi bitta `id`) yoziladi,
   lekin batafsil va chuqur.
2. Mavzular **ketma-ket** yoziladi (1.1 → 1.2 → … → 28.17). Tartib o'zgarsa, sababi jurnalga yoziladi.
3. Til — **o'zbek (lotin)**. Texnik atamalar inglizcha qoldiriladi (goroutine, slice, interface…), birinchi
   uchraganda izohlanadi.
4. Har bir kod misoli **kompilyatsiya bo'ladigan va ishlaydigan** bo'lishi kerak; `output` maydonida haqiqiy natija.
   Iloji bo'lsa `go run` / `go vet` bilan tekshiriladi.
5. Mavzu boshqa mavzuga tayansa — `prerequisites` ga yoziladi va matnda havola beriladi.
6. Hali o'tilmagan tushunchani ishlatish kerak bo'lsa — qisqa izoh + "keyingi darsda batafsil" deb belgilanadi.

## 3. Har bir dars tuzilishi (majburiy shablon)

Shablon fayl: `src/content/topics/_TEMPLATE.tsx`. Bo'limlar (mavzuga mos kelmaganini qisqartirish mumkin, lekin
★ belgililari doim bo'ladi):

| # | Bo'lim | Komponent | Mazmuni |
|---|--------|-----------|---------|
| 1 ★ | Nima uchun kerak? | `Section` | Muammo / motivatsiya — bu tushunchasiz nima qiyin bo'lardi |
| 2 ★ | Hayotiy o'xshatish | `Callout type="analogy"` | Kundalik hayotdan tushunarli misol |
| 3 ★ | Nazariya (maydalab) | `Section`, `h3` | Tushuncha qismlarga bo'lib, oddiydan murakkabga |
| 4 ★ | Vizualizatsiya / animatsiya | `StepPlayer`, `Terminal`, maxsus SVG/motion | Jarayonni ko'z bilan ko'rsatish |
| 5 ★ | Kod misollari | `CodeBlock` (+`output`, `highlight`) | Kamida 3 ta: oddiy → o'rta → real loyiha |
| 6 | Under the hood | `Callout type="senior"` | Runtime/kompilyator darajasida qanday ishlaydi |
| 7 ★ | Ishlatilish o'rinlari | `UseCases` | Real loyihalarda qayerda qo'llanadi |
| 8 ★ | Best practices | `DoDont` | Yomon vs yaxshi kod, sabablari bilan |
| 9 ★ | Keng tarqalgan xatolar | `Callout type="warning/danger"` | Pitfall'lar va ulardan qochish |
| 10 | Taqqoslash | `Compare` | Boshqa tillar yoki muqobil yondashuvlar bilan |
| 11 ★ | Intervyu savollari | `Interview` | 3–6 ta savol + namunaviy javob |
| 12 ★ | Test (quiz) | `Quiz` | 4–6 ta savol, har biri izoh bilan |
| 13 ★ | Amaliy mashq | `Exercise` | 1–3 ta mashq, yechimi bilan |
| 14 ★ | Xulosa | `KeyPoints` | 5–8 ta asosiy fikr |

Sifat mezoni: o'quvchi faqat shu darsni o'qib, mavzuni **intervyuda tushuntirib bera oladigan** va
**production kodda to'g'ri qo'llay oladigan** bo'lishi kerak.

## 4. Texnik arxitektura

- **Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · `motion` (animatsiya)
  · `shiki` (server-side syntax highlight) · `lucide-react` (ikonlar).
- **Muhim:** Next.js 16 da API'lar o'zgargan (`params` — Promise, `PageProps<'/route'>` helper).
  Kod yozishdan oldin `node_modules/next/dist/docs/` ga qarang (AGENTS.md).
- **`cacheComponents: true` yoqilgan** — bunga bog'liq qoidalar:
  - `dynamicParams` ishlatib bo'lmaydi; noto'g'ri slug `notFound()` bilan ushlanadi.
  - `params` faqat `<Suspense>` ichidagi bola komponentda `await` qilinadi (sahifalarda shunday qilingan).
  - Vaqt/tasodifga bog'liq kutubxona chaqiruvlari `"use cache"` funksiyaga o'raladi (masalan `src/lib/highlight.ts` — shiki).
  - Mavzu fayllarida `Date.now()`, `Math.random()` kabi narsalarni server komponentda ishlatmang.
- **Ma'lumot:** `../Subjects/go_full.json` — manba. `npm run sync:curriculum` uni `src/data/curriculum.json` ga
  nusxalaydi. Ilova faqat `src/data/curriculum.json` ni o'qiydi.
- **Routing:**
  - `/` — bosh sahifa, o'quv yo'li
  - `/section/[id]` — bo'lim sahifasi (mavzular ro'yxati, group bo'yicha)
  - `/learn/[slug]` — dars sahifasi. Slug: `"1.10"` → `"1-10"`. Barcha 558 sahifa statik generatsiya qilinadi.
    Yozilmagan mavzu "tayyorlanmoqda" ko'rinishida chiqadi.
- **Kontent:**
  - Har bir mavzu — `src/content/topics/<slug>.tsx` (masalan `1-1.tsx`). Server komponent.
  - Fayl `export const meta: TopicMeta` va `export default function` eksport qiladi.
  - Yozilgach `src/content/registry.ts` ga bitta qator qo'shiladi: `"1-1": () => import("./topics/1-1"),`
  - Komponentlar faqat `@/components/lesson` dan import qilinadi.
  - Mavzuga xos murakkab animatsiya kerak bo'lsa: `src/components/viz/<slug>-<nom>.tsx` ("use client").
- **Komponentlar** (`src/components/lesson`): `Section`, `CodeBlock`, `Callout` (info/tip/warning/danger/senior/analogy),
  `DoDont`, `KeyPoints`, `UseCases`, `Compare`, `Quiz`, `Exercise`, `Interview`, `StepPlayer`, `Terminal`, `FadeIn`.
- **Lint:** `src/content/**` va `src/components/viz/**` da JSX matnidagi `'` ni escape qilish shart emas.
  Lekin matndagi `{` `}` ni `{"{ ... }"}` ko'rinishida yozing.
- **Dev server:** foydalanuvchi odatda `npm run dev` ni 3000-portda ochiq qoldiradi — Next bitta loyihada ikkinchi dev serverga ruxsat bermaydi, shuning uchun tekshiruvni o'sha serverda qiling (uni to'xtatmang). 3123-port boshqa loyihaniki.
- **Ichki havolalar:** matnda `<a href="/learn/...">` lint xatosi beradi — `import Link from "next/link"` va `<Link href="/learn/1-4">`.
- **JSX matnida `//`:** `<code>//go:debug</code>` lint xatosi beradi — `<code>{"//go:debug"}</code>` deb yozing.
- **Progress:** o'quvchining tugatgan mavzulari `localStorage` da (`src/lib/progress.ts`); sidebar va header'da ko'rinadi.

### Buyruqlar

```bash
cd go-academy
npm run dev               # http://localhost:3000
npm run build             # production build (558 statik sahifa)
npm run lint && npm run typecheck
npm run sync:curriculum   # Subjects/go_full.json o'zgarsa
```

### Yangi mavzu yozish tartibi (har session)

1. Shu fayldan "Keyingi mavzu" ni aniqlash.
2. `src/content/topics/_TEMPLATE.tsx` dan nusxa → `src/content/topics/<slug>.tsx`.
3. Kontentni yozish (3-bo'limdagi shablon bo'yicha). Go kodlarini iloji bo'lsa `go run` bilan tekshirish.
4. `registry.ts` ga qo'shish.
5. `npm run typecheck && npm run lint` (kerak bo'lsa `npm run build`).
6. Shu fayldagi **Joriy holat** va **Session jurnali** ni yangilash.

---

## 5. Joriy holat

| Ko'rsatkich | Qiymat |
|-------------|--------|
| Tayyor mavzular | **14 / 558** |
| Oxirgi yozilgan mavzu | 1.14 — Izohlar |
| **Keyingi mavzu** | **1.15 — Doc comments** (`src/content/topics/1-15.tsx`) |
| Joriy qism / bo'lim | 1-qism "Til asoslari" → 1-bo'lim "Kirish va muhit" (14/19) |

### Qismlar bo'yicha progress

| Qism | Bo'limlar | Mavzular | Tayyor |
|------|-----------|----------|--------|
| 1. Til asoslari | 1–7 | 112 | 14 |
| 2. Murakkab turlar | 8–15 | 95 | 0 |
| 3. Concurrency | 16–18 | 56 | 0 |
| 4. Runtime va ichki tuzilish | 19–20 | 45 | 0 |
| 5. Standart kutubxona | 21–22 | 92 | 0 |
| 6. Vositalar va sifat | 23–24 | 69 | 0 |
| 7. Backend amaliyoti | 25–28 | 89 | 0 |

## 6. Session jurnali

| # | Sana | Bajarilgan ish | Izoh |
|---|------|----------------|------|
| 1 | 2026-12-23 | Setup: Next.js 16 + TS loyiha, curriculum ma'lumot qatlami, layout (sidebar, qidiruv, progress, TOC), dars komponentlari kutubxonasi, 558 ta statik dars sahifasi, PROGRESS.md | Kontent hali yo'q |
| 2 | 2026-12-23 | **1.1 Go tarixi va falsafasi** — 15 bo'lim; viz: `1-1-timeline` (interaktiv tarix), `1-1-concurrency-race` (ketma-ket vs goroutine), `1-1-go-dna` (ildizlar), `1-1-proverbs` (aylanuvchi kartalar) | 7 ta Go misoli Go 1.26 da `go run`/`go vet` bilan tekshirildi. Kontent fayllarida `react/no-unescaped-entities` o'chirildi (o', g' uchun) |
| 3 | 2026-12-23 | **1.2 Go 1 moslik va'dasi** — 15 bo'lim; viz: `1-2-version-runner` (bir kod turli versiyalarda), `1-2-godebug-resolver` (GODEBUG qatlamlari simulyatori) | Barcha holatlar Go 1.26 da tekshirildi: loopvar (go 1.21 vs 1.22), panicnil 4 qatlam ustuvorligi (`//go:debug` > go.mod godebug), kalitsiz literal sinishi, embedding ambiguous selector, forward compat xatosi. Topilma: vet `image/color.RGBA` uchun ogohlantirmaydi (istisno ro'yxati); `x509sha1` Go 1.24 da olib tashlangan |
| 4 | 2026-12-23 | **1.3 Go'ni o'rnatish** — 16 bo'lim (distributiv tuzilishi, 3 OS bo'yicha o'rnatish, tekshirish, yangilash/o'chirish, golang.org/dl, GOTOOLCHAIN asoslari, CI/Docker); viz: `1-3-toolchain-picker` (go.mod go/toolchain + GOTOOLCHAIN → qaysi toolchain ishlaydi) | Go 1.26.0 + keshdagi 1.25.5/1.27.4 toolchain'larda tekshirildi: auto/local/goX.Y.Z xatti-harakati va xato matnlari, toolchain qatori faqat minimum. Topilmalar: `go run` bolaga `$GOROOT/bin` ni PATH boshiga qo'shadi; Go 1.25+ distributivida pprof/trace/nm yo'q (talab bo'yicha quriladi); `go mod init` yozadigan `go` qatori toolchain'ga bog'liq (1.26.0 → `go 1.25.0`, 1.27.4 → `go 1.27.4`). GOROOT/GOPATH/GOBIN/go env faqat qisqa eslatildi — 1.4–1.7 da batafsil |
| 5 | 2026-12-23 | **1.4 GOROOT** — 14 bo'lim (GOROOT ta'rifi, GOROOT/GOPATH/GOMODCACHE/GOBIN/GOTOOLDIR farqi, findGOROOT algoritmi, har bir toolchain'ning o'z GOROOT'i, runtime.GOROOT() deprecated, -trimpath, time/tzdata); viz: `1-4-goroot-resolver` (5 senariy: oddiy, symlink, ko'chirilgan, GOROOT=/nope, versiya nomuvofiqligi), `1-4-goroot-explorer` (GOROOT papkalari bo'ylab interaktiv) | Algoritm `src/cmd/go/internal/cfg/cfg.go` dan o'qildi (env tekshiruvsiz → exe/../.. da `pkg/tool` → symlink → build yo'li). Go 1.26 da tekshirildi: ko'chirilgan nusxa ishlaydi; `GOROOT=/nope` → cannot find GOROOT; `GOROOT=/tmp` → `package fmt is not in std`; boshqa versiya GOROOT → `compile: version ... does not match`; GOPATH=GOROOT ogohlantirishi; -trimpath bilan `runtime.GOROOT()`="" va stack trace'da qisqa yo'llar; bwrap'da (scratch o'xshash) tzdata'siz `unknown time zone`, `-tags timetzdata` bilan ishlaydi. Misollardagi ba'zi yo'llar (`/opt/go`, `/home/ci-runner`) scratchpad yo'llari o'rniga qo'yilgan |
| 6 | 2026-12-24 | **1.5 GOPATH** — 15 bo'lim (standart qiymat, GOPATH evolyutsiyasi StepPlayer'da 1.0→1.22, GOPATH rejimi vs modul rejimi, bugungi ~/go tuzilishi, read-only modul keshi va `go clean -modcache`, ro'yxat GOPATH, CI/Docker keshlash, eski loyihani migratsiya); viz: `1-5-gopath-explorer` (~/go papkalari, eski src/pkg belgilangan), `1-5-import-resolver` (import GOPATH rejimi / ro'yxat / topilmadi / modul rejimida qanday hal qilinadi) | Izolyatsiyalangan GOPATH'larda Go 1.26 (+1.27.4) da tekshirildi: nisbiy GOPATH xatosi; HOME yo'q → `module cache not found`; ro'yxatda faqat birinchi element (GOMODCACHE, go install); kesh fayllari `-r--r--r--`, `rm -rf` Permission denied; `-modcacherw` faqat papkalarni yoziladigan qoldiradi (fayllar baribir r--); `cache/download/@v` tarkibi; `!burnt!sushi` kodlash; `GO111MODULE=off` 1.27 da ham ishlaydi, `go get` esa yo'q; `go mod init` GOPATH/src ichida yo'lni o'zi aniqlaydi; `build.Default.GOPATH` `go env -w` ni ko'rmaydi. Topilma: `go help gopath` “~/go da distributiv bo'lsa GOPATH bo'sh” deydi, lekin rasmiy go binary -trimpath bilan yig'ilgani uchun `runtime.GOROOT()` bo'sh va tekshiruv ishlamaydi (HOME=/usr/local → GOPATH=/usr/local/go + ogohlantirish). Misollarda `/home/user01` → `/home/user` |
| 7 | 2026-12-24 | **1.6 GOBIN** — 15 bo'lim (standart qiymat, go build/install/run farqi, go install ichkarida StepPlayer, binary nomi qoidalari, @version vs lokal, PATH va soyada qolish, build info / `go version -m`, Go 1.24 `tool` direktivasi, cross-compile cheklovi); viz: `1-6-install-target` (GOBIN × GOPATH × platforma × paket → binary yo'li yoki xato) | Go 1.26 da tekshirildi: GOBIN bo'sh → birinchi GOPATH/bin; nisbiy GOBIN → `GOBIN must be an absolute path` (`go env -w` esa tekshirmay saqlaydi); `/v2` modul → `tool` nomi; kutubxona uchun go install jim; GOBIN'siz cross → `bin/windows_amd64/hello.exe`, GOBIN bilan → `cannot install cross-compiled binaries`; modul tashqarisida versiyasiz → `requires a version`; `not a main package`; replace'li modul @version bilan rad etiladi (lokal file:// GOPROXY bilan sinaldi); Go 1.24+ VCS versiya (`v1.3.0`, `+dirty`, tegsiz pseudo-versiya); `go get -tool`, `go tool`, `go install tool`, `@none`; GOTOOLCHAIN=go1.27.4 bilan o'rnatilgan binary go1.27.4 ko'rsatadi. golangci-lint/mockgen versiyalari misol sifatida (v2.1.6, v0.5.0) — tekshirilmagan |
| 8 | 2026-12-24 | **1.7 go env** — 16 bo'lim (o'qish: hammasi / nom / -json / -changed; -w/-u va GOENV fayli; 4 qatlamli ustuvorlik; -w validatsiyasi jadvali; o'zgaruvchilar xaritasi; hisoblangan GOMOD; CI/korporativ sozlash; go'ni GOFLAGS/GOROOT bilan “o'ldirish” va tiklash); viz: `1-7-env-layers` (o'zgaruvchi × qatlamlar × GOENV=off → qaysi qiymat yutadi) | Izolyatsiyalangan HOME bilan Go 1.26 da tekshirildi: 46 ta o'zgaruvchi (1.27.4 da +GOPACKAGESDRIVER = 47); noma'lum nomni o'qish → bo'sh qator, `-w` → `unknown go command variable`; `cannot be modified` (GOMOD, GOVERSION, GOTOOLDIR, GOHOSTOS), `GOENV can only be set using the OS environment`; env bor bo'lsa `-w` ogohlantirishi; `-w GOFLAGS=mod=mod` → hatto `go version` yiqiladi, `go env` ishlaydi (`go env -u GOFLAGS` bilan tiklanadi); `-w GOROOT=/x` → `go env -u` ham yiqiladi, `GOROOT=... go env -u GOROOT` bilan tiklanadi; GOPRIVATE → GONOPROXY/GONOSUMDB. **Topilma:** go uchun bo'sh env = o'rnatilmagan (`cfg.Getenv`: `val != ""`), shuning uchun `GOFLAGS= go build` fayldagi qiymatni bekor qilmaydi; GONOPROXY hisoblangan bo'lsa ham `-changed` da chiqmaydi |
| 9 | 2026-12-24 | **1.8 package main** — 15 bo'lim (package qatori, import yo'li / paket nomi / papka nomi, kutubxona vs main jadvali, bitta papka — bitta paket, binary nomi, package main'dan jarayongacha StepPlayer (linkname main_main → runtime.main → init → main.main), cmd/ tuzilishi + yupqa main + run() + test, `//go:build ignore` skriptlar); viz: `1-8-package-checker` (main.go/greet.go/gen.go package qatorlari → go build/go run natijasi) | Go 1.26 da tekshirildi: `function main is undeclared` (linker, vet jim); `is not a main package` (kutubxona va `package Main`); `found packages A (x.go) and B (y.go)` — fayllar nom bo'yicha tartiblanadi (viz shunga moslandi); `is a program, not an importable package`; `go run main.go` → `undefined`; `main redeclared` + `other declaration`; gen.go ignore'siz → dastur gen'ni ishga tushiradi; `go build -o out` kutubxonada ar arxiv yozadi; `-o x ./cmd/...` → `cannot write multiple packages to non-directory`; `go build main.go` → binary `main`; greeter loyihasi `go test`/`go doc` bilan. runtime/proc.go dan `//go:linkname main_main main.main` o'qildi |
| 10 | 2026-12-24 | **1.9 func main()** — 15 bo'lim (imzo qoidalari, main — oddiy funksiya, init tartibi, main qaytganda goroutine'lar, WaitGroup.Go, dastur tugashining 8 yo'li jadvali, exit kodlar, run() bilan defer'larni saqlash, graceful shutdown server, runtime.main ichi, signallar); viz: `1-9-exit-paths` (8 ta tugash yo'li → defer / chiqish / exit kod) | Go 1.26 da tekshirildi: `func main must have no arguments and no return values`, `no type parameters`; main qaytganda goroutine chiqmaydi; os.Exit(3) defer'siz; panic → defer + exit 2; log.Fatal → 1; `select {}` → all goroutines asleep, 2; Goexit → defer + `no goroutines (main called runtime.Goexit)`; boshqa goroutine panic → main defer yo'q; os.Exit(256) → 0; SIGINT ushlanmasa → signal 2 (130), defer yo'q; **SIGINT e'tiborsiz qilingan muhitda (bash background / trap) Go ham e'tiborsiz qoldiradi** — tajribada sinov shu sabab osilib qoldi; graceful server SIGINT'da ochiq so'rovni tugatib exit 0, band port → exit 1; mashq yechimlari (downloader, worker) ishga tushirildi |
| 11 | 2026-12-24 | **1.10 import** — 16 bo'lim (sintaksis, import yo'li vs paket nomi, fayl darajasidagi ko'rinish, ishlatilmagan import, alias / blank / dot, internal qoidasi, import sikli, qatlamli loyiha va init bir marta, gofmt vs goimports guruhlari, siklni interfeys bilan buzish, import hal qilish va Go 1.21+ init tartibi); viz: `1-10-import-graph` (4 paketli graf, bog'liqlik qo'shish → init tartibi animatsiyasi yoki sikl xatosi) | Go 1.26 da tekshirildi: `imported and not used` / `imported as str and not used`; `fmt redeclared`; `rand redeclared` (crypto/rand vs math/rand/v2) va alias yechimi (crand.Text); `name indexFunc not exported`; ikkinchi faylda `undefined: fmt`; relative import xatolari; funksiya ichida import → syntax error; sikl xabari (yo'li bilan); internal — boshqa modul (replace bilan ham) va qardosh papka rad etiladi; image/png blank import (unknown format → png); dot import va `already declared through dot-import`; gofmt faqat guruh ichida saralaydi; init tartibi config→api→db→main (sorted-path qoidasi bilan mos, viz algoritmi shunga asoslangan); siklni buzish yechimi va `GODEBUG=inittrace=1` ishga tushirildi. Eslatma: scratchpad'da `rm -rf $VAR` xavfsizlik tekshiruvi tomonidan bloklanadi — yangi papka nomlari ishlatildi |
| 12 | 2026-12-24 | **1.11 go run** — 14 bo'lim (sintaksis: go bayroqlari → paket → dastur argumentlari, go run = build + exec, vaqtinchalik va keshlangan binary, exit kod mapping, fayllar ro'yxati, foydali bayroqlar -race/-tags/-C/-ldflags/-exec/-x/-n/-work, loyiha skriptlari, @version, signallar, Docker'da go run emas); viz: `1-11-run-pipeline` (6 preset buyruq rangli ajratilgan, kesh va exit tanlovi → 5 qadamli pipeline) | Go 1.26 da tekshirildi: birinchi run `os.Args[0]`=`/tmp/go-build…/b001/exe/app`, keyingisi `$GOCACHE/xx/<hash>-d/app` (Go 1.24+ binary keshi); keshsiz 2.41s vs keshli 0.03s; os.Exit(3) → `exit status 3` + go run 1; panic → `exit status 2` + 1; -race race topsa go run 1 (binary o'zi 66); `cannot run *_test.go files`; modulsiz `go run hello.go` ishlaydi, `go run .` → go.mod not found; `-C`, `-tags debug`, `-exec echo`, `rsc.io/hello@v1.0.0`; seed mashqi ishga tushirildi. **Topilma:** cmd/go `signalsToIgnore` = SIGINT, SIGQUIT — faqat go run'ga SIGINT → bolaga yetmaydi, go kutadi; guruhga (Ctrl+C) → bola oladi (exit status 4); **SIGTERM faqat go run'ga → go darhol o'ladi, bola yetim qoladi va signal olmaydi** (Docker PID 1 senariysi). Hodisa: tajribada `go clean -cache` foydalanuvchining haqiqiy `~/.cache/go-build` ni tozaladi (faqat kesh) — keyin izolyatsiyalangan GOCACHE ishlatildi. govulncheck chiqishi tekshirilmagan (umumiy tavsif berildi) |
| 13 | 2026-12-24 | **1.12 go build** — 14 bo'lim (nom va -o qoidalari, ko'p paket / kutubxona, build keshi, cgo va statik bog'lash, cross-compile, bayroqlar jadvali, -X tuzog'i, build info + VCS versiya, --version misoli, Makefile release, production Dockerfile, go build -x ichi, takrorlanuvchanlik, GOAMD64); viz: `1-12-build-lab` (paket × -o × platforma × bayroqlar × net → fayllar, o'lchangan hajm, bog'lanish yoki aniq xato) | Go 1.26 da tekshirildi: `go build` → modul oxirgi elementi (shop), `./cmd/api` → api; `-o bin/ ./cmd/...`; `cannot write multiple packages to non-directory`; `./...` va kutubxona hech narsa yozmaydi; **`-o bin/ ./internal/greet` → `go: no main packages to build`**; kutubxona `-o fayl` → ar arxiv; Windows `-o bin/app` → .exe qo'shilmaydi, `-o dir/` da qo'shiladi; `build output "tool" already exists and is a directory`; hajmlar (2473188 / -s -w 1638562 / race 3118071, windows/darwin ham); net + cgo → dinamik (libc), CGO_ENABLED=0 va `-tags netgo` → statik; `-race requires cgo` (CGO_ENABLED=0 va cross); `-X main.Version` jim e'tiborsiz; keshsiz 2.47s / keshli 0.04s, 64 compile; izoh o'zgarishi → faqat greet qayta kompilyatsiya (`-v`); `-trimpath` ikki build bir xil sha256; Go 1.24+ git tegidan `mod v1.2.0`, `+dirty`; `-json` chiqishi; `-x`: `link -o $WORK/b001/exe/a.out` → mv; GOAMD64=v3 build info'da; `--version` misoli, release.sh va Makefile ishga tushirildi. **Topilmalar:** git yo'q PATH'da Go 1.26 xato bermaydi, vcs.* yozilmaydi; `vcs.modified` kuzatilmagan fayllarni ham hisobga oladi, `git describe --dirty` esa yo'q |
| 14 | 2026-12-24 | **1.13 go install** — 15 bo'lim (1.6 bilan takrorlanmaslik uchun fokus: ikki rejim — pkg@version va modul ichida, bog'liqliklar vositaning go.mod'idan, versiya so'rovlari jadvali, prerelease / retract / pseudo-versiya, bir nechta paket qoidasi, toolchain almashishi, checksum va GOPRIVATE, go get → go install, modul ichida versiya go.mod'dan, gobin-update dasturi, under the hood qadamlar); viz: `1-13-version-resolver` (6 so'rov × 5 versiya, filtr qadamlari animatsiyasi) | Go 1.26 da tekshirildi (real proxy + lokal `file://` proxy, example.com/devtools v1.0.0…v1.3.0-rc.1, v1.2.1 da `retract v1.2.0`): rsc.io/hello@latest → quote v1.5.1 (latest v1.5.2); quote@latest v1.5.2 (v1.5.3-pre1 bor); x/example/hello@latest, @hash, @master → pseudo-versiya; `all arguments must refer to packages in the same module at the same version`; @upgrade ishlaydi, @patch → `no existing version is required`; @v1/@v1.2/`>v1.1.0` → v1.2.1, `<v1.2.1`/`<=v1.2.0` → v1.1.0 (retract o'tkaziladi); **aniq @v1.2.0 retract bo'lsa ham ogohlantirishsiz o'rnatiladi**; `cmd/...@v` wildcard; `requires go >= 1.27.4 (… GOTOOLCHAIN=local)`, auto → go1.27.4 yuklab binary go1.27.4 bilan (toolchain lokal symlink proxy orqali); **toolchain GOSUMDB=off bilan yuklanmaydi**; replace xato matni; mavjud bo'lmagan yo'l → direct git `could not read Username`; `go get` modul tashqarisida xabari; modul ichida versiyasiz → `no required module provides package`, go.mod versiyasi, @latest go.mod'ni o'zgartirmaydi; `go install -n` mkdir+mv; gobin-update ishga tushirildi; gopls@latest = v0.25.0 |
| 15 | 2026-12-24 | **1.14 Izohlar** — 15 bo'lim (izohning 3 o'quvchisi, // va /* */, 4 sintaksis qoidasi, binary'ga ta'siri, doc comment asoslari + money paketi + go doc, Deprecated:/BUG(), direktivalar jadvali, joylashuv xatolari, Code generated belgisi, //line, under the hood: lexer/pragma/go/ast/go/doc/comment/build ID); viz: `1-14-comment-readers` (izohlar xaritasi — kim o'qiydi + gofmt oldin/keyin) | Go 1.26 da tekshirildi: ichma-ich `/* */` → syntax error; `1/**/+/**/2`=3; satr ichida izoh yo'q; **ko'p qatorli `/* */` yangi qator kabi → `+5 (untyped int constant 5) is not used`**; `//line generated.y:42` xato pozitsiyasini o'zgartiradi; go doc chiqishi ([Nom] havolalar matnda oddiy so'z, Deprecated, BUG bo'limi); ikki faylda paket izohi → go doc ikkalasini yopishtiradi; gofmt: surilgan `*` → `//   - ` + bo'sh qator, kod bloki → tab, direktiva bo'sh izoh qatori bilan ajratiladi, `//Get` → `// Get`, `//nolint:` ga tegmaydi, surilmagan `* x` ro'yxat emas; `// go:generate` jim e'tiborsiz; package'dan keyingi `//go:build` → vet `misplaced //go:build comment`, compile `misplaced compiler directive`; `//go:noinline` -gcflags=-m da; ast.IsGenerated (nuqtasiz / package'dan keyin / kichik harf → false); **izoh qo'shilgan binary: hajm bir xil, 56 bayt farq = build ID (content ID bir xil); qator siljisa ko'p bayt farq**; doccheck mashqi ishga tushirildi. Eslatma: 1.15 Doc comments alohida mavzu — 1.14 da asoslar, 1.15 da to'liq sintaksis, Example funksiyalari, doc.go, pkgsite (1.14 dan havola qo'yilgan) |
