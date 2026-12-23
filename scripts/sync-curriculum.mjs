// Subjects/go_full.json (manba) -> src/data/curriculum.json (ilova ishlatadigan nusxa)
import { copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const src = fileURLToPath(new URL("../../Subjects/go_full.json", import.meta.url));
const dst = fileURLToPath(new URL("../src/data/curriculum.json", import.meta.url));
copyFileSync(src, dst);
console.log("curriculum synced:", dst);
