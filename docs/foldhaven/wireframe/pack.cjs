// Build the test wireframe in a separate directory. This script never deploys.
const fs = require('node:fs')
const path = require('node:path')
const out = process.argv[2]
if (!out || fs.existsSync(out)) throw Error('Provide a new output directory for the wireframe.')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8')
const html = read('dev.html').replace(/<script src="(.*?)"><\/script>/g,
  (_, file) => '<script>\n' + read(file) + '\n</script>')
fs.mkdirSync(out, {recursive: true})
fs.writeFileSync(path.join(out, 'index.html'), html)
for (const name of ['cast', 'town.webp', 'cave.webp']) {
  fs.cpSync(path.join(__dirname, name), path.join(out, name), {recursive: true})
}
