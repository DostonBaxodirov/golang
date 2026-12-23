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
import { ConcurrencyRace } from "@/components/viz/1-1-concurrency-race";
import { GoDna } from "@/components/viz/1-1-go-dna";
import { ProverbCards } from "@/components/viz/1-1-proverbs";
import { GoTimeline } from "@/components/viz/1-1-timeline";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.1",
  summary:
    "Go nima uchun yaratilgan, kimlar yaratgan, qanday tamoyillarga tayanadi va nega bugun cloud dunyosining asosiy tiliga aylangan — butun kurs uchun poydevor.",
  level: "boshlang'ich",
  minutes: 25,
  prerequisites: [],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          Ko'pchilik yangi tilni sintaksisdan boshlaydi: o'zgaruvchi qanday e'lon qilinadi, sikl qanday yoziladi. Lekin Go'da
          sintaksis — eng oson qism. Qiyini — <strong>Go uslubida fikrlash</strong>. Java yoki Python'dan kelgan dasturchilar
          ko'pincha Go'da "Java kodini Go sintaksisida" yozishadi: chuqur ierarxiyalar, ulkan interfeyslar, har narsaga
          getter/setter, exception'ga o'xshatilgan <code>panic</code>. Bunday kod ishlaydi, lekin u <em>idiomatik emas</em> —
          uni qo'llab-quvvatlash qiyin va jamoadagi Go dasturchilar uni qabul qilmaydi.
        </p>
        <p>
          Go'ning har bir "g'alati" qarori — nega <code>class</code> yo'q, nega exception yo'q, nega ishlatilmagan import xato
          hisoblanadi, nega generics 13 yil kutildi — bitta falsafadan kelib chiqadi. Shu falsafani tushunsangiz, keyingi
          557 ta mavzu "yodlanadigan qoidalar" emas, balki <strong>mantiqiy oqibatlar</strong> bo'lib qoladi.
        </p>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>Go qanday muammolarni hal qilish uchun yaratilganini tushuntira olasiz;</li>
            <li>Go'ning asosiy tamoyillarini (soddalik, o'qiluvchanlik, kompozitsiya, concurrency) bilasiz;</li>
            <li>Go qaysi vazifaga mos va qaysi biriga mos emasligini asosli aytib bera olasiz;</li>
            <li>intervyuda "Nega Go?" savoliga senior darajasida javob bera olasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Shveytsariya pichog'i va oshpaz pichog'i">
          <p>
            C++ — bu 80 ta asbobli Shveytsariya pichog'i: hamma narsa bor, lekin har bir asbobni qanday ochishni bilish uchun
            yillar kerak, va ikki usta bir xil ishni butunlay boshqa asboblar bilan qiladi.
          </p>
          <p>
            Go — professional oshpaz pichog'i: atigi bir nechta asbob, lekin har biri juda yaxshi ishlangan. Har qanday oshxonaga
            kirgan oshpaz uni darhol ishlata oladi. Restoran oshxonasida (ya'ni katta jamoada) aynan shu muhim:{" "}
            <strong>hamma bir xil asboblar bilan, bir xil usulda ishlaydi</strong>.
          </p>
        </Callout>
        <p>
          Go yaratuvchilari tilga yangi imkoniyat qo'shishdan oldin doim so'rashadi: "Bu imkoniyat <em>million qatorlik kodni
          yuzlab dasturchi</em> o'nlab yil davomida qo'llab-quvvatlashini osonlashtiradimi yoki qiyinlashtiradimi?" Javob
          "qiyinlashtiradi" bo'lsa — imkoniyat qancha chiroyli bo'lmasin, qo'shilmaydi.
        </p>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="tarix" title="Go qanday tug'ildi">
        <h3>Muammo: Google 2007-yilda</h3>
        <p>
          2007-yilda Google'ning asosiy server dasturlari C++, Java va Python'da yozilgan edi. Kompaniya o'sib borar, kod bazasi
          ulkanlashar va uchta og'riqli muammo paydo bo'lgan edi:
        </p>
        <ol>
          <li>
            <strong>Sekin build.</strong> Katta C++ binary'ni kompilyatsiya qilish o'nlab daqiqa, ba'zan soatlab davom etardi.
            Sababi — header fayllar: har bir <code>#include</code> o'z navbatida boshqa header'larni tortib kelardi. Rob Pike
            keltirgan misolda ~4.2 MB manba kod kompilyatorga yetib borguncha header'lar hisobiga{" "}
            <strong>8 GB dan oshiq</strong> matnga aylangan — taxminan 2000 barobar shishish.
          </li>
          <li>
            <strong>Murakkablik.</strong> C++ va Java'ning imkoniyatlari shunchalik ko'p ediki, har bir jamoa tilning o'z
            "qismini" ishlatar, bir loyihadan boshqasiga o'tgan dasturchi kodni deyarli qaytadan o'rganishi kerak edi.
          </li>
          <li>
            <strong>Ko'p yadroli serverlar va tarmoq.</strong> Protsessorlar tezlashmay, yadrolar soni ko'payib borardi. Server
            dasturlari minglab bir vaqtdagi ulanishlarga xizmat qilishi kerak edi — mavjud tillarda thread va lock'lar bilan
            buni to'g'ri yozish juda qiyin va xatolarga to'la edi.
          </li>
        </ol>

        <StepPlayer
          title="21-sentabr, 2007: bir build kutishdan tug'ilgan til"
          steps={[
            {
              title: "1. Kutish",
              body: (
                <p>
                  Rob Pike katta C++ dasturining kompilyatsiyasi tugashini kutmoqda. Build 45 daqiqacha davom etadi. Shu
                  vaqtda u Robert Griesemer va Ken Thompson bilan gaplashadi: "Bu shunday bo'lishi shart emas".
                </p>
              ),
            },
            {
              title: "2. Doska",
              body: (
                <p>
                  Uchalasi doskaga yangi til uchun maqsadlarni yozishadi: tez kompilyatsiya, oddiy sintaksis, xotirani
                  avtomatik boshqarish (GC), concurrency tilning o'zida, katta jamoalar uchun qulaylik.
                </p>
              ),
            },
            {
              title: "3. Qoida: bir ovozdan",
              body: (
                <p>
                  Ular muhim qoida o'rnatishadi: tilga biror imkoniyat faqat <strong>uchalasi ham rozi bo'lsa</strong>{" "}
                  qo'shiladi. Shuning uchun Go kichik bo'lib qoldi — har bir qo'shimcha uch tajribali muhandisning
                  tanqididan o'tishi kerak edi.
                </p>
              ),
            },
            {
              title: "4. Ochiq kod (2009)",
              body: (
                <p>
                  Ikki yillik ichki ishdan so'ng, 10-noyabr 2009-yilda Go ochiq kodli loyiha sifatida e'lon qilinadi. 2012-yil
                  mart oyida esa Go 1.0 va <strong>moslik va'dasi</strong> chiqadi (keyingi darsda batafsil).
                </p>
              ),
            },
            {
              title: "5. Bugun",
              body: (
                <p>
                  Docker, Kubernetes, Terraform, Prometheus, etcd — zamonaviy cloud infratuzilmasining katta qismi Go'da
                  yozilgan. Go "cloud tili" degan nomni oldi.
                </p>
              ),
            },
          ]}
        />

        <h3>Yaratuvchilar</h3>
        <p>Go ortida dasturlash tarixining eng tajribali muhandislari turadi — bu tilning har bir qarorida seziladi:</p>
        <UseCases
          items={[
            {
              icon: "🧔",
              title: "Ken Thompson",
              body: "Unix operatsion tizimi va B tilining (C'ning o'tmishdoshi) muallifi, UTF-8 kodlashning hammuallifi, Turing mukofoti sohibi. Birinchi Go kompilyatorini yozgan.",
            },
            {
              icon: "👓",
              title: "Rob Pike",
              body: "Bell Labs'da Unix va Plan 9 ustida ishlagan, UTF-8 hammuallifi. Newsqueak va Limbo tillarida channel'larga asoslangan concurrency g'oyasini ishlab chiqqan.",
            },
            {
              icon: "🎓",
              title: "Robert Griesemer",
              body: "Niklaus Wirth (Pascal muallifi) shogirdi, Java HotSpot VM va V8 JavaScript dvigateli ustida ishlagan. Go spetsifikatsiyasi va keyinchalik generics dizaynining asosiy muallifi.",
            },
            {
              icon: "🛠️",
              title: "Ian Lance Taylor va Russ Cox",
              body: "Taylor — gccgo kompilyatorini yozgan va generics ustida ishlagan. Cox — Go modullari, toolchain va xavfsizlik bo'yicha asosiy dizaynerlardan biri.",
            },
          ]}
        />

        <h3>Vaqt chizig'i</h3>
        <p>Har bir nuqtani bosing — Go qanday rivojlanganini ko'ring:</p>
        <GoTimeline />

        <Callout type="info" title="“Go” yoki “Golang”?">
          <p>
            Tilning rasmiy nomi — <strong>Go</strong>. "Golang" nomi faqat dastlabki sayt domeni{" "}
            <code>golang.org</code> tufayli paydo bo'lgan (chunki "go" so'zini internetda qidirish qiyin). Bugun rasmiy sayt —{" "}
            <code>go.dev</code>. Qidiruvda "golang" yozish odatiy hol, lekin rezyume va hujjatlarda "Go" deb yozing.
          </p>
        </Callout>
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="dnk" title="Go'ning ildizlari">
        <p>
          Go yangi narsalarni ixtiro qilishdan ko'ra, <strong>o'nlab yillar davomida sinovdan o'tgan g'oyalarni</strong>{" "}
          tanlab, ularni puxta birlashtirgan. Shu bilan birga, nimani olib tashlash ham shunchalik muhim qaror bo'lgan:
        </p>
        <GoDna />
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="falsafa" title="Go falsafasi: 7 tamoyil">
        <p>
          Go falsafasini Rob Pike'ning mashhur iborasi bilan ifodalash mumkin: <em>“Less is exponentially more”</em> — “kamroq
          — eksponensial darajada ko'proq”. Quyida har bir tamoyil va uning kodda qanday ko'rinishi. Kod misollari hozircha
          tanishtirish uchun — har bir tushuncha keyingi darslarda alohida va batafsil o'rganiladi.
        </p>

        <h3>1. Soddalik (Simplicity)</h3>
        <p>
          Go'da atigi <strong>25 ta kalit so'z</strong> bor (taqqoslang: C++'da 90 dan ortiq, Java'da 50 dan ortiq). Sikl uchun
          faqat bitta kalit so'z — <code>for</code>; <code>while</code> ham, <code>do-while</code> ham yo'q. Ternary operator
          (<code>a ? b : c</code>) yo'q. Bitta ishni qilishning odatda bitta aniq usuli bor.
        </p>
        <Callout type="senior" title="Soddalik ≠ osonlik">
          <p>
            Rob Pike “Simplicity is Complicated” ma'ruzasida tushuntiradi: Go <em>foydalanuvchi uchun</em> sodda, lekin bu
            soddalik ortida juda murakkab ish yashiringan. Masalan, goroutine'ni ishga tushirish uchun bitta <code>go</code>{" "}
            so'zi yetarli — lekin uning ortida runtime scheduler, o'sadigan stack va garbage collector ishlaydi. Murakkablik
            yo'qolmagan — u dasturchidan til va runtime ichiga ko'chirilgan.
          </p>
        </Callout>

        <h3>2. O'qiluvchanlik (Readability)</h3>
        <p>
          Kod bir marta yoziladi, lekin yuzlab marta o'qiladi. Shuning uchun Go yozishdan ko'ra <strong>o'qishni</strong>{" "}
          optimallashtiradi. Hamma kod <code>gofmt</code> bilan bir xil formatlanadi, ishlatilmagan o'zgaruvchi va import —
          kompilyatsiya xatosi, yashirin “sehr” (makro, operator overloading, implicit konversiya) yo'q. Siz o'qiyotgan kod
          aynan nima qilayotganini ko'rsatadi.
        </p>

        <h3>3. Merosdan ko'ra kompozitsiya</h3>
        <p>
          Go'da <code>class</code> va meros (inheritance) yo'q. Buning o'rniga kichik turlar bir-biriga{" "}
          <strong>joylashtiriladi</strong> (embedding) va kichik interfeyslar orqali bog'lanadi. Natijada mo'rt, chuqur
          ierarxiyalar o'rniga tekis, almashtirsa bo'ladigan bloklar hosil bo'ladi.
        </p>
        <CodeBlock
          title="embedding.go"
          highlight={[14, 15]}
          code={`
            package main

            import "fmt"

            type Logger struct {
                prefix string
            }

            func (l Logger) Log(msg string) {
                fmt.Println(l.prefix, msg)
            }

            // OrderService Logger'dan "meros olmaydi" — uni o'z ichiga oladi (embedding).
            type OrderService struct {
                Logger // embedded: Log metodi OrderService'ga "ko'tariladi"
                orders int
            }

            func (s *OrderService) Create() {
                s.orders++
                s.Log(fmt.Sprintf("buyurtma #%d yaratildi", s.orders))
            }

            func main() {
                svc := &OrderService{Logger: Logger{prefix: "[orders]"}}
                svc.Create()
                svc.Create()
            }
          `}
          output={`
            [orders] buyurtma #1 yaratildi
            [orders] buyurtma #2 yaratildi
          `}
        />

        <h3>4. Kichik interfeyslar, yashirin (implicit) amalga oshirish</h3>
        <p>
          Go'da tur interfeysni amalga oshirishini e'lon qilmaydi (<code>implements</code> so'zi yo'q). Agar turda kerakli
          metodlar bo'lsa — u interfeysni avtomatik qanoatlantiradi. Standart kutubxonadagi eng kuchli interfeyslar eng
          kichiklaridir: <code>io.Reader</code> faqat bitta metodga ega, shuning uchun fayl, tarmoq ulanishi, HTTP so'rov
          tanasi, arxiv, shifrlangan oqim — hammasi bir xil funksiyaga uzatilishi mumkin.
        </p>
        <CodeBlock
          title="reader.go"
          highlight={[12, 13]}
          code={`
            package main

            import (
                "bytes"
                "fmt"
                "io"
                "strings"
            )

            // countBytes har qanday "o'qiladigan" manba bilan ishlaydi:
            // fayl, tarmoq ulanishi, HTTP body, xotiradagi satr...
            func countBytes(r io.Reader) (int64, error) {
                return io.Copy(io.Discard, r)
            }

            func main() {
                n1, _ := countBytes(strings.NewReader("Salom"))
                n2, _ := countBytes(bytes.NewBufferString("Go juda oddiy"))
                fmt.Println(n1, n2)
            }
          `}
          output={`5 13`}
        />
        <Callout type="warning">
          <p>
            Bu misolda qisqalik uchun xato <code>_</code> bilan e'tiborsiz qoldirildi. Haqiqiy kodda bunday qilmang — xatolar
            haqida keyingi tamoyilda.
          </p>
        </Callout>

        <h3>5. Xatolar — bu qiymatlar</h3>
        <p>
          Go'da exception yo'q. Xato oddiy qiymat sifatida funksiyadan qaytariladi va uni chaqiruvchi{" "}
          <strong>ochiq-oydin</strong> tekshiradi. Bu ko'proq yozishni talab qiladi, lekin kodni o'qiganda har bir xato qayerda
          paydo bo'lishi va qanday qayta ishlanishi aniq ko'rinadi — yashirin “sakrashlar” yo'q.
        </p>
        <CodeBlock
          title="errors.go"
          highlight={[12, 13, 14, 15]}
          code={`
            package main

            import (
                "fmt"
                "strconv"
            )

            func main() {
                inputs := []string{"42", "o'n ikki"}

                for _, in := range inputs {
                    n, err := strconv.Atoi(in)
                    if err != nil {
                        fmt.Println("xato:", err)
                        continue
                    }
                    fmt.Println("son:", n*2)
                }
            }
          `}
          output={`
            son: 84
            xato: strconv.Atoi: parsing "o'n ikki": invalid syntax
          `}
        />

        <h3>6. Nol qiymat foydali bo'lsin</h3>
        <p>
          Go'da har bir o'zgaruvchi e'lon qilinganda avtomatik <strong>nol qiymat</strong> oladi (<code>0</code>,{" "}
          <code>""</code>, <code>false</code>, <code>nil</code>…). Yaxshi loyihalangan tur shu holatida ham darhol
          ishlatilishi mumkin — konstruktor chaqirish shart emas.
        </p>
        <CodeBlock
          title="zero.go"
          highlight={[10, 11, 21, 26]}
          code={`
            package main

            import (
                "bytes"
                "fmt"
                "sync"
            )

            type Counter struct {
                mu sync.Mutex // nol qiymati — ochiq (unlocked) mutex
                n  int        // nol qiymati — 0
            }

            func (c *Counter) Inc() {
                c.mu.Lock()
                defer c.mu.Unlock()
                c.n++
            }

            func main() {
                var buf bytes.Buffer // konstruktor shart emas — darhol ishlatsa bo'ladi
                buf.WriteString("Go ")
                buf.WriteString("oddiy")
                fmt.Println(buf.String())

                var c Counter // hech qanday NewCounter() kerak emas
                c.Inc()
                c.Inc()
                fmt.Println("hisob:", c.n)
            }
          `}
          output={`
            Go oddiy
            hisob: 2
          `}
        />

        <h3>7. Concurrency — tilning o'zida</h3>
        <p>
          Go'da concurrency kutubxona emas, tilning qismi: <code>go</code> kalit so'zi funksiyani yengil{" "}
          <strong>goroutine</strong>da ishga tushiradi (bir goroutine bir necha kilobayt xotira bilan boshlanadi — bir
          serverda yuz minglab goroutine bemalol ishlaydi), <code>chan</code> esa ular orasida xavfsiz ma'lumot uzatadi. Bu
          g'oya 1978-yilda Tony Hoare taklif qilgan <strong>CSP</strong> (Communicating Sequential Processes) modeliga
          asoslangan.
        </p>
        <p>Quyidagi animatsiyani ishga tushiring — bir xil uchta so'rov ketma-ket va goroutine'lar bilan:</p>
        <ConcurrencyRace />
        <CodeBlock
          title="concurrency.go"
          highlight={[31, 32, 33, 34, 35]}
          code={`
            package main

            import (
                "fmt"
                "sync"
                "time"
            )

            // fetch tashqi servisga so'rovni simulyatsiya qiladi.
            func fetch(service string, d time.Duration) string {
                time.Sleep(d) // tarmoq kechikishi
                return service + " ✓"
            }

            func main() {
                services := map[string]time.Duration{
                    "users":    300 * time.Millisecond,
                    "orders":   200 * time.Millisecond,
                    "payments": 100 * time.Millisecond,
                }

                // 1) Ketma-ket: har biri navbat kutadi
                start := time.Now()
                for name, d := range services {
                    fetch(name, d)
                }
                fmt.Println("ketma-ket:", time.Since(start).Round(100*time.Millisecond))

                // 2) Parallel: har bir so'rov o'z goroutine'ida
                start = time.Now()
                var wg sync.WaitGroup
                for name, d := range services {
                    wg.Go(func() { fetch(name, d) })
                }
                wg.Wait()
                fmt.Println("goroutine bilan:", time.Since(start).Round(100*time.Millisecond))
            }
          `}
          output={`
            ketma-ket: 600ms
            goroutine bilan: 300ms
          `}
        />
        <Callout type="info">
          <p>
            <code>sync.WaitGroup.Go</code> metodi Go 1.25 da qo'shilgan. Eski kodlarda <code>wg.Add(1)</code> +{" "}
            <code>go func() {"{ defer wg.Done(); … }"}()</code> ko'rinishini uchratasiz — ikkalasi ham concurrency bo'limida
            batafsil o'rganiladi.
          </p>
        </Callout>

        <h3>Go maqollari</h3>
        <p>
          2015-yilda Rob Pike Go falsafasini qisqa “maqollar”ga jamladi. Ular Go jamoalarida code review paytida tez-tez
          tilga olinadi. Kartani bosib, izohini o'qing:
        </p>
        <ProverbCards />
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="birinchi-dastur" title="Birinchi dastur — falsafa amalda">
        <p>
          Eng oddiy Go dasturi ham falsafani aks ettiradi: hech qanday class, hech qanday boilerplate — faqat paket, import va
          funksiya. Har bir qator keyingi darslarda (1.8–1.10) alohida tahlil qilinadi.
        </p>
        <CodeBlock
          title="main.go"
          code={`
            package main

            import "fmt"

            func main() {
                fmt.Println("Salom, Gopher! 👋")
            }
          `}
          output={`Salom, Gopher! 👋`}
        />
        <p>
          E'tibor bering: emoji ham muammosiz chiqdi. Go manba kodi har doim UTF-8 da — bu tasodif emas, UTF-8'ni ixtiro
          qilganlar Go'ni ham yaratgan.
        </p>

        <h3>Real loyiha: 12 qatorlik web server</h3>
        <p>
          Go standart kutubxonasi “batareyalar bilan” keladi: production darajasidagi HTTP server, JSON, kriptografiya, test —
          hammasi tashqi kutubxonasiz. Quyidagi server Go 1.22+ routing imkoniyatidan foydalanadi:
        </p>
        <CodeBlock
          title="server/main.go"
          highlight={[10, 11, 12]}
          code={`
            package main

            import (
                "fmt"
                "log"
                "net/http"
            )

            func main() {
                http.HandleFunc("GET /hello/{name}", func(w http.ResponseWriter, r *http.Request) {
                    fmt.Fprintf(w, "Salom, %s!\\n", r.PathValue("name"))
                })

                log.Println("server :8080 portda ishlayapti")
                log.Fatal(http.ListenAndServe(":8080", nil))
            }
          `}
        />
        <Terminal
          title="bash"
          lines={[
            { cmd: "go build -o server ./server" },
            { cmd: "ls -lh server", out: "-rwxr-xr-x 1 gopher gopher 8.1M server" },
            { cmd: "./server &", out: "2026/12/23 15:41:54 server :8080 portda ishlayapti" },
            { cmd: "curl localhost:8080/hello/Gopher", out: "Salom, Gopher!" },
            { cmd: "curl -X POST -o /dev/null -w '%{http_code}' localhost:8080/hello/x", out: "405" },
          ]}
        />
        <p>
          Natija — <strong>bitta mustaqil binary fayl</strong>. Uni serverga nusxalash kifoya: Java'dagi kabi JVM, Python'dagi
          kabi interpretator va virtualenv kerak emas. Docker image'ni bo'sh (<code>scratch</code>) asosda ham qurish mumkin.
        </p>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood: nega Go tez kompilyatsiya qilinadi?">
        <p>Go'ning tezkor build'i tasodif emas — u til dizaynining bevosita natijasi:</p>
        <ul>
          <li>
            <strong>Header fayllar yo'q.</strong> Har bir paket kompilyatsiya qilinganda uning eksport qilingan qismi haqida
            ixcham ma'lumot (export data) yoziladi. Paketni import qilgan kompilyator faqat shu ma'lumotni o'qiydi — butun
            bog'liqliklar daraxtini qayta o'qimaydi.
          </li>
          <li>
            <strong>Aylanma importlar taqiqlangan.</strong> Paketlar grafi doim daraxt (DAG) shaklida — paketlarni tartib
            bilan va parallel kompilyatsiya qilish mumkin.
          </li>
          <li>
            <strong>Ishlatilmagan import — xato.</strong> Bu faqat tozalik uchun emas: keraksiz bog'liqliklar build vaqtini
            sekinlashtirmasligi uchun.
          </li>
          <li>
            <strong>Sintaksis oson tahlil qilinadi.</strong> Go grammatikasi parser uchun belgilar jadvalisiz tahlil
            qilinadigan qilib loyihalangan.
          </li>
          <li>
            <strong>Build kesh.</strong> <code>go build</code> natijalarni keshlaydi — o'zgarmagan paketlar qayta
            kompilyatsiya qilinmaydi.
          </li>
        </ul>
        <Callout type="senior" title="Nega Go binary'lari katta?">
          <p>
            “Salom” dasturi bir necha MB, oddiy web server esa ~8 MB bo'ladi. Sababi: Go binary'si{" "}
            <strong>statik bog'langan</strong> va o'z ichida <strong>runtime</strong>ni olib yuradi — goroutine scheduler,
            garbage collector, xotira allocator, stack boshqaruvi. Bu tashqi bog'liqlik yo'qligi va oson deploy uchun ongli
            ravishda to'lanadigan narx. Hajmni kichraytirish usullari (<code>-ldflags="-s -w"</code>, <code>-trimpath</code>)
            build mavzusida o'rganiladi.
          </p>
        </Callout>
        <Callout type="senior" title="Go — bu GC'li tizim tili">
          <p>
            Go native mashina kodiga kompilyatsiya qilinadi (virtual mashina yo'q), lekin xotirani garbage collector boshqaradi.
            Zamonaviy Go GC'si concurrent ishlaydi va pauzalari odatda millisekunddan ancha kam. Shu sababli Go web servislar,
            CLI va infratuzilma uchun ideal, lekin har bir mikrosekund muhim bo'lgan hard real-time tizimlar uchun emas.
          </p>
        </Callout>
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Go qayerda ishlatiladi">
        <UseCases
          items={[
            {
              icon: "☁️",
              title: "Cloud va infratuzilma",
              body: "Docker, Kubernetes, containerd, Terraform, Consul, etcd — zamonaviy cloud'ning asosi. Bitta binary va kam xotira konteynerlar uchun ideal.",
            },
            {
              icon: "🌐",
              title: "Backend va mikroservislar",
              body: "REST va gRPC API'lar, to'lov tizimlari, real vaqtli servislar. Uber, Cloudflare, Twitch, Dropbox kabi kompaniyalar yuqori yuklamali servislarni Go'da yozadi.",
            },
            {
              icon: "📊",
              title: "Monitoring va observability",
              body: "Prometheus, Grafana backend'i, Jaeger, OpenTelemetry Collector — kuzatuv tizimlarining katta qismi Go'da.",
            },
            {
              icon: "⌨️",
              title: "CLI vositalar",
              body: "GitHub CLI (gh), Hugo, kubectl. Har qanday OS uchun bitta buyruq bilan cross-compile qilinadi va o'rnatish uchun faqat bitta faylni ko'chirish kifoya.",
            },
            {
              icon: "🗄️",
              title: "Ma'lumotlar bazalari va tarmoq",
              body: "CockroachDB, InfluxDB, Vitess, NATS, Caddy web server, Traefik proxy — tarmoq va saqlash tizimlari.",
            },
            {
              icon: "🔐",
              title: "Xavfsizlik va DevOps",
              body: "Vault, Trivy, ko'plab CI/CD vositalari. Kuchli standart kriptografiya kutubxonasi va xotira xavfsizligi (buffer overflow'larning yo'qligi).",
            },
          ]}
        />
        <Callout type="warning" title="Go qayerda eng yaxshi tanlov emas">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Machine learning / data science</strong> — Python ekotizimi (PyTorch, NumPy, Jupyter) beqiyos.
            </li>
            <li>
              <strong>Hard real-time va GC'siz tizimlar</strong> (OS yadrosi, drayverlar, embedded, o'yin dvigatellari) — C, C++
              yoki Rust mosroq.
            </li>
            <li>
              <strong>Desktop va mobil UI</strong> — imkoniyatlar bor, lekin Swift, Kotlin, TypeScript ekotizimlari ancha
              yetuk.
            </li>
          </ul>
          <p>Senior dasturchi tilni “sevimli” bo'lgani uchun emas, vazifaga mos kelgani uchun tanlaydi.</p>
        </Callout>
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Go boshqa tillar bilan taqqoslaganda">
        <Compare
          head={["Mezon", "Go", "C++", "Java", "Python", "Rust"]}
          rows={[
            ["Bajarilish", "Native kod", "Native kod", "JVM (JIT)", "Interpretator", "Native kod"],
            ["Kompilyatsiya tezligi", "Juda tez", "Sekin", "O'rtacha", "—", "Sekin"],
            ["Xotira boshqaruvi", "GC", "Qo'lda / RAII", "GC", "GC (ref count)", "Ownership"],
            ["Concurrency", "Goroutine + channel (tilda)", "Thread, kutubxonalar", "Thread, virtual thread", "GIL cheklovi*, asyncio", "async, thread"],
            ["O'rganish qiyinligi", "Past", "Juda yuqori", "O'rtacha", "Past", "Yuqori"],
            ["Deploy", "Bitta binary", "Binary + lib'lar", "JVM + JAR", "Interpretator + paketlar", "Bitta binary"],
            ["Kalit so'zlar", "25", "90+", "50+", "~35", "~50"],
          ]}
        />
        <p className="text-xs text-zinc-500">
          * Python 3.13+ da GIL'siz eksperimental build mavjud, lekin ekotizim hali to'liq moslashmagan.
        </p>
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices: Go uslubida fikrlash">
        <p>
          Falsafa amalda qanday ko'rinadi? Boshqa tillardan kelganlar eng ko'p qiladigan xatolar va ularning Go'cha yechimi:
        </p>

        <h3>Aqlli emas, aniq yozing</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                // "Aqlli" bir qator: nima qilayotganini
                // tushunish uchun to'xtash kerak
                func f(s []int) int {
                    r := 0
                    for i := range s { r += s[i] & 1 ^ 1 }
                    return r
                }
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                // Nomi va tanasi o'zini o'zi tushuntiradi
                func countEven(nums []int) int {
                    count := 0
                    for _, n := range nums {
                        if n%2 == 0 {
                            count++
                        }
                    }
                    return count
                }
              `}
            />
          }
        />

        <h3>Katta interfeys emas, kichik interfeys</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                // Java uslubi: hamma narsa bitta interfeysda
                type UserRepository interface {
                    Create(u User) error
                    Update(u User) error
                    Delete(id int) error
                    FindByID(id int) (User, error)
                    FindAll() ([]User, error)
                    Count() (int, error)
                }

                // Faqat bitta metod kerak bo'lsa ham,
                // test uchun 6 ta metodni mock qilish kerak
                func SendWelcome(r UserRepository, id int) error
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                // Interfeys foydalanuvchi tomonida,
                // faqat kerakli metod bilan
                type UserFinder interface {
                    FindByID(id int) (User, error)
                }

                func SendWelcome(f UserFinder, id int) error

                // Test uchun bitta metodli soxta tur yetarli
              `}
            />
          }
        />

        <h3>Xatoni yutib yubormang</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                data, _ := os.ReadFile("config.json")
                // fayl yo'q bo'lsa — data bo'sh,
                // dastur keyinroq tushunarsiz joyda yiqiladi
                json.Unmarshal(data, &cfg)
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                data, err := os.ReadFile("config.json")
                if err != nil {
                    return fmt.Errorf("config o'qish: %w", err)
                }
                if err := json.Unmarshal(data, &cfg); err != nil {
                    return fmt.Errorf("config parse: %w", err)
                }
              `}
            />
          }
        />

        <h3>Keraksiz abstraksiya qurmang</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                // Java'dan kelgan odat: getter/setter
                // va "har ehtimolga qarshi" fabrika
                type Config struct{ port int }

                func NewConfigFactory() *ConfigFactory
                func (c *Config) GetPort() int
                func (c *Config) SetPort(p int)
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                // Oddiy struct — maydonlar to'g'ridan-to'g'ri
                type Config struct {
                    Port    int
                    Timeout time.Duration
                }

                cfg := Config{Port: 8080, Timeout: 5 * time.Second}
              `}
            />
          }
        />
        <Callout type="tip">
          <p>
            Qoidalar to'plami sifatida rasmiy <strong>Effective Go</strong> va <strong>Go Code Review Comments</strong>{" "}
            hujjatlarini, falsafa uchun esa Rob Pike'ning “Simplicity is Complicated” va “Concurrency is not Parallelism”
            ma'ruzalarini tavsiya qilaman.
          </p>
        </Callout>
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan noto'g'ri tushunchalar">
        <Callout type="danger" title="“Go'da generics yo'q”">
          <p>
            Bu eskirgan ma'lumot. Generics Go 1.18 (2022) dan beri mavjud. Lekin Go jamoasining 12 yil kutgani — shoshilmasdan
            to'g'ri dizayn topish falsafasining yaqqol namunasi.
          </p>
        </Callout>
        <Callout type="warning" title="“Go — OOP tili emas, shuning uchun katta loyihalarga yaramaydi”">
          <p>
            Go'da metodlar, inkapsulyatsiya (eksport qilinmagan nomlar) va polimorfizm (interfeyslar) bor — faqat class va meros
            yo'q. Kubernetes (millionlab qator) Go katta loyihalar uchun <em>aynan</em> yaratilganini isbotlaydi.
          </p>
        </Callout>
        <Callout type="warning" title="“Goroutine ko'p bo'lsa — dastur albatta tezroq”">
          <p>
            Goroutine arzon, lekin bepul emas. Concurrency — tuzilma vositasi; CPU'ga bog'liq vazifada yadrolar sonidan ko'p
            goroutine tezlik bermaydi, boshqarilmagan goroutine'lar esa xotira oqishiga (goroutine leak) olib keladi.
          </p>
        </Callout>
        <Callout type="warning" title="“if err != nil — bu ortiqcha boilerplate, uni yashirish kerak”">
          <p>
            Xatolarni yashirishga urinish (masalan, hamma joyda <code>panic</code>/<code>recover</code> ishlatish) Go
            jamoalarida qabul qilinmaydi. Xato qayta ishlash — dasturning asosiy mantig'ining bir qismi.
          </p>
        </Callout>
      </Section>

      {/* 12 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "Go nima uchun yaratilgan? Qaysi muammolarni hal qiladi?",
              a: (
                <p>
                  2007-yilda Google'da uchta muammo uchun: (1) C++'ning juda sekin build'i, (2) katta jamoalarda tillarning
                  ortiqcha murakkabligi, (3) ko'p yadroli, tarmoqqa ulangan serverlar uchun concurrency'ni oson va xavfsiz
                  yozish zarurati. Natija — tez kompilyatsiya qilinadigan, sodda, GC'li, concurrency tilga o'rnatilgan va bitta
                  binary hosil qiladigan til.
                </p>
              ),
            },
            {
              q: "Concurrency va parallelizm o'rtasidagi farq nima?",
              a: (
                <p>
                  Concurrency — dasturni bir-biridan mustaqil bajariladigan qismlarga bo'lib <em>tuzish</em> usuli
                  (bir vaqtda ko'p ishni boshqarish). Parallelizm — bu qismlarni bir nechta yadroda <em>haqiqatan bir
                  vaqtda</em> bajarish. Concurrent dastur bitta yadroda ham ishlaydi; agar yadrolar ko'p bo'lsa, Go runtime
                  goroutine'larni ularga taqsimlab parallel bajaradi.
                </p>
              ),
            },
            {
              q: "Go'da meros yo'q. Kodni qayta ishlatish qanday amalga oshiriladi?",
              a: (
                <p>
                  Kompozitsiya orqali: struct embedding (ichki turning metodlari tashqi turga “ko'tariladi”) va interfeyslar
                  (implicit tarzda qanoatlantiriladi). Bu “is-a” o'rniga “has-a” va “behaves-like” munosabatini beradi,
                  chuqur ierarxiyalar va mo'rt base class muammosidan qutqaradi.
                </p>
              ),
            },
            {
              q: "Nega Go exception o'rniga xatolarni qiymat sifatida qaytaradi?",
              a: (
                <p>
                  Boshqaruv oqimini ochiq-oydin qilish uchun: har bir xato qayerda paydo bo'lishi va qanday qayta ishlanishi
                  kodda ko'rinadi. Exception'lar yashirin “goto” kabi ishlaydi — qaysi funksiya nima tashlashini bilish qiyin.
                  Xatolar qiymat bo'lgani uchun ularni o'rash (<code>%w</code>), solishtirish (<code>errors.Is/As</code>) va
                  dasturlash mumkin. <code>panic</code> faqat haqiqiy dasturiy xatolar (bug) uchun.
                </p>
              ),
            },
            {
              q: "Go'ning kamchiliklari qanday? Uni qachon tanlamagan bo'lardingiz?",
              a: (
                <p>
                  Senior javob halol bo'ladi: GC sababli hard real-time tizimlarga mos emas; ML/data science ekotizimi
                  Python'dan ancha orqada; binary'lar nisbatan katta; ifoda kuchi (masalan, sum type'lar, ternary yo'qligi)
                  ataylab cheklangan, ba'zan ko'proq kod yozishga to'g'ri keladi. Bu cheklovlar soddalik va
                  qo'llab-quvvatlash qulayligi uchun to'lanadigan narx.
                </p>
              ),
            },
            {
              q: "Nima uchun ishlatilmagan import yoki o'zgaruvchi Go'da kompilyatsiya xatosi?",
              a: (
                <p>
                  Ikki sabab: (1) build tezligi — keraksiz bog'liqliklar kompilyatsiya qilinmasligi kerak; (2) kod sifati —
                  ishlatilmagan o'zgaruvchi ko'pincha bug belgisi (masalan, natija tekshirilmay qolgan). Ogohlantirishlar
                  e'tiborsiz qoldirilishi mumkin, xatolar esa — yo'q. Go'da warning tushunchasi umuman yo'q.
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
              q: "Go qaysi kompaniyada va qachon yaratila boshlangan?",
              options: ["Microsoft, 2005", "Google, 2007", "Bell Labs, 1995", "Mozilla, 2010"],
              answer: 1,
              explain:
                "2007-yil sentabrda Google'da Griesemer, Pike va Thompson tomonidan. Bell Labs — Thompson va Pike'ning avvalgi ish joyi (Unix, Plan 9).",
            },
            {
              q: "Go'ning goroutine va channel modeli qaysi g'oyaga asoslangan?",
              options: ["Actor modeli (Erlang)", "CSP (Tony Hoare, 1978)", "Async/await (C#)", "Fork/join (Java)"],
              answer: 1,
              explain:
                "CSP — Communicating Sequential Processes. Pike bu g'oyani Newsqueak va Limbo tillarida rivojlantirgan, keyin Go'ga olib kelgan.",
            },
            {
              q: "Go'da nechta kalit so'z bor?",
              options: ["12", "25", "50", "90"],
              answer: 1,
              explain: "Atigi 25 ta. Bu tilning soddaligining o'lchovlaridan biri. Ular 1.17-mavzuda birma-bir ko'rib chiqiladi.",
            },
            {
              q: "Quyidagilardan qaysi biri Go'da YO'Q?",
              options: ["Interfeyslar", "Class merosi (inheritance)", "Metodlar", "Garbage collector"],
              answer: 1,
              explain: "Go merosni ataylab olib tashlagan — o'rniga struct embedding va interfeyslar orqali kompozitsiya ishlatiladi.",
            },
            {
              q: "“Make the zero value useful” tamoyiliga mos misol qaysi?",
              options: [
                "Har bir tur uchun New...() konstruktor yozish",
                "var mu sync.Mutex — darhol Lock() qilish mumkin",
                "Barcha maydonlarni pointer qilish",
                "Nol qiymatda panic chaqirish",
              ],
              answer: 1,
              explain: "sync.Mutex va bytes.Buffer nol holatida to'liq ishlaydi — konstruktor shart emas.",
            },
            {
              q: "Nega Go binary'lari (masalan web server) bir necha MB bo'ladi?",
              options: [
                "Ichida JVM bor",
                "Debug rejimda kompilyatsiya qilingani uchun",
                "Statik bog'langan va ichida runtime (scheduler, GC) bor",
                "Manba kodi ham binary ichida saqlanadi",
              ],
              answer: 2,
              explain:
                "Go binary'si tashqi bog'liqliksiz ishlashi uchun runtime va barcha kutubxonalarni o'z ichiga oladi. Bu — oson deploy uchun ongli tanlov.",
            },
          ]}
        />
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashqlar">
        <Exercise
          title="1. Tanlovni asoslang"
          level="tahliliy"
          solution={
            <div className="mt-3 space-y-2 text-sm text-zinc-300">
              <p>
                <b className="text-emerald-400">a) Go</b> — minglab ulanish (goroutine), past kechikish, bitta binary
                konteynerda.
              </p>
              <p>
                <b className="text-red-400">b) Go emas</b> — Python (PyTorch, Jupyter). ML ekotizimi hal qiluvchi.
              </p>
              <p>
                <b className="text-emerald-400">c) Go</b> — barcha OS uchun cross-compile, foydalanuvchi bitta faylni
                yuklaydi, runtime o'rnatish shart emas.
              </p>
              <p>
                <b className="text-red-400">d) Go emas</b> — GC pauzalari va runtime mikrokontroller uchun og'ir. C yoki Rust
                (TinyGo ba'zi holatlarda variant, lekin standart tanlov emas).
              </p>
              <p>
                <b className="text-emerald-400">e) Go</b> — Kubernetes operatorlari uchun rasmiy vositalar (client-go,
                controller-runtime) Go'da.
              </p>
            </div>
          }
        >
          <p>Quyidagi vazifalarning har biri uchun Go mos keladimi? Javobingizni bir jumla bilan asoslang:</p>
          <ol className="mt-2 list-[lower-alpha] space-y-1 pl-5">
            <li>Sekundiga 50 000 so'rovni qabul qiladigan to'lov API'si</li>
            <li>Rasmlardan obyektlarni aniqlaydigan neyron tarmoqni o'qitish</li>
            <li>Windows, macOS va Linux uchun DevOps CLI vositasi</li>
            <li>Yurak stimulyatori (pacemaker) mikrokontrolleri uchun dastur</li>
            <li>Kubernetes klasteri uchun custom operator</li>
          </ol>
        </Exercise>

        <Exercise
          title="2. Falsafani kodda toping"
          level="boshlang'ich"
          solution={
            <div className="mt-3 space-y-2 text-sm text-zinc-300">
              <p>
                <b>Soddalik:</b> class, konstruktor, boilerplate yo'q — faqat paket, import, funksiya.
              </p>
              <p>
                <b>Batareyalar bilan:</b> HTTP server standart kutubxonada (<code>net/http</code>), tashqi kutubxona kerak
                emas.
              </p>
              <p>
                <b>Concurrency:</b> <code>net/http</code> har bir so'rovni avtomatik ravishda alohida goroutine'da
                bajaradi — siz bir qator ham yozmasdan server concurrent.
              </p>
              <p>
                <b>Kichik interfeyslar:</b> <code>http.ResponseWriter</code> — interfeys, <code>fmt.Fprintf</code> esa har
                qanday <code>io.Writer</code> bilan ishlaydi.
              </p>
              <p>
                <b>Xatolar qiymat:</b> <code>ListenAndServe</code> xato qaytaradi, <code>log.Fatal</code> uni ochiq qayta
                ishlaydi.
              </p>
              <p>
                <b>Oson deploy:</b> natija bitta statik binary.
              </p>
            </div>
          }
        >
          <p>
            Yuqoridagi “12 qatorlik web server” kodini qayta o'qing. Unda Go falsafasining kamida{" "}
            <strong>4 ta tamoyili</strong> qanday namoyon bo'lishini toping va yozing.
          </p>
        </Exercise>

        <Exercise
          title="3. Birinchi dasturni ishga tushiring"
          level="boshlang'ich"
          solution={
            <CodeBlock
              title="main.go"
              code={`
                package main

                import "fmt"

                func main() {
                    name := "Aziz"
                    fmt.Println("Salom, men", name)
                    fmt.Println("Sevimli maqolim: Clear is better than clever.")
                }
              `}
              output={`
                Salom, men Aziz
                Sevimli maqolim: Clear is better than clever.
              `}
            />
          }
        >
          <p>
            Agar Go o'rnatilgan bo'lsa (bo'lmasa — <a href="https://go.dev/play/">go.dev/play</a> onlayn muhitidan
            foydalaning), ismingizni va eng yoqqan Go maqolingizni chiqaradigan dastur yozing. O'rnatish 1.3-mavzuda batafsil
            ko'rib chiqiladi.
          </p>
        </Exercise>
      </Section>

      {/* 15 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "Go 2007-yilda Google'da Robert Griesemer, Rob Pike va Ken Thompson tomonidan sekin build, ortiqcha murakkablik va concurrency muammolarini hal qilish uchun yaratilgan; 2009-yilda ochiq kod, 2012-yilda Go 1.0.",
            "Asosiy g'oya — dasturlash miqyosda: katta jamoalar, katta kod bazalari, uzoq muddatli qo'llab-quvvatlash.",
            "Soddalik va o'qiluvchanlik — birinchi o'rinda: 25 ta kalit so'z, gofmt, yashirin sehr yo'q.",
            "Meros o'rniga kompozitsiya: struct embedding va kichik, implicit interfeyslar.",
            "Xatolar — qiymatlar; ular ochiq-oydin tekshiriladi va qayta ishlanadi.",
            "Concurrency tilning o'zida: goroutine va channel'lar (CSP modeli).",
            "Natija — tez kompilyatsiya qilinadigan, native, statik bog'langan bitta binary; cloud va backend uchun ideal, ML va hard real-time uchun esa emas.",
          ]}
        />
        <Callout type="info" title="Keyingi dars">
          <p>
            <strong>1.2 — Go 1 moslik va'dasi:</strong> nega 2012-yilda yozilgan Go kodi bugun ham kompilyatsiya bo'ladi va bu
            va'da qanday ishlaydi.
          </p>
        </Callout>
      </Section>
    </>
  );
}
