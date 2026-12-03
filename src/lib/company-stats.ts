import stats from '@/data/company-stats.json'

/**
 * Single source of truth for company-level numbers (markets, clients,
 * employees placed, support hours...). Change a value in
 * src/data/company-stats.json and every page, JSON content file, schema and
 * llms.txt picks it up. Never type these numbers into pages directly.
 *
 * In TS/TSX use COMPANY_STATS.companies etc. In src/data/*.json content use a
 * {{token}} such as {{companies}} and pass the imported JSON through fillStats().
 */
export type CompanyStatKey = keyof typeof stats

export const COMPANY_STATS: Readonly<Record<CompanyStatKey, string>> = stats

const LEADING_NUMBER = /^[0-9][0-9.,]*/

/** Leading number of a stat for animated counters: "1,400+" gives 1400, "24/5" gives 24. */
export function statNumber(key: CompanyStatKey): number {
  const match = COMPANY_STATS[key].match(LEADING_NUMBER)
  return match ? Number(match[0].replace(/,/g, '')) : 0
}

/** Text after the leading number, for counters: "1,400+" gives "+", "24/5" gives "/5". */
export function statSuffix(key: CompanyStatKey): string {
  return COMPANY_STATS[key].replace(LEADING_NUMBER, '')
}

const TOKEN = /\{\{\s*([a-zA-Z]+)\s*\}\}/g

/** Replace {{token}} placeholders in a string with the canonical values. */
export function fillStatsText(text: string): string {
  return text.replace(TOKEN, (match, key: string) =>
    key in COMPANY_STATS ? COMPANY_STATS[key as CompanyStatKey] : match
  )
}

/** Deep-replace {{token}} placeholders in any JSON value (strings, arrays, objects). */
export function fillStats<T>(data: T): T {
  if (typeof data === 'string') return fillStatsText(data) as T
  if (Array.isArray(data)) return data.map((item) => fillStats(item)) as T
  if (data && typeof data === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(data as Record<string, unknown>)) out[k] = fillStats(v)
    return out as T
  }
  return data
}
