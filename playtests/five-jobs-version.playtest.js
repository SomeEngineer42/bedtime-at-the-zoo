// Simulated players for the prototype. In the console: await import('/playtest.js')
const cv=document.getElementById('c');
const ev=(t,id,x,y)=>{const r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true,clientX:r.left+x/1920*r.width,clientY:r.top+y/1080*r.height}))};
const D=(i,x,y)=>ev('pointerdown',i,x,y),M=(i,x,y)=>ev('pointermove',i,x,y),U=i=>ev('pointerup',i,0,0),btn=i=>document.getElementById(i).click();
// drag every stand-in piece onto its spot, then press Play
const lock=()=>{const S=zoo.S;for(const k in S.lock){const p=S.pieces[k],s=S.lock[k];D(9,p.x,p.y);M(9,s.x,s.y);U(9)}run(1.5);D(9,960,560);U(9)};
const run=s=>{for(let i=0;i<s*30;i++)zoo.step(1/30)};
const trace=()=>{const S=zoo.S,l=S.pieces.lantern;return {t:+S.t.toFixed(1),ph:S.phase,l:[l.x|0,l.y|0,l.by],br:S.bridges.map(b=>+b.p.toFixed(1)),gate:S.gate,a:S.animals.map(a=>`${a.k} ${a.st} ${a.fed?'fed':'-'} ${a.x|0},${a.y|0}`)}};
function round(n,log){zoo.setHands(n);btn('go');lock();const S=zoo.S,l=S.pieces.lantern,PY=k=>108+k*238+107;let held=false,secs=0,i=0,maxC=0;
 const rel=()=>{[1,2,3,4,5].forEach(U);held=false};
 while(S.phase==='play'&&secs<260){secs+=1/30;if(S.owl){if(held)rel();zoo.step(1/30);continue}
  if(!held){if(n>1){D(1,860,165);D(2,860,970)}else if(!S.bridges[0].latch){D(1,860,165);U(1)}D(3,l.x,l.y);held=true}
  maxC=Math.max(maxC,zoo.contacts.size);const an=S.animals,h=an.find(a=>!a.fed&&a.st==='roam'),pn=an.find(a=>a.st==='pen');
  if(h&&Math.random()<.05){D(4,h.x+110,h.y+30);U(4)}
  if(pn&&Math.random()<.02){D(5,1765,{ball:185,bear:335,boat:765,blanket:915}[pn.toy]);M(5,pn.x,pn.y);ev('pointerup',5,pn.x,pn.y)}
  const fo=an.filter(a=>a.st==='follow'),ro=an.filter(a=>a.st==='roam'),left=ro.filter(a=>a.x<800);let tx,ty;
  if(left.length&&fo.length<3){const a=left.find(a=>a.fed)||left[0];tx=a.x;ty=a.y}
  else if(fo.length){const k=fo[0].k;tx=1130;ty=PY(k);if(S.gate!==k){D(4,1765,548);M(4,1590,PY(k));U(4)}}
  else if(ro.length){tx=ro[0].x;ty=ro[0].y}
  if(tx){const d=Math.hypot(tx-l.x,ty-l.y)||1,q=Math.min(1,8/d);M(3,l.x+(tx-l.x)*q,l.y+(ty-l.y)*q)}
  zoo.step(1/30);if(log&&++i%300===0)log.push(trace())}
 rel();return {phase:S.phase,t:+S.t.toFixed(1),asleep:S.naps,of:S.animals.length,maxContacts:maxC}}
Object.assign(window,{pt:{D,M,U,btn,run,trace,round,lock}});
pt.all=()=>{const o={},{D,M,U,btn,run,round}=pt,tick=()=>zoo.step(1/30);btn('snd');
 o.five=round(5);let S=zoo.S,e=S.ele;if(!e)return{o,tr:pt.trace()};run(1.5);const x0=e.x,ids=[11,12,13,14,15];
 ids.slice(0,4).forEach((p,k)=>D(p,e.x-120+k*60,e.y));run(2);o.elephantWith4=e.x-x0;D(15,e.x+150,e.y+40);run(1);o.elephantWith5=Math.round(e.x-x0);
 for(let i=0;i<600&&S.phase==='elephant';i++){ids.forEach((p,k)=>M(p,e.x-120+k*60,e.y));tick()}ids.forEach(U);o.afterPush=S.phase;
 S.stars.forEach((s,i)=>{D(20+i,s.x,s.y);U(20+i)});o.afterStars=S.phase;run(3.5);o.winTitle=document.getElementById('title').textContent;
 o.more=[1,3,5,5].map(n=>{const r=round(n);zoo.pause();btn('again');zoo.pause();zoo.S.phase='party';zoo.S.end=0;document.getElementById('go').click();run(.2);return r});
 zoo.setHands(2);btn('go');pt.lock();S=zoo.S;S.owls=[];const a=S.animals[0];Object.assign(a,{fed:true,st:'follow',x:690,y:335});S.pieces.lantern.x=1100;S.pieces.lantern.y=335;
 D(1,860,165);let on=false;for(let i=0;i<300&&!on;i++){tick();on=a.x>800&&a.x<900}
 D(2,870,175);U(2);tick();o.heldPieceNotStolen=S.pieces.b0.by===1;U(1);for(let i=0;i<60&&a.st!=='splash';i++)tick();o.letGoMidBridge=a.st;run(2);o.afterSplash=[a.st,a.x|0];
 S.animals[1].st=S.animals[2].st='sleep';S.owls=[S.t];run(1);D(9,300,600);o.warningTouchOk=!S.owl.caught;U(9);run(1.5);D(9,300,600);o.freezeTouch=[S.owl.caught,S.animals.filter(a=>a.st==='sleep').length];U(9);
 return o};
// A stand-in for a real Board, following the documented contact snapshot (CSS px * devicePixelRatio, degrees, isTouched, glyphId 0 = finger)
pt.board=()=>{const o={},k=devicePixelRatio||1,box=()=>cv.getBoundingClientRect(),px=(x,y)=>{const r=box();return{x:(r.left+x/1920*r.width)*k,y:(r.top+y/1080*r.height)*k}};
 const P={},F={};let ended=[];const {run}=pt,R=zoo.real,frame=()=>{R.frame([...Object.values(P),...Object.values(F),...ended].map(c=>({...c,...px(c.x,c.y)})));ended=[]};
 const put=(id,x,y,rot=0,t=false)=>{P[id]={contactId:100+id,glyphId:id,x,y,orientation:rot,isTouched:t};frame()},lift=id=>{delete P[id];frame()};
 const tap=(id,x,y)=>{F[id]={contactId:id,glyphId:0,x,y,orientation:0,isTouched:true};frame();const f=F[id];delete F[id];ended=[{...f,ended:true}];frame()};
 zoo.mem.map={};zoo.setSound(false);R.attach();zoo.setHands(3);zoo.lobby();const L=zoo.S.lock,G={snack:7,lantern:3,key:5,b0:1,b1:8};
 for(const r in G){put(G[r],L[r].x,L[r].y,r==='key'?15:0);run(.5);o.halfway=L[r].fill>.4&&!L[r].on;run(.6)}
 o.locked=Object.values(L).filter(q=>q.on).length;o.playShown=zoo.S.ready>0;o.map={...zoo.mem.map};
 lift(3);run(.2);o.flickerKeepsLock=L.lantern.on;run(.6);o.liftUnlocks=!L.lantern.on&&!zoo.S.ready;
 put(3,L.lantern.x,L.lantern.y);run(1.2);lift(7);lift(1);run(1);put(1,L.snack.x,L.snack.y);run(1.2);o.wrongPieceRefused=L.snack.wrong&&!L.snack.on;
 put(1,L.b0.x,L.b0.y);put(7,L.snack.x,L.snack.y);put(5,L.key.x,L.key.y,105);run(1.2);o.twistRefused=L.key.twist&&!L.key.on;put(5,L.key.x,L.key.y,20);run(1.2);
 tap(2,960,560);o.playStarts=zoo.S.phase;for(const id of[7,3,5,1,8])lift(id);
 zoo.mem.level={snack:1,guide:1,gates:2,crew:1};zoo.setHands(3);zoo.restart();const S=zoo.S;S.owls=[];
 put(1,860,165,0,true);run(1);o.heldUp=S.bridges[0].p;put(1,860,165,0,false);run(1);o.restingDown=S.bridges[0].p;
 put(3,1100,400);o.lantern=[S.pieces.lantern.x|0,S.pieces.lantern.y|0];
 // ship was taught at 15deg = "up"; so 15-90 points left, toward the pens
 const n=[];put(5,1765,548,0);for(let d=-360;d<0;d+=2){put(5,1765,548,d+15);if(!n.includes(S.gate))n.push(S.gate)}o.gatesReached=n.sort();
 const b=S.berries.length;tap(1,400,600);o.fingerBerry=S.berries.length-b;tap(2,1100,430);o.fingerOnPieceIgnored=S.berries.length-b===1;
 put(7,300,700);o.snackBurst=S.berries.length-b>=4;
 S.owls=[S.t];put(1,860,165,0,false);run(3);o.owlCalmWhenResting=S.owl&&!S.owl.caught;put(3,1100,400,0,true);o.owlSeesHeldPiece=S.owl.caught;
 zoo.pause();const r=document.getElementById('go').getBoundingClientRect(),c={contactId:9,glyphId:0,isTouched:true,x:(r.left+r.width/2)*k,y:(r.top+r.height/2)*k};R.frame([c]);R.frame([{...c,ended:true}]);o.menuTapWorks=document.getElementById('panel').hidden;
 R.on=false;return o};
// every level combination a round can be won at
pt.levels=()=>[[1,1,1,1],[2,2,2,2],[3,3,3,3]].map(l=>{const m=zoo.mem;[m.level.snack,m.level.guide,m.level.gates,m.level.crew]=l;return[l.join(''),pt.round(5),zoo.pause(),(zoo.S.phase='party',zoo.S.end=0,document.getElementById('go').click(),pt.run(.2))].slice(0,2)});
// setup in the browser: swapping jobs, wrong piece, remembered jobs
pt.lobby=()=>{const o={},{D,M,U,run,btn,lock}=pt,k=()=>Object.fromEntries(Object.entries(zoo.seats).map(([a,b])=>[a,b.id]));zoo.setSound(false);zoo.mem.jobs={};zoo.setHands(5);zoo.lobby();
 o.start=k();const S=zoo.S;D(1,130,520);U(1);D(1,620,950);U(1);o.swapped=k();zoo.lobby();o.remembered=k();
 let T=zoo.S;D(1,T.pieces.snack.x,T.pieces.snack.y);M(1,T.lock.lantern.x,T.lock.lantern.y);U(1);run(1.5);o.wrongRefused=T.lock.lantern.wrong&&!T.lock.lantern.on;D(2,960,560);U(2);o.playHiddenUntilReady=zoo.S.phase;
 zoo.pause();btn('go');o.pauseReturnsToSetup=zoo.S.phase;lock();o.afterLock=zoo.S.phase;zoo.setHands(3);zoo.lobby();o.three=k();zoo.mem.jobs={};return o};
