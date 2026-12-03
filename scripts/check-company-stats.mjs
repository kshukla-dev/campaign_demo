// Fails when a company-level number is typed into a page instead of coming
// from src/data/company-stats.json. Run with: npm run check:stats
//
// In TS/TSX use COMPANY_STATS.<key>; in src/data/*.json use {{key}} and pass
// the imported JSON through fillStats() (both from src/lib/company-stats.ts).
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SCAN_DIRS = ['app', 'src']
const EXTENSIONS = /\.(ts|tsx|json)$/

// Files that are allowed to contain these numbers.
const IGNORED_FILES = [
  'src/data/company-stats.json',
  'src/data/blog-faqs.json',
  'src/data/manual-blog-posts.ts',
  'src/lib/company-stats.ts',
]
const IGNORED_DIRS = ['app/_home', 'src/blog/manual/content']
const IGNORED_FILE_PATTERN = /-blog\.content\.ts$/

// Company stats that must come from the canonical file.
const STAT_PATTERN =
  /\b(17|700|1,400|1,000|2,000|160|90)\+\s*(countries|markets|companies|clients|businesses|employees|currencies|owned|active|legal)?|\b24\/[57]\b|\b4\.9 ?\/ ?5\b|\b99\.5 ?%/i

// Lines that use one of these numbers for something other than a company stat.
const ALLOWED_LINES = [
  'multicultural team from 17+ countries', // staff nationalities, not markets
  'Expanding our local offices to support 700+ clients', // 2019 timeline milestone
  'When they say they cover 100+ countries', // describes competitors
  '€2,000+', // Belgian minimum wage
]

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    const rel = relative(ROOT, full).split(sep).join('/')
    if (IGNORED_DIRS.some((d) => rel === d || rel.startsWith(d + '/'))) continue
    if (statSync(full).isDirectory()) walk(full, files)
    else if (EXTENSIONS.test(name) && !IGNORED_FILES.includes(rel) && !IGNORED_FILE_PATTERN.test(name)) files.push(rel)
  }
  return files
}

const problems = []
for (const dir of SCAN_DIRS) {
  for (const file of walk(join(ROOT, dir))) {
    readFileSync(join(ROOT, file), 'utf8')
      .split('\n')
      .forEach((line, i) => {
        if (!STAT_PATTERN.test(line) || /^\s*(\/\/|\*|\/\*)/.test(line)) return
        if (ALLOWED_LINES.some((allowed) => line.includes(allowed))) return
        problems.push(`${file}:${i + 1}: ${line.trim().slice(0, 140)}`)
      })
  }
}

if (problems.length) {
  console.error('Hardcoded company stats found. Use COMPANY_STATS / {{token}} instead:\n')
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('No hardcoded company stats found.')
