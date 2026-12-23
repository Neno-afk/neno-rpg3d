// ورشة Noita: فتح القطع، التركيب بالدوسة والسحب، القفل، الإسقاط من الأعداء
const src=require('fs').readFileSync('test.js','utf8');
require('./h.js')(async({p,ok,wait,ev,click})=>{
 await ev(()=>{GAME.P.points=0;GAME.P.pdraft=0});
 await ev(()=>{const q=s=>document.querySelector(s);GAME.panel==='ppick'&&q('[data-do=ppick]').click()});
 ok('starter parts',await ev(()=>JSON.stringify(GAME.P.parts)===JSON.stringify({shape:['wave','nova'],element:['ice','fire'],effect:[],mod:[]})),await ev(()=>JSON.stringify(GAME.P.parts)));
 await ev(()=>document.querySelector('[data-tab=skills]').click());await wait(300);
 ok('orb and cats',await ev(()=>!!document.querySelector('.orb')&&document.querySelectorAll('.cat').length===4));
 await click('[data-do=cat][data-id=effect]');ok('locked tiles',await ev(()=>document.querySelectorAll('.tile.lock').length>=8));await click('[data-do=cat][data-id=shape]');
 await click('.tile[data-do=shape][data-id=nova]');
 ok('nova placed',await ev(()=>GAME.P.slots[0].startsWith('nova.')),await ev(()=>GAME.P.slots[0]));
 await click('[data-do=cat][data-id=element]');await click('.tile[data-do=element][data-id=fire]');
 ok('fire placed',await ev(()=>GAME.P.slots[0].startsWith('nova.ice+fire')||GAME.P.slots[0].startsWith('nova.fire')),await ev(()=>GAME.P.slots[0]));
 ok('locked part is not clickable',await ev(()=>!document.querySelector('.tile.lock').dataset.do));
 await ev(()=>{GAME.P.parts.effect.push('stun')});await ev(()=>GAME.hud&&0);
 await ev(()=>document.querySelector('[data-tab=skills]').click());await wait(200);
 await ev(()=>{if(!GAME.panel)document.querySelector('[data-tab=skills]').click()});await wait(200);
 await click('[data-do=cat][data-id=effect]');await click('.tile[data-do=effect][data-id=stun]');
 ok('effect placed',await ev(()=>GAME.P.slots[0].includes('.stun')),await ev(()=>GAME.P.slots[0]));
 await click('.chipx[data-do=effect]');
 ok('slot tap clears effect',await ev(()=>!GAME.P.slots[0].includes('stun')),await ev(()=>GAME.P.slots[0]));
 // drop on kill
 await ev(()=>GAME.P.parts.shape.length);
 const n0=await ev(()=>Object.values(GAME.P.parts).flat().length);
 await ev(()=>{document.querySelector('[data-do=close]')&&document.querySelector('[data-do=close]').click()});
 await ev(()=>{GAME.P.depth=10;GAME.resetFloor()});await p.waitForFunction(()=>GAME.enemies.some(e=>e.boss),null,{timeout:60000}).catch(()=>{});
 await ev(()=>{GAME.P.x=0;GAME.P.z=3;GAME.kill(GAME.enemies.find(e=>e.boss))});
 ok('boss drops 2 parts',await ev(()=>GAME.pickups.filter(x=>x.part).length===2),await ev(()=>GAME.pickups.length));
 await ev(()=>{GAME.pickups.filter(x=>x.part).forEach(x=>{x.x=GAME.P.x;x.z=GAME.P.z;x.t=1})});await wait(1500);
 ok('parts unlocked',await ev(n=>Object.values(GAME.P.parts).flat().length>=n+2,n0));
 await ev(()=>{GAME.P.depth=1;GAME.resetFloor();GAME.P.parts.mod.push('split','echo');GAME.P.parts.effect.push('pull');document.querySelector('[data-tab=skills]').click()});await wait(400);
 await click('[data-do=cat][data-id=mod]');await click('.tile[data-do=mod][data-id=split]');await click('.tile[data-do=mod][data-id=echo]');
 await p.screenshot({path:'wsk.png'});
 ok('two mods',await ev(()=>GAME.P.slots[0].includes('split+echo')||GAME.P.slots[0].includes('echo+split')),await ev(()=>GAME.P.slots[0]));
});
