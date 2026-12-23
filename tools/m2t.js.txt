require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 ok('old save starts at depth 1',await ev(()=>GAME.P.depth===1&&GAME.P.sklv>=3));
 const keep=()=>ev(()=>{GAME.P.hp=99999});
 // يخلص العمق ويدخل البوابة
 const clear=async()=>{for(let i=0;i<150&&!(await ev(()=>!!GAME.portal));i++){await keep();await ev(()=>GAME.enemies.filter(e=>e.state!=='dead'&&e.state!=='spawn').forEach(GAME.kill));await wait(300)}return ev(()=>!!GAME.portal)};
 ok('floor 1 opens portal',await clear());await p.screenshot({path:'portal.png'});
 await ev(()=>{GAME.P.x=GAME.portals[0].x;GAME.P.z=GAME.portal.position.z});await wait(600);ok('next depth',await ev(()=>GAME.P.depth===2));
 await ev(()=>{GAME.P.depth=9;GAME.nextDepth()});
 for(let i=0;i<30&&!(await ev(()=>GAME.enemies.some(e=>e.boss)));i++){await keep();await wait(300)}
 ok('boss spawns',await ev(()=>GAME.enemies.some(e=>e.boss&&e.hp>900)));
 await wait(4000);await keep();await p.screenshot({path:'boss.png'});
 const pts=await ev(()=>GAME.P.points);
 await ev(()=>{const b=GAME.enemies.find(e=>e.boss);b.hp=b.max*0.4});for(let i=0;i<15&&await ev(()=>GAME.enemies.length<3);i++){await keep();await wait(300)}
 ok('boss summons',await ev(()=>GAME.enemies.length>=3));
 ok('boss floor clears',await clear()&&await ev(p=>GAME.P.points>=p+3,pts));
 // أنواع الأعداء وضرب الساحر
 await wait(2200);for(let k=0;k<4;k++){await ev(()=>{if(GAME.panel==='talk')document.querySelector('[data-do=talk]').click();else if(GAME.panel==='reward')document.querySelector('[data-do=reward]').click()});await wait(150)}
 await ev(()=>{GAME.P.depth=6;GAME.nextDepth();for(const t of ['rogue','mage','warrior','minion'])GAME.spawn(t)});
 let shot=false;for(let i=0;i<40&&!shot;i++){await keep();await wait(200);shot=await ev(()=>GAME.foes.shots>0)}
 ok('mage shoots',shot);await p.screenshot({path:'types.png'});
 await ev(()=>{GAME.P.hp=200});let hurt=false;for(let i=0;i<30&&!hurt;i++){await wait(300);hurt=await ev(()=>GAME.P.hp<200)}ok('enemies hurt',hurt);
 for(let i=0;i<30&&!(await ev(()=>GAME.dead));i++){await ev(()=>{GAME.P.hp=1;GAME.hurt(9999)});await wait(300)}
 ok('death',await ev(()=>GAME.dead));await p.locator('#revive').click();await wait(400);
 ok('revive new run',await ev(()=>!GAME.dead&&GAME.P.depth===1&&GAME.foes.shots===0));
 await p.reload();await boot();ok('depth saved',await ev(()=>GAME.P.depth===1&&GAME.META.best>=7));
},{level:4,slots:['wave.ice.split@3','nova.fire.linger','dash.volt.swift'],library:['wave.ice.split@3'],equip:{armor:'cloth',head:null,weapon:'sword'}});
