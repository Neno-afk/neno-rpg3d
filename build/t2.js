const src=require('fs').readFileSync('test.js','utf8');
const head=src.split("const cdp=")[0];
eval(head+`
await p.evaluate(()=>localStorage.clear());
const click=async s=>{await p.locator(s).dispatchEvent('click');await p.waitForTimeout(150)};
await p.evaluate(()=>{GAME.P.points=8;GAME.P.ppoints=25});
await click('[data-tab=passives]');
for(const id of ['siphon','feast','luck','burst','thorns','rage'])for(let i=0;i<5;i++)await click('[data-do=prank][data-id='+id+']');
await p.screenshot({path:'passive.png'});await click('#close');
await click('[data-tab=stats]');await click('[data-do=rank][data-id=power]');await p.screenshot({path:'stats.png'});await click('#close');
console.log('ranks',await p.evaluate(()=>JSON.stringify([GAME.P.pranks,GAME.P.ranks,GAME.stat('luck')])));
await p.waitForTimeout(3000);
console.log('kill',await p.evaluate(()=>{const P=GAME.P;P.mp=10;P.hp=50;const e=GAME.enemies.find(e=>e.state!=='dead');GAME.kill(e);return [P.mp,P.hp]}));
console.log('thorns',await p.evaluate(()=>{const P=GAME.P;P.hp=200;const e=GAME.enemies.find(e=>e.state!=='dead');if(!e)return 'none';const before=e.hp;GAME.hurt(10,e);return [before,e.hp]}));
console.log('loot',await p.evaluate(()=>{for(let i=0;i<60;i++)GAME.loot({x:0,z:0,big:true});return Object.keys(GAME.P.rarity).length}));
for(let i=0;i<40;i++){await p.evaluate(()=>{const e=GAME.enemies.find(e=>e.state!=='dead');if(e)GAME.kill(e);GAME.P.hp=GAME.stat('hp')});await p.waitForTimeout(200)}
await click('[data-tab=gear]');await p.screenshot({path:'gear.png'});await click('#close');
await p.reload();await p.waitForFunction('window.GAME',null,{timeout:90000});
console.log('saved',await p.evaluate(()=>[Object.keys(GAME.P.rarity).length,GAME.P.pranks.siphon]));
console.log('errors',errs.filter(e=>!e.includes('TUNNEL')));await b.close();srv.close()})`);
