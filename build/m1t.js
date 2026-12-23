require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 ok('old save loads',await ev(()=>GAME.P.slots.length===3));
 await ev(()=>{for(let i=0;i<30;i++)GAME.dropSkill(GAME.P.x+0.2,GAME.P.z,4)});
 await ev(()=>GAME.P.hp=9999);
 for(let i=0;i<30&&await ev(()=>GAME.pickups.length);i++)await wait(300);
 ok('pickups collected, parts unlocked',await ev(()=>GAME.pickups.length===0&&GAME.META.col.length>0&&GAME.P.sklv>=3),await ev(()=>String(GAME.P.sklv)));
 await click('[data-tab=skills]');await click('[data-do=cat][data-id=element]');
 ok('workshop opens with tiles',await ev(()=>document.querySelectorAll('.tile').length>=10));
 await p.screenshot({path:'m1.png'});await click('#close');
 await ev(()=>{GAME.P.mp=999;GAME.ready();GAME.cast(0)});ok('leveled cast',await ev(()=>GAME.P.mp<999));
 const s=await ev(()=>GAME.P.slots[0]);await p.reload();await boot();ok('saved',await ev(s=>GAME.P.slots[0]===s,s));
},{level:4,slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],ranks:{},pranks:{},rarity:{sword:2},equip:{armor:'cloth',head:null,weapon:'sword'}});
