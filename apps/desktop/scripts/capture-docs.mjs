// 刷新随产品发布的截图：README 三张 + docs/demo.md 三张。
// README 用合成任务 + 占位模型清单（展示「模型已就绪」的正常状态）；
// docs 用全新 profile + 缺权重清单（如实展示首次启动的「未就绪」）。
// 设置页的本机绝对路径在截图前换成 C:\WhisperWorkbench\models\…，docs/demo.md 已声明这一点。
// 用法：先构建，再 node scripts/capture-docs.mjs
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import electron from 'electron'
import { _electron } from 'playwright'

const dir = fileURLToPath(new URL('../', import.meta.url))
const root = resolve(dir, '..', '..')
const scratch = join(root, '.impeccable', 'review')
const readmeOut = join(root, 'assets', 'readme')
const docsOut = join(root, 'docs', 'images')
await mkdir(readmeOut, { recursive: true })
await mkdir(docsOut, { recursive: true })

const step = (text) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${text}`)
const watchdog = setTimeout(() => { console.error('看门狗超时：截图流程卡死。'); process.exit(2) }, 300000)

const MODEL_LABEL = 'Whisper Japanese 1.5B'
const MODEL_FILES = ['model.bin', 'config.json', 'tokenizer.json', 'preprocessor_config.json', 'vocabulary.json']

/** 造一份隔离清单。withWeights=true 时放空占位文件让清单检查通过（不是真权重）。 */
async function makeCatalog(withWeights) {
  const base = await mkdtemp(join(scratch, 'catalog-'))
  const modelDir = join(base, 'whisper-ja-1.5B')
  if (withWeights) {
    await mkdir(modelDir, { recursive: true })
    for (const name of MODEL_FILES) await writeFile(join(modelDir, name), '')
    await writeFile(join(base, 'whisper_vad.onnx'), '')
    await writeFile(join(base, 'whisper_vad_metadata.json'), '{}')
  }
  await writeFile(join(base, 'manifest.json'), JSON.stringify({
    models: [{
      id: 'whisper-ja-1.5B', type: 'asr', label: MODEL_LABEL,
      path: withWeights ? modelDir : 'models/whisper-ja-1.5B',
      language: 'ja', task: 'transcribe', compute_type: 'int8',
    }],
    vad: {
      model_path: withWeights ? join(base, 'whisper_vad.onnx') : 'models/whisper_vad.onnx',
      metadata_path: withWeights ? join(base, 'whisper_vad_metadata.json') : 'models/whisper_vad_metadata.json',
    },
  }, null, 2))
  return { JP_WORKBENCH_MODELS_DIR: base, JP_WORKBENCH_MANIFEST: join(base, 'manifest.json') }
}

async function launch(profile, extraEnv = {}) {
  return _electron.launch({
    executablePath: electron,
    args: ['.', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'],
    cwd: dir,
    env: {
      ...process.env,
      JP_WORKBENCH_SMOKE: '1',
      JP_WORKBENCH_VITE: '0',
      JP_WORKBENCH_USER_DATA: profile,
      ...extraEnv,
    },
  })
}

async function ready(app) {
  const page = await app.firstWindow()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.getByText('本地服务就绪', { exact: true }).waitFor({ timeout: 30000 })
  // 冒烟模式下窗口是 show:false。隐藏窗口不出帧，CDP 截图会永久等待——必须先显示。
  await app.evaluate(({ BrowserWindow }) => { const win = BrowserWindow.getAllWindows()[0]; win.show(); win.moveTop() })
  await page.waitForTimeout(600)
  if (await page.locator('html').getAttribute('data-theme') === 'dark') {
    await page.getByRole('button', { name: '切换浅色模式' }).click()
    await page.waitForTimeout(700)
  }
  return { page, errors }
}

async function shot(page, target) {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
  await page.waitForTimeout(450)
  const cdp = await page.context().newCDPSession(page)
  // CDP 截图包含 backdrop-filter 合成结果；capturePage 不合成玻璃折射。
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' })
  await writeFile(target, Buffer.from(data, 'base64'))
  await cdp.detach()
  step(`captured ${target.replace(root, '')}`)
}

// 设置页会原样打印清单与模型的绝对路径。发布截图里把盘符与用户段替换成占位符，
// 保留 models/manifest.json 这段真实相对结构，比截断成 …\ 更像真实安装路径。
async function maskPaths(page) {
  const masked = await page.evaluate(() => {
    let count = 0
    for (const p of document.querySelectorAll('.settings-card .setting-line p')) {
      const text = p.textContent ?? ''
      if (!/^[A-Za-z]:[\\/]/.test(text.trim())) continue
      const normalized = text.trim().replace(/\//g, '\\')
      const at = normalized.toLowerCase().indexOf('\\models\\')
      p.textContent = at >= 0 ? `C:\\WhisperWorkbench${normalized.slice(at)}` : 'C:\\WhisperWorkbench\\models'
      count += 1
    }
    return count
  })
  step(`已把 ${masked} 处本机绝对路径换成占位路径`)
}

try {
  // ---------- README：合成任务，展示复核层级 ----------
  const benchProfile = join(scratch, 'bench-profile')
  execFileSync(process.env.JP_WORKBENCH_PYTHON || 'python',
    [join(root, 'data', 'seed_review_jobs.py'), benchProfile], { stdio: 'inherit', windowsHide: true })
  const app = await launch(benchProfile, await makeCatalog(true))
  try {
    const { page, errors } = await ready(app)

    await page.getByRole('button', { name: '工作台', exact: true }).click()
    await page.locator('.job-row').first().waitFor()
    await page.locator('.job-row').filter({ hasText: '访谈录音' }).locator('.job-select').click()
    await page.locator('.segment-row').first().waitFor()
    await shot(page, join(readmeOut, 'workbench-review.png'))

    await page.getByRole('button', { name: '新建', exact: true }).click()
    await page.waitForTimeout(400)
    await shot(page, join(readmeOut, 'new-task.png'))

    await page.getByRole('button', { name: '切换深色模式' }).click()
    await page.waitForTimeout(800)
    await shot(page, join(readmeOut, 'workbench-dark.png'))

    if (errors.length) { console.error('README 截图页面错误：', errors); process.exitCode = 1 }
  } finally {
    await app.close()
  }

  // ---------- docs：全新 profile，首次启动（没有模型权重） ----------
  const docsProfile = await mkdtemp(join(scratch, 'docs-'))
  const docs = await launch(docsProfile, {
    ...await makeCatalog(false),
    JP_WORKBENCH_GLOSSARY_DIR: join(docsProfile, 'glossary'),
  })
  try {
    const { page, errors } = await ready(docs)

    await page.locator('.notice.warn').waitFor({ timeout: 15000 })
    await shot(page, join(docsOut, 'first-launch.png'))

    await page.getByRole('button', { name: '设置', exact: true }).click()
    await page.waitForTimeout(500)
    await maskPaths(page)
    await shot(page, join(docsOut, 'model-settings.png'))

    await page.getByRole('button', { name: '术语表', exact: true }).click()
    await page.getByLabel('词表 ID', { exact: true }).fill('demo')
    await page.getByLabel('导入词表文件').setInputFiles(join(root, 'examples', 'glossary.demo.json'))
    await page.getByText(/已导入 \d+ 条词条/).waitFor({ timeout: 15000 })
    await page.waitForTimeout(6500) // 等提示条消失
    await page.getByLabel('待检查文本').fill('🎙田中さんと渋谷で会いました')
    await page.getByRole('button', { name: '预览匹配' }).click()
    await page.locator('.preview-result mark').first().waitFor()
    await shot(page, join(docsOut, 'glossary-preview.png'))

    if (errors.length) { console.error('docs 截图页面错误：', errors); process.exitCode = 1 }
  } finally {
    await docs.close()
  }
  step('全部发布截图已刷新。')
} finally {
  clearTimeout(watchdog)
}