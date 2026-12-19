'use strict';
let modelBytes=null; const rules={"sectors": [[-18, -8], [0, 0], [18, 8]], "capture_seconds": 2.4, "capture_radius": 3.4, "hold_points_per_second": 1, "kill_points": 5, "respawn_seconds": 4, "loot_seconds": 12, "xp_per_level": 60, "storm_delay": 2, "storm_close_seconds": 58, "storm_damage": 14};
const atlas=new Image();atlas.src="./assets/titan-atlas.webp";
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),PI=Math.PI,TAU=2*PI;
const C=['#5af4ff','#ff5463'],AMBER='#ffab51',lootColors=['#59ffaa','#ffbd4c','#c59aff'],lootNames=['Repair','Overdrive','Barrier'];
let W=0,H=0,dpr=1,screen='lobby',dialog='',settings={mode:0,n:3,frame:0,points:80,seconds:180,local:false,sound:true},S,keys=new Set(),touch={x:0,z:0,fire:false},overview=false,watch=false;
const modes=['Control','Royale','Skirmish'],models=['Vanguard','Bastion','Strider'],hp0=[135,175,108],speeds=[6.8,5.6,8.1],shots=[15,19,13];
const briefs=['Capture and defend the three sectors.','Stay inside the ring. Last team standing wins.','Hunt rival mechs. Every knockout scores.'];
const sky=$('sky').getContext('2d'),sparks=$('sparks').getContext('2d'),hud=$('overlay').getContext('2d');
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function surface(el,width,height,ratio=1){el.width=Math.round(width*ratio);el.height=Math.round(height*ratio)}
function fit(){
 W=$('screen').clientWidth;H=$('screen').clientHeight;dpr=Math.min(2,window.devicePixelRatio||1,1750/Math.max(W,H));
 for(const k of [hud,sky,sparks]){surface(k.canvas,W,H,dpr);k.setTransform(dpr,0,0,dpr,0,0)}
 fitWorld();drawHangar()
}
function drawHangar(){
 const b=sky,port=W<=H,R=rng(42565),area=port?Math.min(H*.475,W*.89):Math.min(H*.896,W*.69),cx=W*(port?.73:.717),base=H*(port?.494:.867);
 const bot=$('hero');Object.assign(bot.style,{height:area+'px',width:area*.946+'px',left:(cx-area*.473)+'px',top:(base-area*.97)+'px'});
 const x0=cx+area*.125,y0=base-area*.615,r=area*.283;
 const rect=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(x,y,w,h)};
 let grad=b.createLinearGradient(0,0,0,base);['#081425','#22324b','#825458','#ff995c','#e9ad6d'].forEach((c,i)=>grad.addColorStop([0,.26,.51,.76,1][i],c));rect(0,0,W,H,grad);
 for(let i=0;i<185;i++)rect(R()*W,R()*base*.6,R()*1.75,.8,'#fff9');
 grad=b.createRadialGradient(x0,y0,0,x0,y0,area*.81);grad.addColorStop(0,'#ffbf72');grad.addColorStop(.36,'#ff7e396e');grad.addColorStop(1,'#f6762400');rect(0,0,W,base,grad);
 b.save();b.beginPath();b.arc(x0,y0,r,0,TAU);b.clip();grad=b.createLinearGradient(0,y0-r,0,y0+r);grad.addColorStop(0,'#fff2bd');grad.addColorStop(.52,'#ffb75e');grad.addColorStop(1,'#ff6134');
 rect(x0-r,y0-r,2*r,r*1.01,grad);
 for(let j=0;j<12;j++)rect(x0-r,y0+(j/12)*r,2*r,r*(1-j*.056)/12,grad);
 b.restore();
 for(let i=0;i<90;i++){let x=R()*W,y=base*(.24+.52*R());rect(x,y,area*(.05+.26*R()),.2+area*.005*R(),'#ffdcc21c')}
 // Three parallax layers of the industrial district
 for(let k=0;k<3;k++){
 let color=['#593e4fa8','#212a41e8','#101c2e'][k],s=area/750;
 for(let x=0;x<W;){
 let w=(22+R()*62)*s,h=(72+R()*270)*(1-k*.19)*s;
 if(k===1&&Math.abs(x-cx)>area*.36&&R()<.3)h*=1.68;
 let y=base-h;rect(x,y,w,h,color);rect(x+w*.14,y-w*.22,w*.46,w*.25,color);
 rect(x+w*.77,y,Math.max(1,w*.23),h,'#101c2e66');
 if(R()<.59){let l=(14+R()*72)*s;rect(x+w*.32,y-l,1.5,l,color);rect(x+w*.32-1,y-l,3,2,'#ff7c4d')}
 for(let l=y+7*s;l<base;l+=8*s)for(let j=0;j<5;j++)if(R()<.32)rect(x+w*(.06+.159*j),l,w*.082,1.8*s,R()<.65?'#ffbd747e':'#83ecffaa');
 if(k>0&&R()<.39)rect(x+w-3,y+10,2*s,h*.55,'#87e8ff9c');
 x+=w*(.91+R()*.29)
 }
 }
 // Radial steel launch deck
 const deck=base-area*.105;
 rect(0,deck,W,H-deck,'#0c1b2e');
 for(let i=0;i<35;i++)rect(i*W/35,deck+1,W*.02,2,'#9dcddd8a');
 b.save();b.translate(cx,base);b.scale(1,.208);
 for(const [ra,c] of [[.676,'#35455b'],[.647,'#111c31'],[.63,'#2d4660'],[.617,'#7aefff'],[.613,'#132235'],[.59,'#314153'],[.536,'#192a3c'],[.512,'#3d495a'],[.509,'#1e3043']]){
 b.fillStyle=c;b.beginPath();b.arc(0,0,area*ra,0,TAU);b.fill()}
 for(let i=0;i<120;i++){
 b.rotate(TAU/120);rect(.57*area,0,area*(i%5===0?.019:.008),2,'#7b8c9b');
 if(i%10===0){rect(.1*area,0,area*.457,3,'#08111f');rect(.598*area,0,area*.036,area*.05,'#82efff')}
 }
 grad=b.createRadialGradient(0,0,0,0,0,area*.445);
 grad.addColorStop(0,'#050919');grad.addColorStop(.61,'#040b18cd');grad.addColorStop(1,'#040b1800');rect(-area,-area,area*2,area*2,grad);b.restore()
}
function motes(t){
 sparks.clearRect(0,0,W,H);const R=rng(411);
 for(let i=0;i<49;i++){
  let x=W*(.37+.63*R()),y=H*((R()+1-(t*(.00002+R()*.000045))%1)%1);
  sparks.fillStyle=i%3?'#ffad62':'#9beaff';sparks.globalAlpha=.17+.51*Math.pow(Math.cos(t*.001+i),2);
  sparks.fillRect(x+Math.sin(t*.0008+i)*16,y,1+R()*2,1+R()*3)
 }
 sparks.globalAlpha=1
}
function syncUI(){
 for(let [id,opt] of [['modes',settings.mode],['squads',[1,3,5].indexOf(settings.n)]])Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',i===opt));
 $('frameName').textContent=models[settings.frame];$('brief').textContent=briefs[settings.mode];
 $('deploy').firstChild.nodeValue=settings.local?'Deploy P1 + P2 ':'Deploy ';
 $('audioBtn').querySelector('use').setAttribute('href',settings.sound?'#audio':'#mute');
 $('audioBtn').setAttribute('aria-label',settings.sound?'Mute sound':'Enable sound');
 try{localStorage.setItem('mechana-settings-1',JSON.stringify({...settings,local:false}))}catch{}
}
function choose(group,values,selected,disabled=false){
 return '<div class="seg">'+values.map((k,i)=>'<button data-setting="'+group+'" data-id="'+i+'" '+(disabled?'disabled':'')+' aria-pressed="'+(i===selected)+'">'+k+'</button>').join('')+'</div>'
}
function showDialog(which){
 dialog=which;
 $('shade').hidden=!which;
 if(!which)return;
 const title=$('title'),out=$('contents'),s=settings,ok='<button class="go" data-act="done">Done</button>';
 $('close').hidden=which==='end';
 if(which==='settings'){
  title.textContent='Match settings';
  out.innerHTML='<small>Players</small>'+choose('player',['Solo + bots','Local PvP'],+s.local)+'<p>'+(s.local?'Two players on one keyboard. Bots fill each squad.':'Play on Azure. Bots fill both teams.')+'</p><small>Score limit'+(s.mode===1?' • Off in Royale':'')+'</small>'+choose('points',[40,80,120],[40,80,120].indexOf(s.points),s.mode===1)+'<small>Round timer</small>'+choose('seconds',['90 sec','3 min','5 min'],[90,180,300].indexOf(s.seconds))+'<button data-act="watch"><svg><use href="#eye"/></svg>Watch bots</button>'+ok
 }else if(which==='frame'){
  title.textContent='Choose frame';
  out.innerHTML=models.map((name,i)=>'<button class="frame" data-frame="'+i+'" aria-pressed="'+(i===s.frame)+'"><div>'+name+'</div><em>'+hp0[i]+' HP · '+['Balanced','Heavy cannon','Fast scout'][i]+'</em></button>').join('')+'<p>All three frames transform into hovercraft. Drive to reposition, then switch back to fire.</p>'+ok
 }else if(which==='help'){
  title.textContent='How to play';
  out.innerHTML='<p><b>Azure is your team.</b> Drag on the left to move. Hold Fire to lock onto the nearest visible rival. Buildings block shots. Drive trades weapons for speed. Tap Mech to return.</p><p>Dash to dodge. Jump to evade shots. Hold a sector, fight or collect items to earn XP. At level 2, Pulse shields you and hits nearby enemies.</p><p><b>Control</b> — Stand in a sector to capture it. Contested sectors stop scoring. <b>Royale</b> — Stay inside the shrinking amber boundary. No respawns. <b>Skirmish</b> — Knockouts earn five points.</p><p><span style="color:#59ffaa">Green repairs</span> armor. <span style="color:#ffbd4c">Gold boosts</span> damage. <span style="color:#c59aff">Purple shields</span> you. Collect by moving over a pickup.</p><table><tr><th>Keyboard</th><th>Player 1</th><th>Player 2</th></tr>'+['Move,WASD,Arrows','Fire,F or Space,K','Transform,G,L','Dash,H,J','Jump,R,I','Pulse,T,O','Map / Pause,M / Esc,Shared'].map(v=>'<tr><td>'+v.split(',').join('</td><td>')+'</td></tr>').join('')+'</table>'+ok
 }else{
  const end=which==='end',m=S.units[0];title.textContent=end?S.result:'Paused';
  out.innerHTML='<div class="score"><span style="color:'+C[0]+'">AZURE '+S.score[0]+'</span><span style="color:'+C[1]+'">EMBER '+S.score[1]+'</span></div><p>'+modes[s.mode]+' · '+s.n+'v'+s.n+' · '+(watch?'Bot simulation':models[m.frame]+' · Level '+m.level+' · '+m.kills+' KO · '+m.items+' items')+'</p><button class="go" data-act="'+(end?'restart':'resume')+'">'+(end?'Rematch':'Resume')+'</button><button data-act="menu">Match setup</button>'+(end?'':'<div class="seg" style="margin-top:10px"><button data-act="help">Controls</button><button data-act="sound">Sound '+(s.sound?'on':'off')+'</button><button data-act="full">Fullscreen</button></div>')
 }
 $('modal').scrollTop=0;
}

// World coordinates use the Foundry Ward X/Z plane. Rim towers are scenery.
const walls=[],towers=[],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),approach=(x,y,t)=>x+clamp(y-x,-t,t);
function tower(x,z,w,d,h,solid=true){
 const b={x,z,w,d,h,solid};towers.push(b);if(solid)walls.push(b)
}
const rnd=rng(821);
for(const s of [-1,1]){
 for(const d of [-1,1]){
  tower(9*s,8*d,5.6,6,3.1);tower(20*s,2.9*d,4.1,2.5,1.5);tower(3.4*s,14.5*d,4,2,1.1);
  tower(14.6*s,14.9*d,3,2,1.2);tower(24*s,11*d,2.6,4,2.4)
 }
 for(let i=-4;i<=4;i++)tower(35*s,6*i,5,5,4+rnd()*8,false)
}
for(let i=-5;i<=5;i++){
 tower(i*6,-22,5,5,5+rnd()*8,false);
 tower(i*6,24,5,5,1.3+rnd()*2,false)
}
function blocked(x,z,r=.72){
 if(Math.abs(x)>29||Math.abs(z)>17)return true;
 for(const b of walls)if(Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)return true;
 return false
}
function clear(a,b,pad=0){
 const dx=b.x-a.x,dz=b.z-a.z;
 for(const w of walls){
  const rx=w.w*.5+pad,rz=w.d*.5+pad,px=w.x-a.x,pz=w.z-a.z;
  if(Math.abs(px-dx*.5)>rx+Math.abs(dx*.5)||Math.abs(pz-dz*.5)>rz+Math.abs(dz*.5))continue;
  if(Math.abs(dx*pz-dz*px)<=rx*Math.abs(dz)+rz*Math.abs(dx))return false
 }
 return true
}
// Visibility graph routes around the cover with clearance for a mech.
const corners=[];
for(const b of walls)for(const sx of [-1,1])for(const sz of [-1,1]){
 let x=b.x+sx*(b.w/2+1),z=b.z+sz*(b.d/2+1);
 if(!blocked(x,z,.86))corners.push({x,z})
}
const paths=corners.map(a=>corners.map(b=>clear(a,b,.74)?dist(a,b):Infinity));
for(let k=0;k<paths.length;k++)for(let i=0;i<paths.length;i++)for(let j=0;j<paths.length;j++)
 paths[i][j]=Math.min(paths[i][j],paths[i][k]+paths[k][j]);
function waypoint(a,b){
 if(clear(a,b,.72))return b;
 let best=Infinity,point=b,ends=[];
 for(let i=0;i<corners.length;i++)if(clear(corners[i],b,.69))ends.push([i,dist(b,corners[i])]);
 for(let i=0;i<corners.length;i++){
  const c=corners[i],d=dist(a,c);
  if(d<.23||!clear(a,c,.695))continue;
  for(let j=0;j<ends.length;j++){
   let score=d+paths[i][ends[j][0]]+ends[j][1];
   if(score<best){best=score;point=c}
  }
 }
 return point
}
function initMatch(sim){
 watch=sim;overview=sim||settings.local;
 S={units:[],sites:rules.sectors.map(([x,z],i)=>({x,z,i,progress:0,team:-1,busy:false})),
 items:[[-14,0,0],[14,0,0],[0,-9,1],[0,9,1],[-22,7,2],[22,-7,2],[-6,2,2],[6,-2,2],[-17,-13,0],[17,13,0]].map(([x,z,kind])=>({x,z,kind,cd:0})),
 time:0,tick:0,radius:32,score:settings.mode===1?[settings.n,settings.n]:[0,0],shots:0,fx:[],msg:'',msgT:0,result:'',step:0,damage:0,grace:0};
 const n=settings.n;
 for(let team=0;team<2;team++)for(let i=0;i<n;i++){
  const human=!sim&&i===0&&(!team||settings.local)?team+1:0;
  let frame=human===1?settings.frame:(team+i)%3,hp=hp0[frame],x=team?27:-27,z=(i%2?-1:1)*Math.ceil(i/2)*4;
  S.units.push({i,team,human,frame,x,z,base:{x,z},hp,max:hp,xp:0,level:1,kills:0,items:0,dead:0,cd:0,dash:0,burst:0,jump:0,pulse:0,shield:0,boost:0,guard:1.3,drive:false,form:0,face:team?-PI/2:PI/2,goal:{x,z},think:0,stride:0,moving:false,hit:0,aim:null,shot:0,stuck:0})
 }
}
function notice(msg){S.msg=msg;S.msgT=1.7}
function effect(type,p,color,life,data={}){
 if(S.fx.length<145)S.fx.push({type,x:p.x,z:p.z,color,life,age:0,...data})
}
function gain(m,amt){
 m.xp+=amt;
 let lv=Math.min(6,1+Math.floor(m.xp/rules.xp_per_level));
 if(lv>m.level){
  m.max+=14;m.hp=Math.min(m.max,m.hp+35);m.level=lv;
  effect('ring',m,AMBER,.51,{r:2.4});
  if(m.human){notice(lv===2?'LEVEL 2   /   PULSE READY':'LEVEL '+lv+'   /   +14 ARMOR');sfx(530,1170,.19,.055)}
 }
}
function damage(m,amount,from=null){
 if(m.dead||(from&&(m.guard>0||m.jump>.16||m.burst>.075)))return false;
 m.hp=Math.max(0,m.hp-amount*(from&&m.shield>0?.46:1));m.hit=.105;
 if(m.human)S.damage=.18;
 if(m.hp===0){
  m.dead=settings.mode===1?1e5:rules.respawn_seconds;m.aim=null;
  effect('boom',m,AMBER,.55,{r:2.8});sfx(120,22,.34,.072,'sawtooth');
  if(from){
   from.kills++;if(settings.mode!==1)S.score[from.team]+=rules.kill_points;
   if(from.human)notice('KNOCKOUT   +45 XP');
   gain(from,45)
  }
 }
 return true
}
function nearest(m,range,visible=true){
 let winner=null;
 for(const e of S.units){
  if(e.team===m.team||e.dead)continue;
  const d=dist(m,e);
  if(d<range&&(!visible||clear(m,e))){range=d;winner=e}
 }
 return winner
}
function fireAt(m,e){
 m.cd=(m.frame===1?.44:.32)*(m.human?1:1.17);
 m.shot=.13;
 S.shots++;
 const hit=damage(e,shots[m.frame]*(1+.12*(m.level-1))*(m.boost>0?1.55:1)*(settings.mode===1?.48:1),m);
 if(hit)gain(m,2);
 effect('ray',m,m.boost?AMBER:C[m.team],.128,{tx:e.x,tz:e.z,hit});
 if(m.human||dist(m,S.units[0])<14)sfx(m.boost?510:290,46,.115,m.human?.07:.013,'triangle')
}
function ability(m,key){
 if(!m||m.dead)return;
 let ok=true;
 switch(key){
 case 'shift':m.drive=!m.drive;m.jump=0;break;
 case 'dash':if(m.dash>0)return;m.burst=.2;m.dash=2.8;break;
 case 'jump':if(m.jump>0||m.form>.01||m.drive)return;m.jump=.88;break;
 case 'pulse':
  if(m.level<2){if(m.human)notice('PULSE UNLOCKS AT LEVEL 2');return}
  if(m.pulse>0)return;
  m.pulse=8;m.shield=Math.max(m.shield,3);
  for(const e of S.units)if(e.team!==m.team&&!e.dead&&dist(m,e)<8&&clear(m,e))damage(e,34,m);
  effect('ring',m,'#bca0ff',.5,{r:8});break;
 default:ok=false
 }
 if(ok&&m.human)sfx(key==='shift'?130:390,key==='shift'?(m.drive?640:55):48,.27,.042,'triangle')
}
function move(m,dx,dz,dt){
 let len=Math.hypot(dx,dz);
 if(m.burst>0&&len<.1){dx=Math.sin(m.face);dz=Math.cos(m.face);len=1}
 let v=(m.burst>0?24:speeds[m.frame]*(1+.76*m.form))*dt/Math.max(1,len);
 let x=m.x+dx*v,z=m.z+dz*v;
 m.moving=false;
 if(!blocked(x,m.z)&&x!==m.x){m.x=x;m.moving=true}
 if(!blocked(m.x,z)&&z!==m.z){m.z=z;m.moving=true}
 if(m.moving){
  m.stride+=dt;m.face=Math.atan2(dx,dz);
  if((m.burst>0||m.form>.83)&&S.step%3===0)effect('wake',m,C[m.team],.22,{ang:m.face})
 }
}
function ai(m,e){
 let dest;
 if(settings.mode===0){
  let i=(m.i+1)%S.sites.length;
  dest=S.sites[i];
  if(settings.n===1||m.i>=3){
   const neutral=S.sites.filter(s=>s.team!==m.team||s.busy);
   if(neutral.length)dest=neutral.sort((u,v)=>dist(u,m)-dist(v,m))[0]
  }
 }else dest=nearest(m,100,false)||{x:0,z:0};
 if(e&&dist(m,e)<10&&(settings.mode!==0||dist(m,dest)<6))dest=dist(m,e)<6?{x:m.x,z:m.z}:e;
 if(m.hp<m.max*.49)for(const it of S.items)if(!it.kind&&it.cd<=0&&dist(m,it)<9)dest=it;
 if(settings.mode===1){
  const edge=Math.max(.1,S.radius-2.3),d=Math.hypot(dest.x,dest.z);
  if(d>edge)dest={x:dest.x*edge/d,z:dest.z*edge/d};
  if(blocked(dest.x,dest.z))dest={x:0,z:0}
 }
 m.drive=!e&&dist(m,dest)>9;
 m.goal=waypoint(m,dest);m.think=.158+.016*m.i;
 if(e&&dist(m,e)<7)ability(m,'pulse')
}
const timers=['cd','dash','burst','jump','pulse','shield','boost','guard','think','hit','shot'];
function unit(m,dt){
 if(m.dead>0){
  m.dead=Math.max(0,m.dead-dt);
  if(!m.dead)Object.assign(m,{...m.base,hp:m.max,drive:false,form:0,guard:2,think:0,boost:0,shield:0,burst:0,jump:0,hit:0,shot:0});
  return
 }
 for(const key of timers)m[key]=Math.max(0,m[key]-dt);
 if(settings.mode===1&&Math.hypot(m.x,m.z)>S.radius){damage(m,dt*rules.storm_damage);if(m.dead)return}
 let e=nearest(m,13.5),firing=true;
 if(!m.human){
  if(m.think<=0)ai(m,e);
  const dx=m.goal.x-m.x,dz=m.goal.z-m.z,d=Math.hypot(dx,dz);
  move(m,d>.19?dx/d:0,d>.19?dz/d:0,dt)
 }else{
  let a=m.human===1,dx=+keys.has(a?'KeyD':'ArrowRight')-keys.has(a?'KeyA':'ArrowLeft'),dz=+keys.has(a?'KeyS':'ArrowDown')-keys.has(a?'KeyW':'ArrowUp');
  if(a&&(touch.x||touch.z)){dx=touch.x;dz=touch.z}
  move(m,dx,dz,dt);
  firing=a?(touch.fire||S.grace>0||keys.has('Space')||keys.has('KeyF')):keys.has('KeyK')
 }
 m.form=approach(m.form,+m.drive,dt*1.8);
 if(firing&&m.drive&&m.human){ability(m,'shift')}
 m.aim=e&&clear(m,e)&&dist(m,e)<=13.5?e:null;
 if(m.aim&&firing&&!m.drive&&m.form===0&&m.jump<.2){
  m.face=Math.atan2(e.x-m.x,e.z-m.z);
  if(!m.cd)fireAt(m,e)
 }
 for(const it of S.items)if(it.cd===0&&dist(m,it)<1.64){
  it.cd=rules.loot_seconds;m.items++;
  if(!it.kind)m.hp=Math.min(m.max,m.hp+55);else if(it.kind===1)m.boost=8;else m.shield=7;
  effect('ring',m,lootColors[it.kind],.4,{r:1.85});
  if(m.human){notice(lootNames[it.kind].toUpperCase()+'   +15 XP');sfx(580,1100,.15,.048)}
  gain(m,15)
 }
}
function separate(){
 const list=S.units;
 for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
  let a=list[i],b=list[j];if(a.dead||b.dead)continue;
  let d=dist(a,b);if(d>2.12)continue;
  let len=(2.12-d)*.5,dx=d?(a.x-b.x)/d:1,dz=d?(a.z-b.z)/d:0;
  for(const p of [a,b]){
   const x=p.x+dx*len,z=p.z+dz*len;
   if(!blocked(x,z)){p.x=x;p.z=z}
   len*=-1
  }
 }
}
function capture(dt,award){
 for(const s of S.sites){
  const near=S.units.filter(m=>!m.dead&&dist(s,m)<=rules.capture_radius);
  s.busy=near.some(m=>m.team!==near[0].team);
  if(s.busy)continue;
  if(near.length){
   const team=near[0].team,dest=team?-1:1;
   s.progress=approach(s.progress,dest,dt/rules.capture_seconds);
   if(s.progress===dest&&s.team!==team){
    s.team=team;
    if(near.some(m=>m.human)){notice('SECTOR '+('ABC'[s.i])+'   +32 XP');sfx(420,930,.27,.063)}
    for(const m of near)gain(m,32)
   }else if(s.team===1-team&&s.progress*dest>=0)s.team=-1
  }
  if(s.team>=0&&award){
   S.score[s.team]+=rules.hold_points_per_second;
   for(const m of near)if(m.team===s.team)gain(m,4)
  }
 }
}
function advance(dt){
 if(S.result)return;
 S.time+=dt;S.grace-=dt;S.step++;S.tick+=dt;S.msgT-=dt;S.damage=Math.max(0,S.damage-dt);
 if(settings.mode===1)S.radius=32-30.4*clamp((S.time-rules.storm_delay)/rules.storm_close_seconds,0,1);
 for(const it of S.items)it.cd=Math.max(0,it.cd-dt);
 for(let i=S.fx.length-1;i>=0;i--)if((S.fx[i].age+=dt)>=S.fx[i].life)S.fx.splice(i,1);
 for(let i=0;i<S.units.length;i++)unit(S.units[(i+S.step)%S.units.length],dt);
 separate();
 if(settings.mode===0)capture(dt,S.tick>=1);
 if(S.tick>=1)S.tick--;
 if(settings.mode===1){
  S.score=[0,0];for(const m of S.units)if(!m.dead)S.score[m.team]++;
  if(S.units[0].dead)overview=true
 }
 const [a,b]=S.score;
 if(S.time>=settings.seconds||(settings.mode===1?!a||!b:Math.max(a,b)>=settings.points))S.result=a===b?'Draw':a>b?'Azure wins':'Ember wins'
}

// Orthographic projection shared by WebGL, team indicators and tactical view.
let cx=0,cz=0,pp=1,Yc=0;
function project(x,z,y=0){return [W*.5+(x-cx-.14*y)*pp,Yc+((z-cz)*.78-y*.626)*pp]}
function view(){
 const wide=overview||settings.local||watch;
 let p=S.units[0];
 pp=wide?Math.min(W/64,(H-Math.min(93,H*.19))/30.5):Math.min(W/22,H/18.7,Math.max(W/33,H/35));
 Yc=wide?H*.53:(W<H?H*.445:H*.50);
 // Keep the active mech clear of the joystick and action buttons near the arena edges.
 const dx=Math.max(0,33-W/pp/2,29-W*(W<H?.30:.23)/pp);
 const dz=Math.max(0,20.5-H/pp/.78/2,17-H*(W<H?.21:.14)/pp/.78);
 cx=wide?0:clamp(p.x,-dx,dx);cz=wide?0:clamp(p.z,-dz,dz)
}
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const teamColors=C.map(rgb);
const dims=[2.85,3.2,2.59];
function cityGeometry(){
 const poly=[],rand=rng(1234);
 function quad(a,b,c,d,tint){poly.push([[a,b,c,d],tint])}
 function slab(x,y,z,w,d,c,theta=0){
  const cos=Math.cos(theta),sin=Math.sin(theta);
  const p=(u,v)=>[x+u*w*cos-v*d*sin,y,z+u*w*sin+v*d*cos];
  quad(p(-.5,-.5),p(-.5,.5),p(.5,.5),p(.5,-.5),c)
 }
 function box(x,y,z,w,h,d,top,side='#273a51',front='#1d3047'){
  const a=x-w/2,b=x+w/2,f=z+d/2,t=z-d/2,k=y+h;
  quad([b,y,f],[b,k,f],[b,k,t],[b,y,t],side);
  quad([a,y,f],[b,y,f],[b,k,f],[a,k,f],front);
  slab(x,k,z,w,d,top)
 }
 slab(0,-.27,0,140,160,'#071020');
 for(let i=-7;i<=7;i++)for(let j=-8;j<=7;j++){
  const z=j*8+2,x=i*7;
  if(Math.abs(z)>23||Math.abs(x)>34)box(x,-.25,z,6.4,rand()*2.5+1,7.4,['#152239','#18263a','#1b2b42'][Math.floor(rand()*3)],'#0b1b2c','#0b192a')
 }
 slab(0,-.07,0,60.65,36.6,'#62829b');
 slab(0,-.05,0,60,36,'#29394b');
 for(let i=-29;i<30;i+=2)for(let j=-17;j<18;j+=2)
 slab(i,-.031,j,1.97,1.97,['#334458','#344558','#344659','#33455a'][Math.floor(rand()*4)]);
 slab(0,-.01,0,60,4.38,'#203044');
 for(let s of [-1,1]){
  const team=s<0?'#36d2ea':'#ff5d6b';
  slab(s*27,-.009,0,5.35,36,'#26384c');
  slab(0,-.008,s*13.2,60,2.27,'#28384b');
  slab(0,.009,s*2.04,60,.07,'#657784');
  slab(0,.009,s*17.48,60,.10,'#ffac50');
  slab(s*29.7,0,0,.27,35.9,team);
  for(let i=-5;i<=5;i++){
   slab(s*25,.005,i*3.25,.1,2.2,'#9ba9ac');
   slab(s*29.15,.01,i*3.25,.43,.15,team)
  }
  for(let d of [-1,1]){
   for(let i=0;i<4;i++)slab(s*(26+i*.85),.02,14.65*d,.33,2.65,team,.4*s*d);
   for(let j=0;j<4;j++)slab(s*(8+j*.72),.021,3.56*d,.34,1.58,'#93a5ac');
   for(let i=0;i<3;i++)slab(s*(9+i*1.18),.017,.55*d,.22,1.30,team,.55*d*s);
   slab(s*9,.02,d*4.64,6,.1,'#ffc06e');
   for(let i=0;i<8;i++)slab(s*(6.5+i*.72),.012,d*11.7,.33,.68,'#d9a254',-.41);
   for(let i=0;i<4;i++)slab(s*(17+i*.69),.011,d*1.15,.34,.56,'#9dacb8')
  }
 }
 for(let i=-29;i<30;i+=3)for(let z of [-13.2,0,13.2])slab(i,.003,z,1.36,.085,'#acbdc7');
 for(const b of towers){
  const {x,z,w,d,h}=b;
  if(b.solid){slab(x+.62,.028,z+.54,w+.55,d+.44,'#172334');slab(x+.2,.031,z+.17,w+.45,d+.42,'#101e30')}
 }
 for(let b of towers.slice().sort((a,b)=>a.z-b.z)){
  const {x,z,w,d,h,solid}=b;
  const tint=x<0?'#50eaff':'#ff5b71',roof=solid?'#536a82':'#34445e';
  box(x,.03,z,w,h,d,roof,'#1b2b40','#24334a');
  box(x,h-.05,z,w+.11,.21,d+.12,roof,'#475b70','#192940');
  slab(x,h+.17,z,w-.36,d-.36,'#213349');
  slab(x,h+.18,z,w-.54,d-.54,solid?'#41546d':'#27384e');
  const zh=h+.19;
  box(x+w*.18,zh,z-.09,w*.32,.26,d*.45,solid?'#60738a':'#3e4c67');
  for(let i=0;i<4;i++)slab(x+w*.18,zh+.28,z+(.08*i-.12)*d-.09,w*.22,.06,'#304054');
  slab(x-w*.34,zh+.04,z,.098,d*.6,tint);
  if(d>4){
   box(x-w*.105,zh,z+d*.145,.57,.21,.68,'#698196');
   slab(x-w*.1,zh+.22,z+d*.145,.38,.5,'#213349')
  }
  for(let y=.44;y<h-.16;y+=.75){
   const front=z+d/2+.03;
   for(let j=0;j<5;j++){
    let u=x+w*((j+.5)/5-.5),tw=w*.074;
    quad([u-tw,y,front],[u+tw,y,front],[u+tw,y+.14,front],[u-tw,y+.14,front],solid||rand()>.41?tint:'#111c2b')
   }
  }
  if(!solid){
   box(x-.45,zh,z,.09,1.7,.09,'#66889c');
   slab(x-.45,zh+1.71,z,.18,.18,'#ff5937')
  }
 }
 return poly
}
// Decode the packed, animated Titan asset directly without an external library.
function titanParts(){
 const bytes=modelBytes;if(!bytes)throw Error("Titan model unavailable");const view=new DataView(bytes.buffer);
 const len=view.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+len)));
 function accessor(i){
  const a=doc.accessors[i],b=doc.bufferViews[a.bufferView],count=a.count*({VEC3:3,VEC4:4,SCALAR:1}[a.type]);
  const Type=({5121:Uint8Array,5126:Float32Array,5125:Uint32Array,5123:Uint16Array})[a.componentType];
  return new Type(bytes.buffer,len+28+(b.byteOffset||0)+(a.byteOffset||0),count)
 }
 const parts=doc.meshes.map(mesh=>{
  const p=mesh.primitives[0],at=p.attributes;
  return {p:accessor(at.POSITION),n:accessor(at.NORMAL),c:accessor(at.COLOR_0),ix:accessor(p.indices)}
 });
 const anim=doc.animations[0];
 for(const ch of anim.channels){
  const node=parts[ch.target.node];if(!node)continue;
  node[ch.target.path]=accessor(anim.samplers[ch.sampler].output)
 }
 return parts
}
let glRender=null,background=null,slowFrames=0,arenaGeometry,assetsReady=false,renderScale=1;
function fitWorld(){surface($('world'),W,H,Math.max(.35,Math.min(dpr,1.35)*renderScale))}
function glSetup(canvas,city){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance'});
 if(!gl)return null;
 const vert=`
 attribute vec3 p,n,c;
 uniform vec4 camera,quaternion;
 uniform vec3 translate,scalePart;
 uniform vec4 mech;
 uniform vec2 viewport;
 uniform vec3 tint;
 uniform float flash;
 varying vec3 color;
 vec3 qrot(vec3 v){return v+2.*cross(quaternion.xyz,cross(quaternion.xyz,v)+quaternion.w*v);}
 vec3 turn(vec3 v){return vec3(mech.z*v.x+mech.w*v.z,v.y,mech.z*v.z-mech.w*v.x);}
 void main(){
  vec3 pos=p;
  color=c;
  if(mech.z!=0.||mech.w!=0.){
   pos=turn(qrot(p*scalePart)+translate)+vec3(mech.x,0.,mech.y);
   vec3 N=normalize(turn(qrot(n))+vec3(0.,.000001,0.));
   vec3 base=pow(c,vec3(.455));
   float amber=step(base.g*1.34+.09,base.r);
   base=mix(base,tint*(.43+base.r*.62),amber);
   float light=.72+.44*max(0.,dot(N,normalize(vec3(-.45,.82,.48))));
   vec3 rim=tint*.13*pow(1.-min(1.,abs(dot(N,vec3(0.,.78,.625)))),2.);
   color=base*light+rim+vec3(.045,.054,.074)+flash;
  }
  vec3 v=pos-vec3(camera.x,0.,camera.y);
  gl_Position=vec4((v.x-.14*v.y)*camera.z*viewport.x,camera.w+(.626*v.y-.78*v.z)*camera.z*viewport.y,-(.78*v.y+.626*v.z)/95.,1.);
 }`;
 const frag='precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.);}';
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh)
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const U={};
 for(const key of 'camera quaternion translate scalePart mech viewport tint flash'.split(' '))U[key]=gl.getUniformLocation(program,key);
 const slots=['p','n','c'].map(name=>gl.getAttribLocation(program,name));
 function upload(v,idx){
  let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
  let e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
  return {b,e,count:idx.length}
 }
 function draw(o){
  gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,o.e);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(slots[i]);gl.vertexAttribPointer(slots[i],3,gl.FLOAT,false,36,12*i)}
  gl.drawElements(gl.TRIANGLES,o.count,gl.UNSIGNED_SHORT,0)
 }
 const vertices=[],indices=[];
 for(const [face,col] of city){
  const i=vertices.length/9,tint=rgb(col);
  for(const p of face)vertices.push(...p,0,1,0,...tint);
  indices.push(i,i+1,i+2,i+2,i+3,i)
 }
 const arena=upload(new Float32Array(vertices),indices);
 const parts=titanParts().map(o=>{
  const v=new Float32Array(o.p.length*3);
  for(let i=0;i<o.p.length/3;i++)for(let j=0;j<3;j++){
   v[9*i+j]=o.p[3*i+j];v[9*i+j+3]=o.n[i*3+j];v[9*i+j+6]=o.c[4*i+j]/255
  }
  return {...o,...upload(v,o.ix)}
 });
 function frame(m){
  if(m.form>0)return 1.36*(1-m.form);
  if(m.jump>0)return 13.69+(1-m.jump/.88)*1.62;
  if(m.burst>0)return 25.50+(.20-m.burst)*2.37;
  if(m.moving)return 7.72+m.stride%.47619;
  return 1.40
 }
 return ()=>{
  gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.029,.062,.13,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform4f(U.camera,cx,cz,pp,1-2*Yc/H);gl.uniform2f(U.viewport,2/W,2/H);
  gl.uniform4f(U.mech,0,0,0,0);draw(arena);
  for(const m of S.units){
   if(m.dead)continue;
   const [x,y]=project(m.x,m.z);
   if(x<-4*pp||y<-4*pp||x>W+4*pp||y>H+5*pp)continue;
   const f=Math.round(frame(m)*30),i=f*3,j=f*4,k=dims[m.frame];
   gl.uniform4f(U.mech,m.x,m.z,Math.cos(m.face),Math.sin(m.face));
   gl.uniform3fv(U.tint,m.human===1?[1,.53,.15]:teamColors[m.team]);
   gl.uniform1f(U.flash,m.hit*.34/.105);
   for(const part of parts){
    if(part.scale[i]<.001)continue;
    const a=part.scale,b=part.translation,q=part.rotation;
    gl.uniform3f(U.scalePart,a[i]*k,a[i+1]*k,a[i+2]*k);
    gl.uniform3f(U.translate,b[i]*k,b[i+1]*k,b[i+2]*k);
    gl.uniform4f(U.quaternion,q[j],q[j+1],q[j+2],q[j+3]);
    draw(part)
   }
  }
 }
}
function initRenderer(){
 const city=arenaGeometry=cityGeometry();
 $('graphics').textContent='WebGL 3D';
 try{if(modelBytes)glRender=glSetup($('world'),city)}catch(error){console.warn('Using compatible renderer',error)}
 $('world').addEventListener('webglcontextlost',e=>{e.preventDefault();setupCompat(city)});
 if(!glRender)setupCompat(city)
}
// Compatibility path for browsers without graphics acceleration.
function checkPerformance(elapsed){
 // Avoid getting stuck in slow motion with software-only WebGL.
 if(!glRender||S.time<.45)return;
 slowFrames=clamp(slowFrames+(elapsed>.072?1:-2),0,12);
 if(slowFrames===12){
  slowFrames=0;
  if(renderScale>.5){
   renderScale=renderScale===1?.70:.48;
   fitWorld();$('graphics').textContent='WebGL 3D · Performance';
  }else if(atlas.naturalWidth)setupCompat(arenaGeometry)
 }
}
function setupCompat(city){
 if(background)return;
 glRender=null;$('world').hidden=true;$('graphics').textContent='Compatibility view';
 const canvas=document.createElement('canvas');background=canvas;
 surface(canvas,3072,2304);
 const ct=canvas.getContext('2d');ct.translate(1536,1152);ct.scale(32,32);
 for(const [points,c] of city){
  ct.beginPath();for(const [x,y,z] of points)ct.lineTo(x-.14*y,z*.78-y*.626);
  ct.closePath();ct.fillStyle=c;ct.fill()
 }
}
function compatUnits(){
 for(const m of S.units.slice().sort((a,b)=>a.z-b.z)){
  if(m.dead)continue;
  const j=m.jump?Math.sin(PI*m.jump/.88):0,k=dims[m.frame],width=pp*k*260/152.5;
  let [x,y]=project(m.x,m.z,k*.24+j*1.22);
  let row=m.form>.8?1:m.form>.57?2:m.form>.34?3:m.form>.06?4:m.moving?5+Math.floor(m.stride*9)%4:0;
  const col=(16+Math.round(m.face/TAU*16))%16;
  if(atlas.naturalWidth)hud.drawImage(atlas,col*120,row*120,120,120,x-width/2,y-width/2,width,width)
 }
}
const h=hud;
function panel(x,y,w,d,c){h.fillStyle=c;h.fillRect(x,y,w,d)}
function label(text,x,y,size=16,c='#f4f8ff',align='center',font='Display'){
 h.font=(font==='Display'?'700 ':'')+size+'px '+font+',sans-serif';h.textAlign=align;h.textBaseline='middle';h.fillStyle=c;
 h.lineWidth=3;h.strokeStyle='#091221cb';h.lineJoin='round';h.strokeText(text,x,y);h.fillText(text,x,y)
}
function ellipse(x,y,r,c,thick=0,height=1,frac=1){
 if(!(r>0))return;
 h.beginPath();h.ellipse(x,y,r,r*height,0,-Math.PI/2,-Math.PI/2+TAU*frac);
 if(thick){h.lineWidth=thick;h.strokeStyle=c;h.stroke()}else{h.fillStyle=c;h.fill()}
}
function line(x,y,u,v,c,w){
 h.beginPath();h.moveTo(x,y);h.lineTo(u,v);h.strokeStyle=c;h.lineWidth=w;h.stroke()
}
function ground(){
 if(settings.mode===0){
  for(const s of S.sites){
   const [x,y]=project(s.x,s.z),col=s.team<0?'#ebf7ff':C[s.team],r=pp*rules.capture_radius;
   ellipse(x,y,r,col+'16',0,.78);
   ellipse(x,y,r,col+'bf',Math.max(2,pp*.09),.78);
   if(s.progress!==0)ellipse(x,y,r*.91,s.progress>0?C[0]:C[1],3,.78,Math.abs(s.progress));
   let by=y-r*.78;ellipse(x,by,clamp(pp*.74,10,16),'#081425');ellipse(x,by,clamp(pp*.74,10,16),col,1.8);
   label(s.busy?'!':'ABC'[s.i],x,by,clamp(pp*.94,15,21),s.busy?AMBER:col);
  }
 }else if(settings.mode===1){
  const [x,y]=project(0,0),r=pp*S.radius;
  h.fillStyle='#ff581f32';h.beginPath();h.rect(0,0,W,H);h.ellipse(x,y,r,r*.78,0,0,TAU);h.fill('evenodd');
  ellipse(x,y,r,'#ff8c39',3,.78)
 }
 for(let a of S.items)if(!a.cd){
  const [x,y]=project(a.x,a.z),col=lootColors[a.kind],r=clamp(pp*.63,6,18);
  ellipse(x,y,r*1.58,col+'42',0,.5);ellipse(x,y,r*1.5,col,1.4,.5);
  const yy=y-r*(.96+Math.sin(S.time*3+a.z)*.27);
  h.save();h.translate(x,yy);h.rotate(PI/4);h.shadowBlur=9;h.shadowColor=col;panel(-r*.78,-r*.78,r*1.56,r*1.56,col);h.restore();
  if(r>=8){const k='#13263a';
   if(a.kind===0){panel(x-r*.47,yy-r*.13,r*.94,r*.26,k);panel(x-r*.13,yy-r*.47,r*.26,r*.94,k)}
   if(a.kind===1){h.beginPath();h.moveTo(x+r*.12,yy-r*.58);h.lineTo(x-r*.34,yy+.1*r);h.lineTo(x,yy);h.lineTo(x-r*.11,yy+.6*r);h.lineTo(x+.35*r,yy-.13*r);h.lineTo(x,yy-.05*r);h.fillStyle=k;h.fill()}
   if(a.kind===2){h.beginPath();h.moveTo(x,yy-r*.46);h.lineTo(x-r*.4,yy-r*.26);h.quadraticCurveTo(x-r*.4,yy+r*.32,x,yy+r*.5);h.quadraticCurveTo(x+r*.4,yy+r*.32,x+r*.4,yy-r*.26);h.fillStyle=k;h.fill()}
  }
 }
 for(const m of S.units)if(!m.dead){
  const [x,y]=project(m.x,m.z),color=C[m.team],r=pp*(m.form>.56?1.84:1.34);
  ellipse(x,y,r,'#0006124d',0,.65);
  ellipse(x,y,r,color+(m.human?'ff':'ab'),m.human?3:1.7,.78);
  if(m.human===1){ellipse(x,y,r+4,'#ffffffa9',1,.78)}
  if(m.human&&m.aim&&!m.aim.dead&&m.form<.1){
   const [u,v]=project(m.aim.x,m.aim.z,.93);h.setLineDash([4,6]);line(x,y,u,v,color+'88',1);h.setLineDash([])
  }
 }
}
function labels(){
 for(const m of S.units){
  if(m.dead)continue;
  const color=C[m.team],size=dims[m.frame];
  const [x,y]=project(m.x,m.z,size*(1.21-.57*m.form)+.48+(m.jump?1.34*Math.sin(m.jump/.88*PI):0));
  const [u,v]=project(m.x,m.z,size*.38);
  if(m.shield>0||m.guard>0){
   const c=m.shield>0?lootColors[2]:color;
   ellipse(u,v,pp*1.8,c+'1a');ellipse(u,v,pp*1.8,c+'94',1.5)
  }
  if(m.boost>0)ellipse(u,v,pp*1.92,AMBER,1.65,.83);
  let w=clamp(pp*2.32,23,60);
  if(!m.human&&m.team&&m===S.units[0].aim){h.setLineDash([6,4]);ellipse(u,v,pp*1.76,'#ffcf83',2);h.setLineDash([])}
  panel(x-w/2-1,y-1,w+2,6,'#081328');panel(x-w/2,y,w*m.hp/m.max,4,m.hit?'#fff':color);
  if(m.human)label(settings.local?'P'+m.human+'  L'+m.level:'YOU',x,y-10,14,'#fff')
 }
}
function effects(){
 for(const f of S.fx){
  let t=f.age/f.life;
  let [x,y]=project(f.x,f.z,f.type==='ray'?1.46:f.type==='boom'?1:.15);
  h.globalAlpha=1-t;
  if(f.type==='ray'){
   const [u,v]=project(f.tx,f.tz,1.28);
   line(x,y,u,v,f.color+'66',8);line(x,y,u,v,f.color,4);line(x,y,u,v,'#fff',1.52);
   ellipse(x,y,pp*.35,'#fff');ellipse(u,v,pp*.53,f.hit?'#fff':lootColors[2],2);
   for(let i=0;i<6;i++)line(u,v,u+Math.sin(i*7.34)*t*pp*1.3,v+Math.cos(i*7.34)*t*pp*1.3,f.color,2)
  }else if(f.type==='boom'){
   ellipse(x,y,(.2+t)*pp*2.1,'#ff78339c');ellipse(x,y,(.1+t)*pp*2,f.color,3,.86);
   ellipse(x,y,(1-t)*pp*1.32,'#ffe1aa');
   for(let i=0;i<18;i++){
    let ang=i*2.4,L=pp*(.7+i*.22)*t;line(x+Math.sin(ang)*L*.6,y+Math.cos(ang)*L*.6,x+Math.sin(ang)*L,y+Math.cos(ang)*L,i%2?'#ff803b':'#fff6db',2)
   }
  }else if(f.type==='wake')ellipse(x,y,pp*(.8-t*.58),f.color+'44',0,.52);
  else {ellipse(x,y,t*pp*f.r,f.color,3,.78);ellipse(x,y,t*pp*f.r,f.color+'26',0,.78)}
 }
 h.globalAlpha=1;
 if(S.damage>.01){
  const grad=h.createRadialGradient(W*.5,H*.5,H*.18,W*.5,H*.5,Math.max(H,W)*.62);
  grad.addColorStop(0,'#fc362a00');grad.addColorStop(1,'rgba(255,32,55,'+(S.damage*2.65)+')');panel(0,0,W,H,grad)
 }
}
function miniMap(){
 const w=Math.min(W*.18,183,H*.32),d=w*.6,x=W-w-12,y=H<500?57:68;
 panel(x-2,y-2,w+4,d+4,'#839eb540');panel(x,y,w,d,'#051321da');
 h.save();h.translate(x+w/2,y+d/2);h.scale(w/60,w/60);
 for(const b of walls)panel(b.x-b.w/2,b.z-b.d/2,b.w,b.d,'#4b5b72');
 if(settings.mode===0)for(const s of S.sites)ellipse(s.x,s.z,3.3,s.team<0?'#cfd7db':C[s.team],.68);
 if(settings.mode===1){h.beginPath();h.rect(-30,-18,60,36);h.clip();ellipse(0,0,S.radius,AMBER,.72)}
 for(const m of S.units)if(!m.dead){
  ellipse(m.x,m.z,m.human?1.6:1.08,m.human?'white':C[m.team]);
  if(m.human)ellipse(m.x,m.z,2.5,C[m.team],.4)
 }
 h.restore()
}
function stats(){
 const m=S.units[0],tiny=W<600,compact=H<510;
 const left=tiny?8:14,top=compact?9:12,w=tiny?Math.min(114,W*.307):Math.min(218,W*.258);
 const bar='#071424ed',seconds=Math.max(0,Math.ceil(settings.seconds-S.time));
 const time=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 const mid=tiny?W*.522:W/2,side=tiny?Math.min(69,Math.max(47,(W-235)*.49)):compact?103:128;
 panel(mid-side,top,side*2,compact?45:53,bar);
 panel(mid-side,top,4,compact?45:53,C[0]);panel(mid+side-4,top,4,compact?45:53,C[1]);
 for(let j of [0,1])label(S.score[j],mid+(j?1:-1)*side*.714,top+(compact?22:26),tiny?21:compact?26:32,C[j]);
 label(time,mid,top+(compact?15:17),tiny?15:compact?17:20,'#f1f5ff','center','Mono');
 label(settings.mode===1?'ALIVE':(tiny?'TO ':'FIRST TO ')+settings.points,mid,top+(compact?33:38),tiny?12:14,'#bbd2ee');
 if(!watch){
  panel(left,top,w,compact?46:55,bar);panel(left+8,top+26,w-16,6,'#394752');panel(left+8,top+26,(w-16)*m.hp/m.max,6,C[0]);
  label('LV '+m.level,left+8,top+14,tiny?14:16,AMBER,'left');
  label(Math.ceil(m.hp)+' HP',left+w-8,top+14,tiny?14:16,C[0],'right');
  panel(left+8,top+36,w-16,3,'#2d4257');panel(left+8,top+36,(w-16)*(m.level===6?1:m.xp%rules.xp_per_level/rules.xp_per_level),3,AMBER);
  if(!compact)label(Math.floor(m.xp)+' XP  /  '+m.kills+' KO',left+8,top+47,tiny?12:13,'#eef6ff','left');
  if(m.shield>0||m.boost>0)label((m.boost>0?'DMG '+Math.ceil(m.boost)+'s  ':'')+(m.shield>0?'SHIELD '+Math.ceil(m.shield)+'s':''),left,top+(compact?58:70),15,AMBER,'left')
 }else label('BOT SIM',left+8,top+16,18,AMBER,'left');
 if(!overview&&!watch&&!settings.local)miniMap();
 let msg=S.msgT>0?S.msg:'';
 if(S.time<3&&!msg)msg=watch?modes[settings.mode].toUpperCase():settings.local?'P1   WASD + F      /      P2   ARROWS + K':['SECURE A, B AND C','STAY INSIDE THE RING','ELIMINATE RIVALS'][settings.mode];
 if(m.dead&&!watch)msg=settings.mode===1?'SPECTATING':'REBUILDING   '+Math.ceil(m.dead);
 else if(settings.mode===1&&Math.hypot(m.x,m.z)>S.radius&&!watch)msg='RETURN TO SAFE ZONE';
 if(msg)label(msg,W/2,compact?77:tiny?98:92,tiny||compact?16:21,AMBER);
 if(!watch&&!settings.local){
  for(let id of ['pulse','jump','dash','shift']){
   let val=id==='shift'?(m.drive?'Mech':'Drive'):id==='pulse'&&m.level<2?'LV 2':m[id]>0?m[id].toFixed(1):id;
   let el=$(id).lastElementChild;
   if(el.textContent!==val)el.textContent=val
  }
  $('shift').classList.toggle('on',m.drive);$('pulse').classList.toggle('on',m.level>=2&&!m.pulse);
  if(W>860&&H>530)label('WASD   MOVE     /     F   FIRE     /     G   DRIVE     /     M   MAP',W/2,H-25,14,'#e2f1ff')
 }
}
function drawBattle(){
 view();h.clearRect(0,0,W,H);
 if(glRender)glRender();
 else{
  const sc=pp/32;panel(0,0,W,H,'#071020');
  h.drawImage(background,W*.5-cx*pp-background.width*sc*.5,Yc-cz*.78*pp-background.height*sc*.5,background.width*sc,background.height*sc)
 }
 ground();if(!glRender)compatUnits();labels();effects();stats()
}

let audio,ready=false,stickId=null,fireId=null,ox=0,oy=0,span=55;
function soundInit(){
 if(!settings.sound)return;
 try{
  if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function sfx(a,b,d=.12,v=.038,type='sine'){
 if(!audio||!settings.sound||audio.state!=='running')return;
 const o=audio.createOscillator(),f=audio.createGain(),t=audio.currentTime;
 o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
 f.gain.setValueAtTime(.0001,t);f.gain.exponentialRampToValueAtTime(v,t+.008);f.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(f);f.connect(audio.destination);o.start();o.stop(t+d+.02)
}
function toggleAudio(){settings.sound=!settings.sound;soundInit();syncUI();sfx(380,650)}
function fullscreen(){
 try{
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
  else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen()
 }catch{}
}
function resetStick(){
 stickId=null;touch.x=0;touch.z=0;
 $('joy').style.left='';$('joy').style.top='';$('joy').style.bottom='';
 $('joy').firstElementChild.style.transform=''
}
function resetKeys(){
 resetStick();keys.clear();fireId=null;touch.fire=false;
 for(const a of document.querySelectorAll('.action'))a.classList.remove('held')
}
function play(sim=false){
 if(!assetsReady)return;
 resetKeys();showDialog('');soundInit();
 if(!ready){initRenderer();ready=true}
 initMatch(sim);
 remaining=0;endedAt=0;slowFrames=0;$('tactical').classList.toggle('on',overview);
 $('lobby').hidden=true;$('battle').hidden=false;$('pad').hidden=sim||settings.local;
 $('tactical').hidden=sim||settings.local;
 screen='battle';fit();drawBattle();sfx(185,780,.35);last=performance.now()
}
function menu(){
 resetKeys();screen='lobby';$('lobby').hidden=false;$('battle').hidden=true;
 showDialog('');syncUI();fit()
}
function pause(){
 if(screen==='battle'&&!dialog){resetKeys();showDialog('pause')}
}
function resume(){
 resetKeys();showDialog('');last=performance.now()
}
function back(){
 if(dialog==='end')menu();
 else if(screen==='battle'&&dialog==='help')showDialog('pause');
 else resume()
}
function flipMap(){
 if(!settings.local&&!watch){overview=!overview;$('tactical').classList.toggle('on',overview);sfx(460,520)}
}
try{
 const saved=JSON.parse(localStorage.getItem('mechana-settings-1'));
 if(saved){
  for(const [k,choices] of Object.entries({n:[1,3,5],mode:[0,1,2],points:[40,80,120],seconds:[90,180,300],frame:[0,1,2],sound:[true,false]}))
   if(choices.includes(saved[k]))settings[k]=saved[k]
 }
}catch{}
function tap(button,handler){
 button.addEventListener('click',evt=>{soundInit();sfx(345,520,.09,.034);handler(evt)})
}
for(const [key,list] of [['modes',[0,1,2]],['squads',[1,3,5]]]){
 Array.from($(key).children).forEach((btn,i)=>tap(btn,()=>{settings[key==='modes'?'mode':'n']=list[i];syncUI()}))
}
tap($('loadout'),()=>showDialog('frame'));
tap($('optionsBtn'),()=>showDialog('settings'));
tap($('helpBtn'),()=>showDialog('help'));
$('audioBtn').onclick=toggleAudio;
const full=document.querySelector('[data-full]');
full.onclick=fullscreen;
if(!document.fullscreenEnabled&&!document.documentElement.webkitRequestFullscreen)full.hidden=true;
$('close').onclick=back;
$('deploy').onclick=()=>play(false);
$('tactical').onclick=flipMap;$('pauseBtn').onclick=pause;
$('contents').onclick=ev=>{
 const el=ev.target.closest('button');if(!el)return;
 const {act,setting,id,frame}=el.dataset;sfx(320,620,.08);
 if(frame!==undefined){settings.frame=Number(frame);syncUI();showDialog('frame');return}
 if(setting){
  if(setting==='player')settings.local=!!Number(id);
  else settings[setting]=(setting==='points'?[40,80,120]:[90,180,300])[Number(id)];
  syncUI();showDialog('settings');return
 }
 switch(act){
  case 'done':back();break;
  case 'menu':menu();break;
  case 'full':fullscreen();break;
  case 'help':showDialog('help');break;
  case 'sound':toggleAudio();showDialog('pause');break;
  case 'watch':play(true);break;
  case 'restart':play(watch);break;
  case 'resume':resume();break
 }
};
const inputMap={KeyG:'shift',KeyH:'dash',KeyR:'jump',KeyT:'pulse',KeyL:'shift',KeyJ:'dash',KeyI:'jump',KeyO:'pulse'};
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Escape'&&!e.repeat){e.preventDefault();if(dialog)back();else pause();return}
 if(screen==='lobby'&&!dialog&&e.code==='Enter'&&e.target===document.body){play();return}
 if(dialog||screen!=='battle')return;
 if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 keys.add(e.code);
 if(e.code==='KeyM')flipMap();
 if(watch)return;
 let id=inputMap[e.code],player=['KeyL','KeyJ','KeyI','KeyO'].includes(e.code)?2:1;
 if(id&&(player===1||settings.local))ability(S.units[player===1?0:settings.n],id)
});
window.addEventListener('keyup',e=>keys.delete(e.code));
const pad=$('joy'),surfaceEl=$('overlay');
function updateStick(e){
 let dx=e.clientX-ox,dz=e.clientY-oy;
 const den=Math.max(span,Math.hypot(dx,dz));
 touch.x=dx/den;touch.z=dz/den;
 if(Math.hypot(touch.x,touch.z)<.1)touch.x=touch.z=0;
 pad.firstElementChild.style.transform='translate('+touch.x*span+'px,'+touch.z*span+'px)'
}
surfaceEl.addEventListener('pointerdown',e=>{
 if(screen!=='battle'||dialog||watch||settings.local||stickId!==null||e.clientX>.58*W||e.button!==0)return;
 e.preventDefault();soundInit();surfaceEl.setPointerCapture(e.pointerId);stickId=e.pointerId;
 let bounds=pad.getBoundingClientRect(),r=bounds.width/2;
 ox=bounds.left+r;oy=bounds.top+r;span=r*.6;
 if(Math.hypot(ox-e.clientX,oy-e.clientY)>r){
  ox=clamp(e.clientX,r,W-r);oy=clamp(e.clientY,r,H-r);
  Object.assign(pad.style,{left:(ox-r)+'px',top:(oy-r)+'px',bottom:'auto'})
 }
 updateStick(e)
});
surfaceEl.onpointermove=e=>{if(e.pointerId===stickId)updateStick(e)};
for(const b of document.querySelectorAll('.action')){
 b.addEventListener('pointerdown',e=>{
  if(screen!=='battle'||dialog||watch||settings.local||e.button!==0||(b.id==='fire'&&fireId!==null))return;
  e.preventDefault();soundInit();b.setPointerCapture(e.pointerId);b.classList.add('held');
  if(b.id==='fire'){touch.fire=true;fireId=e.pointerId;S.grace=.175}
  else ability(S.units[0],b.id)
 });
 b.addEventListener('lostpointercapture',()=>b.classList.remove('held'));
 b.addEventListener('click',e=>{if(e.detail===0&&b.id!=='fire'&&screen==='battle'&&!dialog&&!watch&&!settings.local)ability(S.units[0],b.id)})
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,e=>{
 if(stickId===e.pointerId)resetStick();
 if(fireId===e.pointerId){touch.fire=false;fireId=null;$('fire').classList.remove('held')}
});
window.addEventListener('blur',()=>{resetKeys();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('resize',()=>{resetKeys();fit();if(screen==='battle')drawBattle()});
$('screen').oncontextmenu=e=>e.preventDefault();
let last=performance.now(),remaining=0,menuTime=0,endedAt=0;
function loop(now){
 const elapsed=clamp((now-last)/1000,0,.125);last=now;
 if(screen==='lobby'){
  if(!reduceEffects&&now-menuTime>48){motes(now);menuTime=now}
 }else if(!dialog){
  checkPerformance(elapsed);
  remaining+=elapsed;
  while(remaining>=1/60){advance(1/60);remaining-=1/60}
  drawBattle();
  if(S.result){if(!endedAt)endedAt=now;if(now-endedAt>450){resetKeys();showDialog('end');sfx(680,170,.48);endedAt=0}}
 }
 requestAnimationFrame(loop)
}
const reduceEffects=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
fit();syncUI();requestAnimationFrame(loop);
async function prepareAssets(){
 const timer=new AbortController(), deadline=setTimeout(()=>timer.abort(),8000);
 const texture=new Promise(resolve=>{
   if(atlas.complete){resolve(!!atlas.naturalWidth);return}
   atlas.addEventListener('load',()=>resolve(true),{once:true});
   atlas.addEventListener('error',()=>resolve(false),{once:true});
   setTimeout(()=>resolve(false),8000)
 });
 const model=(async()=>{
   try{
     const response=await fetch('./assets/Titan.glb',{signal:timer.signal});
     if(!response.ok)throw Error('Unable to load Titan');
     const buffer=await response.arrayBuffer(), h=new DataView(buffer);
     if(h.getUint32(0,true)!==0x46546c67||h.getUint32(4,true)!==2||h.getUint32(8,true)!==buffer.byteLength)throw Error('Invalid Titan GLB');
     modelBytes=new Uint8Array(buffer)
   }catch(e){console.warn('Titan mesh unavailable; using compatibility assets')}
   finally{clearTimeout(deadline)}
 })();
 const [sprites]=await Promise.all([texture,model]);
 assetsReady=sprites||!!modelBytes;
 $('deploy').disabled=!assetsReady;
 $('boot').textContent=!assetsReady?'Titan did not load. Reload to try again.':!modelBytes?'Compatibility graphics ready.':'';
}
prepareAssets();


