require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 const clr=()=>ev(()=>{const q=s=>document.querySelector(s);if(GAME.panel==='reward')q('[data-do=reward]').click();GAME.P.points=0;GAME.P.pdraft=0;if(GAME.panel==='ppick')q('[data-do=ppick]').click();if(GAME.panel==='levelup')q('[data-do=later]').click()});
 const go=async d=>{await clr();await wait(200);await clr();await ev(d=>{GAME.P.depth=d;GAME.resetFloor();GAME.P.hp=1e6;if(!window.__hp)window.__hp=setInterval(()=>{GAME.P.hp=1e9;GAME.enemies.forEach(e=>e.atk=1)},40)},d)};
 const boss=async()=>{for(let i=0;i<30;i++){const b=await boss0();if(b)return b;await wait(300)}return boss0()};
 const boss0=()=>ev(()=>{const b=GAME.enemies.find(e=>e.boss&&e.state!=='dead');return b?{type:b.type,state:b.state,x:b.x,z:b.z,shots:GAME.foes.shots}:null});
 await go(20);await wait(3600);let b=await boss();ok('necro at 20',b&&b.type==='necro',JSON.stringify(b));
 await ev(()=>{const e=GAME.enemies.find(e=>e.boss);e.hp=e.max*0.6});let max=0,moved=0,from=null;for(let i=0;i<50;i++){await wait(250);b=await boss();await ev(()=>{GAME.P.hp=1e6});max=Math.max(max,b.shots);if(from&&Math.hypot(b.x-from.x,b.z-from.z)>3)moved++;from=b;if(max>=8&&moved)break}
 ok('necro volleys',max>=8,String(max));ok('necro blinks',moved>0);
 await p.screenshot({path:'necro.png'});
 await go(30);await ev(()=>{GAME.P.x=4;GAME.P.z=3});await wait(3600);b=await boss();ok('hunter at 30',b&&b.type==='hunter');
 await ev(()=>{const e=GAME.enemies.find(e=>e.boss);e.rested=false;e.state='chase';e.t=0;e.cds.rush=0;e.x=-4;e.z=-3;GAME.P.x=4;GAME.P.z=3});
 const seen=new Set();let hurt=false,shot=false;for(let i=0;i<220;i++){await wait(150);const s=await ev(()=>{const h=GAME.P.hp<1e6;GAME.P.hp=1e6;return [GAME.enemies.find(e=>e.boss).state,h]});seen.add(s[0]);hurt=hurt||s[1];if(s[0]==='aim'&&!shot){shot=true;await p.screenshot({path:'hunter.png'})}if(seen.has('charge')&&hurt)break}
 ok('hunter charges and hits',seen.has('skill')&&seen.has('charge')&&hurt,[...seen].join());
 await ev(()=>{const e=GAME.enemies.find(e=>e.boss);GAME.kill(e)});await wait(3500);ok('portal after hunter',await ev(()=>!!GAME.portal));await wait(1500);await clr();
 await wait(1500);await clr();await wait(500);await go(10);await wait(3600);await clr();await wait(3000);console.log(await ev(()=>JSON.stringify({p:GAME.panel,k:GAME.floorKind,d:GAME.P.depth,n:GAME.enemies.map(e=>e.type+e.state),r:GAME.P.pdraft})));{const bb=await boss();ok('first boss at 10',(bb||{}).type==='boss',JSON.stringify(bb))};
 await go(60);await wait(5000);ok('cycle restarts at 60',((await boss())||{}).type==='boss');await go(40);await wait(5000);ok('manager at 40',((await boss())||{}).type==='manager');await go(50);await wait(5000);ok('king at 50',((await boss())||{}).type==='king');
 await go(8);await wait(2500);await p.screenshot({path:'tint.png'});
},{level:30,depth:10,best:20,slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],equip:{armor:'iron',head:'helm',weapon:'sword'}});
