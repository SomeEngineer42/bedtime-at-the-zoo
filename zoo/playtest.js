// Simulated players. In the console: await import('/playtest.js'); then pt.all(), pt.lobby(), pt.board()
const cv=document.getElementById('c');
const ev=(t,id,x,y)=>{const r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true,clientX:r.left+x/1920*r.width,clientY:r.top+y/1080*r.height}))};
const D=(i,x,y)=>ev('pointerdown',i,x,y),M=(i,x,y)=>ev('pointermove',i,x,y),U=i=>ev('pointerup',i,0,0),btn=i=>document.getElementById(i).click();
const DT=1/30,tick=()=>zoo.step(DT),run=s=>{for(let i=0;i<s*30;i++)tick()};
// picks: seat -> piece; anyone left out takes any free piece
const lock=(picks={})=>{const S=zoo.S,free=Object.keys(S.pieces).filter(q=>!Object.values(picks).includes(q)).sort(()=>Math.random()-.5);
 for(const k in S.lock){const p=S.pieces[picks[k]||free.pop()],s=S.lock[k];D(9,p.x,p.y);M(9,s.x,s.y);U(9)}run(1.5);D(9,960,560);U(9)};
// guesses, not measurements: px/s, share of time distracted, level
const KID={three:[380,.35,1],four:[520,.22,1],six:[800,.1,2],adult:[1100,.05,3],lost:[260,.6,1]};   // lost: a small child who keeps stopping, not sure what to do
const TOY={boat:{x:800,y:196},ball:{x:1180,y:196},bear:{x:1540,y:196},blanket:{x:1110,y:968}};
function next(k){const S=zoo.S,m=S.me[k],p=S.pieces[k],A=S.animals.filter(a=>a.o===k),by=a=>Math.hypot(a.x-p.x,a.y-p.y),near=l=>l.sort((a,b)=>by(a)-by(b))[0];
 const pen=A.filter(a=>a.st==='pen'),fo=A.filter(a=>a.st==='follow'||a.st==='enter'),ro=A.filter(a=>a.st==='roam');
 if(m.help){const n=zoo.need(k);if(!n)return null;return n.pic==='hand'?{x:n.to.x+((S.t*2|0)%2?45:-45),y:n.to.y}:n.to}
 const dr=near(A.filter(a=>a.st==='dream'));if(dr)return dr;const tk=near(A.filter(a=>a.st==='tuck'));if(tk)return{x:tk.x+((zoo.S.t*2|0)%2?45:-45),y:tk.y};
 if(m.carry&&pen.some(a=>a.toy===m.carry))return m.den;const wa=near(fo.filter(a=>a.want.length));if(wa)return zoo.goal(wa);if(fo.length&&!ro.length||fo.length>1)return m.den;if(ro.length)return near(ro);
 if(pen.length)return TOY[pen[0].toy];return m.done&&S.flies[0]||null}
// plays one round to the end. who: seat -> kind of player
function round(who,max=600){const seats=Object.keys(who);zoo.setHands(seats.length);zoo.mem.seat={};const ids=zoo.mem.who;seats.forEach((k,i)=>{zoo.mem.seat[ids[i]]=k;zoo.mem.lv[ids[i]]=KID[who[k]][2]});
 zoo.menu();btn('go');lock();const S=zoo.S,st={},o={owls:0,clouds:0};let secs=0,wasOwl=0,wasCloud=0;
 seats.forEach((k,i)=>st[k]={id:20+i,held:false,away:0,wait:0,help:0,done:0,best:0,gap:0,last:0,n:0});
 while(S.phase==='play'&&secs<max){secs+=DT;
  if(S.owl){if(!wasOwl){o.owls++;for(const k in st)if(st[k].held){U(st[k].id);st[k].held=false}}wasOwl=1;tick();continue}wasOwl=0;
  if(S.cloud){if(!wasCloud){o.clouds++;for(const k in st)if(st[k].held){U(st[k].id);st[k].held=false}o.t0=secs}wasCloud=1;const q=S.cloud.puffs.filter(p=>p.r);seats.forEach((k,i)=>{const p=q[i%q.length];if(!p)return;const id=40+i,x=p.x+Math.sin(secs*9)*70;D(id,x,p.y);M(id,x+KID[who[k]][0]*DT,p.y);U(id)});tick();o.cloudSecs=+(secs-o.t0).toFixed(1);continue}wasCloud=0;
  for(const k of seats){const b=st[k],p=S.pieces[k],[v,idle]=KID[who[k]];
   if(!b.held){D(b.id,p.x,p.y);b.held=p.by===b.id;if(!b.held)U(b.id)}
   if(b.away>0){b.away-=DT;continue}if(Math.random()<idle*DT/1.5*(1/(1-idle))){b.away=1.5;continue}
   const t=next(k);if(t){const d=Math.hypot(t.x-p.x,t.y-p.y)||1,lead=S.me[k].carry||!S.animals.some(a=>a.o===k&&a.st==='follow')||who[k]!=='adult'&&who[k]!=='six'?v:Math.min(v,300),q=Math.min(1,lead*DT/d);M(b.id,p.x+(t.x-p.x)*q,p.y+(t.y-p.y)*q)}}
  tick();
  for(const k of seats){const b=st[k],m=S.me[k];if(m.done)b[m.help?'help':'wait']+=DT;const n=S.animals.filter(a=>a.o===k).map(a=>a.st+a.fed+a.want.length).join()+m.carry+(S.glow||0)*m.done;if(n!==b.key){b.key=n;b.last=secs}b.gap=Math.max(b.gap,secs-b.last);if(m.done&&!b.done)b.done=+secs.toFixed(0);if(!m.done)b.done=0}}
 for(const k in st)U(st[k].id);o.phase=S.phase;o.secs=+secs.toFixed(0);o.asleep=S.naps+'/'+S.animals.length;o.players=Object.fromEntries(seats.map(k=>[who[k]+' '+k,{wait:Math.round(st[k].wait),help:Math.round(st[k].help),done:st[k].done||o.secs,longestGap:+st[k].gap.toFixed(1)}]));return o}
// from the elephant to the title screen
function ending(n){const S=zoo.S,e=S.ele,o={};run(1.4);const x0=e.x,ids=[...Array(n)].map((_,i)=>11+i);ids.slice(1).forEach((p,i)=>D(p,e.x-120+i*60,e.y));run(1);o.oneHandShort=Math.round(e.x-x0);const x1=e.x;D(ids[0],e.x+150,e.y+40);run(1);o.allHands=Math.round(e.x-x1);
 for(let i=0;i<600&&S.phase==='elephant';i++){ids.forEach((p,i)=>M(p,e.x-120+i*60,e.y));tick()}ids.forEach(U);S.stars.forEach((s,i)=>{D(20+i,s.x,s.y);U(20+i)});o.stars=S.phase;run(3.5);o.title=document.getElementById('title').textContent;return o}
const FAMILY={left:'three',bottomLeft:'four',right:'six',bottomRight:'adult',top:'adult'},KIDS={left:'three',bottomLeft:'four',right:'six'};
// round length for slower families: everyone at a share of the usual speed
const lengths=(speeds=[1,.5,.35],n=3)=>Object.fromEntries(speeds.map(v=>{const was=structuredClone(KID);for(const k in KID)KID[k][0]*=v;const r=[...Array(n)].map(()=>round(FAMILY));Object.assign(KID,was);return[v,r.map(q=>q.secs+(q.phase==='elephant'?'':q.phase)+' gap '+Math.max(...Object.values(q.players).map(p=>p.longestGap)))]}));
const pt={D,M,U,btn,run,lock,round,ending,lengths,KID,FAMILY,KIDS};window.pt=pt;
pt.all=()=>{zoo.setSound(false);const o={};o.family=round(FAMILY);o.familyEnd=ending(5);o.kids=round(KIDS);o.kidsEnd=ending(3);o.solo=round({left:'four'});o.soloEnd=ending(1);
 // ownership: another player's piece can't take or tuck in my animals
 zoo.setHands(2);zoo.mem.lv={};zoo.mem.seat={};btn('go');lock();let S=zoo.S;S.acts=[];S.animals.forEach(q=>q.later=null);const [a]=S.animals.filter(a=>a.o==='left'),P=S.pieces;Object.assign(a,{x:500,y:550});P.left.x=112;P.left.y=450;P.right.x=500;P.right.y=550;run(1);o.strangerIgnored=a.st==='roam'&&!a.fed;
 a.toys=[a.toy];a.st='pen';a.x=112;a.y=560;S.me.right.carry=a.toy;P.right.x=150;P.right.y=560;P.left.x=700;P.left.y=600;run(1);o.strangerCantTuckIn=a.st==='pen';S.me.left.carry=a.toy;P.left.x=150;P.left.y=640;run(.5);o.ownerDelivers=a.st;P.left.x=700;D(9,P.right.x,P.right.y);for(let i=0;i<30;i++)M(9,a.x+(i%2)*60,a.y);U(9);o.strangerPieceCantRub=a.st==='tuck';P.right.x=1000;D(9,a.x,a.y);for(let i=0;i<3;i++)M(9,a.x+(i%2?0:60),a.y);o.halfTucked=a.st==='tuck'&&a.tuck>.2;for(let i=0;i<8;i++)M(9,a.x+(i%2)*60,a.y);U(9);o.fingerTucks=a.st;const nb=S.berries.length;D(9,a.x,a.y);U(9);o.patSnores=S.berries.length===nb;
 // wrong toy, crossing the river, going quiet
 const b=S.animals.filter(q=>q.o==='left')[1];Object.assign(b,{st:'follow',fed:true,x:1300,y:600});P.left.x=600;P.left.y=600;let up=0;for(let i=0;i<300&&b.x>800;i++){tick();up=Math.max(up,S.bridges[1].p)}o.crossed=b.x<800&&up===1;
 {const z=S.animals.filter(q=>q.o==='left')[2];Object.assign(z,{st:'pen',toy:'ball',toys:['ball']});S.me.left.carry='ball';P.left.x=800;P.left.y=196;run(2);o.wantedToyKept=S.me.left.carry==='ball';z.toy='bear';run(1);o.level1TakesOnlyWhatsWanted=S.me.left.carry===null;zoo.mem.lv[zoo.seats.left.id]=2;S.me.left.carry='ball';run(1);o.unwantedToySwaps=S.me.left.carry==='boat';delete zoo.mem.lv[zoo.seats.left.id];}
 {const z=S.animals.filter(q=>q.o==='left')[1];Object.assign(z,{st:'tuck',tuck:0,bedT:0});run(24);o.tucksItselfAtLast=z.st}
 S.animals.forEach(q=>q.dreamT=0);for(const k in S.me)Object.assign(S.me[k],{dreams:0,nap:1e9});const sl=()=>S.animals.filter(q=>q.st==='sleep').length,s0=sl(),was=S.animals.filter(q=>q.st==='sleep');S.acts=[{what:'owl',t:0,f:0}];run(1.1);D(9,300,600);o.warningOk=!S.owl.caught;U(9);run(2.5);D(9,300,600);o.owlGiggles=S.owl.caught;U(9);run(2);o.triesAgain=!!S.owl&&!S.owl.caught;run(2.9);D(9,300,600);U(9);o.secondGiggle=S.owl.caught;run(3);o.owlLeaves=!S.owl;o.nobodyWoke=was.every(q=>q.st==='sleep');if(sl()!==s0)o.napsDuringOwl=s0+' to '+sl();
 {const n=zoo.say;S.me.left.idle=14;S.hush=0;run(.1);o.hint=!!zoo.trail('left')}
 S.acts=[{what:'cloud',t:0,f:0}];run(.1);o.cloud=!!S.cloud;run(25);o.cloudLeavesAlone=!S.cloud;
 S.t=1e9;zoo.mem.moon=1;run(5);o.timeout=document.getElementById('title').textContent;
 zoo.setHands(3);btn('go');lock();S=zoo.S;S.animals.forEach(q=>q.st='sleep');S.animals[0].st='tuck';S.animals[0].tuck=.99;S.animals[0].bedT=99;run(1.6);{const x=S.ele.x;run(15);o.elephantWaits=S.ele.x===x;run(15);o.elephantGoesAlone=S.phase}zoo.menu();zoo.mem.lv={};zoo.mem.seat={};return o};
// wandering off for a drink or a snack
pt.wander=()=>{zoo.setSound(false);const o={};zoo.setHands(2);zoo.mem.lv={};zoo.mem.seat={};const ids=zoo.mem.who,start=lv=>{zoo.mem.lv={[ids[0]]:lv,[ids[1]]:lv};zoo.menu();btn('go');lock();const S=zoo.S;S.acts=[];return S},mine=S=>S.animals.filter(q=>q.o==='left');
 for(const lv of[1,2,3]){const A=mine(start(lv));o['level'+lv]=[A.length,A.filter(a=>a.later).length,A.filter(a=>a.later?.length>1).length,!A[0].later].join()}
 const only=(S,want,x,y)=>{const A=mine(S);A.forEach(q=>{q.st='sleep';q.later=null});const a=A[1];Object.assign(a,{st:'follow',fed:true,later:want,legs:1e9,x,y});return a};
 let S=start(1),P=S.pieces,a=only(S,['snack'],600,560);P.left.x=520;P.left.y=560;a.legs=0;P.left.x=300;run(.3);o.runsOff=a.st==='roam'&&a.want[0]==='snack';P.left.x=a.x;P.left.y=a.y;run(.3);o.cantGrabAtOnce=a.st==='roam';run(1.3);P.left.x=a.x;P.left.y=a.y;run(.3);o.caughtAgain=a.st==='follow';
 P.right.x=800;P.right.y=560;P.left.x=150;P.left.y=560;run(5);o.refusesBed=a.st==='follow'&&a.want.length===1;P.left.x=800;P.left.y=600;run(4);o.riverWontFeed=a.want.length===1;P.left.y=940;run(4);o.treeFeeds=a.want.length===0;P.left.x=150;P.left.y=560;run(6);o.thenBed=a.st;
 S=start(1);P=S.pieces;a=only(S,['drink'],400,560);P.left.x=150;P.left.y=560;run(.2);o.asksAtTheDoor=a.want.length===1;run(1.5);P.left.x=a.x;P.left.y=a.y;run(.3);P.left.x=860;P.left.y=560;run(5);o.riverGivesDrink=a.want.length===0&&a.st==='follow';
 S=start(3);P=S.pieces;a=only(S,['drink','snack'],1300,560);P.left.x=1250;P.left.y=560;zoo.stray(a,P.left);o.shown=a.see>0;run(4);o.thenHidden=a.see<0;P.left.x=a.x;P.left.y=a.y;run(.3);const slide=(x,y)=>{for(let i=0;i<150;i++){const p=P.left,d=Math.hypot(x-p.x,y-p.y)||1,f=Math.min(1,200*.03/d);p.x+=(x-p.x)*f;p.y+=(y-p.y)*f;run(.03)}};   // like a hand would: a jump leaves the animal behind
 slide(1360,230);run(1.5);o.anyOrder=a.want.join();slide(1060,560);run(3);o.both=a.want.length===0;
 S=start(2);P=S.pieces;a=only(S,['drink','snack'],500,560);zoo.stray(a,P.left);P.left.x=1700;P.left.y=560;let t=0;while(a.want.length&&t<90){run(.5);t+=.5}o.managesAlone=a.want.length===0;o.aloneSecs=t;
 S=start(1);P=S.pieces;a=only(S,['drink'],500,560);zoo.stray(a,P.left);P.left.x=300;P.left.y=700;run(1.4);S.me.left.idle=12.9;S.hush=0;run(.3);o.hint=!!zoo.trail('left');
 // someone on their last animal takes one from a player who is far behind, but never below three, and never one already fed
 {const S=start(1),A=mine(S),R=S.animals.filter(q=>q.o==='right');A.slice(0,4).forEach(q=>q.st='sleep');A[4].st='roam';A[4].later=null;R.filter(q=>q.st==='roam').forEach(q=>q.fed=true);const n=S.animals.length;run(.1);const own=k=>S.animals.filter(q=>q.o===k).length;o.shares=own('left')===6&&own('right')===4&&S.animals.length===n;run(3);o.sharesOnce=own('right')===4}
 // bad dreams
 {const d=()=>{const S=start(1),A=mine(S);S.animals.forEach(q=>q.later=null);Object.assign(A[0],{st:'sleep',tuck:1,x:112,y:560});S.pieces.left.x=700;S.pieces.left.y=600;zoo.dream(A[0]);return A[0]};let a=d();D(9,a.x,a.y);U(9);D(9,a.x,a.y);U(9);o.twoPatsNotYet=a.st==='dream';D(9,a.x,a.y);U(9);o.threePats=a.st==='sleep';
  a=d();P=zoo.S.pieces;P.right.x=a.x;P.right.y=a.y;run(3);o.strangerCantHug=a.st==='dream';P.right.x=1500;P.left.x=a.x+40;P.left.y=a.y;run(1.8);o.ownerHugs=a.st==='sleep';a=d();run(21);o.calmsAlone=a.st==='sleep';
  a=d();zoo.S.animals.forEach(q=>q.st='sleep');zoo.S.animals[1].st='tuck';a.dreamt=false;a.dreamT=.1;run(.5);o.noDreamAtTheEnd=a.st==='sleep'}
 zoo.menu();zoo.mem.lv={};zoo.mem.seat={};return o};
// the dotted trail, and helping whoever is behind
pt.help=()=>{zoo.setSound(false);const o={},start=(n,lv)=>{zoo.setHands(n);zoo.mem.seat={};zoo.mem.lv={};if(lv)zoo.mem.who.forEach(i=>zoo.mem.lv[i]=lv);zoo.menu();btn('go');lock();const S=zoo.S;S.acts=[];for(const k in S.me)S.me[k].rest=0;run(.2);S.animals.forEach(q=>{q.later=null;q.out=0});return S},mine=(S,k)=>S.animals.filter(a=>a.o===k),park=(S,k,x,y)=>{S.pieces[k].x=x;S.pieces[k].y=y};
 let S=start(2),A=mine(S,'left');run(.1);o.trailAtOnce=!!zoo.trail('left');
 // a toy right beside its player still gets a trail through the middle
 S=start(3);A=mine(S,'bottomLeft');A.forEach(q=>q.st='sleep');Object.assign(A[0],{st:'pen',toy:'blanket',toys:['blanket'],x:470,y:950});park(S,'bottomLeft',500,900);run(.1);{const t=zoo.trail('bottomLeft');o.curves=t.pic==='blanket'&&Math.min(...t.pts.map(q=>q.y))<760}
 S=start(2,3);A=mine(S,'left');A[1].st='sleep';run(1);o.level3WaitsFirst=!zoo.trail('left');park(S,'left',112,750);A[0].st='pen';A[0].x=112;A[0].y=560;A.slice(2).forEach(q=>q.st='sleep');run(8);o.level3ShowsLater=!!zoo.trail('left');
 // helping: right is finished, left still has two
 const two=()=>{const S=start(2),A=mine(S,'left');zoo.mem.lv[zoo.seats.right.id]=2;   // level 1 players are never sent to help
  S.animals.forEach(q=>{q.st='sleep';q.dreamt=true});Object.assign(A[0],{st:'pen',toy:'boat',toys:['boat'],x:112,y:560});Object.assign(A[1],{st:'pen',toy:'ball',toys:['ball'],x:112,y:480});park(S,'left',300,700);park(S,'right',1500,600);return S};
 S=two();zoo.mem.lv={};park(S,'right',1500,1000);run(.3);o.level1StaysHome=!S.me.right.help&&S.flies.length>0;
 S=two();run(.3);A=mine(S,'left');const h=S.me.right.help;o.helps=!!h&&h!==S.me.left.on;const T=TOY[h.toy];park(S,'right',T.x,T.y);run(.7);o.helperCarries=S.me.right.carry===h.toy;park(S,'right',200,h.y);run(.2);o.helperDelivers=h.st==='tuck';h.tuck=.95;D(9,S.pieces.right.x,S.pieces.right.y);for(let i=0;i<6;i++)M(9,h.x+(i%2)*60,h.y);U(9);o.helperTucks=h.st==='sleep';run(.2);o.leavesTheLastOne=!S.me.right.help;run(9);o.smallChildGetsLonger=!S.me.right.help;run(9);o.stepsInWhenStuck=S.me.right.help===A.find(a=>a.st!=='sleep');
 // the first animals hop out of bed; after that they pop up out of the grass, away from the sleeper, who stays put
 zoo.setHands(2);zoo.mem.seat={};zoo.mem.lv={};zoo.menu();btn('go');lock();{const S=zoo.S,A=mine(S,'left'),out=A.find(q=>q.st==='roam');S.acts=[];o.firstFromBed=!out.tuft&&out.ox<200;const o1=A.filter(q=>q.st==='roam');run(1);o1.forEach(q=>{q.later=null;q.dreamt=true;Object.assign(q,{st:'tuck',tuck:.99,bedT:99,x:112,y:560})});let n=null,t=0;while(!n&&t<200){tick();t++;n=A.find(q=>q.st==='roam'&&!o1.includes(q))}o.nextFromGrass=!!n&&n.tuft===true&&n.ox===n.x&&n.x>300;o.sleeperAlone=t/30>.7}
 S=two();S.me.left.carry=null;run(.1);{const at=S.me.left.aim,T=TOY[at.pic];park(S,'right',T.x,T.y);run(.1);const q=S.me.left.aim.to;o.coveredToyMoves=Math.hypot(q.x-T.x,q.y-T.y)>120;park(S,'left',q.x,q.y);run(1);o.coveredToyCanBeTaken=S.me.left.carry===at.pic}
 S=two();A=mine(S,'left');Object.assign(A[1],{st:'roam',fed:true,x:600,y:600});Object.assign(A[0],{st:'dream',bedT:0,pats:0});run(.2);o.claimsRoamer=S.me.right.help===A[1];park(S,'right',A[1].x,A[1].y);run(.4);o.followsHelper=A[1].st==='follow'&&A[1].by==='right';for(let x=600;x>150;x-=8){park(S,'right',x,560);tick()}run(4);o.helperLeadsHome=A[1].st==='pen';
 zoo.menu();zoo.mem.lv={};zoo.mem.seat={};return o};
pt.lobby=()=>{const o={},k=()=>Object.fromEntries(Object.entries(zoo.seats).map(([a,b])=>[a,b.id])),tap=(x,y)=>{D(1,x,y);U(1)};zoo.setSound(false);zoo.mem.seat={};zoo.mem.lv={};zoo.setHands(3);zoo.lobby();
 o.three=k();o.spots=Object.keys(zoo.S.lock);tap(112,755);tap(470-195,196);o.movedToEmptySeat=k();o.spotsAfter=Object.keys(zoo.S.lock);zoo.lobby();o.remembered=k();
 const who=zoo.seats.right.id;tap(1808,765);o.level=zoo.mem.lv[who];tap(1808,765);tap(1808,765);o.levelWraps=zoo.mem.lv[who];
 let T=zoo.S;const drag=(q,k)=>{D(1,T.pieces[q].x,T.pieces[q].y);M(1,T.lock[k].x,T.lock[k].y);U(1);run(1.2)},[a,b]=Object.keys(T.lock);
 drag('orange ship',a);drag('orange robot',b);o.sameColorOk=[zoo.worn[a],zoo.worn[b],T.lock[a].on&&T.lock[b].on];
 D(1,T.pieces['orange ship'].x,T.pieces['orange ship'].y);M(1,960,900);U(1);run(.6);o.liftClears=!T.lock[a].on&&!zoo.worn[a];drag('pink robot',a);o.changedMind=zoo.worn[a];tap(960,560);o.waitsForAll=zoo.S.phase;
 zoo.pause();btn('go');o.pauseReturns=zoo.S.phase;zoo.lobby();lock({[a]:'yellow ship'});o.wornInPlay=zoo.worn[a];o.afterLock=zoo.S.phase;zoo.mem.seat={};zoo.mem.lv={};return o};
// A stand-in for a real Board, following the documented contact snapshot
pt.board=()=>{const o={},k=devicePixelRatio||1,px=(x,y)=>{const r=cv.getBoundingClientRect();return{x:(r.left+x/1920*r.width)*k,y:(r.top+y/1080*r.height)*k}};
 const P={},F={};let ended=[];const R=zoo.real,frame=()=>{R.frame([...Object.values(P),...Object.values(F),...ended].map(c=>({...c,...px(c.x,c.y)})));ended=[]};
 const put=(id,x,y,t=false)=>{P[id]={contactId:100+id,glyphId:id,x,y,orientation:0,isTouched:t};frame()},lift=id=>{delete P[id];frame()};
 const tap=(id,x,y)=>{F[id]={contactId:id,glyphId:0,x,y,orientation:0,isTouched:true};frame();const f=F[id];delete F[id];ended=[{...f,ended:true}];frame()};
 zoo.mem.map={};zoo.mem.ask=true;zoo.mem.known={3:'yellow ship'};zoo.mem.seat={};zoo.mem.lv={};zoo.setSound(false);R.attach();zoo.setHands(3);zoo.lobby();const L=zoo.S.lock,pic=(id,q)=>tap(id,zoo.PIECES[q].x,zoo.PIECES[q].y);
 // 7 and 5 are new to the game, 3 is known
 put(7,L.left.x,L.left.y);run(.5);o.halfway=L.left.fill>.4&&!L.left.on;run(.6);o.asks=zoo.S.ask;put(5,L.right.x,L.right.y);run(1.1);o.asksOneAtATime=zoo.S.ask;pic(50,'pink robot');run(.1);o.named=[L.left.on,zoo.worn.left];
 o.thenAsks=zoo.S.ask;pic(51,'pink robot');run(.1);o.cantReuseName=zoo.S.ask==='right';pic(52,'pink ship');run(.1);put(3,L.bottomLeft.x,L.bottomLeft.y);run(1.1);o.knownNotAsked=[zoo.S.ask,zoo.worn.bottomLeft];
 o.locked=Object.values(L).filter(q=>q.on).length;o.map={...zoo.mem.map};o.known={...zoo.mem.known};
 lift(3);run(.2);o.flickerKeepsLock=L.bottomLeft.on;run(.6);o.liftUnlocks=!L.bottomLeft.on&&!zoo.S.ready;
 P[90]={contactId:190,glyphId:5,x:L.bottomLeft.x,y:L.bottomLeft.y,orientation:0,isTouched:false};frame();run(1.2);o.twinRefused=L.bottomLeft.taken&&!L.bottomLeft.on;delete P[90];
 lift(7);run(.7);put(7,L.bottomLeft.x,L.bottomLeft.y);put(3,L.left.x,L.left.y);run(1.2);o.swapped=[zoo.worn.left,zoo.worn.bottomLeft];
 lift(7);lift(3);run(.7);put(7,L.left.x,L.left.y);put(3,L.bottomLeft.x,L.bottomLeft.y);run(1.2);tap(2,960,560);o.playStarts=zoo.S.phase;
 const S=zoo.S;S.acts=[];S.animals.forEach(q=>q.later=null);const a=S.animals.find(a=>a.o==='bottomLeft');Object.assign(a,{x:500,y:600,toys:[a.toy],out:0});put(3,520,620);run(1.5);o.pieceFeeds=[a.st,a.fed];
 lift(3);run(1.5);o.liftedPieceStopsLeading=a.st;put(3,470,900);Object.assign(a,{x:470,y:800,st:'follow'});run(2);o.home=a.st;put(3,TOY[a.toy].x,TOY[a.toy].y);run(.2);o.pauseNeeded=!S.me.bottomLeft.carry;run(.5);o.carry=S.me.bottomLeft.carry===a.toy;put(3,470,900);run(.2);o.delivered=a.st;for(let i=0;i<12;i++)put(3,a.x+(i%2)*60,a.y,true);o.pieceTucks=a.st;{const z=S.animals.find(q=>q.o==='bottomLeft'&&q!==a);Object.assign(z,{st:'tuck',tuck:0,bedT:0,x:500,y:950});put(3,470,900);for(let i=0;i<14;i++){F[60]={contactId:60,glyphId:0,x:z.x+(i%2)*50,y:z.y,orientation:0,isTouched:true};frame()}delete F[60];frame();o.fingerBesidePieceTucks=z.st}put(3,470,900);
 const n=S.berries.length;tap(1,700,700);o.fingerBerry=S.berries.length-n;tap(2,480,890);o.fingerOnPieceIgnored=S.berries.length-n===1;
 S.acts=[{what:'owl',t:0,f:0}];run(4.4);o.owlCalmWhenResting=!!S.owl&&!S.owl.caught;put(3,470,900,true);o.owlSeesHeldPiece=S.owl.caught;put(3,470,900);run(8);
 S.acts=[{what:'cloud',t:0,f:0}];run(.1);const q=S.cloud.puffs[0],r0=q.r;for(let i=0;i<10;i++)put(3,q.x+(i%2)*60,q.y,true);o.pieceRubsCloud=q.r<r0;{const q=S.cloud.puffs.find(p=>p.r);put(3,q.x,q.y);const r1=q.r;for(let i=0;i<8;i++){F[61]={contactId:61,glyphId:0,x:q.x+50+(i%2)*50,y:q.y,orientation:0,isTouched:true};frame()}delete F[61];frame();o.fingerBesidePieceRubsCloud=q.r<r1}S.cloud=null;
 zoo.pause();const r=document.getElementById('go').getBoundingClientRect(),c={contactId:9,glyphId:0,isTouched:true,x:(r.left+r.width/2)*k,y:(r.top+r.height/2)*k};R.frame([c]);R.frame([{...c,ended:true}]);o.menuTapWorks=document.getElementById('panel').hidden;
 // with Board's own list nothing is asked
 for(const id in P)delete P[id];zoo.mem.ask=false;zoo.mem.known={};o.official={};for(const id of[1,2,3,4,5,6,7,8]){zoo.lobby();put(id,zoo.S.lock.left.x,zoo.S.lock.left.y);run(1.2);o.official[id]=[zoo.worn.left,zoo.S.lock.left.on,zoo.S.ask].join();lift(id)}
 zoo.forget();put(1,zoo.S.lock.left.x,zoo.S.lock.left.y);run(1.2);o.wrongColorsAsks=zoo.S.ask;lift(1);zoo.mem.ask=false;zoo.mem.known={};R.on=false;return o};
