require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 const go=async d=>{await ev(d=>{GAME.P.depth=d;GAME.resetFloor();GAME.P.hp=1e6},d)};
 const st=()=>ev(()=>JSON.stringify({d:GAME.P.depth,hp:GAME.P.hp,n:GAME.enemies.map(e=>e.type+':'+e.state),dead:GAME.dead,deadEl:!document.getElementById('dead').hidden,msg:document.getElementById('msg').textContent}));
 await go(10);await wait(3000);console.log(await st());await go(60);for(let i=0;i<4;i++){await wait(1500);console.log(await st())}
},{level:30,depth:10,best:20,slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],equip:{armor:'iron',head:'helm',weapon:'sword'}});
