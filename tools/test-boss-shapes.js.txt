require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await ev(()=>{GAME.P.hp=1e7;window.arm=(pos)=>{GAME.P.x=0;GAME.P.z=1;GAME.P.fx=1;GAME.P.fz=0;GAME.P.hp=1e7;GAME.P.mp=999;GAME.ready();
   while(GAME.enemies.filter(e=>e.state!=='dead').length<pos.length)GAME.spawn('minion',[]);
   const l=GAME.enemies.filter(e=>e.state!=='dead');l.forEach((e,i)=>{const t=pos[i]||[-8,-6];e.hp=e.max=1e5;e.st={volt:{t:999}};e.x=t[0];e.z=t[1];e.kx=e.kz=0});window.L=l}});
 const cast=async(weapon,key,pos,ms)=>{await ev(([w,k,pos])=>{GAME.engine.clear();GAME.P.equip.weapon=w;GAME.P.slots[0]=k;arm(pos);GAME.cast(0)},[weapon,key,pos]);await wait(ms);return ev(n=>L.slice(0,n).map(e=>Math.round(1e5-e.hp)),pos.length)};
 for(const w of ['sword','axe','staff']){
  let r=await cast(w,'beam.light.',[[3,1]],1500);ok('beam '+w,r[0]>0,JSON.stringify(r));
  r=await cast(w,'totem.fire.',[[w==='axe'?3:5,1]],w==='axe'?3000:2500);ok('totem '+w,r[0]>0,JSON.stringify(r));
  await ev(()=>GAME.engine.clear());
  for(const shape of ['wave','nova','dash','rain','trap','orbit','beam','totem']) await cast(w,shape+'.light.split+chain+drain',[[2,1],[3,2]],120);
 }
 await wait(2500);
 let r=await cast('sword','beam.ice.chain',[[3,1],[3,4]],600);ok('chain jumps',r[1]>0,JSON.stringify(r));
 await cast('sword','beam.ice.drain',[[3,1]],50);await ev(()=>{GAME.P.mp=10;GAME.ready();GAME.P.slots[0]='beam.fire.drain'});
 const m=await ev(()=>{GAME.P.mp=50;arm([[3,1]]);GAME.P.mp=50;GAME.cast(0);return GAME.P.mp});ok('drain returns mana',m>50-Math.round(18*1.1),String(m));
 const ec=await ev(()=>{arm([[3,1],[4,1]]);L[0].st.void={t:5};const o=L[1].hp;GAME.hit(L[0],50,['light'],'#fff');return [!!L[0].st.void,o-L[1].hp]});ok('eclipse reaction',!ec[0]&&ec[1]>0,JSON.stringify(ec));
 const blind=await ev(()=>{arm([[1,1]]);const e=L[0];e.atk=100;GAME.P.hp=1000;return 0});
 await cast('staff','totem.void.split+big',[[4,1],[2,3]],900);await p.screenshot({path:'totem.png'});
 await ev(()=>GAME.engine.clear());
 await ev(()=>{GAME.P.equip.weapon='staff';GAME.P.slots[0]='beam.light.split';arm([[4,1],[4,3]]);GAME.cast(0)});await wait(90);await p.screenshot({path:'beam.png'});
 await wait(7000);ok('actors cleaned',await ev(()=>GAME.engine.count<3),String(await ev(()=>GAME.engine.count)));
 const rnd=await ev(()=>{for(let i=0;i<300;i++){GAME.dropSkill(30,30,3)}return new Set(GAME.pickups.map(x=>x.key.split('.')[0])).size});ok('drops include new shapes',rnd>=8,String(rnd));
 await ev(()=>GAME.resetFloor());
 await click('[data-tab=skills]');await p.screenshot({path:'forge3.png'});await click('#close');
},{level:4,slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],equip:{armor:'cloth',head:null,weapon:'sword'}});
