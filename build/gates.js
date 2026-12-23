require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 p.on('pageerror',e=>console.log('PE',e.message));
 await ev(()=>{GAME.P.depth=3;GAME.resetFloor();GAME.P.hp=1e6});
 for(let i=0;i<60&&!(await ev(()=>!!GAME.portal));i++){await ev(()=>GAME.enemies.filter(e=>e.state!=='dead').forEach(GAME.kill));await wait(300)}
 ok('two portals',await ev(()=>GAME.portals.length===2&&GAME.portals[0].kind!==GAME.portals[1].kind),await ev(()=>GAME.portals.map(x=>x.kind).join()));
 await p.screenshot({path:'gates.png'});
 const k=await ev(()=>GAME.portals[1].kind);
 await ev(()=>{GAME.P.x=GAME.portals[1].x;GAME.P.z=GAME.portal.position.z});await wait(700);
 ok('went to chosen kind',await ev(k=>GAME.P.depth===4&&GAME.floorKind===k,k),await ev(()=>GAME.floorKind));
 // boss gate single
 await ev(()=>{GAME.P.depth=9;GAME.resetFloor()});
 for(let i=0;i<60&&!(await ev(()=>!!GAME.portal));i++){await ev(()=>GAME.enemies.filter(e=>e.state!=='dead').forEach(GAME.kill));await wait(300)}
 ok('boss gate single',await ev(()=>GAME.portals.length===1&&GAME.portals[0].kind==='boss'));
 // elite floor rewards + all affixed
 await ev(()=>{GAME.P.picks[11]='elite';GAME.P.depth=10;});
 await ev(()=>{GAME.P.depth=11;GAME.resetFloor()});await wait(2500);
 ok('elite floor',await ev(()=>GAME.floorKind==='elite'&&GAME.enemies.length>0&&GAME.enemies.every(e=>e.affixes.length>0)),await ev(()=>GAME.enemies.map(e=>e.affixes.length).join()));
 await ev(()=>{GAME.P.depth=5;GAME.P.picks[5]='rest';GAME.P.hp=1;GAME.resetFloor()});await wait(500);
 ok('rest heals',await ev(()=>GAME.P.hp>GAME.stat('hp')*0.5&&!!GAME.portal));
},{level:8,depth:3,best:3,slots:['wave.ice..',null,null]});
