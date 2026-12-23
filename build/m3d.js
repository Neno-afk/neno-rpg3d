require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await ev(()=>{GAME.P.hp=99999;while(GAME.enemies.filter(e=>e.state!=='dead').length<4)GAME.spawn('minion')});await wait(1800);
 for(const [has,by,id] of [['ice','volt','shatter'],['poison','fire','toxic'],['ice','fire','steam'],['poison','volt','chain'],['fire','void','black']]){
  const r=await ev(([has,by])=>{while(GAME.enemies.filter(e=>e.state!=='dead').length<4)GAME.spawn('minion');const l=GAME.enemies.filter(e=>e.state!=='dead');l.forEach((e,i)=>{e.hp=e.max=1e5;e.st={};e.x=2+i*0.3;e.z=1});const e=l[0];e.st[has]={t:5,dps:10};const o=l[1].hp;GAME.hit(e,50,[by],'#fff');return {has:!!e.st[has],dmg:1e5-e.hp,other:o-l[1].hp,stun:!!l[1].st.volt,fire:e.st.fire&&e.st.fire.dps}},[has,by]);
  const good=id==='shatter'?!r.has&&r.dmg>90:id==='toxic'?!r.has&&r.other>0:id==='steam'?!r.has&&r.stun:id==='chain'?!r.has&&r.other>0:r.fire>=20;
  ok('reaction '+id,good,JSON.stringify(r));
 }
 await p.screenshot({path:'react.png'});
 const a=await ev(()=>GAME.stat('atk'));await ev(()=>{GAME.P.mastery.sword=36});ok('mastery adds damage',await ev(a=>GAME.stat('atk')>a*1.1,a));
 // ثلاث ضربات ورا بعض
 await ev(()=>{const l=GAME.enemies.filter(e=>e.state!=='dead');l.forEach(e=>{e.hp=e.max=1e5;e.st={volt:{t:99}};e.x=-8;e.z=-6});window.E=l[0];E.x=1.6;E.z=1;GAME.P.x=0;GAME.P.z=1});
 const hits=[];console.log('atk',await ev(()=>[GAME.stat('atk'),GAME.stat('crit'),GAME.P.level,JSON.stringify(GAME.P.rarity),GAME.P.equip.weapon]));for(let i=0;i<9;i++){const before=await ev(()=>{GAME.ready();E.x=GAME.P.x+1.6;E.z=GAME.P.z;return E.hp});await p.keyboard.press(' ');await wait(150);hits.push(await ev(b=>b-E.hp,before))}
 ok('combo finisher',Math.max(...hits)>Math.min(...hits)*1.3,hits.join(','));
 await click('[data-tab=skills]');await p.screenshot({path:'forge2.png'});await click('#close');await click('[data-tab=gear]');await p.screenshot({path:'gear2.png'});await click('#close');
 await wait(3000);ok('still running',await ev(()=>!GAME.dead));
},{level:4,slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],equip:{armor:'cloth',head:null,weapon:'sword'}});
