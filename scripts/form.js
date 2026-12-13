// Runs inside the person's own LinkedIn page: fills in one open form, reads it back, saves it.
// Any doubt throws before saving, so that a batch of forms stops there. skills/profile/apply.md says how to use it.
(() => {
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  const visible = e => e.getClientRects().length > 0
  const clean = s => s.replace(/\*|, (maximum|máximo).*/gi, '').replace(/\s+/g, ' ').trim().toLowerCase()
  const label = e => clean((e.labels?.[0]?.innerText || document.getElementById(e.getAttribute('aria-labelledby')?.split(' ')[0])?.innerText || e.getAttribute('aria-label') || '').split('\n')[0])
  const inputs = form => [...form.querySelectorAll('input, textarea, select, [contenteditable=true]')]
  // Only real dialogs: LinkedIn's message box is a [role=dialog] with a field too.
  const form = () => [...document.querySelectorAll('dialog[open]')].findLast(d => visible(d) && inputs(d).length)
  const button = (box, name) => [...box.querySelectorAll('button')].findLast(b => visible(b) && b.innerText.trim().toLowerCase() === name.toLowerCase())
  const rich = e => e.isContentEditable
  const read = e => rich(e) ? [...e.children].map(p => p.textContent).join('\n')
    : e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.selectedOptions[0]?.text.trim() ?? '' : e.value
  const same = (a, b) => typeof a === 'string' ? a.replace(/\u00a0/g, ' ') === String(b) : a === b

  function guard() {
    if (/\/(checkpoint|authwall|login|uas)\b/.test(location.pathname) || /captcha|security check|unusual activity|verificação de segurança/i.test(document.title + [...document.querySelectorAll('h1')].map(h => h.innerText)))
      throw new Error('STOP: LinkedIn shows a check or a sign-in. Change nothing more and hand over to the person.')
  }
  async function until(test, ms, what) {
    for (const end = Date.now() + ms; ; await sleep(50)) {
      guard()
      const found = test()
      if (found) return found
      if (Date.now() > end) { if (what) throw new Error(what); return }
    }
  }
  async function set(e, value) {
    if (same(read(e), value)) return
    if (e.type === 'checkbox') e.click()
    else if (rich(e)) {
      for (let i = 0; i < 5 && read(e); i++) { // the editor may reset the selection just after it gets the focus
        e.focus()
        await sleep(100)
        document.execCommand('selectAll')
        await sleep(50)
        document.execCommand('delete')
        await sleep(50)
      }
      e.focus()
      await sleep(50)
      value.split('\n').forEach((line, i) => {
        if (i) document.execCommand('insertParagraph')
        if (line) document.execCommand('insertText', false, line)
      })
    } else {
      const option = e.tagName === 'SELECT' && [...e.options].find(o => o.text.trim() === String(value))
      if (e.tagName === 'SELECT' && !option) throw new Error(`"${label(e)}" has no option "${value}". Nothing was saved.`)
      e.focus()
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, option ? option.value : value)
      e.dispatchEvent(new Event('input', { bubbles: true }))
      e.dispatchEvent(new Event('change', { bubbles: true }))
      // Picking the suggestion with the same name links the school or company to its page.
      if (e.getAttribute('aria-autocomplete') === 'list' && value) {
        const list = await until(() => { const l = document.getElementById(e.getAttribute('aria-owns')); return l?.innerText.trim() && l }, 1500)
        const match = list && [...list.querySelectorAll('*')].findLast(x => x.innerText?.trim().toLowerCase() === value.toLowerCase())
        for (const type of match ? ['mousedown', 'mouseup', 'click'] : []) match.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }))
      }
      e.blur()
    }
    await sleep(50)
  }

  // values: { 'Label as on the page': text }. "Year 2" is the second field called "Year".
  async function fill(values, { save = 'Save', dry = false } = {}) {
    const start = Date.now()
    let box = await until(form, 15000, 'No form opened. Nothing was saved.')
    const find = name => {
      const [, base, nth] = name.match(/^(.*?)(?: (\d))?$/)
      const named = n => inputs(box).filter(e => label(e) === clean(n))
      return named(name)[0] ?? named(base)[(nth ?? 1) - 1]
    }
    // The page may still be loading or swap the form: wait for one that has every field and stays.
    let since = Date.now()
    const missing = () => Object.keys(values).filter(name => !find(name))
    const ready = await until(() => {
      if (form() !== box) { box = form() ?? box; since = Date.now() }
      return box.isConnected && !missing().length && Date.now() - since > 300
    }, 8000)
    if (!ready) throw new Error(`No field "${missing().join('", "')}". Nothing was saved. Fields: ${inputs(box).map(label).join('; ')}`)
    const notify = box.querySelector('[role=switch]')
    if (notify) await set(notify, false)
    const old = {}
    for (const [name, value] of Object.entries(values)) { old[name] = read(find(name)); await set(find(name), value) }
    for (const [name, value] of Object.entries(values))
      if (!same(read(find(name)), value)) throw new Error(`"${name}" reads "${read(find(name))}" after filling. Nothing was saved.`)
    if (!box.isConnected) throw new Error('The form was replaced while filling. Nothing was saved.')
    if (notify && read(notify)) throw new Error('Notify network stays on. Nothing was saved.')
    if (dry) return { dry: true, old, ms: Date.now() - start }
    const go = button(box, save)
    if (!go) throw new Error(`No button "${save}". Nothing was saved.`)
    const path = location.pathname
    go.click()
    const error = () => [...box.querySelectorAll('[role=alert], [aria-invalid=true]')].filter(visible).map(e => e.innerText || label(e)).join('; ')
    const done = await until(() => !box.isConnected || !visible(box) || !inputs(box).length || location.pathname !== path || error(), 15000, 'UNCONFIRMED: saved or not is unknown. Look at the page.')
    if (typeof done === 'string') throw new Error(`Not saved: ${done}`)
    return { saved: true, ms: Date.now() - start }
  }

  // Adds skills one after another without reloading. Returns those added; throws with them if one fails.
  async function skills(names, { field = 'Skill', save = 'Save' } = {}) {
    const added = []
    const more = () => [...document.querySelectorAll('dialog[open] button')].findLast(b => visible(b) && b.innerText.toLowerCase().includes(field.toLowerCase()))
    for (const name of names) {
      try {
        if (added.length) (await until(() => !form() && more(), 8000, 'No button to add another skill.')).click()
        await fill({ [field]: name }, { save })
        added.push(name)
      } catch (e) { throw new Error(`Added: ${added.join(', ') || 'none'}. Stopped at "${name}": ${e.message}`) }
    }
    return { added }
  }
  // Presses an upload button but keeps the computer's file window shut, and puts the file field on the page for the upload tool.
  async function pick(name) {
    guard()
    const go = button(document, name)
    if (!go) throw new Error(`No button "${name}".`)
    const { click } = HTMLInputElement.prototype
    let field
    HTMLInputElement.prototype.click = function () {
      if (this.type !== 'file') return click.call(this)
      field = this
    }
    try { go.click(); await until(() => field, 3000, 'The button opened no file field.') } finally { HTMLInputElement.prototype.click = click }
    if (!field.isConnected) go.closest('dialog, body').append(field)
    field.setAttribute('aria-label', 'larpedin file')
    return { ready: true, accepts: field.accept }
  }
  globalThis.larpedin = { fill, skills, pick }
  return 'larpedin ready'
})()
