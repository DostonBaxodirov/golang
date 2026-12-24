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
import { GopathExplorer } from "@/components/viz/1-5-gopath-explorer";
import { ImportResolver } from "@/components/viz/1-5-import-resolver";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.5",
  summary:
    "GOPATH — Go'ning ish maydoni: eski GOPATH rejimi qanday ishlagani va nega modullar bilan almashtirilgani, bugungi ~/go ichida nima saqlanishi (modul keshi, bin, sumdb), keshni boshqarish, CI/Docker'da keshlash va eski loyihalarni modulga o'tkazish.",
  level: "boshlang'ich",
  minutes: 35,
  prerequisites: ["1-4"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          GOPATH — Go tarixida eng ko'p chalkashlik keltirgan tushuncha. 2018-yilgacha Go'da kod yozish uchun avval
          maxsus papka tuzilishini yaratish shart edi va loyihangiz faqat o'sha papka ichida ishlardi:
        </p>
        <CodeBlock lang="text" code={`~/go/src/github.com/ali/hello/main.go   ← faqat shu yerda ishlaydi\n~/projects/hello/main.go                ← "cannot find package"`} />
        <p>
          Bugun bu qoida yo'q: modullar (<code>go.mod</code>) tufayli loyiha istalgan papkada yashaydi. Lekin GOPATH
          yo'qolmadi, faqat vazifasi o'zgardi. Hozir u Go'ning <strong>shaxsiy omborxonasi</strong>: yuklab olingan har bir
          kutubxona, har bir toolchain va <code>go install</code> qilgan har bir vosita shu yerda turadi.
        </p>
        <p>Real hayotda GOPATH bilan bog'liq savollar mana bunday ko'rinadi:</p>
        <ul>
          <li>
            “Diskda joy qolmadi, <code>~/go</code> 6 GB bo'lib ketibdi. O'chirsam bo'ladimi?” <code>rm -rf</code> esa{" "}
            <code>Permission denied</code> deydi.
          </li>
          <li>“gopls o'rnatdim, terminal esa command not found deyapti.”</li>
          <li>“CI har safar barcha bog'liqliklarni qaytadan yuklayapti, build 4 daqiqa ketadi.”</li>
          <li>“Eski loyihada <code>GO111MODULE=off</code> yozilgan, uni qanday modulga o'tkazaman?”</li>
          <li>Intervyuda: “GOPATH rejimi va modul rejimining farqi nima? Nega modullarga o'tildi?”</li>
        </ul>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>GOPATH'ning eski va hozirgi vazifasini farqlaysiz;</li>
            <li>
              <code>~/go</code> ichidagi har bir papka nima uchunligini bilasiz (<code>pkg/mod</code>,{" "}
              <code>cache/download</code>, <code>bin</code>, <code>sumdb</code>);
            </li>
            <li>modul keshini xavfsiz tozalash, ko'chirish va CI'da keshlashni bilasiz;</li>
            <li>import yo'li GOPATH rejimida va modul rejimida qanday hal qilinishini tushuntira olasiz;</li>
            <li>eski GOPATH loyihasini modulga o'tkaza olasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Umumiy kutubxonadan shaxsiy javongacha">
          <p>
            <strong>Eski GOPATH</strong> — butun shaharda bitta kutubxona bo'lishiga o'xshaydi. Har bir kitobning faqat{" "}
            <strong>bitta nusxasi</strong> bor va u qat'iy manzilda turadi: “github.com bo'limi, ali javoni, greet
            kitobi”. Siz kitobni o'z uyingizda o'qiy olmaysiz, faqat kutubxona zalida. Ikki o'quvchi bitta kitobning turli
            nashrini so'rasa, kutubxonachi yordam bera olmaydi: javonda faqat bittasi bor.
          </p>
          <p>
            <strong>Modullar va bugungi GOPATH</strong> — har bir loyihaning o'z <em>buyurtma varag'i</em> (
            <code>go.mod</code>) bor: “greet kitobining 1.2-nashri kerak”. Kitoblar uyingizdagi{" "}
            <strong>omborxonada</strong> (<code>~/go/pkg/mod</code>) saqlanadi va har bir nashr alohida javonda turadi.
            Bir loyiha 1.2-nashrni, boshqasi 1.5-nashrni oladi, hech kim hech kimga xalaqit bermaydi. Omborxona plombalangan
            (faqat o'qish uchun): kitob sahifasiga yozib qo'yolmaysiz.
          </p>
          <p>
            Omborxonani bo'shatib tashlasangiz ham hech narsa yo'qolmaydi: buyurtma varag'i bor, kitoblar keyingi safar
            qaytadan olib kelinadi.
          </p>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="nazariya" title="GOPATH nima?">
        <p>
          <strong>GOPATH</strong> — <code>go</code> buyrug'i sizning nomingizdan fayllar yozadigan papka (yoki papkalar
          ro'yxati). <Link href="/learn/1-4">1.4</Link> darsdagi qoidani eslang:{" "}
          <strong>GOROOT — Go'niki, GOPATH — sizniki</strong>.
        </p>
        <Terminal
          title="GOPATH va undan kelib chiqadigan yo'llar"
          lines={[
            { cmd: "go env GOPATH GOMODCACHE GOBIN", out: "/home/user/go\n/home/user/go/pkg/mod\n" },
            { cmd: "ls ~/go ~/go/pkg", out: "/home/user/go:\nbin  pkg\n\n/home/user/go/pkg:\nmod  sumdb" },
          ]}
        />
        <p>
          <code>GOBIN</code> bo'sh chiqdi, bu normal holat: u o'rnatilmagan bo'lsa, <code>go install</code>{" "}
          <code>$GOPATH/bin</code> ga yozadi (<Link href="/learn/1-6">1.6</Link> darsda batafsil).
        </p>

        <h3>Standart qiymat</h3>
        <p>
          Go 1.8 dan (2017) beri GOPATH'ni sozlash shart emas. U o'rnatilmagan bo'lsa, quyidagicha olinadi:
        </p>
        <Compare
          head={["OS", "Standart GOPATH", "Ro'yxat ajratuvchisi"]}
          rows={[
            ["Linux, macOS", <code key="a">$HOME/go</code>, <code key="b">:</code>],
            ["Windows", <code key="c">%USERPROFILE%\go</code>, <code key="d">;</code>],
          ]}
        />
        <p>
          <code>HOME</code> ham bo'lmasa (masalan, ba'zi systemd servislar yoki minimal CI konteynerlarda), GOPATH bo'sh
          qoladi va modul yuklashga to'g'ri kelganda build to'xtaydi:
        </p>
        <CodeBlock lang="text" code={`go: module cache not found: neither GOMODCACHE nor GOPATH is set`} />

        <h3>Ikki davr: GOPATH rejimi va modul rejimi</h3>
        <p>
          GOPATH'ni tushunish uchun uning tarixini bilish kerak, chunki internetdagi maqolalarning yarmi hali ham eski
          davrdan. Qadamlarni ko'rib chiqing:
        </p>
        <StepPlayer
          title="GOPATH evolyutsiyasi"
          interval={5000}
          steps={[
            {
              title: "2012 · Go 1.0 — GOPATH majburiy",
              body: (
                <>
                  <p>
                    Har bir dasturchi <code>export GOPATH=...</code> qilishi shart edi. Ichida uchta papka:{" "}
                    <code>src/</code> (barcha manba kod), <code>pkg/</code> (kompilyatsiya qilingan <code>.a</code>{" "}
                    kutubxonalar), <code>bin/</code> (dasturlar).
                  </p>
                  <p>
                    Import yo'li = <code>src/</code> dan keyingi papka yo'li. <code>go get github.com/x/y</code> repozitoriyni{" "}
                    <code>$GOPATH/src/github.com/x/y</code> ga klonlardi, har doim eng oxirgi commit'ni.
                  </p>
                </>
              ),
            },
            {
              title: "2017 · Go 1.8 — standart GOPATH",
              body: (
                <p>
                  GOPATH o'rnatilmagan bo'lsa, endi <code>$HOME/go</code> ishlatiladi. Yangi boshlovchilar uchun birinchi
                  to'siq olib tashlandi, lekin “kod faqat <code>src/</code> ichida” qoidasi qoldi.
                </p>
              ),
            },
            {
              title: "2018 · Go 1.10–1.11 — build cache va modullar",
              body: (
                <>
                  <p>
                    Go 1.10 build natijalarini <code>GOCACHE</code> (<code>~/.cache/go-build</code>) ga ko'chirdi:{" "}
                    <code>pkg/</code> dagi <code>.a</code> fayllar keraksiz bo'ldi.
                  </p>
                  <p>
                    Go 1.11 <strong>modullarni</strong> taqdim etdi: <code>go.mod</code> fayli, aniq versiyalar va{" "}
                    <code>$GOPATH/pkg/mod</code> keshi. <code>GO111MODULE</code> o'zgaruvchisi (off / on / auto) ikki
                    rejim orasida tanlash uchun qo'shildi.
                  </p>
                </>
              ),
            },
            {
              title: "2019–2020 · Go 1.13–1.15 — modullar asosiy yo'l",
              body: (
                <p>
                  Go 1.13: <code>go.mod</code> bo'lsa, loyiha <code>GOPATH/src</code> ichida bo'lsa ham modul rejimi
                  yoqiladi; <code>proxy.golang.org</code> standart proxy bo'ldi. Go 1.14 <code>-modcacherw</code>{" "}
                  bayrog'ini, Go 1.15 keshni alohida joyga ko'chirish uchun <code>GOMODCACHE</code> ni qo'shdi.
                </p>
              ),
            },
            {
              title: "2021 · Go 1.16 — modul rejimi standart",
              body: (
                <p>
                  <code>GO111MODULE=on</code> standart qiymatga aylandi: <code>go.mod</code> siz papkada{" "}
                  <code>go build</code> xato beradi. Vositalarni o'rnatish uchun{" "}
                  <code>go install pkg@version</code> qo'shildi. Go 1.17–1.18 da <code>go get</code> faqat{" "}
                  <code>go.mod</code> ni tahrirlaydigan buyruqqa aylandi.
                </p>
              ),
            },
            {
              title: "2024 → bugun · GOPATH = omborxona",
              body: (
                <p>
                  Go 1.22 GOPATH rejimida <code>go get</code> ni butunlay olib tashladi. <code>GO111MODULE=off</code>{" "}
                  hali ham ishlaydi (Go 1.27 da ham tekshirdik), lekin faqat eski kodni build qilish uchun. Bugun GOPATH'ga
                  siz qo'lda hech narsa yozmaysiz: u <code>go</code> buyrug'ining keshlari va o'rnatilgan dasturlar uchun
                  joy.
                </p>
              ),
            },
          ]}
        />

        <h3>Import qanday hal qilinadi?</h3>
        <p>
          Ikki rejimning asosiy farqi shu yerda: <code>import "github.com/ali/greet"</code> yozilganda kompilyator kodni{" "}
          <em>qayerdan</em> oladi. Har bir holatni bosib ko'ring:
        </p>
        <ImportResolver />
        <p>
          GOPATH rejimining uchta tug'ma muammosi bor edi va modullar aynan shularni hal qildi:
        </p>
        <Compare
          head={["Muammo", "GOPATH rejimi", "Modul rejimi"]}
          rows={[
            ["Versiyalar", "Yo'q — papkada nima bo'lsa, o'sha", "go.mod da aniq versiya, go.sum da xesh"],
            ["Loyiha joyi", "Faqat $GOPATH/src/<import yo'li>", "Istalgan papka"],
            ["Takrorlanuvchanlik", "Har mashinada boshqa commit bo'lishi mumkin", "Hamma joyda bayt-bayt bir xil bog'liqliklar"],
            ["Bir paketning ikki versiyasi", "Mumkin emas (vendor/ bilan qisman)", "Har bir loyiha o'z versiyasini oladi"],
          ]}
        />

        <h3>Bugungi GOPATH ichida nima bor?</h3>
        <p>Papkalarni bosib, har birining vazifasini o'rganing. Ustiga chizilganlari eski rejimdan qolgan:</p>
        <GopathExplorer />

        <h3>GOPATH ro'yxat bo'lishi mumkin</h3>
        <p>
          GOPATH bir nechta papkadan iborat bo'lishi mumkin: <code>GOPATH=/work:/home/user/go</code>. Modul rejimida faqat{" "}
          <strong>birinchi</strong> element ishlatiladi: modul keshi ham, <code>go install</code> ham shunga yozadi.
          Ro'yxatning qolgan qismi faqat eski GOPATH rejimida, paket qidirishda ahamiyatga ega.
        </p>
        <Terminal
          title="ro'yxatdan faqat birinchisi"
          lines={[
            { cmd: "GOPATH=/work:/home/user/go go env GOMODCACHE", out: "/work/pkg/mod" },
            { cmd: "GOPATH=/work:/home/user/go go install . && ls /work/bin", out: "hello" },
          ]}
        />
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="kesh" title="Modul keshi: nima uchun faqat o'qish uchun?">
        <p>
          Modul yuklab olinganda <code>go</code> uni ikki ko'rinishda saqlaydi:
        </p>
        <ol>
          <li>
            <code>pkg/mod/cache/download/...</code> — proxy'dan kelgan xom fayllar (<code>.zip</code>,{" "}
            <code>.mod</code>, <code>.info</code>, <code>.ziphash</code>);
          </li>
          <li>
            <code>pkg/mod/github.com/google/uuid@v1.6.0/</code> — o'sha zip'ning ochilgan nusxasi. Kompilyator shu
            yerdan o'qiydi.
          </li>
        </ol>
        <Terminal
          title="bitta modul versiyasi keshda"
          lines={[
            { cmd: "go mod download rsc.io/quote@v1.5.2" },
            {
              cmd: "ls $(go env GOMODCACHE)/cache/download/rsc.io/quote/@v/",
              out: "list  v1.5.2.info  v1.5.2.lock  v1.5.2.mod  v1.5.2.zip  v1.5.2.ziphash",
            },
            { cmd: "cat $(go env GOMODCACHE)/cache/download/rsc.io/quote/@v/v1.5.2.info", out: '{"Version":"v1.5.2","Time":"2018-02-14T15:44:20Z"}' },
            { cmd: "ls -l $(go env GOMODCACHE)/rsc.io/quote@v1.5.2 | head -3", out: "-r--r--r-- 1 user user 1479 LICENSE\n-r--r--r-- 1 user user  131 README.md\ndr-xr-xr-x 2 user user   60 buggy" },
          ]}
        />
        <p>
          Ochilgan fayllar va papkalar <strong>faqat o'qish uchun</strong> qilib qo'yiladi. Sabab oddiy: modulning
          mazmuni <code>go.sum</code> dagi kriptografik xesh bilan tasdiqlangan. Agar siz (yoki IDE'ning “avtomatik
          tuzatish” funksiyasi) keshdagi faylni o'zgartirsangiz, build xeshga mos kelmaydigan kod bilan ishlaydi va
          boshqa hech bir mashinada takrorlanmaydi. Shu sababli:
        </p>
        <Terminal
          title="kesh himoyalangan"
          lines={[
            { cmd: 'echo "// fix" >> ~/go/pkg/mod/rsc.io/quote@v1.5.2/quote.go', out: "bash: .../quote.go: Permission denied" },
            { cmd: "rm -rf ~/go/pkg/mod", out: "rm: cannot remove '.../width/width.go': Permission denied\n..." },
            { cmd: "go clean -modcache   # to'g'ri usul", out: "" },
          ]}
        />
        <Callout type="info" title="Kesh — bu shunchaki kesh">
          <p>
            <code>go clean -modcache</code> xavfsiz: hech qanday ma'lumot yo'qolmaydi. Haqiqat manbai — loyihalardagi{" "}
            <code>go.mod</code> va <code>go.sum</code>. Keyingi build kerakli versiyalarni proxy'dan qayta yuklaydi va
            xeshlarni yana tekshiradi. Yagona narx — bir martalik yuklab olish vaqti (va internet kerakligi).
          </p>
        </Callout>
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Kod misollari">
        <h3>1. GOPATH'ni dastur ichidan aniqlash</h3>
        <p>
          Go'da <code>go/build</code> paketi ham GOPATH'ni hisoblaydi. Lekin u <code>go env -w</code> bilan saqlangan
          sozlamani <strong>bilmaydi</strong>. Farqni ko'ring:
        </p>
        <CodeBlock
          title="gopathinfo/main.go"
          highlight={[14, 17]}
          code={`
            package main

            import (
                "encoding/json"
                "fmt"
                "go/build"
                "os"
                "os/exec"
                "path/filepath"
            )

            func main() {
                // 1) go/build paketi hisoblagan qiymat (faqat GOPATH muhit o'zgaruvchisi yoki ~/go)
                fmt.Println("build.Default.GOPATH:", build.Default.GOPATH)

                // 2) To'g'ri usul: go buyrug'ining o'zidan so'rash (go env -w ni ham hisobga oladi)
                out, err := exec.Command("go", "env", "-json", "GOPATH", "GOMODCACHE", "GOBIN").Output()
                if err != nil {
                    fmt.Fprintln(os.Stderr, "go env:", err)
                    os.Exit(1)
                }
                var env map[string]string
                if err := json.Unmarshal(out, &env); err != nil {
                    fmt.Fprintln(os.Stderr, err)
                    os.Exit(1)
                }
                for _, k := range []string{"GOPATH", "GOMODCACHE", "GOBIN"} {
                    fmt.Printf("%-11s %q\\n", k, env[k])
                }

                // GOBIN bo'sh bo'lsa, go install birinchi GOPATH elementining bin papkasiga yozadi
                bin := env["GOBIN"]
                if bin == "" {
                    bin = filepath.Join(filepath.SplitList(env["GOPATH"])[0], "bin")
                }
                fmt.Println("go install bu yerga yozadi:", bin)
            }
          `}
          output={`$ go run .
build.Default.GOPATH: /home/user/go
GOPATH      "/home/user/go"
GOMODCACHE  "/home/user/go/pkg/mod"
GOBIN       ""
go install bu yerga yozadi: /home/user/go/bin

$ go env -w GOPATH=/home/user/work && go run .
build.Default.GOPATH: /home/user/go          ← go env -w ni ko'rmadi!
GOPATH      "/home/user/work"
GOMODCACHE  "/home/user/work/pkg/mod"
GOBIN       ""
go install bu yerga yozadi: /home/user/work/bin`}
        />
        <p>
          Xulosa <Link href="/learn/1-4">1.4</Link> darsdagi <code>runtime.GOROOT()</code> bilan bir xil: Go muhitiga oid
          qiymatlarni <code>go env</code> dan so'rang. <code>-json</code> bayrog'i bir nechta qiymatni bitta chaqiruvda,
          ishonchli formatda beradi. (<code>go env</code> ning o'zi <Link href="/learn/1-7">1.7</Link> darsda.)
        </p>

        <h3>2. Modul keshi tahlilchisi</h3>
        <p>
          Bu kichik vosita <code>~/go/pkg/mod</code> da qaysi modul qancha joy egallashini va qaysilarning eski versiyalari
          to'planib qolganini ko'rsatadi. Bu yerda bir nechta hali o'tilmagan narsa bor (<code>map</code>,{" "}
          <code>slices</code>, <code>filepath.WalkDir</code>); hozircha umumiy mantiqni kuzating:
        </p>
        <CodeBlock
          title="modcache/main.go"
          highlight={[37, 44, 45]}
          code={`
            // modcache — modul keshini tahlil qiladi: qaysi modul qancha joy egallaydi
            // va qaysi modulning bir nechta versiyasi to'planib qolgan.
            package main

            import (
                "cmp"
                "fmt"
                "io/fs"
                "maps"
                "os"
                "os/exec"
                "path/filepath"
                "slices"
                "strings"
            )

            type module struct {
                path     string   // github.com/google/uuid
                versions []string // v1.5.0, v1.6.0
                bytes    int64
            }

            func main() {
                out, err := exec.Command("go", "env", "GOMODCACHE").Output()
                if err != nil {
                    fmt.Fprintln(os.Stderr, "go env:", err)
                    os.Exit(1)
                }
                root := strings.TrimSpace(string(out))
                mods := map[string]*module{}

                err = filepath.WalkDir(root, func(p string, d fs.DirEntry, err error) error {
                    if err != nil {
                        return err
                    }
                    rel, _ := filepath.Rel(root, p)
                    if rel == "cache" {
                        return filepath.SkipDir // yuklab olingan zip'lar alohida hisoblanadi
                    }
                    if !d.IsDir() || !strings.Contains(d.Name(), "@") {
                        return nil
                    }
                    // papka nomi: "uuid@v1.6.0" → modul yo'li va versiya
                    path, ver, _ := strings.Cut(filepath.ToSlash(rel), "@")
                    path = unescape(path) // "!burnt!sushi" → "BurntSushi"
                    m := mods[path]
                    if m == nil {
                        m = &module{path: path}
                        mods[path] = m
                    }
                    m.versions = append(m.versions, ver)
                    m.bytes += dirSize(p)
                    return filepath.SkipDir // modul ichiga kirmaymiz
                })
                if err != nil {
                    fmt.Fprintln(os.Stderr, err)
                    os.Exit(1)
                }

                list := slices.Collect(maps.Values(mods))
                slices.SortFunc(list, func(a, b *module) int { return cmp.Compare(b.bytes, a.bytes) })

                var total int64
                fmt.Println("GOMODCACHE:", root)
                for _, m := range list {
                    total += m.bytes
                    mark := ""
                    if len(m.versions) > 1 {
                        mark = "  ← eski versiyalar"
                    }
                    fmt.Printf("%8s  %-26s %s%s\\n", human(m.bytes), m.path, strings.Join(m.versions, ", "), mark)
                }
                fmt.Printf("%8s  jami (%d modul, cache/download hisobga olinmagan)\\n", human(total), len(list))
            }

            // unescape — keshdagi katta harf kodlashini yechadi: "!b" → "B".
            // (Ba'zi fayl tizimlari katta-kichik harfni farqlamagani uchun Go shunday saqlaydi.)
            func unescape(s string) string {
                var b strings.Builder
                for i := 0; i < len(s); i++ {
                    if s[i] == '!' && i+1 < len(s) {
                        i++
                        b.WriteByte(s[i] - 'a' + 'A')
                        continue
                    }
                    b.WriteByte(s[i])
                }
                return b.String()
            }

            func dirSize(dir string) int64 {
                var n int64
                filepath.WalkDir(dir, func(_ string, d fs.DirEntry, err error) error {
                    if err == nil && !d.IsDir() {
                        if info, err := d.Info(); err == nil {
                            n += info.Size()
                        }
                    }
                    return nil
                })
                return n
            }

            func human(b int64) string {
                const k = 1024
                switch {
                case b >= k*k:
                    return fmt.Sprintf("%.1f MB", float64(b)/(k*k))
                case b >= k:
                    return fmt.Sprintf("%.0f KB", float64(b)/k)
                }
                return fmt.Sprintf("%d B", b)
            }
          `}
          output={`GOMODCACHE: /home/user/go/pkg/mod
 78.4 MB  golang.org/x/text          v0.20.0, v0.21.0  ← eski versiyalar
  359 KB  github.com/BurntSushi/toml v1.4.0
  233 KB  github.com/gorilla/mux     v1.8.1
  209 KB  github.com/google/uuid     v1.3.0, v1.5.0, v1.6.0  ← eski versiyalar
    7 KB  rsc.io/quote               v1.5.1, v1.5.2  ← eski versiyalar
 79.2 MB  jami (5 modul, cache/download hisobga olinmagan)`}
        />
        <p>
          Bitta <code>golang.org/x/text</code> versiyasi ~39 MB: unicode jadvallari katta. Bir yil davomida bunday
          versiyalar o'nlab to'planadi, kesh gigabaytlarga o'sishining sababi shu. Go keshdan avtomatik ravishda hech narsa
          o'chirmaydi (build keshidan farqli). Uni vaqti-vaqti bilan <code>go clean -modcache</code> bilan tozalash
          kerak.
        </p>

        <h3>3. Eski GOPATH loyihasi va uni modulga o'tkazish</h3>
        <p>Eski rejimdagi loyiha qanday ko'rinishini va bugungi Go unga qanday munosabatda bo'lishini ko'raylik:</p>
        <CodeBlock
          lang="text"
          code={`
            $GOPATH/src/github.com/ali/
            ├── greet/
            │   └── greet.go      package greet; func Hello(name string) string
            └── hello/
                └── main.go       import "github.com/ali/greet"
          `}
        />
        <CodeBlock
          title="$GOPATH/src/github.com/ali/hello/main.go"
          code={`
            package main

            import (
                "fmt"

                "github.com/ali/greet"
            )

            func main() { fmt.Println(greet.Hello("Go")) }
          `}
          output={`$ go run .
go: go.mod file not found in current directory or any parent directory; see 'go help modules'

$ GO111MODULE=off go run .
Salom, Go!

$ GO111MODULE=off go list -f '{{.ImportPath}} → {{.Dir}}' . github.com/ali/greet fmt
github.com/ali/hello → /home/user/go/src/github.com/ali/hello
github.com/ali/greet → /home/user/go/src/github.com/ali/greet
fmt → /usr/local/go/src/fmt

$ GO111MODULE=off go get github.com/pkg/errors
go: modules disabled by GO111MODULE=off; see 'go help modules'`}
        />
        <p>
          Modulga o'tkazish. Qiziq tafsilot: loyiha <code>GOPATH/src</code> ichida bo'lsa, <code>go mod init</code> modul
          yo'lini papka joylashuvidan <strong>o'zi aniqlaydi</strong>. Tashqarida esa yo'lni aniq berish kerak:
        </p>
        <Terminal
          title="migratsiya"
          lines={[
            { cmd: "cd $GOPATH/src/github.com/ali/hello && go mod init", out: "go: creating new go.mod: module github.com/ali/hello\ngo: to add module requirements and sums:\n\tgo mod tidy" },
            { cmd: "go build .", out: "main.go:6:2: no required module provides package github.com/ali/greet; to add it:\n\tgo get github.com/ali/greet" },
            { cmd: "cd ~/projects/hello && go mod init", out: "go: cannot determine module path for source directory /home/user/projects/hello (outside GOPATH, module path must be specified)" },
          ]}
        />
        <p>
          <code>greet</code> endi “qo'shni papka” emas, alohida modul. Uni ulashning uch yo'li bor: (1){" "}
          <code>greet</code> ni GitHub'ga joylab, versiya teg qo'yish va <code>go get</code>; (2) ikkalasini bitta modulga
          birlashtirish (<code>github.com/ali/hello/greet</code> paketi); (3) lokal ishlab chiqish uchun{" "}
          <code>go.work</code> yoki <code>replace</code> direktivasi. Bular modullar bo'limida (9-bo'lim) batafsil.
        </p>

        <h3>4. CI va Docker: keshni qayta ishlatish</h3>
        <p>
          Rasmiy <code>golang</code> Docker image'ida <code>GOPATH=/go</code>, ya'ni modul keshi{" "}
          <code>/go/pkg/mod</code> da. BuildKit cache mount bilan bu papka build'lar orasida saqlanadi va bog'liqliklar
          har safar qayta yuklanmaydi:
        </p>
        <CodeBlock
          lang="dockerfile"
          title="Dockerfile"
          highlight={[5, 6, 8, 9]}
          code={`
            # syntax=docker/dockerfile:1
            FROM golang:1.27.4 AS build
            WORKDIR /src
            COPY go.mod go.sum ./
            RUN --mount=type=cache,target=/go/pkg/mod \\
                go mod download
            COPY . .
            RUN --mount=type=cache,target=/go/pkg/mod \\
                --mount=type=cache,target=/root/.cache/go-build \\
                CGO_ENABLED=0 go build -trimpath -o /app ./cmd/app

            FROM gcr.io/distroless/static-debian12
            COPY --from=build /app /app
            ENTRYPOINT ["/app"]
          `}
        />
        <p>
          Ikki kesh bor va ikkalasi ham muhim: <code>GOMODCACHE</code> (yuklangan manba) va <code>GOCACHE</code>{" "}
          (kompilyatsiya natijalari). GitHub Actions'da <code>actions/setup-go</code> ikkalasini <code>go.sum</code>{" "}
          xeshi bo'yicha avtomatik keshlaydi. Yakuniy image'da GOPATH ham, GOROOT ham yo'q: binary ularsiz ishlaydi.
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="Standart GOPATH qanday hisoblanadi">
          <p>
            <code>cmd/go</code> GOPATH'ni <code>go/build</code> paketidan oladi va ustiga o'z qatlamlarini qo'shadi.
            Ustuvorlik: <code>GOPATH</code> muhit o'zgaruvchisi → <code>go env -w</code> fayli (
            <code>go env GOENV</code>, Linux'da <code>~/.config/go/env</code>) → <code>$HOME/go</code>.
          </p>
          <CodeBlock
            title="src/go/build/build.go (qisqartirilgan)"
            code={`
              func defaultGOPATH() string {
                  env := "HOME" // windows: USERPROFILE, plan9: home
                  if home := os.Getenv(env); home != "" {
                      def := filepath.Join(home, "go")
                      if filepath.Clean(def) == filepath.Clean(runtime.GOROOT()) {
                          // GOROOT'ni GOPATH qilib qo'ymaslik uchun
                          return ""
                      }
                      return def
                  }
                  return ""
              }
            `}
          />
          <p>
            Bu yerda ham <code>runtime.GOROOT()</code> ishlatilgan. Hujjat (<code>go help gopath</code>) “agar{" "}
            <code>~/go</code> da Go distributivi bo'lsa, standart GOPATH bo'sh qoladi” deydi. Amalda esa Go 1.26 da{" "}
            <code>HOME=/usr/local go env GOPATH</code> <code>/usr/local/go</code> ni qaytaradi va “both GOPATH and GOROOT
            are the same directory” ogohlantirishini beradi. Sabab: rasmiy <code>go</code> binary'si{" "}
            <code>-trimpath</code> bilan yig'ilgan, shuning uchun <code>runtime.GOROOT()</code> bo'sh, tekshiruv esa
            ishlamaydi. Amaliy xulosa: <strong>Go'ni hech qachon <code>~/go</code> ga o'rnatmang</strong>.
          </p>
          <p>
            <strong>Ichki tekshiruvlar.</strong> GOPATH elementi nisbiy bo'lsa, <code>go</code> hech qanday buyruqni
            bajarmaydi: <code>GOPATH entry is relative; must be absolute path</code>. Bu ataylab: nisbiy yo'l har bir
            papkada boshqa joyni bildirardi va kesh tasodifiy joylarga sochilib ketardi.
          </p>
          <p>
            <strong>Kesh protokoli.</strong> <code>cache/download</code> ning tuzilishi GOPROXY protokolidagi URL'lar bilan
            bir xil (<code>{"<modul>/@v/<versiya>.zip"}</code>). Shuning uchun{" "}
            <code>GOPROXY=file://$(go env GOMODCACHE)/cache/download</code> bilan keshning o'zi proxy sifatida ishlay oladi:
            internetsiz muhitga bog'liqliklarni ko'chirishning eng oddiy usuli. Bir vaqtda ishlaydigan bir nechta{" "}
            <code>go</code> jarayoni (IDE + terminal + test) keshni <code>.lock</code> fayllar orqali birgalikda
            ishlatadi.
          </p>
        </Callout>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "📦", title: "Bog'liqliklar keshi", body: "Mashinadagi barcha loyihalar bitta GOMODCACHE'dan foydalanadi: bir modul versiyasi bir marta yuklanadi va hamma joyda ishlatiladi." },
            { icon: "🔧", title: "Dasturchi vositalari", body: "go install bilan o'rnatilgan gopls, dlv, golangci-lint, mockgen, sqlc $GOPATH/bin ga tushadi. Shuning uchun u PATH da bo'lishi kerak." },
            { icon: "🚀", title: "CI tezligi", body: "GOMODCACHE va GOCACHE ni keshlash build vaqtini daqiqalardan soniyalarga tushiradi (setup-go, Docker cache mount, GitLab cache)." },
            { icon: "✈️", title: "Internetsiz muhit", body: "Keshdagi cache/download ni GOPROXY=file://... qilib ishlatish yoki go mod vendor bilan yopiq tarmoqda build qilish." },
            { icon: "💾", title: "Disk boshqaruvi", body: "Kichik SSD'da GOMODCACHE ni katta diskka ko'chirish: go env -w GOMODCACHE=/data/gomodcache. GOPATH'ga tegmasdan." },
            { icon: "🏚️", title: "Eski kod bazalari", body: "2018-yilgacha yozilgan loyihalarni o'qish va modulga o'tkazish: import yo'llari, vendor/, Godeps, dep, glide izlari." },
          ]}
        />
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>Shell sozlamasi: faqat bin ni PATH ga qo'shing</h3>
        <DoDont
          bad={
            <CodeBlock
              lang="bash"
              code={`
                # ~/.bashrc — eski qo'llanmadan
                export GOPATH=$HOME/go
                export GO111MODULE=on
                export PATH=$PATH:$GOPATH/bin
              `}
            />
          }
          good={
            <CodeBlock
              lang="bash"
              code={`
                # ~/.bashrc
                export PATH=$PATH:/usr/local/go/bin:$HOME/go/bin
              `}
            />
          }
        />
        <p>
          <code>GOPATH=$HOME/go</code> standart qiymatni takrorlaydi, <code>GO111MODULE=on</code> esa Go 1.16 dan beri
          standart. Ular zarar qilmaydi, lekin keyinchalik “nega bu yerda?” degan savol tug'diradi.
        </p>

        <h3>Loyihalarni GOPATH tashqarisida saqlang</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`mkdir -p ~/go/src/github.com/me/api && cd $_`} />}
          good={<CodeBlock lang="bash" code={`mkdir -p ~/code/api && cd $_ && go mod init github.com/me/api`} />}
        />
        <p>
          GOPATH — <code>go</code> buyrug'ining hududi. Kodingizni u yerda saqlasangiz, <code>go clean -modcache</code>{" "}
          yoki GOPATH'ni ko'chirish kabi amallar loyihangizga ta'sir qilishi mumkin, IDE'lar esa uni eski rejim deb
          adashishi mumkin.
        </p>

        <h3>Keshni to'g'ri tozalang</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`sudo rm -rf ~/go/pkg/mod      # sudo bilan "majburlash"`} />}
          good={<CodeBlock lang="bash" code={`go clean -modcache`} />}
        />
        <p>
          <code>sudo</code> o'chirishga majbur qiladi, lekin bu odat xavfli: bitta xato bilan <code>~/go</code> ning
          o'zini yoki boshqa narsani o'chirish mumkin. <code>go clean -modcache</code> faqat keshni o'chiradi va
          qulflarni hisobga oladi.
        </p>

        <h3>Faqat keshni ko'chirish kerak bo'lsa — GOMODCACHE</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`go env -w GOPATH=/mnt/data/go   # bin/ ham ko'chadi, PATH buziladi`} />}
          good={<CodeBlock lang="bash" code={`go env -w GOMODCACHE=/mnt/data/gomodcache`} />}
        />
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. go.mod file not found">
          <CodeBlock lang="text" code={`go: go.mod file not found in current directory or any parent directory; see 'go help modules'`} />
          <p>
            Eski qo'llanma bo'yicha <code>~/go/src/...</code> da loyiha yaratilgan, lekin <code>go.mod</code> yo'q. Go 1.16
            dan beri GOPATH ichida bo'lish hech narsani anglatmaydi. Yechim: <code>go mod init</code>.{" "}
            <code>GO111MODULE=off</code> — yechim emas, faqat muammoni kechiktiradi. Istisno: bitta faylni tez sinash
            uchun <code>go run main.go</code> modulsiz ham ishlaydi (fayl nomi berilsa).
          </p>
        </Callout>
        <Callout type="danger" title="2. Keshdagi kodni tahrirlash">
          <p>
            Debug paytida IDE “Go to Definition” sizni <code>~/go/pkg/mod/...</code> ga olib boradi va u yerda xatoni
            tuzatgingiz keladi. Fayllar faqat o'qish uchun, va bunga sabab bor. <code>chmod</code> bilan ochib tahrirlasangiz,
            o'zgarish faqat sizning mashinangizda bo'ladi va tasodifiy paytda (<code>go clean</code>, yangi mashina, CI)
            yo'qoladi. To'g'ri yo'l: modulni lokal nusxalab, <code>go.mod</code> da{" "}
            <code>replace github.com/x/y =&gt; ../y</code> qilish (9-bo'lim).
          </p>
        </Callout>
        <Callout type="warning" title="3. gopls: command not found">
          <p>
            <code>go install golang.org/x/tools/gopls@latest</code> muvaffaqiyatli tugadi, lekin terminal vositani
            topmayapti. Binary <code>$(go env GOPATH)/bin</code> da, u esa PATH da yo'q. Yechim:{" "}
            <code>export PATH=$PATH:$(go env GOPATH)/bin</code> ni shell konfiguratsiyasiga qo'shish.
          </p>
        </Callout>
        <Callout type="warning" title="4. Nisbiy yoki noto'g'ri GOPATH">
          <CodeBlock lang="text" code={`go: GOPATH entry is relative; must be absolute path: "go".\nFor more details see: 'go help gopath'`} />
          <p>
            <code>export GOPATH=go</code> yoki <code>GOPATH=~/go</code> (qo'shtirnoq ichida <code>~</code> ochilmaydi) kabi
            xatolar. Har doim to'liq yo'l: <code>$HOME/go</code>. Shu bilan birga GOPATH = GOROOT ham bo'lmasin (1.4 dars).
          </p>
        </Callout>
        <Callout type="warning" title="5. Root sifatida go ishlatish">
          <p>
            <code>sudo go install ...</code> yoki Docker'da root bilan build qilib, keyin oddiy foydalanuvchi bilan ishlasangiz,
            kesh fayllari root'ga tegishli bo'lib qoladi va keyingi buyruqlar <code>permission denied</code> beradi.{" "}
            <code>go</code> ni doim o'z foydalanuvchingiz nomidan ishga tushiring.
          </p>
        </Callout>
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <Compare
          head={["", "Go (modullar)", "Node.js (npm)", "Python (pip)", "Rust (cargo)"]}
          rows={[
            ["Bog'liqliklar qayerda", "Global kesh: ~/go/pkg/mod", "Har loyihada node_modules/", "venv yoki global site-packages", "Global: ~/.cargo/registry"],
            ["Bir paket, ko'p versiya", "Ha, yonma-yon (@v1.5.0, @v1.6.0)", "Ha, ichma-ich node_modules", "venv'siz yo'q", "Ha"],
            ["Yozib bo'ladimi", "Yo'q, faqat o'qish uchun", "Ha", "Ha", "Ha (lekin tavsiya etilmaydi)"],
            ["Lock fayl", "go.sum (xeshlar)", "package-lock.json", "requirements.txt / poetry.lock", "Cargo.lock"],
            ["Global vositalar", "go install → ~/go/bin", "npm i -g", "pipx", "cargo install → ~/.cargo/bin"],
          ]}
        />
        <p>
          Go'ning global keshi <code>node_modules</code> muammosini (har loyihada yuzlab MB nusxa) hal qiladi, Python'ning
          global <code>site-packages</code> muammosini (versiyalar to'qnashuvi) esa yonma-yon versiyalar va{" "}
          <code>go.mod</code> orqali hal qiladi.
        </p>
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "GOPATH nima va bugun u nima uchun ishlatiladi?",
              a: (
                <p>
                  GOPATH — <code>go</code> buyrug'ining foydalanuvchi uchun ish papkasi, standart <code>$HOME/go</code>.
                  Modullardan oldin barcha manba kod <code>$GOPATH/src</code> da bo'lishi shart edi va import yo'li papka
                  yo'lidan olinardi. Bugun u asosan modul keshi (<code>pkg/mod</code>, GOMODCACHE), checksum database
                  holati (<code>pkg/sumdb</code>) va <code>go install</code> qilingan dasturlar (<code>bin</code>) uchun
                  ishlatiladi. Loyihalar istalgan joyda yashaydi.
                </p>
              ),
            },
            {
              q: "Nega Go GOPATH rejimidan modullarga o'tdi?",
              a: (
                <p>
                  GOPATH rejimida versiya tushunchasi yo'q edi: <code>go get</code> doim oxirgi commit'ni olardi, bir paketning
                  faqat bitta nusxasi bo'lishi mumkin edi, build'lar takrorlanmasdi va loyiha faqat qat'iy papkada ishlardi.
                  Jamoa dep, glide, godep kabi tashqi vositalarga va <code>vendor/</code> ga tayanardi. Modullar (Go 1.11,
                  Go 1.16 dan standart) <code>go.mod</code> da aniq versiyalarni, <code>go.sum</code> da xeshlarni, global
                  o'zgarmas keshni va istalgan joyda ishlashni olib keldi.
                </p>
              ),
            },
            {
              q: "Modul keshidagi fayllar nega faqat o'qish uchun? Keshni qanday tozalaysiz?",
              a: (
                <p>
                  Keshdagi har bir modul <code>go.sum</code> dagi xesh bilan tasdiqlangan. Uni o'zgartirish build'ni
                  tasdiqlangan koddan boshqa kod bilan ishlatishga va takrorlanmaslikka olib keladi, shuning uchun{" "}
                  <code>go</code> fayl va papkalarni read-only qiladi. Tozalash — <code>go clean -modcache</code>. Bu xavfsiz,
                  chunki haqiqat manbai <code>go.mod</code>/<code>go.sum</code>. Kerak bo'lsa <code>-modcacherw</code>{" "}
                  bayrog'i papkalarni yoziladigan holatda qoldiradi (masalan, CI'da oddiy <code>rm -rf</code> uchun).
                </p>
              ),
            },
            {
              q: "GOPATH=/a:/b bo'lsa, modul rejimida nima bo'ladi?",
              a: (
                <p>
                  Faqat birinchi element ishlatiladi: GOMODCACHE <code>/a/pkg/mod</code>, GOBIN bo'lmasa{" "}
                  <code>go install</code> <code>/a/bin</code> ga yozadi. Ro'yxatdagi qolgan papkalar faqat eski GOPATH
                  rejimida paket qidirishda ahamiyatga ega (chapdan o'ngga, birinchi topilgan yutadi).
                </p>
              ),
            },
            {
              q: "CI'da Go build'ni qanday tezlashtirasiz?",
              a: (
                <p>
                  Ikki keshni saqlab qolaman: GOMODCACHE (yuklangan bog'liqliklar) va GOCACHE (kompilyatsiya natijalari).
                  Kalit sifatida <code>go.sum</code> xeshi. GitHub Actions'da <code>actions/setup-go</code> buni o'zi qiladi,
                  Docker'da <code>RUN --mount=type=cache,target=/go/pkg/mod</code> va{" "}
                  <code>target=/root/.cache/go-build</code>. Bundan tashqari <code>go.mod</code>/<code>go.sum</code> ni
                  alohida qatlamda nusxalab, <code>go mod download</code> qilaman, shunda kod o'zgarganda bog'liqliklar
                  qatlami qayta ishlatiladi.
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
              q: "GOPATH o'rnatilmagan, HOME=/home/ali. go env GOPATH nimani ko'rsatadi?",
              options: ["Bo'sh satr", "/home/ali/go", "/usr/local/go", "Joriy papka"],
              answer: 1,
              explain: "Go 1.8 dan beri standart qiymat $HOME/go (Windows'da %USERPROFILE%\\go).",
            },
            {
              q: "Go 1.26 da ~/go/src/github.com/me/app papkasida go.mod siz main.go bor. go build . nima qiladi?",
              options: [
                "GOPATH rejimida build qiladi",
                "\"go.mod file not found\" xatosini beradi",
                "go.mod ni avtomatik yaratadi",
                "Ogohlantirish beradi, lekin build qiladi",
              ],
              answer: 1,
              explain: "Go 1.16 dan beri GO111MODULE=on standart. GOPATH ichida bo'lish rejimni o'zgartirmaydi.",
            },
            {
              q: "rm -rf ~/go/pkg/mod 'Permission denied' bermoqda. To'g'ri yechim?",
              options: ["sudo rm -rf ~/go/pkg/mod", "chmod -R 777 ~/go", "go clean -modcache", "GOPATH ni boshqa joyga o'zgartirish"],
              answer: 2,
              explain: "Kesh ataylab read-only. go clean -modcache uni to'g'ri o'chiradi, keyin kerakli modullar qayta yuklanadi.",
            },
            {
              q: "GOPATH=/work:/home/user/go. go install qilingan binary qayerga tushadi (GOBIN yo'q)?",
              options: ["/home/user/go/bin", "/work/bin", "Ikkalasiga ham", "Xato: GOBIN kerak"],
              answer: 1,
              explain: "Modul rejimida GOPATH ro'yxatining faqat birinchi elementi ishlatiladi: GOMODCACHE ham /work/pkg/mod bo'ladi.",
            },
            {
              q: "github.com/BurntSushi/toml moduli keshda qanday papka nomi bilan saqlanadi?",
              options: [
                "github.com/BurntSushi/toml@v1.4.0",
                "github.com/burntsushi/toml@v1.4.0",
                "github.com/!burnt!sushi/toml@v1.4.0",
                "github.com/_burnt_sushi/toml@v1.4.0",
              ],
              answer: 2,
              explain: "Katta harf → '!' + kichik harf. Bu katta-kichik harfni farqlamaydigan fayl tizimlarida (macOS, Windows) to'qnashuvning oldini oladi.",
            },
            {
              q: "Dastur ichida foydalanuvchining haqiqiy GOPATH'ini (go env -w ni hisobga olib) olishning ishonchli usuli?",
              options: ["os.Getenv(\"GOPATH\")", "build.Default.GOPATH", "go env GOPATH buyrug'ini chaqirish", "runtime.GOROOT() + \"/../go\""],
              answer: 2,
              explain: "os.Getenv va build.Default.GOPATH go env -w faylini o'qimaydi. Faqat go buyrug'i barcha qatlamlarni hisobga oladi.",
            },
          ]}
        />
      </Section>

      {/* 13 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="O'z GOPATH'ingizni o'rganing" level="boshlang'ich">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <code>go env GOPATH GOMODCACHE GOBIN GOENV</code> natijasini yozib oling. <code>GOENV</code> faylida nima bor?
            </li>
            <li>
              <code>du -sh $(go env GOMODCACHE)</code> va <code>ls $(go env GOPATH)/bin</code>. Qaysi vositalar o'rnatilgan?
            </li>
            <li>
              <code>echo $PATH | tr ':' '\n' | grep go</code>. <code>$(go env GOPATH)/bin</code> PATH da bormi? Bo'lmasa,
              qo'shing.
            </li>
            <li>
              Keshdan bitta modul papkasini toping va <code>ls -l</code> bilan huquqlarini ko'ring. Unga fayl yaratib ko'ring.
            </li>
            <li>
              Shell konfiguratsiyangizda <code>GOPATH</code>, <code>GO111MODULE</code> bor-yo'qligini tekshiring. Ular kerakmi?
            </li>
          </ol>
        </Exercise>

        <Exercise
          title="Izolyatsiyalangan GOPATH tajribasi"
          level="o'rta"
          solution={
            <CodeBlock
              lang="bash"
              code={`
                export GOPATH=$(mktemp -d)        # vaqtinchalik, toza GOPATH
                mkdir -p /tmp/demo && cd /tmp/demo
                go mod init example.com/demo
                cat > main.go <<'EOF'
                package main

                import (
                    "fmt"

                    "rsc.io/quote"
                )

                func main() { fmt.Println(quote.Go()) }
                EOF
                go mod tidy                       # 3 ta modul yuklanadi
                find $GOPATH -maxdepth 3          # pkg/mod, pkg/mod/cache, pkg/sumdb
                go run .                          # Don't communicate by sharing memory, ...
                go clean -modcache
                go run .                          # modullar qayta yuklanadi va ishlaydi
                GOPROXY=off go clean -modcache && GOPROXY=off go run .
                # → xato: module lookup disabled by GOPROXY=off
                # Xulosa: kesh yo'qolsa, internet (yoki proxy) kerak.
              `}
            />
          }
        >
          <p>
            Vaqtinchalik bo'sh GOPATH yarating (<code>export GOPATH=$(mktemp -d)</code>), unda <code>rsc.io/quote</code>{" "}
            ga bog'liq kichik dastur yozing. Keyin: (1) GOPATH ichida qanday papkalar paydo bo'lganini ko'ring; (2){" "}
            <code>go clean -modcache</code> dan keyin dastur yana ishlashini tekshiring; (3){" "}
            <code>GOPROXY=off</code> bilan keshsiz ishga tushirsangiz nima bo'lishini kuzating.
          </p>
        </Exercise>

        <Exercise
          title="Eski loyihani modulga o'tkazing"
          level="o'rta"
          solution={
            <div className="space-y-2 text-sm">
              <p>Eng oddiy yo'l — ikkala paketni bitta modulga birlashtirish:</p>
              <CodeBlock
                lang="bash"
                code={`
                  mkdir -p ~/code/hello/greet
                  cp $GOPATH/src/github.com/ali/hello/main.go ~/code/hello/
                  cp $GOPATH/src/github.com/ali/greet/greet.go ~/code/hello/greet/
                  cd ~/code/hello
                  go mod init github.com/ali/hello
                  sed -i 's#"github.com/ali/greet"#"github.com/ali/hello/greet"#' main.go
                  go run .        # Salom, Go!
                `}
              />
              <p>
                Import yo'li endi modul yo'li + papka: <code>github.com/ali/hello/greet</code>. Loyiha GOPATH'dan tashqarida
                va <code>GO111MODULE</code> ga hech qanday bog'liqlik yo'q.
              </p>
            </div>
          }
        >
          <p>
            “Kod misollari”dagi <code>hello</code> + <code>greet</code> loyihasini GOPATH rejimida yarating va{" "}
            <code>GO111MODULE=off go run .</code> bilan ishlashini tekshiring. Keyin uni <code>~/code/hello</code> ga, GOPATH
            tashqarisiga ko'chirib, oddiy <code>go run .</code> bilan ishlaydigan qiling.
          </p>
        </Exercise>
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "GOPATH — go buyrug'ining foydalanuvchi ish papkasi. Standart: $HOME/go (Go 1.8+). Uni sozlash shart emas.",
            "Eski GOPATH rejimida barcha kod $GOPATH/src da, import yo'li = papka yo'li, versiyalar yo'q edi. Modullar (Go 1.11, 1.16 dan standart) bu cheklovlarni olib tashladi.",
            "Bugun GOPATH = omborxona: pkg/mod (modul keshi, GOMODCACHE), pkg/sumdb, bin (go install). Loyihalarni GOPATH tashqarisida saqlang.",
            "Modul keshi read-only, chunki go.sum xeshlari bilan tasdiqlangan. Tozalash — go clean -modcache (rm -rf emas). Bu xavfsiz.",
            "GOPATH ro'yxat bo'lsa, modul rejimida faqat birinchi element ishlatiladi. GOPATH absolyut yo'l bo'lishi shart va GOROOT bilan bir xil bo'lmasin.",
            "$(go env GOPATH)/bin ni PATH ga qo'shing, aks holda go install qilingan vositalar topilmaydi.",
            "Dastur ichida GOPATH kerak bo'lsa, go env -json dan so'rang: build.Default.GOPATH va os.Getenv go env -w ni bilmaydi.",
            "CI/Docker'da GOMODCACHE (/go/pkg/mod) va GOCACHE ni keshlang: build'lar bir necha barobar tezlashadi.",
          ]}
        />
      </Section>
    </>
  );
}
