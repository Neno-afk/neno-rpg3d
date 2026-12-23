require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 ok('old save keeps depth',await ev(()=>GAME.P.depth===7&&GAME.P.best===9));
 await ev(()=>document.getElementById('pause').click());await wait(200);
 ok('menu pauses',await ev(()=>GAME.panel==='menu'));
 await p.screenshot({path:'menu.png'});await click('#close');
 // انزلاق حوالين البرميل: من تحته لفوق على طول
 await ev(()=>{GAME.resetFloor();GAME.P.depth=3;GAME.resetFloor();GAME.P.hp=1e6;GAME.P.x=-2.2;GAME.P.z=0});
 await p.keyboard.down('ArrowUp');await wait(2500);await p.keyboard.up('ArrowUp');
 ok('slides round obstacle',await ev(()=>GAME.P.z<-4),await ev(()=>GAME.P.x.toFixed(1)+','+GAME.P.z.toFixed(1)));
},{level:9,depth:7,best:9,library:['wave.ice.split@3'],mastery:{axe:40},slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],equip:{armor:'cloth',head:null,weapon:'axe'}});
