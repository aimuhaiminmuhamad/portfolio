import { useEffect, useState } from 'react'
import { UI } from '../../i18n/ui'
import { useLanguage } from '../../store/useLanguageStore'
import { useSceneStore } from '../../store/useSceneStore'

/** Scroll sejauh ini (px) sudah dianggap mulai menjelajah. */
const START_SCROLL = 8

/** Ajakan scroll saat halaman dibuka: scene dan menu diburamkan sampai user scroll, klik, atau memilih perangkat. */
export function ScrollIntro() {
  const language = useLanguage()
  const [phase, setPhase] = useState<'shown' | 'leaving' | 'gone'>('shown')

  useEffect(() => {
    if (phase !== 'shown') return
    const leave = () => setPhase('leaving')
    const handleScroll = () => {
      if (window.scrollY > START_SCROLL) leave()
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    const unsubscribe = useSceneStore.subscribe((state) => {
      if (state.activeNode !== 'hero') leave()
    })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      unsubscribe()
    }
  }, [phase])

  // Dilepas setelah memudar: backdrop-filter tetap dihitung GPU walau transparan.
  if (phase === 'gone') return null
  return (
    <button
      type="button"
      onClick={() => setPhase('leaving')}
      onTransitionEnd={() => phase === 'leaving' && setPhase('gone')}
      className={`fixed inset-0 z-5 flex cursor-pointer flex-col items-center justify-center gap-5 bg-slate-950/35 text-white backdrop-blur-[7px] transition-opacity duration-700 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cyan-300 ${
        phase === 'leaving' ? 'opacity-0' : 'pointer-events-auto'
      }`}
    >
      <svg
        aria-hidden
        viewBox="0 0 40 86"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-28 drop-shadow-[0_0_10px_rgb(34_211_238/0.7)] full:h-36"
      >
        <rect x="2" y="2" width="36" height="56" rx="18" />
        <path d="M20 14v7" strokeWidth="4" className="text-cyan-300 motion-safe:animate-wheel" />
        <path d="m10 65 10 8 10-8" className="motion-safe:animate-chevron" />
        <path d="m10 74 10 8 10-8" className="motion-safe:animate-chevron [animation-delay:200ms]" />
      </svg>
      <span className="text-lg font-medium drop-shadow-[0_1px_6px_rgb(0_0_0/0.8)] full:text-2xl">
        {UI.scrollToExplore[language]}
      </span>
    </button>
  )
}
