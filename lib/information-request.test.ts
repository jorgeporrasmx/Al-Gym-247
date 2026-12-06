import assert from 'node:assert/strict'
import { test } from 'node:test'
import { informationFormURL, forwardInformationRequest, type InformationRequest } from './information-request'
import { resolveAttribution } from './lead-attribution'
import { POST } from '../app/api/informes/route'

const native = 'https://forms.monday.com/forms/34bf2aeca8d71c4b8b5ce4fb4111c244?r=use1'
const secret = 'local_test_secret_never_live_'.repeat(3)
const payload: InformationRequest = { version: 1, submission_id: '3f2983db-1895-4ab8-9a91-bd1933398070', club: 'AZCAPOTZALCO', information_request: true,
  full_name: 'Persona Ejemplo', phone: '+525550000701', email: 'persona@example.test', declared_source: 'Google' }

test('the first-party form retains the original landing and identifiers, including a continuation to WhatsApp', () => {
  const original = 'https://www.algym247.com/ubicaciones/azcapotzalco?gclid=LOCAL_ONLY&utm_source=google&utm_medium=cpc&campaign_id=111&adgroup_id=222&ad_id=333&email=private@example.test'
  const attribution = resolveAttribution(original, '', undefined, 1000)
  const destination = informationFormURL(original, native, attribution)
  assert.equal(new URL(destination).pathname, '/informes/azcapotzalco')
  const carried = resolveAttribution(destination, '', undefined, 2000)
  assert.deepEqual(carried.parameters, attribution.parameters)
  assert.equal(carried.landingPage, attribution.landingPage)
  assert(!carried.landingPage.includes('private'))
})
test('other location destinations retain the existing native route', () => {
  const url = informationFormURL('https://www.algym247.com/ubicaciones/otra-sede', native)
  assert.equal(url, native)
})
test('an external or recursive landing cannot replace the actual visit', () => {
  for (const landing of ['https://evil.example/?gclid=FAKE', 'https://www.algym247.com/informes/azcapotzalco?gclid=LOOP']) {
    const actual = 'https://www.algym247.com/informes/azcapotzalco?landing_page=' + encodeURIComponent(landing)
    const value = resolveAttribution(actual)
    assert.equal(value.parameters.gclid, undefined)
    assert.equal(new URL(value.landingPage).pathname, '/informes/azcapotzalco')
  }
})
test('Google generic, organic and Maps remain distinct in the form', () => {
  for (const [referrer, expected, medium] of [['https://www.google.com/', 'Google', undefined], ['https://maps.google.com/', 'Maps', 'organic']] as const) {
    const a = resolveAttribution('https://www.algym247.com/ubicaciones/azcapotzalco', referrer)
    const b = resolveAttribution(informationFormURL('https://www.algym247.com/', native, a))
    assert.equal(b.source, expected); assert.equal(b.parameters.utm_medium, medium); assert.equal(b.parameters.gclid, undefined)
  }
})
test('the proxy forwards the exact receipt with the private server credential and returns no contact data', async () => {
  const bodies: string[] = []
  const fetcher = (async (url: string, init: RequestInit) => {
    assert.equal(url, 'https://algym-wa.sutilde.com/intake/web-form')
    assert.equal((init.headers as Record<string, string>).Authorization, 'Bearer ' + secret)
    bodies.push(String(init.body))
    return Response.json({ received: true, item_id: 'DO_NOT_EXPOSE' }, { status: 202 })
  }) as typeof fetch
  for (let n = 0; n < 2; n++) assert.deepEqual(await forwardInformationRequest(payload, { secret, fetcher }), { status: 200, received: true })
  assert.equal(bodies[0], bodies[1])
})
test('uncertain transport, conflict and invalid input never become a false receipt or a second submission', async () => {
  assert.deepEqual(await forwardInformationRequest(payload, { secret, fetcher: (async () => { throw Error('timeout') }) as typeof fetch }), { status: 503, received: false })
  assert.deepEqual(await forwardInformationRequest(payload, { secret, fetcher: (async () => Response.json({ received: false }, { status: 409 })) as typeof fetch }), { status: 409, received: false })
  for (const change of [{ club: 'OTHER' }, { information_request: false }, { declared_source: 'Google Ads' }, { website: 'bot' }, { meta_leadgen_id: '123456' }]) {
    let called = false
    const result = await forwardInformationRequest({ ...payload, ...change }, { secret, fetcher: (async () => { called = true; throw Error('unexpected') }) as typeof fetch })
    assert.equal(result.received, false); assert.equal(called, false)
  }
})
test('the public endpoint rejects missing/cross-origin requests, wrong type and oversized bodies without forwarding', async () => {
  const endpoint = 'https://www.algym247.com/api/informes'
  for (const origin of ['', 'https://evil.example']) {
    assert.equal((await POST(new Request(endpoint, { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: '{}' }))).status, 403)
  }
  assert.equal((await POST(new Request(endpoint, { method: 'POST', headers: { origin: 'https://www.algym247.com', 'content-type': 'text/plain' }, body: '{}' }))).status, 415)
  assert.equal((await POST(new Request(endpoint, { method: 'POST', headers: { origin: 'https://www.algym247.com', 'content-type': 'application/json' }, body: 'x'.repeat(17000) }))).status, 413)
})
