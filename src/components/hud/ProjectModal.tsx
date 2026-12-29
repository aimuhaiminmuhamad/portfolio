import { ExternalLink, X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Certificate } from '../../data/certificates'
import type { Project } from '../../data/projects'
import { UI } from '../../i18n/ui'
import { useLanguage } from '../../store/useLanguageStore'
import { useSceneStore } from '../../store/useSceneStore'
import { parseVideo } from '../../utils/video'

const LINK_CLASS =
  'inline-flex items-center gap-2 rounded border border-cyan-400/50 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100 transition-colors hover:bg-cyan-400/25 focus-visible:outline-2 focus-visible:outline-cyan-300'

interface ModalFrameProps {
  eyebrow: string
  title: string
  onClose: () => void
  children: ReactNode
}

/** <dialog> native: fokus terkunci di dalam modal dan kembali ke kartu asal saat ditutup. */
function ModalFrame({ eyebrow, title, onClose, children }: ModalFrameProps) {
  const language = useLanguage()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-transparent p-3 text-slate-200 backdrop:bg-slate-950/80 backdrop:backdrop-blur-sm open:grid md:p-8"
    >
      <article className="m-auto w-full max-w-4xl rounded-lg border border-cyan-400/40 bg-slate-950">
        <header className="flex items-start justify-between gap-4 border-b border-white/10 p-4 md:px-6">
          <div>
            <p className="font-mono text-xs text-cyan-300">{eyebrow}</p>
            <h2 id={titleId} className="text-xl font-semibold text-balance text-white">
              <bdi>{title}</bdi>
            </h2>
          </div>
          <button
            type="button"
            aria-label={UI.close[language]}
            onClick={onClose}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            <X aria-hidden className="size-5" />
          </button>
        </header>
        <div className="space-y-4 p-4 md:p-6">{children}</div>
      </article>
    </dialog>
  )
}

function MediaFallback({ children }: { children: ReactNode }) {
  return (
    <div className="grid aspect-video place-items-center rounded border border-dashed border-white/20 bg-white/5 p-6 text-center text-sm text-slate-300">
      {children}
    </div>
  )
}

function ProjectDetail({ project }: { project: Project }) {
  const language = useLanguage()
  const video = parseVideo(project.videoUrl)
  return (
    <>
      {project.websiteUrl ? (
        <iframe
          src={project.websiteUrl}
          title={project.title}
          allow="fullscreen; gyroscope; accelerometer; xr-spatial-tracking"
          className="h-[62dvh] w-full rounded bg-black"
        />
      ) : video ? (
        <iframe
          src={video.embedUrl}
          title={project.title}
          allow="autoplay; fullscreen"
          className="aspect-video w-full rounded bg-black"
        />
      ) : (
        <MediaFallback>{UI.videoUnavailable[language]}</MediaFallback>
      )}
      <p className="max-w-prose text-slate-200">{project.description[language]}</p>
      <p className="font-mono text-xs text-slate-400">
        <bdi>
          {[project.year, ...project.techStack].filter(Boolean).join(' / ')}
        </bdi>
      </p>
      {project.websiteUrl && (
        <a href={project.websiteUrl} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {UI.openWebsite[language]}
          <ExternalLink aria-hidden className="size-4" />
        </a>
      )}
      {video && (
        <a href={project.videoUrl} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {(video.provider === 'youtube' ? UI.openInYouTube : UI.openInDrive)[language]}
          <ExternalLink aria-hidden className="size-4" />
        </a>
      )}
    </>
  )
}

function CertificateDetail({ certificate }: { certificate: Certificate }) {
  const language = useLanguage()
  const [imageFailed, setImageFailed] = useState(false)
  return (
    <>
      {!certificate.image ? null : imageFailed ? (
        <MediaFallback>{UI.imageUnavailable[language]}</MediaFallback>
      ) : (
        <a
          href={certificate.image}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={UI.openFullImage[language]}
          className="block focus-visible:outline-2 focus-visible:outline-cyan-300"
        >
          <img
            src={certificate.image}
            alt={`${certificate.title}, ${certificate.issuer}`}
            onError={() => setImageFailed(true)}
            className="mx-auto max-h-[62dvh] rounded object-contain"
          />
        </a>
      )}
      <p className="text-slate-200">
        <bdi>
          {certificate.issuer}, {certificate.year}
        </bdi>
      </p>
      {certificate.note && <p className="max-w-prose text-sm text-slate-300">{certificate.note[language]}</p>}
      {certificate.verificationUrl && (
        <a href={certificate.verificationUrl} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {UI.verifyCredential[language]}
          <ExternalLink aria-hidden className="size-4" />
        </a>
      )}
    </>
  )
}

export function ProjectModal() {
  const language = useLanguage()
  const project = useSceneStore((state) => state.selectedProject)
  const certificate = useSceneStore((state) => state.selectedCertificate)
  const setSelectedProject = useSceneStore((state) => state.setSelectedProject)
  const setSelectedCertificate = useSceneStore((state) => state.setSelectedCertificate)

  if (project) {
    return (
      <ModalFrame
        key={project.id}
        eyebrow={UI.missionDetail[language]}
        title={project.title}
        onClose={() => setSelectedProject(null)}
      >
        <ProjectDetail project={project} />
      </ModalFrame>
    )
  }
  if (certificate) {
    return (
      <ModalFrame
        key={certificate.id}
        eyebrow={UI.achievement[language]}
        title={certificate.title}
        onClose={() => setSelectedCertificate(null)}
      >
        <CertificateDetail certificate={certificate} />
      </ModalFrame>
    )
  }
  return null
}
