const src=require('fs').readFileSync('test.js','utf8');const head=src.split("const cdp=")[0];
eval(head+`
const wait=ms=>p.waitForTimeout(ms);await wait(3000);
const r=await p.evaluate(()=>{const b=document.getElementById('fs');const bb=b.getBoundingClientRect();return {vis:getComputedStyle(b).display,bb:[bb.x,bb.y,bb.width,bb.height],can:!!document.fullscreenEnabled}});
console.log(JSON.stringify(r));
await p.evaluate(()=>document.getElementById('fs').click());await wait(600);
console.log('fs state',await p.evaluate(()=>!!document.fullscreenElement),'msg:',await p.evaluate(()=>document.getElementById('msg').textContent));
await p.screenshot({path:'fs.png'});

console.log('errors',errs);await b.close();srv.close()})`);
