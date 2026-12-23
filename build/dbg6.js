require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await ev(()=>{GAME.P.hp=1e6;GAME.resetFloor();GAME.P.depth=2;while(!GAME.spawn('minion',['regen']));const e=GAME.enemies[GAME.enemies.length-1];window.E=e;e.x=4;e.z=3;e.hp=e.max*0.5;e.st={volt:{t:99}}});
 await wait(1500);
 console.log(await ev(()=>JSON.stringify({hp:E.hp/E.max,panel:GAME.panel,aff:E.affixes,st:Object.keys(E.st),state:E.state,kind:GAME.floorKind,len:GAME.enemies.length})));
});
