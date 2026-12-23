const s=new WebSocket('ws://127.0.0.1:8787/?code=ZZZZ&role=guest');
s.onopen=()=>console.log('open');s.onclose=e=>{console.log('close',e.code,e.reason);process.exit()};s.onerror=e=>console.log('err',e.message);
setTimeout(()=>{console.log('timeout');process.exit()},3000);
