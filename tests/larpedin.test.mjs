// Runs against a local stand-in for LinkedIn: nothing here reaches the real site.
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, beforeEach, test } from 'node:test'
import { check, connect, preview, publish } from '../scripts/larpedin.mjs'

const TOKEN = 'FAKE-token_'.repeat(8)
const dir = mkdtempSync(join(tmpdir(), 'larpedin-'))
process.env.LARPEDIN_HOME = join(dir, 'home')
const file = join(dir, 'post.txt')

let posts, status
const server = createServer(async (req, res) => {
  let body = ''
  for await (const chunk of req) body += chunk
  if (req.headers.authorization !== `Bearer ${TOKEN}`) return res.writeHead(401).end()
  if (req.url === '/v2/userinfo') return res.end(JSON.stringify({ sub: 'abc123', name: 'Zara Quill' }))
  posts.push({ url: req.url, method: req.method, headers: req.headers, body: JSON.parse(body) })
  if (status === 0) return req.socket.destroy()
  res.writeHead(status, { 'x-restli-id': 'urn:li:share:42' }).end()
})
await new Promise(r => server.listen(0, '127.0.0.1', r))
const realFetch = globalThis.fetch
globalThis.fetch = (url, options) => {
  assert.ok(url.startsWith('https://api.linkedin.com/v2/'), url)
  return realFetch(url.replace('https://api.linkedin.com', `http://127.0.0.1:${server.address().port}`), options)
}
after(() => {
  server.close()
  server.closeAllConnections()
  rmSync(dir, { recursive: true, force: true })
})
beforeEach(async () => {
  posts = []
  status = 201
  await connect(TOKEN)
})

test('publishes exactly the previewed text, once', async () => {
  writeFileSync(file, 'Olá (mundo) 🎉 #tag_one\r\n\r\nLine *two*\r\n')
  const { code } = await preview(file)
  assert.equal(posts.length, 0)
  assert.equal(await publish(file, code), 'https://www.linkedin.com/feed/update/urn:li:share:42/')
  assert.equal(posts.length, 1)
  assert.equal(posts[0].method, 'POST')
  assert.equal(posts[0].url, '/v2/ugcPosts')
  assert.equal(posts[0].headers['x-restli-protocol-version'], '2.0.0')
  assert.deepEqual(posts[0].body, {
    author: 'urn:li:person:abc123',
    lifecycleState: 'PUBLISHED',
    specificContent: {
      'com.linkedin.ugc.ShareContent': {
        shareCommentary: { text: 'Olá (mundo) 🎉 #tag_one\n\nLine *two*' },
        shareMediaCategory: 'NONE',
      },
    },
    visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
  })
})

test('refuses a changed text, a changed audience and a missing code', async () => {
  writeFileSync(file, 'First version')
  const { code } = await preview(file)
  await assert.rejects(publish(file, code, 'CONNECTIONS'), /not what was previewed/)
  await assert.rejects(publish(file), /not what was previewed/)
  writeFileSync(file, 'Second version')
  await assert.rejects(publish(file, code), /not what was previewed/)
  assert.equal(posts.length, 0)
})

test('refuses an empty or too long post', async () => {
  writeFileSync(file, ' \n')
  await assert.rejects(preview(file), /empty/)
  writeFileSync(file, 'x'.repeat(3001))
  await assert.rejects(preview(file), /3001/)
})

test('explains a refusal, and never retries when the answer is lost', async () => {
  writeFileSync(file, 'Hello')
  const { code } = await preview(file)
  status = 403
  await assert.rejects(publish(file, code), /w_member_social/)
  posts = []
  status = 0
  await assert.rejects(publish(file, code), /may or may not be live/)
  assert.equal(posts.length, 1)
})

test('a bad token is refused and does not replace the good one', async () => {
  const saved = join(process.env.LARPEDIN_HOME, 'token.json')
  await assert.rejects(connect('some sentence that was on the clipboard, not a token'), /does not hold/)
  await assert.rejects(connect('b'.repeat(80)), /expired/)
  assert.equal(JSON.parse(readFileSync(saved, 'utf8')).token, TOKEN)
  if (process.platform !== 'win32') assert.equal(statSync(saved).mode & 0o777, 0o600)
  assert.ok(existsSync(join(process.env.LARPEDIN_HOME, '.gitignore')))
})

test('checks each block against its own limit', () => {
  const md = `## Headline\n\`\`\`headline\n${'x'.repeat(221)}\n\`\`\`\n\`\`\`skill\nRust\nGo\n\`\`\`\n\`\`\`abuot\nhi\n\`\`\``
  assert.deepEqual(check(md).map(r => [r.field, r.length, r.ok]), [
    ['headline', 221, false],
    ['skill', 4, true],
    ['skill', 2, true],
    ['abuot', 2, false],
  ])
  assert.throws(() => check('nothing'), /No blocks/)
})
