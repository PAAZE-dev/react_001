/*
이전 Ex06 코드 1: 기본 클릭 횟수 예제

import { useEffect, useState } from 'react'

const Ex06 = () => {
  const [count, setCount] = useState(0)

  useEffect(() => {
    console.log(`클릭 횟수가 변경되었습니다: ${count}`)
  }, [count])

  return (
    <div>
      <h1>클릭 횟수 세기 게임</h1>
      <p>버튼을 클릭하세요.</p>
      <button type="button" onClick={() => setCount((current) => current + 1)}>
        클릭
      </button>
      <p>클릭 횟수: {count}</p>
    </div>
  )
}

export default Ex06
*/

import { useEffect, useState } from 'react'
import './Ex06.css'

const DIGITS = Array.from({ length: 10 }, (_, digit) => digit)

const DigitDrum = ({ steps, isUnits }) => {
  return (
    <div className={`meter-drum${isUnits ? ' meter-drum-units' : ''}`} aria-hidden="true">
      <div className="meter-drum-wheel" style={{ transform: `rotateX(${-steps * 36}deg)` }}>
        {DIGITS.map((digit) => (
          <span
            className="meter-drum-face"
            key={digit}
            style={{ transform: `rotateX(${digit * 36}deg) translateZ(66px)` }}
          >
            {digit}
          </span>
        ))}
      </div>
    </div>
  )
}

const Ex06 = () => {
  const [count, setCount] = useState(0)
  const digitCount = Math.max(4, String(count).length)

  useEffect(() => {
    console.log(`클릭 횟수가 변경되었습니다: ${count}`)
  }, [count])

  return (
    <main className="click-game">
      <section className="game-card" aria-labelledby="game-title">
        <span className="game-eyebrow">CLICK COUNTER</span>
        <h1 id="game-title">클릭 횟수 세기 게임</h1>
        <p className="game-description">버튼을 클릭하세요.</p>

        <div className="meter-shell" role="img" aria-label={`원통형 숫자 드럼 계기판, 클릭 횟수 ${count}회`}>
          <div className="meter-shell-top">
            <span className="meter-bolt" aria-hidden="true" />
            <span>MECHANICAL CLICK METER</span>
            <span className="meter-bolt" aria-hidden="true" />
          </div>
          <div className="meter-window">
            {Array.from({ length: digitCount }, (_, index) => {
              const place = digitCount - index - 1
              return (
                <DigitDrum
                  key={place}
                  steps={Math.floor(count / 10 ** place)}
                  isUnits={place === 0}
                />
              )
            })}
          </div>
          <div className="meter-shell-bottom">
            <span>COUNT</span>
            <span>회</span>
          </div>
        </div>

        <button
          className="click-button"
          type="button"
          onClick={() => setCount((current) => current + 1)}
        >
          클릭
        </button>
        <p className="game-hint" aria-live="polite">총 {count}회 클릭했습니다</p>
      </section>

      <a
        className="photo-credit"
        href="https://unsplash.com/photos/a-dark-arcade-illuminated-by-colorful-lights-Fkbt5Ei89JM"
        target="_blank"
        rel="noreferrer"
      >
        배경 사진: Aliza Ahmed / Unsplash
      </a>
    </main>
  )
}

export default Ex06

/*
이전 Ex06 코드 2: 바늘식 아날로그 계기판

import { useEffect, useState } from 'react'
import './Ex06.css'

const CENTER_X = 160
const CENTER_Y = 166
const RADIUS = 116

const pointAt = (angle, radius = RADIUS) => {
  const radians = (angle * Math.PI) / 180
  return {
    x: CENTER_X + radius * Math.sin(radians),
    y: CENTER_Y - radius * Math.cos(radians),
  }
}

const arcPath = (startAngle, endAngle) => {
  const start = pointAt(startAngle)
  const end = pointAt(endAngle)
  const largeArc = endAngle - startAngle > 180 ? 1 : 0
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}`
}

const Ex06 = () => {
  const [count, setCount] = useState(0)
  const maxCount = Math.max(10, Math.ceil(count / 10) * 10)
  const needleAngle = -120 + (count / maxCount) * 240

  useEffect(() => {
    console.log(`클릭 횟수가 변경되었습니다: ${count}`)
  }, [count])

  return (
    <main className="click-game">
      <section className="game-card" aria-labelledby="game-title">
        <span className="game-eyebrow">CLICK COUNTER</span>
        <h1 id="game-title">클릭 횟수 세기 게임</h1>
        <p className="game-description">버튼을 클릭하세요.</p>

        <div className="gauge" role="img" aria-label={`아날로그 계기판, 클릭 횟수 ${count}회`}>
          <svg className="gauge-face" viewBox="0 0 320 270" aria-hidden="true">
            <defs>
              <linearGradient id="gauge-progress" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#ef233c" />
              </linearGradient>
            </defs>

            <path className="gauge-track" d={arcPath(-120, 120)} />
            {count > 0 && (
              <path className="gauge-progress" d={arcPath(-120, needleAngle)} />
            )}

            {Array.from({ length: 11 }, (_, index) => {
              const angle = -120 + index * 24
              const outer = pointAt(angle, 98)
              const inner = pointAt(angle, index % 5 === 0 ? 80 : 86)
              return (
                <line
                  key={index}
                  className={index % 5 === 0 ? 'gauge-tick gauge-tick-major' : 'gauge-tick'}
                  x1={inner.x}
                  y1={inner.y}
                  x2={outer.x}
                  y2={outer.y}
                />
              )
            })}

            <text className="gauge-scale" x="39" y="232">0</text>
            <text className="gauge-scale" x="160" y="45" textAnchor="middle">{maxCount / 2}</text>
            <text className="gauge-scale" x="281" y="232" textAnchor="end">{maxCount}</text>

            <g className="gauge-needle" style={{ transform: `rotate(${needleAngle}deg)` }}>
              <path d="M 160 76 L 154 170 L 166 170 Z" />
            </g>
            <circle className="gauge-hub-outer" cx={CENTER_X} cy={CENTER_Y} r="15" />
            <circle className="gauge-hub-inner" cx={CENTER_X} cy={CENTER_Y} r="6" />
          </svg>

          <div className="gauge-readout" aria-hidden="true">
            <span>클릭 횟수</span>
            <strong>{count}</strong>
          </div>
        </div>

        <button
          className="click-button"
          type="button"
          onClick={() => setCount((current) => current + 1)}
        >
          클릭
        </button>
        <p className="game-hint" aria-live="polite">총 {count}회 클릭했습니다</p>
      </section>

      <a
        className="photo-credit"
        href="https://unsplash.com/photos/a-dark-arcade-illuminated-by-colorful-lights-Fkbt5Ei89JM"
        target="_blank"
        rel="noreferrer"
      >
        배경 사진: Aliza Ahmed / Unsplash
      </a>
    </main>
  )
}

export default Ex06
*/
