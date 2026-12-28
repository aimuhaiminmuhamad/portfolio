interface Context {
  geo?: { country?: { code?: string } }
  next: () => Promise<Response>
}

/** Menulis kode negara pengunjung ke <html data-country>, dibaca src/store/useLanguageStore.ts. */
export default async function country(_request: Request, context: Context) {
  const response = await context.next()
  const code = context.geo?.country?.code
  const isHtml = response.headers.get('content-type')?.includes('text/html')
  if (response.status !== 200 || !isHtml || !code || !/^[A-Z]{2}$/.test(code)) return response

  const html = await response.text()
  const headers = new Headers(response.headers)
  headers.delete('content-length')
  // Isi berbeda per negara, jadi jangan disimpan di cache.
  headers.delete('etag')
  headers.set('cache-control', 'private, no-store')
  return new Response(html.replace('<html ', `<html data-country="${code}" `), { headers })
}

// Jika fungsi gagal, halaman tetap tampil dan bahasa mengikuti browser.
export const config = { path: '/', onError: 'bypass' }
