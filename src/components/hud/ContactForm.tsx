import { Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { playSound } from '../../audio/sound'
import { UI } from '../../i18n/ui'
import { useLanguage } from '../../store/useLanguageStore'

/** Nama form dan field harus sama dengan public/__forms.html, yang dibaca Netlify saat deploy. */
const FORM_NAME = 'contact'
const FORM_ENDPOINT = '/__forms.html'
const TIMEOUT_MS = 15_000

const FIELD_CLASS =
  'mt-1 w-full rounded border border-white/15 bg-slate-950/60 px-3 py-2 text-base text-white transition-colors hover:border-cyan-300/50 focus-visible:border-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-300 full:text-sm'

type Status = 'idle' | 'sending' | 'sent' | 'error'

/** Tetap terpasang saat tersembunyi agar pesan yang sedang ditulis tidak hilang ketika kamera bergeser. */
export function ContactForm({ hidden }: { hidden: boolean }) {
  const language = useLanguage()
  const [status, setStatus] = useState<Status>('idle')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const body = new URLSearchParams()
    new FormData(form).forEach((value, name) => body.append(name, String(value)))
    setStatus('sending')
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      form.reset()
      setStatus('sent')
      void playSound('success')
    } catch (error) {
      console.error('Contact form failed', error)
      setStatus('error')
      void playSound('error')
    }
  }

  return (
    <form
      hidden={hidden}
      name={FORM_NAME}
      onSubmit={handleSubmit}
      onChange={() => status !== 'sending' && setStatus('idle')}
      data-lenis-prevent
      className="min-h-0 space-y-3 overflow-y-auto p-4"
    >
      <input type="hidden" name="form-name" value={FORM_NAME} />
      {/* Jebakan bot: manusia tidak melihat field ini. */}
      <input name="bot-field" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <label className="block text-sm text-slate-300">
        {UI.contactName[language]}
        <input name="name" required maxLength={100} autoComplete="name" dir="auto" className={FIELD_CLASS} />
      </label>
      <label className="block text-sm text-slate-300">
        {UI.contactEmail[language]}
        <input name="email" type="email" required maxLength={200} autoComplete="email" dir="ltr" className={FIELD_CLASS} />
      </label>
      <label className="block text-sm text-slate-300">
        {UI.contactMessage[language]}
        <textarea name="message" required maxLength={5000} rows={5} dir="auto" className={`${FIELD_CLASS} resize-y`} />
      </label>
      <button
        type="submit"
        disabled={status === 'sending'}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded border border-cyan-300/60 bg-cyan-400/20 px-4 py-2.5 font-medium text-cyan-50 transition-colors hover:bg-cyan-400/30 focus-visible:outline-2 focus-visible:outline-cyan-300 disabled:cursor-wait disabled:opacity-60"
      >
        <Send aria-hidden className="size-4" />
        {(status === 'sending' ? UI.contactSending : UI.contactSend)[language]}
      </button>
      <p role="status" className={`text-sm ${status === 'error' ? 'text-rose-300' : 'text-emerald-300'}`}>
        {status === 'sent' && UI.contactSent[language]}
        {status === 'error' && UI.contactError[language]}
      </p>
    </form>
  )
}
