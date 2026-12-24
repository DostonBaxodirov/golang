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
import { EnvLayers } from "@/components/viz/1-7-env-layers";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.7",
  summary:
    "go env — Go muhitining yagona haqiqat manbai: o'zgaruvchilarni o'qish (-json, -changed), doimiy sozlash (-w, -u), to'rt qatlamli ustuvorlik (OS muhit → go env -w fayli → $GOROOT/go.env → ichki standart), muhim o'zgaruvchilar guruhlari va go'ni “buzib qo'yadigan” sozlamalardan qanday tiklanish.",
  level: "boshlang'ich",
  minutes: 35,
  prerequisites: ["1-4", "1-5", "1-6"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          Oldingi uch darsda GOROOT, GOPATH va GOBIN ni o'rgandik va har safar bitta buyruqqa qaytdik:{" "}
          <code>go env</code>. Bu tasodif emas. Go'ning xatti-harakatini o'nlab o'zgaruvchilar boshqaradi: modullar qayerdan
          yuklanadi, qaysi platforma uchun build qilinadi, cgo yoqilganmi, qaysi toolchain ishlaydi. Ularning qiymati
          uch-to'rt joydan kelishi mumkin. <code>go env</code> — <strong>go buyrug'i aynan nimani ko'rayotganini</strong>{" "}
          ko'rsatadigan yagona ishonchli manba.
        </p>
        <p>Real holatlar:</p>
        <ul>
          <li>
            Kompaniyada ichki modullar yuklanmayapti: <code>410 Gone</code> yoki <code>terminal prompts disabled</code>.
            Javob <code>GOPRIVATE</code> va <code>GOPROXY</code> da.
          </li>
          <li>
            Hamkasbingizda build ishlaydi, sizda yo'q. Ikkalangiz <code>go env -changed</code> ni solishtirsangiz, farq bir
            daqiqada topiladi.
          </li>
          <li>
            Birov “tezlashtirish uchun” <code>go env -w GOFLAGS=...</code> qilgan va endi <code>go version</code> ham
            ishlamaydi.
          </li>
          <li>
            <code>export GOPROXY=...</code> ni <code>.bashrc</code> ga yozgansiz, keyin <code>go env -w</code> bilan
            o'zgartirdingiz, lekin hech narsa o'zgarmadi. Nega?
          </li>
        </ul>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <code>go env</code> ni barcha rejimlarida ishlata olasiz: o'qish, <code>-json</code>, <code>-changed</code>,{" "}
              <code>-w</code>, <code>-u</code>;
            </li>
            <li>qiymat qaysi qatlamdan kelayotganini aniqlaysiz va ustuvorlik tartibini tushuntira olasiz;</li>
            <li>muhim o'zgaruvchilar guruhlarini bilasiz va qaysilarini o'zgartirib bo'lmasligini tushunasiz;</li>
            <li>noto'g'ri sozlama bilan “o'lgan” go buyrug'ini tiklay olasiz;</li>
            <li>dastur va skriptlarda Go muhiti ma'lumotini to'g'ri olasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Telefon sozlamalari">
          <p>Smartfon ekranining yorqinligi bir nechta joydan boshqariladi:</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <strong>Hozirgina surgan slayderingiz</strong> — eng kuchli, lekin faqat shu payt uchun. Bu{" "}
              <em>OS muhit o'zgaruvchisi</em>: <code>GOPROXY=direct go build</code>.
            </li>
            <li>
              <strong>Sozlamalarda saqlangan qiymat</strong> — telefon qayta yoqilganda ham qoladi. Bu{" "}
              <code>go env -w</code> fayli.
            </li>
            <li>
              <strong>Zavod sozlamalari</strong> — hech narsa tanlamagan bo'lsangiz ishlaydi, “sozlamalarni tiklash”
              shunga qaytaradi. Bu <code>$GOROOT/go.env</code> va Go'ning ichki standartlari.
            </li>
          </ol>
          <p>
            <code>go env</code> esa “Telefon haqida” sahifasi: u slayder qayerda turganini emas, telefon{" "}
            <strong>hozir aynan qaysi yorqinlikni ishlatayotganini</strong> ko'rsatadi. Sozlamalarda bir narsa yozib,
            slayderni boshqa joyda qoldirgan bo'lsangiz, aynan shu sahifa haqiqatni aytadi.
          </p>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="nazariya" title="go env: o'qish">
        <h3>Barcha o'zgaruvchilar</h3>
        <p>
          Argumentsiz <code>go env</code> barcha o'zgaruvchilarni shell formatida chiqaradi (Go 1.26, linux/amd64 da 46 ta):
        </p>
        <Terminal
          title="go env"
          lines={[
            {
              cmd: "go env | head -8",
              out: "AR='ar'\nCC='gcc'\nCGO_CFLAGS='-O2 -g'\nCGO_CPPFLAGS=''\nCGO_CXXFLAGS='-O2 -g'\nCGO_ENABLED='1'\nCGO_FFLAGS='-O2 -g'\nCGO_LDFLAGS='-O2 -g'",
            },
            { cmd: "go env | wc -l", out: "46" },
          ]}
        />
        <p>
          Format shell uchun mo'ljallangan: <code>eval "$(go env)"</code> barcha qiymatlarni joriy shell'ga yuklaydi.
          Windows <code>cmd</code> da esa format <code>set GOOS=windows</code> ko'rinishida.
        </p>

        <h3>Bitta yoki bir nechta o'zgaruvchi</h3>
        <Terminal
          title="nomi bilan"
          lines={[
            { cmd: "go env GOOS GOARCH GOVERSION", out: "linux\namd64\ngo1.26.0" },
            { cmd: "go env GOPROXI GOOS        # imlo xatosi!", out: "\nlinux" },
          ]}
        />
        <p>
          Nom bilan so'ralganda faqat qiymat chiqadi, har biri alohida qatorda. Ikkinchi buyruqqa e'tibor bering:
          noma'lum nom <strong>xato bermaydi</strong>, shunchaki bo'sh qator chiqadi. Skriptda <code>GOPROXI</code> deb
          yozib qo'ysangiz, “proxy o'rnatilmagan” degan noto'g'ri xulosaga kelasiz.
        </p>

        <h3>-json: dasturlar uchun</h3>
        <Terminal
          title="go env -json"
          lines={[{ cmd: "go env -json GOOS GOARCH GOVERSION", out: '{\n\t"GOARCH": "amd64",\n\t"GOOS": "linux",\n\t"GOVERSION": "go1.26.0"\n}' }]}
        />
        <p>
          Skript va dasturlarda doim <code>-json</code> ishlating: qo'shtirnoq, bo'sh joy va maxsus belgilar bilan
          muammo bo'lmaydi, bir chaqiruvda bir nechta qiymat olinadi.
        </p>

        <h3>-changed: nima o'zgartirilgan? (Go 1.23+)</h3>
        <Terminal
          title="faqat standartdan farq qiladiganlar"
          lines={[
            { cmd: "go env -changed", out: "GOFLAGS='-mod=readonly'\nGOPRIVATE='git.corp.uz'\nGOPROXY='direct'\nCGO_ENABLED='0'" },
            { cmd: "go env -json -changed", out: '{\n\t"CGO_ENABLED": "0",\n\t"GOFLAGS": "-mod=readonly",\n\t"GOPRIVATE": "git.corp.uz",\n\t"GOPROXY": "direct"\n}' },
          ]}
        />
        <p>
          “Mening mashinamda ishlaydi” muammosini hal qilishning eng tez yo'li: ikki mashinada{" "}
          <code>go env -changed</code> natijasini solishtiring. Toza o'rnatilgan Go'da bu buyruq hech narsa chiqarmaydi.
          Issue yoki savol yozganda ham shu natijani qo'shing.
        </p>
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="yozish" title="go env -w va -u: doimiy sozlash">
        <p>
          <code>go env -w</code> (Go 1.13+) qiymatni foydalanuvchining go sozlamalar fayliga yozadi. U har bir{" "}
          <code>go</code> buyrug'ida o'qiladi, shell va IDE'dan qat'i nazar. <code>-u</code> esa qiymatni o'chiradi
          (standartga qaytaradi).
        </p>
        <Terminal
          title="yozish, o'qish, o'chirish"
          lines={[
            { cmd: "go env -w GOPROXY=https://goproxy.io,direct GOPRIVATE=git.corp.uz" },
            { cmd: "go env GOENV", out: "/home/user/.config/go/env" },
            { cmd: "cat $(go env GOENV)", out: "GOPRIVATE=git.corp.uz\nGOPROXY=https://goproxy.io,direct" },
            { cmd: "go env -u GOPRIVATE && cat $(go env GOENV)", out: "GOPROXY=https://goproxy.io,direct" },
          ]}
        />
        <p>
          Fayl joyi <code>os.UserConfigDir()</code> ga bog'liq: Linux'da <code>~/.config/go/env</code> (yoki{" "}
          <code>$XDG_CONFIG_HOME/go/env</code>), macOS'da <code>~/Library/Application Support/go/env</code>, Windows'da{" "}
          <code>%AppData%\go\env</code>. Fayl oddiy <code>KEY=VALUE</code> matn.
        </p>

        <h3>Ustuvorlik: to'rt qatlam</h3>
        <p>
          Bitta o'zgaruvchi to'rt joydan qiymat olishi mumkin. <code>go</code> ularni yuqoridan pastga ko'radi va
          birinchi topilganini ishlatadi. Qatlamlarni yoqib-o'chirib, natijani kuzating:
        </p>
        <EnvLayers />
        <Terminal
          title="real tajriba (Go 1.26)"
          lines={[
            { cmd: "go env -u GOPROXY && go env GOPROXY", out: "https://proxy.golang.org,direct          # 3-qatlam: $GOROOT/go.env" },
            { cmd: "go env -w GOPROXY=https://goproxy.io,direct && go env GOPROXY", out: "https://goproxy.io,direct                # 2-qatlam: go env -w" },
            { cmd: "GOPROXY=direct go env GOPROXY", out: "direct                                   # 1-qatlam: OS muhit" },
            { cmd: "GOPROXY=direct go env -w GOPROXY=off", out: "warning: go env -w GOPROXY=... does not override conflicting OS environment variable" },
          ]}
        />
        <p>
          Oxirgi qatorga e'tibor bering: OS muhitida qiymat bo'lsa, <code>go env -w</code> faylga yozadi, lekin uning
          kuchga kirmasligini ogohlantiradi. Kirish qismidagi “<code>.bashrc</code> dagi export” muammosining javobi
          shu.
        </p>

        <h3>-w nimani tekshiradi, nimani tekshirmaydi</h3>
        <Compare
          head={["Buyruq", "Natija (Go 1.26)"]}
          rows={[
            [<code key="a">go env -w GOPROXI=x</code>, "go: unknown go command variable GOPROXI"],
            [<code key="b">go env -w GOMOD=x</code>, "go: GOMOD cannot be modified"],
            [<code key="c">go env -w GOENV=/x</code>, "go: GOENV can only be set using the OS environment"],
            [<code key="d">go env -w GOPATH=rel</code>, "go: GOPATH entry is relative; must be absolute path"],
            [<code key="e">go env -w GOOS=plan10</code>, "go: unsupported GOOS/GOARCH pair plan10/amd64"],
            [<code key="f">go env -w GOBIN=bin</code>, "✓ qabul qilindi — xato keyingi go install da (1.6 dars)"],
            [<code key="g">go env -w GOFLAGS=mod=mod</code>, "✓ qabul qilindi — endi deyarli hech bir go buyrug'i ishlamaydi!"],
            [<code key="h">go env -w GOROOT=/x</code>, "✓ qabul qilindi — endi go env ham ishlamaydi!"],
          ]}
        />
        <p>
          Oxirgi ikkitasi “Keng tarqalgan xatolar” bo'limida, tiklash usuli bilan. Umumiy qoida: <code>go env -w</code>{" "}
          — doimiy o'zgarish, uni ishlatishdan oldin bir marta <code>GOPROXY=... go build</code> kabi bir martalik
          muhit o'zgaruvchisi bilan sinab ko'ring.
        </p>
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="guruhlar" title="O'zgaruvchilar xaritasi">
        <p>
          46 ta o'zgaruvchini yodlash shart emas. Ularni vazifasiga qarab guruhlang, qolganini{" "}
          <code>go help environment</code> dan topasiz:
        </p>
        <Compare
          head={["Guruh", "O'zgaruvchilar", "Qayerda o'rganamiz"]}
          rows={[
            ["Joylashuv", "GOROOT, GOPATH, GOBIN, GOCACHE, GOMODCACHE, GOTMPDIR, GOENV", "1.4–1.6, shu dars"],
            ["Maqsad platforma", "GOOS, GOARCH, GOAMD64 / GOARM64 …, GOEXE", "Cross-compilation (23-bo'lim)"],
            ["Modullar va tarmoq", "GOPROXY, GOSUMDB, GOPRIVATE, GONOPROXY, GONOSUMDB, GOINSECURE, GOVCS, GOAUTH, GOWORK, GO111MODULE", "Modullar (9-bo'lim)"],
            ["Build xatti-harakati", "GOFLAGS, GOTOOLCHAIN, GOEXPERIMENT, GODEBUG, GOFIPS140", "1.2, 1.3, keyingi bo'limlar"],
            ["cgo", "CGO_ENABLED, CC, CXX, CGO_CFLAGS, CGO_LDFLAGS, PKG_CONFIG …", "cgo bo'limi"],
            ["Telemetriya", "GOTELEMETRY, GOTELEMETRYDIR", "go telemetry (Go 1.23+)"],
            ["Faqat o'qish uchun", "GOVERSION, GOMOD, GOTOOLDIR, GOHOSTOS, GOHOSTARCH, GOGCCFLAGS", "Diagnostika"],
          ]}
        />
        <h3>Hisoblangan o'zgaruvchilar</h3>
        <p>Ba'zi qiymatlarni hech kim sozlamaydi: <code>go</code> ularni har safar vaziyatdan hisoblaydi.</p>
        <Terminal
          title="GOMOD — qaysi go.mod ishlatilmoqda"
          lines={[
            { cmd: "cd /tmp && go env GOMOD", out: "/dev/null" },
            { cmd: "cd ~/code/m/sub && go env GOMOD", out: "/home/user/code/m/go.mod" },
            { cmd: "GO111MODULE=off go env GOMOD", out: "" },
          ]}
        />
        <p>
          Uch xil ma'no: <code>/dev/null</code> (Windows'da <code>NUL</code>) — modul rejimi, lekin go.mod topilmadi;
          yo'l — topilgan go.mod (ota papkalardan qidiriladi); bo'sh — GOPATH rejimi.{" "}
          <code>GOPRIVATE</code> ham hisoblashga misol: <code>GONOPROXY</code> va <code>GONOSUMDB</code> o'rnatilmagan
          bo'lsa, ular GOPRIVATE qiymatini oladi. Yana bir kuzatuv: Go 1.27 <code>go env</code> ro'yxatiga{" "}
          <code>GOPACKAGESDRIVER</code> ni qo'shgan (47 ta).
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Kod misollari">
        <h3>1. Go muhitini struct'ga o'qish</h3>
        <p>
          <code>-json</code> natijasini to'g'ridan-to'g'ri struct'ga o'qish mumkin: maydon nomi o'zgaruvchi nomi bilan
          bir xil bo'lsa, <code>encoding/json</code> uni o'zi moslaydi (struct va JSON keyingi bo'limlarda).
        </p>
        <CodeBlock
          title="goinfo/main.go"
          highlight={[22, 23, 37, 40]}
          code={`
            package main

            import (
                "encoding/json"
                "fmt"
                "os"
                "os/exec"
            )

            // GoEnv — bizga kerakli go env o'zgaruvchilari. Maydon nomi = o'zgaruvchi nomi.
            type GoEnv struct {
                GOVERSION   string
                GOOS        string
                GOARCH      string
                GOROOT      string
                GOPATH      string
                GOMOD       string
                CGO_ENABLED string
            }

            func main() {
                out, err := exec.Command("go", "env", "-json",
                    "GOVERSION", "GOOS", "GOARCH", "GOROOT", "GOPATH", "GOMOD", "CGO_ENABLED").Output()
                if err != nil {
                    fmt.Fprintln(os.Stderr, "go env:", err)
                    os.Exit(1)
                }
                var env GoEnv
                if err := json.Unmarshal(out, &env); err != nil {
                    fmt.Fprintln(os.Stderr, err)
                    os.Exit(1)
                }

                fmt.Printf("%s %s/%s, cgo=%s\\n", env.GOVERSION, env.GOOS, env.GOARCH, env.CGO_ENABLED)
                fmt.Println("GOROOT:", env.GOROOT)
                fmt.Println("GOPATH:", env.GOPATH)
                switch env.GOMOD {
                case "":
                    fmt.Println("rejim: GOPATH (GO111MODULE=off)")
                case os.DevNull:
                    fmt.Println("rejim: modul, lekin go.mod topilmadi")
                default:
                    fmt.Println("rejim: modul →", env.GOMOD)
                }
            }
          `}
          output={`$ cd ~/code/goinfo && goinfo
go1.26.0 linux/amd64, cgo=1
GOROOT: /usr/local/go
GOPATH: /home/user/go
rejim: modul → /home/user/code/goinfo/go.mod

$ cd /tmp && goinfo
go1.26.0 linux/amd64, cgo=1
GOROOT: /usr/local/go
GOPATH: /home/user/go
rejim: modul, lekin go.mod topilmadi

$ GOARCH=arm64 CGO_ENABLED=0 GO111MODULE=off goinfo
go1.26.0 linux/arm64, cgo=0
GOROOT: /usr/local/go
GOPATH: /home/user/go
rejim: GOPATH (GO111MODULE=off)`}
        />
        <p>
          Uchinchi natija muhim: dastur o'zi <code>GOARCH</code> ni o'qimaydi, lekin u ishga tushirgan <code>go env</code>{" "}
          muhitni meros oladi. <code>os.DevNull</code> konstantasi <code>/dev/null</code> ni Linux'da, <code>NUL</code>{" "}
          ni Windows'da beradi, shuning uchun kod ikkala tizimda to'g'ri ishlaydi.
        </p>

        <h3>2. goenv-why: sozlama qayerdan kelyapti?</h3>
        <p>
          <code>go env</code> qiymatni ko'rsatadi, lekin <em>manbasini</em> ko'rsatmaydi. Bu vosita{" "}
          <code>-changed</code> ro'yxatini qatlamlar bilan solishtiradi va har bir qiymat qayerdan kelganini aytadi:
        </p>
        <CodeBlock
          title="goenv-why/main.go"
          highlight={[57, 67, 69, 72]}
          code={`
            // goenv-why — har bir o'zgartirilgan go sozlamasi QAYERDAN kelganini ko'rsatadi:
            // OS muhit o'zgaruvchisi, go env -w fayli yoki $GOROOT/go.env.
            package main

            import (
                "bufio"
                "encoding/json"
                "fmt"
                "maps"
                "os"
                "os/exec"
                "path/filepath"
                "slices"
                "strings"
            )

            // goEnv — go env -json natijasini map'ga o'qiydi.
            func goEnv(args ...string) (map[string]string, error) {
                out, err := exec.Command("go", append([]string{"env", "-json"}, args...)...).Output()
                if err != nil {
                    return nil, err
                }
                m := map[string]string{}
                return m, json.Unmarshal(out, &m)
            }

            // readEnvFile — KEY=VALUE qatorlaridan iborat faylni o'qiydi (go env -w fayli, go.env).
            func readEnvFile(path string) map[string]string {
                m := map[string]string{}
                f, err := os.Open(path)
                if err != nil {
                    return m // fayl yo'q — bo'sh qatlam
                }
                defer f.Close()
                sc := bufio.NewScanner(f)
                for sc.Scan() {
                    line := strings.TrimSpace(sc.Text())
                    if line == "" || strings.HasPrefix(line, "#") {
                        continue
                    }
                    if k, v, ok := strings.Cut(line, "="); ok {
                        m[k] = v
                    }
                }
                return m
            }

            func main() {
                all, err := goEnv("GOENV", "GOROOT")
                if err != nil {
                    fmt.Fprintln(os.Stderr, "go env:", err)
                    os.Exit(1)
                }
                userFile := readEnvFile(all["GOENV"])
                rootFile := readEnvFile(filepath.Join(all["GOROOT"], "go.env"))

                changed, err := goEnv("-changed") // standartdan farq qiladiganlar
                if err != nil {
                    fmt.Fprintln(os.Stderr, "go env -changed:", err)
                    os.Exit(1)
                }
                keys := slices.Sorted(maps.Keys(changed))

                fmt.Println("GOENV fayli:", all["GOENV"])
                for _, k := range keys {
                    var src string
                    if os.Getenv(k) != "" { // bo'sh qiymat go uchun "o'rnatilmagan" bilan teng
                        src = "OS muhit o'zgaruvchisi"
                        if _, alsoFile := userFile[k]; alsoFile {
                            src += " (go env -w qiymatini bosib turibdi!)"
                        }
                    } else if _, ok := userFile[k]; ok {
                        src = "go env -w"
                    } else {
                        src = "hisoblangan (boshqa sozlamadan kelib chiqqan)"
                    }
                    fmt.Printf("  %-12s = %-28q ← %s\\n", k, changed[k], src)
                }

                // go.env standartlari: hech kim o'zgartirmagan bo'lsa shu qiymatlar ishlaydi
                fmt.Println("$GOROOT/go.env standartlari:")
                for _, k := range slices.Sorted(maps.Keys(rootFile)) {
                    fmt.Printf("  %-12s = %s\\n", k, rootFile[k])
                }
            }
          `}
          output={`$ go env -w GOPRIVATE=git.corp.uz GOPROXY=https://goproxy.io,direct GOFLAGS=-mod=readonly
$ GOPROXY=direct CGO_ENABLED=0 goenv-why
GOENV fayli: /home/user/.config/go/env
  CGO_ENABLED  = "0"                          ← OS muhit o'zgaruvchisi
  GOFLAGS      = "-mod=readonly"              ← go env -w
  GOPRIVATE    = "git.corp.uz"                ← go env -w
  GOPROXY      = "direct"                     ← OS muhit o'zgaruvchisi (go env -w qiymatini bosib turibdi!)
$GOROOT/go.env standartlari:
  GOPROXY      = https://proxy.golang.org,direct
  GOSUMDB      = sum.golang.org
  GOTOOLCHAIN  = auto`}
        />
        <p>
          <code>GOPROXY</code> qatori kirish qismidagi muammoni aniq ko'rsatadi: faylda bitta qiymat, ishlayotgani esa
          boshqa. <code>go env -w</code> qilinganda chiqadigan ogohlantirishni o'tkazib yuborgan bo'lsangiz, bu vosita
          uni keyin ham topadi.
        </p>

        <h3>3. Jamoa va CI uchun sozlash</h3>
        <p>Korporativ muhitda odatiy sozlama — bir marta, har bir dasturchi mashinasida:</p>
        <CodeBlock
          lang="bash"
          title="setup-go-env.sh"
          code={`
            #!/usr/bin/env bash
            set -euo pipefail

            # Ichki modullar: proxy va checksum database'ga yuborilmaydi, to'g'ridan-to'g'ri git'dan olinadi
            go env -w GOPRIVATE='git.corp.uz,github.com/mycorp/*'

            # Ichki proxy (masalan Athens yoki Artifactory) — birinchi, keyin rasmiy proxy
            go env -w GOPROXY='https://goproxy.corp.uz,https://proxy.golang.org,direct'

            echo "O'zgartirilgan sozlamalar:"
            go env -changed
          `}
        />
        <p>
          CI'da esa <code>go env -w</code> emas, <strong>muhit o'zgaruvchilari</strong> ishlatiladi: ular pipeline faylida
          ko'rinadi, code review'dan o'tadi va keyingi job'ga “oqib” o'tmaydi:
        </p>
        <CodeBlock
          lang="yaml"
          title=".github/workflows/ci.yml (parcha)"
          code={`
            env:
              GOTOOLCHAIN: local          # go.mod talab qilsa ham toolchain yuklab olinmasin
              GOFLAGS: -mod=readonly      # go.mod ni build paytida o'zgartirishga yo'l qo'ymaslik
              GOPRIVATE: github.com/mycorp/*
            steps:
              - uses: actions/checkout@v4
              - uses: actions/setup-go@v5
                with:
                  go-version-file: go.mod
              - run: go env -changed      # log'da muhitni qayd etish — keyin debug uchun oltin
              - run: go test ./...
          `}
        />
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="go buyrug'i sozlamani qanday o'qiydi">
          <p>
            Har bir <code>go</code> chaqiruvi boshida <code>cmd/go/internal/cfg</code> paketi sozlamalarni yig'adi. Har bir
            o'zgaruvchi uchun qidirish tartibi:
          </p>
          <CodeBlock
            title="soddalashtirilgan mantiq"
            code={`
              func Getenv(key string) string {
                  if v := os.Getenv(key); v != "" { // 1. OS muhit (bo'sh qiymat = o'rnatilmagan!)
                      return v
                  }
                  if v, ok := userGoEnvFile[key]; ok { // 2. GOENV fayli (GOENV=off bo'lsa o'qilmaydi)
                      return v
                  }
                  return gorootGoEnv[key] // 3. $GOROOT/go.env; bo'lmasa chaqiruvchi o'z standartini oladi
              }
            `}
          />
          <p>
            Bu yerdan uchta nozik oqibat chiqadi. <strong>Birinchi:</strong> GOROOT topilmasa,{" "}
            <code>$GOROOT/go.env</code> ni ham o'qib bo'lmaydi. Shuning uchun <code>go env -w GOROOT=/x</code> dan keyin{" "}
            <code>go env -u</code> ham ishlamaydi: GOROOT'ni aniqlash bosqichida yiqiladi. <strong>Ikkinchi:</strong>{" "}
            <code>GOENV</code> o'zi faylda saqlanmaydi (tovuq va tuxum muammosi: faylni topish uchun uning joyi oldindan
            ma'lum bo'lishi kerak). <strong>Uchinchi:</strong> <code>GOFLAGS</code> har bir buyruqning bayroqlarini parse
            qilishdan oldin qo'shiladi. Noto'g'ri qiymat deyarli barcha buyruqlarni yiqitadi, faqat <code>go env</code>{" "}
            ataylab bundan himoyalangan, aks holda xatoni tuzatishning iloji bo'lmasdi.
          </p>
          <p>
            <strong>go.env nega paydo bo'ldi?</strong> Go 1.21 gacha <code>GOPROXY</code> va <code>GOSUMDB</code> ning
            standart qiymatlari <code>go</code> binary'siga “qattiq” yozilgan edi. Linux distributivlari ularni o'zgartirish
            uchun Go'ni patch qilishga majbur bo'lardi. <code>$GOROOT/go.env</code> bu standartlarni oddiy faylga chiqardi:
            endi distributiv yoki korporativ Go yig'ilmasi faqat shu faylni almashtiradi.
          </p>
        </Callout>
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "🩺", title: "Diagnostika", body: "“Mening mashinamda ishlaydi” — ikki tomonda go env -changed va go version. Issue shablonlarida ham shu so'raladi." },
            { icon: "🏢", title: "Korporativ modullar", body: "GOPRIVATE, GOPROXY, GONOSUMDB, GOAUTH — ichki git serverdagi modullarni proxy va sumdb'ga oshkor qilmasdan yuklash." },
            { icon: "🧰", title: "Vositalar", body: "gopls, golangci-lint, IDE'lar go env -json orqali GOROOT, GOMOD, GOFLAGS ni oladi. O'z vositangizda ham shunday qiling." },
            { icon: "🤖", title: "CI/CD", body: "Muhitni muhit o'zgaruvchilari bilan aniq belgilash (GOTOOLCHAIN=local, GOFLAGS=-mod=readonly) va go env -changed ni log'ga yozish." },
            { icon: "🌍", title: "Cross-compilation", body: "go env GOOS GOARCH GOEXE — skriptlarda chiqish fayli nomini to'g'ri yasash (app vs app.exe)." },
            { icon: "🧪", title: "Toza muhitda takrorlash", body: "GOENV=off yoki HOME=$(mktemp -d) bilan foydalanuvchi sozlamalarisiz ishga tushirib, muammo sozlamadami yoki kodda ekanini aniqlash." },
          ]}
        />
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>Shaxsiy doimiy sozlama — go env -w, shell emas</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`# ~/.bashrc\nexport GOPRIVATE=git.corp.uz\n# IDE GUI'dan ishga tushsa bu qiymatni ko'rmaydi`} />}
          good={<CodeBlock lang="bash" code={`go env -w GOPRIVATE=git.corp.uz\n# terminal, IDE, cron — hammasi bir xil qiymatni ko'radi`} />}
        />
        <p>
          <code>.bashrc</code> faqat interaktiv shell'ga ta'sir qiladi. Dock'dan ochilgan IDE, systemd yoki cron uni o'qimaydi.{" "}
          <code>go env -w</code> fayli esa har bir <code>go</code> chaqiruvida o'qiladi. Bir joyda saqlang: ham{" "}
          <code>export</code>, ham <code>-w</code> bo'lsa, export doim yutadi va chalkashlik boshlanadi.
        </p>

        <h3>CI va Docker — muhit o'zgaruvchisi, go env -w emas</h3>
        <DoDont
          bad={<CodeBlock lang="dockerfile" code={`RUN go env -w GOFLAGS=-mod=vendor\n# image ichidagi yashirin fayl, Dockerfile'ni o'qigan odam keyin topolmaydi`} />}
          good={<CodeBlock lang="dockerfile" code={`ENV GOFLAGS=-mod=vendor\n# docker inspect da ko'rinadi, docker run -e bilan o'zgartiriladi`} />}
        />

        <h3>Skriptlarda — -json va aniq nomlar</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`GOPATH=$(go env | grep GOPATH | cut -d"'" -f2)`} />}
          good={<CodeBlock lang="bash" code={`GOPATH=$(go env GOPATH)\n# Go dasturida: go env -json GOPATH GOMODCACHE`} />}
        />

        <h3>Xavfli o'zgaruvchilarni -w bilan yozmang</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`go env -w GOROOT=/usr/local/go1.25\ngo env -w GOFLAGS=mod=mod`} />}
          good={<CodeBlock lang="bash" code={`# GOROOT: hech qachon (1.4 dars)\n# GOFLAGS: avval bir martalik sinab ko'ring\nGOFLAGS=-mod=mod go build ./... && go env -w GOFLAGS=-mod=mod`} />}
        />
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. go env -w GOFLAGS bilan go'ni “o'ldirish”">
          <CodeBlock
            lang="text"
            code={`$ go env -w GOFLAGS=mod=mod        # "-" unutilgan, xato bermaydi
$ go version
go: parsing $GOFLAGS: non-flag "mod=mod"`}
          />
          <p>
            Endi <code>go build</code>, <code>go test</code>, hatto <code>go version</code> ham ishlamaydi. Yagona istisno —{" "}
            <code>go env</code>, va tiklash usuli shu: <code>go env -u GOFLAGS</code>.
          </p>
        </Callout>
        <Callout type="danger" title="2. go env -w GOROOT bilan go'ni “o'ldirish”">
          <CodeBlock
            lang="text"
            code={`$ go env -w GOROOT=/x
$ go env -u GOROOT
go: cannot find GOROOT directory: /x`}
          />
          <p>
            Bu safar <code>go env</code> ham ishlamaydi. Ikki yo'l bor: OS muhit o'zgaruvchisi fayldan ustun turishidan
            foydalanish — <code>GOROOT=/usr/local/go go env -u GOROOT</code>, yoki <code>~/.config/go/env</code> faylidan
            qatorni qo'lda o'chirish.
          </p>
        </Callout>
        <Callout type="warning" title="3. go env -w ishlamayapti">
          <p>
            Qiymat faylga yozildi, lekin <code>go env</code> eskisini ko'rsatadi. Sabab deyarli har doim OS muhitida xuddi
            shu o'zgaruvchi borligi (<code>.bashrc</code>, <code>/etc/environment</code>, IDE sozlamasi, Docker{" "}
            <code>ENV</code>). Go ogohlantiradi (<code>does not override conflicting OS environment variable</code>),
            lekin ogohlantirishni o'tkazib yuborish oson. Tekshirish: <code>env | grep ^GO</code>.
          </p>
        </Callout>
        <Callout type="warning" title="4. Bo'sh qiymat bilan “o'chirib” bo'lmaydi">
          <p>
            <code>go</code> uchun bo'sh muhit o'zgaruvchisi <strong>o'rnatilmagan</strong> bilan bir xil. Shuning uchun{" "}
            <code>go env -w GOFLAGS=-mod=vendor</code> dan keyin <code>GOFLAGS= go build</code> fayldagi qiymatni bekor
            qilmaydi: <code>go</code> bo'sh qiymatni o'tkazib yuborib, keyingi qatlamga (faylga) o'tadi.
          </p>
          <CodeBlock lang="text" code={`$ go env -w GOPROXY=direct\n$ GOPROXY= go env GOPROXY\ndirect`} />
          <p>
            Vaqtincha bekor qilish uchun aniq qiymat bering (<code>GOFLAGS=-mod=mod</code>) yoki butun faylni o'chiring (
            <code>GOENV=off</code>). Xuddi shunday, imlo xatoli nom (<code>go env GOPROXI</code>) xatosiz bo'sh qator
            qaytaradi: skriptlarda nomlarni tekshiring.
          </p>
        </Callout>
        <Callout type="warning" title="5. go env ni bir martalik parse qilish">
          <p>
            <code>go env</code> ning shell formati OS'ga bog'liq (Unix'da <code>KEY='value'</code>, Windows'da{" "}
            <code>set KEY=value</code>) va qiymatlarda qo'shtirnoq bo'lishi mumkin. <code>grep</code> va <code>cut</code>{" "}
            bilan parse qilish bir kun albatta sinadi. Dasturda <code>-json</code>, skriptda <code>go env NOM</code>.
          </p>
        </Callout>
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <Compare
          head={["", "Go", "Node.js (npm)", "Python (pip)", "Rust (cargo)"]}
          rows={[
            ["Hamma sozlamani ko'rish", "go env", "npm config list -l", "pip config list", "cargo config get (unstable)"],
            ["Doimiy yozish", "go env -w K=V", "npm config set k v", "pip config set k v", "~/.cargo/config.toml ni tahrirlash"],
            ["Fayl", "~/.config/go/env", "~/.npmrc", "~/.config/pip/pip.conf", "~/.cargo/config.toml"],
            ["Loyiha darajasida", "Yo'q (faqat go.mod: go, toolchain, godebug)", ".npmrc loyihada", "pip.conf / venv", ".cargo/config.toml loyihada"],
            ["Muhit o'zgaruvchisi ustunmi", "Ha", "Ha (npm_config_*)", "Ha (PIP_*)", "Ha (CARGO_*)"],
          ]}
        />
        <p>
          Go'da ataylab <strong>loyiha darajasidagi sozlama fayli yo'q</strong>: loyiha xatti-harakati faqat{" "}
          <code>go.mod</code> orqali belgilanadi va u hamma uchun bir xil. Shaxsiy sozlamalar (proxy, kesh joyi)
          loyihaga aralashmaydi.
        </p>
      </Section>

      {/* 12 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "go env qiymatlari qayerdan keladi va ustuvorlik qanday?",
              a: (
                <p>
                  To'rt qatlam, yuqoridan pastga: (1) OS muhit o'zgaruvchisi; (2) <code>go env -w</code> yozadigan
                  foydalanuvchi fayli (<code>go env GOENV</code>, Linux'da <code>~/.config/go/env</code>); (3){" "}
                  <code>$GOROOT/go.env</code> — distributiv standartlari (GOPROXY, GOSUMDB, GOTOOLCHAIN); (4) go
                  buyrug'ining ichki standarti yoki hisoblangan qiymat (masalan GOPATH=$HOME/go). Birinchi topilgani
                  ishlatiladi. Shuning uchun export qilingan o'zgaruvchi <code>go env -w</code> ni bosib o'tadi.
                </p>
              ),
            },
            {
              q: "Hamkasbingizda build ishlaydi, sizda yo'q. go env bilan qanday tekshirasiz?",
              a: (
                <p>
                  Ikki tomonda <code>go version</code> va <code>go env -changed</code> (Go 1.23+) — faqat standartdan farq
                  qiladigan sozlamalar chiqadi, shuning uchun solishtirish oson. Ko'pincha farq GOFLAGS, GOPROXY/GOPRIVATE,
                  CGO_ENABLED yoki GOTOOLCHAIN da bo'ladi. Muammo sozlamada ekanini tasdiqlash uchun{" "}
                  <code>GOENV=off</code> bilan toza muhitda ishga tushirib ko'raman.
                </p>
              ),
            },
            {
              q: "Qaysi o'zgaruvchilarni go env -w bilan o'zgartirib bo'lmaydi va nega?",
              a: (
                <p>
                  Hisoblangan, faqat o'qish uchun o'zgaruvchilar: GOVERSION, GOMOD, GOTOOLDIR, GOHOSTOS, GOHOSTARCH, GOEXE,
                  GOGCCFLAGS — ular vaziyatdan aniqlanadi (<code>cannot be modified</code>). GOENV esa faqat OS muhitidan
                  o'rnatiladi, chunki faylning o'z joyini fayl ichida saqlab bo'lmaydi. Noma'lum nomlar ham rad etiladi
                  (<code>unknown go command variable</code>).
                </p>
              ),
            },
            {
              q: "Shaxsiy mashinada va CI'da Go sozlamasini qanday berish kerak?",
              a: (
                <p>
                  Shaxsiy mashinada doimiy narsalar (GOPRIVATE, korporativ GOPROXY) uchun <code>go env -w</code> — u
                  terminal, IDE va boshqa jarayonlar uchun bir xil ishlaydi. CI va Docker'da muhit o'zgaruvchilari (
                  <code>env:</code>, <code>ENV</code>): pipeline faylida ko'rinadi, review qilinadi, yashirin holat qoldirmaydi.
                  Log'ga <code>go env -changed</code> yozib qo'yaman.
                </p>
              ),
            },
            {
              q: "go env -w GOFLAGS=mod=mod qilindi va go version ishlamay qoldi. Nima qilasiz?",
              a: (
                <p>
                  GOFLAGS har bir buyruq bayroqlariga qo'shiladi, <code>mod=mod</code> esa bayroq emas, shuning uchun deyarli
                  barcha buyruqlar parse bosqichida yiqiladi. <code>go env</code> bundan himoyalangan, shuning uchun{" "}
                  <code>go env -u GOFLAGS</code> bilan tiklayman. To'g'ri qiymat <code>-mod=mod</code>. GOROOT bilan
                  shunga o'xshash holatda go env ham ishlamaydi, u yerda <code>GOROOT=... go env -u GOROOT</code> yoki
                  faylni qo'lda tahrirlash kerak.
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
              q: ".bashrc da export GOPROXY=direct bor. Siz go env -w GOPROXY=https://goproxy.io qildingiz. go env GOPROXY nima ko'rsatadi?",
              options: ["https://goproxy.io", "direct", "https://proxy.golang.org,direct", "Xato beradi"],
              answer: 1,
              explain: "OS muhit o'zgaruvchisi go env -w faylidan ustun. go env -w buni ogohlantirish bilan bildiradi.",
            },
            {
              q: "Toza o'rnatilgan Go'da (hech narsa sozlanmagan) GOPROXY standart qiymati qayerdan keladi?",
              options: ["go binary ichidan", "$GOROOT/go.env faylidan", "~/.config/go/env dan", "proxy.golang.org dan yuklanadi"],
              answer: 1,
              explain: "Go 1.21 dan beri GOPROXY, GOSUMDB va GOTOOLCHAIN standartlari $GOROOT/go.env faylida.",
            },
            {
              q: "go env GOPROXI (imlo xatosi bilan) nima qiladi?",
              options: ["unknown variable xatosi", "Bo'sh qator chiqaradi, xatosiz", "Eng yaqin nomni (GOPROXY) ko'rsatadi", "Barcha o'zgaruvchilarni chiqaradi"],
              answer: 1,
              explain: "O'qishda noma'lum nom tekshirilmaydi. -w esa tekshiradi: 'unknown go command variable'.",
            },
            {
              q: "Modul tashqarisidagi papkada go env GOMOD nima qaytaradi?",
              options: ["Bo'sh satr", "/dev/null (Windows'da NUL)", "go.mod", "Xato"],
              answer: 1,
              explain: "/dev/null — modul rejimi, lekin go.mod yo'q. Bo'sh satr esa GOPATH rejimi (GO111MODULE=off).",
            },
            {
              q: "Ikki mashina sozlamalarini tez solishtirish uchun eng qulay buyruq?",
              options: ["go env", "go env -changed", "go env -json", "go version -m"],
              answer: 1,
              explain: "-changed (Go 1.23+) faqat standartdan farq qiladigan qiymatlarni chiqaradi. Toza o'rnatishda bo'sh.",
            },
            {
              q: "go env -w GOROOT=/x dan keyin go env -u GOROOT 'cannot find GOROOT directory' deydi. Qanday tiklaysiz?",
              options: [
                "Go'ni qayta o'rnatish shart",
                "GOROOT=/usr/local/go go env -u GOROOT",
                "go clean -cache",
                "GOENV=/x go env -u GOROOT",
              ],
              answer: 1,
              explain: "OS muhit o'zgaruvchisi fayldan ustun, shuning uchun to'g'ri GOROOT bilan go env yana ishlaydi va fayldagi qatorni o'chiradi. Faylni qo'lda tahrirlash ham mumkin.",
            },
          ]}
        />
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="Muhitingizni o'rganing" level="boshlang'ich">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <code>go env -changed</code>. Nima o'zgartirilgan? Har biri qayerdan kelganini taxmin qiling (
              <code>env | grep ^GO</code>, <code>cat $(go env GOENV)</code>).
            </li>
            <li>
              <code>cat $(go env GOROOT)/go.env</code> — standartlarni ko'ring.
            </li>
            <li>
              <code>go env GOMOD</code> ni uch joyda: modul ildizida, uning ichki papkasida va <code>/tmp</code> da.
            </li>
            <li>
              <code>go env -w GOPROXY=direct</code>, keyin <code>GOPROXY=off go env GOPROXY</code>,{" "}
              <code>GOENV=off go env GOPROXY</code>, oxirida <code>go env -u GOPROXY</code>. Har bir natijani qatlamlar bilan
              tushuntiring.
            </li>
            <li>
              <code>go help environment</code> dan <code>GOVCS</code> va <code>GOTMPDIR</code> nima qilishini toping.
            </li>
          </ol>
        </Exercise>

        <Exercise
          title="Xavfsiz tajriba maydoni"
          level="o'rta"
          solution={
            <CodeBlock
              lang="bash"
              code={`
                export HOME=$(mktemp -d)          # yangi, bo'sh foydalanuvchi muhiti (faqat shu shell uchun)
                go env GOENV                      # $HOME/.config/go/env — hali mavjud emas
                go env -changed                   # bo'sh (yoki faqat sizning export'laringiz)

                go env -w GOFLAGS=mod=mod
                go version                        # go: parsing $GOFLAGS: non-flag "mod=mod"
                go env -u GOFLAGS && go version   # tiklandi

                go env -w GOROOT=/x
                go env -u GOROOT                  # go: cannot find GOROOT directory: /x
                GOROOT=$(dirname $(dirname $(readlink -f $(command -v go)))) go env -u GOROOT
                go version                        # tiklandi

                exit                              # shell'ni yopish — haqiqiy HOME ga ta'sir qilmadi
              `}
            />
          }
        >
          <p>
            Haqiqiy sozlamalaringizni buzmasdan, vaqtinchalik <code>HOME</code> bilan yangi shell oching. Unda go'ni
            avval <code>GOFLAGS</code>, keyin <code>GOROOT</code> orqali “buzing” va har ikkalasini Go'ni qayta o'rnatmasdan
            tiklang.
          </p>
        </Exercise>

        <Exercise
          title="go env -changed ni hisobotga aylantiring"
          level="o'rta"
          solution={
            <div className="space-y-2 text-sm">
              <p>
                <code>goenv-why</code> ga <code>go version</code> va tizim ma'lumotini qo'shish kifoya. Asosiy qism:
              </p>
              <CodeBlock
                code={`
                  info, _ := goEnv("GOVERSION", "GOOS", "GOARCH", "GOROOT", "GOENV")
                  fmt.Printf("### Go muhiti\\n%s %s/%s\\nGOROOT=%s\\nGOENV=%s\\n\\n",
                      info["GOVERSION"], info["GOOS"], info["GOARCH"], info["GOROOT"], info["GOENV"])
                  fmt.Println("| O'zgaruvchi | Qiymat | Manba |")
                  fmt.Println("|---|---|---|")
                  for _, k := range keys {
                      fmt.Printf("| %s | \`%s\` | %s |\\n", k, changed[k], source(k))
                  }
                `}
              />
              <p>
                <code>source(k)</code> — darsdagi <code>if/else</code> zanjirini alohida funksiyaga chiqarilgani. Natijani
                GitHub issue'ga to'g'ridan-to'g'ri qo'yish mumkin.
              </p>
            </div>
          }
        >
          <p>
            <code>goenv-why</code> ni o'zgartirib, natijani Markdown jadval ko'rinishida chiqaring: yuqorida Go versiyasi va
            platforma, pastda “O'zgaruvchi | Qiymat | Manba” jadvali. Bu hisobotni bug report'ga qo'shish uchun ishlatish
            mumkin bo'lsin.
          </p>
        </Exercise>
      </Section>

      {/* 15 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "go env — go buyrug'i haqiqatda ko'rayotgan sozlamalarning yagona ishonchli manbai. GOROOT, GOPATH, GOBIN va boshqa hamma narsani shundan so'rang.",
            "O'qish: go env (hammasi, shell formatida), go env NOM… (faqat qiymatlar), -json (dasturlar uchun), -changed (Go 1.23+, faqat o'zgartirilganlar).",
            "Ustuvorlik: OS muhit → go env -w fayli (go env GOENV) → $GOROOT/go.env (Go 1.21+) → ichki standart. Export qilingan o'zgaruvchi go env -w ni bosib o'tadi.",
            "go env -w doimiy yozadi, -u o'chiradi. Hisoblangan o'zgaruvchilarni (GOMOD, GOVERSION, GOTOOLDIR…) va GOENV ni yozib bo'lmaydi.",
            "-w hamma narsani tekshirmaydi: GOFLAGS va GOROOT ga noto'g'ri qiymat go'ni ishlamaydigan qilib qo'yadi. Tiklash: go env -u GOFLAGS; GOROOT=… go env -u GOROOT.",
            "O'qishda noma'lum nom xatosiz bo'sh qator beradi, bo'sh export ham “qiymat” hisoblanadi — skriptlarda ehtiyot bo'ling.",
            "Shaxsiy mashinada — go env -w, CI va Docker'da — muhit o'zgaruvchilari. Diagnostika uchun go env -changed va GOENV=off.",
          ]}
        />
        <p className="mt-4 text-sm text-zinc-400">
          Shu bilan muhit o'zgaruvchilari mavzusi yakunlandi (<Link href="/learn/1-4">GOROOT</Link>,{" "}
          <Link href="/learn/1-5">GOPATH</Link>, <Link href="/learn/1-6">GOBIN</Link>, go env). Keyingi darsdan birinchi Go dasturining
          tuzilishini maydalab o'rganamiz: <Link href="/learn/1-8">package main</Link>.
        </p>
      </Section>
    </>
  );
}
