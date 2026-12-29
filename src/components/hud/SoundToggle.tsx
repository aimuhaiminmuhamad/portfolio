import { Volume2, VolumeX } from 'lucide-react'
import { useEffect } from 'react'
import { connectSound } from '../../audio/sound'
import { UI } from '../../i18n/ui'
import { useLanguage } from '../../store/useLanguageStore'
import { useSoundStore } from '../../store/useSoundStore'

/** Tombol musik dan efek suara: di bawah pilihan bahasa pada portrait, di sebelah kirinya pada landscape. */
export function SoundToggle() {
  const language = useLanguage()
  const { enabled, toggle } = useSoundStore()
  useEffect(() => connectSound(), [])

  const Icon = enabled ? Volume2 : VolumeX
  return (
    <button
      type="button"
      aria-label={(enabled ? UI.muteSound : UI.enableSound)[language]}
      onClick={toggle}
      className="fixed top-18.5 right-3 z-20 grid size-9 cursor-pointer place-items-center rounded-lg border border-cyan-400/40 bg-slate-950/70 text-cyan-200 backdrop-blur-md transition-colors hover:border-cyan-300 hover:bg-cyan-950/80 focus-visible:outline-2 focus-visible:outline-cyan-300 wide:top-3 wide:right-25 full:right-30"
    >
      <Icon aria-hidden className="size-4" />
    </button>
  )
}
