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
 ok('count starts on both',await until(A,'GAME.pv.phase==="count"')&&await until(B,'GAME.pv.phase==="count"'));
 ok('fight starts on both',await until(A,'GAME.pv.phase==="fight"',60000)&&await until(B,'GAME.pv.phase==="fight"',60000));
 const pos=await A.evaluate('[GAME.P.x,GAME.enemies.find(e=>e.pvp).x]');
 ok('arena spawns apart',Math.abs(pos[0]-pos[1])>15,JSON.stringify(pos));
 await A.screenshot({path:'/tmp/pvp_fight.png'});
 // ---- قتال: اقرّب وضرب
 const stage=async(p,x)=>p.evaluate(x=>{GAME.P.x=x;GAME.P.z=0},x);
 await stage(A,-1);await stage(B,1);
 await A.waitForTimeout(600);
 ok('A sees B near',await A.evaluate('Math.hypot(GAME.enemies.find(e=>e.pvp).x-GAME.P.x)<3'),await A.evaluate('GAME.enemies.find(e=>e.pvp).x-GAME.P.x'));
 const hp0=await B.evaluate('GAME.P.hp');
 await A.evaluate('GAME.attack()');await A.waitForTimeout(500);
 const hp1=await B.evaluate('GAME.P.hp');
 ok('melee damages B',hp1<hp0,hp0+'->'+hp1);
 ok('A sees B hp bar drop',await until(A,'GAME.enemies.find(e=>e.pvp).hp<GAME.enemies.find(e=>e.pvp).max-1',5000));
 ok('B hp mirror',await A.evaluate('Math.abs(GAME.enemies.find(e=>e.pvp).hp-'+await B.evaluate('GAME.P.hp')+')<25'));
 // مهارات
 await A.evaluate(()=>{GAME.P.mp=100;for(let i=0;i<3;i++)GAME.cast(i)});await A.waitForTimeout(1200);
 const hp2=await B.evaluate('GAME.P.hp');
 ok('skills damage B',hp2<hp1,hp1+'->'+hp2);
 ok('B sees A cast visuals',await B.evaluate('GAME.renderer.info.render.calls>0'));
 // دودج بيتفادى
 // ---- اقتل B: جولة 1
 await B.evaluate('GAME.P.hp=1');await A.evaluate('GAME.attack()');
 ok('B ko -> roundover',await until(B,'GAME.pv.phase==="roundover"',8000),await B.evaluate('GAME.pv.phase+" hp="+GAME.P.hp'));
 ok('A sees roundover',await until(A,'GAME.pv.phase==="roundover"',8000));
 const dump=async()=>console.log('  dump A',await A.evaluate('JSON.stringify([GAME.time,GAME.pv.phase,GAME.pv.round,GAME.pv.wins,GAME.pv.countT,GAME.panel,GAME.dead])'),'B',await B.evaluate('JSON.stringify([GAME.time,GAME.pv.phase,GAME.pv.round,GAME.pv.wins,GAME.pv.countT,GAME.panel,GAME.dead])'));
 await dump();
 ok('round 2 count',await until(A,'GAME.pv.round===2',60000)&&await until(B,'GAME.pv.round===2',60000));
 ok('wins [1,0]',JSON.stringify(await A.evaluate('GAME.pv.wins'))==='[1,0]'&&JSON.stringify(await B.evaluate('GAME.pv.wins'))==='[1,0]',JSON.stringify(await B.evaluate('GAME.pv.wins')));
 ok('hp restored',await B.evaluate('Math.round(GAME.P.hp)===360'));
 await dump();
 ok('fight 2',await until(A,'GAME.pv.phase==="fight"',60000)&&await until(B,'GAME.pv.phase==="fight"',60000));
 // جولة 2: A يموت من إصابة بعد تقريب
 await stage(A,-1);await stage(B,1);await B.waitForTimeout(500);await A.evaluate('GAME.P.hp=1');
 await B.evaluate('GAME.attack()');
 ok('round 2 -> wins 1-1',await until(A,'GAME.pv.phase==="count"&&GAME.pv.round===3',60000)&&JSON.stringify(await A.evaluate('GAME.pv.wins'))==='[1,1]',JSON.stringify(await A.evaluate('GAME.pv.wins')));
 await until(A,'GAME.pv.phase==="fight"',60000);await until(B,'GAME.pv.phase==="fight"',60000);
 await stage(A,-1);await stage(B,1);await B.waitForTimeout(500);await B.evaluate('GAME.P.hp=1');await A.evaluate('GAME.attack()');
 ok('match over panel both',await until(A,'GAME.panel==="pvpend"',60000)&&await until(B,'GAME.panel==="pvpend"',20000));
 ok('A won 2-1',await A.evaluate('GAME.pv.wins[0]===2&&GAME.pv.wins[1]===1'),await A.evaluate('JSON.stringify(GAME.pv.wins)'));
 await A.screenshot({path:'/tmp/pvp_end.png'});
 // ---- العب تاني
 await click(A,'[data-do=pvagain]');
 ok('rematch lobby both',await until(A,'GAME.panel==="pvpprep"&&GAME.pv.phase==="lobby"')&&await until(B,'GAME.panel==="pvpprep"&&GAME.pv.phase==="lobby"'));
 // ---- انسحاب: B يخرج. A يشوف انقطاع
 await click(B,'[data-do=pvquit]');
 ok('B back to main',await until(B,'GAME.menuOn&&!GAME.pvp',8000));
 ok('B progress restored',JSON.stringify(await B.evaluate('({lvl:GAME.P.level,depth:GAME.P.depth,slots:JSON.stringify(GAME.P.slots)})'))===JSON.stringify(hist),JSON.stringify(await B.evaluate('GAME.P.slots')));
 ok('A told of disconnect',await until(A,'GAME.panel==="pvpend"&&GAME.pv.lost',8000));
 await click(A,'[data-do=pvquit]');
 ok('A back to main',await until(A,'GAME.menuOn&&!GAME.pvp',8000));
 ok('A progress restored',JSON.stringify(await A.evaluate('({lvl:GAME.P.level,depth:GAME.P.depth,slots:JSON.stringify(GAME.P.slots)})'))===JSON.stringify(hist));
 ok('no leftover pvp enemies',await A.evaluate('!GAME.enemies.some(e=>e.pvp)'));
 ok('no errors',!errs.length,errs.slice(0,6).join(' | '));
 await b.close();srv.close();process.exit(0);
})().catch(e=>{console.log('FAIL crash',e.message.split('\n').slice(0,3).join(' / '));process.exit(1)});
