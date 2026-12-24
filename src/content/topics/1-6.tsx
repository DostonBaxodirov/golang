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
import { InstallTarget } from "@/components/viz/1-6-install-target";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.6",
  summary:
    "GOBIN — go install dasturlarni yozadigan papka: standart qiymati, PATH bilan bog'liqligi, binary nomi va versiyasi qanday aniqlanadi, cross-compile cheklovi, vositalarni boshqarish (go version -m) va Go 1.24 dagi tool direktivasi bilan loyiha vositalarini versiyalash.",
  level: "boshlang'ich",
  minutes: 30,
  prerequisites: ["1-5"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>Go dasturchisining birinchi haftasida deyarli hamma bu holatga tushadi:</p>
        <Terminal
          title="tanish holat"
          lines={[
            { cmd: "go install golang.org/x/tools/gopls@latest", out: "go: downloading golang.org/x/tools/gopls ...\ngo: downloading golang.org/x/tools ..." },
            { cmd: "gopls version", out: "bash: gopls: command not found" },
          ]}
        />
        <p>
          O'rnatish muvaffaqiyatli bo'ldi, lekin dastur “yo'q”. U aslida bor, faqat shell qidirmaydigan papkada:{" "}
          <strong>GOBIN</strong> da. Bu darsda shu papka haqida hamma narsani o'rganamiz. Mavzu kichik ko'rinadi, lekin
          real jamoalarda u bilan bog'liq muammolar ancha qimmatga tushadi:
        </p>
        <ul>
          <li>
            Bir dasturchida <code>mockgen</code> 1.6, boshqasida 0.4 o'rnatilgan. Generatsiya qilingan kod har commit'da
            “o'zgarib” turadi.
          </li>
          <li>
            Mashinada bir xil nomli ikkita dastur bor, va ishlayotgani siz o'ylagan versiya emas.
          </li>
          <li>CI'da <code>golangci-lint</code> boshqa versiya bo'lgani uchun lokal o'tgan tekshiruv CI'da yiqiladi.</li>
        </ul>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <code>go install</code> binary'ni qayerga, qanday nom bilan yozishini aniq bilasiz;
            </li>
            <li>GOBIN va PATH'ni to'g'ri sozlaysiz va “command not found” ni bir daqiqada hal qilasiz;</li>
            <li>
              o'rnatilgan vositaning versiyasini <code>go version -m</code> bilan tekshirasiz;
            </li>
            <li>
              loyiha vositalarini <code>tool</code> direktivasi (Go 1.24+) bilan butun jamoa uchun bir xil versiyada
              ushlaysiz;
            </li>
            <li>o'z CLI vositangizni versiyasi bilan tarqata olasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Ustaxona va asboblar qutisi">
          <p>
            <code>go install</code> — ustaxona: buyurtma bo'yicha asbob yasaydi (manbadan kompilyatsiya qiladi). Tayyor
            asbobni esa bitta aniq joyga — <strong>asboblar qutisiga</strong> qo'yadi. Bu quti — <strong>GOBIN</strong>.
          </p>
          <p>
            <strong>PATH</strong> — siz “bolg'a ber” deganda shogirdingiz qaraydigan qutilar ro'yxati. U ro'yxatdagi
            qutilarni tartib bilan ko'radi va birinchi topilgan bolg'ani olib keladi. Asbob qutida turibdi, lekin quti
            ro'yxatda bo'lmasa, shogird “bolg'a yo'q” deydi. Bu “command not found”. Ro'yxatda oldinroq turgan qutida eski
            bolg'a bo'lsa, u yangisini emas, eskisini olib keladi. Bu “soyada qolish” (shadowing).
          </p>
          <p>
            Har bir asbob ustiga yasalgan sana va model yozilgan muhr bor (<code>go version -m</code>). Shuning uchun
            qutidagi har bir asbobning qaysi versiyasi ekanini doim bilib olish mumkin.
          </p>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="nazariya" title="GOBIN nima?">
        <p>
          <strong>GOBIN</strong> — <code>go install</code> tayyor <em>bajariladigan</em> dasturlarni yozadigan papka.
          Standart holatda u <strong>bo'sh</strong>, va bu xato emas: bo'sh GOBIN “GOPATH ichidagi <code>bin</code> ni
          ishlat” degani.
        </p>
        <Compare
          head={["Holat", "go install qayerga yozadi"]}
          rows={[
            [<code key="a">GOBIN</code>, "o'rnatilgan bo'lsa — aynan shu papkaga (absolyut yo'l bo'lishi shart)"],
            [<code key="b">GOBIN</code>, "bo'sh bo'lsa — $GOPATH/bin (Linux/macOS'da ~/go/bin, Windows'da %USERPROFILE%\\go\\bin)"],
            [<code key="c">GOPATH=/a:/b</code>, "ro'yxatning faqat birinchi elementi: /a/bin (1.5 dars)"],
          ]}
        />
        <Terminal
          title="qayerga yozilishini tekshirish"
          lines={[
            { cmd: "go env GOBIN", out: "" },
            { cmd: "go env GOPATH", out: "/home/user/go" },
            { cmd: "go install rsc.io/hello@v1.0.0 && ls $(go env GOPATH)/bin", out: "hello" },
            { cmd: "hello", out: "bash: hello: command not found" },
            { cmd: "export PATH=$PATH:$(go env GOPATH)/bin && hello", out: "Hello, world." },
          ]}
        />

        <h3>go build, go install, go run — farqi</h3>
        <Compare
          head={["Buyruq", "Natija qayerda", "Qachon ishlatiladi"]}
          rows={[
            [<code key="a">go build</code>, "Joriy papkada (yoki -o bilan ko'rsatilgan joyda)", "Loyihani yig'ish, release artefakt, Docker"],
            [<code key="b">go install</code>, "GOBIN (yoki $GOPATH/bin)", "Vositani o'z mashinangizga o'rnatish"],
            [<code key="c">go run</code>, "Vaqtinchalik papka, ishlagach o'chadi", "Tez sinash, bir martalik skript"],
          ]}
        />

        <h3>go install nima qiladi?</h3>
        <StepPlayer
          title="go install golang.org/x/tools/gopls@latest — ichkarida"
          interval={4500}
          steps={[
            {
              title: "1. Versiyani aniqlash",
              body: (
                <p>
                  <code>@latest</code> proxy'dan (<code>proxy.golang.org</code>) eng so'nggi reliz versiyasiga aylantiriladi,
                  masalan <code>v0.21.0</code>. <code>@v1.2.3</code> aniq versiya, <code>@commit-hash</code> yoki{" "}
                  <code>@branch</code> ham mumkin. <strong>Joriy papkadagi go.mod umuman e'tiborga olinmaydi</strong>.
                </p>
              ),
            },
            {
              title: "2. Modulni yuklab olish",
              body: (
                <p>
                  Modul va uning bog'liqliklari <code>$GOMODCACHE</code> ga (<code>~/go/pkg/mod</code>, 1.5 dars) yuklanadi,
                  xeshlar <code>sum.golang.org</code> bilan tekshiriladi. Bog'liqlik versiyalari aynan o'sha modulning
                  o'z <code>go.mod</code> faylidan olinadi.
                </p>
              ),
            },
            {
              title: "3. Kompilyatsiya",
              body: (
                <p>
                  Paketlar build keshida (<code>GOCACHE</code>) kompilyatsiya qilinadi va linker bitta statik binary yasaydi.
                  Binary ichiga build ma'lumotlari yoziladi: modul yo'li, versiya, Go versiyasi, bog'liqliklar ro'yxati.
                </p>
              ),
            },
            {
              title: "4. GOBIN ga ko'chirish",
              body: (
                <p>
                  Tayyor binary <code>GOBIN</code> ga (bo'lmasa <code>$GOPATH/bin</code> ga) yoziladi. Papka bo'lmasa,
                  yaratiladi. Shu nomli eski binary bo'lsa, ustidan yoziladi. Shu bilan ish tugaydi:{" "}
                  <code>go install</code> PATH'ni o'zgartirmaydi, buni siz qilasiz.
                </p>
              ),
            },
          ]}
        />

        <h3>Binary nomi va joyi: qoidalar</h3>
        <p>
          Nom paket import yo'lining <strong>oxirgi elementi</strong>dan olinadi: <code>golang.org/x/tools/gopls</code> →{" "}
          <code>gopls</code>, <code>./cmd/api</code> → <code>api</code>. Istisno: oxirgi element <code>v2</code>,{" "}
          <code>v3</code> kabi major versiya qo'shimchasi bo'lsa, undan oldingi element olinadi. Quyidagi kalkulyatorda
          kombinatsiyalarni sinab ko'ring:
        </p>
        <InstallTarget />
        <p>
          Kalkulyatordagi barcha holatlar, jumladan xato matnlari, Go 1.26 da tekshirilgan. Uchta muhim qoida:{" "}
          <strong>faqat <code>package main</code> o'rnatiladi</strong> (kutubxona uchun <code>go install</code> jim turadi),{" "}
          <strong>GOBIN absolyut bo'lishi shart</strong>,{" "}
          <strong>GOBIN o'rnatilgan bo'lsa, cross-compile o'rnatib bo'lmaydi</strong>.
        </p>

        <h3>@version bilan va usiz</h3>
        <Compare
          head={["", "go install .", "go install pkg@v1.2.3"]}
          rows={[
            ["Qayerdan ishlaydi", "Faqat modul ichida", "Istalgan papkadan"],
            ["Bog'liqlik versiyalari", "Joriy go.mod dan", "O'rnatilayotgan modulning go.mod idan"],
            ["replace / exclude", "Ishlaydi", "Ruxsat yo'q — xato"],
            ["Binary ichidagi versiya", "(devel) yoki VCS tegi (Go 1.24+)", "v1.2.3"],
            ["Odatiy holat", "O'z loyihangizni o'rnatish", "Tashqi vositalarni o'rnatish"],
          ]}
        />
        <p>Modul tashqarisida versiyasiz o'rnatishga urinsangiz, Go nima qilish kerakligini aytadi:</p>
        <CodeBlock
          lang="text"
          code={`go: 'go install' requires a version when current directory is not in a module\n\tTry 'go install rsc.io/hello@latest' to install the latest version`}
        />
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="path" title="GOBIN va PATH">
        <p>
          <code>go install</code> ning ishi binary'ni GOBIN ga qo'yish bilan tugaydi. Uni nomi bilan chaqirish uchun papka{" "}
          <code>PATH</code> da bo'lishi kerak. Bir martalik sozlash:
        </p>
        <CodeBlock
          lang="bash"
          title="~/.bashrc yoki ~/.zshrc"
          code={`
            export PATH="$PATH:/usr/local/go/bin:$HOME/go/bin"
          `}
        />
        <p>
          Windows'da rasmiy MSI installer <code>%USERPROFILE%\go\bin</code> ni foydalanuvchi PATH'iga o'zi qo'shadi
          (yangi terminal oching). Homebrew yoki Linux paket menejeri bilan o'rnatganda esa buni o'zingiz qilishingiz
          kerak.
        </p>

        <h3>Tartib muhim: soyada qolish</h3>
        <p>
          Shell PATH'dagi papkalarni chapdan o'ngga ko'radi va <strong>birinchi topilgan</strong> dasturni ishga tushiradi.
          GOBIN oxirida tursa, tizimdagi bir xil nomli eski dastur uni “soyada” qoldiradi:
        </p>
        <Terminal
          title="qaysi hello ishlayapti?"
          lines={[
            { cmd: "hello", out: "eski hello v0.9" },
            { cmd: "which -a hello", out: "/usr/local/bin/hello\n/home/user/go/bin/hello" },
            { cmd: "type hello", out: "hello is /usr/local/bin/hello" },
          ]}
        />
        <p>
          <code>which -a</code> PATH'dagi <em>barcha</em> nusxalarni tartib bilan ko'rsatadi. Yechim: eski nusxani
          o'chirish yoki GOBIN'ni PATH boshiga qo'yish. Ikkinchisini ehtiyotkorlik bilan qiling: unda GOBIN'dagi har qanday
          binary tizim buyruqlaridan ustun bo'ladi.
        </p>
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Kod misollari">
        <h3>1. O'z versiyasini biladigan CLI vosita</h3>
        <p>
          <code>go install</code> binary ichiga modul versiyasini yozadi, <code>runtime/debug.ReadBuildInfo</code> esa uni
          o'qiydi. Shuning uchun Go vositalarida versiyani qo'lda yangilab turish shart emas:
        </p>
        <CodeBlock
          title="salom/main.go"
          highlight={[12, 17]}
          code={`
            // salom — o'z versiyasini biladigan kichik CLI vosita.
            package main

            import (
                "flag"
                "fmt"
                "os"
                "runtime/debug"
            )

            func version() string {
                info, ok := debug.ReadBuildInfo()
                if !ok {
                    return "noma'lum"
                }
                // go install modul@v1.2.0 → "v1.2.0"; lokal go install . → "(devel)" yoki VCS'dan olingan versiya
                return info.Main.Version + " (" + info.GoVersion + ")"
            }

            func main() {
                showVersion := flag.Bool("version", false, "versiyani ko'rsatish")
                flag.Parse()
                if *showVersion {
                    fmt.Println("salom", version())
                    return
                }
                name := "dunyo"
                if flag.NArg() > 0 {
                    name = flag.Arg(0)
                }
                fmt.Fprintf(os.Stdout, "Salom, %s!\\n", name)
            }
          `}
          output={`$ go install . && salom -version          # git'siz papkada
salom (devel) (go1.26.0)

$ git tag v1.3.0 && go install . && salom -version
salom v1.3.0 (go1.26.0)

$ echo "// x" >> main.go && go install . && salom -version
salom v1.3.0+dirty (go1.26.0)

$ go install example.com/salom@v1.2.0 && salom -version
salom v1.2.0 (go1.26.0)

$ salom Toshkent
Salom, Toshkent!`}
        />
        <p>
          Go 1.24 dan beri lokal build ham versiyani git'dan oladi: commit tegi bo'lsa <code>v1.3.0</code>, saqlanmagan
          o'zgarishlar bo'lsa <code>+dirty</code>. Foydalanuvchi xato haqida xabar berganda <code>salom -version</code>{" "}
          aniq qaysi kod ishlayotganini aytadi. <code>flag</code> paketi CLI bo'limida batafsil o'rganiladi.
        </p>

        <h3>2. O'rnatilgan vositalarni tekshirish: go version -m</h3>
        <p>
          Binary ichidagi build ma'lumotini <code>go version -m</code> bilan dasturni ishga tushirmasdan o'qish mumkin:
        </p>
        <Terminal
          title="qutidagi asbobning muhri"
          lines={[
            {
              cmd: "go version -m ~/go/bin/hello | head -6",
              out: "/home/user/go/bin/hello: go1.26.0\n\tpath\trsc.io/hello\n\tmod\trsc.io/hello\tv1.0.0\th1:CDmhdOARcor1WuRUvmE46PK91ahrSoEJqiCbf7FA56U=\n\tdep\tgolang.org/x/text\tv0.0.0-20170915032832-14c0d48ead0c\th1:qgOY6W...\n\tdep\trsc.io/quote\tv1.5.1\th1:ptSemF...\n\tdep\trsc.io/sampler\tv1.3.0\th1:7uVkIF...",
            },
            { cmd: "go version ~/go/bin", out: "/home/user/go/bin/hello: go1.26.0\n/home/user/go/bin/salom: go1.26.0\n/home/user/go/bin/tool: go1.26.0" },
          ]}
        />
        <p>
          Bu xavfsizlik uchun ham muhim: bog'liqlikda zaiflik e'lon qilinsa (masalan <code>golang.org/x/net</code> da),{" "}
          <code>go version -m</code> qaysi vositangiz unga bog'liqligini ko'rsatadi. <code>govulncheck -mode=binary</code>{" "}
          aynan shu ma'lumotdan foydalanadi.
        </p>
        <p>
          Shu ma'lumotni Go kodidan ham o'qish mumkin: <code>debug/buildinfo</code> paketi. Quyidagi “doctor” GOBIN'dagi
          barcha vositalarni ko'rib chiqadi va PATH muammolarini topadi:
        </p>
        <CodeBlock
          title="gobin-doctor/main.go"
          highlight={[17, 38, 52, 58, 60]}
          code={`
            // gobin-doctor — go install qilingan vositalarni tekshiradi:
            // qaysi versiya, qaysi Go bilan yig'ilgan, PATH orqali topiladimi.
            package main

            import (
                "debug/buildinfo"
                "encoding/json"
                "fmt"
                "os"
                "os/exec"
                "path/filepath"
                "slices"
            )

            // installDir — go install binary'larni qayerga yozishini aniqlaydi.
            func installDir() (string, error) {
                out, err := exec.Command("go", "env", "-json", "GOBIN", "GOPATH").Output()
                if err != nil {
                    return "", err
                }
                var env struct{ GOBIN, GOPATH string }
                if err := json.Unmarshal(out, &env); err != nil {
                    return "", err
                }
                if env.GOBIN != "" {
                    return env.GOBIN, nil
                }
                return filepath.Join(filepath.SplitList(env.GOPATH)[0], "bin"), nil
            }

            func main() {
                dir, err := installDir()
                if err != nil {
                    fmt.Fprintln(os.Stderr, "go env:", err)
                    os.Exit(1)
                }
                fmt.Println("go install papkasi:", dir)
                if !slices.Contains(filepath.SplitList(os.Getenv("PATH")), dir) {
                    fmt.Println("⚠  bu papka PATH da yo'q — vositalar nomi bilan ishga tushmaydi")
                }

                entries, err := os.ReadDir(dir)
                if err != nil {
                    fmt.Fprintln(os.Stderr, err)
                    os.Exit(1)
                }
                for _, e := range entries {
                    if e.IsDir() {
                        continue // windows_amd64/ kabi cross-compile papkalari
                    }
                    path := filepath.Join(dir, e.Name())
                    info, err := buildinfo.ReadFile(path) // binary'ni ishga tushirmasdan o'qiydi
                    if err != nil {
                        fmt.Printf("  %-10s Go binary emas\\n", e.Name())
                        continue
                    }
                    status := "✓"
                    if found, err := exec.LookPath(e.Name()); err != nil {
                        status = "PATH'da topilmaydi"
                    } else if found != path {
                        status = "soyada qolgan → " + found
                    }
                    fmt.Printf("  %-10s %-12s %-9s %-32s %s\\n",
                        e.Name(), info.Main.Version, info.GoVersion, info.Main.Path, status)
                }
            }
          `}
          output={`$ gobin-doctor
go install papkasi: /home/user/go/bin
  deploy.sh  Go binary emas
  hello      v1.0.0       go1.27.4  rsc.io/hello                     soyada qolgan → /usr/local/bin/hello
  salom      v1.2.0       go1.26.0  example.com/salom                ✓
  tool       (devel)      go1.26.0  example.com/tool/v2              ✓`}
        />
        <p>
          Natijada uch xil muammo ko'rinadi: GOBIN'ga qo'lda tashlangan skript, eski versiya soyasida qolgan{" "}
          <code>hello</code>, va <code>hello</code> boshqa Go versiyasi bilan yig'ilgani (u{" "}
          <code>GOTOOLCHAIN=go1.27.4</code> bilan o'rnatilgan edi: binary'ni qaysi toolchain yig'gan bo'lsa, o'sha yoziladi).
        </p>

        <h3>3. Loyiha vositalari: tool direktivasi (Go 1.24+)</h3>
        <p>
          GOBIN global: undagi <code>stringer</code> mashinadagi barcha loyihalar uchun bitta. Har bir loyihaga o'z
          versiyasi kerak bo'lsa, Go 1.24 dan beri vositani <code>go.mod</code> ga yozish mumkin:
        </p>
        <Terminal
          title="vositani loyihaga qo'shish"
          lines={[
            { cmd: "go get -tool golang.org/x/tools/cmd/stringer@v0.28.0", out: "go: added golang.org/x/sync v0.10.0\ngo: added golang.org/x/tools v0.28.0" },
            { cmd: "cat go.mod", out: "module example.com/proj\n\ngo 1.25.0\n\ntool golang.org/x/tools/cmd/stringer\n\nrequire (\n\tgolang.org/x/mod v0.22.0 // indirect\n\tgolang.org/x/sync v0.10.0 // indirect\n\tgolang.org/x/tools v0.28.0 // indirect\n)" },
            { cmd: "go tool", out: "...\ngolang.org/x/tools/cmd/stringer" },
          ]}
        />
        <CodeBlock
          title="color.go"
          highlight={[5]}
          code={`
            package main

            import "fmt"

            //go:generate go tool stringer -type=Color

            type Color int

            const (
                Red Color = iota
                Green
                Blue
            )

            func main() { fmt.Println(Green, Blue) }
          `}
          output={`$ go generate && ls
color.go  color_string.go  go.mod  go.sum
$ go run .
Green Blue`}
        />
        <p>
          <code>go tool stringer</code> vositani <code>go.mod</code> dagi aniq versiyada yig'adi va build keshida saqlaydi
          (<code>go tool -n stringer</code> uning joyini ko'rsatadi: <code>~/.cache/go-build/...</code>). GOBIN'ga
          hech narsa yozilmaydi, PATH sozlash shart emas, va loyihani klonlagan har bir dasturchi va CI aynan bir xil
          versiyani ishlatadi. Kerak bo'lsa barcha loyiha vositalarini GOBIN'ga ham o'rnatish mumkin:{" "}
          <code>go install tool</code> (<code>tool</code> — maxsus paket naqshi). <code>iota</code> va{" "}
          <code>go generate</code> keyingi bo'limlarda.
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="go install @version nega replace'ni rad etadi">
          <p>
            <code>go install pkg@version</code> o'rnatilayotgan modulni go'yo <em>asosiy modul</em> sifatida build
            qiladi. Lekin uning <code>go.mod</code> ida <code>replace</code> yoki <code>exclude</code> bo'lsa, natija modul
            muallifining mashinasida bir xil, boshqalarda boshqacha bo'lardi (masalan <code>replace ... =&gt; ../text</code>{" "}
            faqat muallifda mavjud). Takrorlanuvchanlikni saqlash uchun Go bunday modulni o'rnatishdan bosh tortadi:
          </p>
          <CodeBlock
            lang="text"
            code={`go: example.com/rtool@v1.0.0 (in example.com/rtool@v1.0.0):
	The go.mod file for the module providing named packages contains one or
	more replace directives. It must not contain directives that would cause
	it to be interpreted differently than if it were the main module.`}
          />
          <p>
            Yechim modul muallifida: <code>replace</code> ni olib tashlab, yangi versiya chiqarish. Foydalanuvchi esa
            repozitoriyni klonlab, ichida <code>go install .</code> qilishi mumkin.
          </p>
          <p>
            <strong>Binary ichidagi build info.</strong> Linker binary'ga maxsus bo'lim yozadi: Go versiyasi, asosiy modul,
            barcha bog'liqliklar xeshlari bilan, build sozlamalari (<code>-trimpath</code>, <code>CGO_ENABLED</code>,{" "}
            <code>GOOS/GOARCH</code>), VCS ma'lumotlari (<code>vcs.revision</code>, <code>vcs.time</code>,{" "}
            <code>vcs.modified</code>) va <code>DefaultGODEBUG</code>. Oxirgisi qiziq: <code>rsc.io/hello</code> ning{" "}
            <code>go.mod</code> i juda eski, shuning uchun Go 1.26 bilan yig'ilgan binary'da <code>panicnil=1</code> kabi
            eski xatti-harakatlar yoqilgan (<Link href="/learn/1-2">1.2</Link> dars, GODEBUG).
          </p>
          <p>
            <strong>Nega GOBIN + cross-compile = xato?</strong> GOBIN'siz <code>go install</code> boshqa platforma
            binary'sini <code>$GOPATH/bin/GOOS_GOARCH/</code> ga ajratib qo'yadi. GOBIN esa foydalanuvchi aniq ko'rsatgan
            bitta papka: u yerga boshqa platformaning <code>hello</code> faylini yozish mahalliy <code>hello</code> ni
            ishlamaydigan faylga almashtirib qo'yardi. Go taxmin qilish o'rniga xato beradi.
          </p>
        </Callout>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "🧠", title: "Editor vositalari", body: "gopls (til serveri), dlv (debugger), staticcheck. VS Code Go kengaytmasi ularni go install bilan GOBIN'ga o'rnatadi." },
            { icon: "🧪", title: "Kod generatorlari", body: "stringer, mockgen, sqlc, protoc-gen-go, oapi-codegen. Loyiha bo'yicha versiyalash uchun tool direktivasi afzal." },
            { icon: "🛡️", title: "Sifat va xavfsizlik", body: "golangci-lint, govulncheck. govulncheck -mode=binary GOBIN'dagi binary'lardagi zaif bog'liqliklarni topadi." },
            { icon: "📦", title: "O'z CLI vositangizni tarqatish", body: "go install github.com/you/tool@latest — Go'si bor har bir foydalanuvchi uchun eng oddiy o'rnatish usuli. Versiya binary'ga avtomatik yoziladi." },
            { icon: "🏗️", title: "Loyiha ichidagi bin/", body: "Makefile'da GOBIN=$(CURDIR)/bin go install ... — vositalar global GOBIN'ni ifloslantirmasdan loyiha papkasiga o'rnatiladi." },
            { icon: "⚙️", title: "CI", body: "CI'da vositani go install bilan o'rnatgach, $(go env GOPATH)/bin ni PATH'ga qo'shish kerak (GitHub Actions'da $GITHUB_PATH orqali)." },
          ]}
        />
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>Doim aniq versiya bilan o'rnating</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`# CI skriptida\ngo install github.com/golangci/golangci-lint/v2/cmd/golangci-lint@latest`} />}
          good={<CodeBlock lang="bash" code={`# CI skriptida\ngo install github.com/golangci/golangci-lint/v2/cmd/golangci-lint@v2.1.6`} />}
        />
        <p>
          <code>@latest</code> lokal terminalda qulay. CI'da esa bugungi “latest” ertaga boshqa versiya bo'ladi va yangi
          lint qoidalari sababsiz build'ni yiqitadi. Versiya qanday tanlanganini Renovate yoki Dependabot ham ko'ra olishi
          kerak.
        </p>

        <h3>Loyiha vositalari — go.mod da</h3>
        <DoDont
          bad={<CodeBlock lang="text" code={`README.md:\n  "Ishlashdan oldin o'rnating: go install go.uber.org/mock/mockgen@latest"`} />}
          good={<CodeBlock lang="bash" code={`go get -tool go.uber.org/mock/mockgen@v0.5.0\n# kodda: //go:generate go tool mockgen ...`} />}
        />

        <h3>GOBIN'ni faqat kerak bo'lsa sozlang</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`export GOBIN=bin                 # nisbiy — go install yiqiladi\nexport GOBIN=/usr/local/bin      # sudo talab qiladi, tizim fayllari bilan aralashadi`} />}
          good={<CodeBlock lang="bash" code={`# odatda hech narsa — ~/go/bin yetarli\n# alohida joy kerak bo'lsa:\ngo env -w GOBIN=$HOME/.local/bin`} />}
        />

        <h3>Cross-compile uchun go install emas, go build</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`GOOS=windows go install ./cmd/app    # GOBIN bo'lsa xato, bo'lmasa ~/go/bin/windows_amd64/`} />}
          good={<CodeBlock lang="bash" code={`GOOS=windows GOARCH=amd64 go build -o dist/app.exe ./cmd/app`} />}
        />
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. command not found">
          <p>
            Eng ko'p uchraydigan muammo. Tekshirish tartibi: <code>ls $(go env GOPATH)/bin</code> (binary bormi?) →{" "}
            <code>{"echo $PATH | tr ':' '\\n'"}</code> (papka PATH'dami?) → yangi terminal ochildimi (<code>.bashrc</code>{" "}
            o'zgarishi eski oynaga ta'sir qilmaydi)?
          </p>
        </Callout>
        <Callout type="danger" title="2. Eski versiya ishlayapti">
          <p>
            Yangilab o'rnatdingiz, lekin <code>tool --version</code> eski versiyani ko'rsatadi. Sababi: PATH'da oldinroq
            boshqa nusxa bor (Homebrew, apt yoki qo'lda yuklangan). <code>which -a tool</code> va{" "}
            <code>go version -m $(which tool)</code> bilan tekshiring.
          </p>
        </Callout>
        <Callout type="warning" title="3. cannot install, GOBIN must be an absolute path">
          <p>
            <code>go env -w GOBIN=bin</code> xato bermaydi: qiymat tekshirilmasdan saqlanadi. Xato faqat keyingi{" "}
            <code>go install</code> da chiqadi. Xuddi shunday <code>GOBIN='~/bin'</code> (qo'shtirnoq ichida <code>~</code>{" "}
            ochilmaydi). Tuzatish: <code>go env -u GOBIN</code> yoki to'liq yo'l.
          </p>
        </Callout>
        <Callout type="warning" title="4. Kutubxonani “o'rnatish”">
          <p>
            <code>go install github.com/google/uuid@latest</code> — <code>uuid</code> <code>main</code> paket emas, unda
            o'rnatiladigan dastur yo'q: <code>package github.com/google/uuid is not a main package</code>. Loyihaga kutubxona qo'shish — <code>go get</code> (modul ichida).
            Lokal kutubxona paketi uchun esa (<code>go install ./internal/db</code>) <code>go install</code> umuman jim:
            hech narsa yozilmaydi.
          </p>
        </Callout>
        <Callout type="warning" title="5. sudo go install">
          <p>
            Binary <code>root</code> ning GOPATH'iga (<code>/root/go/bin</code>) tushadi, sizning PATH'ingizda yo'q, va
            modul keshida root'ga tegishli fayllar qoladi. <code>go install</code> ni hech qachon <code>sudo</code> bilan
            ishlatmang.
          </p>
        </Callout>
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <Compare
          head={["", "Go", "Rust", "Node.js", "Python"]}
          rows={[
            ["Global o'rnatish", "go install pkg@v", "cargo install crate", "npm install -g pkg", "pipx install pkg"],
            ["Qayerga", "GOBIN yoki ~/go/bin", "~/.cargo/bin", "npm prefix/bin", "~/.local/bin"],
            ["Natija", "Bitta statik binary", "Bitta binary", "Skript + node_modules", "venv + skript"],
            ["Runtime kerakmi", "Yo'q", "Yo'q", "Ha (node)", "Ha (python)"],
            ["Loyiha vositalari", "go.mod tool + go tool", "cargo xtask / build-deps", "devDependencies + npx", "dev-dependencies"],
          ]}
        />
        <p>
          Go'ning ustunligi: o'rnatilgan vosita bitta mustaqil fayl. Uni boshqa mashinaga nusxalash, Docker image'ga
          qo'yish yoki o'chirish (<code>rm ~/go/bin/tool</code>) uchun hech qanday qo'shimcha narsa kerak emas.
        </p>
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "GOBIN nima va u bo'sh bo'lsa go install binary'ni qayerga yozadi?",
              a: (
                <p>
                  GOBIN — <code>go install</code> bajariladigan dasturlarni yozadigan papka, absolyut yo'l bo'lishi shart.
                  Bo'sh bo'lsa, GOPATH ro'yxatining birinchi elementidagi <code>bin</code> ishlatiladi (standart{" "}
                  <code>~/go/bin</code>). Faqat <code>package main</code> o'rnatiladi. Binary nomi import yo'lining oxirgi
                  elementi (<code>/vN</code> qo'shimchasi tashlab yuboriladi).
                </p>
              ),
            },
            {
              q: "go install . va go install pkg@version ning farqi?",
              a: (
                <p>
                  <code>go install .</code> joriy modul kontekstida ishlaydi: bog'liqlik versiyalari va <code>replace</code>{" "}
                  joriy <code>go.mod</code> dan olinadi. <code>pkg@version</code> joriy <code>go.mod</code> ni e'tiborsiz
                  qoldiradi va o'rnatilayotgan modulning o'z <code>go.mod</code> idan foydalanadi, istalgan papkadan
                  ishlaydi. Bunda <code>replace</code>/<code>exclude</code> direktivalariga ruxsat yo'q, chunki ular
                  build'ni takrorlanmaydigan qilardi.
                </p>
              ),
            },
            {
              q: "Mashinangizdagi golangci-lint qaysi versiya va qaysi Go bilan yig'ilganini qanday bilasiz?",
              a: (
                <p>
                  <code>go version -m $(which golangci-lint)</code>. Go binary ichida build info saqlanadi: Go versiyasi,
                  asosiy modul versiyasi, barcha bog'liqliklar xeshlari bilan va build sozlamalari. Dasturdan{" "}
                  <code>runtime/debug.ReadBuildInfo</code> (o'zi haqida) yoki <code>debug/buildinfo.ReadFile</code>{" "}
                  (boshqa binary haqida) orqali o'qiladi.
                </p>
              ),
            },
            {
              q: "Jamoada hamma bir xil mockgen versiyasini ishlatishini qanday ta'minlaysiz?",
              a: (
                <p>
                  Go 1.24+ da <code>go get -tool go.uber.org/mock/mockgen@vX</code>: vosita <code>go.mod</code> dagi{" "}
                  <code>tool</code> direktivasiga yoziladi, versiyasi <code>require</code> va <code>go.sum</code> da
                  qayd etiladi. <code>{"//go:generate go tool mockgen ..."}</code> uni shu versiyada ishga tushiradi. Eski
                  usul — <code>tools.go</code> fayli (<code>{"//go:build tools"}</code> + blank import) — endi kerak emas.
                  Global GOBIN'ga tayanish esa versiyalar farqiga olib keladi.
                </p>
              ),
            },
            {
              q: "GOOS=windows go install ./cmd/app nima qiladi?",
              a: (
                <p>
                  GOBIN bo'sh bo'lsa, binary <code>$GOPATH/bin/windows_amd64/app.exe</code> ga ajratib yoziladi. GOBIN
                  o'rnatilgan bo'lsa — xato: <code>cannot install cross-compiled binaries when GOBIN is set</code>. Ikkala
                  holatda ham to'g'ri yo'l <code>go build -o</code>, chunki cross-compile — artefakt yasash, o'rnatish emas.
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
              q: "GOBIN bo'sh, GOPATH=/work:/home/user/go. go install ./cmd/api binary'ni qayerga yozadi?",
              options: ["/home/user/go/bin/api", "/work/bin/api", "./api", "Xato: GOBIN kerak"],
              answer: 1,
              explain: "GOBIN bo'sh bo'lsa, GOPATH ro'yxatining birinchi elementi + /bin ishlatiladi.",
            },
            {
              q: "Modul yo'li example.com/tool/v2. go install . qanday nomli binary yaratadi?",
              options: ["v2", "tool", "tool-v2", "example.com"],
              answer: 1,
              explain: "Oxirgi element major versiya qo'shimchasi (/v2) bo'lsa, undan oldingi element olinadi.",
            },
            {
              q: "go install muvaffaqiyatli tugadi, lekin terminal 'command not found' deydi. Eng ehtimolli sabab?",
              options: [
                "go install binary yaratmagan",
                "GOBIN (yoki $GOPATH/bin) papkasi PATH'da yo'q",
                "Binary'ga ruxsat berilmagan",
                "GOROOT noto'g'ri",
              ],
              answer: 1,
              explain: "go install faqat faylni GOBIN'ga yozadi, PATH'ni o'zgartirmaydi. $(go env GOPATH)/bin ni PATH'ga qo'shing.",
            },
            {
              q: "go install ./internal/db (kutubxona paketi) nima qiladi?",
              options: [
                "$GOPATH/pkg ga db.a yozadi",
                "Xato beradi: not a main package",
                "Kompilyatsiya qiladi, lekin hech narsa o'rnatmaydi",
                "GOBIN ga db binary yozadi",
              ],
              answer: 2,
              explain: "Lokal kutubxona uchun go install jim: natija faqat build keshiga tushadi. Go 1.20 dan beri .a fayllar yozilmaydi.",
            },
            {
              q: "Qaysi buyruq vositani loyihaning go.mod iga versiyasi bilan qo'shadi (Go 1.24+)?",
              options: [
                "go install -tool pkg@v1.0.0",
                "go get -tool pkg@v1.0.0",
                "go tool add pkg@v1.0.0",
                "go mod tool pkg@v1.0.0",
              ],
              answer: 1,
              explain: "go get -tool go.mod ga tool direktivasini qo'shadi. Ishga tushirish: go tool <nom>. Hammasini GOBIN'ga o'rnatish: go install tool.",
            },
            {
              q: "go install pkg@v1.2.0 xato beradi: 'go.mod ... contains one or more replace directives'. Bu nimani anglatadi?",
              options: [
                "Sizning go.mod ingizda replace bor",
                "O'rnatilayotgan modulning go.mod ida replace bor — @version bilan o'rnatib bo'lmaydi",
                "GOPROXY noto'g'ri sozlangan",
                "GOBIN nisbiy yo'l",
              ],
              answer: 1,
              explain: "@version rejimida joriy go.mod umuman o'qilmaydi. Muammo o'rnatilayotgan modulda: replace build'ni takrorlanmaydigan qiladi.",
            },
          ]}
        />
      </Section>

      {/* 13 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="GOBIN tekshiruvi" level="boshlang'ich">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <code>go env GOBIN GOPATH</code> va <code>ls $(go env GOPATH)/bin</code>. Qanday vositalar o'rnatilgan?
            </li>
            <li>
              <code>go version $(go env GOPATH)/bin</code> — ular qaysi Go versiyalari bilan yig'ilgan? Eskilari bormi?
            </li>
            <li>
              <code>go install rsc.io/hello@latest</code>, keyin <code>which -a hello</code> va <code>hello</code>.
            </li>
            <li>
              <code>go run rsc.io/hello@latest</code> ni sinang: farqi nima? (Maslahat: GOBIN'ga nima yozildi?)
            </li>
            <li>
              Kalkulyatordagi ikkita xatoni o'zingiz takrorlang: <code>GOBIN=bin go install rsc.io/hello@latest</code> va{" "}
              <code>GOBIN=/tmp/b GOOS=windows go install rsc.io/hello@latest</code>.
            </li>
          </ol>
        </Exercise>

        <Exercise
          title="Versiyali CLI vosita"
          level="o'rta"
          solution={
            <CodeBlock
              lang="bash"
              code={`
                mkdir salom && cd salom
                go mod init example.com/salom     # main.go — darsdagi kod
                git init && git add . && git commit -m init
                go install . && salom -version     # salom v0.0.0-2026...-abcdef123456 (go1.26.0)
                                                   # (teg yo'q — commit vaqti va xeshidan pseudo-versiya)
                git tag v0.1.0
                go install . && salom -version     # salom v0.1.0 (go1.26.0)
                echo "// x" >> main.go
                go install . && salom -version     # salom v0.1.0+dirty (go1.26.0)
                go version -m $(which salom) | grep vcs
                # build	vcs=git
                # build	vcs.revision=...
                # build	vcs.time=...
                # build	vcs.modified=true
              `}
            />
          }
        >
          <p>
            Darsdagi <code>salom</code> vositasini yarating, git repozitoriy qiling va <code>go install .</code> bilan
            o'rnating. Teg qo'ymasdan, <code>v0.1.0</code> tegi bilan va saqlanmagan o'zgarish bilan{" "}
            <code>salom -version</code> natijalarini solishtiring. <code>go version -m</code> da qaysi <code>vcs.*</code>{" "}
            qatorlari bor?
          </p>
        </Exercise>

        <Exercise
          title="Loyiha vositalarini go.mod ga ko'chirish"
          level="o'rta"
          solution={
            <div className="space-y-2 text-sm">
              <CodeBlock
                lang="bash"
                code={`
                  go get -tool golang.org/x/tools/cmd/stringer@v0.28.0
                  # color.go: //go:generate go tool stringer -type=Color
                  go generate ./...
                  go run .                  # Green Blue

                  # yangi klon / CI:
                  git clone ... && cd proj
                  go generate ./...         # stringer avtomatik yig'iladi, PATH shart emas

                  # vositani yangilash va olib tashlash:
                  go get -tool golang.org/x/tools/cmd/stringer@latest
                  go get -tool golang.org/x/tools/cmd/stringer@none
                `}
              />
              <p>
                Endi vosita versiyasi kod bilan birga commit qilinadi va code review'da ko'rinadi. GOBIN'dagi global
                nusxa loyihaga ta'sir qilmaydi.
              </p>
            </div>
          }
        >
          <p>
            Darsdagi <code>color.go</code> bilan yangi modul yarating. <code>stringer</code> ni GOBIN'ga emas,{" "}
            <code>tool</code> direktivasi orqali qo'shing va <code>go generate</code> ni ishlating. Keyin vositani qanday
            yangilash va loyihadan olib tashlashni toping (maslahat: <code>go help get</code>).
          </p>
        </Exercise>
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "GOBIN — go install dasturlarni yozadigan papka. Bo'sh bo'lsa (standart) — GOPATH ro'yxatining birinchi elementi + /bin, ya'ni ~/go/bin.",
            "go install PATH'ni o'zgartirmaydi: $(go env GOPATH)/bin (yoki GOBIN) ni PATH'ga o'zingiz qo'shing. Tartib muhim — which -a bilan soyalarni tekshiring.",
            "Faqat package main o'rnatiladi. Nom — import yo'lining oxirgi elementi (/vN tashlanadi), Windows'da .exe.",
            "GOBIN absolyut bo'lishi shart. GOBIN o'rnatilgan bo'lsa cross-compile o'rnatib bo'lmaydi — buning uchun go build -o.",
            "go install pkg@version joriy go.mod ni e'tiborsiz qoldiradi, istalgan joydan ishlaydi va replace/exclude li modulni rad etadi. CI'da @latest emas, aniq versiya.",
            "Binary ichida build info bor: go version -m, runtime/debug.ReadBuildInfo, debug/buildinfo. Go 1.24+ lokal build versiyani git tegidan oladi (+dirty).",
            "Loyiha vositalari uchun Go 1.24+ tool direktivasi: go get -tool, go tool <nom>, go install tool. Global GOBIN — shaxsiy vositalar uchun.",
          ]}
        />
      </Section>
    </>
  );
}
