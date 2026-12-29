import {strict as assert} from 'node:assert'
import test from 'node:test'
import {waves,dt,newGame,step,target,schedule,diff,lead,multiplier,impactRadius,ring} from './orbit.mjs'

const idle={turn:0,fire:false,aim:null,pulse:false}
function play(ai){
  const s=newGame()
  const phases=[],events={}
  for(let n=0;n<10000&&s.phase==='playing';n++){
    if(!phases.includes(s.wave))phases.push(s.wave)
    for(const e of step(s,ai(s)))events[e.kind]=(events[e.kind]||0)+1
  }
  return {phase:s.phase,hull:s.hull,score:s.points,broken:s.broken,ticks:s.age,phases,events}
}
const pilot=s=>{
  const top=s.rocks.slice().sort((a,b)=>(a.r-impactRadius)/a.speed-(b.r-impactRadius)/b.speed)[0]
  if(!top)return idle
  return {...idle,aim:lead(top),fire:Math.abs(diff(lead(top),s.ship))<.12}
}
test('all 45 original arrivals are timed, numbered and deterministic',()=>{
  const list=waves.flatMap((w,i)=>{
    const rows=schedule(i)
    assert.equal(rows.length,w.count)
    assert.deepEqual(rows,schedule(i))
    assert.ok(rows.every((r,j)=>r.frame===54+j*w.spacing))
    return rows
  })
  assert.equal(list.length,45)
  const prismSlots=waves.map((w,i)=>schedule(i).flatMap((r,j)=>r.kind==='prism'?[j]:[]))
  assert.deepEqual(prismSlots,[[],[1,5,9,13],[1,5,9,13]])
})
test('idle loses, complete aimed run is repeatable with no shields lost',()=>{
  const a=play(()=>idle),b=play(pilot)
  assert.equal(a.hull,0);assert.equal(a.score,0);assert.equal(a.phase,'lost')
  assert.deepEqual(b,play(pilot))
  assert.deepEqual(b.phases,[0,1,2]);assert.equal(b.hull,4)
  assert.equal(b.phase,'won')
  assert.equal(b.broken,45+2*8)
  console.log('Idle',a.ticks,'ticks. Aimed',b.ticks,'ticks,',b.broken,'cleared,',b.score,'points.')
})
test('one pulse per wave passes through a prism and steel without spawning children',()=>{
  const s=newGame()
  s.rocks=['steel','prism'].map((kind,i)=>target(++s.serial,{kind,speed:0,angle:i,drift:0},180))
  step(s,{...idle,pulse:true})
  for(let i=0;i<40;i++)step(s,{...idle,pulse:true})
  assert.equal(s.charge,false);assert.equal(s.burst,0);assert.equal(s.broken,2)
  assert.equal(s.points,300);assert.equal(s.rocks.length,0)
  s.next=s.queue.length
  step(s,idle)
  for(let i=0;i<102;i++)step(s,idle)
  assert.equal(s.wave,1);assert.equal(s.charge,true)
})
test('impact resets multiplier, and the ship turns the short way through zero',()=>{
  assert.deepEqual([0,4,5,9,10,999].map(multiplier),[1,1,2,2,3,3])
  const s=newGame()
  s.rocks=[target(++s.serial,{kind:'basalt',speed:60,angle:0,drift:0},impactRadius+60*dt)]
  s.chain=10;s.ship=Math.PI-.02
  step(s,{...idle,aim:-Math.PI+.02})
  assert.equal(s.hull,3);assert.equal(s.chain,0)
  assert.ok(Math.abs(diff(s.ship,-Math.PI+.02))<1e-8)
})
test('a rock is scored only once even with two simultaneous impacts',()=>{
  const s=newGame()
  s.rocks=[target(++s.serial,{kind:'basalt',speed:0,angle:0,drift:0},ring+25)]
  s.shots=[{angle:0,r:ring+20},{angle:0,r:ring+20}]
  const events=step(s,idle)
  assert.equal(s.points,100);assert.equal(s.broken,1);assert.equal(s.shots.length,1)
  assert.equal(events.filter(e=>e.kind==='shatter').length,1)
})
test('paused and terminal states ignore controls and clock ticks',()=>{
  for(const phase of ['paused','won','lost']){
    const s={...newGame(),phase},before=structuredClone(s)
    assert.deepEqual(step(s,{turn:-1,fire:true,aim:2,pulse:true}),[])
    assert.deepEqual(s,before)
  }
})
