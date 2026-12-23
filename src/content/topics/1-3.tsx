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
import { ToolchainPicker } from "@/components/viz/1-3-toolchain-picker";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.3",
  summary:
    "Go'ni Linux, macOS va Windows'da to'g'ri o'rnatish, tekshirish, yangilash va o'chirish; bitta mashinada bir nechta versiya bilan ishlash, GOTOOLCHAIN asoslari, CI va Docker uchun takrorlanadigan muhit.",
  level: "boshlang'ich",
  minutes: 30,
  prerequisites: ["1-2"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          “Go'ni o'rnatish” bir qarashda besh daqiqalik ish: yuklab oldim, o'rnatdim, tamom. Lekin real jamoalarda eng ko'p
          vaqt yeydigan muammolarning bir qismi aynan shu yerdan chiqadi:
        </p>
        <ul>
          <li>
            <strong>“Menda ishlayapti-ku!”</strong> — dasturchida Go 1.27, CI serverda Go 1.22: kod CI'da kompilyatsiya
            bo'lmaydi yoki boshqacha ishlaydi.
          </li>
          <li>
            <strong>Ikki xil Go.</strong> <code>apt install golang-go</code> eski versiyani <code>/usr/bin/go</code> ga
            qo'ydi, keyin rasmiy arxiv <code>/usr/local/go</code> ga o'rnatildi. Terminal qaysi birini ishga tushirayotganini
            hech kim bilmaydi.
          </li>
          <li>
            <strong>Ustiga yozib yangilash.</strong> Yangi arxivni eski papka ustiga ochish — eski fayllar qolib ketadi va
            g'alati kompilyatsiya xatolari paydo bo'ladi.
          </li>
          <li>
            <strong>Yopiq tarmoq.</strong> Bank serverida internet yo'q, <code>go</code> esa kerakli toolchain'ni yuklab
            olmoqchi bo'lib osilib qoladi.
          </li>
        </ul>
        <p>
          Senior dasturchi Go'ni shunchaki “o'rnatib” qo'ymaydi. U <strong>qaysi</strong> Go ishlayotganini, u{" "}
          <strong>qayerdan</strong> kelganini va jamoadagi har bir mashinada (laptop, CI, Docker) <strong>bir xil</strong>{" "}
          versiya bo'lishini nazorat qiladi.
        </p>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>Go'ni istalgan OS'da rasmiy usulda o'rnatib, natijani tekshira olasiz;</li>
            <li>Go distributivi ichida nima borligini va u nega hech narsaga bog'liq emasligini tushunasiz;</li>
            <li>PATH bilan bog'liq muammolarni topib, tuzata olasiz;</li>
            <li>
              Go'ni to'g'ri yangilaysiz, bir nechta versiyani yonma-yon ishlatasiz va <code>GOTOOLCHAIN</code> nima
              qilishini bilasiz;
            </li>
            <li>CI va Docker'da Go versiyasini <code>go.mod</code> bilan bir xil qilib bog'lay olasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Ustaning asboblar qutisi">
          <p>
            Go distributivi — bu <strong>to'liq jihozlangan asboblar qutisi</strong>. Ichida hammasi bor: arra
            (kompilyator), bolg'a (linker), o'lchov lentasi (<code>go vet</code>), hatto qurilish materiallari katalogi
            (standart kutubxonaning manba kodi). Qo'shnidan biror narsa so'rab chiqish shart emas.
          </p>
          <p>
            <strong>O'rnatish</strong> — qutini ustaxonaga olib kelib qo'yish. <strong>PATH</strong> — qutini qo'l yetadigan
            joyga qo'yish: quti omborda turgan bo'lsa ham, qo'lingiz yetmasa foydasi yo'q. Agar ustaxonada{" "}
            <strong>ikkita</strong> quti bo'lsa (biri eski, zanglagan), qo'lingiz qaysi biriga birinchi tegsa, o'shani
            olasiz. Ikki xil Go muammosi aynan shu.
          </p>
          <p>
            <strong>GOTOOLCHAIN</strong> esa — ustaxona menejeri. Buyurtmada “bu ishga 2027-yilgi model kerak” deb
            yozilgan bo'lsa-yu, sizda 2026-yilgisi bo'lsa, menejer kerakli qutini omborga buyurtma qilib, ishni o'sha
            bilan bajaradi.
          </p>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="ichida-nima" title="Go distributivi ichida nima bor?">
        <p>
          Go rasmiy sayti (<code>go.dev/dl</code>) har bir OS va protsessor arxitekturasi uchun tayyor paket beradi. Go
          1.27.4 ni Linux'da ochsangiz, taxminan 270 MB lik bitta papka hosil bo'ladi:
        </p>
        <CodeBlock
          lang="text"
          title="/usr/local/go — tuzilishi"
          code={`
            /usr/local/go/
            ├── bin/
            │   ├── go          ← asosiy buyruq: build, run, test, mod, env…
            │   └── gofmt       ← kod formatlovchi
            ├── pkg/tool/linux_amd64/
            │   ├── compile     ← kompilyator (.go → obyekt fayl)
            │   ├── link        ← linker (obyektlar → bitta binary)
            │   ├── asm, cgo, cover, vet, fix …
            ├── src/            ← standart kutubxona va runtime'ning MANBA kodi
            │   ├── fmt/ net/http/ runtime/ …
            ├── lib/            ← vaqt zonalari bazasi va boshqa ma'lumotlar
            ├── go.env          ← standart sozlamalar (GOPROXY, GOTOOLCHAIN…)
            └── VERSION         ← go1.27.4
          `}
        />
        <h3>Uchta muhim xulosa</h3>
        <ol>
          <li>
            <strong>Hech qanday tashqi bog'liqlik yo'q.</strong> Go o'z kompilyatori va linkeri bilan keladi. Java uchun
            JDK, C uchun gcc, Python uchun pip kerak bo'lgan joyda Go'ga faqat shu papka kifoya. (Istisno: <code>cgo</code>{" "}
            ishlatsangiz C kompilyatori kerak bo'ladi. Bu haqda keyingi bo'limlarda.)
          </li>
          <li>
            <strong>Standart kutubxona manba ko'rinishida keladi.</strong> <code>src/net/http</code> ni ochib, HTTP server
            qanday yozilganini o'qish mumkin. Bu Go'ni o'rganishning eng yaxshi usullaridan biri.
          </li>
          <li>
            <strong>Production serverga Go kerak emas.</strong> Go kompilyatsiyadan keyin bitta mustaqil binary fayl beradi.
            Serverga faqat shu fayl ko'chiriladi. Go faqat <em>dasturchi</em> va <em>CI</em> mashinasida bo'ladi.
          </li>
        </ol>
        <p>
          Bu papka qayerda joylashgani <code>GOROOT</code> deyiladi. Uni keyingi darsda (
          <Link href="/learn/1-4">1.4 — GOROOT</Link>) batafsil o'rganamiz. Hozircha bir qoidani eslab qoling:{" "}
          <strong>GOROOT ni qo'lda sozlamang</strong>. <code>go</code> uni o'zi topadi.
        </p>
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="ornatish" title="O'rnatish: uch OS, uch yo'l">
        <p>
          Go'ni o'rnatishning uch asosiy yo'li bor: <strong>rasmiy arxiv/installer</strong> (tavsiya etiladi),{" "}
          <strong>OS paket menejeri</strong> (qulay, lekin versiyasi eski bo'lishi mumkin) va <strong>konteyner</strong>{" "}
          (CI va Docker uchun).
        </p>

        <h3>Linux (rasmiy arxiv)</h3>
        <StepPlayer
          title="Linux'da o'rnatish — qadam-baqadam"
          interval={4500}
          steps={[
            {
              title: "1. Yuklab olish",
              body: (
                <>
                  <p>
                    <code>go.dev/dl</code> dan arxitekturangizga mos arxivni oling. <code>uname -m</code> buyrug'i{" "}
                    <code>x86_64</code> desa — <code>amd64</code>, <code>aarch64</code> desa — <code>arm64</code>.
                  </p>
                  <CodeBlock lang="bash" code={`curl -LO https://go.dev/dl/go1.27.4.linux-amd64.tar.gz`} />
                </>
              ),
            },
            {
              title: "2. Checksum'ni tekshirish",
              body: (
                <>
                  <p>
                    Saytdagi SHA256 qiymat bilan solishtiring. Bu fayl yo'lda buzilmaganini va almashtirilmaganini
                    kafolatlaydi. Server skriptlarida bu qadamni tashlab ketmang.
                  </p>
                  <CodeBlock lang="bash" code={`sha256sum go1.27.4.linux-amd64.tar.gz`} />
                </>
              ),
            },
            {
              title: "3. Eskisini o'chirib, ochish",
              body: (
                <>
                  <p>
                    <strong>Muhim:</strong> avval eski papkani o'chiring. Arxivni eski <code>/usr/local/go</code> ustiga
                    ochsangiz, o'chirilgan fayllar qolib ketadi va build buziladi.
                  </p>
                  <CodeBlock lang="bash" code={`sudo rm -rf /usr/local/go && sudo tar -C /usr/local -xzf go1.27.4.linux-amd64.tar.gz`} />
                </>
              ),
            },
            {
              title: "4. PATH ga qo'shish",
              body: (
                <>
                  <p>
                    <code>~/.profile</code> (yoki <code>~/.bashrc</code>, <code>~/.zshrc</code>) oxiriga qo'shing.
                    Ikkinchi yo'l — <code>go install</code> bilan o'rnatiladigan dasturlar uchun (1.6 — GOBIN darsida
                    batafsil).
                  </p>
                  <CodeBlock lang="bash" code={`export PATH=$PATH:/usr/local/go/bin:$HOME/go/bin`} />
                </>
              ),
            },
            {
              title: "5. Tekshirish",
              body: (
                <>
                  <p>Yangi terminal oching (yoki <code>source ~/.profile</code>) va versiyani tekshiring:</p>
                  <CodeBlock lang="bash" code={`go version`} output={`go version go1.27.4 linux/amd64`} />
                </>
              ),
            },
          ]}
        />

        <h3>macOS</h3>
        <ul>
          <li>
            <strong>Rasmiy .pkg installer</strong> — <code>go.dev/dl</code> dan <code>go1.27.4.darwin-arm64.pkg</code>{" "}
            (Apple Silicon: M1–M4) yoki <code>darwin-amd64.pkg</code> (Intel). U Go'ni <code>/usr/local/go</code> ga
            qo'yadi va <code>/etc/paths.d/go</code> orqali PATH'ni o'zi sozlaydi.
          </li>
          <li>
            <strong>Homebrew</strong> — <code>brew install go</code>. Qulay va odatda tez yangilanadi, lekin Go{" "}
            <code>/opt/homebrew/...</code> ostiga tushadi. Versiyani <code>brew upgrade</code> boshqaradi, siz emas.
          </li>
        </ul>
        <Callout type="warning" title="Apple Silicon'da amd64 versiyani o'rnatmang">
          <p>
            M-seriyali Mac'da xato bilan <code>amd64</code> paketini o'rnatsangiz ham Go ishlaydi (Rosetta 2 orqali), lekin
            sezilarli sekinroq. Bundan tashqari <code>go env GOARCH</code> <code>amd64</code> ko'rsatadi va siz
            bilmagan holda boshqa arxitektura uchun binary yig'asiz. Tekshirish: <code>go version</code> oxirida{" "}
            <code>darwin/arm64</code> bo'lishi kerak.
          </p>
        </Callout>

        <h3>Windows</h3>
        <ul>
          <li>
            <strong>Rasmiy .msi installer</strong> — <code>go1.27.4.windows-amd64.msi</code>. U Go'ni{" "}
            <code>C:\Program Files\Go</code> ga qo'yadi va PATH ga <code>C:\Program Files\Go\bin</code> hamda{" "}
            <code>%USERPROFILE%\go\bin</code> ni qo'shadi.
          </li>
          <li>
            <strong>winget</strong> — <code>winget install GoLang.Go</code> (aynan shu rasmiy msi'ni o'rnatadi).
          </li>
          <li>
            O'rnatgandan keyin <strong>barcha terminallarni va IDE'ni qayta oching</strong>. Ochiq turgan oyna eski PATH
            bilan qoladi. “go is not recognized” xatosining 90% sababi shu.
          </li>
        </ul>
        <Callout type="info" title="WSL ishlatsangiz">
          <p>
            WSL (Windows Subsystem for Linux) alohida Linux muhiti. Windows'ga o'rnatilgan Go WSL ichida ko'rinmaydi va
            aksincha. WSL ichida ishlasangiz, Go'ni WSL'ga <em>Linux usulida</em> o'rnating. Loyihalarni ham{" "}
            <code>/mnt/c/...</code> da emas, WSL fayl tizimida (<code>~/projects</code>) saqlang: build bir necha barobar
            tezroq bo'ladi.
          </p>
        </Callout>

        <h3>Linux paket menejerlari haqida</h3>
        <p>
          <code>sudo apt install golang-go</code> ham ishlaydi, lekin Debian/Ubuntu LTS repozitoriylaridagi Go ko'pincha
          bir necha versiya orqada qoladi. Masalan, Ubuntu 22.04 da u Go 1.18. Go esa faqat oxirgi <strong>ikkita</strong>{" "}
          major relizni qo'llab-quvvatlaydi (xavfsizlik tuzatishlari faqat ularga chiqadi). Ishlab chiqish uchun rasmiy
          arxiv yoki <code>snap install go --classic</code> (rasmiy, tez yangilanadi) afzal.
        </p>
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="tekshirish" title="O'rnatishni tekshirish">
        <p>
          “<code>go version</code> ishladi” degani hali hammasi joyida degani emas. Professional tekshiruv uch qadamdan
          iborat:
        </p>
        <Terminal
          title="tekshiruv"
          lines={[
            { cmd: "go version", out: "go version go1.26.0 linux/amd64" },
            { cmd: "which -a go", out: "/usr/local/go/bin/go" },
            { cmd: "go env GOROOT GOPATH GOTOOLCHAIN", out: "/usr/local/go\n/home/user/go\nauto" },
          ]}
        />
        <ol>
          <li>
            <code>go version</code> — versiya va platforma (<code>linux/amd64</code>) kutganingizdek ekanini ko'rsatadi.
          </li>
          <li>
            <code>which -a go</code> (Windows'da <code>where go</code>) — PATH dagi <strong>barcha</strong> <code>go</code>{" "}
            fayllarini ko'rsatadi. Bittadan ko'p qator chiqsa, birinchisi ishlaydi, qolganlari esa kelajakdagi muammo
            manbai.
          </li>
          <li>
            <code>go env</code> — Go o'zini qanday ko'rayotganini ko'rsatadi. Bu buyruqni <Link href="/learn/1-7">1.7</Link>{" "}
            darsda chuqur o'rganamiz.
          </li>
        </ol>
        <p>Endi birinchi dasturni yozamiz. Istalgan bo'sh papkada:</p>
        <Terminal
          title="birinchi loyiha"
          lines={[
            { cmd: "mkdir hello && cd hello" },
            { cmd: "go mod init example.com/hello", out: "go: creating new go.mod: module example.com/hello" },
            { cmd: "go run .", out: "Salom, Go!\nVersiya: go1.26.0\nOS/arch: linux/amd64\nCPU yadrolari: 12" },
          ]}
        />
        <p>
          <code>go mod init</code> modul faylini (<code>go.mod</code>) yaratadi. Modullar 23-bo'limning asosiy mavzusi,
          hozircha buni “loyiha pasporti” deb tushuning. <code>main.go</code> ning o'zi pastdagi “Kod misollari”
          bo'limida.
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="yangilash" title="Yangilash, o'chirish va bir nechta versiya">
        <h3>Yangilash</h3>
        <p>
          Go har 6 oyda (fevral va avgust) yangi major reliz chiqaradi. Oradagi kichik relizlar (<code>1.27.1</code>,{" "}
          <code>1.27.2</code>…) esa xavfsizlik va xato tuzatishlari. Patch versiyani o'z vaqtida yangilab turish shart.
          1.2-darsdagi moslik va'dasi tufayli yangilash odatda xavfsiz.
        </p>
        <ul>
          <li>
            <strong>Arxiv bilan o'rnatgan bo'lsangiz</strong> — yuqoridagi 3-qadamni takrorlang: <code>rm -rf</code>,
            keyin <code>tar</code>. Hech qachon ustiga ochmang.
          </li>
          <li>
            <strong>macOS .pkg / Windows .msi</strong> — yangi installerni ishga tushiring, eskisini o'zi olib tashlaydi.
          </li>
          <li>
            <strong>brew / winget / snap</strong> — <code>brew upgrade go</code>, <code>winget upgrade GoLang.Go</code>,{" "}
            <code>snap refresh go</code>.
          </li>
        </ul>

        <h3>O'chirish</h3>
        <p>
          Arxiv bilan o'rnatilgan bo'lsa, <code>/usr/local/go</code> papkasini o'chirib, PATH qatorini olib tashlash
          kifoya. Go registry yoki tizim fayllariga hech narsa yozmaydi. Yuklangan modullar va keshlar alohida turadi (
          <code>~/go/pkg/mod</code>, <code>go env GOCACHE</code>). Ularni <code>go clean -modcache -cache</code>{" "}
          bilan tozalash mumkin.
        </p>

        <h3>Bir nechta versiya yonma-yon: golang.org/dl</h3>
        <p>
          Eski loyihani eski versiyada tekshirish yoki yangi relizni (masalan <code>rc</code>) sinab ko'rish kerak bo'lsa,
          Go'ning o'z “o'ram” dasturlaridan foydalaning:
        </p>
        <CodeBlock
          lang="bash"
          title="ikkinchi versiyani o'rnatish"
          code={`
            go install golang.org/dl/go1.25.5@latest   # kichik o'ram dastur → ~/go/bin/go1.25.5
            go1.25.5 download                          # SDK'ni ~/sdk/go1.25.5 ga yuklaydi
            go1.25.5 version                           # go version go1.25.5 linux/amd64
            go1.25.5 test ./...                        # loyihani eski versiyada sinash
          `}
        />
        <p>
          Asosiy <code>go</code> o'zgarmaydi. <code>go1.25.5</code> esa alohida buyruq sifatida ishlaydi. Sizga pyenv,
          nvm, gvm kabi uchinchi tomon vositalari kerak emas.
        </p>

        <h3>GOTOOLCHAIN: Go o'zini o'zi yangilaydi</h3>
        <p>
          Go 1.21 dan boshlab <code>go</code> buyrug'ining o'zi versiya menejeri. <code>go.mod</code> faylida loyiha
          talab qiladigan minimal versiya yoziladi. Agar o'rnatilgan Go undan eski bo'lsa, <code>go</code> kerakli
          toolchain'ni avtomatik yuklab olib, ishni unga topshiradi. Buni <code>GOTOOLCHAIN</code> o'zgaruvchisi
          boshqaradi:
        </p>
        <Compare
          head={["GOTOOLCHAIN", "Xatti-harakat", "Qachon kerak"]}
          rows={[
            [<code key="a">auto</code>, "Standart. go.mod talab qilsa — yangirog'ini yuklab oladi", "Odatiy ishlab chiqish"],
            [<code key="b">local</code>, "Faqat o'rnatilgan Go. Yetmasa — xato, yuklamaydi", "Yopiq tarmoq, qat'iy nazorat, ba'zi CI'lar"],
            [<code key="c">go1.25.5</code>, "Aynan shu versiya (kerak bo'lsa yuklab olinadi)", "Bir martalik sinov, eski xatoni qayta hosil qilish"],
            [<code key="d">go1.26.0+auto</code>, "Kamida shu versiya, go.mod ko'proq desa — yangirog'i", "Jamoa uchun minimal versiyani belgilash"],
          ]}
        />
        <p>Quyidagi simulyatorda sozlamalarni o'zgartirib, qaysi Go ishga tushishini kuzating:</p>
        <ToolchainPicker />
        <Terminal
          title="haqiqiy tajriba (o'rnatilgan: go1.26.0)"
          lines={[
            { cmd: "GOTOOLCHAIN=go1.25.5 go version", out: "go: downloading go1.25.5 (linux/amd64)\ngo version go1.25.5 linux/amd64" },
            { cmd: "grep '^go' go.mod", out: "go 1.27.4" },
            { cmd: "GOTOOLCHAIN=go1.25.5 go run .", out: "go: go.mod requires go >= 1.27.4 (running go 1.25.5; GOTOOLCHAIN=go1.25.5)" },
            { cmd: "go run . | grep Versiya", out: "Versiya: go1.27.4" },
          ]}
        />
        <p>
          Oxirgi buyruqda o'rnatilgan Go 1.26.0 edi, lekin <code>go.mod</code> 1.27.4 ni talab qildi. <code>go</code>{" "}
          jimgina Go 1.27.4 ga o'tdi (u avvaldan keshda bor edi, shuning uchun “downloading” yozuvi chiqmadi).{" "}
          <code>toolchain</code> qatori va bu mexanizmning barcha tafsilotlari 23.14 darsda.
        </p>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Kod misollari">
        <h3>1. Birinchi dastur: qaysi Go ishlayapti?</h3>
        <CodeBlock
          title="hello/main.go"
          highlight={[10, 11]}
          code={`
            package main

            import (
                "fmt"
                "runtime"
            )

            func main() {
                fmt.Println("Salom, Go!")
                fmt.Println("Versiya:", runtime.Version())
                fmt.Println("OS/arch:", runtime.GOOS+"/"+runtime.GOARCH)
                fmt.Println("CPU yadrolari:", runtime.NumCPU())
            }
          `}
          output={`Salom, Go!
Versiya: go1.26.0
OS/arch: linux/amd64
CPU yadrolari: 12`}
        />
        <p>
          <code>runtime.Version()</code> dasturni <em>kompilyatsiya qilgan</em> Go versiyasini qaytaradi. Bu qiymat
          binary ichiga yozib qo'yiladi, shuning uchun dastur Go o'rnatilmagan serverda ham uni “biladi”.
        </p>

        <h3>2. godoctor: o'rnatishni tekshiruvchi utilita</h3>
        <p>
          Jamoaga yangi dasturchi kelganda “Go to'g'ri o'rnatilganmi?” savoliga javob beruvchi kichik dastur. U PATH dagi
          barcha <code>go</code> fayllarini topadi va <code>go env -json</code> orqali muhitni o'qiydi. Kodda hali
          o'tilmagan narsalar bor (map, slice, xatolarni qayta ishlash). Hozircha mantiqqa e'tibor bering, sintaksisni
          keyingi bo'limlarda o'rganamiz.
        </p>
        <CodeBlock
          title="godoctor/main.go"
          highlight={[16, 17, 20, 40, 41]}
          code={`
            // godoctor — Go o'rnatilishini tekshiruvchi kichik utilita.
            package main

            import (
                "encoding/json"
                "fmt"
                "os"
                "os/exec"
                "path/filepath"
                "runtime"
            )

            func main() {
                // 1. PATH dagi barcha "go" binarlarini topamiz (birinchisi ishlatiladi).
                var found []string
                seen := map[string]bool{}
                for _, dir := range filepath.SplitList(os.Getenv("PATH")) {
                    p := filepath.Join(dir, "go"+exeSuffix())
                    real, err := filepath.EvalSymlinks(p) // symlink -> haqiqiy fayl
                    if err != nil || seen[real] {
                        continue // yo'q yoki allaqachon ko'rilgan
                    }
                    seen[real] = true
                    found = append(found, real)
                }
                if len(found) == 0 {
                    fmt.Println("✗ PATH da go topilmadi")
                    os.Exit(1)
                }
                fmt.Println("PATH dagi go binarlari:")
                for i, p := range found {
                    mark := "  "
                    if i == 0 {
                        mark = "→ " // shell aynan shunisini ishga tushiradi
                    }
                    fmt.Println(mark + p)
                }

                // 2. "go env -json" orqali muhitni o'qiymiz.
                out, err := exec.Command(found[0], "env", "-json",
                    "GOVERSION", "GOROOT", "GOPATH", "GOTOOLCHAIN", "GOOS", "GOARCH").Output()
                if err != nil {
                    fmt.Println("✗ go env ishlamadi:", err)
                    os.Exit(1)
                }
                var env map[string]string
                if err := json.Unmarshal(out, &env); err != nil {
                    fmt.Println("✗ JSON xatosi:", err)
                    os.Exit(1)
                }
                for _, k := range []string{"GOVERSION", "GOROOT", "GOPATH", "GOTOOLCHAIN", "GOOS", "GOARCH"} {
                    fmt.Printf("%-12s %s\\n", k, env[k])
                }

                // 3. Ogohlantirishlar.
                if len(found) > 1 {
                    fmt.Println("⚠ PATH da bir nechta go bor — eskisini o'chiring yoki PATH tartibini tekshiring")
                }
                if os.Getenv("GOROOT") != "" {
                    fmt.Println("⚠ GOROOT qo'lda o'rnatilgan — odatda bu kerak emas")
                }
                fmt.Println("✓ tayyor")
            }

            func exeSuffix() string {
                if runtime.GOOS == "windows" {
                    return ".exe"
                }
                return ""
            }
          `}
          output={`PATH dagi go binarlari:
→ /usr/local/go/bin/go
GOVERSION    go1.26.0
GOROOT       /usr/local/go
GOPATH       /home/user/go
GOTOOLCHAIN  auto
GOOS         linux
GOARCH       amd64
✓ tayyor`}
        />
        <Callout type="senior" title="Nega EvalSymlinks va seen?">
          <p>
            Bitta papka PATH ga ikki marta qo'shilishi juda keng tarqalgan (<code>.bashrc</code> va <code>.profile</code>{" "}
            ikkalasida <code>export PATH=...</code>). Bundan tashqari <code>/usr/bin/go</code> ko'pincha{" "}
            <code>/usr/lib/go-1.18/bin/go</code> ga symlink bo'ladi. Haqiqiy yo'lni aniqlab, takrorlarni olib tashlamasak,
            utilita yolg'on ogohlantirish beradi. Yana bir nozik tafsilot: <code>go run</code> ishga tushirgan dasturga{" "}
            <code>$GOROOT/bin</code> ni PATH boshiga qo'shib beradi. Shuning uchun bunday diagnostika vositalarini{" "}
            <code>go build</code> qilib, tayyor binary sifatida ishga tushirgan ma'qul.
          </p>
        </Callout>

        <h3>3. Real loyiha: binary qaysi Go bilan yig'ilgan?</h3>
        <p>
          Production'da “bu servis qaysi Go versiyasi bilan yig'ilgan?” degan savol tez-tez chiqadi. Masalan, Go'da
          xavfsizlik zaifligi topilganda qaysi servislarni qayta yig'ish kerakligini aniqlash kerak bo'ladi. Go bu
          ma'lumotni har bir binary ichiga yozadi:
        </p>
        <CodeBlock
          title="billing/main.go"
          highlight={[11, 18]}
          code={`
            package main

            import (
                "fmt"
                "runtime"
                "runtime/debug"
            )

            // versionInfo — servisning /version endpoint'i yoki log'i uchun.
            func versionInfo() string {
                bi, ok := debug.ReadBuildInfo()
                if !ok {
                    return "build info yo'q"
                }
                s := fmt.Sprintf("%-13s %s\\n%-13s %s\\n%-13s %s/%s\\n",
                    "module:", bi.Main.Path,
                    "go:", bi.GoVersion,
                    "platforma:", runtime.GOOS, runtime.GOARCH)
                for _, kv := range bi.Settings {
                    switch kv.Key {
                    case "CGO_ENABLED", "-trimpath", "vcs.revision":
                        s += fmt.Sprintf("%-13s %s\\n", kv.Key+":", kv.Value)
                    }
                }
                return s
            }

            func main() {
                fmt.Print(versionInfo())
            }
          `}
          output={`$ CGO_ENABLED=0 go build -trimpath -o billing . && ./billing
module:       example.com/billing
go:           go1.26.0
platforma:    linux/amd64
-trimpath:    true
CGO_ENABLED:  0`}
        />
        <p>
          Shu ma'lumotni dasturni ishga tushirmasdan ham o'qish mumkin: <code>go version billing</code> buyrug'i{" "}
          <code>billing: go1.26.0</code> chiqaradi, <code>go version -m billing</code> esa barcha build sozlamalari va
          bog'liqliklar ro'yxatini ko'rsatadi. Git repozitoriyda yig'ilganda <code>vcs.revision</code> (commit hash) ham
          qo'shiladi.
        </p>

        <h3>4. CI va Docker: versiyani go.mod ga bog'lash</h3>
        <CodeBlock
          lang="yaml"
          title=".github/workflows/ci.yml (parcha)"
          highlight={[5]}
          code={`
            steps:
              - uses: actions/checkout@v4
              - uses: actions/setup-go@v5
                with:
                  go-version-file: go.mod   # versiya bitta joyda: go.mod
              - run: go test ./...
          `}
        />
        <CodeBlock
          lang="dockerfile"
          title="Dockerfile — multi-stage"
          highlight={[1, 9]}
          code={`
            FROM golang:1.27.4 AS build
            WORKDIR /src
            COPY go.mod go.sum ./
            RUN go mod download
            COPY . .
            RUN CGO_ENABLED=0 go build -trimpath -o /app ./cmd/billing

            # Yakuniy image'da Go YO'Q — faqat binary
            FROM gcr.io/distroless/static-debian12
            COPY --from=build /app /app
            ENTRYPOINT ["/app"]
          `}
        />
        <p>
          Birinchi bosqich ~800 MB li <code>golang</code> image'ida yig'adi. Yakuniy image esa bir necha MB: unda faqat
          binary bor. Bu “production'ga Go kerak emas” qoidasining amaldagi ko'rinishi.
        </p>
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="go buyrug'i — bu dirijyor">
          <p>
            <code>bin/go</code> o'zi kod kompilyatsiya qilmaydi. U <strong>dirijyor</strong>: paketlar grafigini tuzadi,
            keshni tekshiradi va <code>pkg/tool/…/compile</code>, <code>link</code>, <code>asm</code> kabi alohida
            dasturlarni to'g'ri tartibda chaqiradi. <code>go build -x</code> bilan bu chaqiruvlarning barchasini
            ko'rishingiz mumkin.
          </p>
          <p>
            <strong>Distributiv qayerga ko'chirilsa ham ishlaydi.</strong> <code>go</code> GOROOT ni o'z executable
            fayli turgan joydan aniqlaydi (<code>…/bin/go</code> → ikki daraja yuqori). Shuning uchun arxivni{" "}
            <code>/opt/go</code> yoki <code>~/tools/go</code> ga ochsangiz ham hech narsa sozlash shart emas, faqat PATH.
          </p>
          <p>
            <strong>Toolchain'lar modul sifatida yuklanadi.</strong> <code>GOTOOLCHAIN</code> yangi versiyani yuklaganda,
            u oddiy Go modulidek <code>golang.org/toolchain@v0.0.1-go1.27.4.linux-amd64</code> nomi bilan modul keshiga (
            <code>~/go/pkg/mod</code>) tushadi va <code>sum.golang.org</code> checksum bazasi orqali tekshiriladi.
            Ya'ni GOPROXY, GOPRIVATE, GOSUMDB kabi sozlamalar toolchain yuklashga ham ta'sir qiladi.
          </p>
          <p>
            <strong>Distributiv yengillashmoqda.</strong> Go 1.25 dan boshlab build jarayonida ishlatilmaydigan vositalar
            (<code>pprof</code>, <code>trace</code>, <code>nm</code>…) tayyor holda kelmaydi. Ular birinchi{" "}
            <code>go tool pprof</code> chaqiruvida kompilyatsiya qilinib, keshga saqlanadi.
          </p>
        </Callout>
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "💻", title: "Dasturchi kompyuteri", body: "Rasmiy installer/arxiv + IDE (VS Code Go extension yoki GoLand). gopls kabi yordamchi vositalar ~/go/bin ga tushadi." },
            { icon: "🔁", title: "CI pipeline", body: "setup-go yoki golang image. Versiya go.mod dan olinadi, shuning uchun laptop va CI bir xil Go ishlatadi." },
            { icon: "🐳", title: "Docker multi-stage", body: "Go faqat build bosqichida. Yakuniy image'da faqat statik binary, ba'zan scratch yoki distroless asosida." },
            { icon: "🧪", title: "Yangi relizni sinash", body: "go install golang.org/dl/go1.28rc1@latest — reliz chiqishidan oldin loyihangiz sinmasligini tekshirish." },
            { icon: "🏚️", title: "Eski loyihani saqlash", body: "Eski xatoni qayta hosil qilish uchun GOTOOLCHAIN=go1.22.12 go test ./... — tizimdagi Go'ga tegmasdan." },
            { icon: "🔒", title: "Yopiq (air-gapped) tarmoq", body: "GOTOOLCHAIN=local va ichki GOPROXY. Toolchain internetdan yuklanmaydi, versiya qat'iy nazoratda." },
          ]}
        />
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>Yangilashda eskisini o'chiring</h3>
        <DoDont
          bad={
            <CodeBlock
              lang="bash"
              code={`
                # eski papka ustiga ochish
                sudo tar -C /usr/local -xzf go1.27.4.linux-amd64.tar.gz
              `}
            />
          }
          good={
            <CodeBlock
              lang="bash"
              code={`
                # avval o'chirish, keyin ochish
                sudo rm -rf /usr/local/go && \\
                  sudo tar -C /usr/local -xzf go1.27.4.linux-amd64.tar.gz
              `}
            />
          }
        />
        <p>
          Go relizlar orasida standart kutubxonadan fayllar o'chirilishi yoki ko'chirilishi mumkin. Ustiga ochganda ular
          qolib ketadi va “duplicate declaration” kabi tushunarsiz xatolarga olib keladi.
        </p>

        <h3>Docker image versiyasini aniq ko'rsating</h3>
        <DoDont
          bad={<CodeBlock lang="dockerfile" code={`FROM golang:latest AS build`} />}
          good={<CodeBlock lang="dockerfile" code={`FROM golang:1.27.4 AS build`} />}
        />
        <p>
          <code>latest</code> bugun 1.27, ertaga 1.28. Build kutilmaganda o'zgaradi va qayta tiklab (reproduce qilib)
          bo'lmaydi. Aniq versiya + Dependabot/Renovate kabi avtomatik yangilash eng yaxshi kombinatsiya.
        </p>

        <h3>CI'da versiyani takrorlamang</h3>
        <DoDont
          bad={<CodeBlock lang="yaml" code={`- uses: actions/setup-go@v5\n  with:\n    go-version: "1.22"   # go.mod bilan farq qilishi mumkin`} />}
          good={<CodeBlock lang="yaml" code={`- uses: actions/setup-go@v5\n  with:\n    go-version-file: go.mod`} />}
        />

        <h3>GOROOT ni sozlamang</h3>
        <DoDont
          bad={<CodeBlock lang="bash" code={`export GOROOT=/usr/local/go   # eski qo'llanmalardan ko'chirilgan`} />}
          good={<CodeBlock lang="bash" code={`export PATH=$PATH:/usr/local/go/bin   # shuning o'zi yetadi`} />}
        />
        <p>
          Qo'lda yozilgan <code>GOROOT</code> Go yangilangandan yoki ko'chirilgandan keyin eski joyni ko'rsatib qoladi va
          “go: cannot find GOROOT directory” yoki versiyalar aralashib ketishiga sabab bo'ladi. Batafsil 1.4 darsda.
        </p>
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. “go: command not found” / “go is not recognized”">
          <p>
            Go o'rnatilgan, lekin PATH da yo'q. Sabablar: PATH qatori qo'shilmagan; noto'g'ri faylga qo'shilgan (zsh
            ishlatasiz, lekin <code>.bashrc</code> ga yozgansiz); terminal yoki IDE qayta ochilmagan. Tekshirish:{" "}
            <code>echo $PATH</code> va <code>ls /usr/local/go/bin</code>.
          </p>
        </Callout>
        <Callout type="danger" title="2. Ikki xil Go">
          <p>
            <code>go version</code> 1.18 ko'rsatadi, holbuki siz hozirgina 1.27 ni o'rnatdingiz. Sabab: PATH da{" "}
            <code>/usr/bin</code> (apt'dan kelgan eski Go) <code>/usr/local/go/bin</code> dan oldin turibdi. Yechim:{" "}
            <code>sudo apt remove golang-go golang-1.18-go</code> va <code>which -a go</code> bilan qayta tekshirish.
          </p>
        </Callout>
        <Callout type="warning" title="3. sudo bilan boshqa Go ishga tushadi">
          <p>
            <code>sudo go ...</code> foydalanuvchi PATH'ini emas, <code>secure_path</code> ni ishlatadi. Natijada yo
            “command not found”, yo boshqa Go. Umuman olganda, <code>go build</code> / <code>go install</code> ni sudo
            bilan ishlatish kerak emas: modul keshi root egaligiga o'tib qoladi va keyin oddiy foydalanuvchi uni
            o'zgartira olmaydi.
          </p>
        </Callout>
        <Callout type="warning" title="4. Yopiq tarmoqda osilib qolish">
          <p>
            Internet yo'q serverda <code>go.mod</code> o'rnatilgan Go'dan yangiroq versiyani talab qilsa,{" "}
            <code>GOTOOLCHAIN=auto</code> uni yuklab olishga urinadi va timeout bilan tugaydi. Bunday muhitlarda{" "}
            <code>go env -w GOTOOLCHAIN=local</code> qiling. Xato darhol va aniq chiqadi, keyin Go'ni to'g'ri versiyaga
            yangilaysiz.
          </p>
        </Callout>
        <Callout type="warning" title="5. go.mod dagi go qatoriga e'tibor bermaslik">
          <p>
            <code>go mod init</code> <code>go</code> qatoriga yozadigan versiya qaysi toolchain bilan ishga
            tushirganingizga bog'liq. Masalan, Go 1.26.0 o'rnatilgan mashinada <code>go 1.25.0</code> yozildi, Go 1.27.4
            orqali esa <code>go 1.27.4</code>. Bu qator loyihaning <em>minimal</em> talabi. Uni o'ylamasdan yuqori
            ko'tarsangiz, jamoadoshlaringiz va CI'ni yangi toolchain yuklab olishga majbur qilasiz. Commit qilishdan
            oldin har doim <code>go.mod</code> diff'iga qarang.
          </p>
        </Callout>
      </Section>

      {/* 12 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <h3>O'rnatish usullari</h3>
        <Compare
          head={["Usul", "Versiya yangiligi", "Nazorat", "Tavsiya"]}
          rows={[
            ["Rasmiy arxiv / .pkg / .msi", "Har doim eng yangi", "To'liq", "✅ Asosiy usul"],
            ["Homebrew / winget / snap", "Tez yangilanadi", "Menejer boshqaradi", "✅ Qulay"],
            ["apt / dnf (LTS distributivlar)", "Ko'pincha eskirgan", "Distributiv boshqaradi", "⚠️ Ishlab chiqish uchun emas"],
            ["golang Docker image", "Har qanday versiya", "To'liq, takrorlanadigan", "✅ CI va build uchun"],
            ["GOTOOLCHAIN / golang.org/dl", "Har qanday versiya", "go.mod orqali", "✅ Qo'shimcha versiyalar uchun"],
          ]}
        />
        <h3>Boshqa tillar bilan</h3>
        <Compare
          head={["", "Go", "Python", "Node.js", "Java"]}
          rows={[
            ["Nima o'rnatiladi", "Bitta papka (kompilyator+stdlib+vositalar)", "Interpretator + pip", "Runtime + npm", "JDK (+ Maven/Gradle)"],
            ["Versiya menejeri", "O'zida bor (GOTOOLCHAIN)", "pyenv, uv", "nvm, fnm", "SDKMAN, jenv"],
            ["Production'ga kerakmi", "Yo'q — bitta binary", "Ha", "Ha", "Ha (JRE)"],
            ["Loyiha versiyasi qayerda", "go.mod: go / toolchain", ".python-version", ".nvmrc / engines", "pom.xml / toolchains"],
          ]}
        />
      </Section>

      {/* 13 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "Production serverda Go o'rnatilgan bo'lishi kerakmi? Nega?",
              a: (
                <p>
                  Yo'q. Go dasturi kompilyatsiyadan keyin runtime bilan birga bitta mustaqil binary faylga aylanadi
                  (odatda statik). Serverga faqat shu binary kerak. Go faqat build muhitida (dasturchi kompyuteri, CI,
                  Docker'ning build bosqichi) bo'ladi. Shuning uchun Go servislarining Docker image'lari bir necha MB
                  bo'lishi mumkin (distroless yoki scratch asosida).
                </p>
              ),
            },
            {
              q: "Bir mashinada bir nechta Go versiyasini qanday ishlatasiz?",
              a: (
                <p>
                  Uch yo'l bor: (1) <code>golang.org/dl</code> o'ram dasturlari:{" "}
                  <code>go install golang.org/dl/go1.25.5@latest && go1.25.5 download</code>, keyin{" "}
                  <code>go1.25.5 test ./...</code>; (2) <code>GOTOOLCHAIN=go1.25.5 go ...</code>, bunda toolchain modul
                  keshiga yuklanadi; (3) loyiha darajasida <code>go.mod</code> dagi <code>go</code>/<code>toolchain</code>{" "}
                  qatorlari va <code>GOTOOLCHAIN=auto</code>. Uchinchi tomon versiya menejerlari odatda kerak emas.
                </p>
              ),
            },
            {
              q: "GOTOOLCHAIN=auto va local ning farqi nima? Qachon local ni tanlaysiz?",
              a: (
                <p>
                  <code>auto</code> (standart): go.mod o'rnatilgan Go'dan yangirog'ini talab qilsa, <code>go</code> kerakli
                  toolchain'ni yuklab olib, ishni unga topshiradi. <code>local</code>: faqat o'rnatilgan Go ishlatiladi,
                  yetmasa aniq xato beriladi. <code>local</code> internet yo'q muhitlarda, qat'iy tasdiqlangan
                  toolchain talab qilinadigan joylarda (masalan, moliya sohasida) va CI'da “tasodifiy yuklashlar”ni
                  istisno qilish uchun tanlanadi.
                </p>
              ),
            },
            {
              q: "Go'ni arxivdan yangilashda nega eski papkani o'chirish kerak?",
              a: (
                <p>
                  <code>tar</code> faqat fayllarni yozadi, keraksizlarini o'chirmaydi. Yangi relizda olib tashlangan yoki
                  ko'chirilgan standart kutubxona fayllari eski papkada qolib ketadi. Kompilyator ularni paketning bir
                  qismi deb ko'radi va natijada takroriy e'lonlar yoki noto'g'ri bog'liqliklar xatolari chiqadi. Rasmiy
                  qo'llanma ham aynan <code>rm -rf /usr/local/go && tar -C /usr/local -xzf ...</code> ni buyuradi.
                </p>
              ),
            },
            {
              q: "Ishlab turgan binary qaysi Go versiyasi bilan yig'ilganini qanday bilasiz?",
              a: (
                <p>
                  Tashqaridan: <code>go version ./app</code> yoki batafsilroq <code>go version -m ./app</code> (build
                  sozlamalari, VCS revision, bog'liqliklar). Ichkaridan: <code>runtime.Version()</code> yoki{" "}
                  <code>debug.ReadBuildInfo()</code>. Bu govulncheck kabi vositalar bilan binary'larni zaifliklarga
                  tekshirishda ham ishlatiladi.
                </p>
              ),
            },
          ]}
        />
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="test" title="O'zingizni tekshiring">
        <Quiz
          questions={[
            {
              q: "Go'ni Linux'da arxivdan yangilashning to'g'ri usuli qaysi?",
              options: [
                "Yangi arxivni /usr/local ga ochish — eski fayllar avtomatik almashtiriladi",
                "Avval /usr/local/go ni o'chirish, keyin yangi arxivni ochish",
                "apt upgrade golang-go",
                "go get -u go",
              ],
              answer: 1,
              explain:
                "tar eski, endi kerak bo'lmagan fayllarni o'chirmaydi. Ular qolib ketsa, build buziladi. Shuning uchun avval rm -rf, keyin tar.",
            },
            {
              q: "which -a go ikki qator chiqardi: /usr/bin/go va /usr/local/go/bin/go. go version qaysi birining versiyasini ko'rsatadi?",
              options: ["/usr/bin/go — PATH da birinchi turgani", "/usr/local/go/bin/go — yangirog'i", "Ikkalasini ham", "Tasodifiy birini"],
              answer: 0,
              explain: "Shell PATH ni chapdan o'ngga ko'rib chiqadi va birinchi topilgan faylni ishga tushiradi. Versiyaning yangi-eskiligi ahamiyatsiz.",
            },
            {
              q: "O'rnatilgan Go 1.26.0, go.mod da “go 1.27.4”, GOTOOLCHAIN=auto. go build nima qiladi?",
              options: [
                "Xato beradi: versiya mos emas",
                "Go 1.26.0 bilan baribir kompilyatsiya qiladi",
                "go1.27.4 toolchain'ni yuklab olib, build'ni o'shanga topshiradi",
                "go.mod ni 1.26.0 ga o'zgartiradi",
              ],
              answer: 2,
              explain: "auto rejimida go.mod talab qilgan minimal versiya o'rnatilganidan yangi bo'lsa, go buyrug'i uni modul keshiga yuklab oladi. Xato faqat GOTOOLCHAIN=local da bo'lardi.",
            },
            {
              q: "Go dasturini production serverda ishga tushirish uchun serverda nima bo'lishi shart?",
              options: ["Go toolchain va GOPATH", "Faqat kompilyatsiya qilingan binary", "Go runtime kutubxonasi (libgo.so)", "Docker"],
              answer: 1,
              explain: "Go runtime binary ichiga kiritiladi. Odatiy (CGO_ENABLED=0) build hech qanday tashqi kutubxonaga bog'liq emas.",
            },
            {
              q: "Qaysi holatda GOTOOLCHAIN=local ni tanlash eng to'g'ri?",
              options: [
                "Har doim. auto xavfli",
                "Internetga chiqishi yo'q (air-gapped) build serverida",
                "Yangi Go relizini sinab ko'rishda",
                "go.mod da toolchain qatori bo'lsa",
              ],
              answer: 1,
              explain:
                "Yopiq tarmoqda auto toolchain'ni yuklab olishga urinib, timeout bilan osilib qoladi. local esa darhol aniq xato beradi. Odatiy ishlab chiqishda auto qulay va xavfsiz (checksum bazasi bilan tekshiriladi).",
            },
          ]}
        />
      </Section>

      {/* 15 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="Muhitni hujjatlashtiring" level="boshlang'ich">
          <p>
            Go'ni rasmiy usulda o'rnating va quyidagilarni bajaring: <code>go version</code>, <code>which -a go</code>{" "}
            (yoki <code>where go</code>), <code>go env GOROOT GOPATH GOTOOLCHAIN GOOS GOARCH</code>. Natijani loyiha
            README'siga “Development setup” bo'limi sifatida yozing. PATH da bittadan ko'p <code>go</code> chiqsa, sababini
            toping va tuzating.
          </p>
        </Exercise>

        <Exercise
          title="Ikki versiyada bir dastur"
          level="o'rta"
          solution={
            <CodeBlock
              lang="bash"
              code={`
                # 1-usul: golang.org/dl
                go install golang.org/dl/go1.25.5@latest
                go1.25.5 download
                go1.25.5 run .          # Versiya: go1.25.5
                go run .                # Versiya: go1.26.0 (yoki o'rnatilgan versiyangiz)

                # 2-usul: GOTOOLCHAIN (o'ram dasturisiz)
                GOTOOLCHAIN=go1.25.5 go run .

                # Binary'lardagi farq
                go1.25.5 build -o app-old . && go build -o app-new .
                go version app-old app-new
                # app-old: go1.25.5
                # app-new: go1.26.0
              `}
            />
          }
        >
          <p>
            “Kod misollari” bo'limidagi <code>hello/main.go</code> ni ikki xil Go versiyasida ishga tushiring: o'rnatilgan
            versiyada va undan bitta major versiya eskisida. Buni ikki usulda qiling (<code>golang.org/dl</code> va{" "}
            <code>GOTOOLCHAIN</code>). Ikkala binary'ni ham yig'ib, <code>go version</code> bilan farqni ko'rsating.
          </p>
        </Exercise>

        <Exercise
          title="godoctor'ni kengaytiring"
          level="o'rta"
          solution={
            <CodeBlock
              title="godoctor/main.go (qo'shimcha)"
              code={`
                // main() oxiriga, "✓ tayyor" dan oldin:
                if runtime.GOOS == "darwin" && env["GOARCH"] == "amd64" {
                    // Rosetta ostida ishlayotgan amd64 Go'ni aniqlash
                    if out, err := exec.Command("sysctl", "-n", "sysctl.proc_translated").Output(); err == nil &&
                        strings.TrimSpace(string(out)) == "1" {
                        fmt.Println("⚠ Apple Silicon'da amd64 Go — arm64 versiyasini o'rnating")
                    }
                }
                if env["GOTOOLCHAIN"] != "local" {
                    fmt.Println("ℹ GOTOOLCHAIN=" + env["GOTOOLCHAIN"] + " — yopiq tarmoqda 'local' qiling")
                }
                // importlarga "strings" qo'shing
              `}
            />
          }
        >
          <p>
            <code>godoctor</code> ga ikkita tekshiruv qo'shing: (1) macOS'da Go <code>amd64</code> bo'lib, Rosetta orqali
            ishlayotgan bo'lsa ogohlantirish; (2) <code>GOTOOLCHAIN</code> <code>local</code> bo'lmasa, ma'lumot
            xabari. Maslahat: <code>sysctl -n sysctl.proc_translated</code> Rosetta ostida <code>1</code> qaytaradi.
          </p>
        </Exercise>
      </Section>

      {/* 16 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "Go distributivi o'zi yetarli: kompilyator, linker, vositalar va standart kutubxona manbasi bitta papkada. Production serverga Go kerak emas, faqat binary.",
            "Rasmiy arxiv/installer — asosiy usul. LTS distributivlarning apt paketlari ko'pincha eskirgan bo'ladi, Go esa faqat oxirgi 2 ta major relizni qo'llab-quvvatlaydi.",
            "Arxivdan yangilashda avval eski papkani o'chiring (rm -rf), keyin oching. Hech qachon ustiga ochmang.",
            "Faqat PATH ni sozlang (/usr/local/go/bin va ~/go/bin). GOROOT ni qo'lda yozmang.",
            "Tekshiruv uchligi: go version, which -a go (where go), go env.",
            "Bir nechta versiya uchun golang.org/dl va GOTOOLCHAIN yetarli. Uchinchi tomon versiya menejerlari kerak emas.",
            "GOTOOLCHAIN=auto go.mod talab qilgan yangi toolchain'ni yuklab oladi, local esa hech qachon yuklamaydi. Yopiq tarmoqda local ni tanlang.",
            "CI va Docker'da versiyani go.mod ga bog'lang (go-version-file) va aniq image teg'ini ishlating (golang:1.27.4, latest emas).",
          ]}
        />
      </Section>
    </>
  );
}
