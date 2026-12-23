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
  StepPlayer,
  Terminal,
  UseCases,
} from "@/components/lesson";
import { GodebugResolver } from "@/components/viz/1-2-godebug-resolver";
import { VersionRunner } from "@/components/viz/1-2-version-runner";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.2",
  summary:
    "Nega 2012-yilda yozilgan Go kodi bugun ham o'zgarishsiz kompilyatsiya bo'ladi: va'da nimani kafolatlaydi, nimani kafolatlamaydi, va Go jamoasi uni buzmasdan tilni qanday rivojlantiradi (go.mod versiyasi, GODEBUG).",
  level: "o'rta",
  minutes: 30,
  prerequisites: ["1-1"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          Tasavvur qiling: kompaniyangizda 5 yil oldin yozilgan, 300 000 qatorlik to'lov servisi bor. Yangi Go versiyasi chiqdi
          — u tezroq, xavfsizroq, xotirani kamroq ishlatadi. Savol: <strong>yangilashga qo'rqmasdan o'tsa bo'ladimi?</strong>
        </p>
        <p>
          Ko'p tillarda javob — “ehtiyot bo'ling”. Python 2 dan 3 ga o'tish sanoatga o'n yildan ortiq vaqt va ulkan mablag'
          sarflatdi. Go'da esa javob deyarli har doim — <strong>ha</strong>. Buning sababi —{" "}
          <strong>Go 1 moslik va'dasi</strong> (Go 1 compatibility promise). U Go'ning korxonalar tomonidan shunchalik keng
          qabul qilinishining eng muhim, lekin eng kam tilga olinadigan sabablaridan biri.
        </p>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>va'da aynan nimani kafolatlashini va nimani kafolatlamasligini aniq bilasiz;</li>
            <li>qaysi kod yozish odatlari kelajakda sinishi mumkinligini va ulardan qanday qochishni bilasiz;</li>
            <li>
              Go 1.22 dagi loop o'zgarishi kabi “buzuvchi” yangiliklar va'dani buzmasdan qanday kiritilganini tushunasiz
              (<code>go.mod</code> versiyasi);
            </li>
            <li>
              <code>GODEBUG</code> mexanizmi bilan eski xatti-harakatni qanday qaytarishni va toolchain'ni xavfsiz
              yangilashni bilasiz.
            </li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Elektr rozetkasi">
          <p>
            Uyingizdagi rozetka standarti o'nlab yillar davomida o'zgarmaydi. 20 yil oldin sotib olingan choynakni bugungi
            uyga olib kelsangiz — ishlaydi. Shu bilan birga elektr stansiyalari, simlar, hisoblagichlar to'xtovsiz
            yangilanadi: tok arzonroq, ishonchliroq, xavfsizroq bo'ladi.
          </p>
          <p>
            Go 1 va'dasi — o'sha rozetka. <strong>“Rozetka”</strong> — bu til spetsifikatsiyasi va standart kutubxona API'si:
            ular buzilmaydi. <strong>“Stansiya”</strong> — kompilyator, runtime, garbage collector: ular har 6 oyda
            yaxshilanadi. Sizning “choynagingiz” — eski kodingiz — shunchaki yangi va tezroq tokdan bahramand bo'ladi.
          </p>
        </Callout>
        <p>
          Lekin bir istisno bor: agar siz choynakni rozetkaga emas, to'g'ridan-to'g'ri devordagi simlarga ulagan bo'lsangiz
          (ya'ni hujjatlashtirilmagan ichki xatti-harakatga tayangan bo'lsangiz) — elektrik simlarni almashtirganda u ishlamay
          qolishi mumkin. Bu darsning katta qismi aynan shu “devordagi simlar” haqida.
        </p>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="vada" title="Va'daning o'zi">
        <p>
          2012-yil martida Go 1.0 bilan birga “Go 1 and the Future of Go Programs” nomli hujjat e'lon qilindi. Uning asosiy
          g'oyasi bitta jumlada:
        </p>
        <blockquote className="my-6 border-l-4 border-go bg-go/5 py-3 pl-5 pr-4 text-lg italic text-zinc-200">
          Go 1 spetsifikatsiyasiga muvofiq yozilgan dasturlar o'sha spetsifikatsiyaning butun umri davomida o'zgarishsiz
          to'g'ri kompilyatsiya bo'lishi va ishlashi davom etadi.
          <div className="mt-2 text-sm not-italic text-zinc-500">— Go 1 moslik hujjatining mazmuni (erkin tarjima)</div>
        </blockquote>

        <h3>Uch muhim tafsilot</h3>
        <ol>
          <li>
            <strong>Bu manba kodi (source) darajasidagi moslik.</strong> Kodingizni yangi Go bilan qayta kompilyatsiya
            qilsangiz — ishlaydi. Lekin Go 1.20 da kompilyatsiya qilingan <code>.a</code> fayllar yoki plugin'lar Go 1.26
            bilan ishlashi kafolatlanmaydi (binary moslik yo'q). Go'da odatda hamma narsa manbadan quriladi, shuning uchun bu
            amalda muammo emas.
          </li>
          <li>
            <strong>Ikki narsa himoyalangan:</strong> til spetsifikatsiyasi va standart kutubxonaning eksport qilingan
            API'lari. <code>golang.org/x/...</code> paketlari bu va'daga kirmaydi — ular yumshoqroq qoidalar bilan
            rivojlanadi.
          </li>
          <li>
            <strong>Deprecated ≠ o'chirilgan.</strong> Go'da API eskirgan (deprecated) deb belgilanishi mumkin, lekin u
            olib tashlanmaydi. Masalan, <code>io/ioutil</code> paketi Go 1.16 dan beri eskirgan, ammo bugun ham ishlaydi.
          </li>
        </ol>

        <CodeBlock
          title="old.go — 2012-yil uslubida yozilgan kod"
          highlight={[5, 10]}
          code={`
            package main

            import (
                "fmt"
                "io/ioutil" // Go 1.16 dan beri "deprecated"
                "strings"
            )

            func main() {
                data, err := ioutil.ReadAll(strings.NewReader("2012-yilgi kod hali ham ishlaydi"))
                if err != nil {
                    panic(err)
                }
                fmt.Println(string(data))
            }
          `}
          output={`2012-yilgi kod hali ham ishlaydi`}
        />
        <p>
          Bu kod Go 1.26 da hech qanday ogohlantirishsiz kompilyatsiya bo'ladi va hatto <code>go vet</code> ham
          e'tiroz bildirmaydi. Bugun uni <code>io.ReadAll</code> bilan yozgan ma'qul (IDE va <code>staticcheck</code> buni
          eslatadi), lekin <em>majbur emassiz</em>.
        </p>

        <h3>Turli versiyalarda sinab ko'ring</h3>
        <p>Senariyni tanlang va “Barcha versiyalarda” tugmasini bosing:</p>
        <VersionRunner />
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="kafolatlanmaydi" title="Va'da nimani kafolatlamaydi">
        <p>
          Va'da halol: u o'z chegaralarini ochiq yozib qo'ygan. Mana bu istisnolar — senior dasturchi ularni yoddan bilishi
          kerak:
        </p>
        <UseCases
          items={[
            {
              icon: "🛡️",
              title: "Xavfsizlik",
              body: "Agar xavfsizlik teshigini yopish uchun mos kelmaydigan o'zgarish zarur bo'lsa, xavfsizlik ustun. Masalan, eski va zaif TLS sozlamalari standart bo'yicha o'chiriladi.",
            },
            {
              icon: "❓",
              title: "Spetsifikatsiyada aniqlanmagan xatti-harakat",
              body: "Spetsifikatsiya biror narsani kafolatlamasa (masalan, map aylanish tartibi), unga tayangan kod kelajakda boshqacha ishlashi mumkin.",
            },
            {
              icon: "🐛",
              title: "Bug'lar va spetsifikatsiya xatolari",
              body: "Kompilyator yoki kutubxona spetsifikatsiyaga zid ishlasa, bu bug tuzatiladi — hatto kimdir o'sha bug'ga tayangan bo'lsa ham.",
            },
            {
              icon: "🧱",
              title: "Kalitsiz struct literal'lar",
              body: "Boshqa paketdagi struct'ni geo.Point{1, 2} ko'rinishida yaratsangiz, paketga yangi maydon qo'shilganda kodingiz sinadi.",
            },
            {
              icon: "🔀",
              title: "Yangi metodlar",
              body: "Standart turga yangi metod qo'shilishi mumkin. Agar siz shu turni embed qilgan bo'lsangiz, nomlar to'qnashuvi (ambiguous selector) paydo bo'lishi mumkin.",
            },
            {
              icon: "⚠️",
              title: "Dot-import va unsafe",
              body: "import . \"pkg\" yangi nomlar bilan to'qnashishi mumkin. unsafe paketi ichki tuzilishga tayanadi — u bo'yicha hech qanday kafolat yo'q.",
            },
          ]}
        />
        <Callout type="info" title="Yana kafolatlanmaydiganlar">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Unumdorlik</strong> — odatda har versiyada yaxshilanadi, lekin aniq tezlik va'da qilinmaydi.
            </li>
            <li>
              <strong>Vositalar</strong> — <code>go</code> buyrug'ining flag'lari, chiqish formati va xatti-harakati o'zgarishi
              mumkin.
            </li>
            <li>
              <strong>Xato matnlari</strong> — <code>err.Error()</code> satrini solishtirish ishonchsiz;{" "}
              <code>errors.Is</code>/<code>errors.As</code> dan foydalaning.
            </li>
            <li>
              <strong>Runtime ichki tafsilotlari</strong> — goroutine stack hajmi, GC qachon ishga tushishi, scheduler
              tartibi.
            </li>
          </ul>
        </Callout>

        <h3>Istisno amalda: kalitsiz struct literal</h3>
        <p>
          Tasavvur qiling, siz tashqi <code>geo</code> paketidan foydalanyapsiz. Kodingizda ikki xil literal bor:
        </p>
        <CodeBlock
          title="app/main.go"
          highlight={[10]}
          code={`
            package main

            import (
                "fmt"

                "example.com/lit/geo"
            )

            func main() {
                a := geo.Point{1, 2}       // kalitsiz (unkeyed)
                b := geo.Point{X: 1, Y: 2} // kalitli (keyed)
                fmt.Println(a, b)
            }
          `}
          output={`{1 2} {1 2}`}
        />
        <p>
          Hammasi ishlaydi. Endi <code>geo</code> muallifi yangi versiyada <code>Point</code> ga <code>Z</code> maydonini
          qo'shdi — bu uning nuqtai nazaridan mutlaqo mos (backward compatible) o'zgarish:
        </p>
        <CodeBlock
          title="geo/geo.go (yangi versiya)"
          highlight={[5]}
          code={`
            package geo

            type Point struct {
                X, Y float64
                Z    float64 // yangi versiyada qo'shildi
            }
          `}
        />
        <Terminal
          title="bash"
          lines={[
            { cmd: "go build ./app", out: "app/main.go:10:21: too few values in struct literal of type geo.Point" },
            { cmd: "go vet ./app   # aslida vet buni oldindan ogohlantirgan edi:", out: "app/main.go:10:7: example.com/lit/geo.Point struct literal uses unkeyed fields" },
          ]}
        />
        <p>
          Kalitli <code>b</code> qatori hech narsani sezmadi — yangi <code>Z</code> maydoni shunchaki nol qiymat oldi.
          Kalitsiz <code>a</code> qatori esa sindi. Standart kutubxona maydon qo'shganda ham xuddi shunday bo'ladi va bu
          va'dani buzish hisoblanmaydi.
        </p>

        <h3>Istisno amalda: embedding va yangi metod</h3>
        <CodeBlock
          title="app/main.go"
          highlight={[14, 15, 20]}
          code={`
            package main

            import (
                "fmt"

                "example.com/emb/lib"
            )

            type Metrics struct{}

            func (Metrics) Close() error { return nil }

            type Service struct {
                lib.Logger // tashqi tur
                Metrics    // o'zimizniki
            }

            func main() {
                var s Service
                fmt.Println(s.Close()) // hozircha Metrics.Close
            }
          `}
          output={`<nil>`}
        />
        <p>
          Agar <code>lib</code> yangi versiyada <code>Logger</code> ga ham <code>Close()</code> metodini qo'shsa, ikkita
          bir xil chuqurlikdagi <code>Close</code> paydo bo'ladi va kompilyator qaysi birini tanlashni bilmaydi:
        </p>
        <Terminal title="bash" lines={[{ cmd: "go build ./app", out: "app/main.go:20:16: ambiguous selector s.Close" }]} />
        <Callout type="senior">
          <p>
            Shuning uchun tashqi (ayniqsa sizning nazoratingizdan tashqaridagi) turlarni eksport qilinadigan struct'larga embed
            qilishdan ehtiyot bo'ling. Ko'pincha nomlangan maydon (<code>log lib.Logger</code>) xavfsizroq: metodlar
            avtomatik “ko'tarilmaydi”, shuning uchun to'qnashuv ham bo'lmaydi.
          </p>
        </Callout>
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="evolyutsiya" title="Buzmasdan rivojlanish: Go qanday o'zgaradi?">
        <p>
          Agar til hech qachon buzilmasa, u qanday qilib yaxshilanadi? Masalan, Go 1.22 da <code>for</code> loop
          o'zgaruvchisining semantikasi o'zgardi — bu aniq ko'rinadigan, “buzuvchi” o'zgarish. Qanday qilib bu va'daga zid
          emas? Javob — ikki mexanizmda.
        </p>

        <h3>1-mexanizm: go.mod dagi til versiyasi</h3>
        <p>
          Har bir modulning <code>go.mod</code> faylida <code>go 1.xx</code> qatori bor. Go 1.21 dan boshlab u ikki
          vazifani bajaradi:
        </p>
        <ul>
          <li>
            <strong>Til versiyasi:</strong> modul kodi qaysi til semantikasi bilan kompilyatsiya qilinishini belgilaydi. Til
            o'zgarishlari (loop o'zgaruvchisi kabi) <em>faqat</em> <code>go</code> qatori yetarlicha yangi bo'lgan modullarda
            yoqiladi.
          </li>
          <li>
            <strong>Minimal talab:</strong> eskiroq toolchain bunday modulni qurishdan bosh tortadi (forward compatibility).
          </li>
        </ul>
        <p>Bir xil kod, faqat go.mod farq qiladi:</p>
        <CodeBlock
          title="main.go"
          highlight={[7, 8]}
          code={`
            package main

            import "fmt"

            func main() {
                var prints []func()
                for i := 0; i < 3; i++ {
                    prints = append(prints, func() { fmt.Print(i, " ") })
                }
                for _, p := range prints {
                    p()
                }
                fmt.Println()
            }
          `}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <CodeBlock
            title="go.mod (eski semantika)"
            lang="text"
            code={`
              module example.com/loop

              go 1.21
            `}
            output={`3 3 3`}
          />
          <CodeBlock
            title="go.mod (yangi semantika)"
            lang="text"
            code={`
              module example.com/loop

              go 1.22
            `}
            output={`0 1 2`}
          />
        </div>
        <p>
          Ikkalasi ham bir xil Go 1.26 toolchain bilan ishga tushirildi. Go 1.21 gacha barcha closure'lar{" "}
          <em>bitta</em> <code>i</code> o'zgaruvchisini bo'lishardi (loop tugaganda u 3 ga teng). Go 1.22 dan boshlab har
          bir iteratsiya o'zining yangi <code>i</code> siga ega. Bu o'zgarish batafsil 5-bo'limda (for loop) o'rganiladi.
        </p>
        <Callout type="senior" title="Muhim: til versiyasi modul bo'yicha qo'llanadi">
          <p>
            Sizning modulingiz <code>go 1.26</code> desa-yu, bog'liqligingiz (dependency) <code>go 1.20</code> desa —
            bog'liqlik <strong>o'zining</strong> 1.20 semantikasi bilan kompilyatsiya qilinadi. Ya'ni toolchain'ni
            yangilash yoki o'z go.mod'ingizni ko'tarish boshqalarning kodini sindira olmaydi. Til o'zgarishini faqat modul
            muallifi o'z <code>go</code> qatorini ko'tarib, ongli ravishda qabul qiladi.
          </p>
        </Callout>

        <Terminal
          title="forward compatibility"
          lines={[
            { cmd: "cat go.mod | grep '^go'", out: "go 1.99" },
            { cmd: "GOTOOLCHAIN=local go build .", out: "go: go.mod requires go >= 1.99 (running go 1.26.0; GOTOOLCHAIN=local)" },
          ]}
        />
        <p>
          Eski toolchain yangi kodni “qandaydir” kompilyatsiya qilib, keyin noto'g'ri ishlashining o'rniga aniq xato beradi.
          <code>GOTOOLCHAIN=auto</code> (standart) bo'lsa, <code>go</code> buyrug'i kerakli toolchain'ni avtomatik yuklab olishi
          ham mumkin — bu 23-bo'limda (toolchain) batafsil.
        </p>

        <h3>2-mexanizm: GODEBUG</h3>
        <p>
          Ba'zi o'zgarishlar til emas, <em>kutubxona yoki runtime xatti-harakati</em>ga tegishli: xavfsizroq TLS standartlari,
          HTTP routing qoidalari, <code>panic(nil)</code> xatti-harakati. Ular uchun <code>GODEBUG</code> sozlamalari
          ishlatiladi — <code>kalit=qiymat</code> juftliklari, har biri bitta xatti-harakatni boshqaradi.
        </p>
        <p>Klassik misol — Go 1.21 da <code>panic(nil)</code> o'zgarishi:</p>
        <CodeBlock
          title="main.go"
          code={`
            package main

            import "fmt"

            func main() {
                defer func() {
                    r := recover()
                    fmt.Printf("recover() = %v (%T)\\n", r, r)
                }()
                panic(nil)
            }
          `}
        />
        <Compare
          head={["go.mod", "Natija", "Izoh"]}
          rows={[
            [<code key="a">go 1.20</code>, <code key="b">recover() = &lt;nil&gt; (&lt;nil&gt;)</code>, "Eski: panic bo'lganini recover orqali aniqlab bo'lmaydi"],
            [
              <code key="c">go 1.21</code>,
              <code key="d">recover() = panic called with nil argument (*runtime.PanicNilError)</code>,
              "Yangi: panic aniq ko'rinadi",
            ],
          ]}
        />
        <p>
          Go 1.21 toolchain'i <code>go 1.20</code> deb yozilgan modulni ko'rib, standart sozlamani avtomatik{" "}
          <code>panicnil=1</code> ga (eski xatti-harakatga) o'zgartiradi. Kerak bo'lsa, buni qo'lda boshqarish mumkin — 4 ta
          qatlam bor:
        </p>
        <StepPlayer
          title="GODEBUG qiymati qanday aniqlanadi"
          steps={[
            {
              title: "1. Toolchain standarti",
              body: <p>Har bir Go versiyasining o'z standart sozlamalari bor. Go 1.26 da: <code>panicnil=0</code> (yangi xatti-harakat).</p>,
            },
            {
              title: "2. go.mod dagi go versiyasi",
              body: (
                <p>
                  Toolchain standartlarni modulning <code>go</code> qatoriga moslaydi. <code>go 1.20</code> desa —{" "}
                  <code>panicnil=1</code>. Shu sababli toolchain'ni yangilash eski modullarning xatti-harakatini o'zgartirmaydi.
                </p>
              ),
            },
            {
              title: "3. go.mod dagi godebug bloki (Go 1.23+)",
              body: (
                <p>
                  Butun modul uchun aniq sozlama: <code>godebug panicnil=1</code>. Faqat asosiy (main) modulning go.mod'i
                  hisobga olinadi — bog'liqliklardagi godebug qatorlari e'tiborsiz qoldiriladi.
                </p>
              ),
            },
            {
              title: "4. //go:debug direktivasi (Go 1.21+)",
              body: (
                <p>
                  <code>main</code> paketidagi faylning eng boshida, <code>package</code> dan oldin:{" "}
                  <code>{"//go:debug panicnil=1"}</code>. Aniq bitta dastur uchun va go.mod'dagi qiymatdan ustun.
                </p>
              ),
            },
            {
              title: "5. GODEBUG muhit o'zgaruvchisi",
              body: (
                <p>
                  Ishga tushirish paytida: <code>GODEBUG=panicnil=1 ./app</code>. Eng yuqori ustuvorlik — qayta
                  kompilyatsiyasiz, production'da tezkor “o'chirgich” sifatida foydalidir.
                </p>
              ),
            },
          ]}
        />
        <p>O'zingiz sinab ko'ring — qatlamlarni o'zgartiring va qaysi biri “g'olib” bo'lishini kuzating:</p>
        <GodebugResolver />

        <div className="grid gap-4 md:grid-cols-2">
          <CodeBlock
            title="go.mod — butun modul uchun"
            lang="text"
            code={`
              module example.com/payments

              go 1.26

              godebug (
                  panicnil=1
                  httpmuxgo121=1
              )
            `}
          />
          <CodeBlock
            title="main.go — bitta dastur uchun"
            code={`
              //go:debug panicnil=1
              package main

              func main() {
                  // ...
              }
            `}
          />
        </div>

        <Terminal
          title="bash"
          lines={[
            { cmd: "go list -f '{{.DefaultGODEBUG}}' .", out: "panicnil=1" },
            { cmd: "GODEBUG=panicnil=0 go run .", out: "recover() = panic called with nil argument (*runtime.PanicNilError)" },
          ]}
        />
        <p>
          <code>go list -f {"'{{.DefaultGODEBUG}}'"}</code> buyrug'i dasturga “tikilgan” standart sozlamalarni ko'rsatadi
          (faqat toolchain standartidan farq qiladiganlarini). Xato yozilgan sozlama (<code>{"//go:debug panicnill=1"}</code>)
          kompilyatsiya xatosi beradi: <code>invalid //go:debug: unknown //go:debug setting "panicnill"</code>.
        </p>
        <Callout type="info" title="GODEBUG sozlamalari qancha yashaydi?">
          <p>
            Moslik uchun qo'shilgan har bir GODEBUG sozlamasi kamida <strong>ikki yil (to'rtta Go relizi)</strong> saqlanadi.
            Ba'zilari (masalan, <code>http2client</code>, <code>http2server</code>) ancha uzoqroq yoki muddatsiz qoladi.
            Ya'ni GODEBUG — migratsiya uchun vaqt beradi, abadiy yechim emas.
          </p>
        </Callout>
        <p>Real loyihalarda uchraydigan ba'zi GODEBUG sozlamalari:</p>
        <Compare
          head={["Sozlama", "Qaysi versiyada", "Nimani boshqaradi"]}
          rows={[
            [<code key="1">panicnil</code>, "1.21", "panic(nil) runtime xatosi bo'ladimi"],
            [<code key="2">httpmuxgo121</code>, "1.22", "http.ServeMux ning eski (1.21) pattern qoidalari"],
            [<code key="3">asynctimerchan</code>, "1.23", "time.Timer/Ticker channel'larining eski asinxron xatti-harakati"],
            [<code key="4">http2client / http2server</code>, "1.6+", "net/http da HTTP/2 ni o'chirish"],
            [<code key="5">tlsrsakex, tls10server, tls3des…</code>, "turli", "eski, zaif kriptografiya algoritmlariga ruxsat"],
          ]}
        />
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="go2" title="Go 2 nima bo'ldi?">
        <StepPlayer
          title="Go 2 tarixi: hech qachon kelmagan katta versiya"
          steps={[
            {
              title: "2017: “Toward Go 2”",
              body: (
                <p>
                  Russ Cox Go'ning keyingi katta bosqichi — “Go 2” haqida muhokama boshladi. Asosiy mavzular: generics, xatolarni
                  qayta ishlash, bog'liqliklarni boshqarish. Ko'pchilik Python 3 kabi buzuvchi versiyadan xavotirda edi.
                </p>
              ),
            },
            {
              title: "2018–2022: Go 1 ichida amalga oshirish",
              body: (
                <p>
                  Har bir “Go 2” g'oyasi Go 1 bilan mos holda kiritildi: modullar (1.11), xatolarni o'rash —{" "}
                  <code>%w</code>, <code>errors.Is/As</code> (1.13), generics (1.18). Hech bir eski dastur sinmadi.
                </p>
              ),
            },
            {
              title: "2023: Rasmiy qaror",
              body: (
                <p>
                  Go 1.21 bilan birga Russ Cox e'lon qildi: Go 1 dasturlarini buzadigan Go 2 <strong>hech qachon
                  bo'lmaydi</strong>. Buning o'rniga til va xatti-harakat o'zgarishlari go.mod versiyasi va GODEBUG orqali
                  “ixtiyoriy” (opt-in) tarzda kiritiladi.
                </p>
              ),
            },
            {
              title: "Bugun",
              body: (
                <p>
                  Go 1.27 — hamon “Go 1”. Har 6 oyda (fevral va avgust) yangi reliz chiqadi va har biri yangi modullar uchun
                  yangi imkoniyatlar beradi, eski modullarni esa avvalgidek ishlatadi.
                </p>
              ),
            },
          ]}
        />
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="GODEBUG qanday “tikiladi”">
          <p>
            <code>go build</code> asosiy modulning go.mod'i, godebug bloki va <code>{"//go:debug"}</code> qatorlaridan dastur
            uchun standart GODEBUG satrini hisoblab, uni binary ichiga yozib qo'yadi. Ishga tushganda runtime avval shu
            satrni, keyin <code>GODEBUG</code> muhit o'zgaruvchisini o'qiydi. Kutubxonalar sozlamalarni ichki{" "}
            <code>internal/godebug</code> paketi orqali tekshiradi. Iloji bo'lgan joyda, standart bo'lmagan xatti-harakat
            ishlatilgan har safar <code>runtime/metrics</code> dagi <code>/godebug/non-default-behavior/&lt;nom&gt;:events</code>{" "}
            hisoblagichi oshadi — production'da eski xatti-harakatga hali kim tayanayotganini kuzatish mumkin.
          </p>
        </Callout>
        <Callout type="senior" title="Nega aynan modul darajasida?">
          <p>
            Agar loop semantikasi toolchain versiyasiga bog'liq bo'lganida, Go 1.22 ga o'tgan har bir loyiha minglab
            bog'liqliklarining xatti-harakati bir vaqtda o'zgarishini qabul qilishi kerak edi. Modul darajasidagi versiya esa
            har bir muallifga o'z kodini o'z vaqtida yangilash imkonini beradi — butun ekotizim bosqichma-bosqich, hech kimni
            kutmasdan o'tadi. Go jamoasi 1.22 o'zgarishidan oldin Google'ning ulkan monoreposida sinov o'tkazib, u eski
            xatolarni topganini, yangilarini esa deyarli keltirib chiqarmaganini aniqlagan.
          </p>
        </Callout>
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Amaliyotda qayerda kerak bo'ladi">
        <UseCases
          items={[
            {
              icon: "⬆️",
              title: "Toolchain'ni yangilash",
              body: "Go'ni yangilash odatda go.mod'dagi bitta qatorni o'zgartirish va testlarni ishga tushirishdan iborat. Katta loyihalar har 6 oyda yangilanadi — yangi optimizatsiyalar va xavfsizlik tuzatishlari bepul keladi.",
            },
            {
              icon: "🚑",
              title: "Production'dagi favqulodda holat",
              body: "Yangilangandan keyin eski mijoz bilan TLS ulanishi uzildimi? GODEBUG muhit o'zgaruvchisi bilan qayta kompilyatsiyasiz eski xatti-harakatni vaqtincha qaytarish mumkin.",
            },
            {
              icon: "📦",
              title: "Kutubxona yozish",
              body: "O'z kutubxonangizda ham xuddi shu tamoyil: bir xil import yo'lida API buzilmasligi kerak. Buzuvchi o'zgarish — yangi /v2 modul yo'li (Russ Cox'ning “import compatibility rule” qoidasi).",
            },
            {
              icon: "🔍",
              title: "Code review",
              body: "Tashqi turlarning kalitsiz literal'lari, err.Error() satrini solishtirish, map tartibiga tayanish — review'da ushlanadigan “kelajakdagi bug'lar”.",
            },
          ]}
        />
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Boshqa ekotizimlar bilan taqqoslash">
        <Compare
          head={["Til", "Yondashuv", "Natija"]}
          rows={[
            ["Go", "Go 1 va'dasi + modul bo'yicha til versiyasi + GODEBUG", "2012-yilgi kod bugun ham kompilyatsiya bo'ladi; yangilash arzon"],
            ["Python", "Python 3 (2008) ataylab moslikni buzdi", "Python 2 rasmiy qo'llab-quvvatlashi 2020-yilda tugadi — o'tish 10+ yil davom etdi"],
            ["Java", "Kuchli binary moslik, lekin ba'zi API'lar olib tashlanadi", "Odatda yaxshi; katta versiyalarda (masalan, 8 → 11) migratsiya ishi kerak bo'ladi"],
            ["Rust", "Edition'lar (2015/2018/2021/2024) crate darajasida", "Go'ning go.mod versiyasiga juda o'xshash g'oya"],
            ["JavaScript", "Veb'ni buzmaslik (“don't break the web”)", "Eski xatolar ham abadiy qoladi (masalan, typeof null)"],
          ]}
        />
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>Tashqi turlar uchun doim kalitli literal</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                // boshqa paketdagi tur, kalitsiz
                p := geo.Point{1, 2}
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                // yangi maydon qo'shilsa ham ishlaydi
                p := geo.Point{X: 1, Y: 2}
              `}
            />
          }
        />
        <p className="text-sm text-zinc-400">
          O'z paketingiz ichidagi kichik turlar uchun kalitsiz literal ruxsat etiladi — <code>go vet</code> faqat boshqa
          paketdagi turlar uchun ogohlantiradi. Diqqat: vet'ning ichida ba'zi standart turlar (masalan,{" "}
          <code>image/color.RGBA</code>) uchun istisno ro'yxati bor, shuning uchun ogohlantirish yo'qligi “xavfsiz” degani emas.
        </p>

        <h3>Spetsifikatsiya kafolatlamagan narsaga tayanmang</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                // Map tartibi aniqlanmagan — testda bugun
                // "o'tgan" kod ertaga tasodifan yiqiladi
                for name, n := range stock {
                    fmt.Println(name, n)
                }
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                // Kalitlarni tartiblaymiz — natija har doim bir xil
                for _, name := range slices.Sorted(maps.Keys(stock)) {
                    fmt.Println(name, stock[name])
                }
              `}
              output={`
                nok 3
                olma 5
                uzum 8
              `}
            />
          }
        />

        <h3>Xatoni matni bo'yicha emas, qiymati bo'yicha tekshiring</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                if err != nil && err.Error() == "EOF" {
                    // xato matni o'zgarsa — sinadi
                }
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                if errors.Is(err, io.EOF) {
                    // o'ralgan (wrapped) xatolar bilan ham ishlaydi
                }
              `}
            />
          }
        />

        <h3>GODEBUG — vaqtinchalik ko'prik, doimiy yechim emas</h3>
        <DoDont
          bad={
            <CodeBlock
              lang="text"
              code={`
                // go.mod
                go 1.26

                godebug (
                    httpmuxgo121=1
                    panicnil=1
                )
                // nega? kim qo'shgan? qachon olib tashlanadi?
              `}
            />
          }
          good={
            <CodeBlock
              lang="text"
              code={`
                // go.mod
                go 1.26

                // TODO(#1423): eski route'lar yangi ServeMux
                // pattern'lariga o'tkazilgach olib tashlansin.
                godebug httpmuxgo121=1
              `}
            />
          }
        />

        <h3>Toolchain'ni xavfsiz yangilash tartibi</h3>
        <ol>
          <li>Relizning “Release Notes” sahifasini o'qing — ayniqsa “Changes to the language” va GODEBUG bo'limlarini.</li>
          <li>
            <code>go.mod</code> dagi <code>go</code> qatorini ko'taring (<code>go get go@1.26</code> yoki{" "}
            <code>go mod edit -go=1.26</code>).
          </li>
          <li>
            <code>go build ./...</code>, <code>go vet ./...</code>, <code>go test -race ./...</code> ni ishga tushiring.
          </li>
          <li>Muammo chiqsa — avval kodni tuzating; imkoni bo'lmasa, izoh bilan vaqtinchalik GODEBUG qo'ying.</li>
          <li>CI'da ishlatilayotgan Go versiyasini ham bir vaqtda yangilang.</li>
        </ol>
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="“go.mod dagi go qatorini ko'tarish — shunchaki formallik”">
          <p>
            Yo'q. Bu qator til semantikasini va GODEBUG standartlarini o'zgartiradi. <code>go 1.21</code> dan{" "}
            <code>go 1.22</code> ga o'tish loop'lar xatti-harakatini, <code>go 1.22</code> dan <code>go 1.23</code> ga o'tish
            timer'lar xatti-harakatini o'zgartiradi. Ko'tarishdan keyin testlarni albatta ishga tushiring.
          </p>
        </Callout>
        <Callout type="warning" title="“Moslik va'dasi bor — demak golang.org/x paketlari ham buzilmaydi”">
          <p>
            <code>golang.org/x/...</code> paketlari Go jamoasi tomonidan yozilgan bo'lsa ham, Go 1 va'dasiga kirmaydi. Ular
            semver bo'yicha versiyalanadi — yangilashda changelog'ni tekshiring.
          </p>
        </Callout>
        <Callout type="warning" title="“Deprecated API'ni darhol hamma joydan olib tashlash kerak”">
          <p>
            Shoshilish shart emas — u ishlashda davom etadi. Yangi kodda zamonaviy API'ni ishlating, eski kodni esa tegishli
            faylga baribir tegayotganingizda yangilang. Katta “tozalash” PR'lari ko'pincha foydadan ko'ra ko'proq xavf
            keltiradi.
          </p>
        </Callout>
        <Callout type="warning" title="“unsafe bilan yozilgan optimizatsiya ham abadiy ishlaydi”">
          <p>
            <code>unsafe</code> struct joylashuvi, runtime ichki tuzilmalari kabi narsalarga tayanadi — ular har relizda
            o'zgarishi mumkin. <code>unsafe</code> ishlatilgan har bir joy — yangilashda birinchi tekshiriladigan joy.
          </p>
        </Callout>
      </Section>

      {/* 12 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "Go 1 moslik va'dasi nimani kafolatlaydi va nimani kafolatlamaydi?",
              a: (
                <p>
                  Go 1 spetsifikatsiyasi va standart kutubxona API'siga muvofiq yozilgan kod keyingi barcha Go 1.x versiyalarida
                  manba darajasida kompilyatsiya bo'ladi va ishlaydi. Kafolatlanmaydi: xavfsizlik tuzatishlari, spetsifikatsiyada
                  aniqlanmagan xatti-harakat, bug'lar, tashqi turlarning kalitsiz literal'lari, embedding orqali metod
                  to'qnashuvlari, dot-import, unsafe, unumdorlik, vositalar xatti-harakati, binary moslik va{" "}
                  <code>golang.org/x</code> paketlari.
                </p>
              ),
            },
            {
              q: "Go 1.22 loop o'zgaruvchisi semantikasini o'zgartirdi. Bu va'dani buzmaydimi?",
              a: (
                <p>
                  Yo'q, chunki o'zgarish faqat <code>go.mod</code> da <code>go 1.22</code> yoki undan yuqori deb e'lon
                  qilgan modullarga qo'llanadi. Eski modullar — hatto yangi toolchain bilan qurilganda ham — eski semantika
                  bilan kompilyatsiya qilinadi. Til versiyasi modul bo'yicha belgilanadi, shuning uchun bog'liqliklar ham
                  o'z versiyasi bilan qoladi.
                </p>
              ),
            },
            {
              q: "GODEBUG nima va uning qiymati qaysi tartibda aniqlanadi?",
              a: (
                <p>
                  Kutubxona/runtime xatti-harakatidagi mos kelmaydigan o'zgarishlarni boshqaruvchi <code>kalit=qiymat</code>{" "}
                  sozlamalari. Ustuvorlik pastdan yuqoriga: toolchain standarti → go.mod <code>go</code> versiyasiga moslash →
                  go.mod <code>godebug</code> bloki → main paketdagi <code>{"//go:debug"}</code> → <code>GODEBUG</code> muhit
                  o'zgaruvchisi. Sozlamalar kamida 2 yil (4 reliz) saqlanadi.
                </p>
              ),
            },
            {
              q: "Nega go vet boshqa paketdagi struct'ning kalitsiz literal'i haqida ogohlantiradi?",
              a: (
                <p>
                  Chunki struct'ga yangi maydon qo'shish moslik qoidalariga ko'ra ruxsat etilgan o'zgarish. Kalitsiz literal
                  barcha maydonlarni tartib bo'yicha talab qiladi, shuning uchun yangi maydon qo'shilganda u kompilyatsiya
                  xatosi beradi (<code>too few values in struct literal</code>). Kalitli literal'da yangi maydon shunchaki
                  nol qiymat oladi.
                </p>
              ),
            },
            {
              q: "Go 2 chiqadimi?",
              a: (
                <p>
                  2023-yilgi rasmiy qarorga ko'ra, Go 1 dasturlarini buzadigan Go 2 bo'lmaydi. “Go 2” uchun rejalashtirilgan
                  g'oyalar (modullar, xatolarni o'rash, generics) Go 1 ichida mos tarzda kiritildi. Kelajakdagi o'zgarishlar
                  go.mod versiyasi va GODEBUG orqali ixtiyoriy tarzda yoqiladi.
                </p>
              ),
            },
            {
              q: "O'z kutubxonangizda buzuvchi o'zgarish qilish kerak bo'lsa nima qilasiz?",
              a: (
                <p>
                  Import moslik qoidasiga amal qilaman: bir xil import yo'lidagi yangi versiya eski versiya bilan mos bo'lishi
                  shart. Buzuvchi o'zgarish uchun yangi major versiya — <code>module example.com/lib/v2</code> — chiqaraman.
                  Shunda eski foydalanuvchilar v1 da qoladi, yangilari v2 ni tanlaydi, ikkalasi bitta dasturda yonma-yon
                  ham ishlashi mumkin. Eski API'ni esa iloji boricha <code>{"// Deprecated:"}</code> izohi bilan belgilab qoldiraman.
                </p>
              ),
            },
          ]}
        />
      </Section>

      {/* 13 ─────────────────────────────────────────────── */}
      <Section id="test" title="O'zingizni tekshiring">
        <Quiz
          questions={[
            {
              q: "Go 1 moslik va'dasi qaysi darajadagi moslikni kafolatlaydi?",
              options: ["Binary (ABI) darajasida", "Manba kodi (source) darajasida", "Faqat standart kutubxona uchun", "Faqat LTS versiyalar uchun"],
              answer: 1,
              explain: "Kod yangi versiya bilan qayta kompilyatsiya qilinganda ishlashi kafolatlanadi. Kompilyatsiya qilingan artefaktlarning mosligi kafolatlanmaydi.",
            },
            {
              q: "Qaysi biri va'daga KIRMAYDI?",
              options: ["fmt paketi API'si", "for operatorining sintaksisi", "golang.org/x/net paketi", "io.Reader interfeysi"],
              answer: 2,
              explain: "golang.org/x paketlari Go jamoasiniki bo'lsa ham, Go 1 va'dasidan tashqarida va semver bo'yicha rivojlanadi.",
            },
            {
              q: "go.mod da “go 1.21” yozilgan modulni Go 1.26 toolchain bilan qursak, loop + closure misoli nimani chiqaradi?",
              options: ["0 1 2", "3 3 3", "Kompilyatsiya xatosi", "Natija tasodifiy"],
              answer: 1,
              explain: "Til semantikasi go.mod dagi versiya bo'yicha tanlanadi. 1.21 — eski semantika: barcha closure'lar bitta i ni bo'lishadi.",
            },
            {
              q: "GODEBUG qiymatini aniqlashda eng YUQORI ustuvorlik qaysi?",
              options: ["go.mod dagi go qatori", "go.mod dagi godebug bloki", "//go:debug direktivasi", "GODEBUG muhit o'zgaruvchisi"],
              answer: 3,
              explain: "Muhit o'zgaruvchisi hammasidan ustun — shuning uchun production'da qayta kompilyatsiyasiz tezkor o'zgartirish mumkin.",
            },
            {
              q: "Kutubxona muallifi struct'ga yangi maydon qo'shdi. Kimning kodi sinadi?",
              options: [
                "Hech kimniki",
                "Kalitli literal (Point{X: 1}) ishlatganlarniki",
                "Kalitsiz literal (Point{1, 2}) ishlatganlarniki",
                "Struct'ni pointer orqali ishlatganlarniki",
              ],
              answer: 2,
              explain: "Kalitsiz literal barcha maydonlar uchun qiymat talab qiladi. Bu Go 1 va'dasida oldindan ko'rsatilgan istisno.",
            },
            {
              q: "Moslik uchun qo'shilgan GODEBUG sozlamasi kamida qancha vaqt saqlanadi?",
              options: ["6 oy", "1 yil (2 reliz)", "2 yil (4 reliz)", "Abadiy"],
              answer: 2,
              explain: "Kamida ikki yil — to'rtta Go relizi. Ba'zilari (http2client kabi) ancha uzoqroq saqlanadi.",
            },
          ]}
        />
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashqlar">
        <Exercise
          title="1. Kutubxona yangilanishini tahlil qiling"
          level="tahliliy"
          solution={
            <div className="mt-3 space-y-2 text-sm text-zinc-300">
              <p>
                <b className="text-emerald-400">a) Xavfsiz</b> — yangi funksiya hech kimga xalaqit bermaydi (faqat dot-import
                qilganlar bundan mustasno).
              </p>
              <p>
                <b className="text-amber-400">b) Ehtiyot</b> — kalitli literal ishlatganlar uchun xavfsiz, kalitsiz literal
                ishlatganlar uchun kompilyatsiya xatosi. Va'daga ko'ra ruxsat etilgan.
              </p>
              <p>
                <b className="text-red-400">c) Buzuvchi</b> — funksiya imzosini o'zgartirish barcha chaqiruvchilarni sindiradi.
                To'g'ri yo'l: yangi funksiya qo'shish (<code>ParseWithOptions</code>) yoki /v2.
              </p>
              <p>
                <b className="text-amber-400">d) Ehtiyot</b> — <code>Client</code> ni embed qilgan va o'zining{" "}
                <code>Close</code> metodiga ega turlar uchun “ambiguous selector” yoki metod yashirinishi mumkin.
              </p>
              <p>
                <b className="text-red-400">e) Buzuvchi</b> — eksport qilingan nomni o'chirish. Yo'li: deprecated deb
                belgilab qoldirish.
              </p>
            </div>
          }
        >
          <p>
            Siz <code>example.com/parser</code> kutubxonasini qo'llab-quvvatlaysiz. Quyidagi o'zgarishlarning har biri uchun
            ayting: xavfsiz, ehtiyot talab qiladi yoki buzuvchi?
          </p>
          <ol className="mt-2 list-[lower-alpha] space-y-1 pl-5">
            <li>
              Yangi <code>func ParseFile(path string) (*Doc, error)</code> funksiyasini qo'shish
            </li>
            <li>
              <code>Options</code> struct'iga <code>Strict bool</code> maydonini qo'shish
            </li>
            <li>
              <code>Parse(s string)</code> ni <code>Parse(s string, strict bool)</code> ga o'zgartirish
            </li>
            <li>
              <code>Client</code> turiga <code>Close() error</code> metodini qo'shish
            </li>
            <li>
              Eskirgan <code>ParseLegacy</code> funksiyasini o'chirib tashlash
            </li>
          </ol>
        </Exercise>

        <Exercise
          title="2. Natijani oldindan ayting"
          level="o'rta"
          solution={
            <div className="mt-3 space-y-2 text-sm text-zinc-300">
              <p>
                <b>a)</b> <code>3 3 3</code> — Go 1.22 toolchain, lekin modul <code>go 1.21</code> deydi → eski semantika.
              </p>
              <p>
                <b>b)</b> <code>0 1 2</code> — modul <code>go 1.22</code> → har iteratsiyada yangi <code>i</code>.
              </p>
              <p>
                <b>c)</b> <code>recover() = &lt;nil&gt; (&lt;nil&gt;)</code> — <code>{"//go:debug panicnil=1"}</code> go.mod
                versiyasidan ustun.
              </p>
              <p>
                <b>d)</b> <code>*runtime.PanicNilError</code> — muhit o'zgaruvchisi <code>{"//go:debug"}</code> dan ham ustun.
              </p>
            </div>
          }
        >
          <p>Darsdagi loop va panic(nil) misollaridan foydalanib, har bir holat uchun natijani ayting:</p>
          <ol className="mt-2 list-[lower-alpha] space-y-1 pl-5">
            <li>
              Loop misoli, go.mod: <code>go 1.21</code>, toolchain: Go 1.22
            </li>
            <li>
              Loop misoli, go.mod: <code>go 1.22</code>, toolchain: Go 1.26
            </li>
            <li>
              panic(nil) misoli, go.mod: <code>go 1.26</code>, faylda <code>{"//go:debug panicnil=1"}</code>
            </li>
            <li>
              c) holatining o'zi, lekin <code>GODEBUG=panicnil=0 go run .</code> bilan ishga tushirilgan
            </li>
          </ol>
        </Exercise>

        <Exercise
          title="3. Kodni kelajakka tayyorlang"
          level="o'rta"
          solution={
            <CodeBlock
              title="yechim"
              code={`
                p := geo.Point{X: 1, Y: 2}

                for _, k := range slices.Sorted(maps.Keys(headers)) {
                    fmt.Fprintf(w, "%s: %s\\n", k, headers[k])
                }

                if _, err := f.Read(buf); errors.Is(err, io.EOF) {
                    // fayl tugadi
                }
              `}
            />
          }
        >
          <p>Quyidagi kodda kelajakda sinishi yoki noaniq ishlashi mumkin bo'lgan 3 ta joyni toping va tuzating:</p>
          <CodeBlock
            code={`
              p := geo.Point{1, 2} // geo — tashqi kutubxona

              for k, v := range headers { // natija tartibi muhim
                  fmt.Fprintf(w, "%s: %s\\n", k, v)
              }

              if _, err := f.Read(buf); err != nil && err.Error() == "EOF" {
                  // fayl tugadi
              }
            `}
          />
        </Exercise>
      </Section>

      {/* 15 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "Go 1 va'dasi (2012): Go 1 spetsifikatsiyasi va standart kutubxona API'siga mos yozilgan kod keyingi barcha Go 1.x versiyalarida manba darajasida kompilyatsiya bo'ladi va ishlaydi.",
            "Deprecated API o'chirilmaydi; golang.org/x paketlari, vositalar, unumdorlik va binary moslik va'daga kirmaydi.",
            "Istisnolar: xavfsizlik, aniqlanmagan xatti-harakat, bug'lar, kalitsiz literal'lar, embedding orqali metod to'qnashuvi, dot-import, unsafe.",
            "Til o'zgarishlari go.mod dagi go versiyasi orqali modul bo'yicha yoqiladi — bog'liqliklar o'z versiyasi bilan qoladi.",
            "Xatti-harakat o'zgarishlari GODEBUG bilan boshqariladi: toolchain → go.mod go → go.mod godebug → //go:debug → GODEBUG env.",
            "Go 2 bo'lmaydi: barcha yangiliklar Go 1 ichida, ixtiyoriy (opt-in) tarzda keladi.",
            "Kodni kelajakka tayyorlash: kalitli literal, errors.Is, map tartibiga tayanmaslik, GODEBUG'ni izoh bilan vaqtinchalik qo'yish.",
          ]}
        />
        <Callout type="info" title="Keyingi dars">
          <p>
            <strong>1.3 — Go'ni o'rnatish:</strong> Linux, macOS va Windows'da Go'ni to'g'ri o'rnatish, versiyalarni boshqarish
            va o'rnatishni tekshirish.
          </p>
        </Callout>
      </Section>
    </>
  );
}
