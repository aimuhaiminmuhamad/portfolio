import { useEffect, useRef } from 'react'
import { LANGUAGES } from '../../i18n/languages'
import { TRAVEL_NODES } from '../../data/nodes'
import { UI } from '../../i18n/ui'
import { useLanguage } from '../../store/useLanguageStore'
import { useSceneStore } from '../../store/useSceneStore'
import { NODE_ICONS } from './nodeIcons'
import { ScrollIntro } from './ScrollIntro'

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
      // ESC saat mengetik di formulir kontak tidak memindahkan kamera.
      if (event.target instanceof Element && event.target.closest('form')) return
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
      <header className="relative z-10 max-w-sm full:min-h-36 full:max-w-lg">
        {isHero ? (
          <>
            <div className="flex items-center gap-3 full:gap-4">
              <img
                src="/profile.webp"
                alt="Muhamad Muhaimin"
                width={288}
                height={288}
                className="size-16 shrink-0 rounded-full border-2 border-cyan-300/70 full:size-24"
              />
              <div>
                <h1 className="text-2xl font-semibold text-balance text-white full:text-4xl">
                  Muhamad Muhaimin
                </h1>
                <div className="mt-1 flex items-center gap-2 full:gap-3">
                  <p className="text-cyan-200">XR &amp; AI Interactive Developer</p>
                  <a
                    href="https://www.linkedin.com/in/muhamad-muhaimin-ai/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className="pointer-events-auto flex h-8 min-w-8 items-center justify-center gap-1.5 rounded border border-cyan-400/40 bg-slate-950/70 text-sm text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-950/80 focus-visible:outline-2 focus-visible:outline-cyan-300 full:px-2.5"
                  >
                    {/* lucide-react tidak menyediakan logo merek. */}
                    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-4">
                      <path d="M2.5 8.5h4V21h-4zM4.5 2.5a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5zM9 8.5h3.8v1.7c.6-1.1 1.9-2 3.8-2 3.9 0 4.9 2.4 4.9 5.8v7h-4v-6.2c0-1.6-.1-3.2-2.1-3.2s-2.4 1.5-2.4 3.1V21H9z" />
                    </svg>
                    <span className="hidden full:inline">LinkedIn</span>
                  </a>
                </div>
              </div>
            </div>
            <p dir={LANGUAGES[language].dir} className="mt-2 max-w-sm text-left wide:max-w-44 full:max-w-sm text-sm text-slate-300">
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
                  className={`flex size-10 cursor-pointer items-center justify-center gap-3 rounded transition-colors focus-visible:outline-2 focus-visible:outline-cyan-300 full:h-7.5 full:w-full full:justify-start full:px-2 ${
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
      {/* Menutupi scene dan menu; header (z-10) tetap tajam di atasnya. */}
      <ScrollIntro />
    </div>
  )
}
