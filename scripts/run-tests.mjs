// Runs every tests/*.test.ts with node:test and the TypeScript loader.
// (Node 20's --test does not expand globs, so the files are listed here.)
import { readdirSync } from "node:fs"
import { spawnSync } from "node:child_process"
import path from "node:path"

const dir = "tests"
const files = readdirSync(dir)
  .filter((f) => /\.test\.tsx?$/.test(f))
  .sort()
  .map((f) => path.join(dir, f))

const result = spawnSync(process.execPath, ["--import", "./tests/setup/register.mjs", "--test", ...files], {
  stdio: "inherit",
})
process.exit(result.status ?? 1)
