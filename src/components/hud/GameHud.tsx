import { useEffect, useRef } from 'react'
import { LANGUAGES } from '../../i18n/languages'
import { TRAVEL_NODES } from '../../data/nodes'
import { UI } from '../../i18n/ui'
import { useLanguage } from '../../store/useLanguageStore'
import { useSceneStore } from '../../store/useSceneStore'
import { NODE_ICONS } from './nodeIcons'

export function GameHud() {
  const activeNode = useSceneStore((state) => state.activeNode)
  const travelTo = useSceneStore((state) => state.travelTo)
  const language = useLanguage()
  const isHero = activeNode === 'hero'
  const activeIndex = TRAVEL_NODES.findIndex((node) => node.id === activeNode)

  // Di layar kecil daftar ikon bisa digulir; jaga ikon aktif tetap terlihat.
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const showActive = () => {
      const element = list.current
      const active = element?.querySelector<HTMLElement>('[aria-current]')
      if (!element || !active) return
      element.scrollTo({
        left: active.offsetLeft - (element.clientWidth - active.clientWidth) / 2,
        top: active.offsetTop - (element.clientHeight - active.clientHeight) / 2,
        behavior: 'smooth',
      })
    }
    showActive()
    // Memutar layar HP mengubah arah daftar.
    window.addEventListener('resize', showActive)
    return () => window.removeEventListener('resize', showActive)
  }, [activeNode])

  // Saat modal terbuka, ESC ditangani oleh <dialog> di ProjectModal.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const state = useSceneStore.getState()
      if (state.selectedProject || state.selectedCertificate) return
      if (state.activeNode !== 'hero') state.travelTo('hero')
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    // Selalu ltr: posisi menu mengikuti bingkai kamera di safeArea.ts, bukan arah tulisan.
    <div dir="ltr" className="pointer-events-none fixed inset-0 z-10 flex flex-col gap-4 p-3 wide:flex-row full:flex-col full:gap-6 full:p-8">
      <header className="max-w-sm full:min-h-36">
        {isHero ? (
          <>
            <h1 className="text-2xl font-semibold text-balance text-white full:text-4xl">
              Muhamad Muhaimin
            </h1>
            <p className="mt-1 text-cyan-200">XR &amp; AI Interactive Developer</p>
            <p dir={LANGUAGES[language].dir} className="mt-2 text-left text-sm text-slate-300">
              {UI.bio[language]}
            </p>
          </>
        ) : (
          <button
            type="button"
            onClick={() => travelTo('hero')}
            className="pointer-events-auto cursor-pointer rounded border border-cyan-400/40 bg-slate-950/70 px-4 py-2 font-mono text-sm text-cyan-200 backdrop-blur-md transition-colors hover:border-cyan-300 hover:bg-cyan-950/80 focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            ← {UI.back[language]}
          </button>
        )}
      </header>

      <nav
        aria-label={UI.selectTarget[language]}
        className="pointer-events-auto order-first w-[calc(100%-5.5rem)] rounded-lg border border-cyan-400/20 bg-slate-950/70 p-1.5 backdrop-blur-md wide:w-auto wide:self-center full:order-none full:w-60 full:self-auto full:p-3"
      >
        <div className="mb-2 hidden items-baseline justify-between px-2 font-mono text-xs text-slate-400 full:flex">
          <span>{UI.selectTarget[language]}</span>
          <span className="text-cyan-300 tabular-nums">
            {activeIndex + 1}/{TRAVEL_NODES.length}
          </span>
        </div>
        <ul
          ref={list}
          data-lenis-prevent
          className="relative flex justify-between gap-1 overflow-auto [scrollbar-width:none] wide:max-h-[calc(100svh-2.5rem)] wide:flex-col full:max-h-none full:gap-0.5"
        >
          {TRAVEL_NODES.map(({ id, label }) => {
            const Icon = NODE_ICONS[id]
            const isActive = id === activeNode
            return (
              <li key={id} className="shrink-0">
                <button
                  type="button"
                  aria-label={label[language]}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => travelTo(id)}
                  className={`flex size-10 cursor-pointer items-center justify-center gap-3 rounded transition-colors focus-visible:outline-2 focus-visible:outline-cyan-300 full:h-9 full:w-full full:justify-start full:px-2 ${
                    isActive
                      ? 'bg-cyan-400/20 text-cyan-100'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon aria-hidden className="size-5 shrink-0 full:size-4" />
                  <span className="hidden text-sm full:inline">{label[language]}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
