import fs from 'node:fs'
const read=p=>fs.readFileSync('dist/'+p,'utf8').replace(/<link rel="preload" as="image"[^>]*>/g,'')
const uri=(p,t)=>'data:'+t+';base64,'+fs.readFileSync('dist/'+p).toString('base64')
const html=read('index.html').replace(/<script[^>]+src="\/WaxLab\/([^"]+)"><\/script>/,(_,p)=>'<script type="module">'+read(p).replaceAll('</script','<\\/script').replace(/\.\/(wax|scarf-bee)\.webp/g,(_,n)=>uri(n+'.webp','image/webp'))+'</script>').replace(/<link[^>]+href="\/WaxLab\/([^"]+)">/,(_,p)=>'<style>'+read(p).replace(/\/WaxLab\/(assets\/[\w.-]+\.woff2)/g,(_,f)=>uri(f,'font/woff2'))+'</style>')
if(html.includes('/WaxLab/')||!html.includes('Debug Wax')||html.match(/data:image/g)?.length!==2)throw Error('Check preview assets')
const icons=Object.fromEntries(fs.readdirSync('dist/items').filter(n=>n.endsWith('.webp'))
 .map(n=>[n.slice(0,-5),uri('items/'+n,'image/webp')]))
fs.writeFileSync('WaxLab-preview.html',html.replace('<body>',()=>'<body><script type="application/json" id="offline-icons">'+JSON.stringify(icons)+'</script>'))
