import {
  Callout,
  CodeBlock,
  Compare,
  DoDont,
  Exercise,
  Interview,
  KeyPoints,
  Quiz,
  Section,
  Terminal,
  UseCases,
} from "@/components/lesson";
import { BuildLab } from "@/components/viz/1-12-build-lab";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.12",
  summary:
    "go build — Go kodini bitta mustaqil binary'ga aylantirish: binary nomi va -o qoidalari, bir nechta paket, build keshi, cross-compile (GOOS/GOARCH), cgo va statik bog'lash, -ldflags (-s -w, -X), -trimpath, build info va VCS versiyasi, production build retsepti.",
  level: "boshlang'ich",
  minutes: 35,
  prerequisites: ["1-6", "1-8", "1-11"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          <Link href="/learn/1-11">1.11</Link> darsda <code>go run</code> ishlab chiqish uchun qulay ekanini, lekin
          production uchun yaramasligini ko'rdik. Serverga, konteynerga yoki foydalanuvchiga <strong>binary</strong> boradi,
          uni esa <code>go build</code> yasaydi. Go'ning eng katta amaliy afzalliklaridan biri aynan shu: natija —{" "}
          <strong>bitta fayl</strong>. Unga interpretator, virtual mashina yoki <code>node_modules</code> kerak emas.
        </p>
        <p>Lekin “shunchaki go build” ortida ko'p savollar bor:</p>
        <ul>
          <li>Binary nega <code>shop</code> deb nomlandi? <code>go build ./...</code> nega hech narsa yaratmadi?</li>
          <li>Linux'da yig'ilgan binary <code>scratch</code> image'da nega “not found” deydi?</li>
          <li>Mac'da turib Windows yoki ARM server uchun qanday build qilinadi?</li>
          <li>
            <code>myapp --version</code> qaysi commit'dan yig'ilganini qanday ko'rsatadi?
          </li>
          <li>Binary'ni qanday kichraytirish va takrorlanuvchan qilish mumkin?</li>
        </ul>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>binary nomi va joyini oldindan aytib bera olasiz (<code>-o</code>, papka, ko'p paket);</li>
            <li>build keshi qanday ishlashini va nega ikkinchi build tez ekanini bilasiz;</li>
            <li>istalgan OS/arxitektura uchun cross-compile qilasiz va cgo tuzog'iga tushmaysiz;</li>
            <li>versiya, commit va build vaqtini binary'ga joylaysiz;</li>
            <li>production uchun to'g'ri build buyrug'ini yozasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Non zavodi">
          <p>
            Manba kod — un, suv, xamirturush. <code>go build</code> — non zavodi: hammasini aralashtiradi, pishiradi va{" "}
            <strong>qadoqlangan non</strong> chiqaradi. Xaridorga zavod ham, retsept ham kerak emas — faqat non (binary).
          </p>
          <p>
            Zavodda tayyor xamir ombori bor (build keshi): kecha qilingan xamir o'zgarmagan bo'lsa, qaytadan qorilmaydi.
            Buyurtmaga qarab qadoq o'zgaradi: Toshkent uchun (linux/amd64), Samarqand uchun (windows), eksport uchun
            (darwin/arm64) — zavod bitta, retsept bitta. Qadoqqa yorliq ham yopishtiriladi: partiya raqami, sana (versiya,
            commit). Faqat bitta shart: agar retseptda “mahalliy qaymoq” (C kutubxonasi, cgo) bo'lsa, eksport qilish
            qiyinlashadi.
          </p>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="nazariya" title="go build qanday ishlaydi">
        <h3>Asosiy qoidalar</h3>
        <CodeBlock lang="text" code={`go build [-o chiqish] [build bayroqlari] [paketlar]`} />
        <p>Misollar uchun loyiha tuzilishi:</p>
        <CodeBlock
          lang="text"
          code={`
            shop/                     module example.com/shop
            ├── go.mod
            ├── main.go               package main
            ├── internal/greet/       kutubxona
            └── cmd/
                ├── api/main.go       package main
                └── worker/main.go    package main
          `}
        />
        <Terminal
          title="binary qayerga, qanday nom bilan"
          lines={[
            { cmd: "go build", out: "# → ./shop   (modul yo'lining oxirgi elementi: example.com/shop)" },
            { cmd: "go build ./cmd/api", out: "# → ./api    (papka nomi)" },
            { cmd: "go build -o bin/ ./cmd/...", out: "# → bin/api, bin/worker   (-o oxirida / → papka)" },
            { cmd: "go build -o bin/x ./cmd/...", out: "go: cannot write multiple packages to non-directory bin/x" },
            { cmd: "go build ./...", out: "# hech narsa yozilmaydi — hammasi kompilyatsiya qilinadi va tashlanadi" },
            { cmd: "go build ./internal/greet", out: "# kutubxona: tekshiriladi, natija tashlanadi" },
            { cmd: "go build -o bin/ ./internal/greet", out: "go: no main packages to build" },
            { cmd: "go build main.go", out: "# → ./main   (fayl ro'yxati: birinchi fayl nomidan)" },
          ]}
        />
        <p>Qoidalarni yodlash oson:</p>
        <ol>
          <li>
            <strong>Bitta main paket</strong> va <code>-o</code> yo'q → binary joriy papkaga, nomi import yo'lining oxirgi
            elementidan (<code>/v2</code> bo'lsa — undan oldingisi, <Link href="/learn/1-6">1.6</Link> dars).
          </li>
          <li>
            <strong>Bir nechta paket</strong> va <code>-o</code> yo'q → hech narsa yozilmaydi. Bu xato emas: “hammasi
            kompilyatsiya bo'ladimi?” tekshiruvi.
          </li>
          <li>
            <strong>Kutubxona</strong> → faqat tekshiriladi.
          </li>
          <li>
            <code>-o yo'l/</code> (oxirida <code>/</code> yoki mavjud papka) → har bir main paket shu papkaga.{" "}
            <code>-o fayl</code> → faqat bitta paket uchun.
          </li>
          <li>
            Windows uchun <code>.exe</code> avtomatik qo'shiladi, lekin faqat nomni go o'zi tanlasa. <code>-o bin/app</code>{" "}
            deb aniq bersangiz, nom aynan <code>bin/app</code> bo'ladi.
          </li>
        </ol>

        <h3>Interaktiv: go build laboratoriyasi</h3>
        <p>
          Paket, <code>-o</code>, platforma va bayroqlarni tanlang. Laboratoriya qanday fayl(lar) chiqishini, hajmini,
          bog'lanish turini yoki aniq xato matnini ko'rsatadi. Hamma natijalar Go 1.26 da shu loyihada o'lchangan:
        </p>
        <BuildLab />

        <h3>Build keshi: nega ikkinchi build tez</h3>
        <Terminal
          title="keshsiz va kesh bilan"
          lines={[
            { cmd: "GOCACHE=$(mktemp -d) go build -o shop .   # bo'sh kesh", out: "real  2.47s   (64 ta paket kompilyatsiya: runtime, fmt, ...)" },
            { cmd: "go build -o shop .                        # yana", out: "real  0.04s   (0 ta compile, 0 ta link)" },
          ]}
        />
        <p>
          Har bir paketning kompilyatsiya natijasi <code>GOCACHE</code> (<code>~/.cache/go-build</code>, Windows'da{" "}
          <code>%LocalAppData%\go-build</code>) da saqlanadi. Kalit — paketning barcha kirishlari xeshi: manba fayllar,
          bog'liqliklarning eksport ma'lumotlari, Go versiyasi, bayroqlar, <code>GOOS/GOARCH</code>. Shuning uchun
          kesh <strong>hech qachon eskirgan natija bermaydi</strong> — uni qo'lda tozalash deyarli hech qachon kerak emas.
        </p>
        <p>
          Qiziq detal: <code>internal/greet</code> dagi faqat izohni o'zgartirsak, <code>go build -v</code> faqat{" "}
          <code>example.com/shop/internal/greet</code> ni chiqaradi. Paketning eksport qilingan interfeysi o'zgarmagani
          uchun unga bog'liq <code>main</code> qayta kompilyatsiya qilinmaydi — faqat qayta link qilinadi.
        </p>

        <h3>Statik binary va cgo</h3>
        <p>
          Sof Go kodi doim <strong>statik</strong> bog'lanadi: binary hech qanday <code>.so</code> ga muhtoj emas. Lekin
          ba'zi standart paketlar (<code>net</code>, <code>os/user</code>) cgo yoqilganda tizimning C kutubxonasidan
          foydalanadi. Go o'z platformangiz uchun, agar <code>gcc</code> topilsa, <code>CGO_ENABLED=1</code> ni standart
          qiladi:
        </p>
        <Terminal
          title="import &quot;net&quot; bo'lgan dastur"
          lines={[
            { cmd: "go env CGO_ENABLED", out: "1" },
            { cmd: "go build -o n1 . && file n1", out: "n1: ELF 64-bit ... dynamically linked ...\n(ldd: libc.so.6, ld-linux-x86-64.so.2)" },
            { cmd: "CGO_ENABLED=0 go build -o n2 . && file n2", out: "n2: ELF 64-bit ... statically linked ..." },
            { cmd: "go build -tags netgo -o n3 . && file n3", out: "n3: ELF 64-bit ... statically linked ..." },
          ]}
        />
        <p>
          <code>n1</code> ni <code>scratch</code> yoki <code>alpine</code> (musl libc) image'ga qo'ysangiz, sirli{" "}
          <code>exec ... no such file or directory</code> xatosini olasiz — fayl bor, lekin uning dinamik yuklovchisi (
          <code>ld-linux-x86-64.so.2</code>) yo'q. Konteyner uchun deyarli doim <code>CGO_ENABLED=0</code>.
        </p>

        <h3>Cross-compile: bitta buyruq</h3>
        <Terminal
          title="Linux'da turib"
          lines={[
            { cmd: "GOOS=windows GOARCH=amd64 go build .", out: "# → shop.exe: PE32+ executable for MS Windows, x86-64" },
            { cmd: "GOOS=darwin GOARCH=arm64 go build -o shop-mac .", out: "# → Mach-O 64-bit arm64 executable" },
            { cmd: "GOOS=linux GOARCH=arm64 go build -o shop-arm .", out: "# → ELF 64-bit LSB executable, ARM aarch64, statically linked" },
            { cmd: "go tool dist list | wc -l", out: "# qo'llab-quvvatlanadigan GOOS/GOARCH juftliklari ro'yxati" },
          ]}
        />
        <p>
          Hech qanday qo'shimcha kompilyator kerak emas — Go kompilyatori barcha platformalar uchun kod generatsiya qila
          oladi va standart kutubxona manbadan yig'iladi. Cross-compile paytida cgo standart bo'yicha o'chiq, shuning
          uchun natija sof Go bo'ladi. Shu sababli <code>GOOS=windows go build -race</code> ishlamaydi:{" "}
          <code>go: -race requires cgo</code>.
        </p>
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="bayroqlar" title="Muhim bayroqlar">
        <Compare
          head={["Bayroq", "Nima qiladi", "Qachon"]}
          rows={[
            [<code key="a">-o</code>, "Chiqish fayli yoki papkasi", "Doim, binary'ni bin/ ga yig'ish uchun"],
            [<code key="b">-trimpath</code>, "Binary'dan lokal fayl yo'llarini olib tashlaydi", "Release build — takrorlanuvchanlik va maxfiylik"],
            [<code key="c">-ldflags=&quot;-s -w&quot;</code>, "Simvollar jadvali (-s) va DWARF (-w) olib tashlanadi", "Hajmni ~30% kamaytirish"],
            [<code key="d">-ldflags=&quot;-X pkg.var=val&quot;</code>, "String o'zgaruvchiga link vaqtida qiymat", "Versiya, commit, build vaqti"],
            [<code key="e">-tags</code>, "Build teglari (//go:build)", "Platforma/xususiyatga xos kod"],
            [<code key="f">-race</code>, "Data race detektori", "Testlar va lokal sinov (production emas)"],
            [<code key="g">-v / -x / -n</code>, "Paketlar / buyruqlar / faqat ko'rsatish", "Diagnostika"],
            [<code key="h">-gcflags=-m</code>, "Kompilyator qarorlari: inline, escape", "Optimallashtirish (4-qism)"],
            [<code key="i">-pgo</code>, "Profile-guided optimization (standart: auto → default.pgo)", "Issiq kodni tezlashtirish (4-qism)"],
            [<code key="j">-json</code>, "Build natijasini JSON qilib chiqaradi (Go 1.24+)", "IDE / CI integratsiyasi"],
          ]}
        />
        <Terminal
          title="hajm (shop binary, linux/amd64)"
          lines={[
            { cmd: "go build -o s1 .", out: "2473188  s1" },
            { cmd: "go build -ldflags=\"-s -w\" -o s2 .", out: "1638562  s2   (-34%)" },
            { cmd: "go build -race -o s4 .", out: "3118071  s4   (race runtime qo'shiladi)" },
          ]}
        />
        <Callout type="warning" title="-X jim xato qiladi">
          <p>
            <code>-X</code> faqat <strong>string turidagi paket darajasidagi o'zgaruvchi</strong> bilan ishlaydi va nom
            noto'g'ri bo'lsa hech qanday xato bermaydi:
          </p>
          <CodeBlock
            lang="bash"
            code={`go build -ldflags="-X main.Version=9" .   # o'zgaruvchi nomi version (kichik harf) → jim e'tiborsiz
./shop                                     # version: dev
go build -ldflags="-X main.version=9" .
./shop                                     # version: 9`}
          />
          <p>
            Paket <code>main</code> bo'lmasa, to'liq import yo'li yoziladi:{" "}
            <code>-X example.com/shop/internal/buildinfo.Version=1.2.0</code>. <code>const</code> ga yoki initsializatori
            funksiya chaqiruvi bo'lgan o'zgaruvchiga ishlamaydi.
          </p>
        </Callout>
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Kod misollari">
        <h3>1. Build info: binary o'zini tanishtiradi</h3>
        <p>
          Har bir Go binary ichida build haqida ma'lumot saqlanadi: Go versiyasi, modul, bog'liqliklar, bayroqlar va (git
          repozitoriyda) commit. Uni tashqaridan ko'rish:
        </p>
        <Terminal
          title="go version -m"
          lines={[
            {
              cmd: "go version -m shop",
              out: `shop: go1.26.0
	path	example.com/shop
	mod	example.com/shop	v1.2.0
	build	-buildmode=exe
	build	-compiler=gc
	build	CGO_ENABLED=1
	build	CGO_CFLAGS=
	build	CGO_CPPFLAGS=
	build	CGO_CXXFLAGS=
	build	CGO_LDFLAGS=
	build	GOARCH=amd64
	build	GOOS=linux
	build	GOAMD64=v1
	build	vcs=git
	build	vcs.revision=de310593b7ed367a330cfdd0b712e038d1d3afd2
	build	vcs.time=2026-12-24T11:38:48Z
	build	vcs.modified=false`,
            },
          ]}
        />
        <p>
          <code>mod ... v1.2.0</code> — Go 1.24 dan beri <code>go build</code> modul versiyasini git tegidan oladi (
          <code>git tag v1.2.0</code>). Commit'dan keyin o'zgartirilgan, commit qilinmagan fayllar bo'lsa —{" "}
          <code>v1.2.0+dirty</code>. Tegsiz repo'da pseudo-versiya, git'siz papkada <code>(devel)</code>.
        </p>

        <h3>2. --version bayrog'i: -X + runtime/debug</h3>
        <CodeBlock
          title="main.go"
          highlight={[9, 10, 14, 19, 21]}
          code={`
            package main

            import (
                "flag"
                "fmt"
                "runtime/debug"
            )

            // version link vaqtida -ldflags "-X main.version=..." bilan to'ldiriladi.
            var version = "dev"

            func buildInfo() string {
                rev, modified := "unknown", false
                bi, ok := debug.ReadBuildInfo()
                if !ok {
                    return version
                }
                for _, s := range bi.Settings {
                    switch s.Key {
                    case "vcs.revision":
                        rev = s.Value[:7]
                    case "vcs.modified":
                        modified = s.Value == "true"
                    }
                }
                if modified {
                    rev += "-dirty"
                }
                return fmt.Sprintf("%s (commit %s, %s)", version, rev, bi.GoVersion)
            }

            func main() {
                showVersion := flag.Bool("version", false, "versiyani chiqarish")
                flag.Parse()
                if *showVersion {
                    fmt.Println("svc", buildInfo())
                    return
                }
                fmt.Println("ishlayapman...")
            }
          `}
          output={`$ go build -o bin/svc . && ./bin/svc -version
svc dev (commit 03a8032, go1.26.0)

$ go build -ldflags="-X main.version=v1.4.0" -o bin/svc . && ./bin/svc -version
svc v1.4.0 (commit 03a8032, go1.26.0)

$ echo "// x" >> main.go && go build -o bin/svc . && ./bin/svc -version
svc dev (commit 03a8032-dirty, go1.26.0)

$ go build -buildvcs=false -o bin/svc . && ./bin/svc -version
svc dev (commit unknown, go1.26.0)`}
        />
        <p>
          Ikki manba bir-birini to'ldiradi: commit va “dirty” holatini Go o'zi yozadi (<code>-buildvcs</code>, standart
          yoqilgan), inson o'qiydigan versiyani esa <code>-X</code> bilan CI beradi. Docker build'da <code>.git</code> ko'pincha
          <code>.dockerignore</code> bilan chiqarib tashlanadi — shunda <code>vcs.*</code> bo'lmaydi va <code>-X</code> yagona manba
          bo'lib qoladi. Git o'rnatilmagan muhitda ham Go 1.26 xato bermaydi, <code>vcs.*</code> shunchaki yozilmaydi.
        </p>

        <h3>3. Real loyiha: Makefile va multi-platform release</h3>
        <CodeBlock
          lang="makefile"
          title="Makefile"
          code={`
            VERSION ?= $(shell git describe --tags --always --dirty)
            LDFLAGS := -s -w -X main.version=$(VERSION)
            PLATFORMS := linux/amd64 linux/arm64 darwin/arm64 windows/amd64

            .PHONY: build release clean

            build:                       ## lokal: barcha dasturlar bin/ ga
            	go build -trimpath -ldflags="$(LDFLAGS)" -o bin/ ./cmd/...

            release:                     ## har bir platforma uchun dist/
            	@for p in $(PLATFORMS); do \\
            		os=$\${p%/*}; arch=$\${p#*/}; ext=; \\
            		[ $$os = windows ] && ext=.exe; \\
            		echo "→ $$os/$$arch"; \\
            		CGO_ENABLED=0 GOOS=$$os GOARCH=$$arch \\
            			go build -trimpath -ldflags="$(LDFLAGS)" \\
            			-o dist/api-$$os-$$arch$$ext ./cmd/api || exit 1; \\
            	done

            clean:
            	rm -rf bin dist
          `}
        />
        <p>
          <code>-o dist/api-$os-$arch$ext</code> — aniq fayl nomi, shuning uchun <code>.exe</code> ni o'zimiz qo'shamiz.
          Katta loyihalarda bu ishni odatda GoReleaser bajaradi (arxivlash, checksum, GitHub release) — lekin ichida aynan
          shu <code>go build</code> chaqiruvlari.
        </p>

        <h3>4. Production Dockerfile</h3>
        <CodeBlock
          lang="dockerfile"
          title="Dockerfile"
          code={`
            FROM golang:1.27.4 AS build
            WORKDIR /src
            COPY go.mod go.sum ./
            RUN go mod download                      # bog'liqliklar alohida qatlamda keshlanadi
            COPY . .
            ARG VERSION=dev
            RUN CGO_ENABLED=0 go build -trimpath \\
                  -ldflags="-s -w -X main.version=\${VERSION}" \\
                  -o /out/api ./cmd/api

            FROM gcr.io/distroless/static-debian12
            COPY --from=build /out/api /api
            USER nonroot:nonroot
            ENTRYPOINT ["/api"]
          `}
        />
        <p>
          <code>CGO_ENABLED=0</code> — <code>static</code> image'da libc yo'q; <code>-trimpath</code> — build yo'llari (
          <code>/src/...</code>) binary'ga kirmaydi; <code>go.mod</code>/<code>go.sum</code> alohida nusxalanadi — kod
          o'zgarganda bog'liqliklar qayta yuklanmaydi. <code>go.sum</code> va modullar keyingi bo'limlarda batafsil.
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="go build -x: kompilyatsiyadan link'gacha">
          <p>
            <code>go build</code> — orkestrator. U o'zi kompilyatsiya qilmaydi, balki <code>$GOROOT/pkg/tool/…</code> dagi
            vositalarni (<Link href="/learn/1-4">1.4</Link> dars) chaqiradi:
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <strong>Paketlar grafini yuklash.</strong> <code>go.mod</code>, import'lar (<Link href="/learn/1-10">1.10</Link>
              ), build teglari va <code>GOOS/GOARCH</code> bo'yicha qaysi fayllar kirishi aniqlanadi.
            </li>
            <li>
              <strong>Har bir paket uchun action.</strong> Bog'liqliklardan boshlab, mustaqil paketlar <em>parallel</em>{" "}
              (<code>-p</code>, standart — CPU soni). Kesh kaliti mos kelsa, action o'tkazib yuboriladi.
            </li>
            <li>
              <strong>compile.</strong> Har bir paket bitta <code>compile</code> chaqiruvida <code>.a</code> arxivga aylanadi
              (obyekt kod + eksport ma'lumotlari). Bog'liq paketlar faqat eksport ma'lumotlariga qaraydi — shuning uchun izoh
              o'zgarishi ularni qayta kompilyatsiya qildirmaydi.
            </li>
            <li>
              <strong>link.</strong> <code>link</code> barcha arxivlarni, runtime'ni va build info'ni bitta bajariladigan
              faylga yig'adi, ishlatilmagan funksiyalarni tashlab yuboradi (dead code elimination). <code>-X</code> shu yerda
              ishlaydi.
            </li>
            <li>
              <strong>Ko'chirish.</strong> <code>$WORK/b001/exe/a.out</code> → <code>-o</code> manzili. Xato bo'lsa, eski
              binary tegilmaydi.
            </li>
          </ol>
          <p>
            <strong>Takrorlanuvchanlik.</strong> Bir xil manba, Go versiyasi va bayroqlar bilan Go bir xil baytlarni beradi:
            ikki marta <code>go build -trimpath</code> → bir xil sha256 (<code>cd1ca479…</code> = <code>cd1ca479…</code>).
            <code>-trimpath</code> siz binary'ga mutlaq yo'llar kiradi, shuning uchun boshqa papkada yig'ilgan nusxa farq
            qiladi. Go toolchain'ning o'zi ham shu tarzda takrorlanuvchan yig'iladi.
          </p>
          <p>
            <strong>GOAMD64 / GOARM64.</strong> Arxitektura ichidagi daraja: <code>GOAMD64=v1</code> (standart, har qanday
            x86-64) … <code>v3</code> (AVX2, Haswell+). Yuqori daraja biroz tezroq kod beradi, lekin eski protsessorda
            ishlamaydi; qiymat build info'da (<code>build GOAMD64=v3</code>) ko'rinadi.
          </p>
        </Callout>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "🐳", title: "Konteyner image", body: "CGO_ENABLED=0 go build -trimpath → distroless/scratch: 10–20 MB image, minimal hujum yuzasi." },
            { icon: "📦", title: "CLI release", body: "GOOS/GOARCH sikli yoki GoReleaser: bitta repo'dan Linux, macOS, Windows, ARM uchun binary'lar." },
            { icon: "✅", title: "CI tekshiruvi", body: "go build ./... — hamma paketlar kompilyatsiya bo'ladimi (fayl yozmaydi), keyin go vet va go test." },
            { icon: "🏷️", title: "Versiyalash", body: "-ldflags -X main.version + build info (vcs.revision) — --version, /healthz, log va metrikalarda versiya." },
            { icon: "📟", title: "Edge / IoT", body: "GOARCH=arm64 yoki arm (GOARM=7) — Raspberry Pi va routerlar uchun qo'shimcha toolchain'siz." },
            { icon: "🔬", title: "Diagnostika", body: "go build -x / -n — build qadamlarini ko'rish; -gcflags=-m — inline va escape tahlili." },
          ]}
        />
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>Binary'larni bin/ ga yig'ing va git'ga qo'shmang</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`go build ./cmd/api        # ./api — manba kod orasida\ngit add .                 # 2 MB binary repo'ga ketdi`} />}
          good={<CodeBlock lang="bash" code={`go build -o bin/ ./cmd/...\n# .gitignore:\n/bin/\n/dist/`} />}
        />

        <h3>Konteyner uchun CGO_ENABLED=0 ni aniq yozing</h3>
        <DoDont
          bad={<CodeBlock lang="dockerfile" code={`RUN go build -o /api ./cmd/api\n# golang image'da gcc bor → net bilan dinamik binary\n# distroless/static'da: exec /api: no such file or directory`} />}
          good={<CodeBlock lang="dockerfile" code={`RUN CGO_ENABLED=0 go build -trimpath -o /api ./cmd/api`} />}
        />

        <h3>Versiyani qo'lda yozmang</h3>
        <DoDont
          bad={<CodeBlock code={`const version = "1.3.2" // har release'da qo'lda o'zgartiriladi va unutiladi`} />}
          good={<CodeBlock code={`var version = "dev" // go build -ldflags "-X main.version=$(git describe --tags)"`} />}
        />

        <h3>Release'da -race ishlatmang, testda ishlating</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`go build -race -o /api ./cmd/api   # production: 2–20× sekin, xotira 5–10×`} />}
          good={<CodeBlock lang="bash" code={`go test -race ./...                 # CI\ngo build -trimpath -o /api ./cmd/api`} />}
        />
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. exec ./app: no such file or directory (fayl esa bor)">
          <p>
            cgo bilan yig'ilgan dinamik binary libc'siz image'da (<code>scratch</code>, <code>distroless/static</code>) yoki
            musl'li <code>alpine</code> da. Tekshirish: <code>file app</code> → “dynamically linked”. Yechim:{" "}
            <code>CGO_ENABLED=0</code>.
          </p>
        </Callout>
        <Callout type="warning" title="2. “go build ./... ishladi, lekin binary yo'q”">
          <p>
            Bir nechta paket berilganda <code>-o</code> siz natija yozilmaydi. Binary kerak bo'lsa:{" "}
            <code>go build -o bin/ ./cmd/...</code>.
          </p>
        </Callout>
        <Callout type="warning" title="3. build output &quot;tool&quot; already exists and is a directory">
          <p>
            <code>cmd/tool</code> ichida <code>tool/</code> papkasi bor va <code>go build</code> binary'ni xuddi shu nom bilan
            yozmoqchi. <code>-o</code> bilan boshqa joy bering.
          </p>
        </Callout>
        <Callout type="warning" title="4. -X ishlamadi">
          <p>
            Nom harfma-harf mos emas (<code>main.Version</code> vs <code>main.version</code>), import yo'li to'liq emas,
            o'zgaruvchi <code>const</code> yoki string emas. Linker ogohlantirmaydi — <code>./app --version</code> bilan
            tekshiring.
          </p>
        </Callout>
        <Callout type="warning" title="5. Windows binary .exe siz">
          <p>
            <code>GOOS=windows go build -o bin/app .</code> → <code>bin/app</code>. Aniq <code>-o</code> nomiga go hech narsa
            qo'shmaydi; <code>bin/app.exe</code> deb yozing yoki <code>-o bin/</code> ishlating.
          </p>
        </Callout>
        <Callout type="info" title="6. go clean -cache “har ehtimolga qarshi”">
          <p>
            Kesh kalitlari barcha kirishlarni hisobga oladi — eskirgan natija bo'lmaydi. Tozalash faqat keyingi build'larni
            sekinlashtiradi (bizda 0.04s → 2.47s). Disk to'lsa — <code>go clean -cache</code>, boshqa holatda kerak emas.
          </p>
        </Callout>
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <Compare
          head={["", "go build", "go install", "go run"]}
          rows={[
            ["Natija joyi", "Joriy papka yoki -o", "GOBIN (~/go/bin)", "Kesh, ishga tushiriladi"],
            ["Ko'p paket", "Tekshiradi (-o dir/ bilan yozadi)", "Har birini o'rnatadi", "Faqat bitta main"],
            ["@version", "Yo'q", "Ha", "Ha"],
            ["Qachon", "Release, Docker, CI artefakt", "Vositalarni o'rnatish", "Ishlab chiqish"],
          ]}
        />
        <Compare
          head={["", "Go", "Java", "Node.js", "Rust", "C/C++"]}
          rows={[
            ["Natija", "Bitta binary", ".jar + JVM", "Manba + node + node_modules", "Bitta binary", "Binary + .so lar"],
            ["Runtime kerakmi", "Yo'q (ichida)", "JVM", "Node", "Yo'q", "libc, libstdc++"],
            ["Cross-compile", "GOOS/GOARCH — o'rnatilgan", "Shart emas (JVM)", "Shart emas", "rustup target + linker", "Cross toolchain"],
            ["Build tezligi", "Juda tez", "O'rtacha", "—", "Sekin", "Sekin"],
          ]}
        />
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "go build ./... nima qiladi va nega binary yaratmaydi?",
              a: (
                <p>
                  Modul ichidagi hamma paketlarni kompilyatsiya qiladi. Bir nechta paket va <code>-o</code> yo'q bo'lsa, go
                  natijani tashlaydi — bu faqat kompilyatsiya tekshiruvi (natijalar baribir build keshida qoladi). Binary'lar
                  kerak bo'lsa: <code>go build -o bin/ ./cmd/...</code>.
                </p>
              ),
            },
            {
              q: "Go'da cross-compile qanday qilinadi va qanday cheklovlari bor?",
              a: (
                <p>
                  <code>GOOS</code> va <code>GOARCH</code> muhit o'zgaruvchilari: <code>GOOS=linux GOARCH=arm64 go build</code>.
                  Qo'shimcha vosita kerak emas. Cheklov — cgo: cross-compile'da u standart bo'yicha o'chiq, cgo'ga
                  bog'liq kod (C kutubxonalar, <code>-race</code>) uchun maqsad platforma C cross-kompilyatori kerak bo'ladi.
                </p>
              ),
            },
            {
              q: "Statik binary nima va CGO_ENABLED=0 nega kerak?",
              a: (
                <p>
                  Hech qanday dinamik kutubxonaga bog'liq bo'lmagan binary. Sof Go kodi statik, lekin cgo yoqilganda{" "}
                  <code>net</code>, <code>os/user</code> kabi paketlar libc'ni ishlatadi va binary dinamik bo'ladi. Bunday
                  binary scratch/distroless/alpine'da “no such file or directory” bilan ishga tushmaydi.{" "}
                  <code>CGO_ENABLED=0</code> (yoki <code>-tags netgo,osusergo</code>) sof Go implementatsiyalarini tanlaydi.
                </p>
              ),
            },
            {
              q: "Binary'ga versiyani qanday joylaysiz?",
              a: (
                <p>
                  <code>var version = "dev"</code> va <code>-ldflags "-X main.version=$(git describe --tags)"</code>. Qo'shimcha
                  ravishda <code>runtime/debug.ReadBuildInfo()</code> — Go o'zi yozadigan <code>vcs.revision</code>,{" "}
                  <code>vcs.modified</code>, Go versiyasi va bog'liqliklar. Tashqaridan: <code>go version -m binary</code>.
                </p>
              ),
            },
            {
              q: "-ldflags=\"-s -w\" va -trimpath nima qiladi?",
              a: (
                <p>
                  <code>-s</code> simvollar jadvalini, <code>-w</code> DWARF debug ma'lumotini olib tashlaydi — binary ~30%
                  kichrayadi, stack trace'lar ishlaydi, lekin debugger bilan ishlash qiyinlashadi. <code>-trimpath</code>{" "}
                  binary'dagi mutlaq fayl yo'llarini modul yo'llariga almashtiradi: maxfiylik (foydalanuvchi nomi, papkalar) va
                  takrorlanuvchan build.
                </p>
              ),
            },
            {
              q: "Nega ikkinchi go build bir zumda tugaydi? Kesh qachon noto'g'ri natija beradi?",
              a: (
                <p>
                  Har bir paket natijasi <code>GOCACHE</code> da barcha kirishlar xeshi bo'yicha saqlanadi: manba, bog'liqliklar
                  eksport ma'lumoti, Go versiyasi, bayroqlar, platforma. Kirish o'zgarmasa — natija keshdan. Kalit hamma narsani
                  qamragani uchun kesh amalda eskirgan natija bermaydi; tozalash faqat joy uchun kerak.
                </p>
              ),
            },
          ]}
        />
      </Section>

      {/* 12 ─────────────────────────────────────────────── */}
      <Section id="test" title="O'zingizni tekshiring">
        <Quiz
          questions={[
            {
              q: "module example.com/shop ildizida go build (argumentsiz). Binary nomi?",
              options: ["main", "shop", "example.com", "a.out"],
              answer: 1,
              explain: "Nom import yo'lining oxirgi elementidan olinadi: example.com/shop → shop.",
            },
            {
              q: "go build -o bin/app ./cmd/... (cmd ichida 2 ta dastur) natijasi?",
              options: [
                "bin/app/api va bin/app/worker",
                "Faqat birinchisi yoziladi",
                "go: cannot write multiple packages to non-directory bin/app",
                "Hech narsa yozilmaydi, exit 0",
              ],
              answer: 2,
              explain: "Bir nechta paket uchun -o papka bo'lishi kerak: -o bin/ (oxirida /).",
            },
            {
              q: "golang image'da go build qilingan, net import qiladigan dastur distroless/static'da 'no such file or directory' beradi. Sabab?",
              options: [
                "Binary nusxalanmagan",
                "cgo yoqilgan — binary dinamik, libc va ld-linux yo'q",
                "Ruxsatlar noto'g'ri",
                "GOARCH noto'g'ri",
              ],
              answer: 1,
              explain: "gcc bor muhitda CGO_ENABLED=1 standart; net cgo resolver bilan libc'ga bog'lanadi. CGO_ENABLED=0 bilan yig'ing.",
            },
            {
              q: "go build -ldflags=\"-X main.Version=1.0\" . — kodda var version = \"dev\". Natija?",
              options: ["Link xatosi", "version = 1.0", "version = dev, hech qanday xato yo'q", "Kompilyatsiya xatosi"],
              answer: 2,
              explain: "-X noto'g'ri nomni jim e'tiborsiz qoldiradi. Nom harfma-harf mos bo'lishi kerak.",
            },
            {
              q: "GOOS=windows go build -race . (Linux'da) natijasi?",
              options: ["race bilan shop.exe", "go: -race requires cgo", "shop.exe, race e'tiborsiz", "Windows'da race yo'q degan ogohlantirish"],
              answer: 1,
              explain: "Cross-compile'da cgo standart bo'yicha o'chiq, race detektor esa cgo talab qiladi.",
            },
            {
              q: "Ikki marta go build -trimpath (bir xil kod, versiya, bayroqlar) — binary'lar?",
              options: ["Baytma-bayt bir xil", "Har doim farq qiladi (vaqt belgisi)", "Faqat hajmi bir xil", "Faqat Linux'da bir xil"],
              answer: 0,
              explain: "Go build'lari takrorlanuvchan: bir xil kirish → bir xil sha256. -trimpath papka yo'llarini ham chiqarib tashlaydi.",
            },
          ]}
        />
      </Section>

      {/* 13 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="Build qoidalarini o'z qo'lingiz bilan" level="boshlang'ich">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              Darsdagi <code>shop</code> tuzilishini yarating (<code>main.go</code>, <code>internal/greet</code>,{" "}
              <code>cmd/api</code>, <code>cmd/worker</code>).
            </li>
            <li>
              Terminal'dagi 8 ta buyruqni ketma-ket bajaring va har biridan keyin <code>ls</code> qiling.
            </li>
            <li>
              <code>go build -o s1 .</code>, <code>-ldflags=&quot;-s -w&quot;</code> va <code>-race</code> bilan hajmlarni
              solishtiring (<code>ls -l</code>).
            </li>
            <li>
              Uch platforma uchun yig'ing va <code>file</code> bilan tekshiring.
            </li>
            <li>
              <code>git init</code>, commit, <code>git tag v0.1.0</code> — keyin <code>go version -m shop</code> da{" "}
              <code>mod</code> va <code>vcs.*</code> qatorlariga qarang. Faylni o'zgartirib, yana yig'ing — nima o'zgardi?
            </li>
          </ol>
        </Exercise>

        <Exercise
          title="Versiyali release skripti"
          level="o'rta"
          solution={
            <div className="space-y-2 text-sm">
              <CodeBlock
                lang="bash"
                title="release.sh"
                code={`
                  #!/usr/bin/env bash
                  set -euo pipefail

                  VERSION=$(git describe --tags --always --dirty)
                  LDFLAGS="-s -w -X main.version=$VERSION"
                  mkdir -p dist

                  for p in linux/amd64 linux/arm64 darwin/arm64 windows/amd64; do
                    os=\${p%/*}; arch=\${p#*/}; ext=""
                    [ "$os" = windows ] && ext=".exe"
                    out="dist/svc-$VERSION-$os-$arch$ext"
                    CGO_ENABLED=0 GOOS=$os GOARCH=$arch \\
                      go build -trimpath -ldflags="$LDFLAGS" -o "$out" .
                    echo "✓ $out"
                  done

                  (cd dist && sha256sum svc-* > SHA256SUMS)
                  ./dist/svc-$VERSION-linux-amd64 -version
                `}
                output={`✓ dist/svc-v1.4.0-linux-amd64
✓ dist/svc-v1.4.0-linux-arm64
✓ dist/svc-v1.4.0-darwin-arm64
✓ dist/svc-v1.4.0-windows-amd64.exe
svc v1.4.0 (commit ec011db, go1.26.0)`}
              />
              <p>
                Tuzoq: birinchi sinovda natija <code>commit 03a8032-dirty</code> chiqdi, <code>git describe --dirty</code>{" "}
                esa toza <code>v1.4.0</code> berdi. Sabab — <code>release.sh</code> va <code>dist/</code> hali git'da
                yo'q edi: <code>git describe</code> faqat kuzatilayotgan fayllarni hisobga oladi, Go'ning{" "}
                <code>vcs.modified</code> esa kuzatilmagan fayllarni ham. Yechim: <code>dist/</code> ni{" "}
                <code>.gitignore</code> ga qo'shish va skriptni commit qilish.
              </p>
              <p>
                Oxirgi qatordagi tekshiruv muhim: <code>-X</code> jim xato qilgani uchun release skripti versiya haqiqatan
                yozilganini o'zi tekshirsin (masalan, <code>grep -q &quot;$VERSION&quot;</code>).
              </p>
            </div>
          }
        >
          <p>
            Darsdagi <code>svc</code> dasturi (--version bilan) uchun <code>release.sh</code> yozing: versiya{" "}
            <code>git describe</code> dan olinsin, 4 platforma uchun statik, <code>-trimpath</code> va <code>-s -w</code>{" "}
            bilan yig'ilsin. Fayl nomlari <code>svc-VERSION-OS-ARCH[.exe]</code> ko'rinishida bo'lsin, oxirida{" "}
            <code>SHA256SUMS</code> yaratilsin va linux binary'ning <code>-version</code> chiqishi tekshirilsin.
          </p>
        </Exercise>
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "go build manba kodni bitta mustaqil binary'ga aylantiradi: runtime ichida, interpretator yoki VM kerak emas.",
            "Nom: import yo'lining oxirgi elementi (shop, api). Ko'p paket -o siz → faqat tekshiruv; -o bin/ → har biri papkaga; kutubxona → tekshiruv.",
            "Build keshi barcha kirishlar xeshi bo'yicha ishlaydi: ikkinchi build ~40 ms va hech qachon eskirgan natija bermaydi.",
            "Cross-compile: GOOS/GOARCH — qo'shimcha toolchain'siz. Cgo cross-compile'da o'chiq, -race cgo talab qiladi.",
            "gcc bor joyda cgo standart yoqilgan: net/os/user bilan binary dinamik bo'ladi. Konteyner uchun CGO_ENABLED=0.",
            "-ldflags \"-s -w\" — ~30% kichik; -X pkg.var=val — versiya (nom xato bo'lsa jim!); -trimpath — maxfiylik va takrorlanuvchanlik.",
            "Binary o'z build info'sini olib yuradi: go version -m, debug.ReadBuildInfo() — Go versiyasi, modul versiyasi (git tegidan), vcs.revision, vcs.modified.",
            "Production retsepti: CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w -X main.version=…\" -o bin/ ./cmd/...",
          ]}
        />
      </Section>
    </>
  );
}
