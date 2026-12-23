require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await ev(()=>{GAME.P.depth=60;GAME.resetFloor();GAME.P.hp=1e6});await wait(3000);
 console.log(await ev(()=>JSON.stringify({panel:GAME.panel,kind:GAME.floorKind,n:GAME.enemies.length,d:GAME.P.depth,types:GAME.enemies.map(e=>e.type)})));
},{level:30,depth:10,best:20});
