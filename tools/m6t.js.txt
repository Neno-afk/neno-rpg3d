require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await ev(()=>{GAME.P.hp=1e6;GAME.P.x=-8;GAME.P.z=5});
 const one=(aff,type='minion')=>ev(([aff,type])=>{GAME.resetFloor();GAME.P.x=0;GAME.P.z=3;GAME.P.hp=1e6;GAME.P.depth=2;while(!GAME.spawn(type,aff));const e=GAME.enemies[GAME.enemies.length-1];window.E=e;e.x=4;e.z=3;return {hp:e.max,r:e.r,speed:e.speed,atk:e.atk,label:e.el.textContent}},[aff,type]);
 const base=await one([]), g=await one(['giant']), s=await one(['swift']);
 ok('giant bigger',g.hp>base.hp*2.5&&g.r>base.r&&g.atk>base.atk&&g.label==='عملاق',JSON.stringify(g));
 ok('swift faster',s.speed>base.speed*1.4&&s.label==='سريع');
 await one(['armored']);const a=await ev(()=>{E.hp=E.max=1e5;GAME.P.ranks={};GAME.hit(E,100,[],'#fff');return 1e5-E.hp});ok('armored reduces',a<=132&&a>40,String(a));
 await one(['regen']);await ev(()=>{E.hp=E.max*0.5;E.st={volt:{t:99}}});await wait(3500);ok('regen heals',await ev(()=>E.hp>E.max*0.52));
 await one(['vampire']);await ev(()=>{E.hp=E.max*0.3;E.x=GAME.P.x+1;E.z=GAME.P.z});await wait(7000);ok('vampire heals',await ev(()=>E.hp>E.max*0.4),String(await ev(()=>E.hp/E.max)));
 await one(['volatile']);await ev(()=>{E.x=GAME.P.x+1;E.z=GAME.P.z;E.state='rest';E.t=99;GAME.kill(E)});const h=await ev(()=>GAME.P.hp);await wait(3500);ok('volatile explodes on player',await ev(h=>GAME.P.hp<h,h));
 const n=await ev(()=>GAME.pickups.length+GAME.META.col.length);ok('elite drops skill',n>0,String(n));
 // توليد عشوائي على أعماق عالية
 const roll=await ev(()=>{GAME.P.depth=9;let e=0,t=0;for(let i=0;i<60;i++){GAME.resetFloor();if(GAME.spawn()){t++;const x=GAME.enemies[0];if(x.elite){e++;if(x.affixes.length!==2)return 'bad'}}}return [e,t]});ok('elite rate',Array.isArray(roll)&&roll[0]>4&&roll[0]<35,JSON.stringify(roll));
 await ev(()=>{GAME.resetFloor();GAME.P.x=0;GAME.P.z=2;GAME.P.hp=1e6;for(const a of [['armored','regen'],['volatile'],['giant','vampire']]){while(!GAME.spawn('minion',a));}GAME.enemies.forEach((e,i)=>{e.x=-4+i*4;e.z=0;e.st={volt:{t:99}}})});await wait(1800);await p.screenshot({path:'elite.png'});
 await ev(()=>{GAME.resetFloor()});ok('cleanup',await ev(()=>document.querySelectorAll('.hpb').length===GAME.enemies.length));
},{level:4,depth:2,slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],equip:{armor:'cloth',head:null,weapon:'sword'}});
