import { useState, type ReactNode } from 'react'
import { CERTIFICATES } from '../../data/certificates'
import { TRAVEL_NODES, type TravelNodeId } from '../../data/nodes'
import { PROJECTS, type Project } from '../../data/projects'
import type { Localized } from '../../i18n/languages'
import type { DeviceId } from '../../data/waypoints'
import { UI } from '../../i18n/ui'
import { useLanguage } from '../../store/useLanguageStore'
import { useSceneStore } from '../../store/useSceneStore'
import { ContactForm } from './ContactForm'
import { NODE_ICONS } from './nodeIcons'
import { ProjectThumbnail } from './ProjectThumbnail'
import { TimelineDetail } from './TimelineDetail'

interface CardProps {
  title: string
  year?: number
  action: string
  thumbnail?: ReactNode
  onClick: () => void
  children: ReactNode
}

function Card({ title, year, action, thumbnail, onClick, children }: CardProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="group flex w-full cursor-pointer gap-3 rounded border border-white/10 bg-white/5 p-3 text-start transition-colors wide:flex-col hover:border-cyan-300/60 hover:bg-cyan-400/10 focus-visible:outline-2 focus-visible:outline-cyan-300"
      >
        {thumbnail}
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-medium text-white">
              <bdi>{title}</bdi>
            </span>
            <span className="font-mono text-xs text-slate-400 tabular-nums">{year}</span>
          </span>
          {children}
          <span className="mt-2 block text-xs text-cyan-300 group-hover:text-cyan-100">{action}</span>
        </span>
      </button>
    </li>
  )
}

function getAction({ websiteUrl, videoUrl }: Project) {
  if (websiteUrl) return UI.exploreWebsite
  return videoUrl ? UI.watchVideo : UI.comingSoon
}

function ProjectCards({ node }: { node: DeviceId }) {
  const language = useLanguage()
  const setSelectedProject = useSceneStore((state) => state.setSelectedProject)
  return PROJECTS[node].map((project) => (
    <Card
      key={project.id}
      title={project.title}
      year={project.year}
      action={getAction(project)[language]}
      thumbnail={<ProjectThumbnail project={project} node={node} />}
      onClick={() => setSelectedProject(project)}
    >
      <span className="mt-1 block text-sm text-slate-300">{project.description[language]}</span>
      <span className="mt-2 block font-mono text-xs text-slate-400">
        <bdi>{project.techStack.join(' / ')}</bdi>
      </span>
    </Card>
  ))
}

function CertificateCards() {
  const language = useLanguage()
  const setSelectedCertificate = useSceneStore((state) => state.setSelectedCertificate)
  return CERTIFICATES.map((certificate) => (
    <Card
      key={certificate.id}
      title={certificate.title}
      year={certificate.year}
      action={UI.viewCertificate[language]}
      onClick={() => setSelectedCertificate(certificate)}
    >
      <span className="mt-1 block text-sm text-slate-300">{certificate.issuer}</span>
    </Card>
  ))
}

const EYEBROWS: Partial<Record<TravelNodeId, Localized>> = {
  certificates: UI.achievementsUnlocked,
  timeline: UI.journeyLog,
  contact: UI.openChannel,
}

export function PortfolioPanel() {
  const language = useLanguage()
  const focusedNode = useSceneStore((state) => state.focusedNode)
  const isOpen = focusedNode !== null && focusedNode !== 'hero'

  // Isi terakhir dipertahankan agar tidak hilang selama animasi keluar.
  const [shownNode, setShownNode] = useState<TravelNodeId>('kinect')
  if (isOpen && focusedNode !== shownNode) setShownNode(focusedNode)

  const node = TRAVEL_NODES.find(({ id }) => id === shownNode)!
  const Icon = NODE_ICONS[shownNode]
  const isCertificates = shownNode === 'certificates'

  return (
    <aside
      aria-label={node.label[language]}
      inert={!isOpen}
      className={`fixed inset-x-3 bottom-3 z-10 flex max-h-[42svh] flex-col rounded-lg border bg-slate-950/75 backdrop-blur-md transition duration-500 ease-out motion-reduce:transition-none wide:top-14 wide:right-3 wide:bottom-auto wide:left-auto wide:max-h-[calc(100svh-4.25rem)] wide:w-80 full:top-1/2 full:right-8 full:max-h-[84svh] full:w-88 full:-translate-y-1/2 ${
        isCertificates ? 'border-amber-300/40' : 'border-cyan-400/40'
      } ${
        isOpen
          ? 'translate-x-0 opacity-100'
          : 'pointer-events-none translate-x-[calc(100%+3rem)] opacity-0'
      }`}
    >
      <header className="flex items-center gap-3 border-b border-white/10 p-4">
        <Icon
          aria-hidden
          className={`size-7 shrink-0 ${isCertificates ? 'text-amber-300' : 'text-cyan-300'}`}
        />
        <div>
          <p className={`font-mono text-xs ${isCertificates ? 'text-amber-300' : 'text-cyan-300'}`}>
            {(EYEBROWS[shownNode] ?? UI.projectUnlocked)[language]}
          </p>
          <h2 className="text-lg font-semibold text-white">{node.label[language]}</h2>
          <p className="text-sm text-slate-400">{node.tagline[language]}</p>
        </div>
      </header>
      <ContactForm hidden={shownNode !== 'contact'} />
      {shownNode === 'timeline' && <TimelineDetail />}
      {shownNode !== 'timeline' && shownNode !== 'contact' && (
        // data-lenis-prevent: roda mouse menggulir daftar ini, bukan kamera.
        <ul key={shownNode} data-lenis-prevent className="min-h-0 space-y-2 overflow-y-auto p-3">
          {shownNode === 'certificates' ? <CertificateCards /> : <ProjectCards node={shownNode} />}
        </ul>
      )}
    </aside>
  )
}
