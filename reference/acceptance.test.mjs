import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newGame, step, target, schedule, waves, rockTypes, ring, dt, edge, impactRadius, bulletSpeed, turnRate, diff} from './orbit.mjs'

const idle = {aim:null, turn:0, fire:false, pulse:false}
const add = (s,kind,at=180) => {
  const rock = target(++s.serial,{kind,angle:0,speed:0,drift:0},at)
  s.rocks.push(rock)
  return rock
}
const shot = s => s.shots.push({angle:0,r:180 - bulletSpeed * dt})

test('A01 | All supplied rows agree with the wave clock and the spawn geometry',()=>{
  const raw = readFileSync(new URL('../inputs/arrivals.csv',import.meta.url),'utf8').trimEnd().split(/\r?\n/)
  assert.equal(raw.shift(),'wave,ordinal,wave_tick,kind,angle_rad,speed,drift_rad_per_sec')
  assert.equal(raw.length,45)
  const expected = waves.flatMap((_,wi)=>schedule(wi).map((s,i)=>[wi+1,i+1,s.frame,s.kind,s.angle,s.speed,s.drift]))
  for(const [i,line] of raw.entries()){
    const row=line.split(',').map((v,j)=>j===3?v:Number(v))
    assert.equal(row.length,7)
    for(let j=0;j<7;j++) {
      if(j===4) assert.ok(Math.abs(row[j]-expected[i][j])<1e-11,'angle mismatch row '+(i+1))
      else assert.equal(row[j],expected[i][j],'arrival row '+(i+1))
    }
  }
  assert.deepEqual(waves.map(w=>[w.count,w.spacing]),[[11,78],[15,65],[19,52]])
  assert.deepEqual([dt,edge,ring,impactRadius,bulletSpeed,turnRate],[1/60,280,76,59,450,4.32])
  const s=newGame()
  for(let i=0;i<54;i++) step(s,idle)
  assert.equal(s.rocks.length,0)
  step(s,idle)
  assert.equal(s.rocks.length,1)
  assert.ok(Math.abs(s.rocks[0].r-(280-38/60))<1e-10)
})
test('A02 | A blue armoured rock requires two hits, with one score award',()=>{
  const s=newGame(), rock=add(s,'steel')
  shot(s)
  assert.deepEqual(step(s,idle).map(e=>e.kind),['hit'])
  assert.deepEqual([rock.hp,s.points,s.broken],[1,0,0])
  shot(s)
  assert.deepEqual(step(s,idle).map(e=>e.kind),['shatter'])
  assert.deepEqual([s.rocks.length,s.points,s.broken],[0,175,1])
})
test('A03 | Twin bullet contact with one prism yields just one pair of shards',()=>{
  const s=newGame(), parent=add(s,'prism')
  parent.speed=50
  shot(s);shot(s)
  const events=step(s,idle)
  assert.equal(events.filter(e=>e.kind==='shatter').length,1)
  assert.deepEqual([s.broken,s.points,s.shots.length],[1,125,1])
  assert.deepEqual(s.rocks.map(r=>[r.kind,r.hp,r.speed,r.angle,r.drift]),[
    ['chip',1,44,-0.115,-0.158],['chip',1,44,0.115,0.158]])
  for(const child of s.rocks)assert.equal(child.r,parent.r+12)
})
test('A04 | Pulse breaks a prism intact and cannot be spent twice in the same wave',()=>{
  const s=newGame()
  add(s,'prism')
  let pulses=0
  for(let i=0;i<36;i++)pulses+=step(s,{...idle,pulse:true}).filter(e=>e.kind==='pulse').length
  assert.equal(pulses,1)
  assert.deepEqual([s.rocks.length,s.points,s.broken,s.burst,s.charge],[0,125,1,0,false])
  const late=add(s,'steel',80)
  for(let i=0;i<12;i++)step(s,{...idle,pulse:true})
  assert.deepEqual([late.hp,s.rocks.length,s.points],[2,1,125])
})
test('A05 | Continuous fire emits one shot every eleven steps',()=>{
  const s=newGame(), fired=[]
  for(let stepNo=1;stepNo<=34;stepNo++){
    if(step(s,{...idle,fire:true}).some(e=>e.kind==='fire'))fired.push(stepNo)
  }
  assert.deepEqual(fired,[1,12,23,34])
})
test('A06 | The sixth and eleventh breaks receive the next multiplier',()=>{
  const s=newGame(), awards=[]
  for(let i=0;i<11;i++){
    add(s,'basalt');shot(s)
    awards.push(step(s,idle).find(e=>e.kind==='shatter').points)
  }
  assert.deepEqual(awards,[100,100,100,100,100,200,200,200,200,200,300])
  assert.equal(s.points,1800)
  assert.deepEqual(Object.values(rockTypes).map(r=>r.points),[100,175,125,75])
})
test('A07 | Pointer turning is capped and keyboard input takes priority',()=>{
  const s=newGame(), before=s.ship
  step(s,{...idle,aim:0})
  assert.ok(Math.abs(diff(s.ship,before)-0.1152)<1e-10)
  const interim=s.ship
  step(s,{...idle,aim:0,turn:-1})
  assert.ok(Math.abs(diff(s.ship,interim)+0.072)<1e-10)
})
test('A08 | Starting a fresh patrol discards prior state, queue and cooldown',()=>{
  const a=newGame(), b=newGame()
  for(let i=0;i<60;i++)step(a,{...idle,fire:true,pulse:i===2})
  assert.notDeepEqual(a,b)
  assert.deepEqual(b,newGame())
  assert.deepEqual([b.hull,b.charge,b.wave,b.tick,b.chain,b.points,b.broken,b.cooldown],[4,true,0,0,0,0,0,0])
})
