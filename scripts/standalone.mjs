import fs from 'node:fs'
const read = (p) => fs.readFileSync('dist/' + p, 'utf8')
const uri = (p, t) => 'data:' + t + ';base64,' + fs.readFileSync('dist/' + p).toString('base64')
const logo = uri('favicon.svg', 'image/svg+xml')
function embedOCR(code) {
  return code.replace(
    /\/WaxLab\/assets\/((?:worker\.min|tesseract-core-lstm\.wasm|eng\.traineddata)-[\w-]+\.(?:js|gz))/g,
    (_, file) =>
      uri('assets/' + file, file.endsWith('.gz') ? 'application/octet-stream' : 'text/javascript'),
  )
}
const html = read('index.html')
  .replace(/<link rel="preload" as="image"[^>]*>/g, '')
  .replace('/WaxLab/favicon.svg', logo)
  .replace(
    /<script[^>]+src="\/WaxLab\/([^"]+)"><\/script>/,
    (_, p) =>
      '<script type="module">' +
      embedOCR(read(p))
        .replaceAll('</script', '<\\/script')
        .replaceAll('./favicon.svg', logo)
        .replaceAll('./images/scarf-bee.webp', uri('images/scarf-bee.webp', 'image/webp')) +
      '</script>',
  )
  .replace(
    /<link rel="stylesheet"[^>]+href="\/WaxLab\/([^"]+)">/,
    (_, p) =>
      '<style>' +
      read(p).replace(/\/WaxLab\/(assets\/[\w.-]+\.woff2)/g, (_, f) => uri(f, 'font/woff2')) +
      '</style>',
  )
if (
  html.replaceAll('https://github.com/its-nfx/WaxLab/', '').includes('/WaxLab/') ||
  !html.includes('Debug Wax') ||
  html.split(logo).length !== 3 ||
  !html.includes('data:image/webp')
)
  throw Error('Check preview assets')
const icons = {}
for (const dir of ['beequips', 'waxes']) {
  for (const file of fs.readdirSync('dist/' + dir)) {
    if (file.endsWith('.png')) icons[file.slice(0, -4)] = uri(dir + '/' + file, 'image/png')
    if (file.endsWith('.webp')) icons[file.slice(0, -5)] = uri(dir + '/' + file, 'image/webp')
  }
}
fs.writeFileSync(
  'WaxLab-preview.html',
  html.replace(
    '<body>',
    () =>
      '<body><script type="application/json" id="offline-icons">' + JSON.stringify(icons) + '</script>',
  ),
)
