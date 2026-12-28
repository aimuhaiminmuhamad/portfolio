export const LANGUAGES = {
  en: { label: 'English', short: 'EN', locale: 'en-GB', dir: 'ltr' },
  id: { label: 'Bahasa Indonesia', short: 'ID', locale: 'id-ID', dir: 'ltr' },
  zh: { label: '中文', short: '中文', locale: 'zh-CN', dir: 'ltr' },
  // Angka Latin agar tahun dan IPK sama di semua bahasa.
  ar: { label: 'العربية', short: 'ع', locale: 'ar-u-nu-latn', dir: 'rtl' },
} as const

export type Language = keyof typeof LANGUAGES
const COUNTRIES: Partial<Record<Language, string>> = {
  id: 'ID',
  zh: 'CN TW HK MO',
  ar: 'SA AE QA KW BH OM YE IQ JO LB SY PS EG SD LY TN DZ MA MR',
}

/** Bahasa untuk kode negara ISO; undefined jika negaranya tidak terdaftar. */
export function languageForCountry(code: string | undefined) {
  if (!code) return undefined
  return (Object.keys(LANGUAGES) as Language[]).find((language) =>
    COUNTRIES[language]?.split(' ').includes(code),
  )
}

export type Localized = Record<Language, string>

/** Untuk nama produk dan istilah yang tidak diterjemahkan. */
export function sameInAll(text: string): Localized {
  return { en: text, id: text, zh: text, ar: text }
}
