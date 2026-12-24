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
import { ImportGraph } from "@/components/viz/1-10-import-graph";
import Link from "next/link";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "1.10",
  summary:
    "import — boshqa paketlardan foydalanish: import yo'li va paket nomi, guruhlash, alias, blank (_) va dot (.) import, ishlatilmagan import xatosi, fayl darajasidagi ko'rinish, internal paketlar, import sikli taqiqi, init tartibi va importlarni tartibga solish konvensiyalari.",
  level: "boshlang'ich",
  minutes: 35,
  prerequisites: ["1-8", "1-9"],
};

export default function Lesson() {
  return (
    <>
      {/* 1 ─────────────────────────────────────────────── */}
      <Section id="nima-uchun" title="Nima uchun bu mavzu muhim?">
        <p>
          Hech bir real dastur bitta paketdan iborat emas. Eng oddiy “Salom, dunyo!” ham <code>fmt</code> ni import qiladi,
          production servis esa o'nlab standart paketlar, tashqi kutubxonalar va o'zining ichki paketlarini.{" "}
          <code>import</code> — shu paketlarni bir-biriga ulaydigan mexanizm.
        </p>
        <p>
          Go import masalasida boshqa tillarga qaraganda ancha qat'iy, va boshlovchilar buni birinchi kundanoq sezadi:
        </p>
        <CodeBlock
          lang="text"
          code={`./main.go:5:2: "os" imported and not used
./main.go:6:2: rand redeclared in this block
package example.com/app
	imports example.com/app/db from main.go
	imports example.com/app/config from db.go
	imports example.com/app/db from config.go: import cycle not allowed
main.go:3:8: use of internal package example.com/lib/internal/secret not allowed`}
        />
        <p>
          Bu qat'iylik — ataylab qilingan dizayn. U katta kod bazalarini toza, tez kompilyatsiya qilinadigan va
          tushunarli saqlaydi. Bu darsda har bir qoidaning <em>nima</em> ekanini ham, <em>nima uchun</em> borligini ham
          o'rganamiz.
        </p>
        <Callout type="tip" title="Bu darsdan keyin siz">
          <ul className="list-disc space-y-1 pl-5">
            <li>importning barcha shakllarini (oddiy, guruh, alias, <code>_</code>, <code>.</code>) va ularning o'rnini bilasiz;</li>
            <li>import bilan bog'liq har bir kompilyator xatosini tushunib, tuzata olasiz;</li>
            <li>
              <code>internal</code> paketlar bilan API chegarasini belgilaysiz va import siklidan qochasiz;
            </li>
            <li>paketlar qanday tartibda init qilinishini tushuntira olasiz;</li>
            <li>importlarni jamoa konvensiyasi bo'yicha tartibga solasiz.</li>
          </ul>
        </Callout>
      </Section>

      {/* 2 ─────────────────────────────────────────────── */}
      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy" title="Oshxonadagi ziravorlar">
          <p>
            Oshpaz (sizning faylingiz) taom tayyorlashdan oldin kerakli ziravorlarni stolga qo'yadi. <code>import</code> —
            shu ro'yxat. Go oshxonasining qoidalari qat'iy:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Stolga qo'yilgan har bir ziravor ishlatilishi shart.</strong> Ishlatilmagan ziravor — chalkashlik va
              ortiqcha joy (ishlatilmagan import — kompilyatsiya xatosi).
            </li>
            <li>
              <strong>Ikki xil tuz bo'lsa, yorliq yopishtiriladi</strong>: “dengiz tuzi”, “osh tuzi” (alias:{" "}
              <code>crand</code>, <code>rand</code>).
            </li>
            <li>
              <strong>Ba'zi narsalar taomga to'g'ridan-to'g'ri qo'shilmaydi</strong>, lekin oshxonada bo'lishi kerak —
              masalan, gaz yoqilgan bo'lishi (blank import <code>_</code>: paket o'zini “ro'yxatdan o'tkazadi”).
            </li>
            <li>
              <strong>Oshpazning shaxsiy ziravorlari</strong> boshqa restoranga berilmaydi (<code>internal</code>).
            </li>
            <li>
              <strong>Retseptlar bir-biriga aylanma havola bera olmaydi</strong>: “sousni tayyorlash uchun go'shtni
              tayyorlang, go'sht uchun sousni” — tugamaydigan zanjir (import sikli).
            </li>
          </ul>
        </Callout>
      </Section>

      {/* 3 ─────────────────────────────────────────────── */}
      <Section id="nazariya" title="import asoslari">
        <h3>Sintaksis va joylashuv</h3>
        <p>
          <code>import</code> faylning boshida, <code>package</code> qatoridan keyin va boshqa har qanday e'londan oldin
          keladi. Bitta yoki guruh shaklida yoziladi:
        </p>
        <CodeBlock
          code={`
            package main

            import "fmt"           // bitta import

            import (               // guruh — odatiy shakl
                "os"
                "strings"
            )
          `}
        />
        <p>
          Funksiya ichida import qilib bo'lmaydi (<code>syntax error: unexpected keyword import, expected {"}"}</code>).
          Amalda har doim bitta guruh ishlatiladi va uni <code>gofmt</code> / <code>goimports</code> boshqaradi.
        </p>

        <h3>Import yo'li va paket nomi</h3>
        <p>
          <Link href="/learn/1-8">1.8</Link> darsdagi farqni eslang: qo'shtirnoq ichida <strong>import yo'li</strong>{" "}
          (paket qayerda), kodda esa <strong>paket nomi</strong> (package qatoridagi nom) ishlatiladi. Ko'pincha ular
          yo'lning oxirgi qismi bilan bir xil, lekin har doim emas:
        </p>
        <Compare
          head={["Import yo'li", "Paket nomi (kodda)", "Izoh"]}
          rows={[
            [<code key="a">net/http</code>, <code key="b">http</code>, "Oxirgi element"],
            [<code key="c">math/rand/v2</code>, <code key="d">rand</code>, "Major versiya qo'shimchasi (/v2) hisobga olinmaydi"],
            [<code key="e">gopkg.in/yaml.v3</code>, <code key="f">yaml</code>, "Nom package qatoridan — yo'ldan emas"],
            [<code key="g">github.com/google/uuid</code>, <code key="h">uuid</code>, "Tashqi modul: modul yo'li + papka"],
            [<code key="i">example.com/app/internal/db</code>, <code key="j">db</code>, "O'z modulingizdagi paket"],
          ]}
        />
        <Terminal
          title="paket nomini tekshirish"
          lines={[
            { cmd: "go list -f '{{.ImportPath}} → package {{.Name}}' math/rand/v2 net/http/httptest", out: "math/rand/v2 → package rand\nnet/http/httptest → package httptest" },
          ]}
        />
        <p>
          Faqat katta harf bilan boshlangan nomlar paketdan tashqarida ko'rinadi (eksport qilingan). Kichik harfli nomga
          murojaat qilsangiz: <code>name indexFunc not exported by package strings</code>. Ko'rinish qoidalari
          keyingi bo'limlarda batafsil.
        </p>

        <h3>Import — fayl darajasida</h3>
        <p>
          Bitta paketning fayllari bir-birining funksiyalarini import'siz ko'radi (1.8 dars). Lekin{" "}
          <strong>importlar har bir faylning o'ziniki</strong>: <code>main.go</code> dagi <code>import "fmt"</code>{" "}
          <code>helper.go</code> ga ta'sir qilmaydi.
        </p>
        <CodeBlock
          title="helper.go"
          code={`
            package main

            func helper() string { return fmt.Sprint(1) } // fmt main.go da import qilingan
          `}
          output={`./helper.go:3:31: undefined: fmt`}
        />

        <h3>Ishlatilmagan import — xato</h3>
        <CodeBlock
          code={`
            package main

            import (
                "fmt"
                "os"
                str "strings"
            )

            func main() { fmt.Println("x") }
          `}
          output={`./main.go:5:2: "os" imported and not used
./main.go:6:2: "strings" imported as str and not used`}
        />
        <p>
          Ko'p tillarda bu ogohlantirish, Go'da — xato. Sabab Go'ning asosiy maqsadlaridan biri: katta kod bazalarida tez
          kompilyatsiya. Har bir ortiqcha import ortiqcha bog'liqlik, ortiqcha kompilyatsiya va ortiqcha init demak. Ogohlantirish
          bo'lganda ular yillar davomida to'planib qolardi; xato bo'lgani uchun kod bazasi doim toza. Amalda bu sizni
          bezovta qilmaydi: <code>goimports</code> (va IDE'dagi gopls) importlarni saqlash paytida avtomatik qo'shadi
          va olib tashlaydi.
        </p>
      </Section>

      {/* 4 ─────────────────────────────────────────────── */}
      <Section id="shakllar" title="Importning maxsus shakllari">
        <h3>1. Alias (nomlangan import)</h3>
        <p>Ikki paketning nomi bir xil bo'lsa, birini qayta nomlash kerak:</p>
        <CodeBlock
          code={`
            import (
                "crypto/rand"
                "fmt"
                "math/rand/v2"
            )
          `}
          output={`./main.go:6:2: rand redeclared in this block
	./main.go:4:2: other declaration of rand`}
        />
        <CodeBlock
          highlight={[4]}
          code={`
            package main

            import (
                crand "crypto/rand"
                "fmt"
                "math/rand/v2"
            )

            func main() {
                fmt.Println(rand.IntN(10) < 10, len(crand.Text()) > 0)
            }
          `}
          output={`true true`}
        />
        <p>
          Alias faqat <strong>shu faylda</strong> ishlaydi. Qoida: alias faqat to'qnashuv bo'lganda yoki paket nomi
          yo'ldan aniq bo'lmaganda (<code>yaml "gopkg.in/yaml.v3"</code>) ishlatiladi. “Qisqaroq bo'lsin” deb{" "}
          <code>str "strings"</code> qilish — yomon odat: kodni o'qigan odam har safar <code>str</code> nimaligini
          eslashi kerak.
        </p>

        <h3>2. Blank import: _</h3>
        <p>
          Ba'zi paketlar <code>init()</code> da o'zini boshqa paketga ro'yxatdan o'tkazadi. Ularning hech bir funksiyasini
          to'g'ridan-to'g'ri chaqirmaysiz, lekin ular yuklangan bo'lishi kerak. Oddiy import “imported and not used”
          xatosini beradi, <code>_</code> esa “faqat init uchun” degani:
        </p>
        <CodeBlock
          title="main.go"
          highlight={[8]}
          code={`
            package main

            import (
                "bytes"
                "encoding/base64"
                "fmt"
                "image"
                _ "image/png" // PNG dekoderini image paketiga ro'yxatdan o'tkazadi
            )

            // 1x1 o'lchamli shaffof PNG rasm
            const pngData = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="

            func main() {
                raw, _ := base64.StdEncoding.DecodeString(pngData)
                _, format, err := image.Decode(bytes.NewReader(raw))
                if err != nil {
                    fmt.Println("xato:", err)
                    return
                }
                fmt.Println("format:", format)
            }
          `}
          output={`# 8-qatorsiz:
xato: image: unknown format

# 8-qator bilan:
format: png`}
        />
        <p>
          Bir xil naqsh boshqa joylarda ham: <code>{'_ "github.com/jackc/pgx/v5/stdlib"'}</code> (database/sql uchun
          drayver), <code>{'_ "time/tzdata"'}</code> (vaqt zonalari, 1.4 dars), <code>{'_ "net/http/pprof"'}</code>{" "}
          (profiling endpoint'lari), <code>{'_ "embed"'}</code> (<code>{"//go:embed"}</code> uchun). Blank importlar
          odatda <code>main</code> paketda bo'ladi: qaysi drayver yoki plagin kerakligini dastur hal qiladi, kutubxona
          emas.
        </p>

        <h3>3. Dot import: .</h3>
        <p>Paketning eksport qilingan nomlarini prefikssiz ishlatish imkonini beradi:</p>
        <CodeBlock
          code={`
            import (
                "fmt"
                . "strings"
            )

            func main() {
                fmt.Println(ToUpper("salom"), Contains("golang", "go")) // strings. prefiksi yo'q
            }
          `}
          output={`SALOM true`}
        />
        <p>
          Qulay ko'rinadi, lekin o'qishni qiyinlashtiradi: <code>ToUpper</code> qayerdan kelgani ko'rinmaydi, va o'z
          funksiyangiz bilan to'qnashuv paydo bo'lishi mumkin:
        </p>
        <CodeBlock
          lang="text"
          code={`./main.go:8:6: Split already declared through dot-import of package strings ("strings")
	$GOROOT/src/strings/strings.go:361:6: other declaration of Split`}
        />
        <p>
          Production kodda dot import ishlatilmaydi (linterlar — masalan <code>staticcheck</code> ST1001 — ogohlantiradi).
          Yagona keng tarqalgan istisno: ba'zi test DSL'lari (Ginkgo/Gomega).
        </p>
      </Section>

      {/* 5 ─────────────────────────────────────────────── */}
      <Section id="chegaralar" title="Chegaralar: internal va import sikli">
        <h3>internal paketlar</h3>
        <p>
          Yo'lida <code>internal</code> elementi bor paketni faqat <strong>internal'ning ota papkasi ostidagi</strong>{" "}
          paketlar import qila oladi. Bu qoidani kompilyator emas, <code>go</code> buyrug'i tekshiradi:
        </p>
        <CodeBlock
          lang="text"
          code={`
            example.com/lib/
            ├── internal/secret/        ← faqat example.com/lib/... import qila oladi
            ├── pkg/x/internal/y/       ← faqat example.com/lib/pkg/x/... import qila oladi
            └── cmd/tool/main.go
          `}
        />
        <Terminal
          title="internal qoidasi (Go 1.26)"
          lines={[
            { cmd: "cd other && go build .   # boshqa modul", out: "package example.com/other\n\tmain.go:3:8: use of internal package example.com/lib/internal/secret not allowed" },
            { cmd: "cd lib && go build ./cmd/tool", out: "package example.com/lib/cmd/tool\n\tcmd/tool/main.go:5:2: use of internal package example.com/lib/pkg/x/internal/y not allowed" },
          ]}
        />
        <p>
          <code>cmd/tool</code> <code>lib/internal/secret</code> ni import qila oladi (ikkalasi <code>lib/</code> ostida),
          lekin <code>lib/pkg/x/internal/y</code> ni emas — u faqat <code>pkg/x</code> ostidagilar uchun. Bu — modulning
          ommaviy API'sini ichki tafsilotlardan ajratishning asosiy vositasi: <code>internal</code> ichidagi kodni
          foydalanuvchilarni sindirib qo'yish xavfisiz istalgancha o'zgartirish mumkin.
        </p>

        <h3>Import sikli taqiqlangan</h3>
        <p>
          A paket B ni, B esa A ni (to'g'ridan-to'g'ri yoki bilvosita) import qila olmaydi. Quyidagi grafda bog'liqlik
          qo'shib ko'ring — init tartibi qanday o'zgarishini va sikl qanday paydo bo'lishini kuzating:
        </p>
        <ImportGraph />
        <p>
          Nega Go sikllarga yo'l qo'ymaydi? (1) <strong>Tez kompilyatsiya</strong>: paketlarni bog'liqlik tartibida bir
          marta kompilyatsiya qilish mumkin. (2) <strong>Aniq init tartibi</strong>: sikl bo'lsa, kim birinchi init
          bo'lishini aniqlab bo'lmasdi. (3) <strong>Yaxshi arxitektura</strong>: sikl deyarli har doim ikki paket
          vazifalari aralashib ketganining belgisi. Siklni buzish usullari: umumiy turlarni uchinchi paketga chiqarish,
          bog'liqlikni interfeys bilan teskari aylantirish yoki ikki paketni birlashtirish.
        </p>
      </Section>

      {/* 6 ─────────────────────────────────────────────── */}
      <Section id="kod" title="Kod misollari">
        <h3>1. Qatlamli loyiha: init bir marta va tartib</h3>
        <CodeBlock
          lang="text"
          code={`
            once/                         module example.com/once
            ├── main.go                   import api, db
            ├── api/api.go                import config
            ├── db/db.go                  import config
            └── config/config.go          import fmt
          `}
        />
        <CodeBlock
          title="config/config.go"
          code={`
            package config

            import "fmt"

            func init() { fmt.Println("config: init (bir marta!)") }

            const DSN = "postgres://localhost/app"
          `}
        />
        <CodeBlock
          title="db/db.go"
          code={`
            package db

            import (
                "fmt"

                "example.com/once/config"
            )

            func init() { fmt.Println("db: init") }

            func Connect() string { return "db → " + config.DSN }
          `}
        />
        <CodeBlock
          title="main.go"
          code={`
            package main

            import (
                "fmt"

                "example.com/once/api"
                "example.com/once/db"
            )

            func init() { fmt.Println("main: init") }

            func main() {
                fmt.Println("main()")
                fmt.Println(db.Connect())
                fmt.Println(api.Addr())
            }
          `}
          output={`$ go run .
config: init (bir marta!)
api: init
db: init
main: init
main()
db → postgres://localhost/app
api uses postgres://localhost/app

$ go list -f '{{.ImportPath}}: {{.Imports}}' ./...
example.com/once: [example.com/once/api example.com/once/db fmt]
example.com/once/api: [example.com/once/config fmt]
example.com/once/config: [fmt]
example.com/once/db: [example.com/once/config fmt]`}
        />
        <p>
          <code>api/api.go</code> <code>db.go</code> ga o'xshash (<code>Addr()</code> funksiyasi bilan). <code>config</code>{" "}
          ikki joydan import qilingan, lekin init bir marta. <code>go list</code> — import grafini o'rganishning eng yaxshi
          vositasi: <code>go list -deps</code> barcha bilvosita bog'liqliklarni ham ko'rsatadi.
        </p>

        <h3>2. Importlarni tartibga solish: gofmt va goimports</h3>
        <p>
          <code>gofmt</code> importlarni har bir guruh <em>ichida</em> alfavit bo'yicha saralaydi, lekin guruhlarni
          o'zgartirmaydi:
        </p>
        <CodeBlock
          code={`
            import (
                "os"
                "fmt"

                "github.com/google/uuid"
                "errors"
            )
          `}
          output={`$ gofmt m.go
import (
	"fmt"
	"os"

	"errors"
	"github.com/google/uuid"
)`}
        />
        <p>
          <code>errors</code> tashqi kutubxonalar guruhida qolib ketdi. Jamoalardagi konvensiya — uch guruh: standart
          kutubxona, tashqi modullar, o'z modulingiz. <code>goimports</code> (<code>golang.org/x/tools/cmd/goimports</code>)
          yoki <code>gopls</code> buni avtomatik qiladi, <code>-local example.com/app</code> bayrog'i esa o'z paketlaringizni
          alohida guruhga ajratadi:
        </p>
        <CodeBlock
          title="to'g'ri tartib"
          code={`
            import (
                "context"
                "errors"
                "fmt"

                "github.com/google/uuid"
                "golang.org/x/sync/errgroup"

                "example.com/app/internal/config"
                "example.com/app/internal/db"
            )
          `}
        />

        <h3>3. Import siklini buzish: interfeys bilan</h3>
        <p>
          Real holat: <code>order</code> paketi <code>notify</code> ni chaqiradi (buyurtma yaratilganda xabar yuborish),{" "}
          <code>notify</code> esa buyurtma ma'lumotini olish uchun <code>order</code> ni import qilmoqchi — sikl. Yechim:{" "}
          <code>notify</code> o'ziga kerakli narsani <strong>interfeys</strong> sifatida e'lon qiladi va{" "}
          <code>order</code> ni import qilmaydi:
        </p>
        <DoDont
          bad={
            <CodeBlock
              code={`
                // notify/notify.go
                package notify

                import "example.com/shop/order" // order ham notify'ni import qiladi → sikl!

                func OrderCreated(o order.Order) { /* ... */ }
              `}
            />
          }
          good={
            <CodeBlock
              code={`
                // notify/notify.go
                package notify

                // Subject — xabar uchun kerakli minimal ma'lumot.
                type Subject interface {
                    ID() string
                    Email() string
                }

                func OrderCreated(s Subject) { /* ... */ }

                // order.Order shu ikki metodga ega bo'lsa, notify.OrderCreated(o)
                // ishlaydi — notify order'ni bilmaydi.
              `}
            />
          }
        />
        <p>
          Bu Go'ning muhim tamoyili: <em>“interfeysni ishlatuvchi tomon e'lon qiladi”</em>. Interfeyslar 12-bo'limda
          batafsil, bu yerda maqsad — sikl arxitektura muammosi ekanini va uning yechimi borligini ko'rish.
        </p>
      </Section>

      {/* 7 ─────────────────────────────────────────────── */}
      <Section id="ichki" title="Under the hood">
        <Callout type="senior" title="Import qanday hal qilinadi va init tartibi">
          <p>
            <code>import "x/y"</code> ni ko'rganda <code>go</code> buyrug'i paketni quyidagi tartibda qidiradi:
            standart kutubxona (<code>$GOROOT/src</code>, 1.4 dars) → joriy modul (yo'l go.mod dagi modul yo'li bilan
            boshlansa) → <code>go.work</code> dagi modullar → <code>go.mod</code> dagi <code>require</code>/
            <code>replace</code> orqali modul keshi (<code>$GOMODCACHE</code>, 1.5 dars). Standart kutubxona paketini
            yo'lning birinchi elementida nuqta yo'qligidan taniydi: <code>fmt</code>, <code>net/http</code> — stdlib;{" "}
            <code>github.com/...</code> — modul.
          </p>
          <p>
            Kompilyator har bir paketni bir marta kompilyatsiya qiladi va natijani build keshiga qo'yadi. Import qiluvchi
            paket kompilyatsiyasida import qilingan paketning manbasi emas, uning <strong>eksport ma'lumotlari</strong>{" "}
            (turlar, funksiya imzolari) o'qiladi — shuning uchun Go'da katta loyihalar ham tez kompilyatsiya bo'ladi va
            sikllar taqiqlangan.
          </p>
          <p>
            <strong>Init tartibi (Go 1.21+ da aniq belgilangan).</strong> Barcha paketlar import yo'li bo'yicha
            saralanadi. Har qadamda ro'yxatdagi barcha importlari allaqachon init qilingan <em>birinchi</em> paket init
            qilinadi. Shuning uchun yuqoridagi misolda tartib <code>config → api → db → main</code> (<code>api</code>{" "}
            alfavitda <code>db</code> dan oldin). Go 1.21 gacha tartib import qatorlarining joylashuviga bog'liq edi va
            importlarni qayta tartiblash dastur xatti-harakatini o'zgartirishi mumkin edi. Baribir init tartibiga
            tayanadigan kod yozmang — bu yashirin bog'liqlik.
          </p>
          <p>
            <strong>Relative import yo'q.</strong> Modul rejimida <code>import "./greet"</code> ishlamaydi:{" "}
            <code>"./greet" is relative, but relative import paths are not supported in module mode</code>. Har bir import
            to'liq yo'l bilan yoziladi — shu sababli istalgan importdan paket qayerdaligi aniq ko'rinadi.
          </p>
        </Callout>
      </Section>

      {/* 8 ─────────────────────────────────────────────── */}
      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases
          items={[
            { icon: "🗄️", title: "Ma'lumotlar bazasi drayverlari", body: "_ \"github.com/jackc/pgx/v5/stdlib\" — database/sql drayverni init'da ro'yxatdan o'tkazadi. Main paketda." },
            { icon: "🖼️", title: "Formatlar", body: "_ \"image/png\", _ \"image/jpeg\" — image.Decode qaysi formatlarni tushunishini dastur tanlaydi." },
            { icon: "📈", title: "Profiling", body: "_ \"net/http/pprof\" — /debug/pprof endpoint'larini DefaultServeMux'ga qo'shadi. Ehtiyot bo'ling: ommaviy portda ochmang." },
            { icon: "🏗️", title: "Arxitektura chegaralari", body: "internal/ — modul API'sini yashirish. Katta monorepolarda servis paketlari bir-birining internal'iga kira olmaydi." },
            { icon: "🔀", title: "Nomlar to'qnashuvi", body: "crypto/rand va math/rand, html/template va text/template, k8s'dagi metav1 kabi alias'lar." },
            { icon: "🔎", title: "Bog'liqlik tahlili", body: "go list -deps, go mod why — nega bu paket binary'ga kirdi? Hajm va xavfsizlik audit uchun." },
          ]}
        />
      </Section>

      {/* 9 ─────────────────────────────────────────────── */}
      <Section id="best-practices" title="Best practices">
        <h3>Alias — faqat zarur bo'lganda</h3>
        <DoDont
          bad={<CodeBlock code={`import (\n    f "fmt"\n    str "strings"\n    h "net/http"\n)`} />}
          good={<CodeBlock code={`import (\n    "fmt"\n    "net/http"\n    "strings"\n\n    crand "crypto/rand" // math/rand bilan to'qnashmasligi uchun\n)`} />}
        />

        <h3>Blank import — main'da, izoh bilan</h3>
        <DoDont
          bad={<CodeBlock code={`// internal/repo/repo.go — kutubxona\nimport _ "github.com/lib/pq"`} />}
          good={<CodeBlock code={`// cmd/api/main.go\nimport _ "github.com/jackc/pgx/v5/stdlib" // database/sql uchun "pgx" drayveri`} />}
        />
        <p>
          Kutubxonadagi blank import uni ishlatgan har bir dasturga yashirin bog'liqlik va init qo'shadi. Qaror dastur
          darajasida bo'lsin.
        </p>

        <h3>Dot import ishlatmang</h3>
        <DoDont
          bad={<CodeBlock code={`import . "example.com/app/internal/models"\n\nu := User{} // User qayerdan?`} />}
          good={<CodeBlock code={`import "example.com/app/internal/models"\n\nu := models.User{}`} />}
        />

        <h3>Importlarni qo'lda boshqarmang</h3>
        <DoDont
          bad={<CodeBlock lang="text" code={`// har safar "imported and not used" ni qo'lda tuzatish`} />}
          good={<CodeBlock lang="text" code={`IDE: saqlashda "organize imports" (gopls)\nCLI: goimports -w -local example.com/app .`} />}
        />
      </Section>

      {/* 10 ─────────────────────────────────────────────── */}
      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="danger" title="1. imported and not used">
          <p>
            Debug paytida <code>fmt.Println</code> ni o'chirdingiz — endi <code>fmt</code> ishlatilmayapti. Vaqtincha
            saqlash kerak bo'lsa: <code>var _ = fmt.Sprint</code> (faqat debug uchun!), aslida esa{" "}
            <code>goimports</code> ga ishoning.
          </p>
        </Callout>
        <Callout type="danger" title="2. import cycle not allowed">
          <p>
            Ikki paket bir-biriga muhtoj. Tez “yechim” — hammasini bitta paketga yig'ish — ko'pincha yomon. To'g'ri
            savol: “qaysi tomon kimni bilishi kerak?” Umumiy turlarni pastki paketga chiqaring yoki ishlatuvchi tomonda
            interfeys e'lon qiling.
          </p>
        </Callout>
        <Callout type="warning" title="3. use of internal package ... not allowed">
          <p>
            Boshqa modulning <code>internal</code> paketini import qilmoqchisiz. Bu muallifning “bu ommaviy API emas” degan
            aniq qarori. Yo'llar: ommaviy API'dan foydalaning, muallifdan eksport so'rang yoki (litsenziyaga rioya qilib)
            kodni nusxalang. <code>replace</code> bilan ham bu cheklovni aylanib bo'lmaydi.
          </p>
        </Callout>
        <Callout type="warning" title="4. Import yo'li va paket nomi farqi">
          <p>
            <code>import "gopkg.in/yaml.v3"</code> dan keyin <code>yaml.v3.Marshal</code> yoki <code>v3.Marshal</code> deb
            yozish ishlamaydi — kodda paket nomi (<code>yaml</code>) ishlatiladi. Shubha bo'lsa:{" "}
            <code>go list -f {"'{{.Name}}'"} yo'l</code>. Bunday paketlar uchun aniq alias yozish yaxshi odat.
          </p>
        </Callout>
        <Callout type="warning" title="5. Relative import va GOPATH qoldiqlari">
          <p>
            <code>import "./utils"</code> yoki <code>import "utils"</code> (modul yo'lisiz) — eski GOPATH odatlari (1.5 dars).
            Modul rejimida har doim to'liq yo'l: <code>import "example.com/app/internal/utils"</code>.
          </p>
        </Callout>
      </Section>

      {/* 11 ─────────────────────────────────────────────── */}
      <Section id="taqqoslash" title="Taqqoslash">
        <Compare
          head={["", "Go", "Python", "Java", "JavaScript (ESM)", "Rust"]}
          rows={[
            ["Ishlatilmagan import", "Kompilyatsiya xatosi", "Ruxsat", "Ogohlantirish (IDE)", "Ruxsat (linter)", "Ogohlantirish"],
            ["Sikl", "Taqiqlangan", "Ruxsat (ehtiyot bilan)", "Ruxsat", "Ruxsat (TDZ xatolari)", "Crate'lar orasida taqiq"],
            ["Nimani import qiladi", "Butun paket (paket.Nom)", "Modul yoki nom", "Class / paket.*", "Nomlar yoki *", "Modul / nom (use)"],
            ["Ichki API'ni yashirish", "internal/ papkasi", "_nom konvensiya", "package-private, modullar", "exports maydoni", "pub(crate)"],
            ["Relative import", "Yo'q", "Ha (from . import)", "Yo'q", "Ha (./x.js)", "Ha (super::, crate::)"],
          ]}
        />
        <p>
          Go'da har doim <strong>butun paket</strong> import qilinadi va har bir murojaat prefiks bilan:{" "}
          <code>http.Get</code>, <code>json.Marshal</code>. Shuning uchun paket nomlari qisqa va aniq tanlanadi, nomlar
          esa paket nomini takrorlamaydi: <code>http.HTTPServer</code> emas, <code>http.Server</code>.
        </p>
      </Section>

      {/* 12 ─────────────────────────────────────────────── */}
      <Section id="intervyu" title="Intervyu savollari">
        <Interview
          items={[
            {
              q: "Nega Go'da ishlatilmagan import xato hisoblanadi?",
              a: (
                <p>
                  Go tez kompilyatsiya va toza bog'liqliklar uchun loyihalangan: har bir import kompilyatsiya, linklash va init
                  xarajati, hamda bog'liqlik grafida ortiqcha qirra. Ishlatilmagan importlar vaqt o'tishi bilan to'planib, katta
                  kod bazalarini sekinlashtiradi. Xato qilib qo'yilgani bu muammoni ildizidan yo'qotadi, amalda esa goimports/gopls
                  importlarni avtomatik boshqaradi.
                </p>
              ),
            },
            {
              q: "Blank import nima va qachon ishlatiladi?",
              a: (
                <p>
                  <code>{'import _ "yo\'l"'}</code> paketni faqat init uchun yuklaydi, uning nomlariga murojaat qilmasdan.
                  Paket <code>init()</code> da o'zini ro'yxatdan o'tkazganda kerak: <code>database/sql</code> drayverlari,{" "}
                  <code>image/png</code> dekoderi, <code>net/http/pprof</code>, <code>time/tzdata</code>. Odatda main
                  paketda, nima uchunligi izohda yoziladi.
                </p>
              ),
            },
            {
              q: "internal papka qanday ishlaydi?",
              a: (
                <p>
                  Yo'lida <code>internal</code> elementi bo'lgan paketni faqat internal'ning ota papkasi ildizi ostidagi
                  paketlar import qila oladi. <code>a/b/internal/c</code> ni <code>a/b/...</code> import qila oladi,{" "}
                  <code>a/x</code> esa yo'q. Qoidani go buyrug'i tekshiradi (“use of internal package ... not allowed”). Bu
                  modulning ommaviy API'sini ichki tafsilotlardan ajratadi.
                </p>
              ),
            },
            {
              q: "Import siklini qanday hal qilasiz?",
              a: (
                <p>
                  Avval sababini tushunaman: odatda ikki paket vazifalari aralashgan. Variantlar: (1) umumiy turlarni uchinchi,
                  pastki paketga chiqarish; (2) bog'liqlikni teskari aylantirish — ishlatuvchi paketda kichik interfeys e'lon
                  qilib, aniq turni bilmaslik; (3) paketlar aslida bitta bo'lsa — birlashtirish. Callback yoki global registry
                  kabi yechimlar oxirgi chora.
                </p>
              ),
            },
            {
              q: "Paketlar qanday tartibda init qilinadi?",
              a: (
                <p>
                  Har bir paket bir marta va faqat uning barcha importlari init bo'lgandan keyin. Go 1.21+ da tartib aniq:
                  paketlar import yo'li bo'yicha saralanadi va har qadamda importlari tayyor birinchi paket init qilinadi; main
                  oxirida. Paket ichida — avval paket o'zgaruvchilari (bog'liqlik tartibida), keyin <code>init()</code>{" "}
                  funksiyalar fayllar tartibida. Lekin kod init tartibiga tayanmasligi kerak.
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
              q: "import \"gopkg.in/yaml.v3\" dan keyin kodda qaysi nom ishlatiladi?",
              options: ["yaml.v3", "v3", "yaml (package qatoridagi nom)", "gopkg"],
              answer: 2,
              explain: "Kodda paket nomi ishlatiladi — u package qatoridan keladi, yo'ldan emas. Bunday holatda aniq alias yozish yaxshi odat.",
            },
            {
              q: "main.go da import \"fmt\" bor. Shu paketdagi helper.go da fmt.Sprint ishlatildi, lekin import yo'q. Natija?",
              options: ["Ishlaydi — bir paket", "undefined: fmt", "imported and not used", "Ogohlantirish"],
              answer: 1,
              explain: "Importlar fayl darajasida. Har bir fayl o'ziga kerakli paketlarni o'zi import qiladi.",
            },
            {
              q: "_ \"image/png\" importi nima qiladi?",
              options: [
                "Hech narsa — kompilyator olib tashlaydi",
                "png paketini init qiladi: dekoder image paketiga ro'yxatdan o'tadi",
                "png.Decode ni prefikssiz ishlatishga ruxsat beradi",
                "Faqat test paytida yuklaydi",
              ],
              answer: 1,
              explain: "Blank import paketni faqat init uchun yuklaydi. Usiz image.Decode 'image: unknown format' qaytaradi.",
            },
            {
              q: "example.com/lib/pkg/x/internal/y ni qaysi paket import qila oladi?",
              options: ["example.com/lib/cmd/tool", "example.com/lib/pkg/x/sub", "example.com/other", "Istalgan paket"],
              answer: 1,
              explain: "Faqat internal'ning ota papkasi (example.com/lib/pkg/x) ostidagi paketlar.",
            },
            {
              q: "crypto/rand va math/rand/v2 ni bitta faylda ishlatish uchun nima qilish kerak?",
              options: ["Bu mumkin emas", "Ikkalasidan birini alias bilan import qilish", "Ikkalasini dot import qilish", "Ikki xil faylda import qilish shart"],
              answer: 1,
              explain: "Ikkala paket nomi rand — to'qnashuv ('rand redeclared in this block'). Biriga alias beriladi, masalan crand.",
            },
            {
              q: "Go 1.21+ da paketlar init tartibi qanday aniqlanadi?",
              options: [
                "Import qatorlari yozilgan tartibda",
                "Tasodifiy",
                "Import yo'li bo'yicha saralanib, importlari tayyor birinchi paket init qilinadi",
                "Paket hajmi bo'yicha",
              ],
              answer: 2,
              explain: "Go 1.21 da tartib aniq belgilandi. Har bir paket bir marta, importlaridan keyin; main — oxirida.",
            },
          ]}
        />
      </Section>

      {/* 14 ─────────────────────────────────────────────── */}
      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="Import xatolari kolleksiyasi" level="boshlang'ich">
          <p>Yangi modulda quyidagilarni ataylab hosil qiling va tuzating:</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <code>imported and not used</code> va <code>imported as X and not used</code>
            </li>
            <li>
              <code>rand redeclared in this block</code> — alias bilan tuzating
            </li>
            <li>
              <code>undefined: fmt</code> — ikkinchi faylda
            </li>
            <li>
              <code>import cycle not allowed</code> — ikki paket bilan
            </li>
            <li>
              <code>use of internal package ... not allowed</code>
            </li>
            <li>
              Blank import'siz <code>image.Decode</code> → <code>unknown format</code>
            </li>
          </ol>
        </Exercise>

        <Exercise
          title="Siklni buzing"
          level="o'rta"
          solution={
            <div className="space-y-2 text-sm">
              <CodeBlock
                code={`
                  // user/user.go
                  package user

                  type User struct{ ID, Email string }

                  func (u User) GetEmail() string { return u.Email }

                  // audit/audit.go — user'ni import qilmaydi
                  package audit

                  import "fmt"

                  type Actor interface{ GetEmail() string }

                  func Log(a Actor, action string) string {
                      return fmt.Sprintf("%s: %s", a.GetEmail(), action)
                  }

                  // user/service.go — audit'ni import qiladi (bir tomonlama)
                  package user

                  import "example.com/app/audit"

                  func (u User) Delete() string { return audit.Log(u, "delete") }
                `}
              />
              <p>
                Endi bog'liqlik bir tomonlama: <code>user → audit</code>. <code>go build ./...</code> o'tadi,{" "}
                <code>go list -f {"'{{.Imports}}'"} ./audit</code> da <code>user</code> yo'q.
              </p>
            </div>
          }
        >
          <p>
            <code>user</code> paketi (<code>User</code> turi) <code>audit.Log(u)</code> ni chaqiradi, <code>audit</code> esa{" "}
            <code>user.User</code> dan email olish uchun <code>user</code> ni import qiladi. Bu siklni yarating, xatoni
            ko'ring va <code>audit</code> da interfeys e'lon qilib, siklni buzing.
          </p>
        </Exercise>

        <Exercise
          title="Bog'liqliklar auditi"
          level="o'rta"
          solution={
            <CodeBlock
              lang="bash"
              code={`
                go list -deps ./... | wc -l                         # barcha paketlar (stdlib bilan)
                go list -deps -f '{{if not .Standard}}{{.ImportPath}}{{end}}' ./...   # faqat stdlib bo'lmaganlar
                go list -f '{{.ImportPath}}: {{join .Imports ", "}}' ./...
                go mod why golang.org/x/text                        # nega bu modul kerak?
                GODEBUG=inittrace=1 ./app 2>&1 | head                # har bir paket init vaqti va xotirasi
                # init internal/bytealg @0 ms, 0 ms clock, 0 bytes, 0 allocs
                # init runtime @0.009 ms, 0.022 ms clock, 0 bytes, 0 allocs
                # ...
              `}
            />
          }
        >
          <p>
            O'zingizning (yoki darsdagi <code>once</code>) loyihangiz uchun: barcha bog'liq paketlar sonini, faqat
            stdlib bo'lmaganlarini va har bir paketning to'g'ridan-to'g'ri importlarini <code>go list</code> bilan
            chiqaring. Bonus: <code>GODEBUG=inittrace=1</code> bilan qaysi paketlar init'da eng ko'p vaqt sarflashini
            toping.
          </p>
        </Exercise>
      </Section>

      {/* 15 ─────────────────────────────────────────────── */}
      <Section id="xulosa" title="Xulosa">
        <KeyPoints
          items={[
            "import faylning boshida, package qatoridan keyin. Qo'shtirnoqda import yo'li, kodda paket nomi (package qatoridan) ishlatiladi.",
            "Importlar fayl darajasida: har bir fayl o'ziga keraklisini o'zi import qiladi. Ishlatilmagan import — kompilyatsiya xatosi.",
            "Alias — faqat nom to'qnashuvi yoki noaniq nom uchun. Blank import (_) — faqat init uchun (drayverlar, formatlar, pprof), odatda main'da. Dot import (.) — ishlatmang.",
            "internal/ — faqat ota papka ostidagi paketlar import qila oladi. Bu modul API chegarasini belgilaydi.",
            "Import sikli taqiqlangan. Uni umumiy paket yoki ishlatuvchi tomondagi interfeys bilan buzing.",
            "Har bir paket bir marta init bo'ladi, importlaridan keyin. Go 1.21+: import yo'li bo'yicha saralangan aniq tartib, main — oxirida.",
            "Relative import yo'q — har doim to'liq yo'l. Importlarni goimports/gopls boshqarsin: stdlib, tashqi, o'z modulingiz — uch guruh.",
          ]}
        />
      </Section>
    </>
  );
}
