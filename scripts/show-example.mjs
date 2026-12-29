import { spawn, spawnSync } from 'node:child_process'
import { readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const exampleDirectory = fileURLToPath(new URL('../src/example/', import.meta.url))
const names = (await readdir(exampleDirectory))
  .filter((file) => /^Ex.*\.jsx$/.test(file))
  .map((file) => file.slice(0, -4))
  .sort((left, right) => left.localeCompare(right, 'en', { numeric: true }))

const args = process.argv.slice(2)
const noOpen = args.includes('--no-open')
const input = (args.find((arg) => !arg.startsWith('--')) || 'Ex07_01').replace(/\.jsx$/i, '')
const shorthand = /^0?[1-9]$/.test(input) ? `Ex${input.padStart(2, '0')}` : input
const selected = names.find((name) => name.toLowerCase() === shorthand.toLowerCase())

if (!selected) {
  console.error(`예제를 찾을 수 없습니다: ${input}`)
  console.error(`사용 가능한 예제: ${names.join(', ')}`)
  process.exit(1)
}

async function probe(port) {
  try {
    const response = await fetch(`http://localhost:${port}/`, { signal: AbortSignal.timeout(800) })
    const html = await response.text()
    return html.includes('<meta name="example-project" content="03.usestate" />') ? 'ours' : 'occupied'
  } catch {
    return 'free'
  }
}

function openUrl(url) {
  const command = process.platform === 'win32'
    ? ['powershell.exe', ['-NoProfile', '-Command', `Start-Process -FilePath '${url}'`]]
    : process.platform === 'darwin'
      ? ['open', [url]]
      : ['xdg-open', [url]]
  const result = spawnSync(command[0], command[1], { windowsHide: true, encoding: 'utf8' })
  if (result.error || result.status !== 0) {
    console.warn(`브라우저 자동 실행이 차단되었습니다. 아래 주소를 터미널에서 클릭하세요.`)
    console.log(url)
  }
}

const ports = Array.from({ length: 16 }, (_, index) => 5173 + index)
const statuses = await Promise.all(ports.map(probe))
const runningIndex = statuses.indexOf('ours')

if (runningIndex !== -1) {
  const url = `http://localhost:${ports[runningIndex]}/?example=${selected}`
  console.log(`${selected} 화면: ${url}`)
  if (!noOpen) openUrl(url)
} else {
  const freeIndex = statuses.indexOf('free')
  if (freeIndex === -1) {
    console.error('5173~5188 포트가 모두 사용 중입니다.')
    process.exit(1)
  }

  const port = ports[freeIndex]
  const url = `http://localhost:${port}/?example=${selected}`
  console.log(`${selected} 개발 서버를 시작합니다: ${url}`)
  console.log('서버를 종료하려면 Ctrl+C를 누르세요.')

  const viteBin = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url))
  const viteArgs = [viteBin, '--port', String(port)]
  if (!noOpen) viteArgs.push('--open', `/?example=${selected}`)

  const child = spawn(process.execPath, viteArgs, {
    cwd: projectRoot,
    env: { ...process.env, EXAMPLE_NO_OPEN: noOpen ? '1' : '0' },
    stdio: 'inherit',
  })
  child.on('error', (error) => {
    console.error('개발 서버를 시작하지 못했습니다:', error.message)
    process.exitCode = 1
  })
  child.on('exit', (code) => { process.exitCode = code ?? 0 })
}
