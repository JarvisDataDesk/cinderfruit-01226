import {TAU,ring,edge,location,clamp} from './orbit.mjs'

const ivory='#fff2cd',hot='#ff8037',light='#ffdc63',glow='#82f7e9',navy='#0b1833'
const colour={basalt:['#fee0a6','#d79377','#ae5f69','#743558','#3b2851'],steel:['#d3f9ff','#739abf','#6172a0','#3f4480','#282b52'],prism:['#f7ccff','#df7ee4','#b853be','#773490','#541e6a'],chip:['#ffc3ef','#e488d8','#aa56bd','#733e92','#4b276a']}
function seed(n){
  return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}
}
function disc(g,x,y,r,fill){
  g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=fill;g.fill()
}
function arc(g,x,y,r,start,end,stroke,lw=1){
  g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()
}
function shape(g,c,p){
  g.beginPath();g.moveTo(...p[0])
  for(let i=1;i<p.length;i++)g.lineTo(...p[i])
  g.closePath();g.fillStyle=c;g.fill()
}
function stroke(g,x,y,u,v,c,w=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function haze(g,x,y,r,a,b){
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,a);grad.addColorStop(1,b)
  disc(g,x,y,r,grad)
}
function star(g,x,y,r,c){
  shape(g,c,[[x-r,y],[x-r*.16,y-r*.18],[x,y-r*1.42],[x+r*.19,y-r*.18],[x+r,y],[x+r*.18,y+r*.24],[x,y+r*1.44],[x-r*.16,y+r*.18]])
}
function texture(w,h){
  const canvas=document.createElement('canvas')
  canvas.width=Math.ceil(w);canvas.height=Math.ceil(h)
  return canvas
}
function cosmos(w,h,dpr){
  const bg=texture(w*dpr,h*dpr),g=bg.getContext('2d'),rnd=seed(9827)
  g.scale(dpr,dpr)
  const sky=g.createLinearGradient(.23*w,0,w,h)
  sky.addColorStop(0,'#091735');sky.addColorStop(.58,'#14274a');sky.addColorStop(1,'#101632')
  g.fillStyle=sky;g.fillRect(0,0,w,h)
  const m=Math.min(w,h)
  haze(g,.74*w,.41*h,.8*m,'#24497eb5','#2c427900')
  haze(g,.95*w,.73*h,.65*m,'#57317177','#50376a00')
  haze(g,.22*w,.86*h,.47*m,'#1a536f55','#14397200')
  for(let i=0;i<w*h/1150;i++){
    const x=rnd()*w,y=rnd()*h,r=.32+Math.pow(rnd(),5)*1.55
    g.globalAlpha=.22+rnd()*.69
    const c=[ivory,'#9cccfb','#ffe7b5','#c5e5ff'][i%4]
    if(i%23===0){star(g,x,y,r*3.4,c);haze(g,x,y,r*8,'#b2e1ff5c','#65baff00')}
    else disc(g,x,y,r,c)
  }
  g.globalAlpha=1
  for(let i=0;i<6;i++){
    const x=rnd()*w,y=rnd()*h
    stroke(g,x,y,x+31,y-14,'#9cd6ee44',1)
    disc(g,x,y,1.25,ivory)
  }
  for(let i=0;i<w*h/13;i++){
    g.fillStyle=i%2?'#b0caff0d':'#04031317'
    g.fillRect(rnd()*w,rnd()*h,1,1)
  }
  return bg
}
function orange(){
  const fruit=texture(760,760),g=fruit.getContext('2d'),rnd=seed(814)
  g.translate(380,380)
  g.save()
  g.beginPath();g.arc(0,0,286,0,TAU);g.clip()
  const core=g.createRadialGradient(-112,-145,18,-43,-88,386)
  core.addColorStop(0,'#ffdf65');core.addColorStop(.48,'#ff9c29')
  core.addColorStop(.77,'#ff6723');core.addColorStop(.96,'#d53a2a');core.addColorStop(1,'#953351')
  g.fillStyle=core;g.fillRect(-300,-300,600,600)
  for(let i=0;i<2480;i++){
    const x=rnd()*580-290,y=rnd()*580-290,k=rnd()*4+.9
    disc(g,x,y,k,rnd()<.4?'#fffaaf3b':'#ad332e27')
    if(i%5===0)disc(g,x+1,y+k*.32,k*.84,'#ffd86044')
  }
  g.beginPath();g.moveTo(98,-300)
  g.bezierCurveTo(331,-64,6,270,-269,152);g.lineTo(-290,300);g.lineTo(310,300);g.lineTo(310,-300)
  g.fillStyle='#be2f3038';g.fill()
  arc(g,0,0,269,3.45,4.08,'#fff79088',8)
  arc(g,0,0,269,4.14,4.27,'#fffab98c',8)
  arc(g,0,0,278,.49,1.49,'#f95328b0',10)
  g.restore()
  arc(g,0,0,285,0,TAU,'#ffca57',4)
  g.save();g.rotate(-.27)
  g.beginPath();g.ellipse(2,-240,45,13,0,0,TAU);g.fillStyle='#a04a1d8c';g.fill()
  g.beginPath();g.moveTo(-8,-237);g.bezierCurveTo(8,-281,1,-329,-30,-362)
  g.strokeStyle='#8c4322';g.lineWidth=20;g.stroke()
  g.lineWidth=10;g.strokeStyle='#cb6f29';g.stroke()
  for(const [scale,rotation] of [[1,0],[-.68,-.44]]){
    g.save();g.translate(-3,-297);g.rotate(rotation);g.scale(scale,Math.abs(scale))
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(43,-75,150,-67,218,-12)
    g.bezierCurveTo(133,2,90,100,0,0);g.fillStyle='#51c688';g.fill()
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(56,-16,127,-14,218,-12)
    g.bezierCurveTo(146,19,85,87,0,0);g.fillStyle='#25916e';g.fill()
    g.beginPath();g.moveTo(1,0);g.bezierCurveTo(49,-13,101,-12,164,-13)
    g.strokeStyle='#b9e58b';g.lineWidth=4;g.stroke()
    stroke(g,71,-10,107,-34,'#b9e58b',4);stroke(g,52,-6,97,16,'#b9e58b',4)
    g.restore()
  }
  g.restore()
  return fruit
}
function planet(g,sprite,r){
  haze(g,0,0,r*1.72,'#ff613274','#fa4e5100')
  const w=r*760/286
  g.drawImage(sprite,-w/2,-w/2,w,w)
}
function ellipse(g,r,tilt,from,to,col,width){
  g.save();g.rotate(tilt)
  g.beginPath();g.ellipse(0,0,r,r*.28,0,from,to)
  g.strokeStyle=col;g.lineWidth=width;g.stroke()
  g.restore()
}
function ship(g,x,y,a,k,time,firing=true){
  g.save();g.translate(x,y);g.rotate(a);g.scale(k,k)
  const fuel=19+3*Math.sin(time*22)+(firing?10:0)
  haze(g,-12,0,30,'#32e6e9ab','#27ddeb00')
  shape(g,'#3bcadf',[[-9,-5],[-fuel,0],[-9,5]])
  shape(g,'#cbfff4',[[-11,-3],[-fuel*.72,0],[-11,3]])
  for(const sign of [-1,1]){
    g.save();g.scale(1,sign)
    shape(g,navy,[[10,3],[-4,18],[-15,19],[-13,1]])
    shape(g,'#26a5ae',[[9,3],[-5,16],[-14,18],[-9,2]])
    shape(g,'#8eebdd',[[8,3],[-6,13],[-12,15],[-8,4]])
    shape(g,hot,[[-5,5],[-10,15],[-12,15],[-8,4]])
    g.restore()
  }
  shape(g,navy,[[24,0],[-1,-10],[-14,-8],[-15,8],[-1,10]])
  shape(g,ivory,[[22,0],[0,-8],[-12,-7],[-12,7],[0,8]])
  shape(g,'#96bfc8',[[22,0],[-10,0],[-12,7],[0,8]])
  shape(g,hot,[[22,0],[10,-4],[10,4]])
  shape(g,'#112c46',[[8,0],[-2,-5],[-7,-4],[-7,4],[-2,5]])
  shape(g,'#5cbdec',[[6,-.5],[-2,-4],[-5,-2],[-3,0]])
  stroke(g,-12,-7,-12,7,'#1e696e',3)
  g.restore()
}
function rock(g,x,y,size,id,kind,t,hit=0,hp=1){
  const cp=colour[kind],rnd=seed(1402+id*554)
  g.save();g.translate(x,y);g.rotate(t*(id%2?1:-1)*.56+id)
  if(kind==='prism'||kind==='chip')haze(g,0,0,size*2,'#ee4dec89','#f542de00')
  const n=kind==='prism'?6:9
  const pts=Array.from({length:n},(_,i)=>{
    const a=i*TAU/n,r=size*(.8+rnd()*.32)
    return [r*Math.cos(a),r*Math.sin(a)]
  })
  shape(g,cp[3],pts)
  g.strokeStyle=hit?'#ffffff':cp[0];g.lineWidth=Math.max(1,size*.077);g.stroke()
  for(let i=0;i<n;i++){
    const f=i*TAU/n
    shape(g,cp[clamp(Math.round(2+Math.cos(f-.4)+Math.sin(f)+rnd()-.5),0,4)],
      [pts[i],pts[(i+1)%n],[-size*.22,-size*.19]])
  }
  if(kind==='prism'||kind==='chip'){
    const r=size*.56
    shape(g,cp[0],[[0,-r],[.63*r,0],[0,r],[-.63*r,0]])
    shape(g,cp[2],[[0,-r*.61],[r*.32,0],[0,.48*r],[-r*.32,0]])
  }else if(kind==='steel'){
    for(let i=0;i<hp;i++)arc(g,0,0,size*(1.19+.17*i),0,TAU,'#97e3ff',1.8)
  }else{
    disc(g,size*.26,-size*.24,size*.14,cp[3])
    disc(g,-size*.39,size*.28,size*.18,cp[4]+'ae')
  }
  if(hit)disc(g,0,0,size,'#fff8e9aa')
  g.restore()
}
export function renderer(canvas){
  const g=canvas.getContext('2d',{alpha:false}),fruit=orange()
  let w,h,dpr,bg,k,cx,cy
  function resize(){
    const b=canvas.getBoundingClientRect()
    if(!b.width||!b.height)return
    w=b.width;h=b.height;dpr=clamp(window.devicePixelRatio,1,2)
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    bg=cosmos(w,h,dpr)
    cx=w*.5;cy=h*.5
    k=Math.min(w,h)/630
  }
  function start(t){
    g.setTransform(dpr,0,0,dpr,0,0)
    g.drawImage(bg,0,0,w,h)
    for(let i=1;i<16;i++){
      g.globalAlpha=.44+.46*Math.sin(i*31+t*1.8)
      star(g,w*((i*131)%97)/98,h*((i*49)%73)/74,1.35+i%4,ivory)
    }
    g.globalAlpha=1
  }
  function cover(t,vertical){
    start(t)
    const radius=vertical?Math.min(.206*w,.102*h):Math.min(.159*w,.257*h)
    g.save()
    g.translate(w*(vertical?.5:.728),h*(vertical?.267:.49))
    g.scale(radius/130,radius/130)
    g.rotate(-.05)
    for(const [r,tilt] of [[243,-.44],[231,-.44],[355,.78]]){
      ellipse(g,r,tilt,Math.PI,TAU,'#7ae9d570',1.45)
    }
    arc(g,0,0,184,.3,2.56,'#accbd846',1)
    arc(g,0,0,184,3.33,5.65,'#accbd846',1)
    arc(g,0,0,274,-1.78,.32,'#accbd832',1)
    g.save();g.rotate(.058*Math.sin(t*.57)+.035)
    planet(g,fruit,130);g.restore()
    ellipse(g,243,-.44,0,Math.PI,'#ffeba1',3.4)
    ellipse(g,231,-.44,0,Math.PI,'#fbc76699',1.45)
    ellipse(g,355,.78,0,Math.PI,'#8be9df9e',1.55)
    for(let i=0;i<12;i++){
      const a=i*TAU/12+.17
      const p=location(a,184)
      if(i%3===1)star(g,p.x,p.y,i%2===0?8:5,i%2?glow:light)
      else disc(g,p.x,p.y,1.95,'#e8f5dc')
    }
    rock(g,151,-159+3*Math.sin(t*.68),27,23,'prism',.36*t)
    rock(g,-200,60+3*Math.sin(t),22,32,'basalt',.48*t)
    rock(g,232,90,20,14,'basalt',.32*t)
    rock(g,197,128,9,34,'chip',.55*t)
    rock(g,-163,-104,13,37,'basalt',.37*t)
    const angle=.84+.085*Math.cos(t*.73),p=location(angle,170)
    g.save();g.translate(p.x,p.y);g.rotate(-.77)
    for(let i=-1;i<2;i++)stroke(g,-58,9*i,-166-Math.cos(t*2.3+i)*27,9*i,i?'#69ffdc99':'#bffff8bb',i?2:4)
    g.restore();ship(g,p.x,p.y,-.77,2.47,t)
    g.restore()
  }
  function draw(s,fx,pointer,t){
    start(t)
    g.save()
    const tremor=fx.reduce((q,p)=>p.kind==='impact'?Math.max(q,p.life*4):q,0)
    g.translate(cx+tremor*Math.sin(t*58),cy+tremor*Math.cos(t*88));g.scale(k,k)
    haze(g,0,0,318,'#1324470a','#10234d48')
    for(const r of [ring,151,218,edge]){
      g.setLineDash(r===edge?[]:[2,7])
      arc(g,0,0,r,0,TAU,r===edge?'#80b9ce5c':'#9ddbdd48',1.1)
    }
    g.setLineDash([])
    for(let i=0;i<72;i++){
      const a=i*TAU/72,d=i%6===0
      const u=location(a,edge+3),v=location(a,edge+(d?13:6))
      stroke(g,u.x,u.y,v.x,v.y,d?'#e3f5dc8c':'#bce1df46',d?2:1)
    }
    if(!s.transition)for(let i=s.next;i<s.queue.length&&s.queue[i].frame-s.tick<=43;i++){
      const r=s.queue[i],p=location(r.angle,edge)
      const a=1-(r.frame-s.tick)/43
      arc(g,0,0,edge,r.angle-.14,r.angle+.14,'#ffbb6d',2)
      arc(g,p.x,p.y,4+12*(1-a),0,TAU,'#ffaa75',2)
    }
    for(let i=0;i<4;i++)arc(g,0,0,impactRadius,-Math.PI/2+i*TAU/4+.07,(i+1)*TAU/4-Math.PI/2-.07,i<s.hull?glow:'#fc5d6d47',2.7)
    planet(g,fruit,40)
    const a=s.ship
    const pos=location(a,ring),end=location(a,edge+10)
    g.setLineDash([3,7]);stroke(g,pos.x,pos.y,end.x,end.y,'#86eee58b',1.5);g.setLineDash([])
    const guide=location(pointer??a,edge+13)
    g.save();g.translate(guide.x,guide.y);g.rotate(pointer??a)
    shape(g,glow,[[-5,0],[6,-6],[6,6]]);g.restore()
    ship(g,pos.x,pos.y,a,.93,t,s.cooldown>5)
    if(s.burst){
      arc(g,0,0,s.burst*9,0,TAU,'#c9fff9',3.2)
      arc(g,0,0,s.burst*9,0,TAU,'#46eadd47',13)
    }
    for(const r of s.rocks){
      const p=location(r.angle,r.r),q=location(r.angle-r.drift*.25,r.r+r.radius*2.6)
      stroke(g,p.x,p.y,q.x,q.y,(r.r<125?'#ff615176':colour[r.kind][1]+'4f'),r.radius*.65)
      if(r.r<125)arc(g,0,0,impactRadius,r.angle-.29,r.angle+.29,'#fe7043',5)
      rock(g,p.x,p.y,r.radius,r.id,r.kind,t,r.hit,r.hp)
    }
    for(const p of s.shots){
      const a=location(p.angle,p.r-12),b=location(p.angle,p.r)
      stroke(g,a.x,a.y,b.x,b.y,glow,4)
      haze(g,b.x,b.y,14,'#6afffca1','#7efdec00')
      disc(g,b.x,b.y,3.6,'#efffd8')
    }
    for(const p of fx){
      const age=1-p.life,c=p.kind==='impact'?'#ff7252':p.kind==='hit'?glow:colour[p.material][0]
      g.globalAlpha=Math.min(1,p.life*2)
      arc(g,p.x,p.y,5+age*31,0,TAU,c,1.5)
      for(let i=0;i<11;i++){
        const theta=i*2.43
        const r=(5+age*54)*(.42+(i%4)*.22)
        disc(g,p.x+Math.cos(theta)*r,p.y+Math.sin(theta)*r,2.9*p.life,c)
      }
      if(p.points){
        g.textAlign='center';g.font='bold 16px Arial';g.fillStyle=ivory
        g.fillText('+'+p.points,clamp(p.x,-267,267),p.y-15-23*age)
      }
    }
    g.globalAlpha=1
    g.restore()
  }
  function aimAt(e){
    const b=canvas.getBoundingClientRect(),x=e.clientX-b.left-cx,y=e.clientY-b.top-cy
    return Math.hypot(x,y)>33*k?Math.atan2(y,x):null
  }
  resize()
  return {resize,cover,draw,aimAt}
}
