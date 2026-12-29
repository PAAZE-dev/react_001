import { useState } from 'react'
import Ex05 from './Ex05.jsx'

const Ex05Par = () => {
  const [show, setShow] = useState(true)

  return (
    <div>
      <button type="button" onClick={() => setShow(false)}>컴퍼넌트 제거</button>
      {show && <Ex05 />}
    </div>
  )
}

export default Ex05Par
