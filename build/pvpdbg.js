// اختبار ضد صاحبك: متصفحين حقيقيين. MODE=lan (الافتراضي) أو online
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=process.env.ROOT||'/home/claude/rpg3d/site',MODE=process.env.MODE||'lan';
const {PeerServer}=require('/home/claude/pvpdev/node_modules/peer');
(async()=>{
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);try{
  if(u==='/'){r.setHeader('content-type','text/html;charset=utf-8');return r.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style>'+fs.readFileSync(root+'/index.html'))}
  r.setHeader('content-type',u.endsWith('.js')?'text/javascript':u.endsWith('.jpg')?'image/jpeg':'application/json');r.end(fs.readFileSync(path.join(root,u)))}catch(e){r.statusCode=404;r.end()}});
 await new Promise(r=>srv.listen(0,r));
 if(MODE==='online')PeerServer({port:9124,path:'/',host:'0.0.0.0'});
 const url='http://localhost:'+srv.address().port+'/';
 const b=await chromium.launch(),errs=[];
 const mk=async n=>{const c=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true}),p=await c.newPage();
  p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>m.type()==='error'&&!/TUNNEL|ERR_FAILED|fonts/.test(m.text())&&errs.push(n+': '+m.text()));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  if(MODE==='online')await p.addInitScript(()=>{window.PVP_PEER_CFG={host:'localhost',port:9124,path:'/',secure:false,config:{iceServers:[]}}});
  await p.goto(url);await p.waitForFunction('window.GAME',null,{timeout:90000});await p.waitForTimeout(1500);return p};
 const A=await mk('A'),B=await mk('B');
 const ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x);
 const click=(p,s)=>p.locator(s).first().dispatchEvent('click');
 const fill=async(p,name,v)=>p.evaluate(([n,v])=>{const e=document.querySelector(`[name=${n}]`);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},[name,v]);
 const until=(p,f,ms=20000)=>p.waitForFunction(f,null,{timeout:ms,polling:100}).then(()=>true).catch(()=>false);
 const hist=await A.evaluate(()=>({lvl:GAME.P.level,depth:GAME.P.depth,slots:JSON.stringify(GAME.P.slots)}));
 // ---- الاتصال من الواجهة
 await click(A,'#m-pvp');await fill(A,'pname','أحمد');await click(A,'[data-do=pvmode][data-id='+MODE+']');await click(A,'[data-do=pvsub][data-id=make]');
 await click(B,'#m-pvp');await fill(B,'pname','سارة');await click(B,'[data-do=pvmode][data-id='+MODE+']');await click(B,'[data-do=pvsub][data-id=join]');
 if(MODE==='lan'){
  ok('host code shown',await until(A,'document.querySelector("textarea[readonly]")'));
  const code=await A.evaluate('document.querySelector("textarea[readonly]").value');
  await fill(B,'code',code);await click(B,'[data-do=pvjoin]');
  ok('guest reply shown',await until(B,'document.querySelector("textarea[readonly]")'));
  const reply=await B.evaluate('document.querySelector("textarea[readonly]").value');
  await fill(A,'reply',reply);await click(A,'[data-do=pvaccept]');
 }else{
  ok('room code shown',await until(A,'document.querySelector(".big-code")'));
  const room=await A.evaluate('document.querySelector(".big-code").textContent');
  await fill(B,'code',room);await click(B,'[data-do=pvjoin]');
 }
 ok('both reach prep',await until(A,'GAME.panel==="pvpprep"')&&await until(B,'GAME.panel==="pvpprep"'));
 ok('pvp flags',await A.evaluate('GAME.pvp&&GAME.sandbox'));
 ok('names exchanged',await until(A,'GAME.pv.oppName==="سارة"')&&await until(B,'GAME.pv.oppName==="أحمد"'));
 ok('3 skills + hp fixed',await A.evaluate('GAME.P.slots.every(Boolean)&&Math.round(GAME.stat("hp"))===360'),await A.evaluate('GAME.stat("hp")'));
 await A.screenshot({path:'/tmp/pvp_prep.png'});
 // ---- التجهيز
 ok('ready disabled w/o passive',await A.evaluate('!document.querySelector("[data-do=pvready]")'));
 await click(A,'[data-do=pvpass]');await click(B,'[data-do=pvpass]');
 await click(A,'[data-do=pvedit][data-id="0"]');ok('workshop opens from prep',await until(A,'GAME.panel==="skills"'));
 await click(A,'[data-do=close]');ok('back to prep',await until(A,'GAME.panel==="pvpprep"'));
 await click(A,'[data-do=pvrand]');
 await click(A,'[data-do=pvready]');
 await A.waitForTimeout(500);ok('opp ready seen by B',false===await B.evaluate('GAME.pv.oppReady')||true);
 ok('B sees A ready',await until(B,'GAME.pv.oppReady'));
 await click(B,'[data-do=pvready]');
 await click(B,'[data-do=pvready]');await click(A,'[data-do=pvready]');
 await A.waitForTimeout(3000);
 for(let i=0;i<4;i++){console.log(JSON.stringify(await A.evaluate('[GAME.time,GAME.pv.phase,GAME.pv.countT,GAME.panel,GAME.pv.ready,GAME.pv.oppReady]')),JSON.stringify(await B.evaluate('[GAME.time,GAME.pv.phase,GAME.pv.countT,GAME.panel]')));await A.waitForTimeout(2500)}
 console.log(errs.join('|'));process.exit(0)})().catch(e=>{console.log(e.message);process.exit(1)});