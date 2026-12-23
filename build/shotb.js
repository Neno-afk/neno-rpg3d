const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root='/home/claude/rpg3d/site';
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];try{
 if(u==='/'){r.setHeader('content-type','text/html;charset=utf-8');return r.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style>'+fs.readFileSync(root+'/index.html'))}
 r.setHeader('content-type',u.endsWith('.js')?'text/javascript':'application/json');r.end(fs.readFileSync(path.join(root,u)))}catch(e){r.statusCode=404;r.end()}}).listen(8768,async()=>{
 const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true});
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 const ev=(f,a)=>p.evaluate(f,a),wait=ms=>p.waitForTimeout(ms);
 await p.goto('http://localhost:8768/');await p.waitForFunction('window.GAME',null,{timeout:90000});await wait(2500);
 await ev(()=>GAME.startSandbox());await wait(1200);
 const sets={3:['raider','priest','bomber'],13:['guard','mage','priest'],23:['assassin','archer','raider'],33:['summoner','swarm','bomber'],43:['guard','assassin','summoner']};
 for(const d of Object.keys(sets)){
  await ev(async([d,t])=>{const P=GAME.P;P.depth=d;GAME.resetFloor();P.hp=1e9;P.x=0;P.z=3;GAME.enemies.forEach(e=>{e.hp=0;e.state='dead';e.t=0});
   t.forEach((k,i)=>{GAME.spawn(k);});},[+d,sets[d]]);
  await wait(2500);
  await ev(()=>{GAME.enemies.filter(e=>e.state!=='dead').forEach((e,i)=>{e.x=-3+i*3;e.z=-1;e.state='chase';e.st={volt:{t:99}}})});
  await wait(600);
  await p.screenshot({path:'bio'+d+'.png'});
 }
 console.log('errs',errs.slice(0,3));await b.close();srv.close();process.exit(0);
});
