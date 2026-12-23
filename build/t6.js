const src=require('fs').readFileSync('test.js','utf8');
eval(src.split("const cdp=")[0]+`
await p.waitForTimeout(2000);
for(let i=0;i<30&&!(await p.evaluate(()=>GAME.dead));i++){await p.evaluate(()=>{GAME.P.hp=1;GAME.hurt(999)});await p.waitForTimeout(300)}
console.log((await p.evaluate(()=>GAME.dead))?'PASS':'FAIL','death');
await p.locator('#revive').click();await p.waitForTimeout(500);
console.log((await p.evaluate(()=>!GAME.dead&&GAME.P.hp>1))?'PASS':'FAIL','revive');
await p.reload();await p.waitForFunction('window.GAME',null,{timeout:90000});await p.waitForTimeout(1500);console.log('PASS reload');
console.log('errors',errs.filter(e=>!e.includes('TUNNEL')));await b.close();srv.close()})`);
