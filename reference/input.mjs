import {newGame,step,waves,multiplier,dt} from './orbit.mjs'
import {renderer} from './art.mjs'

const el=id=>document.getElementById(id),sky=el('sky'),world=el('world'),guide=el('guide')
const painter=renderer(sky),portrait=matchMedia('(max-aspect-ratio:9/10)'),still=matchMedia('(prefers-reduced-motion: reduce)')
const keys=new Set()
const scoreKey='cinderfruit.best'
let state=null,span=0,previous=0,clock=0,screenDirty=true,aiming=null,pid=null,pendingPulse=false,particles=[]
let sfx=false,context=null,bestScore=0,canSave=true
try{
  const raw=localStorage.getItem(scoreKey)
  if(raw!==null){
    if(!/^(0|[1-9]\d{0,5})$/.test(raw))throw Error('Score format')
    bestScore=Number(raw)
  }
}catch(e){
  if(e.name!=='SecurityError'&&e.message!=='Score format')throw e
  canSave=false
}
function best(){
  el('best').textContent=bestScore?'Best '+String(bestScore).padStart(6,'0'):'Three waves · 1P'
}
function soundToggle(){
  if(!context)context=new AudioContext()
  sfx=!sfx
  if(sfx)context.resume()
  el('audio').setAttribute('aria-pressed',String(sfx))
  if(sfx)effect('hit')
}
function effect(kind){
  if(!sfx)return
  const [hz,end,duration,level]={
    fire:[740,130,.075,.025],pulse:[185,32,.42,.095],hit:[380,130,.06,.053],
    shatter:[190,50,.14,.054],impact:[100,24,.32,.1],wave:[380,840,.22,.038]
  }[kind]
  const osc=context.createOscillator(),amp=context.createGain(),t=context.currentTime
  osc.type=kind==='impact'?'sawtooth':'triangle'
  osc.frequency.setValueAtTime(hz,t)
  osc.frequency.exponentialRampToValueAtTime(end,t+duration)
  amp.gain.setValueAtTime(.0001,t)
  amp.gain.linearRampToValueAtTime(level,t+.005)
  amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
  osc.connect(amp);amp.connect(context.destination)
  osc.start(t);osc.stop(t+duration+.01)
}
function clearControl(){
  keys.clear();aiming=null;pid=null;pendingPulse=false
}
function hud(){
  el('score').textContent=String(state.points).padStart(6,'0')
  el('streak').textContent=state.chain>=5?'×'+multiplier(state.chain):''
  el('wave').textContent='Wave 0'+(state.wave+1)+' / 0'+waves.length
  el('progress').firstElementChild.style.width=(100*state.next/state.queue.length)+'%'
  Array.from(el('shields').children).forEach((s,i)=>s.classList.toggle('empty',i>=state.hull))
  el('shields').setAttribute('aria-label',state.hull+' shields remaining')
  el('pulse').disabled=!state.charge||!!state.transition||state.phase!=='playing'
  el('pulse-text').textContent=state.charge&&!state.transition?'Pulse':'Recharging'
  el('between').hidden=!state.transition||state.phase!=='playing'
  if(state.transition)el('between').textContent='Wave '+(state.wave+1)+' clear!'
}
function mode(active){
  world.className=active?'play':'home'
  for(const id of ['stats','deck','pause'])el(id).hidden=!active
  el('end').hidden=true;el('between').hidden=true
  painter.resize()
  screenDirty=true
}
function play(){
  clearControl();particles=[];span=0;clock=0
  state=newGame()
  mode(true);hud()
}
function stopPanel(){
  clearControl()
  const paused=state.phase==='paused'
  el('pause').hidden=true
  if(!paused&&bestScore<state.points){
    bestScore=state.points;best()
    if(canSave)try{localStorage.setItem(scoreKey,String(bestScore))}
    catch(e){if(!['SecurityError','QuotaExceededError'].includes(e.name))throw e;canSave=false}
  }
  el('end-title').textContent=paused?'Patrol paused':state.phase==='won'?'Orbit secured!':'Planet lost'
  el('end-kicker').textContent=paused?'Wave '+(state.wave+1)+' / 3':state.phase==='won'?'All three waves clear':'Out of shields'
  el('summary').textContent=state.points.toLocaleString('en-US')+' points · '+state.broken+(state.broken===1?' target cleared':' targets cleared')
  el('again').textContent=paused?'Resume patrol':'Fly again'
  el('end').hidden=false
  hud()
  el('again').focus({preventScroll:true})
}
function pause(){
  if(state?.phase!=='playing')return
  state.phase='paused';stopPanel()
}
function resume(){
  if(state?.phase!=='paused')return
  clearControl();span=0;state.phase='playing'
  el('end').hidden=true;el('pause').hidden=false
  hud()
}
function showTitle(){
  state=null;clearControl();particles=[];mode(false);best()
  el('begin').focus({preventScroll:true})
}
el('audio').onclick=soundToggle
el('pause').onclick=pause
el('begin').onclick=play
el('again').onclick=()=>state.phase==='paused'?resume():play()
el('home').onclick=showTitle
el('pulse').onclick=()=>{if(state?.phase==='playing'&&state.charge)pendingPulse=true}
el('info').onclick=()=>{pause();guide.showModal()}
el('dismiss').onclick=()=>guide.close()
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('blur',pause)
function point(e){
  if(state?.phase!=='playing')return
  if(pid!==null&&e.pointerId!==pid)return
  if(e.pointerType!=='mouse'&&pid===null)return
  const a=painter.aimAt(e)
  if(a!==null)aiming=a
}
sky.onpointerdown=e=>{
  if(state?.phase!=='playing'||pid!==null||e.button!==0)return
  pid=e.pointerId
  sky.setPointerCapture(pid)
  point(e)
  if(!state.cooldown)keys.add('tap')
}
sky.onpointermove=point
sky.onpointerup=sky.onpointercancel=sky.onlostpointercapture=e=>{if(e.pointerId===pid)pid=null}
window.addEventListener('keydown',e=>{
  if(guide.open||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='KeyM'&&!e.repeat){soundToggle();return}
  if(!state){
    if(e.code==='Enter'&&!e.repeat&&(!e.target.closest('button')||e.target===el('begin'))){
      e.preventDefault();play()
    }
    return
  }
  if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat){
    if(state.phase==='paused')resume()
    else pause()
    e.preventDefault()
    return
  }
  if(state.phase!=='playing'||!['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyE'].includes(e.code))return
  e.preventDefault()
  if(e.code==='KeyE'){if(!e.repeat)pendingPulse=true;return}
  if(e.code!=='Space')aiming=null
  keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
function update(){
  const right=keys.has('ArrowRight')||keys.has('KeyD')
  const left=keys.has('ArrowLeft')||keys.has('KeyA')
  const feed={turn:Number(right)-Number(left),aim:aiming,fire:pid!==null||keys.has('Space')||keys.has('tap'),pulse:pendingPulse}
  const events=step(state,feed)
  pendingPulse=false;keys.delete('tap')
  for(const e of events){
    effect(e.kind)
    if(['shatter','impact','hit'].includes(e.kind))particles.push({...e,life:1})
  }
  particles=particles.filter(p=>(p.life-=dt*2.4)>0)
  if(state.phase!=='playing')stopPanel()
  else if(events.length||state.tick%5===0||state.transition===102)hud()
}
function animate(now){
  const delta=Math.min(.10,(now-previous)/1000)
  previous=now
  if(!screenDirty&&(document.hidden||guide.open||(state===null?still.matches:state.phase!=='playing'))){
    requestAnimationFrame(animate)
    return
  }
  screenDirty=false
  if(state===null){
    if(!still.matches&&!guide.open)clock+=delta
    painter.cover(clock,portrait.matches)
  }else{
    if(state.phase==='playing'){
      span+=delta
      while(span>=dt&&state.phase==='playing'){update();span-=dt}
    }
    painter.draw(state,particles,aiming,state.age*dt)
  }
  requestAnimationFrame(animate)
}
best()
new ResizeObserver(()=>{painter.resize();screenDirty=true}).observe(sky)
requestAnimationFrame(animate)
