// مشترك: سيرفر + صفحة
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=process.env.ROOT||'/home/claude/rpg3d/site';
module.exports=async function(run,save){
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);try{
  if(u==='/'){r.setHeader('content-type','text/html;charset=utf-8');return r.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style>'+fs.readFileSync(root+'/index.html'))}
  r.setHeader('content-type',u.endsWith('.js')?'text/javascript':u.endsWith('.jpg')?'image/jpeg':'application/json');r.end(fs.readFileSync(path.join(root,u)))}catch(e){r.statusCode=404;r.end()}});
 await new Promise(r=>srv.listen(0,r));
 const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true});
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/TUNNEL|ERR_FAILED/.test(m.text())&&errs.push(m.text()));
 await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 if(save)await ctx.addInitScript(s=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('neno-rpg3d-v1',s);sessionStorage.setItem('seeded','1')}},JSON.stringify(save));
 const url='http://localhost:'+srv.address().port+'/';
 const boot=async()=>{await p.waitForFunction('window.GAME',null,{timeout:90000});await p.waitForTimeout(1200);if(!process.env.NOMENU)await p.evaluate("GAME.menuOn&&(document.getElementById('m-continue').disabled?GAME.startNew():document.getElementById('m-continue').click())");await p.waitForTimeout(400);
 // KEEP=ppick,levelup,reward  -> panels the harness must NOT auto-close (default: closes all three)
 const keep=(process.env.KEEP||(process.env.KEEPDRAFT?'ppick,levelup,reward':'')).split(',');
 const closer=`(()=>{const keep=${JSON.stringify(keep)},q=s=>document.querySelector(s);if(!window.GAME)return;const pn=GAME.panel;if(pn&&!keep.includes(pn)){const b={ppick:'[data-do=ppick]',levelup:'[data-do=later]',reward:'[data-do=reward]'}[pn];if(b&&q(b))q(b).click()}if(GAME.P&&!GAME.panel&&GAME.P.pdraft>3&&!keep.includes('ppick'))GAME.P.pdraft=0})()`;
 for(let i=0;i<4;i++){await p.evaluate(closer);await p.waitForTimeout(150)}
 if(keep.length<3)await p.evaluate(`setInterval(()=>${closer.replace(/`/g,'')},250)`)};
 await p.goto(url);await boot();
 const ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x);
 try{await run({p,ok,boot,errs,wait:async ms=>{const t0=await p.evaluate('GAME.time');await p.waitForTimeout(ms);
  /* الساعة بتاعت اللعبة بتبطأ على الأجهزة البطيئة: كمّل لحد ما يعدّي نفس الزمن (بحد أقصى 4 أضعاف) */
  await p.waitForFunction(([t,n])=>GAME.time-t>=n,[t0,ms/1000],{timeout:ms*4+1500,polling:100}).catch(()=>{})},ev:(f,a)=>p.evaluate(f,a),click:async s=>{await p.locator(s).first().dispatchEvent('click');await p.waitForTimeout(150)}})}catch(e){console.log('FAIL crash',e.message.split('\n')[0])}
 ok('no errors',!errs.length,errs.slice(0,5).join(' | '));await b.close();srv.close();
}
