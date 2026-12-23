require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await ev(()=>{
  if(window.DIFF)GAME.P.diff=window.DIFF;const key=(k,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{key:k}));
  const G=GAME,P=G.P; window.LOG=[];let depth=P.depth,t0=performance.now(),low=1,deaths=0,drinks=0,ticks=0;
  setInterval(()=>{
   if(G.dead){deaths++;LOG.push({died:P.depth,lv:P.level});G.revive();return}
   if(P.depth!==depth){LOG.push({d:depth,s:Math.round((performance.now()-t0)/1000),low:+low.toFixed(2),lv:P.level,pot:P.potions,kills:P.kills});depth=P.depth;low=1;t0=performance.now()}
   if(G.panel){const q=s=>document.querySelector(s);
    if(G.panel==='talk')q('[data-do=talk]').click();
    else if(G.panel==='ppick')q('[data-do=ppick]').click();
    else if(G.panel==='levelup')q('[data-do=pick]').click();
    else if(G.panel==='reward')q('[data-do=reward]').click();
    else if(G.panel==='event'){const b=q('[data-do=event]:not(.locked)');if(b)b.click();else q('[data-do=close]').click()}
    else if(G.panel==='market'){for(let i=0;i<G.stock.length;i++){const o=G.stock[i];if(!o.sold&&P.coins>=o.price&&(o.kind==='skill'||o.kind==='potion'||o.kind==='points'||o.kind==='ppoints'||o.kind==='item'))G.buy(i)}q('#close').click()}
    else q('#close')&&q('#close').click();
    return}
   for(const it of [...P.bag]){const slot=G.ITEMS[it.id].slot,cur=P.gear[slot];if(slot==='weapon'&&it.id!==P.gear.weapon.id)continue;if(!cur||G.score(it)>G.score(cur))G.wear(it.u)}
   window.MAXD=Math.max(window.MAXD||1,P.depth);
   const hp=P.hp/G.stat('hp');low=Math.min(low,hp);
   if(hp<0.45&&P.potions>0)document.getElementById('potion').dispatchEvent(new PointerEvent('pointerdown'));
   let near=null,bd=1e9;for(const e of G.enemies){if(e.state==='dead')continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd){bd=d;near=e}}
   const tx=G.portal?G.portals[0].x:near?near.x:0,tz=G.portal?G.portal.position.z:near?near.z:0,dx=tx-P.x,dz=tz-P.z,far=G.portal||bd>1.9;
   ticks++;const wig=Math.floor(ticks/12)%3===2;
   key('ArrowRight',far&&dx>0.3);key('ArrowLeft',far&&dx<-0.3);key('ArrowDown',far&&(dz>0.3||(wig&&G.portal)));key('ArrowUp',far&&dz<-0.3&&!(wig&&G.portal));
   if(near&&bd<2.6){P.fx=(near.x-P.x)/bd;P.fz=(near.z-P.z)/bd;key(' ',true);key(' ',false)}
   if(near&&bd<6)for(const k of ['1','2','3']){key(k,true);key(k,false)}
   window.STAT={max:window.MAXD,coins:P.coins,deaths,depth:P.depth,lv:P.level,hp:Math.round(G.stat('hp')),atk:Math.round(G.stat('atk'))};
  },120);
 });
 for(let i=0;i<8;i++){await wait(56000);console.log(await ev(()=>JSON.stringify(window.STAT)))}
 console.log((await ev(()=>LOG.map(x=>JSON.stringify(x)))).join('\n'));
});
