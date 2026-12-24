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
import { RunPipeline } from "@/components/viz/1-11-run-pipeline";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.11",
  summary:
    "go run — kompilyatsiya + ishga tushirish bitta buyruqda: argumentlar qanday ajratiladi, binary qayerda yig'iladi va keshlanadi (Go 1.24+), exit kod va signallar go run orqali qanday o'tadi, -race / -tags / -C / -exec, @version bilan vositalar va nega go run production uchun emas.",
  level: "boshlang'ich",
  minutes: 30,
  prerequisites: ["1-8", "1-9"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          <code>go run</code> — Go dasturchisi kuniga o'nlab marta yozadigan buyruq. U shunchalik oddiy ko'rinadiki, ko'pchilik
          uni “Go'ning interpretatori” deb o'ylaydi. Aslida <code>go run</code> har safar to'liq kompilyatsiya qiladi,
          vaqtinchalik binary yasaydi va uni ishga tushiradi. Bu farqni bilmaslik real muammolarga olib keladi:
        </p>
        <ul>
          <li>
            <code>go run -v .</code> deb yozasiz, lekin dasturingiz <code>-v</code> ni ko'rmaydi.
          </li>
          <li>
            Dastur 3 kodi bilan chiqadi, CI esa <code>1</code> ni ko'radi va bu nimani anglatishini tushunmaydi.
          </li>
          <li>
            Dockerfile'da <code>CMD ["go", "run", "."]</code> — konteyner to'xtatilganda graceful shutdown ishlamaydi va
            so'rovlar uziladi.
          </li>
          <li>
            <code>os.Args[0]</code> yoki <code>os.Executable()</code> ga tayanib, dastur yonidagi faylni o'qiysiz —{" "}
            <code>go run</code> da u <code>/tmp/go-build…</code> da qidiriladi.
          </li>
        </ul>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>go run buyrug'ini go bayroqlari, paket va dastur argumentlariga to'g'ri ajratasiz;</li>
            <li>go run ichida nima bo'lishini bilasiz: build, kesh, vaqtinchalik binary, bola jarayon;</li>
            <li>exit kod va signallar go run orqali qanday o'tishini tushuntira olasiz;</li>
            <li>
              <code>-race</code>, <code>-tags</code>, <code>-C</code>, <code>@version</code> ni kundalik ishda ishlatasiz;
            </li>
            <li>go run qayerda o'rinli, qayerda esa <code>go build</code> kerakligini aniq bilasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Choyxonadagi buyurtma">
          <p>
            <code>go build</code> — oshxonada palov damlab, qozonni muzlatkichga qo'yish: tayyor mahsulot, istalgan vaqtda
            istalgan joyga olib borasiz.
          </p>
          <p>
            <code>go run</code> — choyxonada “bir porsiya palov” deyish. Oshpaz (go) xuddi shu tarzda pishiradi — bu
            interpretatsiya emas, to'liq pishirish — lekin qozonni sizga bermaydi, faqat likopchani. Yeb bo'lgach likopcha
            olib ketiladi. Siz faqat natijani ko'rasiz.
          </p>
          <p>
            Ikkinchi marta xuddi shu taomni so'rasangiz, oshpaz tayyor qilib qo'yganini isitib beradi (Go 1.24+ build
            keshi) — shuning uchun tez. Va muhim nuqta: ofitsiant (go run) siz bilan oshxona o'rtasida turadi. Siz
            ofitsiantga “ketdim” desangiz (SIGTERM), u ketadi — oshpaz esa ovqatni pishirishda davom etadi va hech kim
            unga xabar bermaydi.
          </p>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="nazariya" title="go run qanday ishlaydi">
        <h3>Sintaksis: uch qism</h3>
        <CodeBlock lang="text" code={`go run [build bayroqlari] [-exec xprog] paket [dastur argumentlari...]`} />
        <p>
          Qoida oddiy: <strong>paketdan oldingi hamma narsa — go'niki, paketdan keyingi hamma narsa — dasturniki</strong>.
          Paket uch xil ko'rinishda berilishi mumkin: papka (<code>.</code>, <code>./cmd/api</code>), import yo'li (
          <code>example.com/app/cmd/api</code>, <code>rsc.io/hello@v1.0.0</code>) yoki bitta papkadagi <code>.go</code>{" "}
          fayllar ro'yxati. Har bir variantni tanlab, buyruq qanday “o'qilishini” va ichkarida nima bo'lishini ko'ring:
        </p>
        <RunPipeline />

        <h3>Ichkarida: go run = go build + exec</h3>
        <p>
          <code>go run</code> interpretator emas. U <code>go build</code> bilan bir xil kompilyatorni ishlatadi, faqat
          binary'ni joriy papkaga emas, vaqtinchalik joyga yozadi va darhol ishga tushiradi. Buni dasturning o'zidan
          ko'rish mumkin:
        </p>
        <CodeBlock
          title="main.go"
          highlight={[13]}
          code={`
            package main

            import (
                "flag"
                "fmt"
                "os"
            )

            func main() {
                verbose := flag.Bool("v", false, "batafsil")
                code := flag.Int("code", 0, "exit kod")
                flag.Parse()
                fmt.Println("os.Args[0]:", os.Args[0])
                fmt.Println("verbose:", *verbose, "args:", flag.Args())
                os.Exit(*code)
            }
          `}
          output={`$ go run . -v a b                    # birinchi marta
os.Args[0]: /tmp/go-build2744731349/b001/exe/app
verbose: true args: [a b]

$ go run . -code 3                   # ikkinchi marta — keshdan
os.Args[0]: /home/user/.cache/go-build/dc/dcdf6e90…9104-d/app
verbose: false args: []
exit status 3
$ echo $?
1

$ go run -v .                        # -v go'ga tegishli!
os.Args[0]: /home/user/.cache/go-build/dc/dcdf6e90…9104-d/app
verbose: false args: []`}
        />
        <p>Bu natijada uchta muhim fakt bor:</p>
        <ol>
          <li>
            <strong>Binary vaqtinchalik.</strong> Birinchi marta u <code>/tmp/go-build…/b001/exe/</code> da yig'iladi.
            Go 1.24 dan beri <code>go run</code> (va <code>go tool</code>) yasagan binary'lar build keshiga (
            <code>GOCACHE</code>) saqlanadi va keyingi safar to'g'ridan-to'g'ri ishlatiladi.
          </li>
          <li>
            <strong>Exit kod “yutiladi”.</strong> Dastur 3 bilan chiqdi, <code>go run</code> esa{" "}
            <code>exit status 3</code> deb yozib, o'zi <strong>1</strong> qaytardi. Har qanday nol bo'lmagan kod 1 ga
            aylanadi (panic'ning 2 si ham).
          </li>
          <li>
            <strong>Bayroq joyi hal qiluvchi.</strong> <code>go run -v .</code> dagi <code>-v</code> — go'ning bayrog'i
            (kompilyatsiya qilinayotgan paketlarni chiqaradi), dastur uni ko'rmaydi.
          </li>
        </ol>

        <h3>Tezlik: kesh hamma narsani hal qiladi</h3>
        <Terminal
          title="kesh tozalangandan keyin"
          lines={[
            { cmd: "go clean -cache && time go run . >/dev/null", out: "real  2.41s      # stdlib ham qaytadan kompilyatsiya qilindi" },
            { cmd: "time go run . >/dev/null", out: "real  0.03s      # hamma narsa keshdan, binary ham" },
          ]}
        />
        <p>
          Shuning uchun <code>go run</code> skript tilidagidek tez “his qilinadi”. Kod o'zgarganda faqat o'zgargan paketlar
          qayta kompilyatsiya qilinadi. <code>go clean -cache</code> ni bekorga ishlatmang — keyingi build'lar sekin
          bo'ladi.
        </p>

        <h3>Fayllar ro'yxati bilan ishlatish</h3>
        <Compare
          head={["Buyruq", "Nima kompilyatsiya qilinadi", "Natija"]}
          rows={[
            [<code key="a">go run .</code>, "Papkadagi butun paket", "✓ tavsiya etiladi"],
            [<code key="b">go run main.go</code>, "Faqat main.go", "Boshqa fayllardagi funksiyalar: undefined (1.8 dars)"],
            [<code key="c">go run main.go util.go</code>, "Faqat ko'rsatilgan fayllar", "Ishlaydi, lekin fayl qo'shilsa unutiladi"],
            [<code key="d">go run main_test.go</code>, "—", "go: cannot run *_test.go files (main_test.go)"],
            [<code key="e">go run hello.go</code>, "Modulsiz papkada ham", "✓ bitta faylli skriptlar uchun"],
          ]}
        />
        <p>
          Oxirgi qator qiziq: <code>go.mod</code> siz papkada <code>go run .</code> xato beradi (
          <code>go.mod file not found</code>), lekin <code>go run hello.go</code> ishlaydi. Bitta faylli sinov dasturlari
          uchun qulay, lekin tashqi modul import qilsangiz — baribir <code>go.mod</code> kerak.
        </p>
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="bayroqlar" title="Foydali bayroqlar">
        <Compare
          head={["Bayroq", "Nima qiladi", "Misol"]}
          rows={[
            [<code key="a">-race</code>, "Data race detektori bilan build", "go run -race ."],
            [<code key="b">-tags</code>, "Build teglari (//go:build) yoqiladi", "go run -tags debug ."],
            [<code key="c">-C dir</code>, "Avval papkaga o'tadi (Go 1.20+)", "go run -C ./tools/gen ."],
            [<code key="d">-ldflags</code>, "Linker bayroqlari, masalan versiya", "go run -ldflags '-X main.version=dev' ."],
            [<code key="e">-exec prog</code>, "Binary'ni prog orqali ishga tushiradi", "go run -exec 'sudo' ."],
            [<code key="f">-x / -n</code>, "Bajariladigan buyruqlarni ko'rsatadi / faqat ko'rsatadi", "go run -x ."],
            [<code key="g">-work</code>, "Vaqtinchalik WORK papkani o'chirmaydi", "go run -work ."],
          ]}
        />
        <Terminal
          title="-tags va -exec amalda"
          lines={[
            { cmd: "cat debug.go | head -1", out: "//go:build debug" },
            { cmd: "go run . | tail -1", out: "verbose: false args: []" },
            { cmd: "go run -tags debug . 2>&1 | head -1", out: "debug rejimi" },
            { cmd: "go run -exec echo . -v z", out: "/home/user/.cache/go-build/dc/dcdf6e90…9104-d/app -v z" },
          ]}
        />
        <p>
          <code>-exec echo</code> — binary'ning qayerda turganini va unga qanday argumentlar berilishini ko'rishning
          ayyorona usuli. Real hayotda <code>-exec</code> boshqa arxitektura uchun emulyator (masalan{" "}
          <code>qemu-aarch64</code>) yoki konteyner ichida ishga tushirish uchun ishlatiladi.
        </p>
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Kod misollari">
        <h3>1. -race: lokal ishlab chiqishning eng foydali bayrog'i</h3>
        <CodeBlock
          title="race.go"
          highlight={[12]}
          code={`
            package main

            import (
                "fmt"
                "sync"
            )

            func main() {
                n := 0
                var wg sync.WaitGroup
                for range 2 {
                    wg.Go(func() { n++ }) // ikki goroutine bir o'zgaruvchini himoyasiz o'zgartiradi
                }
                wg.Wait()
                fmt.Println(n)
            }
          `}
          output={`$ go run race.go
2

$ go run -race race.go
==================
WARNING: DATA RACE
Read at 0x00c00011c028 by goroutine 8:
  main.main.func1()
      /home/user/race/race.go:12 +0x2e
  sync.(*WaitGroup).Go.func1()
...
$ echo $?
1          # go run orqali; to'g'ridan-to'g'ri binary race topilsa 66 qaytaradi`}
        />
        <p>
          Oddiy ishga tushirishda dastur “to'g'ri” ishlaydi — xato yashirin. <code>-race</code> uni darhol topadi. Lokal
          ishlab chiqish va testlarda (<code>go test -race</code>) shuni odat qiling. Race'lar va ularni tuzatish
          3-qismda (concurrency) batafsil.
        </p>

        <h3>2. Loyiha skriptlari: go run ./scripts/...</h3>
        <p>
          Go loyihalarida bash skriptlar o'rniga ko'pincha kichik Go dasturlari yoziladi: ma'lumotlar bazasini to'ldirish,
          migratsiya, kod generatsiyasi. Ular <code>go run</code> bilan ishga tushiriladi va Go o'rnatilgan har qanday OS'da
          bir xil ishlaydi:
        </p>
        <CodeBlock
          lang="text"
          code={`
            app/
            ├── cmd/api/main.go
            ├── scripts/
            │   ├── seed/main.go          go run ./scripts/seed -users 100
            │   └── migrate/main.go       go run ./scripts/migrate up
            └── Makefile
          `}
        />
        <CodeBlock
          lang="makefile"
          title="Makefile"
          code={`
            .PHONY: run seed test

            run:            ## lokal ishga tushirish (race detektor bilan)
            	go run -race ./cmd/api

            seed:           ## test ma'lumotlari
            	go run ./scripts/seed -users 100

            test:
            	go test -race ./...
          `}
        />
        <p>
          <code>scripts/</code> dagi dasturlar oddiy main paketlar: <Link href="/learn/1-8">1.8</Link> darsdagi{" "}
          <code>run()</code> patterni, testlar, umumiy <code>internal/</code> kodidan foydalanish — hammasi mumkin. Bash'dan
          farqli, ular tiplangan, test qilinadi va Windows'da ham ishlaydi.
        </p>

        <h3>3. Bir martalik vositalar: go run pkg@version</h3>
        <Terminal
          title="o'rnatmasdan ishlatish"
          lines={[
            { cmd: "go run rsc.io/hello@v1.0.0", out: "Hello, world." },
            { cmd: "go run golang.org/x/vuln/cmd/govulncheck@latest ./...", out: "(bog'liqliklardagi ma'lum zaifliklar hisoboti)" },
          ]}
        />
        <p>
          GOBIN'ga hech narsa yozilmaydi va PATH sozlash shart emas (1.6 dars). Binary keshda qoladi, shuning uchun takroriy
          ishga tushirish tez. Loyiha vositalari uchun esa <code>go.mod</code> dagi <code>tool</code> direktivasi va{" "}
          <code>go tool</code> afzal — versiya kod bilan birga qayd etiladi.
        </p>

        <h3>4. Signallar: go run orqali nima o'tadi</h3>
        <p>
          <Link href="/learn/1-9">1.9</Link> darsdagi graceful shutdown'ni eslang. <code>go run</code> bilan bitta qo'shimcha
          jarayon paydo bo'ladi: <code>go run</code> — ota, sizning dasturingiz — bola. Signal kimga borishi hal
          qiluvchi:
        </p>
        <CodeBlock
          title="sig/main.go"
          code={`
            package main

            import (
                "context"
                "fmt"
                "os"
                "os/signal"
                "syscall"
                "time"
            )

            func main() {
                ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
                defer stop()
                fmt.Println("kutyapman, pid:", os.Getpid(), "ota pid:", os.Getppid())
                select {
                case <-ctx.Done():
                    fmt.Println("dastur: signal oldim, tozalab chiqyapman")
                    os.Exit(4)
                case <-time.After(5 * time.Second):
                }
            }
          `}
          output={`# 1) Terminalda Ctrl+C — SIGINT butun jarayonlar guruhiga boradi:
kutyapman, pid: 1558211 ota pid: 1558179
^C
dastur: signal oldim, tozalab chiqyapman
exit status 4

# 2) SIGTERM faqat go run jarayoniga (Docker/K8s'da PID 1 bo'lganda shunday):
$ kill -TERM <go run pid>
# go run darhol o'ldi; dastur esa yetim qoldi — signal olmadi,
# "tozalab chiqyapman" chiqmadi, 5 soniyadan keyin o'z-o'zidan tugadi.`}
        />
        <p>
          Sabab <code>go</code> buyrug'ining manbasida: u <code>SIGINT</code> va <code>SIGQUIT</code> ni ushlab, o'zi
          o'lmaydi va bola jarayon tugashini kutadi (terminal bu signallarni bolaga ham yuboradi). <code>SIGTERM</code> esa
          ushlanmaydi va bolaga uzatilmaydi. Natija: production'da <code>go run</code> graceful shutdown'ni buzadi.
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="go run -x: qadamlar">
          <p>
            <code>go run -x</code> (yoki faqat ko'rsatish uchun <code>-n</code>) <code>go</code> bajaradigan buyruqlarni
            chiqaradi. Kesh bo'sh bo'lganda: har bir paket uchun <code>compile</code> (
            <code>$GOROOT/pkg/tool/…/compile</code>, 1.4 dars), keyin <code>link -o $WORK/b001/exe/app</code>, so'ng
            binary keshga ko'chiriladi va ishga tushiriladi. Kesh to'la bo'lsa, ro'yxatda faqat{" "}
            <code>WORK=/tmp/go-build…</code> va keshdagi binary yo'li qoladi — kompilyatsiya ham, link ham yo'q.
          </p>
          <p>
            <strong>Binary keshlash (Go 1.24+).</strong> Kesh kaliti barcha kirishlardan hisoblanadi: manba fayllar, bog'liqlik
            versiyalari, Go versiyasi, build bayroqlari, <code>GOOS/GOARCH</code>, hatto ba'zi muhit o'zgaruvchilari. Biror
            narsa o'zgarsa — yangi kalit, yangi build. Shuning uchun <code>go run -race</code> va oddiy <code>go run</code>{" "}
            keshda alohida binary'lar.
          </p>
          <p>
            <strong>Bola jarayon.</strong> <code>go run</code> dasturni <code>os/exec</code> orqali ishga tushiradi:
            stdin/stdout/stderr meros qilinadi, <code>go run</code> o'zi kutib turadi. Shuning uchun xotirada doim ikkita
            jarayon (go + sizning dasturingiz) bor, va <code>os.Getppid()</code> <code>go</code> ning PID'ini qaytaradi.
            Tugagach, nol bo'lmagan exit kod <code>exit status N</code> xabariga va go'ning <code>1</code> kodiga
            aylanadi — asl kod faqat matnda qoladi.
          </p>
          <p>
            <strong>Cross-platform.</strong> <code>GOOS</code>/<code>GOARCH</code> joriy tizimdan farq qilsa va PATH'da{" "}
            <code>go_$GOOS_$GOARCH_exec</code> nomli dastur bo'lsa, <code>go run</code> binary'ni u orqali ishga tushiradi.
            WebAssembly uchun <code>go_js_wasm_exec</code> aynan shunday ishlaydi.
          </p>
        </Callout>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "🔁", title: "Lokal ishlab chiqish", body: "go run -race ./cmd/api — o'zgartir, ishga tushir, tekshir. Air yoki watchexec kabi vositalar fayl o'zgarganda go run/go build ni qayta ishga tushiradi." },
            { icon: "📜", title: "Loyiha skriptlari", body: "go run ./scripts/seed, ./scripts/migrate — bash o'rniga Go: tiplangan, test qilinadigan, cross-platform." },
            { icon: "🏭", title: "Kod generatsiyasi", body: "//go:generate go run gen.go yoki go run ./internal/gen — go generate orqali (1.8 dars)." },
            { icon: "🧰", title: "Bir martalik vositalar", body: "go run golang.org/x/vuln/cmd/govulncheck@latest ./... — o'rnatmasdan, GOBIN'ni ifloslantirmasdan." },
            { icon: "🧪", title: "Tajriba va o'rganish", body: "Bitta faylli sinov: go run hello.go — modul ham shart emas. Bu kursdagi misollarning ko'pi shunday ishga tushiriladi." },
            { icon: "🐞", title: "Diagnostika", body: "go run -x / -n / -work — build jarayonini ko'rish; -exec — binary'ni debugger yoki emulyator ostida ishga tushirish." },
          ]}
        />
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>Production'da — go build, go run emas</h3>
        <DoDont
          bad={
            <CodeBlock
              lang="dockerfile"
              code={`
                FROM golang:1.27.4
                WORKDIR /app
                COPY . .
                CMD ["go", "run", "./cmd/api"]
                # image ~1 GB, har startda build, SIGTERM go run'ni o'ldiradi
              `}
            />
          }
          good={
            <CodeBlock
              lang="dockerfile"
              code={`
                FROM golang:1.27.4 AS build
                WORKDIR /app
                COPY . .
                RUN CGO_ENABLED=0 go build -trimpath -o /api ./cmd/api

                FROM gcr.io/distroless/static-debian12
                COPY --from=build /api /api
                ENTRYPOINT ["/api"]
              `}
            />
          }
        />
        <p>
          <code>go run</code> bilan: image'da butun toolchain (yuzlab MB), har bir startda kompilyatsiya (sovuq kesh bilan
          soniyalar), ortiqcha jarayon, signallar buziladi va exit kodlar 1 ga aylanadi. <code>go build</code> bilan: kichik
          image, darhol start, to'g'ri signal va exit kod.
        </p>

        <h3>Paketni papka bilan bering</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`go run main.go handlers.go config.go   # yangi fayl qo'shilsa — unutiladi`} />}
          good={<CodeBlock lang="bash" code={`go run .\ngo run ./cmd/api`} />}
        />

        <h3>Argumentlar tartibi</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`go run -port 8080 ./cmd/api      # go: flag provided but not defined: -port`} />}
          good={<CodeBlock lang="bash" code={`go run -race ./cmd/api -port 8080 # go bayroqlari | paket | dastur argumentlari`} />}
        />

        <h3>Asl exit kod kerak bo'lsa — build qiling</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`# CI: dastur 0/1/2/3 kodlari bilan turli holatlarni bildiradi\ngo run ./cmd/check; echo $?   # doim 0 yoki 1`} />}
          good={<CodeBlock lang="bash" code={`go build -o bin/check ./cmd/check\n./bin/check; echo $?          # asl kod: 0, 1, 2, 3`} />}
        />
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. Dastur yonidagi fayllarni os.Executable() orqali qidirish">
          <p>
            <code>filepath.Dir(os.Args[0])</code> yoki <code>os.Executable()</code> dan <code>config.yaml</code> ni qidirsangiz,{" "}
            <code>go run</code> da u <code>/tmp/go-build…/exe/</code> yoki <code>~/.cache/go-build/…</code> da qidiriladi
            va topilmaydi. Yechim: konfiguratsiya yo'lini bayroq yoki muhit o'zgaruvchisi bilan bering, statik fayllar uchun
            esa <code>embed</code> (keyingi bo'limlarda).
          </p>
        </Callout>
        <Callout type="danger" title="2. CMD go run konteynerda">
          <p>
            Yuqorida ko'rdik: <code>SIGTERM</code> <code>go run</code> ni o'ldiradi, dastur signal olmaydi va konteyner
            grace period oxirida <code>SIGKILL</code> bilan majburan to'xtatiladi. Graceful shutdown kodingiz hech qachon
            ishlamaydi.
          </p>
        </Callout>
        <Callout type="warning" title="3. flag provided but not defined">
          <p>
            Dastur bayrog'i paketdan oldin yozilgan: <code>go run -port 8080 .</code> — go <code>-port</code> ni o'zining
            bayrog'i deb o'ylaydi. Yoki teskarisi: <code>go run . -race</code> — <code>-race</code> dasturga ketadi va race
            detektor yoqilmaydi.
          </p>
        </Callout>
        <Callout type="warning" title="4. “exit status 3” va 1 kodi">
          <p>
            <code>go run</code> nol bo'lmagan har qanday kodni 1 ga aylantiradi. Skript yoki CI aniq kodga tayansa (masalan,
            linter: 1 — topilmalar, 2 — xato), <code>go build</code> qilib, binary'ni to'g'ridan-to'g'ri ishga tushiring.
          </p>
        </Callout>
        <Callout type="warning" title="5. go run — interpretator emas">
          <p>
            “Go'da REPL bormi?”, “go run tezroqmi?” — <code>go run</code> to'liq kompilyatsiya qiladi; ishlash tezligi{" "}
            <code>go build</code> qilingan binary bilan bir xil. Farq faqat build vaqti (keshsiz) va qo'shimcha jarayonda.
          </p>
        </Callout>
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <Compare
          head={["", "go run", "go build", "go install", "go test"]}
          rows={[
            ["Natija", "Ishga tushiradi, binary keshda", "Binary joriy papkada (-o)", "Binary GOBIN'da", "Test binary'si, ishga tushiradi"],
            ["Exit kod", "0 yoki 1 (exit status N)", "—", "—", "0 yoki 1"],
            ["Qachon", "Ishlab chiqish, skriptlar", "Release, Docker, CI artefakt", "Vositalarni o'rnatish", "Testlar"],
            ["@version", "Ha", "Yo'q", "Ha", "Yo'q"],
          ]}
        />
        <Compare
          head={["", "Go: go run", "Python: python x.py", "Node: node x.js", "Rust: cargo run"]}
          rows={[
            ["Ichida", "Kompilyatsiya + exec", "Bytecode + interpretator", "JIT", "Kompilyatsiya + exec"],
            ["Ikkinchi marta", "Keshdan, ~30 ms", "Har safar interpretatsiya", "Har safar JIT", "Keshdan (target/)"],
          ]}
        />
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "go run qanday ishlaydi? U interpretatormi?",
              a: (
                <p>
                  Yo'q. <code>go run</code> paketni <code>go build</code> bilan bir xil kompilyator va linker orqali to'liq
                  kompilyatsiya qiladi, binary'ni vaqtinchalik joyga (Go 1.24+ da keyin build keshiga) yozadi va uni bola
                  jarayon sifatida ishga tushiradi, tugashini kutadi. Ikkinchi ishga tushirish keshdan, shuning uchun tez.
                </p>
              ),
            },
            {
              q: "go run . -v va go run -v . ning farqi?",
              a: (
                <p>
                  Paketdan keyingi argumentlar dasturga, oldingilari go'ga tegishli. Birinchisida <code>-v</code> dasturning
                  bayrog'i, ikkinchisida go'ning <code>-v</code> bayrog'i (kompilyatsiya qilinayotgan paketlarni chiqarish) va
                  dastur uni ko'rmaydi.
                </p>
              ),
            },
            {
              q: "Dastur os.Exit(3) qildi. go run qanday kod qaytaradi?",
              a: (
                <p>
                  <code>go run</code> stderr'ga <code>exit status 3</code> yozadi va o'zi 1 qaytaradi — har qanday nol
                  bo'lmagan kod uchun. Asl kod kerak bo'lsa, binary'ni build qilib, to'g'ridan-to'g'ri ishga tushirish kerak.
                </p>
              ),
            },
            {
              q: "Nega Docker'da CMD go run ishlatmaslik kerak?",
              a: (
                <p>
                  Image'da butun toolchain bo'ladi (katta, xavfsizlik yuzasi keng), har startda kompilyatsiya, qo'shimcha
                  jarayon. Eng jiddiysi signallar: <code>go</code> <code>SIGTERM</code> ni ushlamaydi va bolaga uzatmaydi —{" "}
                  <code>docker stop</code> go run'ni o'ldiradi, dastur signal olmaydi va graceful shutdown ishlamaydi; exit
                  kodlar ham 1 ga aylanadi. To'g'ri yo'l — multi-stage build va binary'ni <code>ENTRYPOINT</code> qilish.
                </p>
              ),
            },
            {
              q: "go run'da os.Args[0] nima bo'ladi va bu nimaga ta'sir qiladi?",
              a: (
                <p>
                  Vaqtinchalik yoki keshdagi binary yo'li: <code>/tmp/go-build…/b001/exe/app</code> yoki{" "}
                  <code>~/.cache/go-build/…/app</code>. Shuning uchun dastur yonidagi fayllarni <code>os.Executable()</code>{" "}
                  orqali topish go run'da ishlamaydi. Konfiguratsiya yo'li bayroq/muhit orqali berilishi yoki fayllar{" "}
                  <code>embed</code> qilinishi kerak.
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
              q: "go run -race ./cmd/api -port 8080 buyrug'ida -port 8080 kimga tegishli?",
              options: ["go buyrug'iga", "Dasturga", "Race detektorga", "Xato — tartib noto'g'ri"],
              answer: 1,
              explain: "Paketdan (./cmd/api) keyingi hamma narsa dasturga, oldingilari (-race) go'ga tegishli.",
            },
            {
              q: "Dastur panic bilan tugadi (exit 2). go run qaytargan kod?",
              options: ["2", "1", "0", "130"],
              answer: 1,
              explain: "go run 'exit status 2' deb yozadi va o'zi 1 qaytaradi — har qanday nol bo'lmagan kod uchun.",
            },
            {
              q: "Go 1.24+ da ikkinchi marta go run . (kod o'zgarmagan) nima qiladi?",
              options: [
                "Hamma narsani qaytadan kompilyatsiya qiladi",
                "Faqat link qiladi",
                "Build keshidagi tayyor binary'ni ishga tushiradi",
                "Interpretatsiya qiladi",
              ],
              answer: 2,
              explain: "Go 1.24 dan beri go run va go tool binary'lari build keshida saqlanadi.",
            },
            {
              q: "go.mod yo'q papkada hello.go bor. Qaysi buyruq ishlaydi?",
              options: ["go run .", "go run hello.go", "Ikkalasi", "Hech biri"],
              answer: 1,
              explain: "Fayl nomi bilan go run modulsiz ham ishlaydi; go run . esa 'go.mod file not found' beradi.",
            },
            {
              q: "Konteynerda go run PID 1. docker stop SIGTERM yuboradi. Dastur NotifyContext bilan SIGTERM'ni kutyapti. Nima bo'ladi?",
              options: [
                "Dastur signal oladi va graceful tugaydi",
                "go run SIGTERM'ni bolaga uzatadi",
                "go run o'ladi, dastur signal olmaydi va oxir-oqibat SIGKILL bilan to'xtatiladi",
                "Docker go run'ni avtomatik aniqlaydi",
              ],
              answer: 2,
              explain: "go faqat SIGINT/SIGQUIT ni ushlaydi; SIGTERM uni o'ldiradi va bolaga uzatilmaydi.",
            },
            {
              q: "go run main_test.go nima qiladi?",
              options: ["Testlarni ishga tushiradi", "go: cannot run *_test.go files", "main'ni ishga tushiradi", "Ogohlantirish bilan ishlaydi"],
              answer: 1,
              explain: "Test fayllari go run bilan ishlamaydi — buning uchun go test.",
            },
          ]}
        />
      </Section>

      {/* 13 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="go run anatomiyasi" level="boshlang'ich">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              Darsdagi <code>main.go</code> (<code>-v</code>, <code>-code</code>) ni yarating.{" "}
              <code>go run . -v a b</code> va <code>go run -v .</code> natijalarini solishtiring.
            </li>
            <li>
              <code>go run . -code 5; echo $?</code> va <code>go build -o app . && ./app -code 5; echo $?</code>.
            </li>
            <li>
              <code>go run -n .</code> va <code>go run -x .</code> — kesh bilan va (alohida GOCACHE bilan) keshsiz:{" "}
              <code>GOCACHE=$(mktemp -d) go run -x . 2&gt;&amp;1 | grep -c compile</code>.
            </li>
            <li>
              <code>go run -exec echo . salom</code> — binary qayerda?
            </li>
            <li>
              <code>debug.go</code> faylini <code>{"//go:build debug"}</code> bilan qo'shing va <code>-tags debug</code>{" "}
              bilan sinab ko'ring.
            </li>
          </ol>
        </Exercise>

        <Exercise
          title="Loyiha skripti"
          level="o'rta"
          solution={
            <div className="space-y-2 text-sm">
              <CodeBlock
                title="scripts/seed/main.go"
                code={`
                  // Command seed test foydalanuvchilarini CSV fayliga yozadi.
                  package main

                  import (
                      "encoding/csv"
                      "flag"
                      "fmt"
                      "io"
                      "os"
                      "strconv"
                  )

                  func main() {
                      if err := run(os.Args[1:], os.Stdout); err != nil {
                          fmt.Fprintln(os.Stderr, "seed:", err)
                          os.Exit(1)
                      }
                  }

                  func run(args []string, out io.Writer) error {
                      fs := flag.NewFlagSet("seed", flag.ContinueOnError)
                      n := fs.Int("users", 10, "nechta foydalanuvchi")
                      if err := fs.Parse(args); err != nil {
                          return err
                      }
                      if *n <= 0 {
                          return fmt.Errorf("-users musbat bo'lishi kerak, %d berildi", *n)
                      }
                      w := csv.NewWriter(out)
                      if err := w.Write([]string{"id", "email"}); err != nil {
                          return err
                      }
                      for i := 1; i <= *n; i++ {
                          id := strconv.Itoa(i)
                          if err := w.Write([]string{id, "user" + id + "@example.com"}); err != nil {
                              return err
                          }
                      }
                      w.Flush()
                      return w.Error()
                  }
                `}
                output={`$ go run ./scripts/seed -users 3
id,email
1,user1@example.com
2,user2@example.com
3,user3@example.com

$ go run ./scripts/seed -users 0; echo $?
seed: -users musbat bo'lishi kerak, 0 berildi
exit status 1
1`}
              />
            </div>
          }
        >
          <p>
            <code>scripts/seed</code> dasturini yozing: <code>-users N</code> bayrog'i bo'yicha N ta test foydalanuvchini CSV
            ko'rinishida stdout'ga chiqarsin, noto'g'ri qiymatda xato va nol bo'lmagan kod bilan tugasin. <code>run()</code>{" "}
            patternidan foydalaning va uni <code>go run ./scripts/seed -users 3</code> bilan ishga tushiring.
          </p>
        </Exercise>
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "go run = go build (vaqtinchalik joyga) + ishga tushirish + kutish. U interpretator emas: kod to'liq kompilyatsiya qilinadi.",
            "Sintaksis: go run [go bayroqlari] paket [dastur argumentlari]. Paketdan oldingisi go'niki, keyingisi dasturniki.",
            "Paketni papka bilan bering (go run ., go run ./cmd/api). go run main.go faqat bitta faylni oladi; *_test.go ni ishga tushirib bo'lmaydi.",
            "Go 1.24+ da go run binary'lari build keshida saqlanadi: ikkinchi ishga tushirish ~30 ms. os.Args[0] — vaqtinchalik yoki keshdagi yo'l.",
            "Nol bo'lmagan exit kod 'exit status N' va go'ning 1 kodiga aylanadi. Asl kod kerak bo'lsa — go build.",
            "go SIGINT/SIGQUIT ni ushlab bolani kutadi, SIGTERM esa uni o'ldiradi va bolaga yetmaydi — production'da go run ishlatmang.",
            "Kundalik foydali bayroqlar: -race, -tags, -C, -ldflags, -exec, -x/-n. Bir martalik vositalar: go run pkg@version.",
          ]}
        />
      </Section>
    </>
  );
}
