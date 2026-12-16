import { copyFileSync, existsSync } from "node:fs";

if (!existsSync("db.local.json")) {
  copyFileSync("db.json", "db.local.json");
}
