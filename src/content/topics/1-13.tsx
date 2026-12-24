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
import { VersionResolver } from "@/components/viz/1-13-version-resolver";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.13",
  summary:
    "go install — Go vositalarini o'rnatish va yangilash: ikki rejim (pkg@version va modul ichida), versiya so'rovlari (@latest, @v1.2, @<v2, commit, branch), prerelease va retract qoidalari, bog'liqlik versiyalari qayerdan olinadi, bir nechta paket, avtomatik toolchain almashishi, checksum tekshiruvi, go get'dan go install'ga o'tish va vositalarni yangilovchi dastur.",
  level: "boshlang'ich",
  minutes: 30,
  prerequisites: ["1-6", "1-12"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          <Link href="/learn/1-6">1.6</Link> darsda <code>go install</code> binary'ni <strong>qayerga</strong> yozishini
          (GOBIN, PATH, nom qoidalari) o'rgandik. Bu darsda savol boshqa: <strong>qaysi versiya</strong> va{" "}
          <strong>qanday</strong> o'rnatiladi. Har bir Go dasturchisi kuniga bir necha vosita bilan ishlaydi — gopls,
          golangci-lint, mockgen, migrate, buf — va ularning hammasi odatda <code>go install</code> bilan keladi.
        </p>
        <p>Amaliyotda uchraydigan savollar:</p>
        <ul>
          <li>
            <code>@latest</code> nega <code>v1.3.0-rc.1</code> ni emas, <code>v1.2.1</code> ni o'rnatdi?
          </li>
          <li>Hamkasbim bilan bir xil buyruqni yozdik, lekin vositaning bog'liqliklari boshqa versiyada — bo'lishi mumkinmi?</li>
          <li>
            <code>requires go &gt;= 1.27.4</code> — Go'ni qo'lda yangilash kerakmi?
          </li>
          <li>
            Eski README'dagi <code>go get -u github.com/...</code> nega ishlamaydi?
          </li>
          <li>O'rnatilgan 15 ta vositani qanday qilib birdaniga yangilash mumkin?</li>
        </ul>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>go install'ning ikki rejimini farqlaysiz va har birida versiya qayerdan olinishini bilasiz;</li>
            <li>versiya so'rovlarini (latest, qisman, taqqoslash, commit, branch) to'g'ri ishlatasiz;</li>
            <li>prerelease, retract va pseudo-versiyalar qanday ta'sir qilishini tushuntirasiz;</li>
            <li>toolchain almashishi va checksum tekshiruvini bilasiz;</li>
            <li>GOBIN'dagi vositalarni avtomatik yangilaydigan dastur yozasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Dorixona va retsept">
          <p>
            <code>go install pkg@version</code> — dorixonaga borib, dori nomi va dozasini aytish. Farmatsevt (go) omborga
            (proxy) qaraydi: “eng yangisi” desangiz — sinovdan o'tgan eng yangi partiyani beradi, hali klinik sinovdagi
            (prerelease) va qaytarib olingan (retract) partiyalarni bermaydi. Aniq partiya raqamini aytsangiz — aynan
            o'shani beradi, hatto u qaytarib olingan bo'lsa ham.
          </p>
          <p>
            Dorining tarkibi (bog'liqliklar) <strong>ishlab chiqaruvchining retseptidan</strong> olinadi, sizning uydagi
            dorilaringizdan emas — shuning uchun hamma bir xil dori oladi. Va qadoqdagi muhr (checksum) tekshiriladi:
            muhr buzilgan bo'lsa, dori berilmaydi.
          </p>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="nazariya" title="go install qanday ishlaydi">
        <h3>Ikki rejim</h3>
        <Compare
          head={["", "pkg@version (global)", "versiyasiz (modul ichida)"]}
          rows={[
            [
              "Misol",
              <code key="a">go install golang.org/x/tools/gopls@latest</code>,
              <code key="b">go install ./cmd/... yoki go install example.com/tool</code>,
            ],
            ["Joriy go.mod", "E'tiborga olinmaydi (hatto modul ichida bo'lsangiz ham)", "Ishlatiladi: versiya go.mod'dagi require'dan"],
            ["Bog'liqliklar versiyasi", "Vositaning o'z go.mod'idan", "Sizning go.mod'ingizdan (MVS)"],
            ["go.mod o'zgaradimi", "Yo'q", "Yo'q (go install hech qachon go.mod'ni o'zgartirmaydi)"],
            ["Qachon", "Global vositalar: gopls, linter'lar", "O'z dasturlaringiz; loyiha vositalari (eski uslub)"],
          ]}
        />
        <p>
          Birinchi rejim Go 1.16 da qo'shilgan va bugun asosiy usul. U <strong>takrorlanuvchan</strong>: bir xil{" "}
          <code>pkg@v1.2.1</code> hamma joyda bir xil bog'liqliklar bilan yig'iladi, chunki ular vositaning o'z{" "}
          <code>go.mod</code> idan olinadi:
        </p>
        <Terminal
          title="toza muhitda"
          lines={[
            {
              cmd: "go install rsc.io/hello@latest",
              out: `go: downloading rsc.io/hello v1.0.0
go: downloading rsc.io/quote v1.5.1
go: downloading rsc.io/sampler v1.3.0
go: downloading golang.org/x/text v0.0.0-20170915032832-14c0d48ead0c`,
            },
            { cmd: "go list -m rsc.io/quote@latest", out: "rsc.io/quote v1.5.2" },
            {
              cmd: "go version -m ~/go/bin/hello | grep -E 'mod|dep'",
              out: `	mod	rsc.io/hello	v1.0.0	h1:CDmhdOARcor1WuRUvmE46PK91ahrSoEJqiCbf7FA56U=
	dep	golang.org/x/text	v0.0.0-20170915032832-14c0d48ead0c	h1:qgOY...
	dep	rsc.io/quote	v1.5.1	h1:ptSe...
	dep	rsc.io/sampler	v1.3.0	h1:7uVk...`,
            },
          ]}
        />
        <p>
          <code>rsc.io/quote</code> ning eng yangisi <code>v1.5.2</code>, lekin <code>hello</code> o'zining{" "}
          <code>go.mod</code> ida <code>v1.5.1</code> ni talab qiladi — shu o'rnatiladi. “latest” faqat siz nomlagan
          modulga tegishli, uning bog'liqliklariga emas.
        </p>

        <h3>Versiya so'rovlari</h3>
        <Compare
          head={["So'rov", "Ma'nosi", "Misol natijasi"]}
          rows={[
            [<code key="a">@latest</code>, "Eng yuqori reliz (prerelease va retract'siz)", "v1.2.1"],
            [<code key="b">@v1.2.1</code>, "Aniq versiya", "v1.2.1"],
            [<code key="c">@v1 / @v1.1</code>, "Prefiksli eng yuqori reliz", "v1.2.1 / v1.1.0"],
            [<code key="d">@&lt;v1.2.1, @&gt;=v1.1.0</code>, "Taqqoslash: mos keladigan eng yaqin versiya", "v1.1.0 / v1.2.1"],
            [<code key="e">@7f05d217867b</code>, "Commit hash → pseudo-versiya", "v0.0.0-20250915201037-7f05d217867b"],
            [<code key="f">@master, @main</code>, "Branch'ning oxirgi commit'i → pseudo-versiya", "v0.0.0-2025…-7f05d217867b"],
            [<code key="g">@upgrade</code>, "Modul tashqarisida @latest bilan bir xil", "v1.2.1"],
            [<code key="h">@patch</code>, "Joriy versiyaning patch'i — global rejimda ma'nosiz", "can't query version \"patch\" … no existing version is required"],
          ]}
        />
        <p>Bitta modul ustida har bir so'rov qanday hal qilinishini ko'ring:</p>
        <VersionResolver />

        <h3>Prerelease, retract va pseudo-versiya</h3>
        <ul>
          <li>
            <strong>Prerelease</strong> (<code>-rc.1</code>, <code>-beta</code>, <code>-pre1</code>) — <code>@latest</code>{" "}
            ularni faqat modulda <em>bitta ham reliz bo'lmasa</em> tanlaydi. Masalan, <code>rsc.io/quote</code> da{" "}
            <code>v1.5.3-pre1</code> bor, lekin <code>@latest</code> = <code>v1.5.2</code>.
          </li>
          <li>
            <strong>Retract</strong> — muallif keyingi versiyaning <code>go.mod</code> iga{" "}
            <code>retract v1.2.0 // sabab</code> yozadi. Shundan keyin <code>@latest</code>, <code>@v1</code>,{" "}
            <code>@&lt;…</code> so'rovlari v1.2.0 ni o'tkazib yuboradi. Versiya o'chirilmaydi (proxy'dan hech narsa
            o'chmaydi) — aniq <code>@v1.2.0</code> deb so'rasangiz, <code>go install</code> uni jimgina o'rnatadi.
            Ko'rish: <code>go list -m -versions -retracted</code>.
          </li>
          <li>
            <strong>Pseudo-versiya</strong> — teg bo'lmagan commit uchun: <code>v0.0.0-20250915201037-7f05d217867b</code>{" "}
            (asos versiya, UTC vaqt, 12 belgili hash). Tegsiz repo'da <code>@latest</code> ham shunday versiya beradi (
            <code>golang.org/x/example/hello@latest</code>). Branch nomi o'zgaruvchan, pseudo-versiya esa doimiy.
          </li>
        </ul>

        <h3>Bir nechta paket</h3>
        <Terminal
          title="qoida: bitta modul, bitta versiya"
          lines={[
            { cmd: "go install example.com/devtools/cmd/lint@v1.2.1 example.com/devtools/cmd/fmtx@v1.2.1", out: "# ✓ ikkalasi o'rnatildi" },
            { cmd: "go install example.com/devtools/cmd/...@v1.0.0", out: "# ✓ wildcard: moduldagi barcha main paketlar" },
            {
              cmd: "go install rsc.io/hello@v1.0.0 golang.org/x/example/hello@latest",
              out: "go: golang.org/x/example/hello@latest: all arguments must refer to packages in the same module at the same version (@v1.0.0)",
            },
          ]}
        />
        <p>
          Turli modullardagi vositalar alohida buyruqlar bilan o'rnatiladi (skriptda — sikl). Sabab: har bir{" "}
          <code>pkg@version</code> o'z bog'liqliklar grafi bilan alohida “main module” sifatida yig'iladi.
        </p>
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="toolchain" title="Toolchain almashishi va xavfsizlik">
        <h3>Vosita yangiroq Go talab qilsa</h3>
        <Terminal
          title="lokal Go 1.26.0, vosita go.mod'ida: go 1.27.4"
          lines={[
            {
              cmd: "GOTOOLCHAIN=local go install example.com/newtool@v1.0.0",
              out: "go: example.com/newtool@v1.0.0: example.com/newtool@v1.0.0 requires go >= 1.27.4 (running go 1.26.0; GOTOOLCHAIN=local)",
            },
            {
              cmd: "go install example.com/newtool@v1.0.0          # standart GOTOOLCHAIN=auto",
              out: "go: example.com/newtool@v1.0.0 requires go >= 1.27.4; switching to go1.27.4\ngo: downloading go1.27.4 (linux/amd64)",
            },
            { cmd: "go version -m ~/go/bin/newtool | head -1", out: "/home/user/go/bin/newtool: go1.27.4" },
            { cmd: "go version", out: "go version go1.26.0 linux/amd64   # tizimdagi Go o'zgarmadi" },
          ]}
        />
        <p>
          <code>GOTOOLCHAIN=auto</code> (standart, <Link href="/learn/1-3">1.3</Link> dars) bilan go kerakli toolchain'ni
          modul sifatida yuklab oladi va build'ni unga topshiradi. Tizimdagi Go tegilmaydi. Korporativ muhitda{" "}
          <code>GOTOOLCHAIN=local</code> bo'lsa — aniq xato va Go'ni yangilash kerak.
        </p>

        <h3>Checksum: nima o'rnatilayotganiga ishonch</h3>
        <p>
          Har bir yuklangan modul zip'ining xeshi <code>sum.golang.org</code> (checksum database) dagi yozuv bilan
          solishtiriladi. Bu global, faqat qo'shiladigan jurnal: muallif tegni keyinchalik boshqa kodga ko'chirsa yoki proxy
          o'zgartirilgan fayl bersa, <code>go install</code> to'xtaydi (<code>SECURITY ERROR</code>). Xeshlar binary'ga ham
          yoziladi — yuqoridagi <code>h1:CDmh…</code> qatorlari.
        </p>
        <Terminal
          title="toolchain checksum'siz yuklanmaydi"
          lines={[
            {
              cmd: "GOSUMDB=off go install example.com/newtool@v1.0.0",
              out: "go: download go1.27.4: golang.org/toolchain@v0.0.1-go1.27.4.linux-amd64: verifying module: checksum database disabled by GOSUMDB=off",
            },
          ]}
        />
        <p>
          Xususiy repolar uchun (<code>github.com/yourcompany/*</code>) proxy va checksum database ularni ko'ra olmaydi —{" "}
          <code>GOPRIVATE</code> o'rnatiladi (<Link href="/learn/1-7">1.7</Link> dars):
        </p>
        <CodeBlock lang="bash" code={`go env -w GOPRIVATE='github.com/yourcompany/*'\ngo install github.com/yourcompany/deploy-cli@v2.3.0   # to'g'ridan-to'g'ri git orqali`} />
        <Callout type="warning" title="Typo yoki xususiy repo">
          <p>Mavjud bo'lmagan yo'l proxy'da 404 beradi, keyin go to'g'ridan-to'g'ri git'ga o'tadi (<code>GOPROXY=…,direct</code>):</p>
          <CodeBlock
            lang="text"
            code={`go: rsc.io/nope/cmd/x@latest: module rsc.io/nope/cmd/x: git ls-remote -q --end-of-options origin in …: exit status 128:
	fatal: could not read Username for 'https://github.com': terminal prompts disabled
Confirm the import path was entered correctly.
If this is a private repository, see https://golang.org/doc/faq#git_https for additional information.`}
          />
          <p>
            “Username” so'ralishi ko'pincha parol emas, <strong>noto'g'ri yo'l</strong> belgisi: GitHub mavjud bo'lmagan
            repo uchun autentifikatsiya so'raydi. Avval yo'lni tekshiring.
          </p>
        </Callout>
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Kod misollari">
        <h3>1. go get emas, go install</h3>
        <p>
          Go 1.16 gacha vositalar <code>go get -u github.com/x/tool</code> bilan o'rnatilardi. Endi <code>go get</code> faqat{" "}
          <code>go.mod</code> dagi bog'liqliklarni boshqaradi, modul tashqarisida esa umuman ishlamaydi:
        </p>
        <Terminal
          title="eski README'dagi buyruq"
          lines={[
            {
              cmd: "go get rsc.io/hello@latest",
              out: `go: go.mod file not found in current directory or any parent directory.
	'go get' is no longer supported outside a module.
	To build and install a command, use 'go install' with a version,
	like 'go install example.com/cmd@latest'
	For more information, see https://golang.org/doc/go-get-install-deprecation
	or run 'go help get' or 'go help install'.`,
            },
          ]}
        />
        <Compare
          head={["Vazifa", "Buyruq"]}
          rows={[
            ["Global vositani o'rnatish / yangilash", <code key="a">go install pkg@latest</code>],
            ["Loyihaga bog'liqlik qo'shish", <code key="b">go get example.com/lib@v1.4.0</code>],
            ["Loyihaga vosita qo'shish (Go 1.24+)", <code key="c">go get -tool example.com/cmd/x@v1.2.1</code>],
            ["Loyiha vositasini ishga tushirish", <code key="d">go tool x</code>],
            ["O'z dasturlaringizni GOBIN'ga", <code key="e">go install ./cmd/...</code>],
          ]}
        />

        <h3>2. Modul ichida: versiya go.mod'dan</h3>
        <Terminal
          title="example.com/proj moduli ichida"
          lines={[
            {
              cmd: "go install example.com/devtools/cmd/lint",
              out: "no required module provides package example.com/devtools/cmd/lint; to add it:\n\tgo get example.com/devtools/cmd/lint",
            },
            { cmd: "go get example.com/devtools@v1.1.0 && grep devtools go.mod", out: "require example.com/devtools v1.1.0 // indirect" },
            { cmd: "go install example.com/devtools/cmd/lint && lint", out: "lint v1.1.0        # go.mod'dagi versiya" },
            { cmd: "go install example.com/devtools/cmd/lint@latest && lint", out: "lint v1.2.1        # @version — go.mod e'tiborsiz" },
            { cmd: "grep devtools go.mod", out: "require example.com/devtools v1.1.0 // indirect   # o'zgarmadi" },
            { cmd: "go install ./... && ls ~/go/bin", out: "api  lint  migrate  ...   # o'z main paketlaringiz" },
          ]}
        />
        <p>
          Versiyasiz rejim Go 1.24 gacha loyiha vositalarini qotirishning asosiy usuli edi (<code>tools.go</code> fayli
          bilan). Bugun buning o'rniga <code>tool</code> direktivasi va <code>go tool</code> (
          <Link href="/learn/1-6">1.6</Link> dars) — vosita GOBIN'ga umuman tushmaydi va loyihaning har bir a'zosida bir xil
          versiya ishlaydi.
        </p>

        <h3>3. Real vosita: gobin-update</h3>
        <p>
          O'rnatilgan vositalar eskiradi. Quyidagi dastur GOBIN'dagi har bir binary'ning build info'sidan modul va versiyani
          o'qiydi, proxy'dan <code>@latest</code> ni so'raydi va (<code>-u</code> bilan) yangilaydi:
        </p>
        <CodeBlock
          title="gobin-update/main.go"
          highlight={[32, 53, 58, 62, 73]}
          code={`
            // Command gobin-update GOBIN'dagi vositalarni tekshiradi va (-u bilan) yangilaydi.
            package main

            import (
                "debug/buildinfo"
                "flag"
                "fmt"
                "os"
                "os/exec"
                "path/filepath"
                "strings"
            )

            func goEnv(key string) string {
                out, err := exec.Command("go", "env", key).Output()
                if err != nil {
                    return ""
                }
                return strings.TrimSpace(string(out))
            }

            func gobin() string {
                if d := goEnv("GOBIN"); d != "" {
                    return d
                }
                gopath := filepath.SplitList(goEnv("GOPATH"))
                return filepath.Join(gopath[0], "bin")
            }

            // latest modulning @latest versiyasini proxy'dan so'raydi.
            func latest(mod string) (string, error) {
                out, err := exec.Command("go", "list", "-m", "-f", "{{.Version}}", mod+"@latest").Output()
                if err != nil {
                    return "", fmt.Errorf("go list %s@latest: %w", mod, err)
                }
                return strings.TrimSpace(string(out)), nil
            }

            func main() {
                update := flag.Bool("u", false, "eskirgan vositalarni qayta o'rnatish")
                flag.Parse()

                dir := gobin()
                entries, err := os.ReadDir(dir)
                if err != nil {
                    fmt.Fprintln(os.Stderr, err)
                    os.Exit(1)
                }
                for _, e := range entries {
                    if e.IsDir() {
                        continue
                    }
                    bi, err := buildinfo.ReadFile(filepath.Join(dir, e.Name()))
                    if err != nil {
                        continue // Go binary emas
                    }
                    cur := bi.Main.Version
                    if cur == "" || cur == "(devel)" {
                        fmt.Printf("%-8s %-30s lokal build — o'tkazildi\\n", e.Name(), bi.Path)
                        continue
                    }
                    want, err := latest(bi.Main.Path)
                    if err != nil {
                        fmt.Printf("%-8s %-30s xato: %v\\n", e.Name(), bi.Path, err)
                        continue
                    }
                    if cur == want {
                        fmt.Printf("%-8s %-30s %s ✓\\n", e.Name(), bi.Path, cur)
                        continue
                    }
                    fmt.Printf("%-8s %-30s %s → %s\\n", e.Name(), bi.Path, cur, want)
                    if *update {
                        cmd := exec.Command("go", "install", bi.Path+"@"+want)
                        cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
                        if err := cmd.Run(); err != nil {
                            fmt.Fprintln(os.Stderr, "  o'rnatilmadi:", err)
                        }
                    }
                }
            }
          `}
          output={`$ gobin-update -u
api      example.com/proj/cmd/api       lokal build — o'tkazildi
fmtx     example.com/devtools/cmd/fmtx  v1.0.0 → v1.2.1
hello    rsc.io/hello                   v1.0.0 ✓
lint     example.com/devtools/cmd/lint  v1.0.0 → v1.2.1
migrate  example.com/proj/cmd/migrate   lokal build — o'tkazildi
newtool  example.com/newtool            v1.0.0 ✓

$ gobin-update
...
fmtx     example.com/devtools/cmd/fmtx  v1.2.1 ✓
lint     example.com/devtools/cmd/lint  v1.2.1 ✓`}
        />
        <p>
          Muhim detal: <code>bi.Path</code> — paket yo'li (<code>…/cmd/lint</code>), <code>bi.Main.Path</code> — modul
          yo'li (<code>example.com/devtools</code>). <code>@latest</code> modul uchun so'raladi, o'rnatish esa paket yo'li
          bilan. <code>(devel)</code> — <code>go install ./...</code> bilan lokal o'rnatilgan, ularni proxy'dan yangilab
          bo'lmaydi.
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="go install pkg@version — qadamlar">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <strong>Modulni topish.</strong> <code>golang.org/x/tools/gopls</code> — paket yo'li. Go uni modul yo'li
              prefikslariga ajratib, proxy'dan so'raydi (eng uzun prefiksdan): <code>golang.org/x/tools/gopls</code> o'z
              modulimi? Bo'lmasa <code>golang.org/x/tools</code>…
            </li>
            <li>
              <strong>Versiyani hal qilish.</strong> <code>GET $GOPROXY/&lt;modul&gt;/@v/list</code> (yoki{" "}
              <code>@latest</code>, commit uchun <code>@v/&lt;hash&gt;.info</code>), keyin eng yangi versiyaning{" "}
              <code>go.mod</code> idan <code>retract</code> ro'yxati o'qiladi va so'rov qoidalari qo'llanadi.
            </li>
            <li>
              <strong>Tekshiruvlar.</strong> Modulning <code>go.mod</code> ida <code>replace</code>/<code>exclude</code>{" "}
              bo'lmasligi kerak (aks holda “main module” sifatida boshqacha talqin qilinardi — 1.6 dars).{" "}
              <code>go</code> qatori lokal versiyadan yuqori bo'lsa — toolchain almashishi.
            </li>
            <li>
              <strong>Yuklash va tekshirish.</strong> <code>.mod</code> va <code>.zip</code> lar <code>GOMODCACHE</code>{" "}
              ga yuklanadi, xeshlar <code>GOSUMDB</code> bilan solishtiriladi.
            </li>
            <li>
              <strong>Build.</strong> Vaqtinchalik “main module” — nomlangan modul, bog'liqliklar MVS bilan uning{" "}
              <code>go.mod</code> idan. Keyin oddiy <code>go build</code> (<Link href="/learn/1-12">1.12</Link> dars): build
              keshi, compile, link.
            </li>
            <li>
              <strong>O'rnatish.</strong> <code>go install -n</code> ko'rsatganidek:{" "}
              <code>mkdir -p $GOBIN/</code> va <code>mv $WORK/b001/exe/a.out $GOBIN/lint</code> — xuddi go build'dagi kabi, faqat
              manzil GOBIN.
            </li>
          </ol>
          <p>
            Proxy protokoli oddiy HTTP GET va statik fayllar, shuning uchun <code>file://</code> papka ham proxy bo'la oladi.
            Bu darsdagi <code>example.com/devtools</code> misollari aynan shunday lokal proxy (<code>@v/list</code>,{" "}
            <code>.info</code>, <code>.mod</code>, <code>.zip</code>) bilan tekshirilgan.
          </p>
        </Callout>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "🧠", title: "Muharrir vositalari", body: "go install golang.org/x/tools/gopls@latest — VS Code / GoLand / Neovim uchun language server." },
            { icon: "🧹", title: "Global linter va formatlovchilar", body: "golangci-lint, gofumpt, staticcheck — aniq versiya bilan, jamoa bir xil versiyani ishlatishi uchun." },
            { icon: "🧪", title: "Beta-testing", body: "go install example.com/tool@v2.0.0-rc.1 — prerelease faqat aniq so'ralganda." },
            { icon: "🔧", title: "Fix'ni kutmasdan", body: "go install example.com/tool@<commit> — tuzatish merge qilindi, lekin reliz hali yo'q." },
            { icon: "🏗️", title: "O'z dasturlaringiz", body: "go install ./cmd/... — lokal ishlab chiqilayotgan CLI'larni PATH orqali ishlatish." },
            { icon: "🤖", title: "CI runner sozlash", body: "Aniq versiyali go install ro'yxati yoki go.mod tool direktivasi + go tool." },
          ]}
        />
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>Skript va CI'da aniq versiya</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`go install golang.org/x/tools/gopls@latest\ngo install example.com/devtools/cmd/lint@master`} />}
          good={<CodeBlock lang="bash" code={`go install golang.org/x/tools/gopls@v0.25.0\ngo install example.com/devtools/cmd/lint@v1.2.1`} />}
        />
        <p>
          <code>@latest</code> va branch nomlari vaqt o'tishi bilan boshqa versiyaga ishora qiladi. Lokal terminalda qulay,
          avtomatlashtirishda esa “kecha ishlagan edi” muammosini keltirib chiqaradi.
        </p>

        <h3>Turli modullar — alohida buyruqlar</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`go install a.com/x@v1 b.com/y@v2   # all arguments must refer to ... same module`} />}
          good={
            <CodeBlock
              lang="bash"
              code={`for t in a.com/x@v1.0.0 b.com/y@v2.3.1; do\n  go install "$t" || exit 1\ndone`}
            />
          }
        />

        <h3>Loyiha vositalari — go.mod'da, global emas</h3>
        <DoDont
          bad={<CodeBlock lang="text" code={`CONTRIBUTING.md:\n  go install example.com/devtools/cmd/fmtx@v1.2.1\n  # har kim o'zi o'rnatadi, versiyalar tez orada farqlanadi`} />}
          good={<CodeBlock lang="bash" code={`go get -tool example.com/devtools/cmd/fmtx@v1.2.1\ngo tool fmtx   # versiya go.mod'da, hamma bir xil`} />}
        />

        <h3>GOSUMDB'ni o'chirmang</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`go env -w GOSUMDB=off      # xususiy repo ishlamagani uchun`} />}
          good={<CodeBlock lang="bash" code={`go env -w GOPRIVATE='github.com/yourcompany/*'   # faqat o'z repolaringiz uchun`} />}
        />
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. “Retract qilingan versiya o'rnatilmaydi” deb o'ylash">
          <p>
            Retract faqat so'rovlarga ta'sir qiladi. <code>go install x@v1.2.0</code> retract qilingan versiyani ogohlantirishsiz
            o'rnatadi. Eski skriptlardagi aniq versiyalarni <code>go list -m -versions -retracted</code> bilan tekshiring.
          </p>
        </Callout>
        <Callout type="warning" title="2. all arguments must refer to packages in the same module at the same version">
          <p>Bir buyruqda turli modullar yoki bir modulning turli versiyalari. Har bir modul uchun alohida go install.</p>
        </Callout>
        <Callout type="warning" title="3. requires go >= 1.X (GOTOOLCHAIN=local)">
          <p>
            Vosita yangiroq Go bilan yozilgan, toolchain almashishi o'chiq. Yechim: Go'ni yangilash, <code>GOTOOLCHAIN=auto</code>{" "}
            bilan bir martalik o'rnatish yoki vositaning eskiroq versiyasi.
          </p>
        </Callout>
        <Callout type="warning" title="4. The go.mod file … contains one or more replace directives">
          <p>
            Vosita muallifi <code>go.mod</code> da <code>replace</code> qoldirgan. <code>@version</code> bilan o'rnatib
            bo'lmaydi — repo'ni klonlab, ichida <code>go install .</code> qiling (1.6 dars).
          </p>
        </Callout>
        <Callout type="warning" title="5. go get -u … bilan vosita o'rnatishga urinish">
          <p>
            Modul tashqarisida <code>go get</code> ishlamaydi, modul ichida esa vosita sizning <code>go.mod</code> ingizga
            bog'liqlik sifatida yoziladi. Global vositalar uchun — <code>go install pkg@version</code>.
          </p>
        </Callout>
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <Compare
          head={["", "go install pkg@v", "go get -tool + go tool", "brew / apt", "Yuklab olingan binary"]}
          rows={[
            ["Versiya qotirilgan", "Buyruqda", "go.mod'da", "Paket menejeri", "Qo'lda"],
            ["Go kerakmi", "Ha", "Ha", "Yo'q", "Yo'q"],
            ["Bog'liqliklar", "Vositaning go.mod'i", "Loyiha go.mod'i bilan birlashadi (MVS)", "—", "—"],
            ["Xavfsizlik", "sum.golang.org", "go.sum", "Paket imzosi", "Checksum'ni o'zingiz tekshirasiz"],
            ["Qachon", "Global dev vositalar", "Loyiha vositalari", "Go'siz foydalanuvchilar", "CI, Docker"],
          ]}
        />
        <Compare
          head={["Til", "Global vosita o'rnatish", "Versiya qotirish"]}
          rows={[
            ["Go", "go install pkg@latest", "pkg@v1.2.1, go.mod tool"],
            ["Node.js", "npm install -g pkg", "pkg@1.2.1, npx"],
            ["Python", "pipx install pkg", "pkg==1.2.1"],
            ["Rust", "cargo install pkg", "--version 1.2.1"],
          ]}
        />
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "go install pkg@latest va modul ichidagi go install pkg farqi?",
              a: (
                <p>
                  <code>@version</code> bilan joriy <code>go.mod</code> e'tiborga olinmaydi: nomlangan modul vaqtinchalik main
                  module bo'ladi va bog'liqliklar uning o'z <code>go.mod</code> idan olinadi — natija hamma joyda bir xil.
                  Versiyasiz rejimda paket va uning bog'liqliklari joriy modulning <code>go.mod</code> idagi versiyalar bilan
                  yig'iladi; paket go.mod'da bo'lmasa — xato.
                </p>
              ),
            },
            {
              q: "@latest qaysi versiyani tanlaydi?",
              a: (
                <p>
                  Eng yuqori semver reliz, retract qilinganlarsiz. Prerelease'lar faqat reliz umuman bo'lmasa olinadi. Teg
                  bo'lmasa — standart branch'ning oxirgi commit'i uchun pseudo-versiya. “Latest” faqat nomlangan modulga
                  tegishli, bog'liqliklarga emas.
                </p>
              ),
            },
            {
              q: "Retract nima va u go install'ga qanday ta'sir qiladi?",
              a: (
                <p>
                  Muallif yangi versiya <code>go.mod</code> ida <code>retract vX.Y.Z</code> deb e'lon qiladi. Versiya
                  proxy'dan o'chmaydi, lekin <code>@latest</code>, qisman va taqqoslash so'rovlari uni o'tkazib yuboradi. Aniq
                  versiya bilan so'ralsa, o'rnatiladi.
                </p>
              ),
            },
            {
              q: "Nega go get bilan vosita o'rnatish to'xtatildi?",
              a: (
                <p>
                  <code>go get</code> ikki ishni aralashtirardi: go.mod bog'liqliklarini boshqarish va binary o'rnatish. Natijada
                  vosita o'rnatish loyiha go.mod'ini o'zgartirar, global o'rnatish esa takrorlanuvchan emas edi. Go 1.16 da{" "}
                  <code>go install pkg@version</code> qo'shildi, Go 1.18 dan <code>go get</code> faqat bog'liqliklar uchun.
                </p>
              ),
            },
            {
              q: "Vosita go 1.27 talab qiladi, sizda 1.26. Nima bo'ladi?",
              a: (
                <p>
                  <code>GOTOOLCHAIN=auto</code> (standart) bo'lsa go <code>golang.org/toolchain</code> modulidan go1.27.x ni
                  yuklab oladi (checksum bilan tekshirib) va build'ni unga topshiradi; binary <code>go1.27.x</code> bilan
                  yig'ilgan bo'ladi, tizimdagi Go o'zgarmaydi. <code>GOTOOLCHAIN=local</code> da —{" "}
                  <code>requires go &gt;= …</code> xatosi.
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
              q: "Modul versiyalari: v1.4.0, v1.5.0, v1.6.0-beta.1. go install …@latest qaysini o'rnatadi?",
              options: ["v1.6.0-beta.1", "v1.5.0", "v1.4.0", "Xato beradi"],
              answer: 1,
              explain: "Reliz bor ekan, prerelease @latest'ga kirmaydi.",
            },
            {
              q: "v1.5.0 keyingi versiyada retract qilingan. go install …@v1.5.0 nima qiladi?",
              options: ["Xato beradi", "v1.5.0 ni o'rnatadi", "v1.4.0 ga tushadi", "Eng yangisini o'rnatadi"],
              answer: 1,
              explain: "Retract faqat so'rovlarga ta'sir qiladi; aniq versiya baribir o'rnatiladi.",
            },
            {
              q: "go install rsc.io/hello@latest — rsc.io/quote ning qaysi versiyasi ishlatiladi?",
              options: [
                "rsc.io/quote ning eng yangisi",
                "Joriy loyihaning go.mod'idagi",
                "rsc.io/hello ning go.mod'ida talab qilingani (MVS)",
                "Tasodifiy",
              ],
              answer: 2,
              explain: "Bog'liqliklar o'rnatilayotgan modulning o'z go.mod'idan. Shuning uchun quote v1.5.1, garchi v1.5.2 mavjud bo'lsa ham.",
            },
            {
              q: "go install a.com/x@v1.0.0 b.com/y@v1.0.0 natijasi?",
              options: [
                "Ikkalasi o'rnatiladi",
                "Faqat birinchisi",
                "all arguments must refer to packages in the same module at the same version",
                "go.mod topilmadi xatosi",
              ],
              answer: 2,
              explain: "Bir buyruqda faqat bitta modulning bitta versiyasidagi paketlar.",
            },
            {
              q: "Modul ichida go install example.com/tool@latest. go.mod'da tool v1.0.0 bor. Natija?",
              options: [
                "v1.0.0 o'rnatiladi",
                "Eng yangisi o'rnatiladi, go.mod o'zgarmaydi",
                "Eng yangisi o'rnatiladi va go.mod yangilanadi",
                "Xato: modul ichida @version mumkin emas",
              ],
              answer: 1,
              explain: "@version bilan joriy go.mod e'tiborga olinmaydi; go install hech qachon go.mod'ni o'zgartirmaydi.",
            },
            {
              q: "Modul tashqarisida go get example.com/tool@latest nima beradi?",
              options: ["Vositani o'rnatadi", "Faqat yuklab oladi", "'go get' is no longer supported outside a module", "go.mod yaratadi"],
              answer: 2,
              explain: "go get endi faqat go.mod bog'liqliklarini boshqaradi; vositalar uchun go install pkg@version.",
            },
          ]}
        />
      </Section>

      {/* 13 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="Versiya so'rovlari laboratoriyasi" level="boshlang'ich">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <code>go list -m -versions rsc.io/quote</code> — prerelease'larni toping. <code>go list -m rsc.io/quote@latest</code>{" "}
              va <code>@v1.5.3-pre1</code> natijalarini solishtiring.
            </li>
            <li>
              <code>go install rsc.io/hello@latest</code>, keyin <code>go version -m $(go env GOPATH)/bin/hello</code> —{" "}
              <code>dep rsc.io/quote</code> versiyasi nega eng yangisi emas?
            </li>
            <li>
              <code>go list -m golang.org/x/example/hello@latest</code> — pseudo-versiyani qismlarga ajrating (vaqt, hash).
              Xuddi shu hash bilan <code>@&lt;hash&gt;</code> orqali o'rnating.
            </li>
            <li>
              Ikki turli moduldagi vositani bitta <code>go install</code> bilan o'rnatishga urinib, xato matnini o'qing.
            </li>
            <li>
              Bo'sh papkada <code>go get rsc.io/hello@latest</code> — xabar nimani tavsiya qiladi?
            </li>
          </ol>
        </Exercise>

        <Exercise
          title="gobin-update'ni kengaytirish"
          level="o'rta"
          solution={
            <div className="space-y-2 text-sm">
              <p>
                <code>main()</code> dagi siklda Go versiyasini solishtirish va <code>-n</code> (dry-run) bayrog'i:
              </p>
              <CodeBlock
                code={`
                  dryRun := flag.Bool("n", false, "faqat ko'rsatish, o'rnatmaslik")
                  // ...
                  goVer := goEnv("GOVERSION") // masalan go1.26.0
                  // ...
                  stale := ""
                  if bi.GoVersion != goVer {
                      stale = " (" + bi.GoVersion + " bilan yig'ilgan)"
                  }
                  if cur == want {
                      fmt.Printf("%-8s %-30s %s ✓%s\\n", e.Name(), bi.Path, cur, stale)
                      continue
                  }
                  fmt.Printf("%-8s %-30s %s → %s%s\\n", e.Name(), bi.Path, cur, want, stale)
                  if *dryRun {
                      fmt.Printf("  go install %s@%s\\n", bi.Path, want)
                      continue
                  }
                  if *update { /* ... */ }
                `}
              />
              <p>
                Go versiyasi farqi muhim: vosita eski Go bilan yig'ilgan bo'lsa, unda yangi standart kutubxonadagi xavfsizlik
                tuzatishlari yo'q. Bunday vositani xuddi shu versiyada qayta o'rnatish ham foydali (
                <code>go install pkg@v1.2.1</code> joriy Go bilan qayta yig'adi).
              </p>
            </div>
          }
        >
          <p>
            Darsdagi <code>gobin-update</code> ga qo'shing: (1) <code>-n</code> — o'rnatmasdan, bajariladigan{" "}
            <code>go install</code> buyruqlarini chiqarish; (2) har bir vosita qaysi Go versiyasi bilan yig'ilganini (
            <code>bi.GoVersion</code>) joriy <code>go env GOVERSION</code> bilan solishtirib, farq bo'lsa belgilash.
          </p>
        </Exercise>
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "go install ikki rejimda: pkg@version (joriy go.mod e'tiborsiz, takrorlanuvchan) va versiyasiz (modul ichida, versiya go.mod'dan).",
            "@version bilan bog'liqliklar o'rnatilayotgan modulning o'z go.mod'idan olinadi — “latest” faqat nomlangan modulga tegishli.",
            "So'rovlar: @latest, @v1.2.1, @v1 / @v1.2, @<v2 / @>=v1.1, @commit, @branch. Branch va commit pseudo-versiyaga aylanadi.",
            "@latest prerelease'ni faqat reliz bo'lmasa oladi; retract qilinganlarni o'tkazib yuboradi. Aniq versiya retract bo'lsa ham o'rnatiladi.",
            "Bir buyruqda faqat bitta modulning bitta versiyasi; turli modullar — alohida go install.",
            "Vosita yangiroq Go talab qilsa, GOTOOLCHAIN=auto kerakli toolchain'ni yuklab oladi; tizimdagi Go o'zgarmaydi.",
            "Har bir yuklama sum.golang.org bilan tekshiriladi; xususiy repolar uchun GOSUMDB=off emas, GOPRIVATE.",
            "go get endi faqat bog'liqliklar uchun. Global vositalar — go install pkg@version, loyiha vositalari — go get -tool + go tool.",
          ]}
        />
      </Section>
    </>
  );
}
