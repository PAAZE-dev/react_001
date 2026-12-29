function ChooseExample({ selected, examples }) {
  return (
    <main style={{ maxWidth: 720, margin: '64px auto', padding: '0 24px', fontFamily: 'sans-serif' }}>
      <h1>예제를 선택하세요</h1>
      <p>{selected} 파일을 찾을 수 없습니다.</p>
      <ul>
        {examples.map((name) => (
          <li key={name}><a href={`/?example=${encodeURIComponent(name)}`}>{name}</a></li>
        ))}
      </ul>
    </main>
  )
}

export default ChooseExample
