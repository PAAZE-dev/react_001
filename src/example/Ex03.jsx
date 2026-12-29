import './Ex03.css'

const Ex03 = () => {
  let sub = ['1강의장', '2강의장', '3강의장']

  let sub2 = ['안성탕면', '신라면', '너구리', '짜파게티', '불닭볶음면', '삼양라면']

  let icons = [
    'folder-dist',
    'folder-node',
    'folder-public-open',
    'folder-images-open',
    'folder-src-open',
    'folder-resource',
    'folder-examples-open',
    'image',
    'svg',
    'react',
    'css',
    'git',
    'oxc',
    'html',
    'nodejs',
    'markdown',
    'vite',
  ]

  return (
    <div>
      {sub.map((item, index) => (
        <button key={index} style={{ backgroundColor: 'lightblue' }}>{item}</button>
      ))}
      <div></div>
      {sub2.map((item, index) => (
        <button key={index} style={{ backgroundColor: 'red' }}>{item}</button>
      ))}
      <div className="icon-buttons">
        {icons.map((icon) => (
          <button
            key={icon}
            type="button"
            className="icon-button"
            aria-label={icon}
          >
            <img src={`/explorer-icons/${icon}.svg`} alt="" />
          </button>
        ))}
      </div>
    </div>
  )
}

export default Ex03
