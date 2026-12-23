// تصويب بالسحب + نقط الإحصائيات بدل النوافذ
require('./h.js')(async({p,ok,wait,ev,click})=>{
 const pe=(sel,type,x,y,id=7)=>p.evaluate(([sel,type,x,y,id])=>{const el=sel==='window'?window:document.querySelector(sel);el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:id,clientX:x,clientY:y,isPrimary:true}))},[sel,type,x,y,id]);
 await ev(()=>{GAME.P.hp=1e6;GAME.P.mp=1e6});
 // سحب الضرب لليمين رغم وجود عدو في الاتجاه التاني
 await ev(()=>{GAME.resetFloor();});await p.waitForFunction('GAME.enemies.length>0',null,{timeout:60000});
 await pe('#attack','pointerdown',700,300);await pe('window','pointermove',800,300);await wait(200);
 ok('aim dir right',await ev(()=>GAME.aimDir&&GAME.aimDir.x>0.99&&Math.abs(GAME.aimDir.z)<0.05),await ev(()=>JSON.stringify(GAME.aimDir)));
 ok('marker shown',await ev(()=>!!GAME.aim));
 ok('facing follows aim',await ev(()=>GAME.P.fx>0.95),await ev(()=>GAME.P.fx+','+GAME.P.fz));
 await pe('window','pointerup',800,300);
 ok('aim cleared on release',await ev(()=>!GAME.aimDir&&!GAME.aim));
 // مهارة: سحب لفوق وسيب
 await ev(()=>{GAME.ready()});const mp0=await ev(()=>GAME.P.mp=500);
 await pe('#s0','pointerdown',700,300,8);await pe('window','pointermove',700,200,8);await wait(100);
 ok('skill aim up',await ev(()=>GAME.aimDir===null&&GAME.aim&&GAME.aim.z<-0.99),await ev(()=>JSON.stringify(GAME.aim)));
 const before=await ev(()=>GAME.P.mp);
 await pe('window','pointerup',700,200,8);
 ok('skill cast on release',await ev(b=>GAME.P.mp<b,before));
 ok('skill faced up',await ev(()=>GAME.P.fz<-0.99),await ev(()=>GAME.P.fx+','+GAME.P.fz));
 // دوسة بدون سحب = تصويب تلقائي
 await ev(()=>{GAME.ready();GAME.P.mp=500});const b2=await ev(()=>GAME.P.mp);
 await pe('#s0','pointerdown',700,300,9);await pe('window','pointerup',700,300,9);
 ok('tap casts auto',await ev(b=>GAME.P.mp<b,b2));
 // نقط الإحصائيات
 await ev(()=>{GAME.P.points=0;GAME.P.pdraft=0});
 await ev(()=>{GAME.P.points=2});await wait(1500);
 ok('no popup for points',await ev(()=>!GAME.panel),await ev(()=>GAME.panel));
 await ev(()=>document.querySelector('[data-tab=stats]').click());await wait(300);
 const p0=await ev(()=>GAME.P.ranks.power||0);
 await click('[data-do=spend][data-id=power]');
 ok('spend point',await ev(p=>GAME.P.ranks.power===p+1&&GAME.P.points===1,p0),await ev(()=>JSON.stringify([GAME.P.ranks,GAME.P.points])));
 await click('[data-do=spend][data-id=vital]');
 ok('points run out',await ev(()=>GAME.P.points===0&&document.querySelectorAll('[data-do=spend]').length===0));
});
