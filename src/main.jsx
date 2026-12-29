import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import Ex07 from './example/Ex07.jsx'

document.title = 'Ex07 | React App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={<p style={{ padding: 24 }}>박스오피스를 불러오는 중...</p>}>
      <Ex07 />
    </Suspense>
  </StrictMode>,
)
