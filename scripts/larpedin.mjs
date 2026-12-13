#!/usr/bin/env node
// LarpedIn's one tool: private folder, length checks, clipboard, and posting through LinkedIn's official API.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { chmodSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const API = 'https://api.linkedin.com/v2'
const home = () => process.env.LARPEDIN_HOME || join(homedir(), '.larpedin')
const tokenFile = () => join(home(), 'token.json')

// Characters LinkedIn accepts per field. JS counts an emoji as 2, so the check errs on the short side.
export const LIMITS = {
  headline: 220,
  about: 2600,
  title: 100,
  experience: 2000,
  education: 1000,
  project: 2000,
  skill: 80,
  post: 3000,
}

function init() {
  mkdirSync(join(home(), 'posts'), { recursive: true, mode: 0o700 })
  // Keeps CVs and the token out of git even when the home folder is a repository.
  writeFileSync(join(home(), '.gitignore'), '*\n')
  return home()
}

// --- clipboard -------------------------------------------------------------

const PS = ['-NoProfile', '-NonInteractive', '-Command']
const UTF8 = '[Console]::InputEncoding=[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false);'
const CLIPBOARD = {
  win32: [
    {
      read: ['powershell.exe', ...PS, `${UTF8}Get-Clipboard -Raw`],
      write: ['powershell.exe', ...PS, `${UTF8}Set-Clipboard -Value ([Console]::In.ReadToEnd())`],
    },
  ],
  darwin: [{ read: ['pbpaste'], write: ['pbcopy'] }],
  linux: [
    { read: ['wl-paste', '-n'], write: ['wl-copy'] },
    { read: ['xclip', '-selection', 'clipboard', '-o'], write: ['xclip', '-selection', 'clipboard'] },
  ],
}

function clipboard(action, input) {
  for (const tool of CLIPBOARD[process.platform] ?? []) {
    const [cmd, ...args] = tool[action]
    try {
      // A clipboard writer on Linux stays in the background and would hold an open pipe.
      const stdio = ['pipe', action === 'read' ? 'pipe' : 'ignore', 'ignore']
      return execFileSync(cmd, args, { input: input ?? '', encoding: 'utf8', stdio })
    } catch {}
  }
  throw new Error('The clipboard is not available here. On Linux, install wl-clipboard or xclip.')
}

// --- LinkedIn --------------------------------------------------------------

async function api(path, token, body) {
  let res
  try {
    res = await fetch(API + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Restli-Protocol-Version': '2.0.0',
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    })
  } catch (e) {
    const reason = e.cause?.message || e.message
    throw new Error(
      body
        ? `No answer from LinkedIn (${reason}). The post may or may not be live: look at your profile before trying again.`
        : `Could not reach LinkedIn (${reason}).`,
    )
  }
  if (res.ok) return res
  const why = {
    401: 'The LinkedIn token is wrong or expired (they last 60 days). Make a new one and connect again.',
    403: 'LinkedIn refused this token. Make a new one with openid, profile and w_member_social all ticked.',
    429: "LinkedIn's daily limit is reached. Try again tomorrow.",
  }[res.status]
  const detail = (await res.text().catch(() => '')).slice(0, 500)
  throw new Error(`${why ?? 'LinkedIn refused the request.'} (HTTP ${res.status}) ${detail}`.trim())
}

async function whoami(token) {
  const me = await (await api('/userinfo', token)).json()
  if (!me.sub) throw new Error('LinkedIn did not say whose token this is.')
  return me
}

function savedToken() {
  if (!existsSync(tokenFile())) throw new Error('LinkedIn is not connected.')
  return JSON.parse(readFileSync(tokenFile(), 'utf8')).token
}

export async function connect(token) {
  token = token.trim()
  if (!/^[\w.~+/=-]{50,}$/.test(token)) {
    throw new Error('The clipboard does not hold a LinkedIn token. Press "Copy token" on the token page, then try again.')
  }
  const me = await whoami(token)
  init()
  writeFileSync(tokenFile(), JSON.stringify({ token }), { mode: 0o600 })
  chmodSync(tokenFile(), 0o600) // "mode" does nothing when the file was already there
  return me.name
}

const readPost = file => readFileSync(file, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n').trim()

// The code ties a publish to the exact text, audience and account that were previewed.
export async function preview(file, visibility = 'PUBLIC') {
  if (!['PUBLIC', 'CONNECTIONS'].includes(visibility)) throw new Error('The audience is PUBLIC or CONNECTIONS.')
  const text = readPost(file)
  if (!text) throw new Error('The post is empty.')
  if (text.length > LIMITS.post) throw new Error(`The post has ${text.length} characters; LinkedIn takes ${LIMITS.post}.`)
  const token = savedToken()
  const me = await whoami(token)
  const code = createHash('sha256').update(JSON.stringify([me.sub, visibility, text])).digest('hex').slice(0, 8)
  return { text, visibility, token, me, code }
}

export async function publish(file, code, visibility) {
  const p = await preview(file, visibility)
  if (code !== p.code) throw new Error('This is not what was previewed. Nothing was published: preview it again.')
  const res = await api('/ugcPosts', p.token, {
    author: `urn:li:person:${p.me.sub}`,
    lifecycleState: 'PUBLISHED',
    specificContent: {
      'com.linkedin.ugc.ShareContent': { shareCommentary: { text: p.text }, shareMediaCategory: 'NONE' },
    },
    visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': p.visibility },
  })
  const id = res.headers.get('x-restli-id')
  return id ? `https://www.linkedin.com/feed/update/${id}/` : 'https://www.linkedin.com/in/me/recent-activity/all/'
}

// --- length check ----------------------------------------------------------

// Every block to paste is a fence named after its field: ```headline ... ```
export function check(markdown) {
  const blocks = [...markdown.replace(/\r\n/g, '\n').matchAll(/^```(\w+)\n([\s\S]*?)\n```$/gm)]
  const rows = blocks.flatMap(([, field, body]) => {
    const limit = LIMITS[field]
    if (!limit) return [{ field, length: body.length, limit: 0, ok: false }]
    const parts = field === 'skill' ? body.split('\n').filter(Boolean) : [body]
    return parts.map(p => ({ field, length: p.length, limit, ok: p.length <= limit }))
  })
  if (!rows.length) throw new Error('No blocks to check in this file.')
  return rows
}

// --- command line ----------------------------------------------------------

const HELP = `larpedin init                              make the private folder and print its path
larpedin check <file.md>                   check every block against LinkedIn's limits
larpedin copy <file>                       copy a post to the clipboard
larpedin connect                           save the LinkedIn token that is on the clipboard
larpedin status                            say whether LinkedIn is connected, and as whom
larpedin disconnect                        delete the saved token
larpedin preview <file> [CONNECTIONS]      show the exact post and its code
larpedin publish <file> <code> [CONNECTIONS]   publish what was previewed`

async function main([command, ...args]) {
  if (command === 'init') return init()
  if (command === 'check') {
    const rows = check(readFileSync(args[0], 'utf8'))
    if (rows.some(r => !r.ok)) process.exitCode = 1
    return rows.map(r => `${r.ok ? 'ok      ' : r.limit ? 'TOO LONG' : 'UNKNOWN '} ${r.field} ${r.length}/${r.limit}`).join('\n')
  }
  if (command === 'copy') {
    clipboard('write', readPost(args[0]))
    return 'Copied.'
  }
  if (command === 'connect') {
    const name = await connect(clipboard('read'))
    clipboard('write', ' ') // the token should not stay on the clipboard
    return `Connected as ${name}.`
  }
  if (command === 'status') return `Connected as ${(await whoami(savedToken())).name}.`
  if (command === 'disconnect') {
    rmSync(tokenFile(), { force: true })
    return 'Disconnected: the token is deleted from this computer.'
  }
  if (command === 'preview') {
    const p = await preview(...args)
    return `${p.text}\n\n---\nAs: ${p.me.name}\nAudience: ${p.visibility}\nCharacters: ${p.text.length}/${LIMITS.post}\nCode: ${p.code}`
  }
  if (command === 'publish') return `Published: ${await publish(...args)}`
  return HELP
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  main(process.argv.slice(2)).then(
    out => console.log(out),
    e => {
      console.error(e.message)
      process.exitCode = 1
    },
  )
}
