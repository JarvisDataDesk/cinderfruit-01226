// Verify the original release with Node's standard library. No writes, network or packages.
import {readFileSync, lstatSync, readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const base=fileURLToPath(new URL('.',import.meta.url))
const records=readFileSync(join(base,'SHA256SUMS.txt'),'utf8').trimEnd().split(/\r?\n/)
const seen=new Set()
for (const line of records) {
  const m=/^([a-f0-9]{64})  ([A-Za-z0-9._/-]+)$/.exec(line)
  if (!m) throw Error('Malformed checksum record')
  const [,expected,name]=m
  assert.ok(!seen.has(name) && name!=='SHA256SUMS.txt','Duplicate or self checksum')
  const parts=name.split('/')
  let p=base
  for (const part of parts) {
    if (!part || part==='.' || part==='..') throw Error('Unsafe release path')
    p=join(p,part)
    if (lstatSync(p).isSymbolicLink()) throw Error('Unexpected link in '+name)
  }
  assert.ok(lstatSync(p).isFile(),name+' is not a regular file')
  assert.equal(createHash('sha256').update(readFileSync(p)).digest('hex'),expected,name+' changed')
  seen.add(name)
}
const audit=dir=>{
  for(const item of readdirSync(join(base,dir),{withFileTypes:true})){
    const name=dir?dir+'/'+item.name:item.name
    if (item.isDirectory()) audit(name)
    else if (name!=='SHA256SUMS.txt'&&!seen.has(name)) console.log('Extra unlisted file:',name)
  }
}
audit('')
console.log('Verified',seen.size,'listed files against SHA256SUMS.txt')
