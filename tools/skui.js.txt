require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await ev(()=>{const G=GAME;G.P.parts={shape:['wave','nova','link'],element:['fire','ice','volt'],effect:['slow','chain','stun'],mod:['split','power','swift','echo']};G.P.slots=['wave.ice.slow.split',null,null];G.P.depth=3;G.resetFloor();G.P.hp=1e6;G.P.mp=1e6;document.querySelector('[data-tab=skills]').click()});
 await wait(400);
 // أضف عنصرين وتأثيرين وتعديل
 const press=async(cat,id)=>{await ev(([c,i])=>{if(c)document.querySelector(`[data-do=cat][data-id=${c}]`).click();const b=document.querySelector(`[data-do=${i[0]}][data-id=${i[1]}]`);b&&b.click()},[cat,[cat==='element'?'element':cat==='effect'?'effect':'mod',id]])};
 await press('element','fire');await press('element','volt');await press('effect','chain');await press('mod','power');
 const key=await ev(()=>GAME.P.slots[0]);console.log(key);
 ok('multi key',/\.(ice\+fire\+volt|fire\+ice\+volt|ice\+fire\+volt)\./.test(key)||key.split('.')[1].split('+').length===3);
 ok('effects 2',key.split('.')[2].split('+').length===2);
 await press('element','poison');// مقفولة: ما تتضافش
 ok('locked not added',(await ev(()=>GAME.P.slots[0])).split('.')[1].split('+').length===3);
 await p.screenshot({path:'sk_ui.png'});
 await press('mod','swift');await press('mod','echo');
 ok('mods capped at 3',(await ev(()=>GAME.P.slots[0])).split('.')[3].split('+').length===3);
 await ev(()=>document.querySelector('[data-do=close]')&&document.querySelector('#close').click());await wait(300);
 await ev(()=>{GAME.enemies.forEach(e=>{e.hp=1e9;e.max=1e9;e.x=0;e.z=0});GAME.cast(0)});await wait(1500);
 ok('cast alive',await ev(()=>!GAME.dead));
 const k2=await ev(()=>{const s=GAME.P.slots[0];return s});ok('shown',!!k2);
},{level:10,depth:3,best:3,slots:['wave.ice..',null,null]});
