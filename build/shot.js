const src=require('fs').readFileSync('test.js','utf8');
const head=src.split("const cdp=")[0];
eval(head+"await p.evaluate(()=>{GAME.P.equip={armor:'iron',head:'helm',weapon:'axe'};localStorage.setItem('neno-rpg3d-v1',JSON.stringify({equip:GAME.P.equip}))});await p.reload();await p.waitForFunction('window.GAME',null,{timeout:90000});await p.waitForTimeout(2500);await p.screenshot({path:'final.png'});console.log('errors',errs);await b.close();srv.close()})");
