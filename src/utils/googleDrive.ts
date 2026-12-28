/** ID file Drive minimal 25 karakter; placeholder REPLACE_WITH_FILE_ID tidak lolos. */
const FILE_ID = /^[\w-]{25,}$/

interface DriveFile {
  id: string
  /** File lama membutuhkan resourcekey agar bisa dibuka lewat link. */
  resourceKey: string | null
}

function parseDriveFile(shareUrl: string): DriveFile | null {
  if (!URL.canParse(shareUrl)) return null
  const url = new URL(shareUrl)
  if (url.protocol !== 'https:' || url.hostname !== 'drive.google.com') return null

  const id = url.pathname.match(/\/file\/(?:u\/\d+\/)?d\/([^/]+)/)?.[1] ?? url.searchParams.get('id')
  return id && FILE_ID.test(id) ? { id, resourceKey: url.searchParams.get('resourcekey') } : null
}

/**
 * Mengubah link share Google Drive (/view, /view?usp=sharing, /edit, open?id=, uc?id=)
 * menjadi URL /preview untuk iframe. Mengembalikan null jika bukan link file Drive yang valid.
 */
export function toDrivePreviewUrl(shareUrl: string): string | null {
  const file = parseDriveFile(shareUrl)
  if (!file) return null
  const query = file.resourceKey ? `?resourcekey=${encodeURIComponent(file.resourceKey)}` : ''
  return `https://drive.google.com/file/d/${file.id}/preview${query}`
}

/** Gambar pratinjau yang dibuat Drive untuk video; file harus dibagikan ke siapa saja yang memiliki link. */
export function toDriveThumbnailUrl(shareUrl: string): string | null {
  const file = parseDriveFile(shareUrl)
  if (!file) return null
  const key = file.resourceKey ? `&resourcekey=${encodeURIComponent(file.resourceKey)}` : ''
  return `https://drive.google.com/thumbnail?id=${file.id}&sz=w640${key}`
}
