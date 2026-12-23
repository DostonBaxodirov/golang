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
import { GorootExplorer } from "@/components/viz/1-4-goroot-explorer";
import { GorootResolver } from "@/components/viz/1-4-goroot-resolver";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.4",
  summary:
    "GOROOT — Go o'rnatilgan papka: unda nima bor, go buyrug'i uni qanday o'zi topadi, nega uni qo'lda sozlamaslik kerak, runtime.GOROOT() nega eskirgan va GOROOT production'dagi binary'ga (stack trace, vaqt zonalari) qanday ta'sir qiladi.",
  level: "boshlang'ich",
  minutes: 30,
  prerequisites: ["1-3"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          Internetdagi eski Go qo'llanmalarining deyarli hammasi shunday boshlanadi:
        </p>
        <CodeBlock lang="bash" code={`export GOROOT=/usr/local/go\nexport PATH=$PATH:$GOROOT/bin`} />
        <p>
          Bugun bu qatorning birinchisi <strong>keraksiz</strong>, ba'zan esa <strong>zararli</strong>. Bir yil o'tib Go'ni
          Homebrew orqali yangilaysiz, <code>GOROOT</code> esa eski papkani ko'rsatib qoladi va ishlab turgan loyiha mana
          bunday xato bera boshlaydi:
        </p>
        <CodeBlock lang="text" code={`compile: version "go1.25.5" does not match go tool version "go1.26.0"`} />
        <p>GOROOT bilan bog'liq yana ikki real holat:</p>
        <ul>
          <li>
            Servis laptopda vaqt zonalarini to'g'ri ko'rsatadi, Docker'da esa{" "}
            <code>unknown time zone Asia/Tashkent</code> deydi. Sabab: laptopda GOROOT bor, konteynerda yo'q.
          </li>
          <li>
            Production'dagi panic stack trace'ida <code>/home/ci-runner/...</code> va <code>/usr/local/go/src/...</code>{" "}
            yo'llari ko'rinadi, ya'ni build serveringizning ichki tuzilishi oshkor bo'ladi.
          </li>
        </ul>
        <p>
          GOROOT'ni tushunish — Go'ning “qayerda yashashi”ni va binary'ingiz qaysi narsalarni o'zi bilan olib
          ketishini tushunish demak.
        </p>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>GOROOT nima ekanini va uning ichida nima borligini bilasiz;</li>
            <li>
              <code>go</code> GOROOT'ni qanday o'zi topishini va nega <code>export GOROOT</code> kerak emasligini
              tushuntira olasiz;
            </li>
            <li>
              <code>runtime.GOROOT()</code> o'rniga nima ishlatish kerakligini bilasiz;
            </li>
            <li>
              GOROOT production binary'ga qanday ta'sir qilishini (<code>-trimpath</code>, <code>time/tzdata</code>)
              bilasiz;
            </li>
            <li>standart kutubxona manbasini o'qish uchun GOROOT'dan foydalanasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Telefonning tizim xotirasi">
          <p>
            Smartfonda ikki xil xotira bor. Biri <strong>tizim bo'limi</strong>: operatsion tizim, o'rnatilgan ilovalar,
            shriftlar. Siz unga tegmaysiz, u yangilanish bilan butunlay almashadi. Ikkinchisi <strong>sizning
            fayllaringiz</strong>: rasmlar, yuklab olingan ilovalar.
          </p>
          <p>
            <strong>GOROOT — Go'ning tizim bo'limi.</strong> Unda kompilyator, standart kutubxona va vositalar bor. U
            faqat o'qish uchun: Go yangilanganda u to'liq almashtiriladi. Sizning kodingiz, yuklangan modullar va
            o'rnatgan vositalaringiz boshqa joyda yashaydi (<Link href="/learn/1-5">GOPATH</Link>, keyingi dars).
          </p>
          <p>
            Telefon o'zining tizim bo'limi qayerdaligini o'zi biladi. Sozlamalarda “tizim qayerda?” degan maydon yo'q.
            Go ham xuddi shunday: <code>go</code> buyrug'i GOROOT'ni o'zi topadi. Siz uni “to'g'rilab” qo'ymoqchi
            bo'lsangiz, faqat chalkashtirasiz.
          </p>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="nazariya" title="GOROOT nima?">
        <p>
          <strong>GOROOT</strong> — Go toolchain'i o'rnatilgan papkaning ildizi. <Link href="/learn/1-3">1.3</Link>{" "}
          darsda arxivni <code>/usr/local/go</code> ga ochgan edik, o'sha papka GOROOT bo'ladi. Uni ko'rish:
        </p>
        <Terminal
          title="GOROOT"
          lines={[
            { cmd: "go env GOROOT", out: "/usr/local/go" },
            { cmd: "go env GOTOOLDIR", out: "/usr/local/go/pkg/tool/linux_amd64" },
            { cmd: "go list -f '{{.Dir}} {{.Standard}}' fmt net/http", out: "/usr/local/go/src/fmt true\n/usr/local/go/src/net/http true" },
          ]}
        />
        <p>
          Oxirgi buyruq muhim narsani ko'rsatadi: <code>import "fmt"</code> deb yozganingizda kompilyator aynan{" "}
          <code>$GOROOT/src/fmt</code> papkasidagi manba kodni oladi. Standart kutubxona — GOROOT ichidagi oddiy Go
          paketlari, ularda hech qanday sehr yo'q.
        </p>

        <h3>GOROOT va unga o'xshash o'zgaruvchilar</h3>
        <p>Boshlovchilar ko'pincha bularni aralashtiradi. Har birining o'z vazifasi bor:</p>
        <Compare
          head={["O'zgaruvchi", "Nima saqlanadi", "Standart qiymat", "Kim yozadi"]}
          rows={[
            [<code key="a">GOROOT</code>, "Go toolchain: kompilyator, stdlib, vositalar", "go o'zi topadi", "Faqat Go installer"],
            [<code key="b">GOPATH</code>, "Sizning ish maydoningiz: keshlar, modullar, bin", "~/go", "go buyrug'i"],
            [<code key="c">GOMODCACHE</code>, "Yuklangan modullar (va toolchain'lar)", "$GOPATH/pkg/mod", "go buyrug'i"],
            [<code key="d">GOBIN</code>, "go install qilgan dasturlar", "$GOPATH/bin", "go install"],
            [<code key="e">GOTOOLDIR</code>, "Ichki vositalar (compile, link…)", "$GOROOT/pkg/tool/OS_ARCH", "Faqat o'qish uchun"],
          ]}
        />
        <p>
          Asosiy qoida: <strong>GOROOT — Go'niki, GOPATH — sizniki</strong>. GOROOT ichiga hech narsa yozilmaydi va
          hech narsa o'rnatilmaydi. GOPATH, GOBIN va <code>go env</code> ni keyingi uch darsda o'rganamiz.
        </p>

        <h3>go GOROOT'ni qanday topadi?</h3>
        <p>
          Go 1.9 dan (2017) beri <code>go</code> buyrug'i GOROOT'ni o'zi turgan joydan aniqlaydi. Algoritm (
          <code>cmd/go/internal/cfg</code> paketidagi <code>findGOROOT</code> funksiyasi) quyidagicha:
        </p>
        <ol>
          <li>
            <code>GOROOT</code> muhit o'zgaruvchisi (yoki <code>go env -w</code> fayli) bo'lsa, u{" "}
            <strong>tekshirilmasdan</strong> olinadi.
          </li>
          <li>
            Aks holda <code>go</code> o'z executable faylini oladi: <code>/usr/local/go/bin/go</code>. Undan ikki daraja
            yuqoriga chiqadi (<code>/usr/local/go</code>) va ichida <code>pkg/tool</code> papkasi bor-yo'qligini
            tekshiradi.
          </li>
          <li>Topilmasa, symlink'larni yechib, haqiqiy fayl joyidan yana urinib ko'radi.</li>
          <li>
            Hech narsa chiqmasa, Go build qilingan paytdagi yo'l ishlatiladi (rasmiy relizlarda bu{" "}
            <code>/usr/local/go</code>, Windows'da <code>C:\Program Files\Go</code>).
          </li>
        </ol>
        <p>Har bir holatni bosib, qadamlarni kuzating:</p>
        <GorootResolver />
        <p>
          Bundan ikkita amaliy xulosa chiqadi. Birinchidan, Go distributivi <strong>relocatable</strong>: papkani{" "}
          <code>/opt/go</code> yoki <code>~/tools/go</code> ga ko'chirsangiz ham ishlaydi, faqat PATH ni yangilang.
          Ikkinchidan, <code>GOROOT</code> muhit o'zgaruvchisi <strong>avtomatik aniqlashni o'chirib qo'yadi</strong>.
          To'g'ri yozilgan bo'lsa foydasi yo'q, noto'g'ri yozilgan bo'lsa hamma narsani buzadi.
        </p>

        <h3>GOROOT ichida nima bor?</h3>
        <p>
          <Link href="/learn/1-3">1.3</Link> darsda distributiv tuzilishini qisqacha ko'rgan edik. Endi har bir papkani
          bosib, batafsil o'rganing:
        </p>
        <GorootExplorer />

        <h3>Har bir toolchain'ning o'z GOROOT'i bor</h3>
        <p>
          1.3 darsdagi <code>GOTOOLCHAIN</code> yoki <code>golang.org/dl</code> bilan boshqa versiya ishga tushsa, GOROOT ham
          o'zgaradi:
        </p>
        <Terminal
          title="har bir versiya — alohida GOROOT"
          lines={[
            { cmd: "go env GOROOT", out: "/usr/local/go" },
            { cmd: "GOTOOLCHAIN=go1.27.4 go env GOROOT", out: "/home/user/go/pkg/mod/golang.org/toolchain@v0.0.1-go1.27.4.linux-amd64" },
            { cmd: "go1.25.5 env GOROOT", out: "/home/user/sdk/go1.25.5" },
          ]}
        />
        <p>
          Shuning uchun GOROOT'ni qattiq yozib qo'yish xavfli: versiya almashganda u <em>boshqa</em> toolchain'ga ishora
          qilib qoladi.
        </p>
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="binary" title="GOROOT va tayyor binary">
        <p>
          Kompilyatsiya qilingan Go dasturi GOROOT'siz ishlaydi, lekin GOROOT'dan ba'zi “izlar” binary ichida qoladi. Senior
          dasturchi ularni biladi.
        </p>

        <h3>1. runtime.GOROOT() — eskirgan (Go 1.24)</h3>
        <p>
          <code>runtime.GOROOT()</code> funksiyasi dastur ishga tushgan paytdagi <code>GOROOT</code> muhit o'zgaruvchisini,
          u bo'lmasa esa <strong>binary build qilingan mashinadagi</strong> yo'lni qaytaradi. Binary boshqa serverga
          ko'chirilganda bu yo'l hech narsani anglatmaydi, shuning uchun funksiya Go 1.24 da deprecated deb belgilandi.
          Hujjatdagi tavsiya: <code>go</code> ni PATH orqali toping va <code>go env GOROOT</code> ni so'rang.
        </p>

        <h3>2. Stack trace'dagi yo'llar va -trimpath</h3>
        <p>
          Go binary ichiga har bir funksiyaning manba fayli yo'lini yozadi (panic va profiling uchun). Standart kutubxona
          uchun bu <code>$GOROOT/src/...</code> yo'li. <code>-trimpath</code> bayrog'i bu yo'llarni qisqa, mashinaga
          bog'liq bo'lmagan ko'rinishga keltiradi (pastda real misol bor).
        </p>

        <h3>3. Vaqt zonalari bazasi</h3>
        <p>
          <code>time.LoadLocation</code> IANA zona bazasini quyidagi tartibda qidiradi: <code>ZONEINFO</code> muhit
          o'zgaruvchisi → tizimdagi baza (<code>/usr/share/zoneinfo</code>) → <code>$GOROOT/lib/time/zoneinfo.zip</code>{" "}
          → binary ichiga joylangan <code>time/tzdata</code>. Dasturchi mashinasida uchinchi variant doim “qutqaradi”.
          Minimal konteynerda esa na tizim bazasi, na GOROOT bor.
        </p>
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Kod misollari">
        <h3>1. runtime.GOROOT() nimani qaytaradi?</h3>
        <CodeBlock
          title="main.go"
          highlight={[10, 11]}
          code={`
            package main

            import (
                "fmt"
                "os"
                "runtime"
            )

            func main() {
                fmt.Printf("env GOROOT=%q runtime.GOROOT()=%q\\n",
                    os.Getenv("GOROOT"), runtime.GOROOT()) // deprecated: faqat namoyish uchun
            }
          `}
          output={`$ go build -o app . && ./app
env GOROOT="" runtime.GOROOT()="/usr/local/go"

$ /opt/go/bin/go build -o app . && ./app      # ko'chirilgan nusxa bilan build
env GOROOT="" runtime.GOROOT()="/opt/go"

$ go build -trimpath -o app . && ./app
env GOROOT="" runtime.GOROOT()=""`}
        />
        <p>
          Bitta kod, uch xil natija. Qiymat dastur <em>qayerda ishlayotganiga</em> emas, <em>qayerda va qanday build
          qilinganiga</em> bog'liq. <code>-trimpath</code> bilan esa umuman bo'sh. Bunday qiymatga tayanib bo'lmaydi.
        </p>

        <h3>2. Standart kutubxona manbasini o'qish (to'g'ri usul)</h3>
        <p>
          Linter, kod generatori yoki o'quv vositasi yozayotgan bo'lsangiz, GOROOT'ni <code>go env GOROOT</code> orqali
          oling. Bu dastur GOROOT'dan standart paketlar manbasini topib, hajmini hisoblaydi:
        </p>
        <CodeBlock
          title="stdsize/main.go"
          highlight={[14, 15, 31]}
          code={`
            // stdsize — standart kutubxona paketining manba kodini GOROOT'dan topib, hajmini hisoblaydi.
            package main

            import (
                "bufio"
                "fmt"
                "os"
                "os/exec"
                "path/filepath"
                "strings"
            )

            // goroot — to'g'ri usul: "go env GOROOT" (runtime.GOROOT() emas).
            func goroot() (string, error) {
                out, err := exec.Command("go", "env", "GOROOT").Output()
                if err != nil {
                    return "", err
                }
                return strings.TrimSpace(string(out)), nil
            }

            func main() {
                root, err := goroot()
                if err != nil {
                    fmt.Fprintln(os.Stderr, "go topilmadi:", err)
                    os.Exit(1)
                }
                fmt.Println("GOROOT:", root)

                for _, pkg := range []string{"errors", "strings", "net/http"} {
                    dir := filepath.Join(root, "src", filepath.FromSlash(pkg))
                    files, _ := filepath.Glob(filepath.Join(dir, "*.go"))
                    var nFiles, nLines int
                    for _, f := range files {
                        if strings.HasSuffix(f, "_test.go") {
                            continue // testlarni hisobga olmaymiz
                        }
                        nFiles++
                        nLines += countLines(f)
                    }
                    fmt.Printf("%-10s %3d fayl %6d qator\\n", pkg, nFiles, nLines)
                }
            }

            func countLines(path string) int {
                f, err := os.Open(path)
                if err != nil {
                    return 0
                }
                defer f.Close()
                n := 0
                sc := bufio.NewScanner(f)
                for sc.Scan() {
                    n++
                }
                return n
            }
          `}
          output={`GOROOT: /usr/local/go
errors       3 fayl    362 qator
strings      8 fayl   2435 qator
net/http    34 fayl  30115 qator`}
        />
        <p>
          <code>errors</code> paketi bor-yo'g'i 362 qator. Uni 10 daqiqada to'liq o'qib chiqish mumkin va bu Go'da
          xatolar qanday ishlashini tushunishning eng yaxshi yo'li. <code>GOTOOLCHAIN=go1.27.4 go run .</code> bilan
          ishga tushirsangiz, birinchi qatorda 1.27.4 toolchain'ining GOROOT'i chiqadi: <code>go run</code> bola
          jarayonga o'z GOROOT'ini PATH boshiga qo'shib beradi.
        </p>

        <h3>3. Production: vaqt zonalari GOROOT'siz</h3>
        <CodeBlock
          title="tz/main.go"
          highlight={[6]}
          code={`
            package main

            import (
                "fmt"
                "time"
                _ "time/tzdata" // vaqt zonalari bazasini binary ichiga joylaydi (~400 KB)
            )

            func main() {
                loc, err := time.LoadLocation("Asia/Tashkent")
                if err != nil {
                    fmt.Println("xato:", err)
                    return
                }
                t := time.Date(2026, 12, 23, 9, 0, 0, 0, time.UTC)
                fmt.Println("UTC:     ", t.Format(time.DateTime))
                fmt.Println("Toshkent:", t.In(loc).Format(time.DateTime+" MST"))
            }
          `}
          output={`UTC:      2026-12-23 09:00:00
Toshkent: 2026-12-23 14:00:00 +05`}
        />
        <p>
          Highlight qilingan qatorsiz binary'ni zona bazasi ham, GOROOT ham yo'q izolyatsiyalangan muhitda (
          <code>scratch</code> konteyner kabi) ishga tushirdik:
        </p>
        <Terminal
          title="izolyatsiyalangan muhit (bwrap — faqat binary)"
          lines={[
            { cmd: "./without-tzdata", out: "xato: unknown time zone Asia/Tashkent" },
            { cmd: "./with-tzdata", out: "UTC:      2026-12-23 09:00:00\nToshkent: 2026-12-23 14:00:00 +05" },
            { cmd: "ls -l with-tzdata without-tzdata | awk '{print $5, $9}'", out: "2902361 with-tzdata\n2496337 without-tzdata" },
          ]}
        />
        <p>
          Narxi: binary ~400 KB kattalashadi. Muqobil yo'l: Docker image'ga <code>tzdata</code> paketini qo'shish yoki
          distroless image'dan foydalanish (unda zona bazasi bor). Muhimi, “laptopda ishladi” degani “konteynerda
          ishlaydi” degani emas.
        </p>

        <h3>4. Stack trace: -trimpath bilan va usiz</h3>
        <CodeBlock
          title="main.go"
          code={`
            package main

            import "strings"

            func main() {
                // manfiy son — strings.Repeat ichida panic bo'ladi
                _ = strings.Repeat("go", -1)
            }
          `}
          output={`$ go build -o app . && ./app
panic: strings: negative Repeat count

goroutine 1 [running]:
strings.Repeat({0x491ca2?, 0x521528?}, 0x11f0be5fc1e0?)
	/usr/local/go/src/strings/strings.go:628 +0x56f
main.main()
	/home/ci-runner/work/pn/main.go:7 +0x26

$ go build -trimpath -o app . && ./app
panic: strings: negative Repeat count

goroutine 1 [running]:
strings.Repeat({0x491ca2?, 0x520508?}, 0x159a7c6141e0?)
	strings/strings.go:628 +0x56f
main.main()
	example.com/pn/main.go:7 +0x26`}
        />
        <p>
          <code>-trimpath</code> siz binary'da <code>/usr/local/go/src</code> satri 243 marta uchradi (
          <code>strings app | grep -c /usr/local/go/src</code>), bilan esa 0 marta. Bundan tashqari{" "}
          <code>-trimpath</code> <strong>takrorlanadigan build</strong> uchun shart: ikki xil mashinada (GOROOT va loyiha
          yo'li farqli) build qilingan binary'lar bayt-bayt bir xil chiqadi.
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="findGOROOT va go.env">
          <p>
            <code>go</code> buyrug'i GOROOT'ni “haqiqiy GOROOT” deb tan olish uchun bitta oddiy tekshiruv qiladi: ichida{" "}
            <code>pkg/tool</code> papkasi bo'lishi kerak. Shu sababli bu papka yo'qolsa yoki buzilsa, <code>go</code>{" "}
            build vaqtidagi yo'lga qaytadi va g'alati xatolar beradi.
          </p>
          <CodeBlock
            title="src/cmd/go/internal/cfg/cfg.go (qisqartirilgan)"
            code={`
              func findGOROOT(env string) string {
                  if env != "" {
                      return filepath.Clean(env) // GOROOT berilgan — tekshiruvsiz
                  }
                  exe, _ := os.Executable()
                  if dir := filepath.Join(exe, "../.."); isGOROOT(dir) {
                      return dir
                  }
                  // ... symlink'larni yechib, qayta urinish ...
                  return runtime.GOROOT() // build vaqtidagi yo'l
              }

              func isGOROOT(path string) bool {
                  stat, err := os.Stat(filepath.Join(path, "pkg", "tool"))
                  return err == nil && stat.IsDir()
              }
            `}
          />
          <p>
            GOROOT topilgach, <code>go</code> <code>$GOROOT/go.env</code> faylidan standart sozlamalarni o'qiydi (
            <code>GOPROXY</code>, <code>GOSUMDB</code>, <code>GOTOOLCHAIN</code>). Ustuvorlik: muhit o'zgaruvchisi →
            foydalanuvchining <code>go env -w</code> fayli → <code>$GOROOT/go.env</code>. Mantiqiy cheklov: go.env
            GOROOT'ning o'zini belgilay olmaydi, chunki uni o'qish uchun GOROOT allaqachon ma'lum bo'lishi kerak.
          </p>
          <p>
            <strong>Stdlib ham keshlanadi.</strong> Go 1.20 dan beri distributivda oldindan kompilyatsiya qilingan stdlib
            yo'q. <code>fmt</code> birinchi marta ishlatilganda <code>$GOROOT/src/fmt</code> dan build keshiga (
            <code>go env GOCACHE</code>) kompilyatsiya qilinadi. Kesh kaliti manba fayllar mazmuniga bog'liq, shuning
            uchun bir mashinadagi bir nechta GOROOT bir-biriga xalaqit bermaydi.
          </p>
        </Callout>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "📖", title: "Stdlib manbasini o'qish", body: "Go'ni o'rganishning eng yaxshi usuli: $GOROOT/src/errors, sync, net/http. Idiomatik Go kodining namunasi." },
            { icon: "🧠", title: "IDE va gopls", body: "“Go to Definition” stdlib funksiyasida GOROOT/src ga olib boradi. gopls GOROOT'ni go env orqali aniqlaydi." },
            { icon: "🛠️", title: "Dasturchi vositalari", body: "Linter, kod generator, analyzer yozganda stdlib paketlarini topish (golang.org/x/tools/go/packages buni go list orqali qiladi)." },
            { icon: "🐳", title: "Docker build", body: "golang image'ida GOROOT=/usr/local/go. Yakuniy image'da GOROOT yo'q — tzdata va trimpath shu sababli kerak." },
            { icon: "🔍", title: "Debug va diagnostika", body: "“Qaysi Go ishlayapti?” savoliga javob: go env GOROOT GOVERSION. Ayniqsa GOTOOLCHAIN almashganda." },
            { icon: "🔐", title: "Takrorlanadigan build", body: "-trimpath GOROOT va loyiha yo'llarini binary'dan olib tashlaydi: build mashinasi sirlari oshkor bo'lmaydi, binary'lar bir xil chiqadi." },
          ]}
        />
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>GOROOT'ni sozlamang</h3>
        <DoDont
          bad={
            <CodeBlock
              lang="bash"
              code={`
                # ~/.bashrc
                export GOROOT=/usr/local/go
                export PATH=$PATH:$GOROOT/bin
              `}
            />
          }
          good={
            <CodeBlock
              lang="bash"
              code={`
                # ~/.bashrc
                export PATH=$PATH:/usr/local/go/bin
              `}
            />
          }
        />
        <p>
          <code>go env -w GOROOT=...</code> ham xuddi shunday yomon: qiymat foydalanuvchi sozlamalar fayliga yoziladi va
          uni topish yanada qiyin bo'ladi. Faqat bitta istisno bor: Go'ning o'zini manbadan build qilayotgan bo'lsangiz.
          Bu ham kundalik ish emas.
        </p>

        <h3>GOROOT'ni dastur ichida aniqlash</h3>
        <DoDont
          bad={<CodeBlock code={`root := runtime.GOROOT() // deprecated, build mashinasidagi yo'l`} />}
          good={<CodeBlock code={`out, err := exec.Command("go", "env", "GOROOT").Output()`} />}
        />

        <h3>Production binary</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`go build -o app ./cmd/app`} />}
          good={<CodeBlock lang="bash" code={`CGO_ENABLED=0 go build -trimpath -o app ./cmd/app`} />}
        />
        <p>
          Konteynerda vaqt zonalari kerak bo'lsa, <code>main</code> paketiga <code>{'import _ "time/tzdata"'}</code>{" "}
          qo'shing yoki <code>-tags timetzdata</code> bilan build qiling.
        </p>

        <h3>Stdlib'ni “tuzatmang”</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`sudo vim /usr/local/go/src/net/http/server.go   # "tezkor tuzatish"`} />}
          good={<CodeBlock lang="bash" code={`# kerakli kodni o'z paketingizga nusxalang (litsenziyaga rioya qilib)\n# yoki xatoni go.dev/issue ga yuboring`} />}
        />
        <p>
          GOROOT'dagi o'zgarish shu mashinadagi <strong>barcha</strong> loyihalarga ta'sir qiladi, boshqa hech bir
          mashinada takrorlanmaydi va keyingi yangilanishda izsiz o'chib ketadi.
        </p>
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. Versiya nomuvofiqligi">
          <CodeBlock lang="text" code={`compile: version "go1.25.5" does not match go tool version "go1.26.0"`} />
          <p>
            <code>go</code> buyrug'i bitta versiyadan, GOROOT esa boshqa versiyadan. Deyarli har doim sababi eski{" "}
            <code>export GOROOT=...</code>. Yechim: <code>unset GOROOT</code>, qatorni shell konfiguratsiyasidan o'chiring
            va <code>go env -u GOROOT</code> qiling.
          </p>
        </Callout>
        <Callout type="danger" title="2. go: cannot find GOROOT directory">
          <p>
            <code>GOROOT</code> mavjud bo'lmagan papkani ko'rsatyapti, masalan Go o'chirilgan yoki boshqa joyga
            ko'chirilgan. Muhit o'zgaruvchisi tekshiruvsiz qabul qilinadi, shuning uchun hatto <code>go env</code> ham
            ishlamaydi. Papka mavjud bo'lsa-yu, Go distributivi bo'lmasa (masalan <code>GOROOT=/tmp</code>), xato
            boshqacha ko'rinadi: <code>go version</code> ishlaydi, build esa yiqiladi:
          </p>
          <CodeBlock lang="text" code={`main.go:4:2: package fmt is not in std (/tmp/src/fmt)`} />
          <p>Ikkala holatda ham yechim bitta: GOROOT'ni olib tashlash.</p>
        </Callout>
        <Callout type="warning" title="3. GOPATH = GOROOT">
          <CodeBlock lang="text" code={`warning: both GOPATH and GOROOT are the same directory (/usr/local/go); see https://go.dev/wiki/InstallTroubleshooting`} />
          <p>
            Eski va juda keng tarqalgan xato. GOROOT — Go'niki, GOPATH — sizniki. Ular hech qachon bir papka bo'lmasligi
            kerak. Go buni sezib, ogohlantiradi.
          </p>
        </Callout>
        <Callout type="warning" title="4. Laptopda ishlaydi, konteynerda yo'q">
          <p>
            <code>time.LoadLocation</code>, <code>runtime.GOROOT()</code> yoki GOROOT'dagi biror faylga bog'liq kod
            dasturchi mashinasida ishlaydi, chunki u yerda Go o'rnatilgan. Production'da GOROOT yo'q. Binary'ni doim Go
            o'rnatilmagan muhitda ham sinab ko'ring (masalan <code>distroless</code> image'da).
          </p>
        </Callout>
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <Compare
          head={["", "Go: GOROOT", "Java: JAVA_HOME", "Python: PYTHONHOME", "Node.js"]}
          rows={[
            ["Qo'lda sozlash kerakmi", "Yo'q — o'zi topadi", "Ko'pincha ha (Maven, Gradle, IDE)", "Yo'q, sozlash xavfli", "Yo'q"],
            ["Stdlib qayerda", "$GOROOT/src — manba ko'rinishida", "$JAVA_HOME/jmods — kompilyatsiya qilingan", "lib/pythonX.Y — manba", "Binary ichida"],
            ["Production'ga kerakmi", "Yo'q", "Ha (JRE)", "Ha", "Ha"],
            ["Bir nechta versiya", "Har biri o'z GOROOT'i, go o'zi almashtiradi", "jenv/SDKMAN JAVA_HOME ni almashtiradi", "pyenv/venv", "nvm"],
          ]}
        />
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "GOROOT va GOPATH ning farqi nima?",
              a: (
                <p>
                  GOROOT — Go toolchain o'rnatilgan papka: kompilyator, linker, standart kutubxona manbasi. U Go'ga tegishli
                  va faqat o'qish uchun. GOPATH — foydalanuvchining ish maydoni (standart <code>~/go</code>): modul keshi (
                  <code>pkg/mod</code>), <code>go install</code> qilingan dasturlar (<code>bin</code>). Ular hech qachon bir
                  papka bo'lmasligi kerak.
                </p>
              ),
            },
            {
              q: "GOROOT'ni sozlash kerakmi? go uni qanday topadi?",
              a: (
                <p>
                  Yo'q. Go 1.9 dan beri <code>go</code> o'z executable faylining joyidan GOROOT'ni aniqlaydi: ikki daraja
                  yuqoriga chiqib, <code>pkg/tool</code> borligini tekshiradi, kerak bo'lsa symlink'larni yechadi, oxirgi
                  chora sifatida build vaqtidagi yo'lni oladi. <code>GOROOT</code> muhit o'zgaruvchisi bu mexanizmni
                  tekshiruvsiz bosib o'tadi, shuning uchun noto'g'ri qiymat versiya nomuvofiqligiga yoki “cannot find
                  GOROOT” xatosiga olib keladi.
                </p>
              ),
            },
            {
              q: "runtime.GOROOT() nega deprecated? O'rniga nima ishlatiladi?",
              a: (
                <p>
                  U GOROOT muhit o'zgaruvchisini, bo'lmasa binary build qilingan mashinadagi yo'lni qaytaradi. Binary
                  boshqa mashinaga ko'chirilganda bu yo'l ma'nosiz, <code>-trimpath</code> bilan esa bo'sh satr. Go 1.24
                  da deprecated bo'ldi. O'rniga <code>go</code> ni PATH dan topib, <code>go env GOROOT</code> chaqiriladi.
                  Paketlarni qidirish uchun esa <code>go list</code> yoki <code>golang.org/x/tools/go/packages</code>{" "}
                  ishlatiladi.
                </p>
              ),
            },
            {
              q: "Servis lokal ishlaydi, scratch konteynerda esa “unknown time zone” deydi. Nega?",
              a: (
                <p>
                  <code>time.LoadLocation</code> zona bazasini <code>ZONEINFO</code>, tizim papkasi,{" "}
                  <code>$GOROOT/lib/time/zoneinfo.zip</code> va <code>time/tzdata</code> paketidan qidiradi. Lokal
                  mashinada tizim bazasi yoki GOROOT bor. Scratch konteynerda ularning hech biri yo'q. Yechim:{" "}
                  <code>{'import _ "time/tzdata"'}</code> (yoki <code>-tags timetzdata</code>), image'ga tzdata qo'shish,
                  yoki distroless image.
                </p>
              ),
            },
            {
              q: "-trimpath nima qiladi va nega production build'da tavsiya etiladi?",
              a: (
                <p>
                  Binary ichidagi fayl yo'llaridan mashinaga xos qismlarni (GOROOT, loyiha papkasi, modul keshi) olib
                  tashlaydi: <code>/usr/local/go/src/strings/strings.go</code> o'rniga <code>strings/strings.go</code>,
                  loyiha fayllari uchun esa modul yo'li. Natijada build server tuzilishi oshkor bo'lmaydi va build
                  takrorlanadigan bo'ladi: turli mashinalarda bir xil binary chiqadi.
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
              q: "Go'ni /usr/local/go dan /opt/go ga ko'chirdingiz va PATH ni yangiladingiz. GOROOT bilan nima qilish kerak?",
              options: [
                "export GOROOT=/opt/go qo'shish",
                "Hech narsa — go uni o'z joyidan o'zi topadi",
                "go env -w GOROOT=/opt/go",
                "Go'ni qayta o'rnatish",
              ],
              answer: 1,
              explain: "go o'z executable faylidan ikki daraja yuqoriga chiqib, pkg/tool borligini tekshiradi. Distributiv relocatable.",
            },
            {
              q: "go version 1.26.0 ko'rsatadi, go build esa 'compile: version \"go1.25.5\" does not match go tool version \"go1.26.0\"' deydi. Eng ehtimolli sabab?",
              options: [
                "go.mod da go 1.25.5 yozilgan",
                "GOROOT muhit o'zgaruvchisi eski versiya papkasini ko'rsatyapti",
                "Build keshi buzilgan",
                "GOTOOLCHAIN=local",
              ],
              answer: 1,
              explain: "go buyrug'i 1.26 dan, GOROOT (kompilyator va stdlib) esa 1.25.5 dan olinyapti. GOROOT ni olib tashlang.",
            },
            {
              q: "import \"fmt\" yozilganda kompilyator fmt paketining manba kodini qayerdan oladi?",
              options: ["$GOPATH/src/fmt", "$GOROOT/src/fmt", "$GOMODCACHE/fmt", "proxy.golang.org dan yuklaydi"],
              answer: 1,
              explain: "Standart kutubxona GOROOT ichida manba ko'rinishida turadi va build keshiga kompilyatsiya qilinadi. go list -f '{{.Dir}}' fmt buni ko'rsatadi.",
            },
            {
              q: "go build -trimpath bilan yig'ilgan binary'da runtime.GOROOT() nima qaytaradi (GOROOT muhit o'zgaruvchisi yo'q)?",
              options: ["/usr/local/go", "Bo'sh satr", "Joriy papka", "panic beradi"],
              answer: 1,
              explain: "-trimpath build vaqtidagi GOROOT yo'lini ham olib tashlaydi. Bu runtime.GOROOT() ga tayanmaslik uchun yana bir sabab.",
            },
            {
              q: "Qaysi holatda GOROOT'ni qo'lda sozlash o'rinli bo'lishi mumkin?",
              options: [
                "Go'ni Homebrew bilan o'rnatganda",
                "Docker image'da",
                "Go toolchain'ning o'zini manbadan build qilib, nostandart tartibda ishlatganda",
                "Hech qachon — bunday imkoniyat yo'q",
              ],
              answer: 2,
              explain: "Imkoniyat bor, lekin u Go'ni o'zi ishlab chiqadiganlar uchun. Oddiy o'rnatishda (installer, brew, Docker) go GOROOT'ni o'zi topadi.",
            },
          ]}
        />
      </Section>

      {/* 13 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="GOROOT tadqiqoti" level="boshlang'ich">
          <p>Terminalda quyidagilarni bajaring va natijani yozib boring:</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <code>go env GOROOT GOTOOLDIR</code> va <code>ls $(go env GOROOT)</code>. Explorer'dagi papkalarni toping.
            </li>
            <li>
              <code>cat $(go env GOROOT)/go.env</code>. Qaysi sozlamalar standart ekanini aniqlang.
            </li>
            <li>
              <code>go list std | wc -l</code>. Versiyangizda nechta standart paket bor?
            </li>
            <li>
              <code>GOROOT=/tmp go version</code> va <code>GOROOT=/nope go version</code> ni sinab ko'ring. Natija nega
              farq qiladi? Keyin har ikkalasi bilan <code>go build .</code> ni sinang. (Maslahat: <code>/tmp</code> mavjud,
              lekin unda Go distributivi yo'q.)
            </li>
            <li>
              Shell konfiguratsiyangizda (<code>~/.bashrc</code>, <code>~/.zshrc</code>, <code>~/.profile</code>){" "}
              <code>GOROOT</code> bor-yo'qligini tekshiring. Bo'lsa, o'chiring.
            </li>
          </ol>
        </Exercise>

        <Exercise
          title="errors paketini o'qing"
          level="o'rta"
          solution={
            <div className="space-y-2 text-sm">
              <p>
                <code>errors.New</code> <code>$GOROOT/src/errors/errors.go</code> da: u <code>*errorString</code> ga
                ko'rsatkich qaytaradi. Shuning uchun ikkita bir xil matnli <code>errors.New("x")</code> teng emas: ular
                turli ko'rsatkichlar.
              </p>
              <p>
                <code>errors.Is</code> <code>wrap.go</code> da: u xatolar zanjiri bo'ylab <code>Unwrap()</code> orqali
                yuradi va har bir bo'g'inni <code>==</code> yoki <code>Is(error) bool</code> metodi bilan solishtiradi.
              </p>
              <p>
                <code>errors.Join</code> <code>join.go</code> da: <code>Unwrap() []error</code> metodiga ega{" "}
                <code>*joinError</code> qaytaradi.
              </p>
            </div>
          }
        >
          <p>
            <code>stdsize</code> dasturini ishga tushiring, so'ng <code>$(go env GOROOT)/src/errors</code> papkasidagi 3 ta
            faylni oching. Quyidagi savollarga manba koddan javob toping: <code>errors.New</code> qanday turni qaytaradi?
            Nega ikkita <code>errors.New("x")</code> o'zaro teng emas? <code>errors.Is</code> va <code>errors.Join</code>{" "}
            qaysi faylda? (Xatolar 13-bo'limda batafsil, hozir maqsad stdlib manbasida erkin harakatlanish.)
          </p>
        </Exercise>

        <Exercise
          title="Konteynerga tayyor build"
          level="o'rta"
          solution={
            <CodeBlock
              lang="dockerfile"
              code={`
                FROM golang:1.27.4 AS build
                WORKDIR /src
                COPY . .
                RUN CGO_ENABLED=0 go build -trimpath -tags timetzdata -o /tz .

                FROM scratch
                COPY --from=build /tz /tz
                ENTRYPOINT ["/tz"]

                # Tekshirish:
                # docker build -t tz . && docker run --rm tz
                # → Toshkent: 2026-12-23 14:00:00 +05
                # strings /tz | grep -c /usr/local/go/src   → 0
              `}
            />
          }
        >
          <p>
            “Kod misollari”dagi <code>tz/main.go</code> dan <code>time/tzdata</code> importini olib tashlang. Uni{" "}
            <code>FROM scratch</code> asosidagi multi-stage Dockerfile bilan shunday build qilingki, konteynerda vaqt zonasi
            ishlasin va binary'da GOROOT yo'llari qolmasin. Kod o'zgartirilmasin, faqat build buyrug'i.
          </p>
        </Exercise>
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "GOROOT — Go toolchain o'rnatilgan papka: bin/go, pkg/tool (kompilyator, linker), src (stdlib va runtime manbasi), lib, go.env.",
            "go GOROOT'ni o'z joyidan o'zi topadi (exe/../.. da pkg/tool bormi?). Distributiv relocatable. GOROOT'ni qo'lda sozlamang.",
            "GOROOT muhit o'zgaruvchisi avtomatik aniqlashni tekshiruvsiz bosib o'tadi. Noto'g'ri qiymat “cannot find GOROOT” yoki versiya nomuvofiqligiga olib keladi.",
            "GOROOT — Go'niki (faqat o'qish), GOPATH — sizniki. Ular hech qachon bir papka bo'lmaydi.",
            "Har bir toolchain'ning (GOTOOLCHAIN, golang.org/dl) o'z GOROOT'i bor. Joriysini go env GOROOT ko'rsatadi.",
            "runtime.GOROOT() Go 1.24 da deprecated: u build mashinasidagi yo'lni qaytaradi. O'rniga go env GOROOT.",
            "Production'da GOROOT yo'q. Vaqt zonalari uchun time/tzdata (yoki -tags timetzdata), yo'llar uchun -trimpath ishlating.",
            "$GOROOT/src — Go o'rganishning eng yaxshi manbalaridan biri. Uni o'qing, lekin hech qachon tahrirlamang.",
          ]}
        />
      </Section>
    </>
  );
}
