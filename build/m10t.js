require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 ok('old save defaults to hard',await ev(()=>GAME.P.diff==='hard'));
 const one=()=>ev(()=>{GAME.resetFloor();GAME.spawn('minion',[]);const e=GAME.enemies[0];return [e.max,e.atk,e.speed]});
 const h=await one();
 await ev(()=>document.getElementById('pause').click());await click('[data-do=go][data-id=settings]');await p.screenshot({path:'menu_diff.png'});
 await click('[data-do=diff][data-id=normal]');await click('#close');await click('[data-do=close]');const n=await one();
 await ev(()=>document.getElementById('pause').click());await click('[data-do=go][data-id=settings]');await click('[data-do=diff][data-id=night]');await click('#close');await click('[data-do=close]');const k=await one();
 ok('levels scale',h[0]>n[0]*1.5&&k[0]>n[0]*2.8&&k[1]>h[1]&&k[2]>n[2],JSON.stringify([n,h,k]));
 const hit=await ev(()=>{GAME.P.hp=500;GAME.hurt(100);return 500-GAME.P.hp});ok('armor cannot nullify',hit>=40,String(hit));
 ok('night luck',await ev(()=>GAME.stat('luck')>=3));
 await p.reload();await boot();ok('difficulty saved',await ev(()=>GAME.P.diff==='night'));
},{level:8,depth:6,best:8,slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],equip:{armor:'iron',head:'helm',weapon:'sword'}});
