const src=require('fs').readFileSync('test.js','utf8');
const head=src.split("const cdp=")[0];
eval(head+`
await p.waitForTimeout(2500);
const shapes=['wave','nova','dash','rain','trap','orbit'],els=['fire','ice','volt','poison','void'],runes=['split','echo','pull','big','power','swift','thrift','vamp','knock','linger','boom','keen'];
// كل شكل × كل سلاح × رونات مختلفة
let n=0;
for(const w of ['sword','axe','staff'])for(let si=0;si<6;si++){
 await p.evaluate(([w,k])=>{const P=GAME.P;P.equip.weapon=w;P.slots[0]=k;P.mp=999;P.hp=9999;GAME.ready();GAME.cast(0)},[w,[shapes[si],els[(si+n)%5],runes.slice((n*3)%12,(n*3)%12+3).join('+')].join('.')]);
 await p.waitForTimeout(shapes[si]==='rain'?420:140); if(true) await p.screenshot({path:'fx_'+w+'_'+shapes[si]+'.png'}); await p.waitForTimeout(900);
 await p.evaluate(()=>GAME.engine.clear()); n++;
}
for(let i=0;i<150;i++){await p.evaluate(()=>{const P=GAME.P;P.mp=999;P.hp=9999;const r=['wave','nova','dash','rain','trap','orbit'],e=['fire','ice','volt','poison','void'],u=['split','echo','pull','big','power','swift','thrift','vamp','knock','linger','boom','keen'].sort(()=>Math.random()-.5);P.equip.weapon=['sword','axe','staff'][Math.random()*3|0];const i=Math.random()*3|0;P.slots[i]=r[Math.random()*6|0]+'.'+e[Math.random()*5|0]+'.'+u.slice(0,3).join('+');GAME.ready();GAME.cast(i)});await p.waitForTimeout(120)}
await p.waitForTimeout(14000);
console.log('left',await p.evaluate(()=>({actors:GAME.engine.count,kills:GAME.P.kills,mem:GAME.renderer.info.memory})));
await p.evaluate(()=>{GAME.P.hp=9999});await p.locator('[data-tab=skills]').dispatchEvent('click');
for(const s of ['[data-do=shape][data-id=rain]','[data-do=element][data-id=poison]','[data-do=random]']){await p.locator(s).dispatchEvent('click')}
await p.screenshot({path:'forge.png'});
console.log('errors',errs.filter(e=>!e.includes('TUNNEL')).slice(0,8));await b.close();srv.close()})`);
