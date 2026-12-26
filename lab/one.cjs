// one write in a prepared folder. argv: lib, api, kind, folder
const fs = require('node:fs')
const [,, lib, api, kind, dir] = process.argv
const wfa = require(lib)
const f = dir + '/file'
const text = kind === 'multibyte' ? '\u20ac'.repeat(2667) : 'n'.repeat(8000)
const data = kind === 'buffer' ? Buffer.from(text) : text
const want = Buffer.from(text)
let said = 'nothing'
process.on('exit', () => {
  const now = fs.readFileSync(f)
  const state = now.equals(want) ? 'NEW complete' : now.equals(Buffer.alloc(1000, 'o')) ? 'OLD intact' : `CUT at ${now.length} of ${want.length}`
  fs.writeSync(1, [api, kind, said, state, 'left over: ' + (fs.readdirSync(dir).filter(x => /^file\./.test(x)).length)].join(' | ') + '\n')
})
const ok = () => { said = 'success' }
const bad = err => { said = 'error ' + err.code }
if (api === 'sync') { try { wfa.sync(f, data); ok() } catch (e) { bad(e) } }
if (api === 'promise') wfa(f, data).then(ok, bad)
if (api === 'callback') wfa(f, data, err => err ? bad(err) : ok())
