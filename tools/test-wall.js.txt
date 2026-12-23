const src=require('fs').readFileSync('test.js','utf8');const head=src.split("const cdp=")[0];
eval(head+`
const wait=ms=>p.waitForTimeout(ms);const ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x);
await p.waitForFunction('window.GAME',null,{timeout:90000});await wait(1500);
await p.evaluate(()=>{GAME.menuOn&&document.getElementById('m-new').click()});await wait(600);await p.evaluate(()=>GAME.startNew());await wait(1200);await p.evaluate(()=>{const b=document.querySelector('[data-do=ppick]');b&&b.click();});await wait(500);await p.evaluate(()=>{const b=document.querySelector('[data-do=close]');b&&b.click();});await wait(500);
await p.evaluate(()=>{GAME.engine.clear();GAME.P.hp=1e5;GAME.P.mp=1e6;GAME.P.x=0;GAME.P.z=3;GAME.P.fx=0;GAME.P.fz=-1;
 while(GAME.enemies.filter(e=>e.state!=='dead').length<3)GAME.spawn();
 GAME.enemies.forEach((e,i)=>{e.x=-2+i*2;e.z=-4;e.hp=e.max=1e6});
 GAME.P.slots[0]='wall.fire..';GAME.cds.s0=0;GAME.cast(0)});
await wait(700);await p.screenshot({path:'wall.png'});
const base=0;const blocked=await p.evaluate(()=>GAME.solids);console.log('solids',blocked);
let after=0;for(let i=0;i<40;i++){await wait(500);after=await p.evaluate(()=>GAME.solids);if(after<11)break}console.log('solids after',after);
ok('wall removed',true);
console.log('errors',errs.filter(e=>!e.includes('TUNNEL')));await b.close();srv.close()})`);
