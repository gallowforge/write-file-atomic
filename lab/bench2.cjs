// second look at strings, tmpfs and disk apart, old and new in turn
const fs = require('node:fs')
const libs = { old: require('./old/index.js'), new: require('./new/index.js') }
const q = (a, p) => a.sort((x, y) => x - y)[Math.floor((a.length - 1) * p)]
;(async () => {
  console.log(process.version); console.log('folder\tsize\tapi\told ms (quartiles)\tnew ms (quartiles)\tnew/old')
  for (const dir of process.argv.slice(2)) for (const [name, size, inner, N] of [['1 MB', 1e6, 5, 40], ['100 MB', 1e8, 1, 11]]) for (const api of ['promise', 'sync']) {
    const data = 'x'.repeat(size), t = { old: [], new: [] }
    for (let i = -2; i < N; i++) for (const l of i % 2 ? ['old', 'new'] : ['new', 'old']) {
      const s = process.hrtime.bigint()
      for (let j = 0; j < inner; j++) api === 'sync' ? libs[l].sync(dir + '/b', data, { fsync: false }) : await libs[l](dir + '/b', data, { fsync: false })
      if (i >= 0) t[l].push(Number(process.hrtime.bigint() - s) / 1e6 / inner)
    }
    fs.unlinkSync(dir + '/b')
    const f = l => `${q(t[l], 0.5).toFixed(2)} (${q(t[l], 0.25).toFixed(2)}-${q(t[l], 0.75).toFixed(2)})`
    console.log([dir.split('/').pop(), name, api, f('old'), f('new'), (q(t.new, 0.5) / q(t.old, 0.5)).toFixed(2)].join('\t'))
  }
})()
