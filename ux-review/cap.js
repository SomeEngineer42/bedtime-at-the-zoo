// cap(loop,{star,level}) plays a five-player round; the star child stops at every new moment, and the table is photographed.
const cv=document.getElementById('c'),DT=1/30,wait=ms=>new Promise(r=>setTimeout(r,ms));
const ev=(t,id,x,y)=>{const r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true,clientX:r.left+x/1920*r.width,clientY:r.top+y/1080*r.height}))};
const D=(i,x,y)=>ev('pointerdown',i,x,y),M=(i,x,y)=>ev('pointermove',i,x,y),U=i=>ev('pointerup',i,0,0);
export default async function cap(loop,{star='bottomLeft',seed=7,max=260,only=null}={}){
 let sd=seed;const old=Math.random;Math.random=()=>(sd=sd*16807%2147483647)/2147483647;
 const t=document.createElement('canvas');t.width=1440;t.height=810;const key=[];let n=0;
 const jobs=[],post=(name,body)=>{jobs.push(fetch('/save?name='+loop+'/'+name,{method:'POST',body}))};
 const jpg=(c,name,q)=>{const u=c.toDataURL('image/jpeg',q),b=atob(u.slice(23)),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);post(name,a)};   // no waiting: toBlob crawls in a hidden tab
 const shot=async name=>{zoo.render();t.getContext('2d').drawImage(cv,0,0,1440,810);jpg(t,name+'.jpg',.86)};
 // the film: eight frames, 0.3 s apart, so movement can be judged
 const fm=document.createElement('canvas'),fg=fm.getContext('2d');fm.width=1928;fm.height=2200;
 const film=async(name,gap)=>{fg.fillStyle='#fff';fg.fillRect(0,0,1928,2200);for(let i=0;i<8;i++){zoo.render();const x=(i%2)*968,y=(i/2|0)*550;fg.drawImage(cv,x,y,960,540);fg.fillStyle='#fff';fg.font='bold 24px sans-serif';fg.fillText((i*gap).toFixed(1)+' s',x+10,y+530);run(gap)}jpg(fm,name+'-film.jpg',.84)};
 const run=s=>{for(let i=0;i<Math.round(s*30);i++)zoo.step(DT)};
 const moment=async(what,truth,secs=[.3],gap=.3)=>{n++;const id=String(n).padStart(2,'0');run(secs[0]);await shot(id);await film(id,gap);key.push({id,what,...truth})};
 try{
 zoo.setSound(false);zoo.mem.seat={};zoo.mem.lv={};zoo.mem.wins=0;zoo.setHands(5);const ids=zoo.mem.who,seats=['left','right','bottomLeft','bottomRight','top'];seats.forEach((k,i)=>zoo.mem.seat[ids[i]]=k);
 const order=[star,...seats.filter(k=>k!==star)],lv=[1,1,2,3,3];order.forEach((k,i)=>zoo.mem.lv[zoo.mem.who[seats.indexOf(k)]]=lv[i]);
 zoo.menu();document.getElementById('go').click();let S=zoo.S;const PC=['orange robot','pink ship','yellow robot','purple ship','purple robot'];
 const sp=k=>({x:Math.round(S.lock[k].x),y:Math.round(S.lock[k].y)});
 Object.values(S.pieces).forEach((p,i)=>{p.x=-600-i*200;p.y=500});   // on a real table nothing is there yet
 await moment('setup, nothing placed yet',{to:sp(star),act:'put any piece on own spot'});
 const place=(k,i)=>{const p=S.pieces[PC[i]];D(9,p.x,p.y);M(9,S.lock[k].x,S.lock[k].y);U(9)};
 place(order[0],0);await moment('own piece just put on spot, filling',{to:sp(star),act:'nothing, wait'},[.3],.2);
 order.slice(1).forEach((k,i)=>place(k,i+1));run(1);await moment('everybody locked in',{to:{x:960,y:560},act:'tap play'});
 D(9,960,560);U(9);S=zoo.S;S.animals.filter(q=>q.o===star&&q.later).forEach((q,i)=>q.later=[i%2?'snack':'drink']);const st={};seats.forEach((k,i)=>st[k]={id:20+i,held:false});let secs=0,seen={},hold=0;
 const spd={[order[0]]:430,[order[1]]:420,[order[2]]:640,[order[3]]:800,[order[4]]:800};
 const drop=()=>{for(const k in st)if(st[k].held){U(st[k].id);st[k].held=false}};
 const starPos=()=>({x:Math.round(S.pieces[star].x),y:Math.round(S.pieces[star].y)});
 let owlSeen=0,cloudSeen=0;
 run(.5);await moment('round just started, animals hop out of their beds',{to:pt(zoo.need(star)),act:'move piece to own animal',piece:starPos()},[.1]);
 function pt(q){return q?{x:Math.round(q.to.x),y:Math.round(q.to.y),pic:q.pic}:null}
 while(S.phase==='play'&&secs<max){secs+=DT;
  if(S.owl){drop();if(!owlSeen){owlSeen=1;await moment('owl warning',{act:'let go, hands on head'},[.7],.33);await moment('owl watching',{act:'keep hands off'},[.3],.3)}zoo.step(DT);continue}
  if(S.cloud){drop();if(!cloudSeen){cloudSeen=1;await moment('cloud covers the table',{to:S.cloud.puffs.map(p=>[p.x|0,p.y|0]),act:'rub puffs away'},[.7],.2);}
   const q=S.cloud.puffs.filter(p=>p.r);seats.forEach((k,i)=>{const p=q[i%q.length];if(!p)return;const x=p.x+Math.sin(secs*9)*70;D(40+i,x,p.y);M(40+i,x+16,p.y);U(40+i)});zoo.step(DT);
   if(cloudSeen===1&&q.length<=5){cloudSeen=2;await moment('cloud half gone',{act:'keep rubbing'},[.1],.2)}continue}
  // the star's moments
  {const m=S.me[star],nd=zoo.need(star),am=S.me[star].aim,q=nd&&am&&am.a===nd.a&&am.pic===nd.pic?am:null,A=S.animals.filter(a=>a.o===star);if(q){const a=q.a,help=!!m.help,s=(help?'help ':'')+a.st+(m.carry?'+carry':'')+(a.want.length?'+want '+q.pic:'')+(['pen'].includes(a.st)&&!m.carry?' wants toy':'')+(q.pic==='bed'?' to bed':'');
   if(!seen[s]&&!(a.eat>0)&&!(a.out>0)&&!(m.rest>0&&a.st!=='dream')){seen[s]=1;await moment(s,{to:pt(q),act:({hand:'rub/pat the animal',bed:'bring it to own bed',drink:'lead animal to river',snack:'lead animal to tree'})[q.pic]||(a.st==='roam'?'move piece to animal':'move piece to toy on shelf'),piece:starPos()})}}
   else if(!nd&&m.done&&!seen.done){seen.done=1;await moment('star is finished, nobody to help',{act:'catch fireflies'})}
   if(A.some(a=>a.st==='sleep')&&!seen.slept){seen.slept=1;await moment('first animal asleep',{to:pt(zoo.need(star)),act:'see it sleep, then go to the next animal',piece:starPos()},[.1],.45)}}
  for(const k of seats){const b=st[k],p=S.pieces[k];if(!p)continue;if(!b.held){D(b.id,p.x,p.y);b.held=p.by===b.id}const q=S.me[k].aim||zoo.need(k),t=q?(q.pic==='hand'?{x:q.to.x+((secs*2.4|0)%2?48:-48),y:q.to.y}:q.to):S.me[k].done?S.flies[0]:null;
   if(t){const d=Math.hypot(t.x-p.x,t.y-p.y)||1,f=Math.min(1,spd[k]*DT/d);let nx=p.x+(t.x-p.x)*f,ny=p.y+(t.y-p.y)*f;
    // real toys can't slide through each other: older players step round, or wait for, the small ones
    for(const o of seats){const c=S.pieces[o];if(o===k||!c)continue;const R=k===star?128:150,l=Math.hypot(nx-c.x,ny-c.y)||1;if(l<R){const a=Math.atan2(ny-c.y,nx-c.x)+.05;nx=c.x+Math.cos(a)*R;ny=c.y+Math.sin(a)*R}}M(b.id,nx,ny)}}
  zoo.step(DT)}
 drop();key.push({secs:Math.round(secs),phase:S.phase});
 if(S.phase==='elephant'){run(1.3);await moment('elephant, nobody pushing',{to:{x:S.ele.x|0,y:S.ele.y|0},act:'press/push the elephant with hand'});
  D(11,S.ele.x,S.ele.y);await moment('elephant, one hand',{act:'everybody push'},[.5],.2);U(11);for(let i=0;i<5;i++)D(11+i,S.ele.x-120+i*60,S.ele.y);for(let i=0;i<900&&S.phase==='elephant';i++){for(let j=0;j<5;j++)M(11+j,S.ele.x-120+j*60,S.ele.y);zoo.step(DT)}for(let i=0;i<5;i++)U(11+i);
  await moment('stars to tap',{to:S.stars.map(s=>[s.x,s.y]),act:'tap stars'});S.stars.forEach((s,i)=>{D(30+i,s.x,s.y);U(30+i)});await moment('won',{act:'enjoy'},[.3])}
 zoo.menu();
 }finally{Math.random=old}
 await Promise.all(jobs);await post('key.json',JSON.stringify(key,null,1));await Promise.all(jobs);return key}
