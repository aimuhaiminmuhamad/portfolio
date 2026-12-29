import { lazy, Suspense } from 'react'
import { GameHud } from './components/hud/GameHud'
import { LanguageSwitcher } from './components/hud/LanguageSwitcher'
import { PortfolioPanel } from './components/hud/PortfolioPanel'
import { ProjectModal } from './components/hud/ProjectModal'
import { SoundToggle } from './components/hud/SoundToggle'
import { MAX_SCROLL_OFFSET } from './data/waypoints'

// Three.js dimuat terpisah agar judul dan menu langsung tampil.
const Experience = lazy(() =>
  import('./components/canvas/Experience').then((module) => ({ default: module.Experience })),
)

export default function App() {
  return (
    <main>
      <div className="fixed inset-0">
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </div>
      <GameHud />
      <LanguageSwitcher />
      <SoundToggle />
      <PortfolioPanel />
      <ProjectModal />
      {/* Ruang scroll: 10 layar untuk meja (progress 0-1), lalu timeline dengan laju yang sama. */}
      <div aria-hidden style={{ height: `${100 + 1000 * MAX_SCROLL_OFFSET}vh` }} />
    </main>
  )
}
