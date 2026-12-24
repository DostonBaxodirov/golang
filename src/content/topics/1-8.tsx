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
import { PackageChecker } from "@/components/viz/1-8-package-checker";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.8",
  summary:
    "package main — Go'da dastur (executable) yasaladigan yagona paket: package qatori qoidalari, kutubxona va dastur farqi, “bitta papka — bitta paket”, binary nomi, main paketni import qilib bo'lmasligi, cmd/ tuzilishi, yupqa main va run() patterni, //go:build ignore skriptlar.",
  level: "boshlang'ich",
  minutes: 30,
  prerequisites: ["1-6"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>Har bir Go dasturi shu qator bilan boshlanadi:</p>
        <CodeBlock code={`package main`} />
        <p>
          Ko'pchilik uni “shunday yozilar ekan” deb ko'chiradi va o'tib ketadi. Lekin aynan shu qator Go'ga eng muhim
          narsani aytadi: bu kod <strong>ishga tushiriladigan dastur</strong>mi yoki boshqalar ishlatadigan{" "}
          <strong>kutubxona</strong>mi. Uni tushunmagan dasturchi birinchi haftadayoq quyidagi xatolarga duch keladi:
        </p>
        <CodeBlock
          lang="text"
          code={`package example.com/hello is not a main package
runtime.main_main·f: function main is undeclared in the main package
found packages main (main.go) and util (util.go) in /home/user/hello
import "example.com/app/cmd/tool" is a program, not an importable package
./main.go:5:27: undefined: greeting`}
        />
        <p>
          Bu darsdan keyin har birining sababini bir qarashda ko'rasiz. Bundan ham muhimi: real loyihada{" "}
          <code>package main</code> ni qanday tashkil qilishni (<code>cmd/</code> papkasi, yupqa <code>main</code>,
          test qilinadigan <code>run()</code>) bilib olasiz. Bu Go jamoalarida kod review'da eng ko'p e'tibor
          beriladigan joylardan biri.
        </p>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <code>package</code> qatori qoidalarini va paket nomi, papka nomi, import yo'li farqini bilasiz;
            </li>
            <li>
              <code>package main</code> ni boshqa paketlardan nima ajratishini tushuntira olasiz;
            </li>
            <li>yuqoridagi beshta xatoni darhol tuzatasiz;</li>
            <li>
              bir nechta dasturli loyihani <code>cmd/</code> bilan tuzasiz va <code>main</code> ni test qilinadigan
              qilib yozasiz.
            </li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Bino va uning kirish eshigi">
          <p>
            Go loyihasini ko'p xonali bino deb tasavvur qiling. Har bir <strong>paket</strong> — bir xona: buxgalteriya,
            omborxona, oshxona. Xonalar bir-biri bilan ichki eshiklar orqali bog'langan (<code>import</code>), lekin
            ularning <strong>ko'chaga chiqadigan eshigi yo'q</strong>. Bu kutubxona paketlari.
          </p>
          <p>
            <code>package main</code> — binoning <strong>qabulxonasi</strong>: ko'chadan (operatsion tizimdan) kirish
            faqat shu yerdan. Qabulxonada bitta <strong>asosiy eshik</strong> bor — <code>func main()</code>. Mehmon
            (foydalanuvchi) shu eshikdan kiradi, qabulxona uni kerakli xonalarga yo'naltiradi.
          </p>
          <p>
            Ikkita muhim qoida shundan kelib chiqadi. Qabulxonani boshqa xonaning ichiga ko'chirib bo'lmaydi (main paketni
            import qilib bo'lmaydi). Yaxshi qabulxona esa kichik: u ish qilmaydi, faqat yo'naltiradi (yupqa{" "}
            <code>main</code>). Haqiqiy ish xonalarda bajariladi.
          </p>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="nazariya" title="package qatori">
        <p>
          Har bir <code>.go</code> fayl <strong>package qatori</strong> (package clause) bilan boshlanadi. Undan oldin
          faqat izohlar va <code>{"//go:build"}</code> kabi direktivalar bo'lishi mumkin:
        </p>
        <CodeBlock
          title="greet.go"
          code={`
            // Package greet — salomlashish matnlari.
            package greet

            func Hello(name string) string { return "Salom, " + name + "!" }
          `}
        />
        <p>
          Paket — Go'da kodni tashkil qilishning asosiy birligi: bir papkadagi, bir xil package nomiga ega fayllar to'plami.
          Bir paket ichidagi fayllar bir-birining funksiya va o'zgaruvchilarini <code>import</code> siz ko'radi, go'yo
          ular bitta katta fayl bo'lgandek.
        </p>

        <h3>Uch xil “nom”: chalkashtirmang</h3>
        <Compare
          head={["Tushuncha", "Misol", "Qayerdan keladi", "Nima uchun kerak"]}
          rows={[
            ["Import yo'li", <code key="a">example.com/greeter/internal/greeting</code>, "go.mod dagi modul yo'li + papka yo'li", "import qatorida paketni topish"],
            ["Paket nomi", <code key="b">greeting</code>, "Fayldagi package qatori", "Kodda murojaat: greeting.For(...)"],
            ["Papka nomi", <code key="c">greeting/</code>, "Fayl tizimi", "Odatda paket nomi bilan bir xil"],
          ]}
        />
        <p>
          Konvensiya: paket nomi = papka nomi, kichik harflar, bitta so'z, <code>_</code> va <code>camelCase</code> siz (
          <code>strconv</code>, <code>httputil</code>). Go buni majburlamaydi, lekin farq qilsa, kod o'quvchisi{" "}
          <code>import ".../greetings"</code> dan keyin <code>greet.Hello</code> ni ko'rib chalkashadi.{" "}
          <strong>Yagona qonuniy istisno — <code>main</code></strong>: u har doim <code>cmd/api/</code> kabi boshqa
          nomli papkada turadi.
        </p>

        <h3>Ikki turdagi paket</h3>
        <Compare
          head={["", "Kutubxona paketi", "package main"]}
          rows={[
            ["Package qatori", "package greet, package http, …", "package main (aynan shu, kichik harf)"],
            ["Nima yasaydi", "Hech narsa — boshqa paketlar import qiladi", "Bajariladigan dastur (binary)"],
            ["func main()", "Bo'lishi shart emas (bo'lsa — oddiy funksiya)", "Shart — dastur shu yerdan boshlanadi"],
            ["Import qilish mumkinmi", "Ha", "Yo'q: “is a program, not an importable package”"],
            ["go build .", "Kompilyatsiya qilib tekshiradi, fayl yozmaydi", "Binary yozadi (nomi — papka nomi)"],
            ["go run . / go install", "Xato / jim (1.6 dars)", "Ishga tushiradi / GOBIN ga o'rnatadi"],
          ]}
        />
        <p>
          <code>main</code> — kalit so'z emas, oddiy identifikator. Uni maxsus qiladigan narsa kompilyator emas,{" "}
          <strong>linker</strong>: dastur yasashda u aynan <code>main</code> nomli paketdagi <code>main</code>{" "}
          funksiyasini qidiradi. Shuning uchun <code>package Main</code> yoki <code>package mainpkg</code> — oddiy
          kutubxona. <code>func main()</code> ning o'zi keyingi darsda (<Link href="/learn/1-9">1.9</Link>) batafsil.
        </p>

        <h3>Bitta papka — bitta paket</h3>
        <p>
          Papkadagi barcha <code>.go</code> fayllar (test fayllaridan tashqari) bitta package nomiga ega bo'lishi shart.
          Yagona istisno — <code>_test.go</code> fayllarida <code>package greet_test</code> (tashqi test paketi, testlar
          bo'limida). Fayllarni o'zgartirib, Go nima deyishini ko'ring:
        </p>
        <PackageChecker />
        <p>
          Simulyatordagi barcha natijalar Go 1.26 da shu fayllar bilan tekshirilgan. Xato matnidagi fayl tartibiga e'tibor
          bering: Go fayllarni nom bo'yicha tartiblab o'qiydi va birinchi nomuvofiqlikni ko'rsatadi.
        </p>

        <h3>Binary nomi qayerdan keladi</h3>
        <Terminal
          title="nom = papka (yoki modul yo'lining oxirgi qismi)"
          lines={[
            { cmd: "cat go.mod | head -1 && ls", out: "module example.com/myapp\ngo.mod  main.go" },
            { cmd: "go build . && ls", out: "go.mod  main.go  myapp" },
            { cmd: "go build ./cmd/api && ls", out: "api  cmd  go.mod  internal" },
            { cmd: "go build -o bin/ ./cmd/... && ls bin", out: "api  worker" },
          ]}
        />
        <p>
          Paket nomi har doim <code>main</code>, shuning uchun binary nomi undan olinmaydi: import yo'lining oxirgi
          elementi ishlatiladi (<code>/v2</code> kabi qo'shimchalar tashlanadi, 1.6 dars). <code>-o</code> bilan nomni
          o'zingiz berasiz.
        </p>
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="hayot" title="package main'dan jarayongacha">
        <p>
          <code>go build</code> dan keyin <code>./hello</code> deb yozganingizda nima bo'ladi? <code>package main</code>{" "}
          bu zanjirning qayerida turishini ko'ring:
        </p>
        <StepPlayer
          title="./hello — ichkarida"
          interval={5000}
          steps={[
            {
              title: "1. Kompilyatsiya: har bir paket alohida",
              body: (
                <p>
                  Kompilyator har bir paketni (<code>fmt</code>, <code>os</code>, <code>runtime</code>, sizning{" "}
                  <code>main</code>) alohida obyekt faylga aylantiradi va build keshiga qo'yadi. Bu bosqichda{" "}
                  <code>main</code> paketi boshqalardan farq qilmaydi: <code>func main</code> yo'q bo'lsa ham kompilyator
                  xato bermaydi.
                </p>
              ),
            },
            {
              title: "2. Linker: main.main ni qidirish",
              body: (
                <>
                  <p>
                    Linker barcha paketlarni bitta binary'ga yig'adi. <code>runtime</code> paketida maxsus e'lon bor:
                  </p>
                  <CodeBlock code={`//go:linkname main_main main.main\nfunc main_main()`} />
                  <p>
                    Linker <code>main.main</code> belgisini topolmasa — mashhur xato:{" "}
                    <code>function main is undeclared in the main package</code>. Shuning uchun u kompilyator emas, linker
                    xatosi va <code>go vet</code> uni ushlamaydi.
                  </p>
                </>
              ),
            },
            {
              title: "3. OS dasturni yuklaydi",
              body: (
                <p>
                  Operatsion tizim binary'ni xotiraga yuklaydi va uning kirish nuqtasiga o'tadi. Bu sizning{" "}
                  <code>main</code> ingiz emas: <code>_rt0_amd64_linux</code> kabi assembly kod. U stack va argumentlarni
                  tayyorlab, <code>runtime</code> ni ishga tushiradi.
                </p>
              ),
            },
            {
              title: "4. Runtime tayyorgarligi",
              body: (
                <p>
                  Runtime xotira ajratuvchi, garbage collector va scheduler'ni sozlaydi, keyin birinchi goroutine'da{" "}
                  <code>runtime.main</code> ni boshlaydi. Bularning hammasi sizning kodingizdan oldin, har bir Go dasturida
                  (4-qism, runtime).
                </p>
              ),
            },
            {
              title: "5. Paketlarni init qilish",
              body: (
                <p>
                  Barcha import qilingan paketlar bog'liqlik tartibida ishga tushiriladi (paket darajasidagi o'zgaruvchilar,{" "}
                  <code>init()</code> funksiyalar), eng oxirida <code>main</code> paketining o'zi. Har bir paket faqat{" "}
                  <strong>bir marta</strong> init bo'ladi.
                </p>
              ),
            },
            {
              title: "6. main.main() va chiqish",
              body: (
                <p>
                  <code>runtime.main</code> <code>main_main()</code> ni chaqiradi, ya'ni sizning <code>func main()</code>{" "}
                  ingizni. U qaytganda runtime dasturni <code>exit(0)</code> bilan tugatadi, boshqa goroutine'lar ish
                  tugatgan-tugatmaganidan qat'i nazar. Bu haqida keyingi darsda.
                </p>
              ),
            },
          ]}
        />
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Kod misollari">
        <h3>1. Eng kichik dastur</h3>
        <CodeBlock
          title="hello/main.go"
          highlight={[1]}
          code={`
            package main

            import "fmt"

            func main() {
                fmt.Println("Salom!")
            }
          `}
          output={`$ go mod init example.com/hello && go build . && ./hello
Salom!

$ go tool nm hello | grep " T main\\."
  49df40 T main.main`}
        />
        <p>
          <code>go tool nm</code> binary ichidagi belgilarni ko'rsatadi. Import yo'li <code>example.com/hello</code>{" "}
          bo'lsa ham, belgi nomi <code>main.main</code>: main paket binary ichida doim <code>main</code> deb ataladi. Panic
          stack trace'larida ham <code>main.main()</code> ko'rinishining sababi shu.
        </p>

        <h3>2. Bir nechta fayldan iborat main paket</h3>
        <CodeBlock
          title="main.go"
          code={`
            package main

            import "fmt"

            func main() { fmt.Println(greeting()) }
          `}
        />
        <CodeBlock
          title="greet.go"
          code={`
            package main

            func greeting() string { return "Salom" }
          `}
          output={`$ go run main.go
# command-line-arguments
./main.go:5:27: undefined: greeting

$ go run .
Salom

$ go run main.go greet.go
Salom`}
        />
        <p>
          <code>go run main.go</code> fayl nomini olganda <strong>faqat shu faylni</strong> kompilyatsiya qiladi va uni{" "}
          <code>command-line-arguments</code> degan soxta paket deb hisoblaydi. <code>greet.go</code> unga kirmaydi. To'g'ri
          usul — paketni papka bilan berish: <code>go run .</code>. Bu boshlovchilarning eng ko'p uchraydigan xatosi.
        </p>

        <h3>3. Real loyiha: cmd/ tuzilishi, yupqa main va run()</h3>
        <CodeBlock
          lang="text"
          code={`
            greeter/
            ├── go.mod                     module example.com/greeter
            ├── cmd/
            │   └── greet/
            │       ├── main.go            package main — faqat "qabulxona"
            │       └── main_test.go       package main — run() ni test qiladi
            └── internal/
                └── greeting/
                    └── greeting.go        package greeting — haqiqiy mantiq
          `}
        />
        <CodeBlock
          title="internal/greeting/greeting.go"
          code={`
            // Package greeting — salomlashish mantiqi. Uni istalgan dastur import qila oladi.
            package greeting

            import (
                "errors"
                "fmt"
                "strings"
            )

            // For — ism va til bo'yicha salomlashish matnini qaytaradi.
            func For(name, lang string) (string, error) {
                name = strings.TrimSpace(name)
                if name == "" {
                    return "", errors.New("ism bo'sh bo'lmasligi kerak")
                }
                switch lang {
                case "uz":
                    return "Salom, " + name + "!", nil
                case "en":
                    return "Hello, " + name + "!", nil
                default:
                    return "", fmt.Errorf("noma'lum til: %q", lang)
                }
            }
          `}
        />
        <CodeBlock
          title="cmd/greet/main.go"
          highlight={[18, 19, 20, 21, 22, 23, 27]}
          code={`
            // Command greet ismingiz bo'yicha salomlashadi.
            //
            // Foydalanish:
            //
            //	greet [-lang uz|en] ISM
            package main

            import (
                "errors"
                "flag"
                "fmt"
                "io"
                "os"

                "example.com/greeter/internal/greeting"
            )

            func main() {
                if err := run(os.Args[1:], os.Stdout); err != nil {
                    fmt.Fprintln(os.Stderr, "greet:", err)
                    os.Exit(1)
                }
            }

            // run — dasturning haqiqiy ishi. main'dan ajratilgani uchun uni test qilish oson:
            // argumentlar va chiqish oqimi parametr sifatida beriladi.
            func run(args []string, out io.Writer) error {
                fs := flag.NewFlagSet("greet", flag.ContinueOnError)
                lang := fs.String("lang", "uz", "til: uz yoki en")
                if err := fs.Parse(args); err != nil {
                    if errors.Is(err, flag.ErrHelp) {
                        return nil // -h: yordam allaqachon chiqarildi, bu xato emas
                    }
                    return err
                }
                if fs.NArg() != 1 {
                    return fmt.Errorf("bitta ism kerak, %d ta berildi", fs.NArg())
                }
                msg, err := greeting.For(fs.Arg(0), *lang)
                if err != nil {
                    return err
                }
                _, err = fmt.Fprintln(out, msg)
                return err
            }
          `}
          output={`$ go build -o greet ./cmd/greet
$ ./greet Doston
Salom, Doston!
$ ./greet -lang en Doston
Hello, Doston!
$ ./greet; echo "exit=$?"
greet: bitta ism kerak, 0 ta berildi
exit=1
$ ./greet -lang ru Ali; echo "exit=$?"
greet: noma'lum til: "ru"
exit=1`}
        />
        <CodeBlock
          title="cmd/greet/main_test.go"
          code={`
            package main

            import (
                "strings"
                "testing"
            )

            func TestRun(t *testing.T) {
                tests := []struct {
                    args    []string
                    want    string
                    wantErr bool
                }{
                    {args: []string{"Ali"}, want: "Salom, Ali!\\n"},
                    {args: []string{"-lang", "en", "Ali"}, want: "Hello, Ali!\\n"},
                    {args: []string{}, wantErr: true},
                    {args: []string{"-lang", "ru", "Ali"}, wantErr: true},
                }
                for _, tt := range tests {
                    var out strings.Builder
                    err := run(tt.args, &out)
                    if (err != nil) != tt.wantErr {
                        t.Fatalf("run(%q) xato = %v, kutilgan xato: %v", tt.args, err, tt.wantErr)
                    }
                    if out.String() != tt.want {
                        t.Errorf("run(%q) = %q, kutilgan %q", tt.args, out.String(), tt.want)
                    }
                }
            }
          `}
          output={`$ go test ./...
ok  	example.com/greeter/cmd/greet	0.001s
?   	example.com/greeter/internal/greeting	[no test files]

$ go doc ./cmd/greet
Command greet ismingiz bo'yicha salomlashadi.

Foydalanish:

    greet [-lang uz|en] ISM`}
        />
        <p>Bu tuzilishda uchta professional odat bor:</p>
        <ul>
          <li>
            <strong>Yupqa main.</strong> <code>main()</code> faqat “simlarni ulaydi”: <code>os.Args</code>,{" "}
            <code>os.Stdout</code> ni <code>run</code> ga beradi va xatoni chiqish kodiga aylantiradi.{" "}
            <code>os.Exit</code> faqat shu yerda.
          </li>
          <li>
            <strong>Test qilinadigan run().</strong> <code>main()</code> ni testdan chaqirib bo'lmaydi (u{" "}
            <code>os.Exit</code> qiladi va global holatdan o'qiydi). <code>run</code> esa oddiy funksiya: argumentlar va{" "}
            <code>io.Writer</code> parametr, natija <code>error</code>. Test fayli ham <code>package main</code>, shuning
            uchun kichik harfli <code>run</code> ni ko'radi.
          </li>
          <li>
            <strong>Mantiq kutubxonada.</strong> <code>greeting</code> paketini boshqa dastur (masalan, HTTP server) ham
            import qila oladi. Main paketdagi kodni esa hech kim qayta ishlata olmaydi.
          </li>
        </ul>
        <p>
          Faylning boshidagi <code>Command greet ...</code> izohi — main paketlar uchun hujjat konvensiyasi:{" "}
          <code>go doc</code> va pkg.go.dev uni dastur tavsifi sifatida ko'rsatadi. <code>flag</code>, <code>error</code>{" "}
          va testlar keyingi bo'limlarda o'rganiladi.
        </p>

        <h3>4. Kutubxona ichidagi yordamchi skript: //go:build ignore</h3>
        <p>
          Ba'zan kutubxona papkasida bir martalik dastur kerak bo'ladi, masalan kod generatori. “Bitta papka — bitta paket”
          qoidasi buni taqiqlaydi... agar faylni build'dan chiqarib qo'ymasangiz:
        </p>
        <CodeBlock
          title="colors/gen.go"
          highlight={[1]}
          code={`
            //go:build ignore

            package main

            import "fmt"

            func main() { fmt.Println("generatsiya...") }
          `}
        />
        <CodeBlock
          title="colors/colors.go"
          code={`
            package colors

            //go:generate go run gen.go
          `}
          output={`$ go build . && echo ok        # gen.go hisobga olinmaydi
ok
$ go generate                   # go run gen.go — fayl nomi bilan, shuning uchun ignore ishlamaydi
generatsiya...

# //go:build ignore olib tashlansa:
$ go build .
found packages colors (colors.go) and main (gen.go) in /home/user/colors`}
        />
        <p>
          <code>ignore</code> — maxsus kalit so'z emas, shunchaki hech qachon yoqilmaydigan build tegi. Fayl nomi bilan
          berilgan <code>go run gen.go</code> esa build teglarini tekshirmaydi. Standart kutubxonada ham shu usul keng
          ishlatiladi (masalan, <code>$GOROOT/src/syscall/mkpost.go</code>). Build teglari va <code>go generate</code>{" "}
          keyingi bo'limlarda.
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="Nega main paketni import qilib bo'lmaydi">
          <p>
            Texnik sabab: binary ichida har bir main paket <code>main</code> nomli belgilarga ega bo'ladi (
            <code>main.main</code>, <code>main.run</code>). Ikkita main paketni bitta dasturga qo'shish belgilar
            to'qnashuviga olib kelardi. Shuning uchun <code>go</code> buni import bosqichidayoq to'xtatadi:
          </p>
          <CodeBlock lang="text" code={`app/main.go:3:8: import "example.com/f/cmd/tool" is a program, not an importable package`} />
          <p>
            Dizayn sababi muhimroq: dastur — yakuniy mahsulot, kutubxona — qayta ishlatiladigan qism. Ikki dastur umumiy kodga
            muhtoj bo'lsa, u kod uchinchi, kutubxona paketiga chiqariladi. Shu bilan bog'liq: main paketdagi katta harfli
            (eksport qilingan) nomlar hech narsani anglatmaydi, chunki ularni import qiladigan hech kim yo'q. Ularni kichik
            harf bilan yozish kodning “faqat shu dastur uchun” ekanini aniq ko'rsatadi.
          </p>
          <p>
            <strong>go build va kutubxona.</strong> <code>go build .</code> kutubxona paketida hech qanday fayl yozmaydi,
            lekin <code>go build -o out .</code> yozadi: <code>out</code> — <code>!&lt;arch&gt;</code> sarlavhali ar arxivi,
            ya'ni kompilyatsiya qilingan paket. <code>go build ./...</code> esa bir nechta paket berilganda hech narsa
            yozmaydi (faqat tekshiradi), <code>-o katalog/</code> bilan esa barcha main paketlarni o'sha katalogga yozadi.
            Katalog bo'lmagan nom bilan: <code>go: cannot write multiple packages to non-directory x</code>.
          </p>
          <p>
            <strong>Testlar.</strong> <code>go test</code> main paketni test qilganda o'zining sintetik{" "}
            <code>main</code> funksiyasi bilan alohida test binary'si yasaydi. Sizning <code>main.main</code> ingiz test
            paytida chaqirilmaydi, shuning uchun mantiqni <code>run()</code> ga chiqarish kerak.
          </p>
        </Callout>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "🌐", title: "Backend servislar", body: "cmd/api/main.go — HTTP serverni sozlab ishga tushiradi. Handler'lar, servislar, repository'lar internal/ paketlarida." },
            { icon: "🧰", title: "CLI vositalar", body: "kubectl, gh, terraform, hugo — hammasi bitta yoki bir nechta package main. Ko'p dasturli loyihalarda cmd/<nom>/." },
            { icon: "⚙️", title: "Worker va cron'lar", body: "Bitta repoda bir nechta dastur: cmd/api, cmd/worker, cmd/migrate. Umumiy kod internal/ da, har biri alohida binary va Docker image." },
            { icon: "🏭", title: "Kod generatorlari", body: "//go:build ignore + package main skriptlar, yoki cmd/gen/ — go generate orqali ishga tushadi." },
            { icon: "🧪", title: "Misollar va namunalar", body: "Kutubxonalarda examples/<nom>/main.go — kutubxonani qanday ishlatishni ko'rsatuvchi kichik dasturlar." },
            { icon: "📦", title: "Tarqatish", body: "go install example.com/tool/cmd/tool@latest — foydalanuvchi aynan main paketning import yo'lini o'rnatadi (1.6 dars)." },
          ]}
        />
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>Yupqa main, test qilinadigan run</h3>
        <DoDont
          bad={
            <CodeBlock
              code={`
                func main() {
                    name := os.Args[1]          // argument yo'q bo'lsa — panic
                    db, err := sql.Open(...)
                    if err != nil { log.Fatal(err) }
                    // ... 300 qator biznes mantiq ...
                    os.Exit(0)
                }
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                func main() {
                    if err := run(os.Args[1:], os.Stdout); err != nil {
                        fmt.Fprintln(os.Stderr, "app:", err)
                        os.Exit(1)
                    }
                }

                func run(args []string, out io.Writer) error { /* ... */ }
              `}
            />
          }
        />

        <h3>Bir nechta dastur — cmd/ ostida</h3>
        <DoDont
          bad={<CodeBlock lang="text" code={`app/\n├── main.go          // api\n├── worker_main.go   // ikkinchi main?! — "main redeclared"\n└── handlers.go`} />}
          good={<CodeBlock lang="text" code={`app/\n├── cmd/api/main.go\n├── cmd/worker/main.go\n└── internal/handler/handler.go`} />}
        />
        <p>
          Faqat bitta dasturli kichik loyihada <code>main.go</code> ni modul ildizida qoldirish ham normal. <code>cmd/</code>{" "}
          ikkinchi dastur paydo bo'lganda kerak bo'ladi: majburiy qoida emas, keng tarqalgan konvensiya.
        </p>

        <h3>Paketni papka bilan ishga tushiring</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`go run main.go\ngo build main.go     # binary nomi "main" bo'ladi`} />}
          good={<CodeBlock lang="bash" code={`go run .\ngo run ./cmd/api\ngo build -o bin/api ./cmd/api`} />}
        />

        <h3>Paket nomi = papka nomi (main'dan tashqari)</h3>
        <DoDont
          bad={<CodeBlock code={`// papka: internal/user_service/\npackage userService`} />}
          good={<CodeBlock code={`// papka: internal/user/\npackage user          // chaqiruv: user.Service, user.New(...)`} />}
        />
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. function main is undeclared in the main package">
          <p>
            <code>package main</code> yozilgan, lekin hech bir faylda <code>func main()</code> yo'q (yoki <code>Main</code>{" "}
            deb katta harf bilan yozilgan, yoki boshqa faylda <code>{"//go:build"}</code> tegi bilan chiqarib tashlangan). Bu
            linker xatosi, kompilyator va <code>go vet</code> jim turadi.
          </p>
        </Callout>
        <Callout type="danger" title="2. found packages main (main.go) and util (util.go)">
          <p>
            Bitta papkada ikki xil package nomi. Yechim: <code>util.go</code> ni o'z papkasiga (<code>internal/util/</code>)
            ko'chirish va import qilish, yoki uni ham <code>package main</code> qilish. Bir martalik skript bo'lsa —{" "}
            <code>{"//go:build ignore"}</code>.
          </p>
        </Callout>
        <Callout type="warning" title="3. is not a main package">
          <CodeBlock lang="text" code={`package example.com/hello is not a main package`} />
          <p>
            <code>go run</code> kutubxona paketiga ishlatilgan yoki package nomida xato bor (<code>package Main</code>,{" "}
            <code>package hello</code>). Package qatorini tekshiring.
          </p>
        </Callout>
        <Callout type="warning" title="4. undefined: ... (go run main.go)">
          <p>
            Funksiya boshqa faylda, lekin <code>go run main.go</code> faqat bitta faylni oldi. <code>go run .</code>{" "}
            ishlating. IDE'dagi “Run file” tugmasi ham ko'pincha aynan shu xatoni qiladi.
          </p>
        </Callout>
        <Callout type="warning" title="5. is a program, not an importable package">
          <p>
            Bir dastur boshqa dasturning kodini import qilmoqchi. Umumiy kodni kutubxona paketiga (masalan{" "}
            <code>internal/version</code>) chiqaring va ikkala main paketdan import qiling.
          </p>
        </Callout>
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <Compare
          head={["", "Go", "C", "Java", "Python", "Rust"]}
          rows={[
            ["Kirish nuqtasi", "package main + func main()", "int main()", "public static void main(String[])", "if __name__ == \"__main__\":", "fn main() (main.rs)"],
            ["Dastur/kutubxona belgisi", "Package nomi (main)", "Link paytida", "Har qanday class'da main bo'lishi mumkin", "Yo'q — har bir fayl ikkalasi", "Crate turi: bin / lib"],
            ["Bitta loyihada bir nechta dastur", "cmd/<nom>/ papkalari", "Makefile", "Bir nechta Main-Class", "Bir nechta skript", "src/bin/<nom>.rs"],
            ["Dasturni import qilish", "Mumkin emas", "—", "Mumkin", "Mumkin", "Mumkin emas (bin crate)"],
          ]}
        />
        <p>
          Go yondashuvi eng qat'iylaridan: dastur yoki kutubxona ekanligi fayl boshida aniq yozilgan va aralash holatga
          (Python'dagi <code>__main__</code> trick'i kabi) o'rin yo'q. Bu katta kod bazalarida tuzilishni oldindan
          aytib bo'ladigan qiladi.
        </p>
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "package main ni boshqa paketlardan nima ajratadi?",
              a: (
                <p>
                  Faqat <code>main</code> nomli paketdan bajariladigan dastur yasaladi va unda <code>func main()</code> bo'lishi
                  shart. Linker runtime'dagi <code>main_main</code> ni <code>main.main</code> ga bog'laydi. Main paketni import
                  qilib bo'lmaydi. Boshqa barcha paketlar kutubxona: ular import qilinadi, <code>go build</code> ulardan fayl
                  yasamaydi, <code>go run</code> esa “is not a main package” deydi.
                </p>
              ),
            },
            {
              q: "Paket nomi, papka nomi va import yo'li qanday bog'liq?",
              a: (
                <p>
                  Import yo'li = modul yo'li (go.mod) + papka yo'li; u paketni topish uchun. Paket nomi — fayldagi{" "}
                  <code>package</code> qatori; kodda murojaat shu nom bilan. Konvensiya: paket nomi = papkaning oxirgi
                  elementi. Asosiy istisno — <code>main</code>: u <code>cmd/api</code> kabi papkada turadi va binary nomi
                  papkadan olinadi.
                </p>
              ),
            },
            {
              q: "main() ni qanday test qilasiz?",
              a: (
                <p>
                  To'g'ridan-to'g'ri emas: <code>main</code> parametr olmaydi, global holatdan (<code>os.Args</code>,{" "}
                  <code>os.Stdout</code>) o'qiydi va <code>os.Exit</code> qiladi. Mantiqni{" "}
                  <code>run(args []string, out io.Writer) error</code> ga chiqaraman, <code>main</code> faqat uni chaqirib
                  xatoni exit kodiga aylantiradi. <code>package main</code> dagi test fayli <code>run</code> ni bufer bilan
                  chaqiradi. Biznes mantiq esa umuman main'da emas, kutubxona paketlarida.
                </p>
              ),
            },
            {
              q: "Bir repoda API server, worker va migratsiya vositasi bor. Qanday tuzasiz?",
              a: (
                <p>
                  Har biri o'z main paketi: <code>cmd/api</code>, <code>cmd/worker</code>, <code>cmd/migrate</code>. Umumiy kod
                  (konfiguratsiya, DB, domen) <code>internal/</code> ostidagi kutubxona paketlarida, shunda tashqi modullar uni
                  import qila olmaydi. Build: <code>go build -o bin/ ./cmd/...</code>, har biri alohida binary va image. Main
                  paketlar yupqa bo'ladi.
                </p>
              ),
            },
            {
              q: "Bitta papkada package main va package util fayllari bo'lishi mumkinmi?",
              a: (
                <p>
                  Yo'q, test bo'lmagan fayllar uchun “bitta papka — bitta paket”:{" "}
                  <code>found packages main (main.go) and util (util.go)</code>. Istisnolar: <code>_test.go</code> fayllarida{" "}
                  <code>package X_test</code>, va <code>{"//go:build ignore"}</code> bilan build'dan chiqarilgan fayllar
                  (masalan, <code>go run gen.go</code> bilan ishlaydigan generator).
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
              q: "Faylda 'package Main' va 'func main() {}' bor. go run . nima deydi?",
              options: ["Dastur ishlaydi", "package example.com/hello is not a main package", "function main is undeclared", "syntax error"],
              answer: 1,
              explain: "Go katta-kichik harfni farqlaydi. Faqat aynan 'main' nomli paket dastur bo'ladi, 'Main' — oddiy kutubxona.",
            },
            {
              q: "main.go va greet.go ikkalasi package main, greeting() greet.go da. 'go run main.go' natijasi?",
              options: ["Ishlaydi", "undefined: greeting", "found packages", "main redeclared"],
              answer: 1,
              explain: "Fayl nomi berilsa, faqat shu fayl kompilyatsiya qilinadi. go run . butun paketni oladi.",
            },
            {
              q: "Modul example.com/shop, dastur cmd/api/main.go da. go build ./cmd/api qanday nomli binary yaratadi?",
              options: ["main", "shop", "api", "cmd"],
              answer: 2,
              explain: "Paket nomi doim main, shuning uchun binary nomi import yo'lining oxirgi elementidan olinadi: api.",
            },
            {
              q: "'function main is undeclared in the main package' xatosini kim chiqaradi?",
              options: ["Kompilyator", "go vet", "Linker", "Runtime, dastur ishga tushganda"],
              answer: 2,
              explain: "Kompilyator paketni muammosiz kompilyatsiya qiladi. Linker runtime uchun main.main belgisini topolmaydi.",
            },
            {
              q: "cmd/tool paketidagi Version() funksiyasini cmd/app dan qanday ishlatish kerak?",
              options: [
                "import \"example.com/x/cmd/tool\"",
                "Version() ni internal/version kabi kutubxona paketiga chiqarish",
                "Ikkala main'ni bitta papkaga qo'yish",
                "//go:linkname bilan",
              ],
              answer: 1,
              explain: "Main paketni import qilib bo'lmaydi ('is a program, not an importable package'). Umumiy kod kutubxonaga chiqariladi.",
            },
            {
              q: "Kutubxona papkasida 'package main' generator gen.go ni qanday saqlash mumkin?",
              options: [
                "Bunga yo'l yo'q",
                "Fayl boshiga //go:build ignore qo'yib, go run gen.go bilan ishlatish",
                "gen.go ni gen_test.go deb nomlash",
                "package main_gen deb yozish",
              ],
              answer: 1,
              explain: "ignore tegi faylni oddiy build'dan chiqaradi. Fayl nomi bilan berilgan go run teglarni tekshirmaydi.",
            },
          ]}
        />
      </Section>

      {/* 13 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="Xatolar kolleksiyasi" level="boshlang'ich">
          <p>Yangi modulda quyidagi beshta xatoni ataylab hosil qiling va har birini tuzating:</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <code>function main is undeclared in the main package</code>
            </li>
            <li>
              <code>found packages main (...) and ... (...)</code>
            </li>
            <li>
              <code>is not a main package</code> — ikki xil usulda (<code>go run</code> kutubxonaga va{" "}
              <code>package Main</code>)
            </li>
            <li>
              <code>undefined: ...</code> — <code>go run main.go</code> bilan
            </li>
            <li>
              <code>is a program, not an importable package</code>
            </li>
          </ol>
          <p>
            Har biri uchun: xatoni qaysi vosita chiqardi (kompilyator, linker, go buyrug'i)? Maslahat: xato oldidagi{" "}
            <code># paket</code> qatori va fayl:qator ko'rsatkichiga qarang.
          </p>
        </Exercise>

        <Exercise
          title="Ikki dasturli loyiha"
          level="o'rta"
          solution={
            <div className="space-y-2 text-sm">
              <CodeBlock
                lang="text"
                code={`
                  tasks/
                  ├── go.mod                         module example.com/tasks
                  ├── cmd/
                  │   ├── tasks/main.go              add/list buyruqlari, run(args, out)
                  │   └── tasks-stats/main.go        statistikani chiqaradi
                  └── internal/
                      └── version/version.go         package version; const Version = "0.1.0"
                `}
              />
              <CodeBlock
                code={`
                  // internal/version/version.go
                  package version

                  // Version — ikkala dastur ham shu qiymatni ko'rsatadi.
                  const Version = "0.1.0"
                `}
              />
              <CodeBlock
                code={`
                  // cmd/tasks/main.go (parcha)
                  func run(args []string, out io.Writer) error {
                      if len(args) > 0 && args[0] == "-version" {
                          _, err := fmt.Fprintln(out, "tasks", version.Version)
                          return err
                      }
                      // ...
                  }
                `}
              />
              <p>
                Tekshirish: <code>go build -o bin/ ./cmd/...</code> → <code>bin/tasks</code>, <code>bin/tasks-stats</code>;{" "}
                <code>go test ./...</code> — <code>run</code> testlari o'tadi.
              </p>
            </div>
          }
        >
          <p>
            <code>example.com/tasks</code> modulida ikkita dastur yarating: <code>tasks</code> va <code>tasks-stats</code>.
            Ikkalasi <code>-version</code> bayrog'iga bir xil versiya satrini chiqarsin. Versiya bitta joyda saqlansin
            (maslahat: main paketni import qilib bo'lmaydi). <code>tasks</code> uchun <code>run(args, out)</code> va unga
            kamida ikki holatli test yozing.
          </p>
        </Exercise>
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "Har bir .go fayl package qatori bilan boshlanadi. Bitta papkadagi barcha (test bo'lmagan) fayllar bitta paket — nomi bir xil bo'lishi shart.",
            "package main — dastur yasaladigan yagona paket (aynan kichik harf bilan). Unda func main() bo'lishi shart. Qolgan hamma paketlar kutubxona.",
            "Import yo'li (modul + papka), paket nomi (package qatori) va papka nomi — uch xil narsa. Konvensiya: paket nomi = papka nomi; main bundan istisno.",
            "Binary nomi papka (import yo'lining oxirgi elementi) nomidan olinadi. Binary ichida esa main paket belgilari doim main.* bo'ladi.",
            "Main paketni import qilib bo'lmaydi. Ikki dasturga umumiy kod kutubxona paketiga (ko'pincha internal/) chiqariladi.",
            "go run main.go faqat bitta faylni oladi — doim go run . yoki go run ./cmd/nom ishlating.",
            "Real loyihada: cmd/<nom>/main.go, yupqa main(), test qilinadigan run(args, out) error, mantiq internal/ da.",
            "“function main is undeclared” — linker xatosi; bir martalik package main skriptlari uchun //go:build ignore.",
          ]}
        />
      </Section>
    </>
  );
}
