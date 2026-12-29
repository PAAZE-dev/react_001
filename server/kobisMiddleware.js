const SERVICE_PATH = /^\/api\/kobis\/(boxoffice|code|movie|company|people)\/(search[A-Za-z0-9]+)$/
const KOBIS_BASE = 'https://www.kobis.or.kr/kobisopenapi/webservice/rest/'
const KOBIS_DAILY_POSTERS = 'https://www.kobis.or.kr/kobis/business/main/searchMainDailyBoxOffice.do'

const sendJson = (res, status, body) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

export const createKobisMiddleware = (apiKey) => async (req, res, next) => {
  if (!req.url?.startsWith('/api/kobis/')) {
    next()
    return
  }

  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'GET 요청만 사용할 수 있습니다.' })
    return
  }

  const requestUrl = new URL(req.url, 'http://localhost')
  if (requestUrl.pathname === '/api/kobis/daily-posters') {
    try {
      const upstream = await fetch(KOBIS_DAILY_POSTERS, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      })
      if (!upstream.ok) throw new Error(`KOBIS poster response: ${upstream.status}`)

      const rows = await upstream.json()
      if (!Array.isArray(rows)) throw new Error('Invalid KOBIS poster response')

      const posters = rows
        .filter((row) => typeof row.movieCd === 'string' && /^\/common\/mast\/movie\/.+\.(jpg|jpeg|png|webp)$/i.test(row.thumbUrl ?? ''))
        .map((row) => ({
          movieCd: row.movieCd,
          showDt: String(row.showDt ?? ''),
          thumbUrl: `https://www.kobis.or.kr${row.thumbUrl}`,
          posterUrl: `https://www.kobis.or.kr${row.thumbUrl.replace('/thumb/thn_', '/')}`,
        }))

      sendJson(res, 200, { posters })
    } catch {
      sendJson(res, 502, { error: 'KOBIS 포스터 정보를 불러오지 못했습니다.' })
    }
    return
  }

  const match = requestUrl.pathname.match(SERVICE_PATH)
  if (!match) {
    sendJson(res, 404, { error: '지원하지 않는 KOBIS 서비스 주소입니다.' })
    return
  }

  if (!apiKey) {
    sendJson(res, 503, { error: 'KOBIS_API_KEY를 .env.local에 설정한 뒤 개발 서버를 다시 시작하세요.' })
    return
  }

  const upstreamUrl = new URL(`${match[1]}/${match[2]}.json`, KOBIS_BASE)
  for (const [name, value] of requestUrl.searchParams) {
    if (name !== 'key') upstreamUrl.searchParams.append(name, value)
  }
  upstreamUrl.searchParams.set('key', apiKey)

  try {
    const upstream = await fetch(upstreamUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    })
    res.statusCode = upstream.status
    res.setHeader('Content-Type', upstream.headers.get('content-type') ?? 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(await upstream.text())
  } catch {
    sendJson(res, 502, { error: 'KOBIS 서버에 연결하지 못했습니다.' })
  }
}
