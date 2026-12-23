// اختبار الأعداء: كل نوع بمهاراته من غير أخطاء + الملاحة حوالين العوائق
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root='/home/claude/rpg3d/site';
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];try{
 if(u==='/'){r.setHeader('content-type','text/html;charset=utf-8');return r.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style>'+fs.readFileSync(root+'/index.html'))}
 r.setHeader('content-type',u.endsWith('.js')?'text/javascript':'application/json');r.end(fs.readFileSync(path.join(root,u)))}catch(e){r.statusCode=404;r.end()}}).listen(8767,async()=>{
 const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true});
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>['error'].includes(m.type())&&!m.text().includes('GL Driver')&&!m.text().includes('fonts')&&!m.text().includes('TUNNEL')&&errs.push(m.text()));
 const ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),ev=(f,a)=>p.evaluate(f,a),wait=ms=>p.waitForTimeout(ms);
 await p.goto('http://localhost:8767/');
 try{await p.waitForFunction('window.GAME',null,{timeout:90000})}catch(e){console.log('FAIL load',errs);process.exit(1)}
 await wait(2500);
 await ev(()=>{GAME.startSandbox();});await wait(1500);
 await ev(()=>{const q=s=>document.querySelector(s);if(GAME.panel)document.getElementById('close')&&document.getElementById('close').click()});
 const types=await ev(()=>Object.keys(GAME.TYPES));
 ok('types',types.length>=17,types.length);ok('weapon anims exist',!(await ev(()=>GAME.validate())).some(m=>m.includes('الحركة')),'');
 // 1) كل نوع
 for(const t of (process.env.ONLY_NAV?[]:types)){
  const r=await ev(async t=>{
   const P=GAME.P;P.depth=30;GAME.engine.clear();GAME.solidList.length=GAME.solidList.length&&0;
   GAME.enemies.forEach(e=>{e.hp=0;e.state='dead';e.t=0});await new Promise(r=>setTimeout(r,200));
   P.hp=1e9;P.x=0;P.z=3;P.depth=30;
   GAME.spawn(t);const e=GAME.enemies.find(e=>e.type===t&&e.state!=='dead');if(!e)return {err:'no spawn'};
   e.x=-3;e.z=-2;window.E=e;window.seen=new Set();window.hits=0;
   const h0=P.hp;let i=0;
   window.tp=0;window.fr=0;while(i++<260){P.hp=1e9;P.mp=999;seen.add(e.state+(e.cur?':'+e.cur:''));if(e.state!=='dead'&&e.state!=='spawn'){fr++;const w=Object.values(e.actions).reduce((a,x)=>a+(x.isScheduled()?x.getEffectiveWeight():0),0);if(w<0.3)tp++}await new Promise(r=>setTimeout(r,40));if(e.state==='dead')break}
   return {tpose:tp,frames:fr,skills:e.skills,seen:[...seen].filter(s=>s.startsWith('skill:')).join(','),state:e.state,hp:e.hp,max:e.max,x:e.x,z:e.z,phase:e.phase}
  },t);
  ok('enemy '+t,!r.err&&r.state!=='spawn'&&r.tpose<=3,JSON.stringify(r));
 }
 ok('no errors after types',!errs.length,errs.slice(0,3).join('|'));
 // 2) ملاحة: جدار
 const nav=async(label,setup,type)=>{
  const r=await ev(async([setup,type])=>{
   const P=GAME.P;P.depth=3;GAME.engine.clear();GAME.solidList.length=0;
   GAME.enemies.forEach(e=>{e.hp=0;e.state='dead';e.t=0});await new Promise(r=>setTimeout(r,200));
   P.hp=1e9;P.x=0;P.z=5;
   for(const [x,z,r] of setup.solids)GAME.solidList.push({x,z,r});
   GAME.spawn(type);const e=GAME.enemies.find(e=>e.type===type&&e.state!=='dead');
   e.x=setup.ex;e.z=setup.ez;e.state='chase';e.skills=[];
   let best=99,t0=performance.now();
   while(performance.now()-t0<45000){P.hp=1e9;P.x=0;P.z=5;best=Math.min(best,Math.hypot(e.x-P.x,e.z-P.z));await new Promise(r=>setTimeout(r,60));if(best<2.2)break}
   GAME.solidList.length=0;
   return {best:+best.toFixed(2),ms:Math.round(performance.now()-t0)}
  },[setup,type]);
  ok('nav '+label+' '+type,r.best<2.4,JSON.stringify(r));
 };
 const wall=[];for(let x=-5.6;x<=5.6;x+=1.1)wall.push([x,0,0.9]);
 const U=[];for(let x=-3;x<=3;x+=1.0){U.push([x,-2.8,0.9]);U.push([x,-6.6,0.9])}for(let z=-6;z<=-2.8;z+=1.0)U.push([-3,z,0.9]);
 if(!process.env.ONLY_NAV){for(const t of ['minion','warrior','brute']){await nav('wall',{solids:wall,ex:0,ez:-5},t)}
 await nav('wall',{solids:wall,ex:0,ez:-5},'boss');}
 await nav('U-trap',{solids:U,ex:0,ez:-4.7},'minion');
 await nav('U-trap',{solids:U,ex:0,ez:-4.7},'warrior');
 ok('no errors',!errs.length,errs.slice(0,3).join('|'));
 await b.close();srv.close();process.exit(0);
});
