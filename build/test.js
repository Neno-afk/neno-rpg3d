const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root='/home/claude/rpg3d/site';
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];try{
 if(u==='/'){r.setHeader('content-type','text/html;charset=utf-8');return r.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style>'+fs.readFileSync(root+'/index.html'))}
 r.setHeader('content-type',u.endsWith('.js')?'text/javascript':'application/json');r.end(fs.readFileSync(path.join(root,u)))}catch(e){r.statusCode=404;r.end()}}).listen(8766,async()=>{
 const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true});
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>['error','warning'].includes(m.type())&&!m.text().includes('GL Driver')&&errs.push(m.text()));
 await p.goto('http://localhost:8766/');
 try{await p.waitForFunction('window.GAME',null,{timeout:90000})}catch(e){console.log('fail',errs);process.exit(1)}
 await p.waitForTimeout(3000);await p.screenshot({path:'a.png'});
 const cdp=await ctx.newCDPSession(p);const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id])=>({x,y,id}))});
 const ctr=async s=>{const r=await p.locator(s).boundingBox();return [r.x+r.width/2,r.y+r.height/2]};
 const tap=async s=>{const c=await ctr(s);await T('touchStart',[[...c,7]]);await T('touchEnd',[]);await p.waitForTimeout(400)};
 const x0=await p.evaluate(()=>GAME.P.x);
 await T('touchStart',[[120,300,1]]);await T('touchMove',[[180,290,1]]);const a=await ctr('#attack');
 await T('touchStart',[[180,290,1],[...a,2]]);await p.waitForTimeout(900);await T('touchEnd',[]);
 console.log('moved',(await p.evaluate(()=>GAME.P.x))-x0);
 for(let i=0;i<30;i++){
  const st=await p.evaluate(()=>{const P=GAME.P,e=GAME.enemies.filter(e=>e.state!=='dead').sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];return{dead:GAME.dead,dx:e?e.x-P.x:0,dz:e?e.z-P.z:0}});
  if(st.dead){await p.screenshot({path:'dead.png'});await tap('#revive');console.log('revived');continue}
  const l=Math.hypot(st.dx,st.dz)||1,t=[120+(l>2?st.dx/l*50:0),300+(l>2?st.dz/l*50:0),1];
  await T('touchStart',[[120,300,1]]);await T('touchMove',[t]);
  const q=await ctr(['#attack','#s0','#attack','#s1','#attack','#s2'][i%6]);await T('touchStart',[t,[...q,2]]);await p.waitForTimeout(250);await T('touchEnd',[]);
  if(i==25)await p.screenshot({path:'b.png'});if(i==60)await p.screenshot({path:'c.png'});
 }
 console.log(await p.evaluate(()=>({kills:GAME.P.kills,lvl:GAME.P.level,hp:GAME.P.hp,info:GAME.renderer.info.render,mem:GAME.renderer.info.memory})));
 await p.evaluate(()=>{GAME.P.hp=9999});await tap('[data-tab=gear]');for(const id of ['iron','helm','axe']){await tap(`[data-id=${id}]`)}await p.screenshot({path:'gear.png'});await tap('#close');await p.waitForTimeout(800);await p.screenshot({path:'iron.png'});
 for(const set of [['robe','hat','staff'],['fur','bear','sword'],['cloth','hood','sword']]){await p.evaluate(()=>{GAME.P.hp=9999});await tap('[data-tab=gear]');for(const id of set){if(await p.evaluate(i=>!Object.values(GAME.P.equip).includes(i),id))await tap(`[data-id=${id}]`)}await tap('#close');await p.waitForTimeout(700);await p.screenshot({path:set[0]+'.png'})}
 await p.evaluate(()=>{GAME.P.hp=9999});await tap('[data-tab=skills]');await tap('[data-id=wave]');await tap('[data-id=nova]');await p.screenshot({path:'skills.png'});await tap('[data-do=slot][data-id="0"]');await tap('#close');
 await tap('[data-tab=passives]');await tap('[data-id=power]');await p.screenshot({path:'passive.png'});await tap('#close');
 console.log(await p.evaluate(()=>({eq:GAME.P.equip,slots:GAME.P.slots,ranks:GAME.P.ranks})));
 await p.evaluate(()=>{GAME.P.hp=1;GAME.hero});await p.waitForTimeout(200);
 await p.setViewportSize({width:412,height:860});await p.waitForTimeout(800);await p.screenshot({path:'portrait.png'});
 console.log('errors',errs.slice(0,10));await b.close();srv.close()})
