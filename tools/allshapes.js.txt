require('./h.js')(async({p,ok,boot,wait,ev,click,errs})=>{
 await ev(()=>{GAME.P.depth=3;GAME.resetFloor();GAME.P.hp=1e6;GAME.P.mp=1e6});await wait(600);
 await ev(()=>GAME.enemies.forEach(e=>{e.hp=e.max=1e9}));
 const shapes=await ev(()=>Object.keys(window.GAME.TYPES?{}:{})&&['wave','nova','dash','rain','trap','orbit','beam','cone','link','wall','trail','combo','totem']);
 let bad=0;
 for(const w of ['sword','axe','staff','bow','dagger']){
  await ev(w=>{const it=GAME.makeItem(w,0);GAME.giveItem(it);GAME.wear(it.u)},w);
  for(const sh of shapes){
   const r=await ev(([sh])=>{try{GAME.P.slots[0]=sh+'.fire+ice+volt.chain+boom+slow.split+echo+homing';GAME.P.mp=1e6;GAME.cds.s0=0;GAME.cast(0);return 'ok'}catch(e){return e.message}},[sh]);
   if(r!=='ok'){bad++;console.log('ERR',w,sh,r)}await wait(60);}
  await wait(400);
 }
 ok('all shapes x weapons with 3 elements',bad===0);
},{level:5,depth:3,best:3,slots:['wave.ice..',null,null]});
