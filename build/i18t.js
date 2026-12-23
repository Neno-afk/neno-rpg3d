require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 p.on('pageerror',e=>console.log('PE',e.message));
 for(const lang of ['en','id']){
  await ev(l=>localStorage.setItem('rpg-lang',l),lang);await p.reload();await boot();
  ok(lang+' html lang',await ev(l=>document.documentElement.lang===l&&document.documentElement.dir==='ltr',lang));
  await click('#pause');await wait(300);
  ok(lang+' pause opens menu',await ev(()=>GAME.panel==='menu'));
  const left=async()=>await ev(()=>[...document.querySelectorAll('#box,#stage')].map(e=>e.innerText).join('\n').match(/[\u0600-\u06FF]+/g)||[]);
  await p.screenshot({path:`i18_${lang}_pause.png`});
  console.log(lang,'pause leftover',(await left()).slice(0,8).join(','));
  const seen=new Set();
  for(const pn of ['settings','stats','skills','gear','passives','record','board']){
   await ev(n=>{GAME.panel&&document.querySelector('[data-do=close]')&&0;},pn);
   await ev(pn=>{import('./ui.js').then(m=>m.openPanel(pn))},pn);await wait(300);
   const l=await left();l.forEach(x=>seen.add(x));
   await p.screenshot({path:`i18_${lang}_${pn}.png`});
  }
  console.log(lang,'leftover words',[...seen].slice(0,25).join(' '));
  await ev(()=>{import('./ui.js').then(m=>m.closePanel())});
 }
 await ev(()=>localStorage.removeItem('rpg-lang'));
},{level:5,depth:3,best:3});
