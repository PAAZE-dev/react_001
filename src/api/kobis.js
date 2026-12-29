export const fetchKobis = async (service, params = {}, { signal } = {}) => {
  if (!/^(boxoffice|code|movie|company|people)\/search[A-Za-z0-9]+$/.test(service)) {
    throw new Error('지원하지 않는 KOBIS 서비스 주소입니다.')
  }

  if (Object.hasOwn(params, 'key')) {
    throw new Error('API 키는 브라우저 요청에 넣지 마세요.')
  }

  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      query.set(name, String(value))
    }
  }

  const url = `/api/kobis/${service}${query.size ? `?${query}` : ''}`
  const response = await fetch(url, { signal })
  const data = await response.json()

  if (!response.ok || data.faultInfo) {
    throw new Error(data.faultInfo?.message ?? data.error ?? `KOBIS 요청 실패 (${response.status})`)
  }

  return data
}
