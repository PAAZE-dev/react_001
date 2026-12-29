import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import './Ex07.css'

const getYesterday = () => {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return {
    apiDate: `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`,
    label: new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }).format(date),
  }
}

const formatNumber = (value) => Number(value || 0).toLocaleString('ko-KR')
const formatDate = (value) => {
  const match = /^(\d{4})-?(\d{2})-?(\d{2})$/.exec(value ?? '')
  return match ? `${match[1]}.${match[2]}.${match[3]}` : null
}

const getOffset = (index, activeIndex, length) => {
  const offset = index - activeIndex
  if (offset > length / 2) return offset - length
  if (offset < -length / 2) return offset + length
  return offset
}

function Poster({ movie }) {
  const [source, setSource] = useState(movie.posterUrl || movie.thumbUrl || '')

  const handleError = () => {
    setSource((current) => current === movie.posterUrl ? (movie.thumbUrl || '') : '')
  }

  return (
    <div className="poster-art">
      <div className="poster-fallback" aria-hidden="true"><span>THEATER<br />BOX OFFICE</span></div>
      {source && <img src={source} alt={`${movie.movieNm} 포스터`} onError={handleError} draggable={false} />}
    </div>
  )
}

const Ex07 = () => {
  const [{ apiDate, label }] = useState(getYesterday)
  const [movies, setMovies] = useState([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [paused, setPaused] = useState(false)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const dragRef = useRef(null)
  const suppressClickRef = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    // 요청 URL(GET 방식): 서버가 KOBIS 오픈 API에 키를 붙여 전달한다.
    let url = `/api/kobis/boxoffice/searchDailyBoxOfficeList?targetDt=${apiDate}`

    // 영화 데이터 요청 -> 함수를 사용 -> async / await
    const getMovieList = async () => {
      try {
        const posterRequest = axios.get('/api/kobis/daily-posters', { signal: controller.signal })
          .catch(() => ({ data: { posters: [] } }))

        // API 요청하기 -> 응답(res)
        const res = await axios.get(url, { signal: controller.signal })

        if (res.data.faultInfo) throw new Error(res.data.faultInfo.message)

        // 응답 데이터 -> 배열 형식의 데이터만 콘솔에 출력
        // 객체의 값 -> 속성.속성 (res.data.boxOfficeResult.dailyBoxOfficeList)
        const movieList = res.data.boxOfficeResult?.dailyBoxOfficeList ?? []
        console.log(movieList)

        const posterResponse = await posterRequest

        const posterMap = new Map(
          (posterResponse.data.posters ?? [])
            .filter((poster) => poster.showDt === apiDate)
            .map((poster) => [poster.movieCd, poster]),
        )
        setMovies(movieList.map((movie) => ({ ...movie, ...posterMap.get(movie.movieCd) })))
      } catch (error) {
        if (!controller.signal.aborted) {
          console.log('failed', error)
          setError(error.response?.data?.error ?? error.message)
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    getMovieList()
    return () => controller.abort()
  }, [apiDate])

  useEffect(() => {
    if (movies.length < 2 || paused || dragging || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % movies.length), 5000)
    return () => window.clearInterval(timer)
  }, [movies.length, paused, dragging])

  const activeMovie = movies[activeIndex]
  const activeOpenDate = activeMovie ? formatDate(activeMovie.openDt) : null
  const move = (direction) => setActiveIndex((index) => (index + direction + movies.length) % movies.length)

  const handlePointerDown = (event) => {
    if (movies.length < 2 || (event.pointerType === 'mouse' && event.button !== 0)) return
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, active: false }
  }

  const handlePointerMove = (event) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const distance = event.clientX - drag.startX
    if (!drag.active && Math.abs(distance) > 8) {
      drag.active = true
      setDragging(true)
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (drag.active) setDragX(Math.max(-270, Math.min(270, distance)))
  }

  const handlePointerEnd = (event) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    if (drag.active) {
      const distance = event.clientX - drag.startX
      suppressClickRef.current = true
      window.setTimeout(() => { suppressClickRef.current = false }, 0)
      if (event.type !== 'pointercancel' && Math.abs(distance) > 55) {
        const steps = Math.min(2, Math.max(1, Math.round(Math.abs(distance) / 180)))
        move(distance < 0 ? steps : -steps)
      }
      setDragX(0)
      setDragging(false)
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragRef.current = null
  }

  const handleStageClick = (event) => {
    if (!suppressClickRef.current) return
    event.preventDefault()
    event.stopPropagation()
    suppressClickRef.current = false
  }

  const handleStageKeyDown = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  return (
    <div className="cinema-page">
      <header className="cinema-header">
        <a className="brand" href="#top" aria-label="시네마 랭크 맨 위로">
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span>CINEMA<span className="brand-accent">RANK</span></span>
        </a>
        <div className="header-meta"><span className="live-dot" /> KOREA DAILY BOX OFFICE</div>
      </header>

      <main id="top" className="cinema-main">
        <div className="ambient ambient-left" aria-hidden="true" />
        <div className="ambient ambient-right" aria-hidden="true" />

        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow"><span /> NOW SHOWING · DAILY TOP 10</p>
          <h1 id="page-title">오늘의 <em>박스오피스</em></h1>
          <p className="intro-description">가장 많은 관객이 선택한 영화, 스크린 위에서 만나다.</p>
          <div className="date-pill"><span className="date-pill-dot" /> {label} 기준 · 전국 일별 관객 수</div>
        </section>

        {loading && <div className="status-card" role="status">영화 순위를 불러오는 중입니다…</div>}
        {error && <div className="status-card error" role="alert">{error}</div>}
        {!loading && !error && movies.length === 0 && <div className="status-card">표시할 영화 순위가 없습니다.</div>}

        {activeMovie && (
          <section className="roulette-section" aria-label="일별 박스오피스 포스터 룰렛" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false) }}>
            <div className="roulette-heading">
              <span>THE TOP TEN</span>
              <span className="heading-rule" />
              <span>{String(activeIndex + 1).padStart(2, '0')} <span className="heading-muted">/ {String(movies.length).padStart(2, '0')}</span></span>
            </div>

            <div
              className={`roulette-stage ${dragging ? 'is-dragging' : ''}`}
              style={{ '--drag-x': `${dragX}px` }}
              role="group"
              aria-label="포스터를 좌우로 드래그하거나 방향키로 영화 선택"
              tabIndex={0}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onClickCapture={handleStageClick}
              onKeyDown={handleStageKeyDown}
            >
              <div className="stage-orbit" aria-hidden="true" />
              <div className="stage-glow" aria-hidden="true" />
              {movies.map((movie, index) => {
                const offset = getOffset(index, activeIndex, movies.length)
                const visible = Math.abs(offset) <= 2
                return (
                  <button
                    className={`poster-card ${offset === 0 ? 'is-active' : ''}`}
                    data-offset={visible ? offset : 'hidden'}
                    key={movie.movieCd}
                    type="button"
                    aria-label={`${movie.rank}위 ${movie.movieNm} 보기`}
                    aria-current={offset === 0 ? 'true' : undefined}
                    tabIndex={visible ? 0 : -1}
                    onClick={() => setActiveIndex(index)}
                  >
                    <span className="rank-badge">{String(movie.rank).padStart(2, '0')}<small>RANK</small></span>
                    <Poster movie={movie} />
                    <span className="poster-caption">{movie.movieNm}</span>
                  </button>
                )
              })}
            </div>

            <div className="carousel-controls">
              <button className="arrow-button" type="button" onClick={() => move(-1)} aria-label="이전 영화">←</button>
              <div className="position-dots" aria-label="영화 순위 선택">
                {movies.map((movie, index) => (
                  <button key={movie.movieCd} type="button" className={index === activeIndex ? 'is-active' : ''} aria-label={`${movie.rank}위 ${movie.movieNm}`} aria-current={index === activeIndex ? 'true' : undefined} onClick={() => setActiveIndex(index)} />
                ))}
              </div>
              <button className="arrow-button" type="button" onClick={() => move(1)} aria-label="다음 영화">→</button>
            </div>
            <p className="drag-hint">포스터를 좌우로 밀어 순위를 둘러보세요</p>

            <div className="movie-detail" aria-live="polite">
              <div className="detail-rank"><strong>{String(activeMovie.rank).padStart(2, '0')}</strong><span>BOX OFFICE<br />RANK</span></div>
              <div className="detail-divider" />
              <div className="detail-title"><p>FEATURED FILM</p><h2>{activeMovie.movieNm}</h2><span>{activeOpenDate ? `${activeOpenDate} 개봉` : '개봉일 정보 없음'}</span></div>
              <div className="detail-audience"><span>DAILY AUDIENCE</span><strong>{formatNumber(activeMovie.audiCnt)}<small>명</small></strong></div>
            </div>
          </section>
        )}
      </main>

      <footer className="cinema-footer">
        <div className="footer-inner">
          <div><p className="footer-kicker">OFFICIAL DATA SOURCE</p><a className="footer-source" href="https://www.kobis.or.kr/" target="_blank" rel="noreferrer">영화진흥위원회 <strong>KOBIS</strong><span aria-hidden="true">↗</span></a><p className="footer-subtitle">영화관입장권통합전산망 · 일별 박스오피스 및 영화 포스터</p></div>
          <p className="footer-note">순위는 {label} 기준<br />포스터의 저작권은 각 권리자에게 있습니다.</p>
        </div>
      </footer>
    </div>
  )
}

export default Ex07
