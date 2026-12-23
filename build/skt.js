const src=require('fs').readFileSync('test.js','utf8');const head=src.split("const cdp=")[0];
eval(head+`
const wait=ms=>p.waitForTimeout(ms);const ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x);
await p.waitForFunction('window.GAME',null,{timeout:90000});await wait(1500);
await p.evaluate(()=>{GAME.menuOn&&document.getElementById('m-new').click()});await wait(800);
await p.evaluate(()=>{const d=document.getElementById('ppick');GAME.panel&&document.getElementById('box')});
// legacy key migration
const mig=await p.evaluate(async()=>{const m=await import('./parts.js');return [m.normKey('nova.fire.split+pull+big@3'),m.normKey('wave.ice.'),m.normKey('rain.void.boom+echo+power@2'),m.normKey('zzz.fire.'),m.skillOf('cone.arcane.stun.homing+pierce').name]});
console.log(JSON.stringify(mig));
ok('migration',mig[0]==='nova.fire.pull.split+big@3'&&mig[1]==='wave.ice..'&&mig[3]===null);
const res=await p.evaluate(async()=>{
  const m=await import('./parts.js');const shapes=Object.keys(m.SHAPES),els=Object.keys(m.ELEMENTS);
  const pick=a=>a[Math.floor(Math.random()*a.length)],mods=()=>[...m.MOD_IDS].sort(()=>Math.random()-.5).slice(0,2);
  const keys=[];
  for(const s of shapes)for(let i=0;i<3;i++)keys.push(m.makeKey(s,pick(els),pick(m.EFFECT_IDS),mods()));
  for(const e of els)keys.push(m.makeKey(pick(shapes),e,'',[]));
  for(const f of m.EFFECT_IDS)keys.push(m.makeKey(pick(shapes),pick(els),f,[]));
  for(const o of m.MOD_IDS)keys.push(m.makeKey(pick(shapes),pick(els),'',[o]));
  const bad=[];
  for(const w of ['sword','axe','staff','bow','dagger']){
    GAME.P.equip.weapon=w;
    for(const k of keys){
      try{GAME.engine.clear();while(GAME.enemies.filter(e=>e.state!=='dead').length<4)GAME.spawn();
        for(const e of GAME.enemies){e.hp=e.max=1e6}
        GAME.P.hp=1e5;GAME.P.mp=1e6;GAME.P.slots[0]=k;GAME.cds.s0=0;GAME.cast(0);
      }catch(err){bad.push(w+' '+k+': '+err.message)}
      await new Promise(r=>setTimeout(r,70));
      if(!Number.isFinite(GAME.P.hp)||GAME.enemies.some(e=>!Number.isFinite(e.x)||!Number.isFinite(e.z)))bad.push(w+' '+k+': NaN');
    }
  }
  return {n:keys.length*5,bad};
});
ok('all '+res.n+' casts ran',res.bad.length===0,res.bad.slice(0,8).join(' | '));
console.log('errors',errs.filter(e=>!e.includes('TUNNEL')));await b.close();srv.close()})`);
