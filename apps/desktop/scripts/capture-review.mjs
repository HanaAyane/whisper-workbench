// 视觉验收截图：四个页面 × 两种主题 + 窄窗口 + 降低透明度退路。
// 用法：node scripts/capture-review.mjs （先 pnpm build）
import { mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import electron from 'electron'
import { _electron } from 'playwright'

const dir = fileURLToPath(new URL('../', import.meta.url))
const root = resolve(dir, '..', '..')
const out = join(root, '.impeccable', 'review')
await mkdir(out, { recursive: true })

const app = await _electron.launch({
  executablePath: electron,
  // 窗口被其它窗口遮挡时 Chromium 会停止出帧，rAF 与 CDP 截图都会永久挂起。
  args: ['.', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'],
  cwd: dir,
  env: {
    ...process.env,
    JP_WORKBENCH_SMOKE: '1',
    JP_WORKBENCH_VITE: '0',
    JP_WORKBENCH_USER_DATA: join(out, 'profile'),
    JP_WORKBENCH_GLOSSARY_DIR: join(out, 'glossary'),
  },
})

const step = (text) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${text}`)
// 任何一步卡住都要报出位置，而不是无声挂起。
const watchdog = setTimeout(() => { console.error('看门狗超时：截图流程卡死。'); process.exit(2) }, 240000)

let cdp
async function shot(page, name) {
  step(`shot ${name} …`)
  // rAF 加超时兜底：合成器停摆时不能无限等待。
  await Promise.race([
    page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))),
    new Promise((done) => setTimeout(done, 2000)),
  ])
  await page.waitForTimeout(450)
  cdp ??= await page.context().newCDPSession(page)
  // CDP 截图包含 backdrop-filter 合成结果；capturePage 不合成玻璃折射。
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' })
  await writeFile(join(out, name), Buffer.from(data, 'base64'))
  step(`captured ${name}`)
}

try {
  const page = await app.firstWindow()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.getByText('本地服务就绪', { exact: true }).waitFor({ timeout: 30000 })
  step('本地服务就绪')
  // 冒烟模式下窗口是 show:false。隐藏窗口不出帧，CDP 截图会永久等待——必须先显示。
  await app.evaluate(({ BrowserWindow }) => {
    const win = BrowserWindow.getAllWindows()[0]
    win.show()
    win.moveTop()
  })
  await page.waitForTimeout(600)

  // 浅色：确保从浅色开始
  if (await page.locator('html').getAttribute('data-theme') === 'dark') {
    await page.getByRole('button', { name: '切换浅色模式' }).click()
    await page.waitForTimeout(700)
  }
  await shot(page, 'compose-light.png')

  // 导入示例词表，让术语表页有真实内容
  step('进入术语表并导入示例词表')
  await page.getByRole('button', { name: '术语表', exact: true }).click()
  await page.getByLabel('词表 ID', { exact: true }).fill('review-demo')
  await page.getByLabel('导入词表文件').setInputFiles(join(root, 'examples', 'glossary.demo.json'))
  // profile 复用时会出现覆盖确认浮层；确认它。
  const overwrite = page.getByRole('alertdialog')
  try {
    await overwrite.waitFor({ timeout: 4000 })
    await overwrite.getByRole('button', { name: '覆盖导入', exact: true }).click()
  } catch { /* 首次导入没有覆盖确认 */ }
  await page.getByText(/已导入 \d+ 条词条/).waitFor()
  step('词表导入完成，等提示条消失')
  await page.waitForTimeout(6500)
  await shot(page, 'glossary-light.png')

  // 匹配预览
  await page.getByLabel('待检查文本').fill('🎙田中さんと渋谷で会いました')
  await page.getByRole('button', { name: '预览匹配' }).click()
  await page.locator('.preview-result mark').first().waitFor()
  await shot(page, 'glossary-preview-light.png')

  await page.getByRole('button', { name: '设置', exact: true }).click()
  await page.waitForTimeout(400)
  await shot(page, 'settings-light.png')

  await page.getByRole('button', { name: '工作台', exact: true }).click()
  await page.waitForTimeout(300)
  await shot(page, 'bench-empty-light.png')

  // 深色主题
  step('切换深色主题')
  await page.getByRole('button', { name: '切换深色模式' }).click()
  await page.waitForTimeout(800)
  await shot(page, 'bench-empty-dark.png')
  await page.getByRole('button', { name: '新建', exact: true }).click()
  await page.waitForTimeout(300)
  await shot(page, 'compose-dark.png')
  await page.getByRole('button', { name: '术语表', exact: true }).click()
  await page.waitForTimeout(300)
  await shot(page, 'glossary-dark.png')
  await page.getByRole('button', { name: '设置', exact: true }).click()
  await page.waitForTimeout(300)
  await shot(page, 'settings-dark.png')

  // 降低透明度：玻璃退实色
  step('模拟 prefers-reduced-transparency')
  const media = await page.context().newCDPSession(page)
  await media.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] })
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.topbar')).backdropFilter === 'none')
  await page.getByRole('button', { name: '新建', exact: true }).click()
  await page.waitForTimeout(300)
  await shot(page, 'compose-reduced-transparency.png')
  await media.send('Emulation.setEmulatedMedia', { features: [] })

  // 窄窗口（最小宽度 780）
  step('缩到 780 宽')
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(780, 700))
  await page.waitForTimeout(500)
  await shot(page, 'compose-narrow.png')
  await page.getByRole('button', { name: '设置', exact: true }).click()
  await page.waitForTimeout(300)
  await shot(page, 'settings-narrow.png')

  if (errors.length) {
    console.error('页面错误：', errors)
    process.exitCode = 1
  } else {
    console.log('无页面运行时错误。')
  }
} finally {
  clearTimeout(watchdog)
  await app.close()
}
