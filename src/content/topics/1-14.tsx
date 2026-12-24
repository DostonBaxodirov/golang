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
import { CommentReaders } from "@/components/viz/1-14-comment-readers";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.14",
  summary:
    "Go'da izohlar: // va /* */ sintaksisi va tuzoqlari, doc comment'lar (paket, tur, funksiya), Go 1.19 doc sintaksisi (sarlavha, ro'yxat, kod bloki, [havola]), gofmt formatlashi, go doc, Deprecated: va BUG(...), direktivalar (//go:build, //go:generate, //go:noinline, //line), generatsiya qilingan kod belgisi va yaxshi izoh yozish qoidalari.",
  level: "boshlang'ich",
  minutes: 30,
  prerequisites: ["1-8", "1-10"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          Boshqa tillarda izoh — faqat odam uchun matn. Go'da esa izohning <strong>uch xil o'quvchisi</strong> bor:
        </p>
        <ol>
          <li>
            <strong>Odam</strong> — kodni o'qiydigan hamkasbingiz (va olti oydan keyingi o'zingiz).
          </li>
          <li>
            <strong>Hujjat vositalari</strong> — <code>go doc</code>, pkg.go.dev, IDE hover. Go'da alohida hujjat tili (Javadoc
            teglari, docstring) yo'q: eksport qilingan nom oldidagi oddiy <code>{"//"}</code> izoh — rasmiy hujjat.
          </li>
          <li>
            <strong>Go toolchain</strong> — <code>{"//go:build"}</code>, <code>{"//go:generate"}</code>,{" "}
            <code>{"//go:embed"}</code> kabi direktivalar izoh ko'rinishida, lekin build'ni o'zgartiradi.
          </li>
        </ol>
        <p>
          Shuning uchun Go'da izoh yozish — kod sifati masalasi. Bitta ortiqcha bo'sh joy (<code>{"// go:generate"}</code>)
          direktivani jimgina o'chirib qo'yadi, bitta bo'sh qator doc comment'ni oddiy izohga aylantiradi, kutubxonangiz
          pkg.go.dev'da esa hujjatsiz ko'rinadi.
        </p>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>izoh sintaksisini va uning kamdan-kam uchraydigan tuzoqlarini bilasiz;</li>
            <li>go doc va pkg.go.dev'da chiroyli ko'rinadigan doc comment'lar yozasiz;</li>
            <li>direktivani oddiy izohdan farqlaysiz va to'g'ri joyga qo'yasiz;</li>
            <li>“nima” emas, “nima uchun”ni tushuntiradigan izoh yozasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Dori qutisidagi yozuvlar">
          <p>
            Dori qutisida uch xil yozuv bor. <strong>Yo'riqnoma</strong> (doc comment) — xaridor uchun: nima uchun, qanday
            ichiladi, nojo'ya ta'sirlar, “bu dori o'rniga yangisini ishlating” (Deprecated). <strong>Shtrix-kod</strong>{" "}
            (direktiva) — odam o'qimaydi, lekin kassa apparati unga qarab ish qiladi; bitta chiziq siljisa, apparat uni
            tanimaydi. <strong>Dorixonachining qalam bilan yozgani</strong> (oddiy izoh) — “ertaga yangi partiya keladi”: faqat
            ichki foydalanish uchun.
          </p>
          <p>Go'da uchalasi ham bir xil <code>{"//"}</code> bilan yoziladi — farq joyi va shaklida.</p>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="nazariya" title="Izoh sintaksisi">
        <h3>Ikki xil izoh</h3>
        <CodeBlock
          code={`
            // Qator izohi: // dan qator oxirigacha.
            x := 42 // qator oxirida ham bo'ladi

            /*
               Blok izohi: ochilish va yopilish belgilari
               orasidagi hamma narsa, bir necha qator ham.
            */
            y := 1 /* kod ichida ham */ + 2
          `}
        />
        <p>
          Go kodida deyarli hamma joyda <code>{"//"}</code> ishlatiladi, hatto ko'p qatorli matn uchun ham (har bir qatorga{" "}
          <code>{"//"}</code>). <code>{"/* */"}</code> asosan ikki joyda uchraydi: kodning bir qismini vaqtincha o'chirish va cgo
          preambulasi (C kodi izoh ichida yoziladi — keyingi qismlarda).
        </p>

        <h3>To'rtta qoida (hammasi tekshirilgan)</h3>
        <CodeBlock
          title="main.go"
          code={`
            package main

            import "fmt"

            func main() {
                x := 1 /* bir qatorli */ + 2
                fmt.Println(x)
                s := "// bu izoh emas /* bu ham */"
                fmt.Println(s)
                fmt.Println(1/**/+/**/2)
            }
          `}
          output={`3
// bu izoh emas /* bu ham */
3`}
        />
        <ol>
          <li>
            <strong>Satr ichida izoh yo'q.</strong> <code>{"\"//...\""}</code> — oddiy matn.
          </li>
          <li>
            <strong>Bir qatorli <code>{"/* */"}</code> — bo'sh joy.</strong> <code>{"1/**/+/**/2"}</code> = <code>1 + 2</code>.
          </li>
          <li>
            <strong>Blok izohlar ichma-ich bo'lmaydi.</strong> Birinchi <code>*/</code> izohni yopadi:
            <CodeBlock
              code={`/* tashqi /* ichki */ davomi */`}
              output={`./main.go:3:23: syntax error: non-declaration statement outside function body`}
            />
            Shuning uchun ichida <code>{"/* */"}</code> bo'lgan kodni <code>{"/* */"}</code> bilan o'chirib bo'lmaydi — <code>{"//"}</code>{" "}
            ishlating (muharrirda <kbd>Ctrl</kbd>+<kbd>/</kbd>).
          </li>
          <li>
            <strong>Ko'p qatorli <code>{"/* */"}</code> — yangi qator.</strong> Go nuqta-vergulni avtomatik qo'yadi (keyingi
            darslarda batafsil), va qator o'tkazuvchi blok izoh yangi qator kabi hisoblanadi:
            <CodeBlock
              code={`
                z := 10 /*
                */ + 5
              `}
              output={`./main.go:7:5: +5 (untyped int constant 5) is not used`}
            />
            <code>z := 10</code> dan keyin nuqta-vergul qo'yildi, <code>+ 5</code> alohida (ma'nosiz) ifoda bo'lib qoldi.
          </li>
        </ol>

        <h3>Izohlar binary'ga kirmaydi</h3>
        <p>
          Kompilyator izohlarni tashlab yuboradi. Qator oxiriga izoh qo'shib, <code>go build -trimpath</code> qilsak, ikki
          binary hajmi bir xil va faqat <strong>56 bayt</strong> farq qiladi — bu build ID (manba fayl xeshidan hisoblanadi),
          kodning o'zi bir xil. Izoh <em>yangi qator</em> qo'shsa esa keyingi qatorlar raqami siljiydi va stack trace uchun
          qator jadvali o'zgaradi. Ya'ni izoh tezlikka ham, hajmga ham ta'sir qilmaydi — tejamang.
        </p>
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="doc" title="Doc comment'lar">
        <h3>Qoida: eksport qilingan nomdan darhol oldin</h3>
        <p>
          Paket, tur, funksiya, metod, o'zgaruvchi yoki konstanta e'lonidan <strong>darhol oldin</strong> (bo'sh qatorsiz)
          turgan izoh — uning hujjati. An'anaga ko'ra u <strong>nomning o'zi bilan</strong> boshlanadi va to'liq gap bo'ladi:
        </p>
        <DoDont
          bad={
            <CodeBlock
              code={`
                // yangi foydalanuvchi yaratadi
                func NewUser(name string) *User

                // Bu funksiya...

                func Delete(id int) error   // bo'sh qator: doc emas!
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                // NewUser berilgan nom bilan faol foydalanuvchi yaratadi.
                func NewUser(name string) *User

                // Delete foydalanuvchini o'chiradi. id topilmasa ErrNotFound qaytaradi.
                func Delete(id int) error
              `}
            />
          }
        />
        <p>
          Nom bilan boshlash sababi amaliy: <code>go doc</code>, IDE va pkg.go.dev qidiruvi birinchi gapni qisqa tavsif
          sifatida ko'rsatadi, <code>{"grep \"^// Delete\""}</code> esa hujjatni darhol topadi. Paket izohi esa{" "}
          <code>Package nom ...</code> bilan boshlanadi.
        </p>

        <h3>Doc comment sintaksisi (Go 1.19+)</h3>
        <p>
          Go'da Markdown yo'q, lekin oddiy matnning bir necha qoidasi taniladi: paragraf (bo'sh qator bilan), sarlavha (
          <code># Sarlavha</code>), ro'yxat (surilgan <code>-</code>, <code>*</code>, <code>1.</code>), kod bloki (tab bilan
          surilgan qatorlar), havola (<code>[Nom]</code>, <code>[pkg.Nom]</code>, URL). Real paket misolida:
        </p>
        <CodeBlock
          title="money/money.go"
          code={`
            // Package money pul miqdorlarini tiyinlarda xavfsiz saqlaydi va formatlaydi.
            //
            // Suzuvchi nuqtali sonlar (float64) pul uchun yaroqsiz: 0.1+0.2 != 0.3.
            // Shuning uchun [Amount] butun son sifatida tiyinlarda saqlanadi.
            //
            // # Foydalanish
            //
            // Miqdor yaratish va qo'shish:
            //
            //	a := money.New(12, 50) // 12.50
            //	b := a.Add(money.New(0, 75))
            //	fmt.Println(b) // 13.25 UZS
            //
            // Asosiy amallar:
            //   - [New] — so'm va tiyindan miqdor
            //   - [Amount.Add] — qo'shish
            //   - [Parse] — matndan o'qish
            //
            // Formatlash uchun [fmt.Stringer] interfeysi ishlatiladi.
            // Batafsil: https://en.wikipedia.org/wiki/ISO_4217
            package money

            import "fmt"

            // Amount — pul miqdori tiyinlarda. Nol qiymat 0.00 ni bildiradi.
            type Amount int64

            // New so'm va tiyindan [Amount] yaratadi.
            // tiyin 0..99 oralig'ida bo'lishi kerak, aks holda New panic qiladi.
            func New(som, tiyin int64) Amount {
                if tiyin < 0 || tiyin > 99 {
                    panic("money: tiyin 0..99 oralig'ida bo'lishi kerak")
                }
                return Amount(som*100 + tiyin)
            }

            // Add a va b yig'indisini qaytaradi.
            func (a Amount) Add(b Amount) Amount { return a + b }

            // String miqdorni "12.50 UZS" ko'rinishida qaytaradi.
            func (a Amount) String() string { return fmt.Sprintf("%d.%02d UZS", a/100, a%100) }

            // Parse "12.50" ko'rinishidagi matnni o'qiydi.
            func Parse(s string) (Amount, error) {
                var som, tiyin int64
                if _, err := fmt.Sscanf(s, "%d.%d", &som, &tiyin); err != nil {
                    return 0, fmt.Errorf("money: %q o'qilmadi: %w", s, err)
                }
                return New(som, tiyin), nil
            }

            // FromFloat float64 dan miqdor yaratadi.
            //
            // Deprecated: float64 yaxlitlash xatolariga olib keladi. [New] yoki [Parse] dan foydalaning.
            func FromFloat(f float64) Amount { return Amount(f * 100) }

            // BUG(ali): Parse manfiy miqdorlarni noto'g'ri o'qiydi ("-1.50" → -1.50 emas, -0.50).
          `}
        />
        <Terminal
          title="go doc natijasi"
          lines={[
            {
              cmd: "go doc ./money",
              out: `package money // import "example.com/shop/money"

Package money pul miqdorlarini tiyinlarda xavfsiz saqlaydi va formatlaydi.

Suzuvchi nuqtali sonlar (float64) pul uchun yaroqsiz: 0.1+0.2 != 0.3. Shuning
uchun Amount butun son sifatida tiyinlarda saqlanadi.

# Foydalanish

Miqdor yaratish va qo'shish:

    a := money.New(12, 50) // 12.50
    b := a.Add(money.New(0, 75))
    fmt.Println(b) // 13.25 UZS

Asosiy amallar:
  - New — so'm va tiyindan miqdor
  - Amount.Add — qo'shish
  - Parse — matndan o'qish

Formatlash uchun fmt.Stringer interfeysi ishlatiladi. Batafsil:
https://en.wikipedia.org/wiki/ISO_4217

type Amount int64
    func FromFloat(f float64) Amount
    func New(som, tiyin int64) Amount
    func Parse(s string) (Amount, error)

BUG: Parse manfiy miqdorlarni noto'g'ri o'qiydi ("-1.50" → -1.50 emas, -0.50).`,
            },
            {
              cmd: "go doc ./money FromFloat",
              out: `func FromFloat(f float64) Amount
    FromFloat float64 dan miqdor yaratadi.

    Deprecated: float64 yaxlitlash xatolariga olib keladi. New yoki Parse dan
    foydalaning.`,
            },
          ]}
        />
        <p>E'tibor bering:</p>
        <ul>
          <li>
            <code>[Amount]</code>, <code>[fmt.Stringer]</code> — terminalda oddiy so'z, pkg.go.dev va IDE'da bosiladigan havola.
            Yangi qatorlar qayta taqsimlandi (paragraf — bitta matn).
          </li>
          <li>
            <strong>Deprecated:</strong> — alohida paragraf boshida. gopls chaqiruvni chizib ko'rsatadi, staticcheck (SA1019)
            ogohlantiradi, pkg.go.dev ro'yxatda yashiradi. Kompilyator e'tibor bermaydi.
          </li>
          <li>
            <strong>BUG(kim):</strong> — paket darajasidagi izoh; go doc uni oxirida “BUG:” bo'limida ko'rsatadi. Bu real
            xato: <code>-1.50</code> → <code>som=-1, tiyin=50</code> → <code>-100+50 = -50</code>.
          </li>
        </ul>

        <Callout type="info" title="Keyingi darsda chuqurroq">
          <p>
            Bu yerda doc comment'larning asosi. To'liq sintaksis (havola ta'riflari, raqamli ro'yxatlar, maydon va metod
            hujjatlari), <code>Example</code> funksiyalari, <code>doc.go</code> va pkg.go.dev —{" "}
            <Link href="/learn/1-15">1.15 Doc comments</Link> darsida.
          </p>
        </Callout>

        <h3>Interaktiv: izohlar xaritasi</h3>
        <p>
          Quyidagi faylda har bir izohni bosing — uni kim o'qishi va qanday qoidalar borligini ko'rasiz. Ikkinchi tabda{" "}
          <code>gofmt</code> doc comment'ni qanday “tuzatishi” (Go 1.26 da aynan shu natija):
        </p>
        <CommentReaders />
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Direktivalar va maxsus izohlar">
        <h3>1. Direktiva: //go: — bo'sh joysiz</h3>
        <CodeBlock
          title="main.go"
          highlight={[3, 4, 8]}
          code={`
            package main

            //go:generate echo "go:generate ishladi"
            // go:generate echo "bo'sh joy bilan — ishlamaydi"

            import "fmt"

            //go:noinline
            func add(a, b int) int { return a + b }

            func sub(a, b int) int { return a - b }

            func main() { fmt.Println(add(1, 2), sub(3, 1)) }
          `}
          output={`$ go generate .
go:generate ishladi                 # ikkinchi qator jim e'tiborsiz

$ go build -gcflags=-m . 2>&1 | grep -E 'add|sub'
./main.go:11:6: can inline sub
./main.go:13:41: inlining call to sub
./main.go:13:30: add(1, 2) escapes to heap   # add inline qilinmadi`}
        />
        <p>
          Direktiva — <code>{"//"}</code> dan keyin bo'sh joysiz <code>so'z:</code> bilan boshlanadigan izoh. Go buyrug'i va
          kompilyator faqat <code>{"//go:"}</code> prefiksli direktivalarni o'qiydi. Boshqa vositalarning o'z
          direktivalari bor (<code>{"//nolint:"}</code>, <code>{"//lint:ignore"}</code>), lekin Go ular haqida hech narsa
          bilmaydi.
        </p>
        <Compare
          head={["Direktiva", "Kim o'qiydi", "Vazifasi", "Batafsil"]}
          rows={[
            [<code key="a">{"//go:build"}</code>, "go buyrug'i", "Faylni build'ga qo'shish sharti", "1.2, 6-qism"],
            [<code key="b">{"//go:generate"}</code>, "go generate", "Kod generatsiya buyrug'i", "1.8, 6-qism"],
            [<code key="c">{"//go:embed"}</code>, "go buyrug'i + kompilyator", "Fayllarni binary'ga joylash", "5-qism"],
            [<code key="d">{"//go:debug"}</code>, "go buyrug'i", "GODEBUG standart qiymati", "1.2"],
            [<code key="e">{"//go:noinline, //go:nosplit"}</code>, "kompilyator", "Optimallashtirishni boshqarish", "4-qism"],
            [<code key="f">{"//go:linkname"}</code>, "kompilyator", "Boshqa paketning yopiq nomiga bog'lanish (xavfli)", "1.8, 4-qism"],
            [<code key="g">{"//line fayl:qator"}</code>, "kompilyator", "Xato pozitsiyasini o'zgartirish (generatorlar uchun)", "quyida"],
          ]}
        />

        <h3>2. Direktiva joyi muhim</h3>
        <Terminal
          title="//go:build package'dan keyin"
          lines={[
            { cmd: "cat late.go", out: "package main\n\n//go:build ignore\n\nfunc lateFn() {}" },
            { cmd: "go vet .", out: "late.go:3:1: misplaced //go:build comment" },
            { cmd: "go run .", out: "./late.go:3:3: misplaced compiler directive" },
          ]}
        />
        <p>
          <code>{"//go:build"}</code> faqat <code>package</code> qatoridan oldin (faqat bo'sh qatorlar va boshqa izohlardan
          keyin) ishlaydi. <code>{"//go:noinline"}</code> kabi kompilyator direktivalari esa aynan tegishli e'londan oldingi
          qatorda bo'lishi kerak.
        </p>

        <h3>3. Generatsiya qilingan kod belgisi</h3>
        <CodeBlock
          title="isgen/main.go"
          code={`
            package main

            import (
                "fmt"
                "go/ast"
                "go/parser"
                "go/token"
            )

            func main() {
                srcs := map[string]string{
                    "a.go": "// Code generated by stringer; DO NOT EDIT.\\n\\npackage p\\n",
                    "b.go": "// Code generated by hand. DO NOT EDIT\\n\\npackage p\\n",
                    "c.go": "package p\\n\\n// Code generated by mockgen. DO NOT EDIT.\\nvar x int\\n",
                    "d.go": "// code generated by tool. DO NOT EDIT.\\npackage p\\n",
                }
                for _, name := range []string{"a.go", "b.go", "c.go", "d.go"} {
                    f, err := parser.ParseFile(token.NewFileSet(), name, srcs[name], parser.ParseComments)
                    if err != nil {
                        panic(err)
                    }
                    fmt.Println(name, ast.IsGenerated(f))
                }
            }
          `}
          output={`a.go true
b.go false     # oxirida nuqta yo'q
c.go false     # package'dan keyin
d.go false     # kichik harf`}
        />
        <p>
          Format qat'iy: <code>{"^// Code generated .* DO NOT EDIT\\.$"}</code>, birinchi kod qatoridan oldin. stringer, mockgen,
          protoc-gen-go shu qatorni yozadi; gopls va linter'lar unga qarab ish qiladi (masalan, faylni tekshiruvdan chiqaradi yoki tahrirlashda ogohlantiradi). O'z
          generatoringizni yozsangiz — aynan shu formatni ishlating.
        </p>

        <h3>4. //line: xato boshqa faylni ko'rsatadi</h3>
        <CodeBlock
          code={`
            package main

            func main() {
            //line generated.y:42
                var unused int
            }
          `}
          output={`generated.y:42: declared and not used: unused`}
        />
        <p>
          goyacc, templ kabi generatorlar Go kodiga <code>{"//line"}</code> qo'yadi — kompilyator xatosi generatsiya qilingan{" "}
          <code>.go</code> faylni emas, siz yozgan asl faylni ko'rsatadi. Qo'lda yozilgan kodda ishlatmang.
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="Izohlar toolchain'da qanday yuradi">
          <p>
            <strong>Skaner (lexer).</strong> Izoh token emas — u bo'sh joy kabi tashlanadi. Faqat bitta istisno: qator
            o'tkazuvchi izoh yangi qator sifatida hisoblanadi va avtomatik nuqta-vergul qoidasiga ta'sir qiladi (yuqoridagi{" "}
            <code>{"z := 10 /* … */ + 5"}</code>).
          </p>
          <p>
            <strong>Kompilyator direktivalari.</strong> <code>cmd/compile</code> ning sintaksis parseri <code>{"//go:"}</code>{" "}
            va <code>{"//line"}</code> bilan boshlanadigan izohlarni alohida ushlaydi (pragma) va keyingi e'longa bog'laydi.
            Noto'g'ri joydagi pragma — <code>misplaced compiler directive</code>.
          </p>
          <p>
            <strong>go/ast.</strong> <code>parser.ParseComments</code> rejimida har bir izoh guruhi (<code>*ast.CommentGroup</code>
            ) saqlanadi; e'longa yopishgani <code>Doc</code> maydoniga tushadi (<code>FuncDecl.Doc</code>,{" "}
            <code>File.Doc</code>). <code>CommentGroup.Text()</code> direktiva qatorlarini olib tashlaydi — shuning uchun{" "}
            <code>{"//go:generate"}</code> hujjatda ko'rinmaydi.
          </p>
          <p>
            <strong>go/doc/comment</strong> (Go 1.19). Doc matnini paragraf, sarlavha, ro'yxat, kod bloki va havolalarga
            ajratadi, va qayta chiqaradi: matn (<code>go doc</code>), HTML (pkg.go.dev), Markdown. <code>gofmt</code> doc
            comment'larni shu paket orqali “kanonik” shaklga keltiradi: kod bloki — bitta tab, ro'yxat — <code>{"//   - "}</code>,
            direktivalar — bo'sh izoh qatori bilan ajratilgan.
          </p>
          <p>
            <strong>Build ID.</strong> go build har bir paket uchun “action ID” ni manba fayllar xeshidan hisoblaydi — izoh
            ham fayl mazmuni. Shuning uchun izoh o'zgarishi paketni qayta kompilyatsiya qildiradi va build ID'ni o'zgartiradi,
            lekin chiqadigan mashina kodi va “content ID” bir xil qoladi (<code>go tool buildid</code> chiqishidagi oxirgi
            ikki qism).
          </p>
        </Callout>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "📚", title: "Kutubxona hujjati", body: "pkg.go.dev to'liq doc comment'lardan quriladi — paket izohi, misollar, havolalar. Alohida sayt shart emas." },
            { icon: "🧭", title: "API evolyutsiyasi", body: "Deprecated: — eski funksiyani o'chirmasdan, foydalanuvchilarni yangisiga yo'naltirish (Go 1 moslik va'dasi, 1.2 dars)." },
            { icon: "⚙️", title: "Build boshqaruvi", body: "//go:build linux, //go:build integration — platformaga xos va integratsion test fayllari." },
            { icon: "🏭", title: "Kod generatsiyasi", body: "//go:generate stringer -type=Status + “Code generated … DO NOT EDIT.” sarlavhasi." },
            { icon: "🧹", title: "Linter istisnolari", body: "//nolint:errcheck // sabab — tekshiruvni aniq joyda, izoh bilan o'chirish." },
            { icon: "🧠", title: "“Nima uchun” izohlari", body: "Murakkab algoritm, kutilmagan workaround, issue havolasi — kod o'zi aytolmaydigan narsa." },
          ]}
        />
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>“Nima” emas, “nima uchun”</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                // i ni 1 ga oshiramiz
                i++

                // 30 soniya kutamiz
                time.Sleep(30 * time.Second)
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                // Provayder API'si rate limit'dan keyin kamida 30 soniya
                // bloklaydi (hujjatda yozilmagan, 2026-03 da sinab ko'rilgan).
                time.Sleep(30 * time.Second)
              `}
            />
          }
        />

        <h3>Kodni izoh ichida qoldirmang</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                func Save(u User) error {
                    // if u.Email == "" {
                    //     return ErrNoEmail
                    // }
                    return db.Insert(u)
                }
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                func Save(u User) error {
                    return db.Insert(u)
                }
                // Eski tekshiruv git tarixida: git log -S "ErrNoEmail"
              `}
            />
          }
        />

        <h3>Hujjat — shartnoma: xatolar, nol qiymat, concurrency</h3>
        <DoDont
          bad={<CodeBlock code={`// Get qiymatni oladi.\nfunc (c *Cache) Get(key string) (V, bool)`} />}
          good={
            <CodeBlock
              code={`
                // Get key bo'yicha qiymatni va u mavjudligini qaytaradi.
                // Muddati o'tgan yozuvlar mavjud emas deb hisoblanadi.
                // Get bir nechta goroutine'dan bir vaqtda chaqirilishi mumkin.
                func (c *Cache) Get(key string) (V, bool)
              `}
            />
          }
        />

        <h3>TODO'ga egasi va kontekst</h3>
        <DoDont
          bad={<CodeBlock code={`// TODO: tuzatish kerak`} />}
          good={<CodeBlock code={`// TODO(ali): retry'ni exponential backoff'ga o'tkazish (#412).`} />}
        />
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. Bo'sh joyli direktiva">
          <p>
            <code>{"// go:generate"}</code>, <code>{"// go:build"}</code>, <code>{"// go:embed"}</code> — oddiy izoh. Hech qanday
            xato yo'q, shunchaki ishlamaydi. Ayniqsa xavfli: <code>{"// go:build ignore"}</code> bilan “o'chirilgan” skript
            build'ga kirib, <code>main redeclared</code> beradi (<Link href="/learn/1-8">1.8</Link> dars).
          </p>
        </Callout>
        <Callout type="warning" title="2. Doc comment va e'lon orasida bo'sh qator">
          <p>Izoh “uzilib” qoladi — go doc uni ko'rmaydi, IDE hover bo'sh. Izoh e'londan darhol oldin bo'lishi shart.</p>
        </Callout>
        <Callout type="warning" title="3. Ro'yxat surilmagan">
          <p>
            <code>{"// * element"}</code> — oddiy matn, go doc uni bitta paragrafga qo'shib yuboradi. Ro'yxat uchun surish kerak:{" "}
            <code>{"//   - element"}</code> (gofmt <code>*</code> ni <code>-</code> ga o'zgartiradi).
          </p>
        </Callout>
        <Callout type="warning" title="4. Ichma-ich /* */">
          <p>
            Ichida <code>{"/* */"}</code> bo'lgan kodni blok izoh bilan o'chirish sintaksis xatosiga olib keladi. <code>{"//"}</code>{" "}
            ishlating.
          </p>
        </Callout>
        <Callout type="warning" title="5. Eskirgan izoh">
          <p>
            Kod o'zgardi, izoh qoldi: <code>{"// Timeout 5 soniya"}</code> ustida <code>10 * time.Second</code>. Noto'g'ri izoh
            izohsizlikdan yomonroq. Izohni kod bilan bir commit'da yangilang; raqamlarni izohda takrorlamang.
          </p>
        </Callout>
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <Compare
          head={["", "Go", "Java", "Python", "Rust"]}
          rows={[
            ["Hujjat izohi", "Oddiy // e'lon oldidan", "/** Javadoc */", "\"\"\"docstring\"\"\" ichida", "/// (Markdown)"],
            ["Teglar", "Yo'q (oddiy gaplar)", "@param, @return, @throws", "Erkin / Google / NumPy uslubi", "# Examples, # Panics"],
            ["Havola", "[Nom], [pkg.Nom]", "{@link Nom}", "Sphinx :func:", "[`Nom`]"],
            ["Eskirgan", "Deprecated: paragrafi", "@Deprecated annotatsiya", "warnings.warn", "#[deprecated] atribut"],
            ["Vosita", "go doc, pkg.go.dev", "javadoc", "pydoc, Sphinx", "rustdoc, docs.rs"],
            ["Build direktivalari", "//go:build (izoh)", "Yo'q", "Yo'q", "#[cfg(...)] atribut"],
          ]}
        />
        <p>
          Go'ning yondashuvi ataylab minimal: teglar yo'q, parametrlar oddiy gap ichida tushuntiriladi. Natija — terminalda
          ham, HTML'da ham bir xil o'qiladigan hujjat.
        </p>
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "Go'da doc comment nima va uni qanday yozish kerak?",
              a: (
                <p>
                  E'lon (paket, tur, funksiya, o'zgaruvchi) oldidan bo'sh qatorsiz turgan oddiy <code>{"//"}</code> izoh. An'ana
                  bo'yicha nom bilan boshlanadigan to'liq gap (<code>{"// Parse ..."}</code>, paket uchun{" "}
                  <code>{"// Package x ..."}</code>). go doc, pkg.go.dev va IDE uni ko'rsatadi. Go 1.19 dan sarlavha, ro'yxat,
                  kod bloki va <code>[Nom]</code> havolalari qo'llab-quvvatlanadi; gofmt ularni formatlaydi.
                </p>
              ),
            },
            {
              q: "Funksiyani qanday qilib “deprecated” deb belgilaysiz?",
              a: (
                <p>
                  Doc comment'ga <code>Deprecated: </code> bilan boshlanadigan alohida paragraf qo'shiladi va o'rniga nima
                  ishlatish yoziladi. Kompilyator e'tibor bermaydi (Go 1 moslik va'dasi — kod ishlashda davom etadi), lekin
                  gopls, staticcheck va pkg.go.dev foydalanuvchini ogohlantiradi.
                </p>
              ),
            },
            {
              q: "Direktiva va oddiy izoh farqi nima? // go:generate nega ishlamaydi?",
              a: (
                <p>
                  Direktiva — <code>{"//"}</code> dan keyin bo'sh joysiz <code>so'z:</code> (masalan <code>{"//go:generate"}</code>
                  ). Bo'sh joy qo'yilsa, u oddiy izoh bo'lib qoladi va go generate uni ko'rmaydi — xato ham bermaydi. Ba'zi
                  direktivalar joyga ham bog'liq: <code>{"//go:build"}</code> faqat package'dan oldin.
                </p>
              ),
            },
            {
              q: "Faylni generatsiya qilingan deb qanday belgilaysiz va bu nimaga kerak?",
              a: (
                <p>
                  Birinchi kod qatoridan oldin <code>{"// Code generated <vosita>; DO NOT EDIT."}</code> qatori (regex:{" "}
                  <code>{"^// Code generated .* DO NOT EDIT\\.$"}</code>). <code>go/ast.IsGenerated</code>, gopls, linter'lar va
                  code review vositalari faylni qo'lda tahrirlanmaydigan deb biladi: ogohlantirish, tekshiruvdan chiqarish,
                  diff'ni yig'ish.
                </p>
              ),
            },
            {
              q: "Izohlar binary hajmi yoki tezligiga ta'sir qiladimi?",
              a: (
                <p>
                  Yo'q — kompilyator ularni tashlaydi. Faqat build ID o'zgaradi (manba xeshi), mashina kodi bir xil. Izoh qator
                  qo'shsa, keyingi qatorlar raqami siljiydi va qator jadvali (stack trace uchun) farq qiladi. Istisno —
                  direktivalar: ular build'ni o'zgartiradi.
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
              q: "fmt.Println(1/**/+/**/2) nima chiqaradi?",
              options: ["Sintaksis xatosi", "3", "12", "1"],
              answer: 1,
              explain: "Bir qatorli blok izoh bo'sh joy kabi: 1 + 2.",
            },
            {
              q: "z := 10 /* (yangi qator) */ + 5 — natija?",
              options: ["z = 15", "z = 10", "Kompilyatsiya xatosi: +5 is not used", "z = 5"],
              answer: 2,
              explain: "Qator o'tkazuvchi izoh yangi qator kabi; 10 dan keyin nuqta-vergul qo'yiladi va + 5 alohida ishlatilmagan ifoda.",
            },
            {
              q: "Qaysi biri go generate tomonidan bajariladi?",
              options: ["// go:generate echo a", "//go:generate echo a", "/* go:generate echo a */", "//  go:generate echo a"],
              answer: 1,
              explain: "Direktiva // dan keyin bo'sh joysiz yoziladi.",
            },
            {
              q: "Qaysi qator ast.IsGenerated bo'yicha generatsiya qilingan deb taniladi?",
              options: [
                "// Code generated by tool. DO NOT EDIT",
                "// code generated by tool. DO NOT EDIT.",
                "// Code generated by tool. DO NOT EDIT.",
                "/* Code generated by tool. DO NOT EDIT. */",
              ],
              answer: 2,
              explain: "Format qat'iy: katta harf, // qator izohi, oxirida nuqta.",
            },
            {
              q: "Doc comment va func orasida bo'sh qator qoldirildi. go doc nima ko'rsatadi?",
              options: ["Izohni ko'rsatadi", "Hech qanday hujjat ko'rsatmaydi", "Xato beradi", "Ogohlantirish beradi"],
              answer: 1,
              explain: "Izoh e'longa yopishmagan — u oddiy izoh, Doc maydoni bo'sh.",
            },
            {
              q: "Deprecated: deb belgilangan funksiya chaqirilsa?",
              options: ["Kompilyatsiya xatosi", "go vet xatosi", "Kod ishlaydi; gopls/staticcheck ogohlantiradi", "Runtime panic"],
              answer: 2,
              explain: "Deprecated faqat hujjat konvensiyasi — vositalar ogohlantiradi, kompilyator emas.",
            },
          ]}
        />
      </Section>

      {/* 13 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="Paketni hujjatlash" level="boshlang'ich">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              Darsdagi <code>money</code> paketini izohsiz ko'chiring, keyin o'zingiz doc comment'larni yozing: paket izohi
              (sarlavha, kod bloki, ro'yxat bilan), har bir eksport qilingan nom uchun bitta-ikki gap.
            </li>
            <li>
              <code>go doc ./money</code>, <code>go doc -all ./money</code> va <code>go doc ./money Amount.Add</code> bilan
              tekshiring.
            </li>
            <li>
              Ataylab <code>{"// * element"}</code> (surilmagan) ro'yxat va bo'sh joysiz <code>{"//Izoh"}</code> yozing, keyin{" "}
              <code>gofmt -d .</code> — nima o'zgardi?
            </li>
            <li>
              <code>FromFloat</code> ni Deprecated qiling va <code>BUG(ism)</code> qo'shing. go doc chiqishida qayerda
              ko'rinadi?
            </li>
            <li>
              Qo'shimcha: <code>Parse</code> dagi manfiy son xatosini tuzating va BUG izohini olib tashlang.
            </li>
          </ol>
        </Exercise>

        <Exercise
          title="doccheck: hujjatsiz API'ni topish"
          level="o'rta"
          solution={
            <div className="space-y-2 text-sm">
              <CodeBlock
                title="doccheck/main.go"
                code={`
                  // Command doccheck doc comment'i yo'q eksport qilingan identifikatorlarni topadi.
                  //
                  // Foydalanish:
                  //
                  //	doccheck ./money
                  package main

                  import (
                      "fmt"
                      "go/ast"
                      "go/parser"
                      "go/token"
                      "os"
                      "path/filepath"
                      "strings"
                  )

                  func main() {
                      if len(os.Args) != 2 {
                          fmt.Fprintln(os.Stderr, "foydalanish: doccheck <papka>")
                          os.Exit(2)
                      }
                      n, err := check(os.Args[1])
                      if err != nil {
                          fmt.Fprintln(os.Stderr, "doccheck:", err)
                          os.Exit(2)
                      }
                      if n > 0 {
                          os.Exit(1)
                      }
                  }

                  func check(dir string) (int, error) {
                      fset := token.NewFileSet()
                      files, err := filepath.Glob(filepath.Join(dir, "*.go"))
                      if err != nil {
                          return 0, err
                      }
                      problems := 0
                      report := func(pos token.Pos, what, name string) {
                          fmt.Printf("%s: %s %s — doc comment yo'q\\n", fset.Position(pos), what, name)
                          problems++
                      }
                      pkgDoc := false
                      for _, path := range files {
                          if strings.HasSuffix(path, "_test.go") {
                              continue
                          }
                          f, err := parser.ParseFile(fset, path, nil, parser.ParseComments)
                          if err != nil {
                              return 0, err
                          }
                          if ast.IsGenerated(f) {
                              continue // generatsiya qilingan kod tekshirilmaydi
                          }
                          if f.Doc != nil {
                              pkgDoc = true
                          }
                          for _, decl := range f.Decls {
                              switch d := decl.(type) {
                              case *ast.FuncDecl:
                                  if d.Name.IsExported() && d.Doc == nil {
                                      report(d.Pos(), "func", d.Name.Name)
                                  }
                              case *ast.GenDecl:
                                  for _, spec := range d.Specs {
                                      switch s := spec.(type) {
                                      case *ast.TypeSpec:
                                          if s.Name.IsExported() && s.Doc == nil && d.Doc == nil {
                                              report(s.Pos(), "type", s.Name.Name)
                                          }
                                      case *ast.ValueSpec:
                                          for _, name := range s.Names {
                                              if name.IsExported() && s.Doc == nil && d.Doc == nil {
                                                  report(name.Pos(), "var/const", name.Name)
                                              }
                                          }
                                      }
                                  }
                              }
                          }
                      }
                      if !pkgDoc && len(files) > 0 {
                          fmt.Printf("%s: paket doc comment'i yo'q\\n", dir)
                          problems++
                      }
                      return problems, nil
                  }
                `}
                output={`$ go run . ./t
t/t.go:6:1: func Missing — doc comment yo'q
t/t.go:10:6: type User — doc comment yo'q
t/t.go:18:5: var/const Global — doc comment yo'q
./t: paket doc comment'i yo'q
exit status 1

$ go run . ./money        # darsdagi to'liq hujjatlangan paket
$ echo $?
0`}
              />
              <p>
                <code>t/</code> papkasida: hujjatli <code>Documented</code>, hujjatsiz <code>Missing</code>, yopiq{" "}
                <code>hidden</code> (tekshirilmaydi), <code>User</code>, guruh izohi bor <code>const (MaxA, MaxB)</code>{" "}
                (o'tadi), <code>Global</code> va <code>Code generated</code> sarlavhali <code>gen.go</code> (o'tkaziladi).
                Exit kod 1 — CI'da ishlatish uchun.
              </p>
            </div>
          }
        >
          <p>
            <code>go/parser</code> va <code>go/ast</code> yordamida papkadagi eksport qilingan funksiya, tur, o'zgaruvchi va
            konstantalardan doc comment'i yo'qlarini topadigan <code>doccheck</code> yozing. <code>_test.go</code> va
            generatsiya qilingan fayllarni o'tkazib yuboring, guruh izohini (<code>const ( … )</code> bloki ustidagi izoh) hisobga
            oling, paket izohini tekshiring va muammo bo'lsa exit 1 qaytaring.
          </p>
        </Exercise>
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "Go'da ikki xil izoh: // (asosiy) va /* */ (kodni vaqtincha o'chirish, cgo). Blok izohlar ichma-ich bo'lmaydi; satr ichida izoh yo'q.",
            "Qator o'tkazuvchi /* */ yangi qator kabi — avtomatik nuqta-vergulga ta'sir qiladi. Izohlar binary'ga kirmaydi (faqat build ID o'zgaradi).",
            "Doc comment — e'lon oldidan bo'sh qatorsiz turgan izoh; nom bilan boshlanadigan to'liq gap. Paket uchun “Package nom …”.",
            "Go 1.19+ doc sintaksisi: # sarlavha, surilgan ro'yxat, tab bilan kod bloki, [Nom] havola. gofmt uni kanonik shaklga keltiradi.",
            "Deprecated: paragrafi — vositalar ogohlantiradi, kod ishlashda davom etadi. BUG(kim): — go doc'da alohida bo'lim.",
            "Direktiva — // dan keyin bo'sh joysiz so'z: (//go:build, //go:generate, //go:noinline, //line). Bo'sh joy qo'yilsa — jim ishlamaydi; joyi ham muhim.",
            "Generatsiya qilingan fayl: “// Code generated … DO NOT EDIT.” — aniq format, birinchi kod qatoridan oldin.",
            "Yaxshi izoh “nima uchun”ni tushuntiradi; hujjat — shartnoma (xatolar, nol qiymat, concurrency). O'chirilgan kod izohda emas, git'da yashaydi.",
          ]}
        />
      </Section>
    </>
  );
}
