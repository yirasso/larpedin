// Loaded by mock-profile.html?selftest. Writes the result to the page title.
(async () => {
  const is = (a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${JSON.stringify(a)} is not ${JSON.stringify(b)}`) }
  const fails = async (run, text) => { const e = await run().then(() => null, e => e); if (!e?.message.includes(text)) throw new Error(`expected "${text}", got ${e?.message}`) }
  const saves = () => JSON.parse(localStorage.log ?? '[]')
  const close = () => document.querySelector('dialog').close()
  try {
    const about = 'I build <things> & more.\n\nList:\n• a\n• b  c\n\nEnd: zara.example'
    edit('About', 0)
    await larpedin.fill({ Summary: about })
    is([saves()[0].item.Summary, saves()[0].notified], [about, false])

    edit('Education', -1)
    await larpedin.fill({ School: 'Made-up School', 'Start date': '2023', Description: 'One\n\nTwo' })
    is(saves()[1].item.Description, 'One\n\nTwo')

    edit('Projects', -1)
    is((await larpedin.fill({ 'Project name': 'Not yet' }, { dry: true })).old, { 'Project name': '' })
    close()
    edit('Projects', -1)
    await fails(() => larpedin.fill({ 'Project name': 'x', Colour: 'red' }), 'No field "Colour". Nothing was saved')
    close()
    edit('Intro', 0)
    await fails(() => larpedin.fill({ Headline: 'x'.repeat(221) }), 'Not saved: Headline: exceeded')
    close()
    is(saves().length, 2)

    // the form is swapped for a new one just after it opens
    edit('Projects', -1)
    setTimeout(() => { const d = document.querySelector('dialog'); const copy = d.cloneNode(false); copy.append(document.createElement('form')); d.replaceWith(copy); copy.removeAttribute('open'); edit('Projects', -1) }, 100)
    await larpedin.fill({ 'Project name': 'Swapped' })
    is(saves()[2].item['Project name'], 'Swapped')

    edit('Skills', -1)
    is(await larpedin.skills(['Rust', 'C#', 'Node.js']), { added: ['Rust', 'C#', 'Node.js'] })
    is(saves().slice(3).map(s => s.item.Skill), ['Rust', 'C#', 'Node.js'])
    close()

    const upload = Object.assign(document.createElement('button'), { textContent: 'Upload single photo', onclick: () => Object.assign(document.createElement('input'), { type: 'file', accept: 'image/png' }).click() })
    document.body.append(upload)
    is(await larpedin.pick('Upload single photo'), { ready: true, accepts: 'image/png' })
    is(document.querySelectorAll('input[type=file][aria-label="larpedin file"]').length, 1)
    await fails(() => larpedin.pick('Nothing here'), 'No button')

    document.body.innerHTML = '<h1>Security check</h1>'
    await fails(() => larpedin.fill({ Headline: 'x' }), 'STOP')
    document.title = 'SELFTEST OK'
  } catch (e) { document.title = 'SELFTEST FAILED: ' + e.message }
})()
