require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await ev(()=>{GAME.P.hp=99999});
 // تجهيز: عدوين ثابتين
 const setup=(list)=>ev(list=>{GAME.P.x=0;GAME.P.z=1;GAME.P.fx=1;GAME.P.fz=0;GAME.P.hp=99999;
   while(GAME.enemies.filter(e=>e.state!=='dead').length<list.length)GAME.spawn('minion');
   const l=GAME.enemies.filter(e=>e.state!=='dead');l.forEach((e,i)=>{const t=list[i]||[-8,-6];e.hp=e.max=1e5;e.st={volt:{t:999}};e.x=t[0];e.z=t[1];e.kx=e.kz=0});window.L=l;GAME.ready()},list);
 const press=async(list,ms=900)=>{await setup(list);await p.keyboard.press(' ');await wait(ms);return ev(n=>L.slice(0,n).map(e=>Math.round(1e5-e.hp)),list.length)};
 const three=async list=>{const o=[];for(let i=0;i<3;i++)o.push(await press(list));return o};
 const weapon=w=>ev(w=>{GAME.P.equip.weapon=w},w);
 const choose=async(tier,id)=>{await click('[data-tab=gear]');await click(`[data-do=evo][data-id=${id}]`);await click('#close')};
 ok('badge shows waiting',await ev(()=>document.getElementById('evos').textContent==='2'&&!document.getElementById('evos').hidden));
 await click('[data-tab=gear]');await p.screenshot({path:'evo.png'});await click('#close');
 await choose(0,'crescent');await choose(1,'execute');
 ok('choices saved',await ev(()=>GAME.P.evo.sword.join()==='crescent,execute'));
 ok('badge gone',await ev(()=>document.getElementById('evos').hidden));
 let r=await three([[5,1]]);ok('crescent reaches far',Math.max(...r.map(a=>a[0]))>0,JSON.stringify(r));
 await setup([[1.5,1]]);await ev(()=>{L[0].max=1e5;L[0].hp=2e4});await p.keyboard.press(' ');await wait(200);
 const ex=await ev(()=>2e4-L[0].hp);ok('execute doubles',ex>await ev(()=>GAME.stat("atk")*1.4),String(ex));
 await choose(0,'dancer');await choose(1,'element');
 r=await three([[-1.8,1]]);ok('dancer spins behind',Math.max(...r.map(a=>a[0]))>0,JSON.stringify(r));
 await press([[1.5,1]]);ok('infusion applies ice',await ev(()=>!!L[0].st.ice));
 await p.screenshot({path:'evo_glow.png'});
 await weapon('axe');await choose(0,'quake');await choose(1,'frenzy');
 r=await three([[-3,1]]);ok('quake hits behind',Math.max(...r.map(a=>a[0]))>0,JSON.stringify(r));
 await setup([[1.5,1]]);await ev(()=>GAME.kill(L[0]));await setup([[1.5,1]]);await p.keyboard.press(' ');
 await wait(120);ok('frenzy kill ok',await ev(()=>!GAME.dead));
 await choose(0,'whirl');r=await press([[-1.8,1]]);ok('whirl hits behind',r[0]>0,JSON.stringify(r));
 await weapon('staff');await choose(0,'missile');await choose(1,'repeat');
 r=await press([[6,1]],800);ok('missile hits far',r[0]>0,JSON.stringify(r));
 await choose(0,'well');await ev(()=>{GAME.P.mp=10});await press([[1.5,1]],60);ok('well restores mana',await ev(()=>GAME.P.mp>13.5),String(await ev(()=>GAME.P.mp)));
 for(let i=0;i<8;i++){await setup([[2,1]]);await ev(()=>{GAME.P.mp=999;GAME.cast(0)});await wait(200)}
 await choose(1,'element');await p.screenshot({path:'evo_staff.png'});
 await p.reload();await boot();ok('persists after reload',await ev(()=>GAME.P.evo.staff.join()==='well,element'&&GAME.P.evo.axe.join()==='whirl,frenzy'));
},{level:4,mastery:{sword:120,axe:120,staff:120},slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],equip:{armor:'cloth',head:null,weapon:'sword'}});
