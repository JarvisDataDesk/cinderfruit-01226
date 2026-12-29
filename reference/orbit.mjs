export const TAU=2*Math.PI,dt=1/60
export const ring=76,impactRadius=59,edge=280,bulletSpeed=450,turnRate=4.32
export const waves=[
  {label:'First light',count:11,spacing:78,speed:42,drift:.026},
  {label:'Twin tails',count:15,spacing:65,speed:47,drift:.068},
  {label:'Sunfall',count:19,spacing:52,speed:54,drift:.104}
]
export const rockTypes={
  basalt:{hp:1,radius:16,points:100},
  steel:{hp:2,radius:20,points:175},
  prism:{hp:1,radius:19,points:125},
  chip:{hp:1,radius:10,points:75}
}
export const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
export const diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
export const location=(angle,r)=>({x:r*Math.cos(angle),y:r*Math.sin(angle)})
export const multiplier=streak=>1+Math.min(2,Math.floor(streak/5))
export function schedule(index){
  const w=waves[index]
  return Array.from({length:w.count},(_,i)=>{
    const angle=-Math.PI/2+i*(2.13+index*.19)+.57*Math.sin(i*2.89)+index*.62
    const kind=i>=2&&i%5===2?'steel':index>0&&i%4===1?'prism':'basalt'
    return {frame:54+i*w.spacing,angle,kind,speed:w.speed+(i%3-1)*4,drift:(i%2?1:-1)*w.drift}
  })
}
export function target(id,spec,distance=edge){
  const {hp,radius}=rockTypes[spec.kind]
  return {id,kind:spec.kind,angle:spec.angle,r:distance,speed:spec.speed,drift:spec.drift,hp,radius,hit:0}
}
export function newGame(){
  return {phase:'playing',wave:0,tick:0,chain:0,points:0,broken:0,hull:4,ship:-Math.PI/2,
    charge:true,shots:[],rocks:[],cooldown:0,burst:0,pulseHits:[],queue:schedule(0),next:0,serial:0,age:0,transition:0}
}
export function lead(rock){
  const seconds=Math.max(0,(rock.r-ring)/(bulletSpeed+rock.speed))
  return rock.angle+rock.drift*seconds
}
function aim(s){
  let angle=s.ship,closest=.135
  for(const r of s.rocks){
    const a=lead(r),gap=Math.abs(diff(a,s.ship))
    if(gap<closest){closest=gap;angle=a}
  }
  return angle
}
function shatter(s,r,events,children,pulsed){
  const points=rockTypes[r.kind].points*multiplier(s.chain)
  s.points+=points
  s.chain++
  s.broken++
  events.push({kind:'shatter',...location(r.angle,r.r),material:r.kind,points})
  if(r.kind==='prism'&&!pulsed){
    for(const sign of [-1,1]){
      const shard={kind:'chip',angle:r.angle+.115*sign,speed:r.speed*.88,drift:sign*.158}
      children.push(target(++s.serial,shard,r.r+12))
    }
  }
}
export function step(s,input){
  const events=[]
  if(s.phase!=='playing')return events
  s.age++
  const turning=clamp(input.turn,-1,1)
  if(turning!==0)s.ship=diff(s.ship+turning*turnRate*dt,0)
  else if(input.aim!==null){
    const turn=clamp(diff(input.aim,s.ship),-turnRate*dt*1.6,turnRate*dt*1.6)
    s.ship=diff(s.ship+turn,0)
  }
  if(s.transition){
    if(--s.transition===0){
      s.tick=0;s.next=0;s.charge=true;s.queue=schedule(++s.wave)
      events.push({kind:'wave'})
    }
    return events
  }
  if(s.next<s.queue.length&&s.tick===s.queue[s.next].frame){
    s.rocks.push(target(++s.serial,s.queue[s.next++]))
  }
  s.tick++
  if(input.pulse&&s.charge){
    s.charge=false;s.burst=1;s.pulseHits=[]
    events.push({kind:'pulse'})
  }
  if(s.cooldown>0)s.cooldown--
  if(input.fire&&s.cooldown===0){
    s.cooldown=11
    const a=aim(s)
    s.shots.push({angle:a,r:ring-3})
    events.push({kind:'fire',...location(a,ring+15)})
  }
  const children=[]
  for(const r of s.rocks){
    r.r-=r.speed*dt;r.angle+=r.drift*dt
    if(r.hit>0)r.hit--
  }
  for(const bullet of s.shots){
    bullet.r+=bulletSpeed*dt
    const p=location(bullet.angle,bullet.r)
    let nearest=null,best=Infinity
    for(const r of s.rocks){
      if(r.hp===0||Math.abs(bullet.r-r.r)>r.radius+4)continue
      const q=location(r.angle,r.r)
      const d=(p.x-q.x)**2+(p.y-q.y)**2
      if(d<=(r.radius+4)**2&&d<best){nearest=r;best=d}
    }
    if(!nearest)continue
    bullet.spent=true
    nearest.hit=6
    if(--nearest.hp===0)shatter(s,nearest,events,children,false)
    else events.push({kind:'hit',...p})
  }
  if(s.burst){
    const radius=s.burst*9
    for(const r of s.rocks){
      if(!r.hp||s.pulseHits.includes(r.id)||Math.abs(r.r-radius)>r.radius+5)continue
      s.pulseHits.push(r.id)
      r.hp=0
      shatter(s,r,events,children,true)
    }
    if(++s.burst>36)s.burst=0
  }
  for(const r of s.rocks){
    if(r.hp&&r.r<=impactRadius){
      r.hp=0;s.hull--;s.chain=0
      events.push({kind:'impact',...location(r.angle,impactRadius)})
      if(s.hull===0){s.phase='lost';return events}
    }
  }
  s.rocks=s.rocks.filter(r=>r.hp).concat(children)
  s.shots=s.shots.filter(p=>p.r<edge+24&&!p.spent)
  if(s.next===s.queue.length&&s.rocks.length===0){
    s.shots=[];s.burst=0
    if(s.wave+1===waves.length)s.phase='won'
    else s.transition=102
  }
  return events
}
