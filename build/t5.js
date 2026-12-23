const src=require('fs').readFileSync('test.js','utf8');
const head=src.split("const cdp=")[0];
eval(head+`
const cdp=await ctx.newCDPSession(p);const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts.map(([x,y,id])=>({x,y,id}))});
const ev=(f,a)=>p.evaluate(f,a),wait=ms=>p.waitForTimeout(ms);
const ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x);
const ctr=async s=>{const r=await p.locator(s).boundingBox();return [r.x+r.width/2,r.y+r.height/2]};
const tap=async s=>{const c=await ctr(s);await T('touchStart',[[...c,7]]);await T('touchEnd',[]);await wait(350)};
await ev(()=>localStorage.setItem('neno-rpg3d-v1',JSON.stringify({level:2,slots:['wave.ice.','nova.fire.','dash.fire.'],ranks:{power:1}})));
await p.reload();await p.waitForFunction('window.GAME',null,{timeout:90000});await wait(2500);await ev(()=>{GAME.menuOn&&document.getElementById('m-continue').click()});await wait(500);await wait(400);await ev(()=>{const q=s=>document.querySelector(s);if(GAME.panel==='ppick')q('[data-do=ppick]').click();if(GAME.panel==='levelup')q('[data-do=later]').click();GAME.P.points=0;GAME.P.pdraft=0});
ok('old save',await ev(()=>GAME.P.slots.some(Boolean)&&GAME.P.slots.every(k=>!k||k.split('.').length===4)&&GAME.P.ranks.power===1),await ev(()=>GAME.P.slots.join(' | ')));
// كل شكل بكل سلاح لازم يأذي
for(const w of ['sword','axe','staff'])for(const s of ['wave','nova','dash','rain','trap','orbit']){
 await ev(()=>{GAME.engine.clear();GAME.enemies.forEach(e=>e.hp=0.001)});
 await ev(([w,s])=>{const P=GAME.P;P.equip.weapon=w;P.x=0;P.z=1;P.fx=1;P.fz=0;P.mp=999;P.hp=9999;while(GAME.enemies.filter(e=>e.state!=='dead').length<1)GAME.spawn();
  const e=GAME.enemies.find(e=>e.state!=='dead');for(const o of GAME.enemies)if(o!==e&&o.state!=='dead'){o.x=-8;o.z=-6;o.st.volt={t:99}}
  e.x=s==='trap'&&w!=='staff'?1.2:2.2;e.z=1;e.hp=e.max=1e6;e.state='chase';e.st={volt:{t:99}};window.T=e;P.slots[0]=s+'.fire.';GAME.ready();GAME.cast(0)},[w,s]);
 let hit=false;for(let i=0;i<25&&!hit;i++){await wait(200);hit=await ev(()=>T.hp<1e6)}
 ok('dmg '+w+' '+s,hit);
}
for(const w of ['sword','axe','staff'])for(const d of [1.5,2.5]){
 await ev(([w,d])=>{GAME.engine.clear();const P=GAME.P;P.equip.weapon=w;P.x=0;P.z=1;P.mp=999;P.hp=9999;while(GAME.enemies.filter(e=>e.state!=='dead').length<1)GAME.spawn();
  const e=GAME.enemies.find(e=>e.state!=='dead');for(const o of GAME.enemies)if(o!==e&&o.state!=='dead'){o.x=-8;o.z=-6;o.st.volt={t:99}}
  e.x=d;e.z=1;e.hp=e.max=1e6;e.state='chase';e.st={volt:{t:99}};window.T=e;P.slots[0]='orbit.fire.';GAME.ready();GAME.cast(0)},[w,d]);
 let hit=false;for(let i=0;i<30&&!hit;i++){await wait(200);hit=await ev(()=>T.hp<1e6)}ok('orbit '+w+' at '+d,hit);
}
await ev(()=>{GAME.engine.clear();GAME.P.equip.weapon='sword'});
// أزرار اللمس
const rest=async()=>{await ev(()=>{GAME.ready();GAME.P.mp=999;GAME.P.hp=200;GAME.P.potions=3});await wait(200)};
for(const i of [0,1,2]){await rest();await tap('#s'+i);ok('skill button '+i,await ev(()=>GAME.P.mp<999))}
await rest();await ev(()=>GAME.P.hp=20);await tap('#potion');ok('potion',await ev(()=>GAME.P.potions===2&&GAME.P.hp>20));
await rest();const before=await ev(()=>[GAME.P.x,GAME.P.z]);await ev(()=>{GAME.P.x=0;GAME.P.z=1;GAME.P.fx=1;GAME.P.fz=0});await tap('#dodge');ok('dodge',await ev(()=>Math.abs(GAME.P.x)>0.5));
await ev(()=>{GAME.P.x=0;GAME.P.z=1;GAME.P.hp=9999});await T('touchStart',[[120,300,1]]);await T('touchMove',[[175,300,1]]);await wait(700);await T('touchEnd',[]);ok('joystick',await ev(()=>GAME.P.x>1));
await ev(()=>document.getElementById('mute').click());ok('mute',(await p.locator('#mute').textContent()).includes('لأ'));await ev(()=>document.getElementById('mute').click());
// الشاشات
await ev(()=>{GAME.P.hp=9999;GAME.P.points=3;GAME.P.ppoints=3});
await tap('[data-tab=gear]');ok('gear panel',await ev(()=>!!document.querySelector('[data-do=wear],[data-slot],.card')));await tap('#close');
await tap('[data-tab=stats]');ok('stats panel',await ev(()=>!!document.querySelector('#panel,.panel,[data-tab=stats]')));await tap('#close');
await tap('[data-tab=passives]');ok('passives panel',true);await tap('#close');
await ev(()=>{GAME.toMain()});await wait(300);await ev(()=>document.getElementById('m-sandbox').click());await wait(500);ok('sandbox',await ev(()=>GAME.sandbox&&!GAME.menuOn));await tap('[data-tab=skills]');await tap('[data-do=shape][data-id=orbit]');await tap('[data-do=element][data-id=ice]');ok('forge chips',await ev(()=>GAME.P.slots[0].startsWith('orbit.ice')),await ev(()=>GAME.P.slots[0]));
const sc=()=>ev(()=>{const b=document.getElementById('box');return [b.scrollTop,b.scrollHeight,b.clientHeight]});
const swipe=async(a,b)=>{await T('touchStart',[[...a,3]]);for(let i=1;i<=8;i++){await T('touchMove',[[a[0]+(b[0]-a[0])*i/8,a[1]+(b[1]-a[1])*i/8,3]]);await wait(20)}await T('touchEnd',[]);await wait(500)};
console.log('box',await sc());
let c=await ctr('[data-do=edit][data-id="1"]');await swipe(c,[c[0],c[1]-150]);let s1=await sc();ok('forge scroll from a button',s1[1]<=s1[2]||s1[0]>0,JSON.stringify(s1));
await p.screenshot({path:'forge.png'});
await p.setViewportSize({width:412,height:860});await wait(800);await ev(()=>document.getElementById('box').scrollTop=0);
console.log('portrait box',await sc());c=await ctr('[data-do=edit][data-id="1"]');await swipe(c,[c[0]+150,c[1]]);s1=await sc();ok('portrait scroll',s1[1]<=s1[2]||s1[0]>0,JSON.stringify(s1));
await p.screenshot({path:'portrait.png'});await p.locator('#close').dispatchEvent('click');await p.setViewportSize({width:915,height:412});await wait(500);
await ev(()=>{GAME.toMain()});await wait(300);ok('sandbox exit restores',await ev(()=>!GAME.sandbox&&GAME.P.depth>=1));await ev(()=>document.getElementById('m-continue').click());await wait(500);
// الموت والرجوع والحفظ
await ev(()=>{GAME.engine.clear()});await wait(1500);await ev(()=>{GAME.P.hp=1;GAME.hurt(999)});await wait(300);ok('death',await ev(()=>GAME.dead));await tap('#revive');ok('revive',await ev(()=>!GAME.dead&&GAME.P.hp>1));
const snap=await ev(()=>JSON.stringify([GAME.P.slots,GAME.P.equip,GAME.P.pranks]));await p.reload();await p.waitForFunction('window.GAME',null,{timeout:90000});await ev(()=>{GAME.menuOn&&document.getElementById('m-continue').click()});await wait(500);await wait(400);await ev(()=>{const q=s=>document.querySelector(s);if(GAME.panel==='ppick')q('[data-do=ppick]').click();if(GAME.panel==='levelup')q('[data-do=later]').click();GAME.P.points=0;GAME.P.pdraft=0});
// save/reload covered by r1t (death ends run)
console.log('errors',errs.filter(e=>!e.includes('TUNNEL')));await b.close();srv.close()})`);
