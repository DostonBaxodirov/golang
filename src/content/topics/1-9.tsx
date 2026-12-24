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
import { ExitPaths } from "@/components/viz/1-9-exit-paths";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.9",
  summary:
    "func main() — dasturning kirish nuqtasi: imzo qoidalari, init() bilan tartib, main qaytganda goroutine'larga nima bo'ladi, dastur tugashining 8 yo'li (return, os.Exit, log.Fatal, panic, signal…) va exit kodlari, defer qachon ishlaydi, signal.NotifyContext bilan graceful shutdown.",
  level: "boshlang'ich",
  minutes: 35,
  prerequisites: ["1-8"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          <code>func main()</code> — Go'dagi eng qisqa va eng ko'p yoziladigan funksiya. Lekin production'dagi ko'plab
          muammolar aynan shu yerdan boshlanadi:
        </p>
        <ul>
          <li>
            Fon goroutine'i log'ni yozib ulgurmasdan dastur tugaydi va oxirgi xabarlar yo'qoladi.
          </li>
          <li>
            Kubernetes pod'ni qayta ishga tushirganda servis ochiq HTTP so'rovlarni uzib tashlaydi: foydalanuvchilar{" "}
            <code>502</code> oladi.
          </li>
          <li>
            <code>defer db.Close()</code> yozilgan, lekin <code>log.Fatal</code> dan keyin u hech qachon bajarilmaydi.
          </li>
          <li>CI skripti xatoni sezmaydi, chunki dastur xato bo'lsa ham 0 kodi bilan chiqadi.</li>
        </ul>
        <p>
          Bularning hammasi bitta savolga borib taqaladi: <strong>dastur qanday boshlanadi va qanday tugaydi?</strong>{" "}
          <Link href="/learn/1-8">1.8</Link> darsda <code>package main</code> ni ko'rdik. Endi uning yuragi —{" "}
          <code>main</code> funksiyasi.
        </p>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <code>main</code> ning imzo qoidalarini va <code>init()</code> bilan bajarilish tartibini bilasiz;
            </li>
            <li>main qaytganda goroutine'lar bilan nima bo'lishini tushunasiz va ularni to'g'ri kutasiz;</li>
            <li>dastur tugashining 8 yo'lini, ularda defer bajarilish-bajarilmasligini va exit kodlarini bilasiz;</li>
            <li>signal kelganda so'rovlarni yo'qotmasdan to'xtaydigan server yozasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Do'konning ish kuni">
          <p>
            <code>func main()</code> — do'kon <strong>mudirining ish kuni</strong>. Do'kon mudir kelganda ochiladi va
            mudir “ish kuni tugadi” deganda yopiladi. Ertalab, mudir kelishidan oldin, qorovul eshikni ochib, chiroqlarni
            yoqib qo'yadi — bu <code>init()</code>.
          </p>
          <p>
            Mudir ishni xodimlarga (goroutine'larga) bo'lib beradi. Muhim qoida: <strong>mudir ketishi bilan do'kon
            yopiladi</strong>, xodim mijozga xizmat qilayotgan bo'lsa ham. Yaxshi mudir ketishdan oldin hamma ishni
            tugatishini kutadi (<code>WaitGroup</code>).
          </p>
          <p>
            Do'kon turlicha yopilishi mumkin: mudir kassani sanab, chiroqni o'chirib ketadi (<code>return</code> +{" "}
            <code>defer</code>); yoki yong'in signali chalinadi va hamma darhol chiqib ketadi, kassa sanalmaydi (
            <code>os.Exit</code>). Eng yaxshi variant — <strong>“30 daqiqadan keyin yopilamiz”</strong> e'loni: yangi
            mijoz kirmaydi, ichkaridagilarga xizmat qilinadi. Bu graceful shutdown.
          </p>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="nazariya" title="func main() qoidalari">
        <h3>Imzo: argumentsiz, natijasiz</h3>
        <p>
          <code>main</code> hech narsa qabul qilmaydi va hech narsa qaytarmaydi. Boshqa imzolarni kompilyator rad etadi:
        </p>
        <Compare
          head={["Yozilgan", "Go 1.26 javobi"]}
          rows={[
            [<code key="a">func main()</code>, "✓ yagona to'g'ri shakl"],
            [<code key="b">{"func main(args []string)"}</code>, "func main must have no arguments and no return values"],
            [<code key="c">func main() int</code>, "func main must have no arguments and no return values"],
            [<code key="d">func main[T any]()</code>, "func main must have no type parameters"],
          ]}
        />
        <p>
          C yoki Java'dan kelganlar so'raydi: argumentlar va exit kod qayerda? Go ularni imzodan olib, standart
          kutubxonaga bergan:
        </p>
        <Compare
          head={["Kerak", "C / Java", "Go"]}
          rows={[
            ["Buyruq qatori argumentlari", "argv / String[] args", "os.Args (yoki flag paketi)"],
            ["Exit kod", "return 1 / System.exit(1)", "os.Exit(1)"],
            ["Muhit o'zgaruvchilari", "envp / System.getenv", "os.Getenv, os.Environ"],
          ]}
        />
        <p>
          Bu dizayn tasodifiy emas: <code>main</code> ning bitta shakli bor, shuning uchun har bir Go dasturi bir xil
          boshlanadi va hech qachon “qaysi variant?” degan savol tug'ilmaydi.
        </p>

        <h3>main — oddiy funksiya</h3>
        <p>
          Runtime uni maxsus chaqiradi, lekin tilning nuqtai nazaridan <code>main</code> boshqa funksiyalardan farq
          qilmaydi: uni o'zgaruvchiga olish, hatto o'zidan chaqirish ham mumkin (amalda bunga hech qachon ehtiyoj yo'q):
        </p>
        <CodeBlock
          code={`
            package main

            import "fmt"

            var n int

            func main() {
                n++
                fmt.Println("main chaqiruvi", n)
                if n < 3 {
                    main() // ruxsat etilgan, lekin hech qachon bunday qilmang
                }
            }
          `}
          output={`main chaqiruvi 1
main chaqiruvi 2
main chaqiruvi 3`}
        />
        <p>
          <code>init</code> bilan esa bunday emas: <code>init()</code> funksiyani kod ichidan chaqirib ham, unga murojaat
          qilib ham bo'lmaydi.
        </p>

        <h3>init() va bajarilish tartibi</h3>
        <p>
          <code>main</code> dan oldin har bir paketda ikkita narsa bajariladi: paket darajasidagi o'zgaruvchilar
          initsializatsiyasi va <code>init()</code> funksiyalar. <code>init</code> bitta faylda ham, bitta paketda ham
          bir nechta bo'lishi mumkin:
        </p>
        <CodeBlock
          title="main.go"
          code={`
            package main

            import "fmt"

            var x = initX()

            func initX() int {
                fmt.Println("1. paket o'zgaruvchisi: x")
                return 42
            }

            func init() { fmt.Println("2. birinchi init()") }

            func init() { fmt.Println("3. ikkinchi init() — bir faylda bir nechta bo'lishi mumkin") }

            func main() { fmt.Println("4. main(), x =", x) }
          `}
          output={`1. paket o'zgaruvchisi: x
2. birinchi init()
3. ikkinchi init() — bir faylda bir nechta bo'lishi mumkin
4. main(), x = 42`}
        />
        <p>
          Paketlar orasida tartib: avval import qilingan paketlar (bog'liqlik tartibida, har biri bir marta), eng oxirida{" "}
          <code>main</code> paketi, keyin <code>main()</code>. <code>init</code> ning batafsil qoidalari va unga oid
          xatolar (global holat, test qiyinligi) keyingi bo'limlarda. Hozircha bitta qoida yetarli: <strong>init
          ichida og'ir ish qilmang</strong> — u dasturning har bir ishga tushishida, hatto <code>-h</code> da ham
          bajariladi.
        </p>

        <h3>main qaytdi — dastur tugadi</h3>
        <p>
          Go spetsifikatsiyasidagi eng muhim qoidalardan biri:{" "}
          <em>
            “Dastur bajarilishi main funksiyasi qaytganda tugaydi. U boshqa (main bo'lmagan) goroutine'lar tugashini
            kutmaydi.”
          </em>
        </p>
        <CodeBlock
          code={`
            package main

            import (
                "fmt"
                "time"
            )

            func main() {
                go func() {
                    time.Sleep(100 * time.Millisecond)
                    fmt.Println("goroutine: ish tugadi") // hech qachon chiqmaydi
                }()
                fmt.Println("main: tugadim")
            }
          `}
          output={`main: tugadim`}
        />
        <p>
          Goroutine'lar haqida 3-qismda batafsil gaplashamiz. Hozircha to'g'ri usulni bilib qo'ying —{" "}
          <code>sync.WaitGroup</code>:
        </p>
        <CodeBlock
          highlight={[10, 12, 17]}
          code={`
            package main

            import (
                "fmt"
                "sync"
                "time"
            )

            func main() {
                var wg sync.WaitGroup
                for i := 1; i <= 3; i++ {
                    wg.Go(func() { // Go 1.25+: Add(1) + go + Done() bitta chaqiruvda
                        time.Sleep(time.Duration(i) * 50 * time.Millisecond)
                        fmt.Println("ishchi", i, "tugadi")
                    })
                }
                wg.Wait() // main barcha goroutine'larni kutadi
                fmt.Println("main: hammasi tugadi")
            }
          `}
          output={`ishchi 1 tugadi
ishchi 2 tugadi
ishchi 3 tugadi
main: hammasi tugadi`}
        />
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="tugash" title="Dastur tugashining 8 yo'li">
        <p>
          Dastur oddiy <code>return</code> dan tashqari yana yetti xil yo'l bilan tugashi mumkin. Har birida savol bitta:{" "}
          <strong>defer'lar bajariladimi va exit kod nima?</strong> Har bir holatni bosing (barchasi Go 1.26 da
          tekshirilgan):
        </p>
        <ExitPaths />
        <Compare
          head={["Yo'l", "main'ning defer'lari", "Exit kod", "Qachon ishlatiladi"]}
          rows={[
            ["main qaytdi", "✓", "0", "Hamma narsa yaxshi"],
            ["os.Exit(n)", "✗", "n (0–255)", "Faqat main'da, xatoni exit kodga aylantirish uchun"],
            ["log.Fatal", "✗", "1", "Kichik skriptlar; kutubxonada — hech qachon"],
            ["panic (recover'siz)", "✓", "2", "Dasturchi xatosi, davom etib bo'lmaydigan holat"],
            ["Boshqa goroutine'da panic", "✗", "2", "Hech qachon ataylab emas"],
            ["Signal (ushlanmagan)", "✗", "128+N (SIGINT: 130)", "Tashqi to'xtatish — ushlab, graceful tugatish kerak"],
            ["runtime.Goexit", "✓", "2 (fatal error)", "main'da — deyarli hech qachon"],
            ["Deadlock (select {})", "✗", "2 (fatal error)", "Xato"],
          ]}
        />

        <h3>Exit kod — dasturning boshqa dasturlar bilan “gaplashish” tili</h3>
        <p>
          Shell, <code>make</code>, CI, Docker, Kubernetes, systemd — hammasi dastur muvaffaqiyatli ishlagan-ishlamaganini
          faqat exit kod orqali biladi. <strong>0 — muvaffaqiyat, qolgan har qanday son — xato.</strong> Konvensiyalar:
          1 — umumiy xato, 2 — noto'g'ri foydalanish (Go'da panic ham 2), 128+N — N-signal bilan o'ldirilgan.
        </p>
        <Terminal
          title="exit kod amalda"
          lines={[
            { cmd: "./app && echo ok || echo xato", out: "ishlayapman...\nxato" },
            { cmd: "./app; echo $?", out: "ishlayapman...\n3" },
            { cmd: "./exit256; echo $?        # os.Exit(256)", out: "0" },
          ]}
        />
        <p>
          Oxirgi holat tuzoq: Unix'da exit kod 8 bitli, shuning uchun <code>os.Exit(256)</code> “muvaffaqiyat” bo'lib
          qoladi. Kodlarni 0–125 oralig'ida saqlang.
        </p>
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Kod misollari">
        <h3>1. os.Exit defer'ni o'tkazib yuboradi</h3>
        <CodeBlock
          highlight={[9, 11]}
          code={`
            package main

            import (
                "fmt"
                "os"
            )

            func main() {
                defer fmt.Println("defer: tozalash") // os.Exit bilan bajarilmaydi!
                fmt.Println("ishlayapman...")
                os.Exit(3)
            }
          `}
          output={`ishlayapman...
$ echo $?
3`}
        />
        <p>
          Shuning uchun <code>os.Exit</code> (va <code>log.Fatal</code>) faqat bitta joyda bo'ladi: <code>main</code> ning
          eng oxirida, hech qanday muhim defer qolmaganda. <Link href="/learn/1-8">1.8</Link> darsdagi{" "}
          <code>run() error</code> patternining yana bir afzalligi shu: <code>run</code> ichidagi barcha defer'lar u
          qaytganda bajariladi, <code>os.Exit</code> esa undan keyin keladi.
        </p>

        <h3>2. run() bilan defer'larni saqlab qolish</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                func main() {
                    f, err := os.Create("report.txt")
                    if err != nil {
                        log.Fatal(err)
                    }
                    defer f.Close()
                    w := bufio.NewWriter(f)
                    defer w.Flush()

                    if err := writeReport(w); err != nil {
                        log.Fatal(err) // Flush va Close bajarilmaydi — fayl yarim yozilgan!
                    }
                }
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                func main() {
                    if err := run(); err != nil {
                        fmt.Fprintln(os.Stderr, "report:", err)
                        os.Exit(1) // run'ning barcha defer'lari allaqachon bajarilgan
                    }
                }

                func run() error {
                    f, err := os.Create("report.txt")
                    if err != nil {
                        return err
                    }
                    defer f.Close()
                    w := bufio.NewWriter(f)
                    if err := writeReport(w); err != nil {
                        return err
                    }
                    return w.Flush()
                }
              `}
            />
          }
        />

        <h3>3. Graceful shutdown: signal kelganda so'rovlarni yo'qotmaslik</h3>
        <p>
          Production server <code>docker stop</code> yoki Kubernetes'dan <code>SIGTERM</code>, terminalda Ctrl+C dan{" "}
          <code>SIGINT</code> oladi. Signalni ushlamasangiz, jarayon darhol o'ladi va ochiq so'rovlar uziladi.{" "}
          <code>signal.NotifyContext</code> signalni <code>context</code> bekor qilinishiga aylantiradi:
        </p>
        <CodeBlock
          title="server/main.go"
          highlight={[18, 19, 21, 23, 45, 52]}
          code={`
            // Command server — signal kelganda so'rovlarni yo'qotmasdan to'xtaydigan HTTP server.
            package main

            import (
                "context"
                "errors"
                "fmt"
                "log/slog"
                "net/http"
                "os"
                "os/signal"
                "syscall"
                "time"
            )

            func main() {
                // Ctrl+C (SIGINT) yoki Kubernetes/Docker yuboradigan SIGTERM kelganda ctx bekor qilinadi.
                ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
                defer stop()

                if err := run(ctx, ":8080"); err != nil {
                    slog.Error("server to'xtadi", "err", err)
                    os.Exit(1)
                }
                slog.Info("server toza yopildi")
            }

            func run(ctx context.Context, addr string) error {
                mux := http.NewServeMux()
                mux.HandleFunc("GET /slow", func(w http.ResponseWriter, r *http.Request) {
                    time.Sleep(2 * time.Second) // uzoq davom etadigan so'rov
                    fmt.Fprintln(w, "tayyor")
                })
                srv := &http.Server{Addr: addr, Handler: mux}

                errCh := make(chan error, 1)
                go func() {
                    slog.Info("tinglayapman", "addr", addr)
                    errCh <- srv.ListenAndServe() // bloklanadi
                }()

                select {
                case err := <-errCh: // server o'zi yiqildi (masalan port band)
                    return err
                case <-ctx.Done(): // signal keldi
                    slog.Info("signal olindi, yopilmoqda...")
                }

                // Yangi ulanishlarni qabul qilmaydi, ochiq so'rovlarni 10 soniyagacha kutadi.
                shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
                defer cancel()
                if err := srv.Shutdown(shutdownCtx); err != nil {
                    return fmt.Errorf("shutdown: %w", err)
                }
                if err := <-errCh; !errors.Is(err, http.ErrServerClosed) {
                    return err
                }
                return nil
            }
          `}
          output={`# 1-terminal                                 # 2-terminal
$ ./server
INFO tinglayapman addr=:8080
                                             $ curl localhost:8080/slow   # 2 soniyalik so'rov
^C                                           # so'rov davomida Ctrl+C
INFO signal olindi, yopilmoqda...
                                             tayyor                       # so'rov to'liq bajarildi!
INFO server toza yopildi
$ echo $?
0

# port band bo'lsa:
$ ./server
INFO tinglayapman addr=:8080
ERROR server to'xtadi err="listen tcp :8080: bind: address already in use"
$ echo $?
1`}
        />
        <p>
          Tajribada so'rov signal kelgandan keyin ham to'liq bajarildi (mijoz 2,0 soniyada <code>tayyor</code> oldi),
          server esa 0 kodi bilan chiqdi. <code>context</code>, <code>net/http</code>, <code>select</code> va kanallar
          keyingi qismlarda batafsil. Bu yerda tuzilishga e'tibor bering: <code>main</code> signalni sozlaydi va xatoni
          exit kodga aylantiradi, qolgan hamma narsa <code>run(ctx)</code> da.
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="runtime.main: main() atrofida nima bor">
          <p>
            Sizning <code>main</code> ingizni <code>runtime.main</code> chaqiradi (1.8 darsdagi{" "}
            <code>go:linkname main_main main.main</code>). Soddalashtirilgan ko'rinishi (<code>runtime/proc.go</code>):
          </p>
          <CodeBlock
            code={`
              func main() { // runtime.main — birinchi goroutine'da ishlaydi
                  // ... GC, scheduler va sysmon'ni ishga tushirish ...
                  doInit(runtime_inittasks)       // runtime paketining o'z init'lari
                  for m := &firstmoduledata; ; m = m.next {
                      doInit(m.inittasks)         // barcha paketlar: o'zgaruvchilar + init()
                      if m == last { break }
                  }
                  fn := main_main                 // sizning main.main
                  fn()
                  // ... panic boshqa goroutine'da davom etayotgan bo'lsa, uni kutadi ...
                  exit(0)                         // qolgan goroutine'lar shunchaki to'xtaydi
              }
            `}
          />
          <p>
            Ikkita amaliy xulosa. <strong>Birinchi:</strong> goroutine'larning “to'xtashi” — bu ularni ehtiyotkorlik bilan
            tugatish emas, butun jarayonning yo'q bo'lishi. Ularning defer'lari ham, tranzaksiyalari ham, ochiq fayllari ham
            hech qanday imkoniyat olmaydi. <strong>Ikkinchi:</strong> <code>main</code> qaytgandan keyin “keyin
            bajariladigan” hech qanday mexanizm yo'q (Java'dagi shutdown hook yoki C'dagi <code>atexit</code> kabi).
            Tozalash kerak bo'lsa, u main ichida, defer yoki aniq chaqiruv bilan bo'lishi kerak.
          </p>
          <p>
            <strong>Signallar.</strong> Go runtime har bir signalga o'z handler'ini o'rnatadi. <code>SIGINT</code> /{" "}
            <code>SIGTERM</code> uchun, agar dastur <code>signal.Notify</code> chaqirmagan bo'lsa, runtime jarayonni o'sha
            signal bilan o'ldiradi (shell <code>130</code> / <code>143</code> ko'rsatadi). Nozik holat: jarayon ishga
            tushganda <code>SIGINT</code> e'tiborsiz qilingan bo'lsa (masalan, shell'da <code>trap "" INT</code> yoki{" "}
            <code>nohup</code>), Go ham uni e'tiborsiz qoldiradi — biz tajribada buni ko'rdik: dastur Ctrl+C ga javob
            bermadi. <code>NotifyContext</code> dan qaytgan <code>stop()</code> signalni standart holatga qaytaradi:
            uni signal kelgandan keyin chaqirsangiz, ikkinchi Ctrl+C dasturni darhol to'xtatadi — “osilib qolgan”
            shutdown'dan qutulish yo'li.
          </p>
        </Callout>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "☸️", title: "Kubernetes / Docker", body: "SIGTERM → graceful shutdown → terminationGracePeriodSeconds (standart 30s) ichida tugash. Aks holda SIGKILL va uzilgan so'rovlar." },
            { icon: "🧰", title: "CLI vositalar", body: "Exit kod — skriptlar bilan shartnoma: 0 muvaffaqiyat, 1 xato, 2 noto'g'ri foydalanish. grep, go vet, linterlar shunday ishlaydi." },
            { icon: "⚙️", title: "Worker va consumer'lar", body: "Signal kelganda navbatdan yangi xabar olishni to'xtatib, joriy xabarni tugatish, keyin chiqish." },
            { icon: "🔁", title: "CI pipeline", body: "go test, go vet, golangci-lint xatoda nol bo'lmagan kod qaytaradi — CI shu orqali build'ni to'xtatadi. O'z vositalaringiz ham shunday bo'lishi kerak." },
            { icon: "🗄️", title: "Resurslarni yopish", body: "DB ulanishlari, fayllar, buferlar: run() ichidagi defer'lar orqali, os.Exit'dan oldin." },
            { icon: "📊", title: "Telemetriya", body: "Tracing/metrics exporter'lar buferini main tugashidan oldin flush qilish (Shutdown(ctx)) — aks holda oxirgi ma'lumotlar yo'qoladi." },
          ]}
        />
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>os.Exit va log.Fatal — faqat main'da, faqat oxirida</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                // internal/config/config.go
                func Load(path string) Config {
                    data, err := os.ReadFile(path)
                    if err != nil {
                        log.Fatal(err) // kutubxona butun dasturni o'ldiradi!
                    }
                    // ...
                }
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                // internal/config/config.go
                func Load(path string) (Config, error) {
                    data, err := os.ReadFile(path)
                    if err != nil {
                        return Config{}, fmt.Errorf("config o'qish: %w", err)
                    }
                    // ...
                }
              `}
            />
          }
        />
        <p>Qaror qabul qilish (davom etish yoki chiqish) chaqiruvchining ishi. Kutubxona faqat xato qaytaradi.</p>

        <h3>Goroutine'larni kutib, keyin chiqing</h3>
        <DoDont
          bad={<CodeBlock code={`go sendMetrics()\ntime.Sleep(time.Second) // "yetib qolar"`} />}
          good={<CodeBlock code={`var wg sync.WaitGroup\nwg.Go(sendMetrics)\nwg.Wait()`} />}
        />

        <h3>Signalni ushlang (servislar uchun)</h3>
        <DoDont
          bad={<CodeBlock code={`func main() {\n    log.Fatal(http.ListenAndServe(":8080", mux))\n}`} />}
          good={<CodeBlock code={`ctx, stop := signal.NotifyContext(context.Background(),\n    os.Interrupt, syscall.SIGTERM)\ndefer stop()\n// ... srv.Shutdown(ctx) — server misolidagi kabi`} />}
        />

        <h3>Xato bo'lsa — nol bo'lmagan kod va stderr</h3>
        <DoDont
          bad={<CodeBlock code={`if err != nil {\n    fmt.Println("xato:", err) // stdout'ga, exit 0\n    return\n}`} />}
          good={<CodeBlock code={`if err != nil {\n    fmt.Fprintln(os.Stderr, "app:", err)\n    os.Exit(1)\n}`} />}
        />
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. Goroutine natijasi yo'qoldi">
          <p>
            <code>go doWork()</code> dan keyin <code>main</code> tugadi va ish bajarilmay qoldi. Hech qanday xato yoki
            ogohlantirish chiqmaydi — eng xavfli tomoni shu. Yechim: <code>sync.WaitGroup</code>, kanal yoki{" "}
            <code>errgroup</code> bilan kutish. <code>time.Sleep</code> — yechim emas.
          </p>
        </Callout>
        <Callout type="danger" title="2. log.Fatal / os.Exit defer'ni “yeydi”">
          <p>
            <code>defer tx.Rollback()</code>, <code>defer w.Flush()</code>, <code>defer f.Close()</code> — <code>os.Exit</code>{" "}
            bilan hech biri ishlamaydi. Natija: yarim yozilgan fayl, ochiq qolgan tranzaksiya. Yechim: barcha ish{" "}
            <code>run() error</code> da, <code>os.Exit</code> faqat main'ning oxirgi qatorida.
          </p>
        </Callout>
        <Callout type="warning" title="3. Xato bo'lsa ham exit 0">
          <p>
            <code>main</code> da xatoni chop etib <code>return</code> qilish — dastur “muvaffaqiyatli” tugaydi. CI, cron va{" "}
            <code>&&</code> zanjirlari xatoni sezmaydi. Xato holatida doim <code>os.Exit(1)</code> (yoki boshqa nol bo'lmagan
            kod).
          </p>
        </Callout>
        <Callout type="warning" title="4. Faqat SIGINT ni ushlash">
          <p>
            <code>signal.NotifyContext(ctx, os.Interrupt)</code> lokal sinovda ishlaydi, lekin Docker va Kubernetes{" "}
            <code>SIGTERM</code> yuboradi. Natija: lokal graceful, production'da esa yo'q. Ikkalasini ham ushlang:{" "}
            <code>os.Interrupt, syscall.SIGTERM</code>.
          </p>
        </Callout>
        <Callout type="warning" title="5. Docker'da PID 1 va shell form">
          <p>
            <code>CMD ./server</code> (shell form) dasturni <code>/bin/sh -c</code> orqali ishga tushiradi. Shell PID 1 bo'lib
            qolsa, <code>docker stop</code> yuborgan SIGTERM shell'ga boradi, Go dasturiga emas, va 10 soniyadan keyin
            konteyner SIGKILL bilan o'ldiriladi.{" "}
            <code>{'CMD ["./server"]'}</code> (exec form) ishlating.
          </p>
        </Callout>
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <Compare
          head={["", "Go", "C", "Java", "Python", "Rust"]}
          rows={[
            ["Imzo", "func main()", "int main(int argc, char **argv)", "static void main(String[] args)", "— (modul darajasi)", "fn main() yoki fn main() -> Result"],
            ["Argumentlar", "os.Args", "argv", "args", "sys.argv", "std::env::args()"],
            ["Exit kod", "os.Exit(n)", "return n / exit(n)", "System.exit(n)", "sys.exit(n)", "std::process::exit(n) / Err → 1"],
            ["Fon oqimlarni kutadimi", "Yo'q", "Yo'q (exit)", "Ha (non-daemon thread'lar)", "Ha (non-daemon)", "Yo'q"],
            ["Chiqishdagi hook'lar", "Yo'q", "atexit()", "Runtime.addShutdownHook", "atexit", "Drop (exit'da emas)"],
          ]}
        />
        <p>
          Java va Python'dan kelganlar uchun eng katta farq: u yerda dastur oddiy thread'lar tugashini kutadi, Go'da esa
          yo'q. Go'da kutish har doim aniq yoziladi.
        </p>
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "main funksiyasi qaytganda ishlayotgan goroutine'lar bilan nima bo'ladi?",
              a: (
                <p>
                  Ular darhol to'xtaydi: runtime <code>main.main</code> qaytgach <code>exit(0)</code> chaqiradi, boshqa
                  goroutine'larni kutmaydi va ularning defer'larini bajarmaydi. Bu spetsifikatsiyada yozilgan. Natija kerak
                  bo'lsa — <code>sync.WaitGroup</code>, kanallar yoki <code>errgroup</code> bilan aniq kutish kerak.
                </p>
              ),
            },
            {
              q: "os.Exit va panic ning farqi nima? Qaysi birida defer bajariladi?",
              a: (
                <p>
                  <code>os.Exit(n)</code> jarayonni darhol n kodi bilan tugatadi: defer'lar bajarilmaydi, stack trace yo'q.{" "}
                  <code>panic</code> stack bo'ylab ko'tarilib, joriy goroutine'dagi barcha defer'larni bajaradi; recover
                  qilinmasa, stack trace chiqarib 2 kodi bilan tugatadi. <code>log.Fatal</code> — os.Exit(1) ning o'zi.
                  Boshqa goroutine'dagi panic esa main'ning defer'larini bajartirmaydi.
                </p>
              ),
            },
            {
              q: "Nega Go'da main argument olmaydi va qiymat qaytarmaydi?",
              a: (
                <p>
                  Soddalik va bir xillik uchun: kirish nuqtasining bitta shakli bor. Argumentlar <code>os.Args</code> /{" "}
                  <code>flag</code> da, exit kod <code>os.Exit</code> da, muhit <code>os.Getenv</code> da — istalgan joydan
                  olish mumkin. Kompilyator boshqa imzolarni rad etadi: “func main must have no arguments and no return
                  values”.
                </p>
              ),
            },
            {
              q: "Kubernetes'da servisingiz graceful shutdown qilishi uchun nima qilasiz?",
              a: (
                <p>
                  <code>signal.NotifyContext</code> bilan <code>SIGTERM</code> va <code>SIGINT</code> ni ushlayman. Signal
                  kelganda <code>http.Server.Shutdown(ctx)</code> — yangi ulanishlarni qabul qilmaydi, ochiqlarini timeout
                  bilan kutadi; keyin worker'lar, DB pool, telemetriya flush. Timeout{" "}
                  <code>terminationGracePeriodSeconds</code> dan (standart 30s) kichik bo'lishi kerak. Docker'da exec form{" "}
                  <code>CMD</code>, shunda signal to'g'ridan-to'g'ri dasturga boradi.
                </p>
              ),
            },
            {
              q: "init() va main() qanday tartibda ishlaydi?",
              a: (
                <p>
                  Avval import qilingan paketlar bog'liqlik tartibida initsializatsiya qilinadi: har birida paket darajasidagi
                  o'zgaruvchilar, keyin uning <code>init()</code> funksiyalari (fayllar va paydo bo'lish tartibida). Har bir
                  paket bir marta. Oxirida <code>main</code> paketi va undan keyin <code>main()</code>. <code>init</code>{" "}
                  bir paketda bir nechta bo'lishi mumkin va uni qo'lda chaqirib bo'lmaydi.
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
              q: "func main(args []string) {} kompilyatsiya bo'ladimi?",
              options: ["Ha, args = os.Args", "Yo'q: func main must have no arguments and no return values", "Ha, lekin ogohlantirish bilan", "Faqat Go 1.22+ da"],
              answer: 1,
              explain: "main ning yagona shakli — func main(). Argumentlar os.Args orqali olinadi.",
            },
            {
              q: "main'da 'defer fmt.Println(\"A\")' va keyin 'os.Exit(0)'. Nima chiqadi?",
              options: ["A", "Hech narsa", "A va exit kodi", "panic"],
              answer: 1,
              explain: "os.Exit defer'larni bajarmaydi. Buferlangan chiqish ham yo'qolishi mumkin.",
            },
            {
              q: "Recover qilinmagan panic bilan tugagan Go dasturining exit kodi?",
              options: ["0", "1", "2", "255"],
              answer: 2,
              explain: "Go runtime panic va fatal error'larda 2 kodi bilan chiqadi. log.Fatal esa 1.",
            },
            {
              q: "main 'go work()' ni ishga tushirib darhol qaytdi. work() nima bo'ladi?",
              options: [
                "main uni kutadi",
                "Fon rejimida ishlashda davom etadi",
                "Jarayon bilan birga to'xtaydi, defer'lari bajarilmaydi",
                "Runtime ogohlantirish beradi",
              ],
              answer: 2,
              explain: "main qaytishi = jarayon tugashi. Goroutine'lar uchun hech qanday imkoniyat berilmaydi.",
            },
            {
              q: "Kubernetes pod'ni to'xtatganda dasturga birinchi bo'lib qaysi signal keladi?",
              options: ["SIGINT", "SIGKILL", "SIGTERM", "SIGHUP"],
              answer: 2,
              explain: "Avval SIGTERM, grace period (standart 30s) tugagach SIGKILL. SIGKILL ni ushlab bo'lmaydi.",
            },
            {
              q: "os.Exit(256) bilan tugagan dasturdan keyin Linux'da echo $? nima ko'rsatadi?",
              options: ["256", "1", "0", "255"],
              answer: 2,
              explain: "Unix exit kodi 8 bitli: 256 mod 256 = 0, ya'ni 'muvaffaqiyat'. Kodlarni kichik saqlang.",
            },
          ]}
        />
      </Section>

      {/* 13 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="Tugash yo'llari laboratoriyasi" level="boshlang'ich">
          <p>
            Bitta dastur yozing: u birinchi argumentga qarab (<code>return</code>, <code>exit</code>, <code>fatal</code>,{" "}
            <code>panic</code>, <code>gopanic</code>) har xil yo'l bilan tugasin. <code>main</code> boshida{" "}
            <code>{'defer fmt.Println("defer ishladi")'}</code> bo'lsin. Har bir variant uchun natija va{" "}
            <code>echo $?</code> ni jadvalga yozing va darsdagi jadval bilan solishtiring. Bonus: uzoq{" "}
            <code>time.Sleep</code> qo'shib, Ctrl+C bosing va <code>echo $?</code> ni ko'ring.
          </p>
        </Exercise>

        <Exercise
          title="Parallel yuklovchi"
          level="o'rta"
          solution={
            <CodeBlock
              code={`
                package main

                import (
                    "fmt"
                    "os"
                    "sync"
                    "time"
                )

                func download(name string) error {
                    time.Sleep(100 * time.Millisecond) // tarmoq o'rniga
                    if name == "c.txt" {
                        return fmt.Errorf("%s: 404", name)
                    }
                    return nil
                }

                func main() {
                    if err := run([]string{"a.txt", "b.txt", "c.txt"}); err != nil {
                        fmt.Fprintln(os.Stderr, "xato:", err)
                        os.Exit(1)
                    }
                }

                func run(files []string) error {
                    var (
                        wg   sync.WaitGroup
                        mu   sync.Mutex
                        errs []error
                    )
                    for _, f := range files {
                        wg.Go(func() {
                            if err := download(f); err != nil {
                                mu.Lock()
                                errs = append(errs, err)
                                mu.Unlock()
                                return
                            }
                            fmt.Println("yuklandi:", f)
                        })
                    }
                    wg.Wait()
                    if len(errs) > 0 {
                        return errs[0]
                    }
                    return nil
                }
                // natija (tartib har xil bo'lishi mumkin):
                // yuklandi: a.txt
                // yuklandi: b.txt
                // xato: c.txt: 404      → exit 1
              `}
            />
          }
        >
          <p>
            Uchta “faylni” parallel yuklaydigan dastur yozing (<code>download</code> funksiyasi <code>time.Sleep</code> bilan
            simulyatsiya qilinsin, bittasi xato qaytarsin). Talablar: main barcha goroutine'larni kutsin; birorta xato bo'lsa
            exit kod 1, xabar stderr'ga; <code>os.Exit</code> faqat main'da. (<code>sync.Mutex</code> 3-qismda — hozircha
            yechimdan ko'chiring.)
          </p>
        </Exercise>

        <Exercise
          title="Graceful worker"
          level="o'rta"
          solution={
            <CodeBlock
              code={`
                func main() {
                    ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
                    defer stop()
                    for i := 1; ; i++ {
                        select {
                        case <-ctx.Done():
                            fmt.Println("to'xtash signali — joriy ish tugadi, chiqyapman")
                            return
                        default:
                        }
                        fmt.Println("vazifa", i, "boshlandi")
                        time.Sleep(time.Second) // vazifani bo'lib bo'lmaydi
                        fmt.Println("vazifa", i, "tugadi")
                    }
                }
                // ./worker, keyin vazifa o'rtasida Ctrl+C:
                // vazifa 1 boshlandi / vazifa 1 tugadi / vazifa 2 boshlandi
                // ^C
                // vazifa 2 tugadi
                // to'xtash signali — joriy ish tugadi, chiqyapman      → exit 0
              `}
            />
          }
        >
          <p>
            Har soniyada bitta “vazifa” bajaradigan worker yozing. Ctrl+C bosilganda u joriy vazifani oxirigacha bajarib,
            keyingisini boshlamasdan 0 kodi bilan chiqsin. Server misolidagi <code>signal.NotifyContext</code> dan
            foydalaning.
          </p>
        </Exercise>
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "func main() — argumentsiz va natijasiz. Argumentlar os.Args / flag da, exit kod os.Exit da. Boshqa imzolarni kompilyator rad etadi.",
            "Tartib: import qilingan paketlar (o'zgaruvchilar → init) → main paketi → main(). init bir nechta bo'lishi mumkin, uni chaqirib bo'lmaydi.",
            "main qaytdi = dastur tugadi. Boshqa goroutine'lar kutilmaydi va ularning defer'lari bajarilmaydi — WaitGroup bilan aniq kuting.",
            "os.Exit va log.Fatal defer'larni o'tkazib yuboradi. Ular faqat main'ning oxirida, run() error dan keyin bo'lsin.",
            "panic defer'larni bajaradi va 2 kodi bilan tugaydi. Boshqa goroutine'dagi panic ham butun dasturni yiqitadi.",
            "Exit kod — dasturning tashqi dunyo bilan shartnomasi: 0 muvaffaqiyat, xatoda nol bo'lmagan kod va stderr. Unix'da 8 bit (256 → 0).",
            "Servislar SIGTERM va SIGINT ni signal.NotifyContext bilan ushlab, Shutdown(ctx) bilan graceful tugashi kerak. Docker'da exec form CMD.",
          ]}
        />
      </Section>
    </>
  );
}
