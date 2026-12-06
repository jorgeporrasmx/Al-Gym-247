import { buildInterestFormURL, type LeadAttribution } from './lead-attribution'

export const INFORMATION_PATH = '/informes/azcapotzalco'
export const DECLARED_SOURCES = ['No definido', 'Google', 'Maps', 'Facebook', 'Instagram', 'Visité la plaza', 'Un amigo o familiar', 'Volante', 'Otros'] as const

export type InformationRequest = {
  version: 1
  submission_id: string
  club: 'AZCAPOTZALCO'
  information_request: true
  full_name: string
  phone: string
  email: string
  declared_source: string
  attribution?: LeadAttribution
}

export function informationFormURL(currentURL: string, nativeURL: string, attribution?: LeadAttribution): string {
  const current = new URL(currentURL)
  // Other location pages retain their existing destination.
  const otherLocation = /^\/ubicaciones\/(?!azcapotzalco(?:\/|$))[^/]+/.test(current.pathname)
  return buildInterestFormURL(otherLocation ? nativeURL : new URL(INFORMATION_PATH, current.origin).toString(), attribution)
}

export async function forwardInformationRequest(payload: unknown, options: { secret?: string, fetcher?: typeof fetch } = {}) {
  const secret = options.secret
  if (!secret || secret.length < 32) return { status: 503, received: false }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return { status: 422, received: false }
  const value = payload as Record<string, unknown>
  const allowed = ['version', 'submission_id', 'club', 'information_request', 'full_name', 'phone', 'email', 'declared_source', 'attribution', 'website']
  if (Object.keys(value).some(key => !allowed.includes(key)) || value.website || value.version !== 1 || value.club !== 'AZCAPOTZALCO' || value.information_request !== true ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(String(value.submission_id || '')) ||
      typeof value.full_name !== 'string' || value.full_name.trim().length < 2 || value.full_name.length > 200 ||
      typeof value.phone !== 'string' || !/^\+?[\d ()-]{8,32}$/.test(value.phone) ||
      typeof value.email !== 'string' || value.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email) ||
      !DECLARED_SOURCES.includes(value.declared_source as typeof DECLARED_SOURCES[number])) return { status: 422, received: false }
  const body = Object.fromEntries(Object.entries(value).filter(([key]) => key !== 'website'))
  try {
    const response = await (options.fetcher || fetch)('https://algym-wa.sutilde.com/intake/web-form', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}` },
      body: JSON.stringify(body), cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(9000),
    })
    const result = await response.json()
    if (response.ok && result.received === true) return { status: 200, received: true }
    return { status: [409, 413, 422, 429].includes(response.status) ? response.status : 503, received: false }
  } catch { return { status: 503, received: false } }
}
