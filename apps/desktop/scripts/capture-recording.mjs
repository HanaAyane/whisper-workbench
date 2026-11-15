// 验证签名交互：录音中实时电平条随真实（模拟麦克风）音频起伏。
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import electron from 'electron'
import { _electron } from 'playwright'

const dir = fileURLToPath(new URL('../', import.meta.url))
const root = resolve(dir, '..', '..')
const out = join(root, '.impeccable', 'review')
await mkdir(out, { recursive: true })
const temp = await mkdtemp(join(out, 'rec-'))
const mic = join(temp, 'mic.wav')
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', join(root, 'data', 'demo', 'sample.wav'),
  '-t', '12', '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', mic], { stdio: 'pipe', windowsHide: true })

const app = await _electron.launch({
  executablePath: electron,
  args: ['.', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${mic}`],
  cwd: dir,
  env: { ...process.env, JP_WORKBENCH_SMOKE: '1', JP_WORKBENCH_VITE: '0', JP_WORKBENCH_USER_DATA: join(temp, 'profile') },
})

let cdp
async function shot(page, name) {
  await page.waitForTimeout(400)
  cdp ??= await page.context().newCDPSession(page)
  // CDP 截图包含 backdrop-filter 合成结果；capturePage 不合成玻璃折射。
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' })
  await writeFile(join(out, name), Buffer.from(data, 'base64'))
  console.log('captured', name)
}

try {
  const page = await app.firstWindow()
  await page.getByText('本地服务就绪', { exact: true }).waitFor({ timeout: 30000 })
  // 冒烟模式下窗口是 show:false。隐藏窗口不出帧，CDP 截图会永久等待——必须先显示。
  await app.evaluate(({ BrowserWindow }) => {
    const win = BrowserWindow.getAllWindows()[0]
    win.show()
    win.moveTop()
  })
  await page.waitForTimeout(600)
  if (await page.locator('html').getAttribute('data-theme') === 'dark') {
    await page.getByRole('button', { name: '切换浅色模式' }).click()
    await page.waitForTimeout(700)
  }
  await page.getByRole('button', { name: '开始录音', exact: true }).click()
  await page.getByRole('button', { name: '停止录音', exact: true }).waitFor({ timeout: 12000 })
  // 采样一整段：示例音频有静音间隙，单点采样可能正好落在静音上。
  let best = 0
  let bestHeights = []
  for (let i = 0; i < 14; i += 1) {
    await page.waitForTimeout(200)
    const heights = await page.evaluate(() => Array.from(document.querySelectorAll('.level-meter i')).map((el) => el.style.height))
    const lit = heights.filter((h) => parseFloat(h) > 4).length
    console.log(`t=${i * 200}ms lit=${lit} heights=${heights.join(',')}`)
    if (lit > best) { best = lit; bestHeights = heights }
    // 电平最饱满的一帧就是签名交互的样子，截它。
    if (lit >= 6) { await shot(page, 'recording-live-light.png'); break }
  }
  if (best === 0) await shot(page, 'recording-live-light.png')
  console.log(best > 0 ? `PASS: 峰值 ${best} 条电平随音频点亮（${bestHeights.join(', ')}）` : 'FAIL: 电平全程未点亮')
  if (best === 0) process.exitCode = 1
  await page.getByRole('button', { name: '停止录音', exact: true }).click()
  await page.getByText('录音已就绪', { exact: true }).waitFor({ timeout: 12000 })
  await shot(page, 'recording-ready-light.png')
} finally {
  await app.close()
}
