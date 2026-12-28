import { LANGUAGES, type Language } from './languages'
import { UI } from './ui'

export interface Period {
  /** 'YYYY', 'YYYY-MM', atau 'YYYY-MM-DD'. */
  start: string
  end?: string
}

function formatDate(value: string, language: Language) {
  if (value === 'present') return UI.present[language]
  const [year, month, day] = value.split('-').map(Number)
  if (!month) return String(year)
  return new Intl.DateTimeFormat(LANGUAGES[language].locale, {
    year: 'numeric',
    month: 'short',
    day: day ? 'numeric' : undefined,
  }).format(new Date(year, month - 1, day || 1))
}

export function formatPeriod({ start, end }: Period, language: Language) {
  return [start, end].flatMap((value) => (value ? formatDate(value, language) : [])).join(' - ')
}
