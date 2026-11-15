// 全站下拉体检：四个页面 × 两种主题 × 展开态。
// 界面已全部改用自绘 Select.tsx（原生 select 的弹出层无法用 CSS 上色），
// 所以这里查 .select-trigger / .select-list，并且断言「至少查到若干个个」——
// 0 命中必须失败，否则脚本会变成永远 PASS 的空转。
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
  args: ['.', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'],
  cwd: dir,
  env: {
    ...process.env, JP_WORKBENCH_SMOKE: '1', JP_WORKBENCH_VITE: '0',
    JP_WORKBENCH_USER_DATA: join(out, 'bench-profile'),
  },
})

let failures = 0
let triggersSeen = 0
const fail = (msg) => { failures += 1; console.log('!! ' + msg) }

try {
  const page = await app.firstWindow()
  await page.getByText('本地服务就绪', { exact: true }).waitFor({ timeout: 30000 })
  await app.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; w.show(); w.moveTop() })
  await page.waitForTimeout(600)
  if (await page.locator('html').getAttribute('data-theme') === 'dark') {
    await page.getByRole('button', { name: '切换浅色模式' }).click()
    await page.waitForTimeout(700)
  }

  // 原生 select 不该再出现在界面上。
  const nativeCount = await page.locator('.page-sheet select').count()
  if (nativeCount > 0) fail(`界面仍有 ${nativeCount} 个原生 <select>`)

  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') {
      await page.getByRole('button', { name: '切换深色模式' }).click()
      await page.waitForTimeout(800)
    }
    for (const label of ['新建', '工作台', '术语表', '设置']) {
      await page.getByRole('button', { name: label, exact: true }).click()
      await page.waitForTimeout(400)
      const scope = page.locator('.page-sheet:not([hidden])')
      const triggers = scope.locator('.select-trigger')
      const count = await triggers.count()
      triggersSeen += count
      if (count === 0) { console.log(`${theme}/${label}：无下拉框`); continue }

      for (let i = 0; i < count; i += 1) {
        const trigger = triggers.nth(i)
        const name = await trigger.getAttribute('aria-label')
        if (!name) fail(`${theme}/${label} 第 ${i} 个下拉框缺 aria-label（label 包裹 button 不建立读屏关联）`)
        if (await trigger.isDisabled()) continue

        await trigger.click()
        const list = page.locator('body > .select-list')
        await list.waitFor({ timeout: 3000 })

        const info = await page.evaluate(() => {
          const sheet = document.querySelector('.page-sheet:not([hidden])')
          const list = document.querySelector('body > .select-list')
          const trigger = sheet.querySelector('.select.open .select-trigger')
          const lcs = getComputedStyle(list)
          const tcs = getComputedStyle(trigger)
          const rect = list.getBoundingClientRect()
          const selected = list.querySelector('.select-option.selected')
          const scs = selected ? getComputedStyle(selected) : null
          return {
            options: list.querySelectorAll('[role="option"]').length,
            listBg: lcs.backgroundColor,
            triggerBorder: tcs.borderTopColor,
            expanded: trigger.getAttribute('aria-expanded'),
            hasActiveDescendant: !!trigger.getAttribute('aria-activedescendant'),
            inViewport: rect.top >= 0 && rect.bottom <= window.innerHeight,
            selectedBg: scs?.backgroundColor ?? null,
            selectedColor: scs?.color ?? null,
            selectedWeight: scs?.fontWeight ?? null,
          }
        })

        const tag = `${theme}/${label}/${name ?? i}`
        if (info.options === 0) fail(`${tag} 展开后没有选项`)
        if (info.expanded !== 'true') fail(`${tag} aria-expanded 未置 true`)
        if (!info.hasActiveDescendant) fail(`${tag} 缺 aria-activedescendant`)
        if (!info.inViewport) fail(`${tag} 列表超出视口（应自动向上展开）`)
        // 选中项必须是紫软底：浅色 #e4e0fb / 深色 #34305c，不能是系统蓝。
        const expectedBg = theme === 'light' ? 'rgb(228, 224, 251)' : 'rgb(52, 48, 92)'
        if (info.selectedBg && info.selectedBg !== expectedBg) fail(`${tag} 选中项底色 ${info.selectedBg}，应为 ${expectedBg}`)
        if (info.selectedWeight && info.selectedWeight !== '640') fail(`${tag} 选中项字重 ${info.selectedWeight}，应为 640`)

        // 键盘：Esc 必须关闭并归还焦点。
        await page.keyboard.press('Escape')
        await page.waitForTimeout(200)
        if (await page.locator('body > .select-list').count() !== 0) fail(`${tag} Esc 未关闭列表`)
        const focused = await page.evaluate(() => document.activeElement?.classList.contains('select-trigger'))
        if (!focused) fail(`${tag} Esc 后焦点未归还触发器`)
      }
      console.log(`${theme}/${label}：${count} 个下拉框已检查`)
    }
    const cdp = await page.context().newCDPSession(page)
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' })
    await writeFile(join(out, `select-audit-${theme}.png`), Buffer.from(data, 'base64'))
    await cdp.detach()
  }

  if (triggersSeen === 0) fail('一个下拉框都没查到——脚本空转，选择器可能已过时')
  console.log(`\n共检查 ${triggersSeen} 个下拉框。${failures === 0 ? 'PASS' : `FAIL：${failures} 处异常`}`)
  if (failures) process.exitCode = 1
} finally {
  await app.close()
}