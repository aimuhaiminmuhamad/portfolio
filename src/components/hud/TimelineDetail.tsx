import { ExternalLink } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { CAREER_STOPS, type Milestone, type MilestoneKind } from '../../data/timeline'
import { formatPeriod } from '../../i18n/formatPeriod'
import type { Localized } from '../../i18n/languages'
import { UI } from '../../i18n/ui'
import { useLanguage } from '../../store/useLanguageStore'
import { useSceneStore } from '../../store/useSceneStore'

const KIND: Record<MilestoneKind, { text: string; bar: string; link: Localized }> = {
  work: { text: 'text-cyan-300', bar: 'bg-cyan-300', link: UI.openLink },
  education: { text: 'text-purple-300', bar: 'bg-purple-300', link: UI.openLink },
  publication: { text: 'text-amber-300', bar: 'bg-amber-300', link: UI.readPublication },
  certificate: { text: 'text-emerald-300', bar: 'bg-emerald-300', link: UI.verifyCredential },
  award: { text: 'text-rose-300', bar: 'bg-rose-300', link: UI.verifyAward },
}

function MilestoneSection({ milestone }: { milestone: Milestone }) {
  const language = useLanguage()
  const kind = KIND[milestone.kind]
  return (
    <section className="animate-rise motion-reduce:animate-none">
      <p className={`font-mono text-xs ${kind.text}`}>
        {UI[milestone.kind][language]} / {formatPeriod(milestone.period, language)}
      </p>
      <h3 className="mt-1 font-semibold text-balance text-white"><bdi>{milestone.title}</bdi></h3>
      <p className="mt-1 text-sm text-slate-300"><bdi>{milestone.organization}</bdi></p>
      {milestone.location && <p className="text-sm text-slate-400"><bdi>{milestone.location}</bdi></p>}
      {milestone.highlights.length > 0 && (
        <ul className="mt-3 list-disc space-y-1.5 ps-4 text-sm text-slate-300 marker:text-slate-500">
          {milestone.highlights.map((highlight) => (
            <li key={highlight.en}>{highlight[language]}</li>
          ))}
        </ul>
      )}
      {milestone.url && (
        <a
          href={milestone.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-sm text-cyan-300 hover:text-cyan-100"
        >
          {kind.link[language]}
          <ExternalLink aria-hidden className="size-4" />
        </a>
      )}
    </section>
  )
}

/** Isi panel saat timeline aktif: pekerjaan di atas, pencapaian pada periode itu di bawah. */
export function TimelineDetail() {
  const activeMilestone = useSceneStore((state) => state.activeMilestone)
  const travelTo = useSceneStore((state) => state.travelTo)
  const { job, item, isJobStart } = CAREER_STOPS[activeMilestone]

  // Pekerjaan baru tampil dari atas; jika hanya pencapaiannya yang berganti, gulir ke sana.
  const scroller = useRef<HTMLDivElement>(null)
  const itemRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const top = isJobStart ? 0 : (itemRef.current?.offsetTop ?? 0)
    scroller.current?.scrollTo({ top, behavior: 'smooth' })
  }, [activeMilestone, isJobStart])

  return (
    <>
      <ol dir="ltr" className="grid auto-cols-fr grid-flow-col gap-1 px-3 pt-3">
        {CAREER_STOPS.map((stop, index) => {
          const isActive = index === activeMilestone
          return (
            <li key={stop.item.id}>
              <button
                type="button"
                aria-label={`${stop.item.year}: ${stop.item.title}`}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => travelTo('timeline', index)}
                className={`w-full cursor-pointer rounded py-1.5 font-mono text-xs tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-cyan-300 ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span
                  className={`mb-1.5 block h-1 rounded-full transition-opacity ${KIND[stop.item.kind].bar} ${
                    isActive ? 'opacity-100' : 'opacity-30'
                  }`}
                />
                {stop.item.year}
              </button>
            </li>
          )
        })}
      </ol>
      <div
        ref={scroller}
        data-lenis-prevent
        aria-live="polite"
        className="relative min-h-0 overflow-y-auto p-4"
      >
        {job && <MilestoneSection key={job.id} milestone={job} />}
        <div ref={itemRef} className={job ? 'mt-4 border-t border-white/10 pt-4' : undefined}>
          <MilestoneSection key={item.id} milestone={item} />
        </div>
      </div>
    </>
  )
}
