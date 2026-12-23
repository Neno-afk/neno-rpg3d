require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 for(const d of [1,10,30,60,100]){
  await ev(d=>{GAME.P.depth=d;GAME.resetFloor();},d);await wait(1200);
  console.log(d,await ev(()=>GAME.enemies.map(e=>e.type+':'+e.atk+'/'+e.max).slice(0,4).join(' ')));
 }
 await ev(()=>{GAME.P.depth=5;GAME.resetFloor();GAME.P.hp=GAME.stat('hp')});await wait(1500);
 let mx=0;
 for(let i=0;i<40;i++){
  await ev(()=>{GAME.P.hp=GAME.stat('hp');const e=GAME.enemies.find(e=>e.state!=='dead');if(e){GAME.P.x=e.x;GAME.P.z=e.z+1;GAME.P.mp=999;GAME.ready();GAME.cast(0);}});
  await wait(250);
  const s=await ev(()=>[GAME.shieldHp,GAME.stat('hp'),GAME.P.hp]);mx=Math.max(mx,s[0]);
 }
 console.log('maxshield',mx);
},{level:8,depth:5,best:5,slots:['bolt.fire.shield.',null,null]});
