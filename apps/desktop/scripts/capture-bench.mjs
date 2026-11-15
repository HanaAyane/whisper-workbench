// 视觉验收：工作台真实工作状态（合成任务数据，仅用于截图）。
import { mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import electron from 'electron'
import { _electron } from 'playwright'

const dir = fileURLToPath(new URL('../', import.meta.url))
const root = resolve(dir, '..', '..')
const out = join(root, '.impeccable', 'review')
const profile = join(out, 'bench-profile')
await mkdir(out, { recursive: true })

const app = await _electron.launch({
  executablePath: electron,
  args: ['.'],
  cwd: dir,
  env: {
    ...process.env,
    JP_WORKBENCH_SMOKE: '1',
    JP_WORKBENCH_VITE: '0',
    JP_WORKBENCH_USER_DATA: profile,
  },
})

let cdp
async function shot(page, name) {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
  await page.waitForTimeout(500)
  cdp ??= await page.context().newCDPSession(page)
  // CDP 截图包含 backdrop-filter 合成结果；capturePage 不合成玻璃折射。
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' })
  await writeFile(join(out, name), Buffer.from(data, 'base64'))
  console.log('captured', name)
}

try {
  const page = await app.firstWindow()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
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

  await page.getByRole('button', { name: '工作台', exact: true }).click()
  await page.locator('.job-row').first().waitFor()
  await page.locator('.job-row').filter({ hasText: '访谈录音' }).locator('.job-select').click()
  await page.locator('.segment-row').first().waitFor()
  await shot(page, 'bench-working-light.png')

  // 编辑态：第一段的编辑表单
  const row = page.locator('.segment-row').first()
  await row.getByRole('button', { name: '编辑', exact: true }).click()
  await row.getByRole('textbox', { name: '编辑日语原文' }).waitFor()
  await shot(page, 'bench-editing-light.png')
  await row.getByRole('button', { name: '取消编辑', exact: true }).click()

  // 深色
  await page.getByRole('button', { name: '切换深色模式' }).click()
  await page.waitForTimeout(800)
  await shot(page, 'bench-working-dark.png')

  // 失败任务的错误态
  await page.locator('.job-row').filter({ hasText: '损坏的录音' }).locator('.job-select').click()
  await page.waitForTimeout(400)
  await shot(page, 'bench-failed-dark.png')

  // 玻璃确认浮层（删除任务）
  await page.locator('.job-row').filter({ hasText: '开场致辞' }).locator('.job-select').click()
  await page.getByRole('button', { name: '删除任务 开场致辞.wav', exact: true }).click()
  await page.getByRole('alertdialog').waitFor()
  await shot(page, 'confirm-dialog-dark.png')
  await page.getByRole('button', { name: '取消', exact: true }).click()
  await page.getByRole('button', { name: '切换浅色模式' }).click()
  await page.waitForTimeout(700)
  await page.getByRole('button', { name: '删除任务 开场致辞.wav', exact: true }).click()
  await page.getByRole('alertdialog').waitFor()
  await shot(page, 'confirm-dialog-light.png')
  await page.getByRole('button', { name: '取消', exact: true }).click()

  if (errors.length) { console.error('页面错误：', errors); process.exitCode = 1 } else { console.log('无页面运行时错误。') }
} finally {
  await app.close()
}
