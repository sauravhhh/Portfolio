const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* loading: pills rise, linear counter, auto enter dark -> light */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const loader=$('#loader');requestAnimationFrame(()=>loader.classList.add('rise'));
let ln=0;const loadStart=performance.now();
function loadTick(t){const k=RM?1:Math.min(1,(t-loadStart)/1500);ln=Math.round(k*100);
$('#loadNum').textContent=String(ln).padStart(3,'0');$('#loadBar').style.width=ln+'%';
if(k<1)requestAnimationFrame(loadTick);else{setTimeout(enterSite,RM?60:350)}}
requestAnimationFrame(loadTick);
let entered=false;
function enterSite(){if(entered)return;entered=true;loader.classList.add('leaving');
setTimeout(()=>{document.body.classList.add('entered');document.body.classList.remove('loading');window.scrollTo(0,0);loader.classList.add('done');loader.remove();padLoad()},RM?60:620)}
setTimeout(()=>{if(!entered)enterSite()},3200);
/* notepad card loading percent, under a second */
function padLoad(){let pc=0;const iv=setInterval(()=>{pc=Math.min(100,pc+20);
$('#role').textContent=pc<100?'Loading the card '+pc+'%':roles[ri];
if(pc>=100)clearInterval(iv)},RM?10:110)}

/* clock */
function tick(){const d=new Date(),h=d.getHours()%12||12,t=h+':'+String(d.getMinutes()).padStart(2,'0')+(d.getHours()>=12?'pm':'am');
$('#clock').textContent=t;$('#footClock').textContent='Local time '+t}
tick();setInterval(tick,20000);
/* pull cord: real drag, rope stretches from fixed anchor (never breaks/detaches),
   switch clicks at threshold, spring bounce + sway on release */
(()=>{const c=$('#cord'),bulb=$('#bulbGroup'),
paths=[$('#ropeShadow'),$('#ropeBase'),$('#ropeStrandA'),$('#ropeStrandB'),$('#ropeCore')];
const AX=22,AY=-6,BY=88,THRESH=38;
let x=0,y=0,vx=0,vy=0,raf=0,dragging=false,pid=null,sx=0,sy=0,maxY=0,t0=0,fired=false,suppressClick=false,lastT=0,lastX=0,lastY=0;
function render(){
 bulb.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(x*.22).toFixed(2)} 22 96)`);
 /* rope: anchor fixed at ceiling, end glued to brass cap; sag sideways when slack */
 const ex=AX+x,ey=BY+y,slack=Math.max(0,-y);
 const cx=AX+x*.28+slack*.9,cy=AY+(ey-AY)*.45+slack*.4;
 const d=`M${AX} ${AY} Q${cx.toFixed(2)} ${cy.toFixed(2)} ${ex.toFixed(2)} ${ey.toFixed(2)}`;
 const len=Math.hypot(ex-AX,ey-AY);
 paths.forEach((p,i)=>{p.setAttribute('d',i===0?d.replace(/^M[\d.-]+/, 'M'+(AX+2.5)):d)});
 /* twist tightens as rope stretches */
 $('#ropeStrandA').style.strokeDashoffset=(-len*.85).toFixed(1);
 $('#ropeStrandB').style.strokeDashoffset=(4.1-len*.85).toFixed(1);
 $('#ropeCore').style.strokeDashoffset=(-len*.5).toFixed(1);
}
function fire(){if(fired)return;fired=true;document.body.classList.toggle('dark');
 if(navigator.vibrate)navigator.vibrate(12)}
function spring(){cancelAnimationFrame(raf);let prev=performance.now();
 const step=now=>{const dt=Math.min(.032,(now-prev)/1000);prev=now;
  /* under-damped spring: bounce past rest, sway decays like a real cord */
  const k=150,damp=5.2;
  vx+=(-k*x-damp*vx)*dt;vy+=(-k*y-damp*vy)*dt;x+=vx*dt;y+=vy*dt;render();
  if(Math.abs(x)>.08||Math.abs(y)>.08||Math.abs(vx)>2||Math.abs(vy)>2)raf=requestAnimationFrame(step);
  else{x=y=vx=vy=0;render()}};
 raf=requestAnimationFrame(step)}
function resist(v,soft,hard){const a=Math.abs(v);if(a<=soft)return v;
 return Math.sign(v)*Math.min(hard,soft+(a-soft)*.32)}
c.addEventListener('pointerdown',e=>{if(RM)return;dragging=true;pid=e.pointerId;
 sx=e.clientX-x;sy=e.clientY-y;maxY=y;fired=false;t0=performance.now();
 lastT=t0;lastX=x;lastY=y;vx=vy=0;cancelAnimationFrame(raf);
 c.setPointerCapture(pid);c.classList.add('dragging');e.preventDefault()});
c.addEventListener('pointermove',e=>{if(!dragging||e.pointerId!==pid)return;
 x=resist(e.clientX-sx,26,44);y=resist(e.clientY-sy,58,88);if(y<-14)y=-14;
 maxY=Math.max(maxY,y);
 const now=performance.now(),dt=Math.max(1,now-lastT)/1000;
 vx=(x-lastX)/dt;vy=(y-lastY)/dt;lastT=now;lastX=x;lastY=y;
 if(y>=THRESH)fire();
 render()});
function endDrag(e){if(!dragging||e.pointerId!==pid)return;dragging=false;
 c.classList.remove('dragging');suppressClick=true;
 const tap=maxY<8&&performance.now()-t0<350;
 if(tap&&!fired){ /* plain tap: pull it for you, click switch, let go */
   let start=performance.now();
   const pull=now=>{const t=Math.min(1,(now-start)/190);
     y=46*Math.sin(t*Math.PI/2);x=3*Math.sin(t*Math.PI);render();
     if(t<1)raf=requestAnimationFrame(pull);else{fire();vy=60;vx=-24;spring()}};
   raf=requestAnimationFrame(pull);return}
 vx=Math.max(-420,Math.min(420,vx));vy=Math.max(-420,Math.min(420,vy));
 spring()}
c.addEventListener('pointerup',endDrag);
c.addEventListener('pointercancel',endDrag);
c.addEventListener('click',e=>{if(suppressClick){suppressClick=false;e.preventDefault();return}
 if(RM||e.detail===0)document.body.classList.toggle('dark')});
render()})();
/* notepad flip */
const CONFIG={name:'Saurabh Saha',email:'saurabh@myagent.mx',roles:['Web Developer','App Developer','UI Designer','App Builder','Problem Solver']};
const roles=CONFIG.roles;let ri=1,flipping=false;
function flipRole(){if(flipping)return;flipping=true;const p=$('#pad');p.classList.add('flip');
setTimeout(()=>{ri=(ri+1)%roles.length;$('#role').textContent=roles[ri];
$('#count').textContent=String(ri+1).padStart(2,'0')+' / 05';p.classList.remove('flip');flipping=false},RM?60:540)}
if(!RM)setInterval(()=>{if(entered)flipRole()},2400);$('#pad').onclick=flipRole;
/* menu */
$('#menuBtn').onclick=()=>$('#menu').classList.add('on');
$$('#menu a,[data-close]').forEach(e=>e.onclick=()=>$('#menu').classList.remove('on'));
/* doors data + build */
const projects=[
{name:'Artho',page:'artho/',plate:'Dictionary',glyph:'অ',cls:'d1',url:'https://arthoo.vercel.app/',desc:'Assamese dictionary app with word of the day and offline-friendly search.',lead:'Artho makes Assamese words easy to find, learn and remember, every single day.',checks:['Word of the day','Fast search','Works offline','Android app']},
{name:'Assampedia',page:'assampedia/',plate:'Encyclopedia',glyph:'A',cls:'d2',url:'https://assampedia.com/',desc:'1,100+ articles on Assam: places, people, history, rivers and culture.',lead:'Assampedia is a growing encyclopedia of Assam, written and updated daily.',checks:['1,100+ articles','Places & people','History & rivers','Updated daily']},
{name:'LinkUp',page:'linkup/',plate:'Private Chat',glyph:'L',cls:'d3',url:'https://sauravhhh.com/LinkUp/',desc:'Peer-to-peer text and voice chat by room code. Nothing saved on a server.',lead:'LinkUp connects two phones directly for private chat, with no account and no storage.',checks:['Room code join','Text & voice','Nothing stored','No signup']},
{name:'DropLink',page:'droplink/',plate:'File Sharing',glyph:'D',cls:'d4',url:'https://sauravhhh.com/DropLink/',desc:'AirDrop-like file sharing for Android and web, direct phone to phone.',lead:'DropLink sends photos and files phone to phone, without compression or cables.',checks:['QR join','Accept first','Direct transfer','No server copy']},
{name:'RailTrack',page:'railtrack/',plate:'Trains',glyph:'R',cls:'d5',url:'https://sauravhhh.com/RailTrack/',desc:'Live train status, stations, routes and PNR in a clean mobile app.',lead:'RailTrack shows live trains, stations and routes in a fast, phone-first design.',checks:['Live status','Station board','Routes','PNR check']}];
$('#doors').innerHTML=projects.map((p,i)=>
`<button type="button" class="door" data-i="${i}" aria-label="Open ${p.name} door"><span class="inside"><span>Welcome to</span><b>${p.name}</b><span>Opening…</span></span><span class="leaf ${p.cls}"><span class="plate">${p.plate}</span><span class="glyph">${p.glyph}</span><h3>${p.name}</h3><p>${p.desc}</p><span class="open">Open door →</span><span class="knob"></span><span class="key"></span></span><span class="hinge h1"></span><span class="hinge h2"></span></button>`).join('');
$('#indicators').innerHTML='<span id="doorCount">01 / 05</span>'+projects.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('');
let activeDoor=-1;
function setDoor(i){if(i===activeDoor)return;activeDoor=i;const p=projects[i],swap=$('#swap');
swap.classList.add('out');
setTimeout(()=>{$('#doorLead').textContent=p.lead;
$('#doorChecks').innerHTML=p.checks.map(c=>`<li>${c}</li>`).join('');
$('#doorHeading').textContent=p.name+'.';
swap.classList.remove('out')},180);
const dc=$('#doorCount');if(dc)dc.textContent=String(i+1).padStart(2,'0')+' / 05';
$$('#doors .door').forEach((d,n)=>d.classList.toggle('dim',n!==i));
$$('#indicators i').forEach((d,n)=>d.classList.toggle('on',n===i))}
setDoor(0);
/* tap door: swing open on hinge, then in-place panel (no navigation) */
let openIdx=-1,panelTimer=null,doorPushed=false;
function zoomArch(door,reverse,done){
  if(RM){setTimeout(done,120);return}
  const r=door.getBoundingClientRect(),z=document.createElement('div');z.className='door-zoom';
  const from={left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:'140px 140px 14px 14px'};
  const to={left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px',borderRadius:'34px 34px 0 0'};
  Object.assign(z.style,reverse?to:from);document.body.appendChild(z);
  const a=z.animate([reverse?to:from,reverse?from:to],{duration:500,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'});
  a.onfinish=()=>{z.remove();done()}}
function openDoor(i){
  if(openIdx===i)return;openIdx=i;const p=projects[i];
  const door=$$('#doors .door')[i];
  $('#panelPlate').textContent=p.plate;$('#panelName').textContent=p.name;
  $('#panelDesc').textContent=p.lead;
  $('#panelCards').innerHTML=p.checks.map((c,n)=>
    `<div class="proj-card"><small>0${n+1} · ${p.plate}</small><b>${c}</b></div>`).join('')
    +`<a class="proj-card live" href="${p.page}"><b>${p.name} page</b><span class="arr">→</span></a><a class="proj-card live" href="${p.url}" target="_blank" rel="noopener"><b>Open ${p.name} live</b><span class="arr">↗</span></a>`;
  observeCards();
  $('#work').classList.add('fading');door.classList.add('opening');
  history.pushState({door:i},'','#work');doorPushed=true;
  clearTimeout(panelTimer);
  panelTimer=setTimeout(()=>{door.classList.add('open');
    zoomArch(door,false,()=>{const panel=$('#doorPanel');
      if(!panel.open)panel.showModal();
      requestAnimationFrame(()=>panel.classList.add('on'));
      panel.scrollTop=0;document.body.classList.add('locked');
      $('#doorBack').focus({preventScroll:true})})},RM?80:620);
}
function closeDoor(fromPop=false){
  if(openIdx<0)return;const door=$$('#doors .door')[openIdx];openIdx=-1;
  clearTimeout(panelTimer);
  const panel=$('#doorPanel');panel.classList.remove('on');
  const finish=()=>{if(panel.open)panel.close();document.body.classList.remove('locked');
    $('#work').classList.remove('fading');
    if(door){door.classList.remove('opening','open');door.classList.add('settle');
      setTimeout(()=>door.classList.remove('settle'),600);door.focus({preventScroll:true})}};
  if(panel.open&&door&&!RM){panel.close();zoomArch(door,true,finish)}
  else finish();
  if(doorPushed&&!fromPop){doorPushed=false;history.back()}else doorPushed=false;
}
addEventListener('popstate',()=>{if(openIdx>=0)closeDoor(true)});
$('#doorPanel').addEventListener('cancel',e=>{e.preventDefault();closeDoor()});
$$('#doors .door').forEach(d=>d.addEventListener('click',()=>openDoor(+d.dataset.i)));
$('#doorBack').onclick=closeDoor;
addEventListener('keydown',e=>{if(e.key==='Escape'&&openIdx>=0&&!$('#doorPanel').open)closeDoor()});

/* odometer digit strips */
(function(){const el=$('#tlCount');el.innerHTML=[0,1].map(()=>'<span class="dig"><b>'+[0,1,2,3,4,5,6,7,8,9].map(n=>'<i>'+n+'</i>').join('')+'</b></span>').join('')+'<span>&nbsp;/ 04</span>'})();
let odoVal=0;
function setOdo(v){if(v===odoVal)return;odoVal=v;const str=String(v).padStart(2,'0');
$$('#tlCount .dig b').forEach((b,i)=>{b.style.transform='translateY(-'+(+str[i]*1.25)+'em)'});
$('#tlCount').setAttribute('aria-label',str+' of 04')}
setOdo(1);
/* headline clip reveal once + project card straighten */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.25});
$$('h2').forEach(h=>{h.classList.add('reveal');io.observe(h)});
function observeCards(){$$('.proj-card').forEach((c,i)=>setTimeout(()=>io.observe(c),i*60))}
/* scroll engine: pinned doors, timeline, spy, ring */
const work=$('#work'),doors=$('#doors'),story=$('#story'),tl=$('#tl'),arts=$$('#tl article');
const clamp=v=>Math.max(0,Math.min(1,v));
function onScroll(){
const vh=innerHeight;
const wp=clamp(-work.getBoundingClientRect().top/(work.offsetHeight-vh));
const step=(doors.children[0]?doors.children[0].offsetWidth:258)+18;
doors.style.transform=`translateX(${-wp*step*(projects.length-1)}px)`;
setDoor(Math.round(wp*(projects.length-1)));
const sr=story.getBoundingClientRect();
const sp=clamp((vh*.65-sr.top)/Math.max(1,sr.height-vh*.4));
$('#tlBar').style.width=(sp*100)+'%';
$('#tlFill').style.height=(sp*(tl.offsetHeight-16))+'px';
story.style.setProperty('--hue',32+sp*170);
let ai=0,best=1e9;
arts.forEach((a,i)=>{const d=Math.abs(a.getBoundingClientRect().top-vh*.45);if(d<best){best=d;ai=i}});
arts.forEach((a,i)=>a.classList.toggle('active',i===ai));
$('#tlYear').textContent=arts[ai].dataset.year;
setOdo(ai+1);
const doc=document.documentElement,p=clamp(scrollY/(doc.scrollHeight-vh));
$('#ring').style.strokeDashoffset=151*(1-p);
$('#toTop').classList.toggle('show',scrollY>vh*.8);
const ids=['home','work','story','ability','contact'];let cur='home';
ids.forEach(id=>{const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<vh*.5)cur=id});
if(location.hash!=='#'+cur)history.replaceState(null,'','#'+cur);
}
addEventListener('scroll',()=>{requestAnimationFrame(onScroll);const h=$('#swipeHint');if(h&&scrollY>innerHeight*.4)h.classList.add('gone')},{passive:true});
addEventListener('resize',onScroll);onScroll();

$('#toTop').onclick=()=>scrollTo({top:0,behavior:'smooth'});
/* ability card modal: sparkles, drag rotate, double-tap flip */
const modal=$('#modal'),card=$('#bigCard');let rotY=0,rotX=0,flipped=false,drag=null;
$$('.face').forEach(f=>{for(let i=0;i<14;i++){const s=document.createElement('span');
s.className='spark';s.textContent='✦';s.style.left=Math.random()*92+'%';s.style.top=Math.random()*92+'%';
s.style.fontSize=(9+Math.random()*13)+'px';s.style.animationDelay=(Math.random()*1.6)+'s';f.appendChild(s)}});
function applyCard(){card.style.transform=`rotateY(${rotY+(flipped?180:0)}deg) rotateX(${rotX}deg)`}
const openCard=()=>{if(!modal.open)modal.showModal();modal.classList.add('on');rotY=0;rotX=0;flipped=false;applyCard()};
$('#cardBtn').onclick=openCard;$('#cardBtn2').onclick=openCard;$('#miniCard').onclick=openCard;
$('#closeModal').onclick=()=>{modal.classList.remove('on');if(modal.open)modal.close()};
modal.onclick=e=>{if(e.target===modal){modal.classList.remove('on');modal.close()}};
card.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,ry:rotY,rx:rotX};card.setPointerCapture(e.pointerId)});
card.addEventListener('pointermove',e=>{if(!drag)return;
rotY=drag.ry+(e.clientX-drag.x)*.45;rotX=Math.max(-28,Math.min(28,drag.rx-(e.clientY-drag.y)*.3));applyCard()});
card.addEventListener('pointerup',()=>{drag=null;rotY=0;rotX=0;applyCard()});
card.addEventListener('dblclick',()=>{flipped=!flipped;applyCard()});
let lastTap=0;card.addEventListener('pointerup',()=>{const n=Date.now();
if(n-lastTap<320){flipped=!flipped;applyCard()}lastTap=n});

/* hire modal flow */
const hire=$('#hireModal');let hireFrom=null;
$$('.hireBtn').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();hireFrom=a;
$('#hireStep').hidden=false;$('#hireDone').hidden=true;hire.showModal()}));
$('#writeEmail').onclick=()=>{const kind=document.querySelector('input[name=kind]:checked').value;
location.href='mailto:'+CONFIG.email+'?subject='+encodeURIComponent('Hire: '+kind)+'&body='+encodeURIComponent('Hi Saurabh, I want '+kind.toLowerCase()+'. ');
$('#hireStep').hidden=true;$('#hireDone').hidden=false};
hire.addEventListener('close',()=>{if(hireFrom)hireFrom.focus({preventScroll:true})});
