import fs from 'node:fs'
const read=p=>fs.readFileSync('dist/'+p,'utf8')
const uri=(p,t)=>'data:'+t+';base64,'+fs.readFileSync('dist/'+p).toString('base64')
const logo=uri('wl.svg','image/svg+xml')
const html=read('index.html')
 .replace(/<link rel="preload" as="image"[^>]*>/g,'')
 .replace('/WaxLab/wl.svg',logo)
 .replace(/<script[^>]+src="\/WaxLab\/([^"]+)"><\/script>/,(_,p)=>
  '<script type="module">'+read(p).replaceAll('</script','<\\/script')
   .replaceAll('./wl.svg',logo)
   .replaceAll('./scarf-bee.webp',uri('scarf-bee.webp','image/webp'))+'</script>')
 .replace(/<link rel="stylesheet"[^>]+href="\/WaxLab\/([^"]+)">/,(_,p)=>
  '<style>'+read(p).replace(/\/WaxLab\/(assets\/[\w.-]+\.woff2)/g,(_,f)=>uri(f,'font/woff2'))+'</style>')
if(html.includes('/WaxLab/')||!html.includes('Debug Wax')||html.split(logo).length!==3||!html.includes('data:image/webp'))throw Error('Check preview assets')
const icons=Object.fromEntries(fs.readdirSync('dist/items').filter(n=>n.endsWith('.webp'))
 .map(n=>[n.slice(0,-5),uri('items/'+n,'image/webp')]))
fs.writeFileSync('WaxLab-preview.html',html.replace('<body>',()=>'<body><script type="application/json" id="offline-icons">'+JSON.stringify(icons)+'</script>'))
