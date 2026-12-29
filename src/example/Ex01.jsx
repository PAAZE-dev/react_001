import { useState } from 'react'

const Ex01 = () => {
  const [count, setCount] = useState(0)

  const increase = () => {
    setCount((current) => current + 1)
  }
  const decrease = () => {
    setCount((current) => current - 1)
    if (count <= 0) {
      setCount(0)
    }
  }

  return (
    <div>
      <div>
        <p>{count}</p>
        <br></br>
        <button onClick={increase}>+1</button>
        <button onClick={decrease}>-1</button>
      </div>
    </div>
  )
}

export default Ex01
