import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const tmp = path.resolve('tmp')
mkdirSync(tmp, { recursive: true })
const result = spawnSync(
  process.execPath,
  ['node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(2)],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      TEMP: tmp,
      TMP: tmp,
      TMPDIR: tmp,
      PLAYWRIGHT_BROWSERS_PATH: path.resolve('.local/browsers'),
    },
  },
)
process.exitCode = result.status ?? 1
