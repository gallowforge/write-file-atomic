// median of N runs, old and new library in turn. argv: folder, runs
const fs = require('node:fs'), path = require('node:path')
const dir = process.argv[2], N = +process.argv[3] || 9
const libs = { old: require('./old/index.js'), new: require('./new/index.js') }
const med = a => a.sort((x, y) => x - y)[a.length >> 1]
const f = path.join(dir, 'bench')
;(async () => {
  console.log(process.version, process.platform, 'runs', N)
  console.log('size\tdata\tapi\tfsync\told ms\tnew ms\tnew/old')
  for (const [name, size, inner] of [['1 KB', 1e3, 40], ['1 MB', 1e6, 5], ['100 MB', 1e8, 1]]) {
    for (const [kind, data] of [['string', 'x'.repeat(size)], ['string, multi-byte', '\u20ac'.repeat(size / 3 | 0)], ['buffer', Buffer.alloc(size, 'x')]]) {
      for (const api of ['promise', 'sync']) for (const fsync of [false, true]) {
        if (fsync && size > 1e6) continue
        const t = { old: [], new: [] }
        for (let i = -2; i < N; i++) for (const l of i % 2 ? ['old', 'new'] : ['new', 'old']) {
          const s = process.hrtime.bigint()
          for (let j = 0; j < inner; j++) api === 'sync' ? libs[l].sync(f, data, { fsync }) : await libs[l](f, data, { fsync })
          if (i >= 0) t[l].push(Number(process.hrtime.bigint() - s) / 1e6 / inner)
        }
        const o = med(t.old), n = med(t.new)
        console.log([name, kind, api, fsync ? 'yes' : 'no', o.toFixed(3), n.toFixed(3), (n / o).toFixed(2)].join('\t'))
      }
    }
  }
  fs.unlinkSync(f)
})()
