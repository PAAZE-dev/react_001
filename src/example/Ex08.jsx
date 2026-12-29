import { useEffect, useState } from 'react'
import axios from 'axios'
import '../style/ex08weather.css'

const openWeatherKey = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim()

const cities = [
  { id: 'mokpo', label: '목포', latitude: 34.81, longitude: 126.39 },
  { id: 'gwangju', label: '광주', latitude: 35.16, longitude: 126.85 },
  { id: 'seoul', label: '서울', latitude: 37.57, longitude: 126.98 },
  { id: 'busan', label: '부산', latitude: 35.18, longitude: 129.08 },
  { id: 'daegu', label: '대구', latitude: 35.87, longitude: 128.60 },
  { id: 'fukuoka', label: '후쿠오카', latitude: 33.59, longitude: 130.40 },
]

// Open-Meteo의 WMO 날씨 코드를 OpenWeather 아이콘 코드로 연결한다.
const weatherTypes = {
  0: ['맑음', '01'], 1: ['대체로 맑음', '02'], 2: ['구름 조금', '03'],
  3: ['흐림', '04'], 45: ['안개', '50'], 48: ['안개', '50'],
  51: ['이슬비', '09'], 53: ['이슬비', '09'], 55: ['이슬비', '09'],
  56: ['어는 이슬비', '13'], 57: ['어는 이슬비', '13'],
  61: ['비', '10'], 63: ['비', '10'], 65: ['강한 비', '10'],
  66: ['어는 비', '13'], 67: ['어는 비', '13'],
  71: ['눈', '13'], 73: ['눈', '13'], 75: ['강한 눈', '13'],
  77: ['싸락눈', '13'], 80: ['소나기', '09'], 81: ['소나기', '09'],
  82: ['강한 소나기', '09'], 85: ['눈 소나기', '13'],
  86: ['눈 소나기', '13'], 95: ['뇌우', '11'],
  96: ['우박을 동반한 뇌우', '11'], 99: ['우박을 동반한 뇌우', '11'],
}

// 구름량은 0~100%이므로 이 범위에서 날씨 문구를 정한다.
const cloudDescription = (amount) => {
  if (amount >= 90) return '매우 흐림'
  if (amount >= 60) return '흐림'
  if (amount >= 30) return '약간 흐림'
  return '맑음'
}

function Ex08() {
  const [city, setCity] = useState('')
  const [temp, setTemp] = useState('')
  const [icon, setIcon] = useState('')
  const [cloud, setCloud] = useState('')
  const [source, setSource] = useState(openWeatherKey ? 'OpenWeather' : 'Open-Meteo')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!city) return undefined

    const selectedCity = cities.find((item) => item.id === city)
    if (!selectedCity) return undefined
    const controller = new AbortController()

    const getWeather = async () => {
      setLoading(true)
      setError('')

      try {
        if (openWeatherKey) {
          // 사진의 응답 구조: res.data.main.temp, res.data.weather[0].icon, res.data.clouds.all
          const res = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
            params: {
              lat: selectedCity.latitude,
              lon: selectedCity.longitude,
              appid: openWeatherKey,
              units: 'metric', // 섭씨로 받아 273을 뺄 필요가 없다.
              lang: 'kr',
            },
            signal: controller.signal,
          })
          console.log('날씨 API 응답:', res.data)

          const temperature = res.data.main?.temp
          const iconCode = res.data.weather?.[0]?.icon
          if (!Number.isFinite(temperature) || !iconCode) {
            throw new Error('날씨 데이터가 없습니다.')
          }

          setTemp(`${Math.trunc(temperature)}°C`)
          setIcon(`https://openweathermap.org/img/wn/${iconCode}@2x.png`)
          const cloudAmount = res.data.clouds?.all
          setCloud(['Clear', 'Clouds'].includes(res.data.weather[0].main) && Number.isFinite(cloudAmount)
            ? cloudDescription(cloudAmount)
            : res.data.weather[0].description)
          setSource('OpenWeather')
        } else {
          // API 키가 없어도 실제 날씨가 나오도록 Open-Meteo를 사용한다.
          const res = await axios.get('https://api.open-meteo.com/v1/forecast', {
            params: {
              latitude: selectedCity.latitude,
              longitude: selectedCity.longitude,
              current: 'temperature_2m,weather_code,is_day,cloud_cover',
              timezone: 'auto',
            },
            signal: controller.signal,
          })
          console.log('날씨 API 응답:', res.data)

          const current = res.data.current
          if (!Number.isFinite(current?.temperature_2m)) {
            throw new Error('날씨 데이터가 없습니다.')
          }

          const [description, iconType] = weatherTypes[current.weather_code] || ['날씨 정보', '03']
          const iconCode = `${iconType}${current.is_day === 0 ? 'n' : 'd'}`
          setTemp(`${Math.trunc(current.temperature_2m)}°C`)
          setIcon(`https://openweathermap.org/img/wn/${iconCode}@2x.png`)
          setCloud(current.weather_code <= 3 && Number.isFinite(current.cloud_cover)
            ? cloudDescription(current.cloud_cover)
            : description)
          setSource('Open-Meteo')
        }
      } catch (requestError) {
        if (controller.signal.aborted) return
        setError(requestError.message || '날씨를 불러오지 못했습니다.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    getWeather()
    return () => controller.abort()
  }, [city])

  return (
    <main className="weather-container">
      <section className={`weather-item${icon ? ' has-weather' : ''}`}>
        <h1>날씨를 확인하기 😅 😅</h1>

        <div className="weather-data" aria-live="polite">
          {loading && <p className="weather-message">날씨를 불러오는 중...</p>}
          {!loading && error && <p className="weather-message weather-error" role="alert">{error}</p>}
          {!loading && !error && icon && (
            <>
              <img
                src={icon}
                alt={`${cloud} 아이콘`}
                width="100"
                height="100"
              />
              <h1>{temp}</h1>
              <h3>{city}</h3>
              <h4>{cloud}</h4>
            </>
          )}
        </div>

        <div className="weather-buttons" aria-label="도시 선택">
          {cities.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCity(item.id)}
              aria-pressed={city === item.id}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>
      <p className="weather-source">
        날씨 데이터: <a href={source === 'OpenWeather' ? 'https://openweathermap.org/' : 'https://open-meteo.com/'} target="_blank" rel="noreferrer">
          {source}
        </a>
        {' · '}아이콘: <a href="https://openweathermap.org/weather-conditions" target="_blank" rel="noreferrer">OpenWeather</a>
      </p>
    </main>
  )
}

export default Ex08
