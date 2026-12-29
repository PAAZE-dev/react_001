import { useEffect, useRef, useState } from 'react'
import './Ex07_01.css'

// 멜론 월간 댄스 2026.11 TOP 10. 재생 시간은 벅스 곡 상세 기준.
const chartMonth = '2026.11'
const chartUrl = 'https://www.melon.com/chart/month/index.htm?classCd=GN0200'

const songs = [
  {
    rank: 1, id: '603382333', title: 'NEON', artist: 'A2O, A2O LITE', album: 'NEON', duration: '03:28',
    cover: '/albums/neon.jpg', durationSource: 'https://music.bugs.co.kr/track/6511885', accent: '#74d98c',
    vinyl: { dark: '#225d44', mid: '#59bd79', light: '#b5eea3', label: '#8ee5a0' },
  },
  {
    rank: 2, id: '603712834', title: 'With', artist: 'RESCENE (리센느)', album: 'PULSE', duration: '03:11',
    cover: '/albums/pulse.jpg', durationSource: 'https://music.bugs.co.kr/track/6514886', accent: '#f3a287',
    vinyl: { dark: '#44474d', mid: '#a7a4ae', light: '#e9c7d0', label: '#f1dfe6' },
  },
  {
    rank: 3, id: '603709840', title: '체포하겠어', artist: '아일릿 (ILLIT)', album: 'BREAK EVEN', duration: '03:01',
    cover: '/albums/break-even.jpg', durationSource: 'https://music.bugs.co.kr/track/6513869', accent: '#f18e70',
    vinyl: { dark: '#31262c', mid: '#b94759', light: '#f08b91', label: '#e87988' },
  },
  {
    rank: 4, id: '37928381', title: 'LOVE ATTACK', artist: 'RESCENE (리센느)', album: 'SCENEDROME', duration: '03:01',
    cover: '/albums/scenedrome.jpg', durationSource: 'https://music.bugs.co.kr/track/6259115', accent: '#f5a9c2',
    vinyl: { dark: '#b52f86', mid: '#ed72ae', light: '#ffc0d8', label: '#f68cbb' },
  },
  {
    rank: 5, id: '4277838', title: '연애의 조건 (Love Options)', artist: '베스티 (BESTie)', album: '연애의 조건', duration: '03:14',
    cover: '/albums/love-options.jpg', durationSource: 'https://music.bugs.co.kr/track/3239725', accent: '#ec9a78',
    vinyl: { dark: '#282027', mid: '#d73f73', light: '#ff9bb9', label: '#f66895' },
  },
  {
    rank: 6, id: '39231685', title: 'Deja Vu', artist: 'RESCENE (리센느)', album: 'Dearest', duration: '03:04',
    cover: '/albums/dearest.jpg', durationSource: 'https://music.bugs.co.kr/track/6320796', accent: '#80c86d',
    vinyl: { dark: '#24633c', mid: '#6aba5e', light: '#b5e69c', label: '#d6f0c2' },
  },
  {
    rank: 7, id: '603712835', title: '백화요란 (Inside Out)', artist: 'RESCENE (리센느)', album: 'PULSE', duration: '03:31',
    cover: '/albums/pulse.jpg', durationSource: 'https://music.bugs.co.kr/track/6514887', accent: '#f39b7b',
    vinyl: { dark: '#44474d', mid: '#a7a4ae', light: '#e9c7d0', label: '#f1dfe6' },
  },
  {
    rank: 8, id: '603448999', title: 'Looks Can Kill', artist: 'IVE (아이브)', album: 'Looks Can Kill', duration: '03:15',
    cover: '/albums/looks-can-kill.jpg', durationSource: 'https://music.bugs.co.kr/track/6512717', accent: '#f2a17d',
    vinyl: { dark: '#29262b', mid: '#99959e', light: '#f05aa4', label: '#ed79b6' },
  },
  {
    rank: 9, id: '602024048', title: '갑자기', artist: '아이오아이 (I.O.I)', album: 'I.O.I 3rd MINI ALBUM [I.O.I : LOOP]', duration: '03:15',
    cover: '/albums/ioi-loop.jpg', durationSource: 'https://music.bugs.co.kr/track/6466675', accent: '#ee835f',
    vinyl: { dark: '#78646b', mid: '#d992a8', light: '#efd1cf', label: '#e8aabb' },
  },
  {
    rank: 10, id: '602450078', title: 'Pretty Girl', artist: 'RESCENE (리센느)', album: 'Pretty Girl - Special Single', duration: '03:30',
    cover: '/albums/pretty-girl.jpg', durationSource: 'https://music.bugs.co.kr/album/4151191', accent: '#fbafcc',
    vinyl: { dark: '#a6337f', mid: '#e879b3', light: '#ffd1e2', label: '#f3a5c9' },
  },
]

const getOffset = (index, activeIndex) => {
  const offset = index - activeIndex
  if (offset > songs.length / 2) return offset - songs.length
  if (offset < -songs.length / 2) return offset + songs.length
  return offset
}

function AlbumCover({ song }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <div className="music-cover-art">
      {imageFailed ? <span className="music-cover-fallback" aria-hidden="true">K<br />POP</span> : <img src={song.cover} alt={`${song.album} 앨범 재킷`} draggable={false} onError={() => setImageFailed(true)} />}
    </div>
  )
}

const Ex07_01 = () => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [dragX, setDragX] = useState(0)
  const dragRef = useRef(null)
  const suppressClickRef = useRef(false)

  useEffect(() => {
    if (paused || dragging || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % songs.length), 5000)
    return () => window.clearInterval(timer)
  }, [paused, dragging])

  const activeSong = songs[activeIndex]
  const move = (direction) => setActiveIndex((index) => (index + direction + songs.length) % songs.length)

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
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
    if (drag.active) setDragX(Math.max(-260, Math.min(260, distance)))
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
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowLeft' ? -1 : 1)
  }

  return (
    <div className="music-page" style={{ '--music-accent': activeSong.accent }}>
      <header className="music-header">
        <a className="music-brand" href="#music-top" aria-label="케이팝 루프 맨 위로">
          <span className="music-brand-icon" aria-hidden="true">♪</span>
          <span>K:POP <strong>LOOP</strong></span>
        </a>
        <div className="music-header-mark" aria-hidden="true"><i /><i /><i /></div>
      </header>

      <main id="music-top" className="music-main">
        <div className="music-blob music-blob-left" aria-hidden="true" />
        <div className="music-blob music-blob-right" aria-hidden="true" />

        <section className="music-intro" aria-labelledby="music-title">
          <h1 id="music-title"><span>이번 달,</span><em>가장 많이 들은 신나는 노래</em></h1>
        </section>

        <section className="music-roulette" aria-label="멜론 월간 차트 앨범 재킷 룰렛" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false) }}>
          <div
            className={`music-stage ${dragging ? 'is-dragging' : ''}`}
            style={{ '--drag-x': `${dragX}px` }}
            role="group"
            aria-label="앨범 재킷을 좌우로 밀거나 방향키로 곡 선택"
            tabIndex={0}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onClickCapture={handleStageClick}
            onKeyDown={handleStageKeyDown}
          >
            <div className="music-turntable-layer">
              <div className="music-turntable">
                <img className="music-turntable-deck" src="/turntable-dj-black.png" alt="" aria-hidden="true" draggable={false} />
                <div
                  className="music-turntable-record"
                  aria-hidden="true"
                  style={{
                    '--vinyl-dark': activeSong.vinyl.dark,
                    '--vinyl-mid': activeSong.vinyl.mid,
                    '--vinyl-light': activeSong.vinyl.light,
                    '--vinyl-label': activeSong.vinyl.label,
                  }}
                >
                  <div className="music-turntable-record-face">
                    <span className="music-turntable-record-label">{String(activeSong.rank).padStart(2, '0')}<small>K:POP LOOP</small></span>
                  </div>
                </div>
                <div className="music-carousel-track">
                  <div className="music-stage-halo" aria-hidden="true" />
                  <span className="music-stage-sparkle music-stage-sparkle-one" aria-hidden="true">✦</span>
                  <span className="music-stage-sparkle music-stage-sparkle-two" aria-hidden="true">✳</span>
                  <span className="music-stage-sparkle music-stage-sparkle-three" aria-hidden="true">✦</span>
                  {songs.map((song, index) => {
                    const offset = getOffset(index, activeIndex)
                    const visible = Math.abs(offset) <= 2
                    return (
                      <button
                        key={song.id}
                        type="button"
                        className={`music-song-card ${offset === 0 ? 'is-active' : ''}`}
                        data-offset={visible ? offset : 'hidden'}
                        aria-label={`${song.rank}위 ${song.title}, ${song.artist}`}
                        aria-current={offset === 0 ? 'true' : undefined}
                        tabIndex={visible ? 0 : -1}
                        onClick={() => setActiveIndex(index)}
                      >
                        <span className="music-rank-badge">{String(song.rank).padStart(2, '0')}<small>RANK</small></span>
                        <AlbumCover song={song} />
                        <span className="music-card-title">{song.title}</span>
                        <span className="music-card-artist">{song.artist}</span>
                      </button>
                    )
                  })}
                </div>
                <svg className="music-tonearm" viewBox="0 0 1774 887" aria-hidden="true" focusable="false">
                  <defs>
                    <linearGradient id="music-tonearm-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4f4f5" /><stop offset=".45" stopColor="#777981" /><stop offset="1" stopColor="#dadbe0" /></linearGradient>
                  </defs>
                  <circle cx="1230" cy="165" r="54" fill="#17181d" stroke="#a1a4ad" strokeWidth="8" />
                  <circle cx="1230" cy="165" r="30" fill="url(#music-tonearm-metal)" stroke="#32343a" strokeWidth="8" />
                  <path d="M1230 165 L1175 286 L1055 418" fill="none" stroke="#16171b" strokeWidth="34" strokeLinecap="round" strokeLinejoin="round" opacity=".5" />
                  <path d="M1230 165 L1175 286 L1055 418" fill="none" stroke="url(#music-tonearm-metal)" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M1055 418 L990 446" fill="none" stroke="#1e2027" strokeWidth="29" strokeLinecap="round" />
                  <path d="M1055 418 L990 446" fill="none" stroke="url(#music-tonearm-metal)" strokeWidth="13" strokeLinecap="round" />
                  <path d="M988 442 L972 455 L996 454 Z" fill="#24252a" stroke="#d7d7da" strokeWidth="3" />
                  <circle cx="976" cy="455" r="5" fill="#f2f2f3" />
                </svg>
              </div>
            </div>
          </div>

          <div className="music-controls">
            <button type="button" className="music-arrow" aria-label="이전 곡" onClick={() => move(-1)}>←</button>
            <div className="music-dots" aria-label="순위 선택">
              {songs.map((song, index) => <button key={song.id} type="button" className={index === activeIndex ? 'is-active' : ''} aria-label={`${song.rank}위 ${song.title}`} aria-current={index === activeIndex ? 'true' : undefined} onClick={() => setActiveIndex(index)} />)}
            </div>
            <button type="button" className="music-arrow" aria-label="다음 곡" onClick={() => move(1)}>→</button>
          </div>
          <p className="music-drag-hint">재킷을 좌우로 밀어 다음 곡을 만나보세요</p>

          <div className="music-detail" aria-live="polite">
            <div className="music-detail-rank"><strong>{String(activeSong.rank).padStart(2, '0')}</strong><span>MONTHLY<br />RANK</span></div>
            <div className="music-detail-line" />
            <div className="music-detail-track"><p>NOW IN THE LOOP</p><h2>{activeSong.title}</h2><span>{activeSong.artist} · {activeSong.album}</span></div>
            <div className="music-detail-duration"><span>TRACK LENGTH</span><strong>{activeSong.duration}</strong></div>
            <a className="music-song-link" href={`https://www.melon.com/song/detail.htm?songId=${activeSong.id}`} target="_blank" rel="noreferrer" aria-label={`${activeSong.title} 멜론 곡 정보 열기`}>곡 정보 ↗</a>
          </div>
        </section>
      </main>

      <footer className="music-footer">
        <div className="music-footer-inner">
          <div><p>RANKING & ALBUM ART</p><a href={chartUrl} target="_blank" rel="noreferrer">출처: <strong>멜론 월간 댄스 차트</strong> ↗</a><span>{chartMonth} TOP 10 · 앨범 재킷: 멜론 · 고정된 차트 기록</span></div>
          <div className="music-footer-side"><p>TRACK LENGTH</p><a href={activeSong.durationSource} target="_blank" rel="noreferrer">곡 길이 출처: 벅스</a><span>재킷 저작권은 각 권리자에게 있습니다. · 턴테이블 이미지: AI 생성</span></div>
        </div>
      </footer>
    </div>
  )
}

export default Ex07_01
