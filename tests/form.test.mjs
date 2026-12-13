// Runs scripts/form.js in a real browser, on the stand-in page. Set BROWSER to a Chromium if none is found.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const browser = [process.env.BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && existsSync(p))

test('fills, checks and saves forms in a browser, and stops on any doubt', { skip: !browser && 'no Chromium browser found' }, () => {
  const profile = mkdtempSync(join(tmpdir(), 'larpedin-browser-'))
  try {
    const page = new URL('mock-profile.html?selftest', import.meta.url).href
    const { stdout } = spawnSync(browser, ['--headless', '--disable-gpu', '--no-first-run', `--user-data-dir=${profile}`, '--virtual-time-budget=60000', '--dump-dom', page], { encoding: 'utf8', timeout: 60000 })
    assert.equal(stdout.match(/<title>(.*?)<\/title>/s)?.[1], 'SELFTEST OK')
  } finally { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) }
})
