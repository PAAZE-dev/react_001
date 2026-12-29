import { createKobisMiddleware } from '../../../server/kobisMiddleware.js'

const LIMIT = 30
const WINDOW_MS = 60_000
const requestsByIp = new Map()

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    res.statusCode = 405
    res.end('Method not allowed')
    return
  }

  const ip = String(req.headers['x-forwarded-for'] ?? 'unknown').split(',')[0].trim()
  const now = Date.now()
  const recent = (requestsByIp.get(ip) ?? []).filter((time) => now - time < WINDOW_MS)
  if (recent.length >= LIMIT) {
    requestsByIp.set(ip, recent)
    res.setHeader('Retry-After', '60')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.statusCode = 429
    res.end(JSON.stringify({ error: '요청이 너무 많습니다. 잠시 후 다시 시도하세요.' }))
    return
  }
  recent.push(now)
  requestsByIp.set(ip, recent)

  await createKobisMiddleware(process.env.KOBIS_API_KEY)(req, res, () => {
    res.statusCode = 404
    res.end('Not found')
  })
}
