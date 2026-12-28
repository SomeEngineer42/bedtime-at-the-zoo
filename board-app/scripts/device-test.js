// Plays a whole round through the real Board SDK, with raw device frames. Needs a page with a mocked window.BoardSDK / window.boardTouch.
const cv=document.getElementById('c'),k=devicePixelRatio||1,live=new Map(),out={};
const send=(o)=>{const r=cv.getBoundingClientRect();boardTouch.onmessage({data:JSON.stringify({c:o.map(c=>({...c,x:(r.left+c.x/1920*r.width)*k,y:(r.top+c.y/1080*r.height)*k}))})})};
const set=(id,g,x,y,o=0,touched=1)=>{const p=live.has(id)?2:1,c={id,g,x,y,o,touched};live.set(id,c);send([{...c,p}])},off=id=>{const c=live.get(id);if(!c)return;live.delete(id);send([{...c,p:3}])};
const tap=(id,x,y)=>{set(id,0,x,y);off(id)},step=(s=1/30)=>zoo.step(s);
const uiTap=el=>{const r=el.getBoundingClientRect(),b=cv.getBoundingClientRect();tap(77,(r.left+r.width/2-b.left)/b.width*1920,(r.top+r.height/2-b.top)/b.height*1080)};
export default async function(){
 zoo.setSound(false);out.subscribed=sim.sub;out.pauseMenuSet=sim.ctx.some(c=>/pause/i.test(c[0])&&JSON.stringify(c[1]).includes('Set up again'));
 // who's playing comes from Board's session, with its avatars
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),names=()=>[...document.querySelectorAll('#who button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':''));
 await wait(600);out.players=names();out.avatars=document.querySelectorAll('#who i[style*="data:image"]').length;
 sim.players.push({playerId:'',sessionId:9,name:'Guest',type:'guest',avatarId:'0'});uiTap(document.querySelector('#who .add'));await wait(300);out.afterAdd=names();
 uiTap(document.getElementById('go'));out.setup=zoo.S.phase;out.seats=Object.fromEntries(Object.entries(zoo.seats).map(([k,p])=>[k,p.name]));
 const NAMES={1:'yellow robot',2:'purple robot',4:'pink robot',6:'yellow ship',8:'orange ship'},G={left:2,bottomLeft:4,right:6,bottomRight:8,top:1},run=n=>{for(let i=0;i<n*30;i++)step()},spots=zoo.S.lock;
 for(const k in G){set(G[k],G[k],spots[k].x,spots[k].y,0,1);run(1.1);if(zoo.S.ask){out.asked=(out.asked||0)+1;const q=zoo.PIECES[NAMES[G[k]]];tap(70,q.x,q.y);run(.1)}}out.worn={...zoo.worn};out.lockedIn=Object.values(spots).filter(q=>q.on).length;zoo.render();out.map={...zoo.mem.map};if(window.stopAtReady)return out;
 tap(60,960,560);out.started=zoo.S.phase;for(const k in G)off(G[k]);
 const S=zoo.S,TOY={boat:[800,196],ball:[1180,196],bear:[1540,196],blanket:[1110,968]},at={};let secs=0,owls=0,clouds=0,was='';
 for(const k in G){at[k]={x:S.pieces[k].x,y:S.pieces[k].y};set(G[k],G[k],at[k].x,at[k].y,0,1)}
 while(S.phase==='play'&&secs<420){secs+=1/30;
  if(S.owl){if(was!=='owl'){owls++;was='owl';for(const k in G)set(G[k],G[k],at[k].x,at[k].y,0,0)}step();continue}          // let go, pieces stay on the table
  if(S.cloud){if(was!=='cloud'){clouds++;was='cloud'}const q=S.cloud.puffs.find(p=>p.r);set(20,0,q.x-40,q.y);set(20,0,q.x+40,q.y);off(20);step();continue}was='';
  for(const k in G){const p=at[k],m=S.me[k],A=S.animals.filter(a=>a.o===k),is=st=>A.filter(a=>a.st===st),by=a=>Math.hypot(a.x-p.x,a.y-p.y),pen=is('pen'),fo=is('follow'),ro=is('roam').sort((a,b)=>by(a)-by(b));
   const hn=m.help&&zoo.need(k),dr=is('dream')[0],tk=is('tuck')[0],t=hn?(hn.pic==='hand'?{x:hn.to.x+((S.t*2|0)%2?45:-45),y:hn.to.y}:hn.to):dr?dr:tk?{x:tk.x+((S.t*2|0)%2?45:-45),y:tk.y}:m.carry&&pen.some(a=>a.toy===m.carry)?m.den:fo.some(a=>a.want.length)?zoo.goal(fo.find(a=>a.want.length)):fo.length>1||fo.length&&!ro.length?m.den:ro[0]||(pen[0]&&{x:TOY[pen[0].toy][0],y:TOY[pen[0].toy][1]});
   if(t){const d=Math.hypot(t.x-p.x,t.y-p.y)||1,v=Math.min(1,10/d);p.x+=(t.x-p.x)*v;p.y+=(t.y-p.y)*v;set(G[k],G[k],p.x,p.y,0,1)}}step()}
 out.round={secs:+secs.toFixed(1),asleep:S.naps,of:S.animals.length,phase:S.phase,owls,clouds};
 for(const k in G)off(G[k]);for(let i=0;i<45;i++)step();const e=S.ele;
 for(let n=0;n<600&&S.phase==='elephant';n++){for(let i=0;i<5;i++)set(30+i,0,e.x-120+i*60,e.y);step()}for(let i=0;i<5;i++)off(30+i);
 S.stars.forEach((s,i)=>tap(40+i,s.x,s.y));for(let i=0;i<110&&S.phase==='won'&&S.end>0;i++)step();
 out.end=[S.phase,document.getElementById('title').textContent,document.getElementById('msg').textContent];
 __board.onAppVisibility?.(false);zoo.restart();const before=document.getElementById('panel').hidden;__board.onAppVisibility?.(false);out.pauses=[before,document.getElementById('panel').hidden];__board.onAppVisibility?.(true);out.resumes=document.getElementById('panel').hidden;
 __board.onPauseResult(JSON.stringify({action:'CUSTOM_ACTION',customButtonId:'menu'}));out.menuButton=!document.getElementById('panel').hidden;
 __board.onPauseResult(JSON.stringify({action:'EXIT_GAME_UNSAVED'}));out.quit=sim.quit;out.calls=[...new Set(sim.ctx.map(c=>c[0]))];return out}
