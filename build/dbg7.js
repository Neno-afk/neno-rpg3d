require('./h.js')(async({p,ok,boot,wait,ev,click,errs})=>{
 p.on('pageerror',e=>console.log('PE',e.stack.split('\n').slice(0,4).join(' | ')));
 await ev(()=>{GAME.P.depth=3;GAME.resetFloor();GAME.P.hp=1e6;GAME.P.mp=1e6});await wait(800);
 for(const w of ['sword','bow','dagger']){
  await ev(w=>{const it=GAME.makeItem(w,0);GAME.giveItem(it);GAME.wear(it.u)},w);
  for(const shape of ['wave','nova','dash','rain','trap','orbit','beam','totem']){
   const r=await ev(([shape])=>{try{GAME.P.slots[0]=shape+'.fire.split';GAME.P.mp=1e6;GAME.cds.s0=0;GAME.cast(0);return 'ok'}catch(e){return e.stack.split('\n').slice(0,3).join('|')}},[shape]);
   if(r!=='ok')console.log(w,shape,r);await wait(100);}
 }
 console.log('done');
},{level:5,depth:3,best:3,slots:['wave.ice..',null,null]});
