// 确认浮层渲染验证：几何、可见性、焦点管理，并裁剪截图。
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
  await page.getByRole('button', { name: '工作台', exact: true }).click()
  await page.locator('.job-row').first().waitFor()
  await page.locator('.job-row').filter({ hasText: '开场致辞' }).locator('.job-select').click()
  await page.getByRole('button', { name: '删除任务 开场致辞.wav', exact: true }).click()
  const dialog = page.getByRole('alertdialog')
  await dialog.waitFor()
  await page.waitForTimeout(400)

  const info = await page.evaluate(() => {
    const overlay = document.querySelector('.modal-overlay')
    const panel = document.querySelector('.modal-panel')
    const cs = getComputedStyle(panel)
    const r = panel.getBoundingClientRect()
    return {
      overlayZ: getComputedStyle(overlay).zIndex,
      panelRect: { x: r.x, y: r.y, w: r.width, h: r.height },
      viewport: { w: innerWidth, h: innerHeight },
      backdrop: cs.backdropFilter.slice(0, 60),
      activeElement: document.activeElement?.textContent,
      ariaModal: panel.querySelector('[aria-modal]')?.getAttribute('aria-modal'),
    }
  })
  console.log(JSON.stringify(info, null, 2))

  // Esc 取消
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  console.log('after Esc, dialog count:', await page.locator('.modal-overlay').count())

  // 重新打开，裁剪截图
  await page.getByRole('button', { name: '删除任务 开场致辞.wav', exact: true }).click()
  await dialog.waitFor()
  await page.waitForTimeout(400)
  const box = await page.locator('.modal-panel').boundingBox()
  const encoded = await app.evaluate(async ({ BrowserWindow }) => {
    const image = await BrowserWindow.getAllWindows()[0].webContents.capturePage()
    return image.toPNG().toString('base64')
  })
  await writeFile(join(out, 'confirm-dialog-full.png'), Buffer.from(encoded, 'base64'))
  console.log('panel box:', JSON.stringify(box))
} finally {
  await app.close()
}
