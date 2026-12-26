// peak memory for one 100 MB write. argv: lib, api, kind, folder
const [,, l, api, kind, dir] = process.argv
const lib = require('./' + l + '/index.js')
const data = kind === 'buffer' ? Buffer.alloc(1e8, 'x') : kind === 'multibyte' ? '\u20ac'.repeat(33333333) : 'x'.repeat(1e8)
const done = () => console.log([api, kind, l, Math.round(process.resourceUsage().maxRSS / 1024) + ' MB peak'].join('\t'))
if (api === 'sync') { lib.sync(dir + '/m', data, { fsync: false }); done() } else lib(dir + '/m', data, { fsync: false }).then(done)
