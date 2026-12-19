const fs=require('fs'),read=n=>fs.readFileSync(n,'utf8'),art={}
for(let n of fs.readdirSync('art').filter(f=>f!=='cover.jpg'&&!f.startsWith('red_plaster_weathered')&&!f.startsWith('worn_concrete_floor')))art[n]='data:'+(n.endsWith('jpg')?'image/jpeg':'font/woff2')+';base64,'+fs.readFileSync('art/'+n).toString('base64')
for(let n of fs.readdirSync('models'))art[n.split('.')[0]]=fs.readFileSync('models/'+n).toString('base64')
const js=require('esbuild').buildSync({entryPoints:['main.js'],bundle:true,write:false,minify:true}).outputFiles[0].text
const license=['three','@fontsource/barlow-condensed'].map(n=>read(n==='three'?'Three-LICENSE.txt':'Barlow-LICENSE.txt')).join('\n')
let h=read('index.html').replace('POSTER','data:image/jpeg;base64,'+fs.readFileSync('art/cover.jpg').toString('base64')).replace('ATLAS',art['atlas2.jpg']).replace('ARCADE',art['medina.woff2']).replace('FONT',art['type.woff2']).replace('CODE',()=> 'const art='+JSON.stringify(art)+';'+js).replace('LICENSES',()=>license)
fs.writeFileSync('Medina.html',h)
