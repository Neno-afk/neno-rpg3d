const src=require('fs').readFileSync('test.js','utf8');const head=src.split("const cdp=")[0];
eval(head+`
const wait=ms=>p.waitForTimeout(ms);await p.waitForFunction('window.GAME',null,{timeout:90000});await wait(1500);
const bad=await p.evaluate(()=>GAME.validate());console.log(bad.length?bad.join('\\n'):'PASS content valid');
const E=errs.filter(e=>!e.includes('TUNNEL')&&!e.includes('ERR_TUNNEL'));console.log(E.length?'FAIL errors '+E.join(' | '):'PASS no errors');await b.close();srv.close()})`);
