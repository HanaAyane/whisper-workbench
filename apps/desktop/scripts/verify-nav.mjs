// 验证：每个页面的当前导航项唯一且正确，发布截图里没有本机绝对路径。
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import electron from 'electron'
import { _electron } from 'playwright'

const dir = fileURLToPath(new URL('../', import.meta.url))
const root = resolve(dir, '..', '..')
const profile = join(root, '.impeccable', 'review', 'bench-profile')

const app = await _electron.launch({
  executablePath: electron, args: ['.'], cwd: dir,
  env: { ...process.env, JP_WORKBENCH_SMOKE: '1', JP_WORKBENCH_VITE: '0', JP_WORKBENCH_USER_DATA: profile },
})
try {
  const page = await app.firstWindow()
  await page.getByText('本地服务就绪', { exact: true }).waitFor({ timeout: 30000 })
  await app.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; w.show(); w.moveTop() })

  let failures = 0
  for (const [label, expect] of [['新建', '新建'], ['工作台', '工作台'], ['术语表', '术语表'], ['设置', '设置']]) {
    await page.getByRole('button', { name: label, exact: true }).click()
    await page.waitForTimeout(350)
    const current = await page.locator('.rail nav button[aria-current="page"]').allTextContents()
    const ok = current.length === 1 && current[0].trim() === expect
    console.log(`${ok ? 'PASS' : 'FAIL'} 页面「${label}」当前导航 = ${JSON.stringify(current)}`)
    if (!ok) failures += 1
    // 页面上不应出现本机绝对路径（发布截图会原样带走）。
    const leaked = await page.evaluate(() => {
      const hits = []
      for (const el of document.querySelectorAll('.page-sheet p, .page-sheet span, .page-sheet strong')) {
        const t = (el.textContent ?? '').trim()
        if (/^[A-Za-z]:[\\/]/.test(t) && !el.closest('.saved-path')) hits.push(t.slice(0, 80))
      }
      return hits
    })
    if (leaked.length) { console.log(`  绝对路径：${JSON.stringify(leaked)}`) }
  }
  console.log(failures === 0 ? '导航状态全部正确。' : `${failures} 处导航状态错误。`)
  if (failures) process.exitCode = 1
} finally {
  await app.close()
}