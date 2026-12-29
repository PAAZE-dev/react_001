import { createKobisMiddleware } from '../../server/kobisMiddleware.js'

const LIMIT = 30
const WINDOW_MS = 60_000
const requestsByIp = new Map()

function isAllowedPath(pathname) {
  return pathname === '/api/kobis/daily-posters'
    || pathname === '/api/kobis/boxoffice/searchDailyBoxOfficeList'
}

function allowRequest(ip, now) {
  const recent = (requestsByIp.get(ip) ?? []).filter((time) => now - time < WINDOW_MS)
  if (recent.length >= LIMIT) {
    requestsByIp.set(ip, recent)
    return false
  }
  recent.push(now)
  requestsByIp.set(ip, recent)
  if (requestsByIp.size > 1000) {
    for (const [key, times] of requestsByIp) {
      if (!times.some((time) => now - time < WINDOW_MS)) requestsByIp.delete(key)
    }
  }
  return true
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    res.statusCode = 405
    res.end('Method not allowed')
    return
  }

  const pathname = new URL(req.url ?? '/', 'https://localhost').pathname
  if (!isAllowedPath(pathname)) {
    res.statusCode = 404
    res.end('Not found')
    return
  }

  const ip = String(req.headers['x-forwarded-for'] ?? 'unknown').split(',')[0].trim()
  if (!allowRequest(ip, Date.now())) {
    res.setHeader('Retry-After', '60')
    res.statusCode = 429
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ error: '요청이 너무 많습니다. 잠시 후 다시 시도하세요.' }))
    return
  }

  await createKobisMiddleware(process.env.KOBIS_API_KEY)(req, res, () => {
    res.statusCode = 404
    res.end('Not found')
  })
}
