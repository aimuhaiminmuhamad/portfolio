import { Globe } from 'lucide-react'
import { LANGUAGES, type Language } from '../../i18n/languages'
import { UI } from '../../i18n/ui'
import { useLanguageStore } from '../../store/useLanguageStore'

/** <select> native transparan di atas tombol ringkas, jadi nyaman di HP dan keyboard. */
export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguageStore()
  return (
    <div
      dir="ltr"
      className="fixed top-20 right-3 z-20 flex h-9 items-center gap-2 rounded border border-cyan-400/40 bg-slate-950/70 px-3 text-sm text-cyan-200 backdrop-blur-md transition-colors focus-within:outline-2 focus-within:outline-cyan-300 hover:border-cyan-300 hover:bg-cyan-950/80 wide:top-3 wide:right-[21.5rem] full:right-8"
    >
      <Globe aria-hidden className="size-4" />
      <span aria-hidden>{LANGUAGES[language].short}</span>
      <select
        aria-label={UI.language[language]}
        value={language}
        onChange={(event) => setLanguage(event.target.value as Language)}
        className="absolute inset-0 cursor-pointer bg-slate-950 text-base text-slate-100 opacity-0"
      >
        {Object.entries(LANGUAGES).map(([code, { label }]) => (
          <option key={code} value={code}>
            {label}
          </option>
        ))}
      </select>
    </div>
  )
}
