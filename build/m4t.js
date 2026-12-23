require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await click('#quality');await click('#quality');ok('quality low',await ev(()=>GAME.quality[0]==='low'&&GAME.quality[1]===2));await click('#quality');ok('quality auto',await ev(()=>GAME.quality[0]==='auto'));
 const base=await ev(()=>GAME.solids);
 // عوايق كل غرفة، والأعداء يعرفوا يوصلوا
 for(const d of [2,3,4,6]){
  await ev(d=>{GAME.P.depth=d-1;GAME.nextDepth();GAME.P.hp=1e6},d);
  const n=await ev(()=>GAME.solids);await ev(()=>{GAME.P.x=0;GAME.P.z=3});
  let got=false;for(let i=0;i<90&&!got;i++){await wait(400);got=await ev(()=>{GAME.P.hp=1e6;return GAME.enemies.some(e=>e.state!=='dead'&&Math.hypot(e.x-GAME.P.x,e.z-GAME.P.z)<3)})}
  ok('depth '+d+' obstacles and reach',n>base-5&&got,'solids '+n);
  if(d===3)await p.screenshot({path:'room.png'});
 }
 // تشغيل طويل: قتال عشوائي عبر أعماق كتير
 await ev(()=>{GAME.P.depth=1;GAME.resetFloor()});await wait(500);
 const mem=()=>ev(()=>({...GAME.renderer.info.memory,dom:document.getElementById('world').childElementCount}));
 const start=await mem();const t0=Date.now();let floors=0,max=0;
 while(Date.now()-t0<240000){
  floors=await ev(()=>{const P=GAME.P;P.hp=1e6;P.mp=1e6;GAME.ready();const i=Math.random()*3|0;
   const S=['wave','nova','dash','rain','trap','orbit'],E=['fire','ice','volt','poison','void'],R=['split','echo','pull','big','power','vamp','knock','linger','boom','keen'].sort(()=>Math.random()-.5);
   P.equip.weapon=['sword','axe','staff'][Math.random()*3|0];P.slots[i]=S[Math.random()*6|0]+'.'+E[Math.random()*5|0]+'.'+R.slice(0,3).join('+');GAME.cast(i);
   if(Math.random()<0.5){const e=GAME.enemies.find(e=>e.state==='chase'||e.state==='rest');if(e)GAME.kill(e)}
   if(GAME.portal){P.x=GAME.portals[0].x;P.z=GAME.portal.position.z}return P.depth});
  await wait(250);
 }
 await ev(()=>{GAME.engine.clear();GAME.resetFloor()});await wait(1500);
 const end=await mem();
 ok('long run depths',floors>=3,'reached '+floors);
 ok('no leak',end.geometries<start.geometries+60&&end.textures<start.textures+30&&end.dom<40,JSON.stringify([start,end]));
},{level:4,slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],equip:{armor:'cloth',head:null,weapon:'sword'}});
