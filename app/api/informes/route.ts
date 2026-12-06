import { forwardInformationRequest } from '@/lib/information-request'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }

export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return Response.json({ received: false }, { status: 403, headers })
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) return Response.json({ received: false }, { status: 415, headers })
  const reader = request.body?.getReader()
  if (!reader) return Response.json({ received: false }, { status: 422, headers })
  try {
    const chunks: Uint8Array[] = []
    let size = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 16384) { await reader.cancel(); return Response.json({ received: false }, { status: 413, headers }) }
      chunks.push(value)
    }
    const input = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    const result = await forwardInformationRequest(input, { secret: process.env.ALGYM_WEB_ATTRIBUTION_SECRET })
    return Response.json({ received: result.received }, { status: result.status, headers })
  } catch { return Response.json({ received: false }, { status: 400, headers }) }
}
