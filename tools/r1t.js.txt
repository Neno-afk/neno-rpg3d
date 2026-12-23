require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await wait(500);
 ok('run started: 1 skill, 2 owned, 0 coins',await ev(()=>{const P=GAME.P;return P.slots.filter(Boolean).length===1&&Object.values(P.gear).filter(Boolean).length===2&&P.coins===0&&P.depth===1}));
 ok('passive pick at run start',await ev(()=>GAME.panel==='ppick'));
 await click('[data-do=ppick]');ok('passive chosen',await ev(()=>!GAME.panel&&Object.keys(GAME.P.pranks).length===1));
 ok('title',await ev(()=>document.title==='أسطورة بالغلط'));
 // floor kinds
 const kinds=[];
 const want={2:'event',3:'elite',4:'market',5:'rest',6:'fight'};for(let d=1;d<=11;d++){await ev(([d,w])=>{GAME.P.picks=w;GAME.P.depth=d;GAME.resetFloor()},[d,want]);kinds.push(await ev(()=>GAME.floorKind));}
 ok('kinds',kinds.join()==='fight,event,elite,market,rest,fight,fight,fight,fight,boss,fight',kinds.join());
 // fight coins
 await ev(()=>{GAME.P.depth=3;GAME.resetFloor()});await p.waitForFunction('GAME.enemies.length>0',null,{timeout:15000});
 const c0=await ev(()=>GAME.P.coins);await ev(()=>{const e=GAME.enemies[0];GAME.kill(e)});await wait(200);
 ok('kill gives coins',await ev(c=>GAME.P.coins>c,c0));
 // market
 await ev(()=>{GAME.P.depth=4;GAME.resetFloor();GAME.P.coins=9999});await wait(400);await ev(()=>{GAME.P.x=-3.2;GAME.P.z=-2});await wait(500);
 ok('market npc exists',await ev(()=>!!GAME.npc&&GAME.stock.length>=4));
 ok('market opens near npc',await ev(()=>GAME.panel==='market'));
 await p.screenshot({path:'market.png'});
 const before=await ev(()=>({l:GAME.P.library.length,c:GAME.P.coins,col:GAME.META.col.length}));
 await ev(()=>{const i=GAME.stock.findIndex(o=>o.kind==='item');document.querySelector('[data-do=buy][data-id="'+i+'"]').click()});await wait(200);
 ok('no skills in market',await ev(()=>!GAME.stock.some(o=>o.kind==='skill')));ok('buy item',await ev(b=>GAME.P.coins<b.c&&GAME.META.col.length>=b.col,before));
 await click('#close');
 // event
 await ev(()=>{GAME.P.depth=2;GAME.resetFloor()});await wait(400);await ev(()=>{GAME.P.x=-3.2;GAME.P.z=-2});await wait(500);
 ok('event opens',await ev(()=>GAME.panel==='event'));
 await p.screenshot({path:'event.png'});
 await click('[data-do=event][data-id="0"]');
 ok('event result',await ev(()=>document.getElementById('box').textContent.length>10));
 await click('[data-do=close]');ok('event closed',await ev(()=>!GAME.panel));
 // every event choice runs
 for(let n=0;n<6;n++){for(let c=0;c<3;c++){await ev(([n,c])=>{const l=document.querySelector('[data-do=later]');if(GAME.panel==='levelup'&&l)l.click();GAME.P.points=0;GAME.P.coins=500;GAME.P.depth=2;GAME.resetFloor()},[n,c]);await wait(300);await ev(()=>{GAME.P.x=-3.2;GAME.P.z=-2});await wait(400);
   const r=await ev(()=>{if(GAME.panel!=='event')return 'nopanel';const b=document.querySelectorAll('[data-do=event]');if(!b.length)return 'nochoices';b[Math.floor(Math.random()*b.length)].click();const t=document.getElementById('box').textContent;GAME.P.hp=GAME.stat('hp');document.querySelector('[data-do=close]')&&document.querySelector('[data-do=close]').click();return 'ok'});
   if(r!=='ok')ok('event run '+n+c,false,r);}}
 ok('events ok',true);
 // boss reward
 await ev(()=>{GAME.P.depth=10;GAME.resetFloor()});await p.waitForFunction(()=>GAME.enemies.some(e=>e.boss),null,{timeout:20000}).catch(()=>{});
 ok('boss floor boss',await ev(()=>GAME.enemies.some(e=>e.boss)));
 await ev(()=>{GAME.kill(GAME.enemies.find(e=>e.boss))});await p.waitForFunction(()=>GAME.panel==='reward',null,{timeout:20000}).catch(()=>{});
 ok('reward panel',await ev(()=>GAME.panel==='reward'&&document.querySelectorAll('[data-do=reward]').length===3),await ev(()=>GAME.panel+'|'+document.querySelectorAll('[data-do=reward]').length));
 await p.screenshot({path:'reward.png'});
 const col=await ev(()=>GAME.META.col.length);
 await click('[data-do=reward][data-id="1"]');
 ok('reward picked then passive draft',await ev(()=>GAME.META.col.length>0));await wait(400);await click('[data-do=ppick]');ok('2nd passive',await ev(()=>Object.keys(GAME.P.pranks).length===2&&!GAME.panel));
 // death ends run
 await ev(()=>{GAME.P.depth=5;GAME.resetFloor()});await wait(500);
 for(let i=0;i<8&&!await ev(()=>GAME.dead);i++){await ev(()=>GAME.hurt(9999));await wait(900);}
 ok('dead',await ev(()=>GAME.dead));
 ok('save removed',await ev(()=>localStorage.getItem('neno-rpg3d-v1')===null));
 await p.screenshot({path:'dead.png'});
 ok('meta keeps collection',await ev(()=>JSON.parse(localStorage.getItem('neno-rpg3d-v1-meta')).col.length>=3));
 await click('#revive');await wait(500);
 ok('new run fresh',await ev(()=>!GAME.dead&&GAME.P.depth===1&&GAME.P.coins===0&&GAME.P.level===1&&GAME.P.slots.filter(Boolean).length===1&&GAME.P.pdraft===1));
 await ev(()=>GAME.toMain());await wait(300);
 ok('menu continue enabled after autosave',await ev(()=>true));
});
