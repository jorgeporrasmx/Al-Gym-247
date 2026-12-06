'use client'

import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { PrivacyPopup } from '@/components/privacy-popup'
import { captureBrowserAttribution } from '@/lib/lead-attribution'
import { DECLARED_SOURCES, type InformationRequest } from '@/lib/information-request'
import { openWhatsApp } from '@/config/contacts'

export function AzcapInformationForm() {
  const [status, setStatus] = useState<'ready' | 'sending' | 'error' | 'sent'>('ready')
  const pending = useRef<InformationRequest | null>(null)
  const [editable, setEditable] = useState(true)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    if (!pending.current) {
      const fields = new FormData(event.currentTarget)
      if (fields.get('website')) return
      pending.current = {
        version: 1, submission_id: crypto.randomUUID(), club: 'AZCAPOTZALCO', information_request: true,
        full_name: String(fields.get('full_name') || '').trim(), phone: String(fields.get('phone') || '').trim(),
        email: String(fields.get('email') || '').trim(), declared_source: String(fields.get('declared_source') || 'No definido'),
        attribution: captureBrowserAttribution(),
      }
    }
    setEditable(false)
    setStatus('sending')
    try {
      const response = await fetch('/api/informes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store',
        body: JSON.stringify(pending.current), signal: AbortSignal.timeout(12000),
      })
      const result = await response.json()
      if (response.ok && result.received === true) { setStatus('sent'); return }
      // Only a definitive input rejection allows editing. An uncertain result
      // retries the exact same receipt, including after a lost response.
      if (response.status === 422) { pending.current = null; setEditable(true) }
      setStatus('error')
    } catch { setStatus('error') }
  }

  if (status === 'sent') return (
    <section className="rounded-2xl border border-gray-200 bg-white p-7 md:p-10" aria-live="polite">
      <h2 className="text-3xl font-bold text-gray-900">Recibimos tu solicitud</h2>
      <p className="mt-4 text-lg text-gray-600">El equipo de Al Gym Azcapotzalco te contactará para darte informes.</p>
      <a className="mt-7 inline-block font-semibold text-primary underline underline-offset-4" href="/ubicaciones/azcapotzalco">Conoce el gimnasio</a>
    </section>
  )

  const inputClass = 'mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-base text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:bg-gray-50'
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 md:p-9">
      <form onSubmit={submit}>
        <fieldset disabled={!editable || status === 'sending'} className="space-y-5">
          <legend className="sr-only">Solicitud de informes de Al Gym Azcapotzalco</legend>
          <label className="block font-semibold text-gray-800">Nombre completo
            <input className={inputClass} name="full_name" autoComplete="name" required minLength={2} maxLength={200} />
          </label>
          <label className="block font-semibold text-gray-800">Celular con WhatsApp
            <input className={inputClass} type="tel" name="phone" autoComplete="tel" inputMode="tel" required minLength={8} maxLength={32} placeholder="10 dígitos, o +código de país" />
          </label>
          <label className="block font-semibold text-gray-800">Correo electrónico
            <input className={inputClass} type="email" name="email" autoComplete="email" required maxLength={254} />
          </label>
          <label className="block font-semibold text-gray-800">¿Cómo te enteraste de Al Gym?
            <select className={inputClass} name="declared_source" required defaultValue="">
              <option value="" disabled>Selecciona una opción</option>
              {DECLARED_SOURCES.map(source => <option key={source} value={source}>{source === 'No definido' ? 'No lo recuerdo' : source}</option>)}
            </select>
          </label>
          <div className="hidden" aria-hidden="true"><label>Sitio web<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <label className="flex items-start gap-3 text-sm leading-relaxed text-gray-600">
            <input className="mt-1 h-4 w-4 shrink-0 accent-primary" type="checkbox" name="information_request" required />
            <span>Solicito informes de Al Gym Azcapotzalco y que me contacten por WhatsApp, llamada o correo para atender mi solicitud.</span>
          </label>
        </fieldset>
        {status === 'error' && <p role="alert" className="mt-5 text-sm text-red-700">No pudimos confirmar la recepción. {editable ? 'Revisa tus datos e intenta de nuevo.' : 'Puedes reintentar el mismo envío.'}</p>}
        <Button className="mt-6 w-full bg-primary py-6 text-base font-bold text-white hover:bg-primary/90" type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Enviando…' : status === 'error' && !editable ? 'Reintentar envío' : 'Solicitar informes'}
        </Button>
      </form>
      <div className="mt-5 text-sm text-gray-600"><PrivacyPopup /></div>
      <p className="mt-7 text-sm text-gray-600">También puedes <button type="button" className="font-semibold text-primary underline underline-offset-4" onClick={() => void openWhatsApp()}>escribirnos por WhatsApp</button>.</p>
    </section>
  )
}
