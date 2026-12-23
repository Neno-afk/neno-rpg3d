require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 for(const [d,name] of [[1,'forest'],[13,'caves'],[23,'ruins'],[33,'swamp'],[45,'castle']]){
  await ev(d=>{GAME.P.depth=d;GAME.P.hp=1e6;GAME.resetFloor()},d);
  await p.waitForFunction('GAME.enemies.length>2',null,{timeout:20000});await wait(1800);
  ok(name+' floor has enemies',await ev(()=>GAME.enemies.length>0));
  ok(name+' types',true,await ev(()=>[...new Set(GAME.enemies.map(e=>e.type))].join()));
  await p.screenshot({path:'biome_'+name+'.png'});
 }
});
