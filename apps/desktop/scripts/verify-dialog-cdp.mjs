// 用 CDP 截图（真实合成输出，含 backdrop-filter）验证玻璃浮层。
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
  executablePath: electron, args: ['.'], cwd: dir,
  env: { ...process.env, JP_WORKBENCH_SMOKE: '1', JP_WORKBENCH_VITE: '0', JP_WORKBENCH_USER_DATA: profile },
})
try {
  const page = await app.firstWindow()
  await page.getByText('本地服务就绪', { exact: true }).waitFor({ timeout: 30000 })
  if (await page.locator('html').getAttribute('data-theme') === 'dark') {
    await page.getByRole('button', { name: '切换浅色模式' }).click()
    await page.waitForTimeout(700)
  }
  await page.getByRole('button', { name: '工作台', exact: true }).click()
  await page.locator('.job-row').first().waitFor()
  await page.locator('.job-row').filter({ hasText: '开场致辞' }).locator('.job-select').click()
  await page.getByRole('button', { name: '删除任务 开场致辞.wav', exact: true }).click()
  await page.getByRole('alertdialog').waitFor()
  await page.waitForTimeout(600)
  const cdp = await page.context().newCDPSession(page)
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
  await writeFile(join(out, 'confirm-dialog-cdp.png'), Buffer.from(data, 'base64'))
  console.log('CDP screenshot saved')
  // 深色版
  await page.getByRole('button', { name: '取消', exact: true }).click()
  await page.getByRole('button', { name: '切换深色模式' }).click()
  await page.waitForTimeout(800)
  await page.getByRole('button', { name: '删除任务 开场致辞.wav', exact: true }).click()
  await page.getByRole('alertdialog').waitFor()
  await page.waitForTimeout(600)
  const dark = await cdp.send('Page.captureScreenshot', { format: 'png' })
  await writeFile(join(out, 'confirm-dialog-cdp-dark.png'), Buffer.from(dark.data, 'base64'))
  console.log('CDP dark screenshot saved')
} finally {
  await app.close()
}
