require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await wait(600);await click('[data-do=ppick]');await ev(()=>{GAME.P.depth=2;GAME.resetFloor()});await wait(500);
 for(const w of ['bow','dagger','sword']){
  await ev(w=>{const it=GAME.makeItem(w,1,3);GAME.P.bag.push(it);GAME.wear(it.u)},w);await wait(600);
  await p.screenshot({path:'hero_'+w+'.png',clip:{x:355,y:130,width:200,height:190}});
 }
 console.log(await ev(()=>Object.keys(GAME.hero.bones).filter(n=>/hand|wrist/.test(n)).join()));
});
