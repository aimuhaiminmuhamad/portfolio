import { Globe, Play } from 'lucide-react'
import { useState } from 'react'
import type { Project } from '../../data/projects'
import type { DeviceId } from '../../data/waypoints'
import { parseVideo } from '../../utils/video'
import { NODE_ICONS } from './nodeIcons'

/** Gambar kustom, lalu thumbnail video dari Drive/YouTube, lalu ikon perangkat jika keduanya tidak ada. */
export function ProjectThumbnail({ project, node }: { project: Project; node: DeviceId }) {
  const [failed, setFailed] = useState(false)
  const source = project.thumbnail ?? parseVideo(project.videoUrl)?.thumbnailUrl
  const Icon = NODE_ICONS[node]

  return (
    <span className="relative grid aspect-video w-28 shrink-0 place-items-center self-start overflow-hidden rounded bg-linear-to-br from-cyan-500/25 via-slate-900 to-purple-500/30 wide:w-full">
      {source && !failed ? (
        <>
          <img
            src={source}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
          />
          <span className="relative grid size-9 place-items-center rounded-full bg-slate-950/70 text-white">
            {project.websiteUrl ? (
              <Globe aria-hidden className="size-5" />
            ) : (
              <Play aria-hidden className="size-4 translate-x-px fill-current" />
            )}
          </span>
        </>
      ) : (
        <Icon aria-hidden className="size-8 text-cyan-200/70 wide:size-12" strokeWidth={1.25} />
      )}
    </span>
  )
}
