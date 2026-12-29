import { useEffect, useState } from 'react'

const Ex05 = () => {
  const [num, setNum] = useState(0)

  const btnCk = (value) => {
    setNum((current) => current + value)
  }

  console.log('a. 함수초기화')

  useEffect(() => {
    console.log('c. mount')

    return () => {
      console.log('unmount')
    }
  }, [])

  useEffect(() => {
    console.log('update')
  }, [num])


  return (
    <div>
      {console.log('b. 렌더링')}
      <h1>function counter : {num}</h1>
      <button type="button" onClick={() => btnCk(1)}>+1</button>
      <button type="button" onClick={() => btnCk(-1)}>-1</button>
      <button type="button" onClick={() => setNum(0)}>reset</button>
      <br /><br />
      <p>num: {num}</p>
    </div>
  )
}

export default Ex05
