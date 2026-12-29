import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import ChooseExample from './ChooseExample.jsx'

// 예제별 CSS도 해당 화면을 열 때만 불러옵니다.
const exampleModules = import.meta.glob('./example/Ex*.jsx')
const examples = Object.keys(exampleModules)
  .map((path) => path.split('/').at(-1).replace('.jsx', ''))
  .sort((left, right) => left.localeCompare(right, 'en', { numeric: true }))

const selected = new URLSearchParams(window.location.search).get('example') || 'Ex07'
const loadExample = exampleModules['./example/' + selected + '.jsx']
const Example = loadExample ? lazy(loadExample) : null

document.title = Example ? selected + ' | React App' : '예제 선택 | React App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={<p style={{ padding: 24 }}>예제를 불러오는 중...</p>}>
      {Example ? <Example /> : <ChooseExample selected={selected} examples={examples} />}
    </Suspense>
  </StrictMode>,
)
