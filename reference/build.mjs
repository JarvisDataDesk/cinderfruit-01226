import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {Script} from 'node:vm'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>readFileSync(f,'utf8')
const src=['orbit','art','input'].map(f=>read(f+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
const main=`'use strict';\n(()=>{\n${src}\n})()`
new Script(main)
const html=read('play.html').replace('/* style */',()=>read('play.css')).replace('/* code */',()=>main)
assert.ok(!/https?:|data:|fetch\(|[.]mjs|[.]dpapi|[.]mp3|<form|sourceURL|<iframe|Bearer /i.test(html))
assert.equal((html.match(/<script>/g)||[]).length,1)
const output='cinderfruit.html'
if (existsSync(output)) {
  assert.equal(read(output)===html,true,'Existing HTML differs. Build in a fresh folder to preserve the existing copy.')
} else {
  writeFileSync(output,html,{flag:'wx'})
}
console.log('Cinderfruit offline size',Buffer.byteLength(html),'bytes')
