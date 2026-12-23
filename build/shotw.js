require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await ev(()=>{for(const id of ['bow','dagger']){const it=GAME.makeItem(id,0);GAME.giveItem(it)}});
 for(const w of ['bow','dagger']){
  await ev(w=>{const it=GAME.P.bag.find(x=>x.id===w);GAME.wear(it.u);GAME.P.depth=3;GAME.resetFloor();GAME.P.hp=1e6},w);
  await wait(1500);
  await ev(()=>{GAME.enemies.forEach(e=>{e.hp=1e9;e.max=1e9;e.x=3;e.z=3;e.state='rest';e.t=99})});
  const seen=new Set();await ev(()=>{GAME.P.depth=GAME.P.depth;GAME.attack()});
  for(let i=0;i<14;i++){await wait(80);const n=await ev(()=>Object.values(GAME.hero.actions).filter(x=>x.isScheduled()&&x.getEffectiveWeight()>0.4).map(x=>x.getClip().name).join());n.split(',').forEach(x=>seen.add(x));if(i==4)await p.screenshot({path:'w_'+w+'.png'})}
  console.log(w,[...seen].join());ok('anim '+w,[...seen].some(n=>/Ranged|Dualwield|Stab/.test(n)));
 }
 await ev(()=>{GAME.P.depth=4;GAME.resetFloor()});await wait(1500);await p.screenshot({path:'w_market.png'});
},{level:10,depth:3,best:3,slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],equip:{armor:'iron',head:'helm',weapon:'sword'}});
