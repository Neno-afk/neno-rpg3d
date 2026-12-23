require('./h.js')(async({p,ok,boot,wait,ev,click})=>{ p.on('pageerror',e=>console.log('PE',e.stack.split('\n').slice(0,4).join(' | ')));
 await wait(800);
 ok('legacy gear migrated',await ev(()=>GAME.P.gear.weapon&&GAME.P.gear.armor&&Array.isArray(GAME.P.bag)));
 ok('legacy pdraft given',await ev(()=>GAME.P.pdraft>=1));
 await wait(500);
 ok('passive pick opens',await ev(()=>GAME.panel==='ppick'));
 await p.screenshot({path:'ppick.png'});
 await click('[data-do=ppick]');ok('passive chosen',await ev(()=>Object.keys(GAME.P.pranks).length===1&&!GAME.panel));
 // stat draft
 await ev(()=>{GAME.P.points=2;GAME.P.depth=3;GAME.resetFloor();});await wait(300);
 ok('no draft mid fight',await ev(()=>!GAME.panel));
 await ev(()=>{GAME.P.depth=2;GAME.P.picks[2]='rest';GAME.resetFloor();});await wait(500);
 ok('no auto popup on calm floor',await ev(()=>!GAME.panel));
 await ev(()=>document.querySelector('[data-tab=stats]').click());await wait(300);await click('[data-do=openu]');
 ok('random draft opens on demand',await ev(()=>GAME.panel==='levelup'&&document.querySelectorAll('[data-do=pick]').length===4));
 await p.screenshot({path:'levelup.png'});
 const hp0=await ev(()=>GAME.stat('hp')+GAME.stat('atk'));
 await ev(()=>{GAME.P.coins=100});await click('[data-do=reroll]');ok('reroll costs',await ev(()=>GAME.P.coins<100));
 await click('[data-do=pick][data-id="0"]');await wait(200);
 ok('picked, next draft offered',await ev(()=>GAME.P.points===1&&GAME.panel==='levelup'));
 await click('[data-do=pick][data-id="1"]');await wait(200);
 ok('all drafts done',await ev(()=>GAME.P.points===0&&!GAME.panel&&Object.keys(GAME.P.ranks).length>0));
 // items
 await ev(()=>{GAME.giveItem&&0});
 const n=await ev(()=>{const G=GAME;for(const id of Object.keys(G.ITEMS))G.P.bag.push(G.makeItem(id,2,6));return G.P.bag.length});
 ok('bag filled',n>=15);
 await ev(()=>document.querySelector('[data-tab=gear]').click());await wait(200);
 await p.screenshot({path:'gear.png'});
 ok('gear panel lists bag',await ev(()=>document.querySelectorAll('[data-do=wear]').length>=15));
 for(const id of ['bow','dagger','axe','staff','sword']){
  await ev(id=>{const it=GAME.P.bag.find(x=>x.id===id);document.querySelector('[data-do=wear][data-id="'+it.u+'"]').click()},id);
  ok('wear '+id,await ev(id=>GAME.P.equip.weapon===id,id));
 }
 await click('#close');
 // weapons: attacks and every skill shape
 for(const w of ['bow','dagger']){
  await ev(()=>{const q=x=>document.querySelector(x);GAME.P.points=0;GAME.P.pdraft=0;if(GAME.panel==='reward')q('[data-do=reward]').click();else if(GAME.panel==='ppick')q('[data-do=ppick]').click();else if(GAME.panel==='levelup')q('[data-do=later]').click()});
  await ev(w=>{const it=GAME.P.bag.find(x=>x.id===w);GAME.wear(it.u);GAME.P.depth=3;GAME.resetFloor();GAME.P.hp=1e6;GAME.P.mp=1e6},w);
  await p.waitForFunction('GAME.enemies.length>0',null,{timeout:60000});await wait(1500);
  const k0=await ev(()=>GAME.P.kills);
  for(let i=0;i<40;i++){await ev(()=>{GAME.P.hp=1e6;const e=GAME.enemies.find(e=>e.state!=='dead');if(e){GAME.P.fx=(e.x-GAME.P.x);GAME.P.fz=(e.z-GAME.P.z);const l=Math.hypot(GAME.P.fx,GAME.P.fz)||1;GAME.P.fx/=l;GAME.P.fz/=l;}dispatchEvent(new KeyboardEvent('keydown',{key:' '}));dispatchEvent(new KeyboardEvent('keyup',{key:' '}))});await wait(150);}
  const dmg=await ev(()=>GAME.enemies.some(e=>e.hp<e.max)||GAME.P.kills>0);
  ok(w+' basic attack damages',dmg);
  await p.screenshot({path:w+'.png'});
  for(const shape of ['wave','nova','dash','rain','trap','orbit','beam','totem']){
    for(const split of [0,1]){
      const r=await ev(([shape,split])=>{try{GAME.P.slots[0]=shape+'.fire.'+(split?'split':'');GAME.P.mp=1e6;GAME.cds.s0=0;GAME.cast(0);return 'ok'}catch(e){return e.message}},[shape,split]);
      if(r!=='ok')ok(w+' '+shape,false,r);await wait(120);
    }
    await wait(500);
    if(shape==='wave'||shape==='dash') await p.screenshot({path:w+'_'+shape+'.png'});
  }
  ok(w+' all shapes ran',true);
 }
});
