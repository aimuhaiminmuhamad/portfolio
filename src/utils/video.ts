/** ID file Drive minimal 25 karakter; placeholder REPLACE_WITH_FILE_ID tidak lolos. */
const DRIVE_ID = /^[\w-]{25,}$/
const YOUTUBE_ID = /^[\w-]{11}$/

export interface Video {
  provider: 'drive' | 'youtube'
  /** Untuk iframe. */
  embedUrl: string
  thumbnailUrl: string
}

/** Link share Google Drive: /view, /view?usp=sharing, /edit, open?id=, uc?id=. */
function parseDrive(url: URL): Video | null {
  const id = url.pathname.match(/\/file\/(?:u\/\d+\/)?d\/([^/]+)/)?.[1] ?? url.searchParams.get('id')
  if (!id || !DRIVE_ID.test(id)) return null
  // File lama membutuhkan resourcekey agar bisa dibuka lewat link.
  const key = url.searchParams.get('resourcekey')
  const query = key ? `resourcekey=${encodeURIComponent(key)}` : ''
  return {
    provider: 'drive',
    embedUrl: `https://drive.google.com/file/d/${id}/preview${query && `?${query}`}`,
    thumbnailUrl: `https://drive.google.com/thumbnail?id=${id}&sz=w640${query && `&${query}`}`,
  }
}

/** Link YouTube: watch?v=, youtu.be/, embed/, shorts/. */
function parseYouTube(url: URL): Video | null {
  const id =
    url.hostname === 'youtu.be'
      ? url.pathname.slice(1)
      : (url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1] ?? url.searchParams.get('v'))
  if (!id || !YOUTUBE_ID.test(id)) return null
  return {
    provider: 'youtube',
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  }
}

/** Mengembalikan null jika bukan link video Drive atau YouTube yang valid. */
export function parseVideo(videoUrl: string): Video | null {
  if (!URL.canParse(videoUrl)) return null
  const url = new URL(videoUrl)
  if (url.protocol !== 'https:') return null
  if (url.hostname === 'drive.google.com') return parseDrive(url)
  if (['youtu.be', 'youtube.com', 'www.youtube.com'].includes(url.hostname)) return parseYouTube(url)
  return null
}
