const src=require('fs').readFileSync('test.js','utf8');
const head=src.split("const cdp=")[0];
eval(head+`
await p.evaluate(()=>localStorage.setItem('neno-rpg3d-v1',JSON.stringify({level:3,pranks:{thorns:3},ranks:{}})));await p.reload();await p.waitForFunction('window.GAME',null,{timeout:90000});
const click=async s=>{await p.locator(s).dispatchEvent('click');await p.waitForTimeout(150)};
await p.evaluate(()=>{GAME.P.points=8;GAME.P.ppoints=25});
await click('[data-tab=passives]');
for(const id of ['siphon','feast','luck','burst','thorns','rage'])for(let i=0;i<5;i++)await click('[data-do=prank][data-id='+id+']');
await p.screenshot({path:'passive.png'});await click('#close');
await click('[data-tab=stats]');await click('[data-do=rank][data-id=power]');await p.screenshot({path:'stats.png'});await click('#close');
console.log('ranks',await p.evaluate(()=>JSON.stringify([GAME.P.pranks,GAME.P.ranks,GAME.stat('luck')])));
await p.waitForTimeout(3000);
console.log('thorns',await p.evaluate(()=>{const P=GAME.P;const e=GAME.enemies.find(e=>e.state!=='dead');const b=e.hp;GAME.hurt(10,e);return [b,e.hp]}));
await b.close();srv.close()})`);

