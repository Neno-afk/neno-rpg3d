require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await wait(600);await click('[data-do=ppick]');
 await ev(()=>{GAME.P.depth=2;GAME.resetFloor();const it=GAME.makeItem('bow',1,3);GAME.P.bag.push(it);GAME.wear(it.u)});await wait(600);
 await p.screenshot({path:'bow_idle.png',clip:{x:355,y:130,width:200,height:190}});
 await ev(()=>{GAME.P.fx=0;GAME.P.fz=-1;dispatchEvent(new KeyboardEvent('keydown',{key:' '}));});await wait(250);
 await p.screenshot({path:'bow_shoot.png',clip:{x:305,y:100,width:300,height:240}});
});
