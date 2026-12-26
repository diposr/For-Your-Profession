// Minimal TypeScript loader for `node --test` (Node 20 has no type stripping).
// Transpiles .ts/.tsx with the project's own `typescript` package and resolves
// the "@/..." path alias from tsconfig. No extra dependencies.
import { readFile } from "node:fs/promises"
import { existsSync, statSync } from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import ts from "typescript"

const root = path.resolve(fileURLToPath(new URL("../..", import.meta.url)))
const EXTENSIONS = [".ts", ".tsx", "/index.ts", "/index.tsx"]

function findFile(base) {
  if (/\.(ts|tsx|mjs|js)$/.test(base) && existsSync(base) && statSync(base).isFile()) return base
  for (const ext of EXTENSIONS) if (existsSync(base + ext)) return base + ext
  return null
}

export async function resolve(specifier, context, nextResolve) {
  let base = null
  if (specifier.startsWith("@/")) {
    base = path.join(root, specifier.slice(2))
  } else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
    const parent = fileURLToPath(context.parentURL)
    if (/\.tsx?$/.test(parent)) base = path.resolve(path.dirname(parent), specifier)
  }
  if (base) {
    const file = findFile(base)
    if (file) return { url: pathToFileURL(file).href, shortCircuit: true }
  }
  // Next's entry points ("next/headers", ...) are CommonJS files and the package
  // has no exports map, so ESM needs the ".js" that Next's own bundler adds.
  if (/^next\/[\w-]+$/.test(specifier)) return nextResolve(`${specifier}.js`, context)
  return nextResolve(specifier, context)
}

export async function load(url, context, nextLoad) {
  if (/\.tsx?$/.test(new URL(url).pathname)) {
    const filename = fileURLToPath(url)
    const source = await readFile(filename, "utf8")
    const { outputText } = ts.transpileModule(source, {
      fileName: filename,
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
        isolatedModules: true,
        sourceMap: false,
      },
    })
    return { format: "module", source: outputText, shortCircuit: true }
  }
  return nextLoad(url, context)
}
