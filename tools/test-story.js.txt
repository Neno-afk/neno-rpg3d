// القصة: مقدمة، تخطي، زعيم بيتكلم، تعليق موت، مشهد نهائي بالاختيارات التلاتة
require('./h.js')(async({p,ok,wait,ev,click})=>{
 await ev(()=>{window.__story=true});
 // مقدمة (لعبة جديدة من الأول)
 await ev(()=>{GAME.META.intro=false;GAME.toMain()});await wait(300);
 await ev(()=>{GAME.P.stats.games=0;GAME.startNew()});await wait(600);
 ok('intro shows',await ev(()=>!document.getElementById('cine').hidden&&document.getElementById('cine-img').src.includes('intro1')));
 await click('#cine-next');await wait(100);
 ok('intro advances',await ev(()=>document.getElementById('cine-img').src.includes('intro2')));
 ok('skip button visible',await ev(()=>!document.getElementById('cine-skip').hidden));
 await click('#cine-skip');await wait(200);
 ok('skip closes intro',await ev(()=>document.getElementById('cine').hidden&&GAME.META.intro===true));
 // الصور الستة اتحملت
 const imgs=await p.evaluate(async()=>{const r=[];for(const f of ['intro1','intro2','intro3','intro4','intro5','intro6','final']){const x=await fetch('story/'+f+'.jpg');r.push(x.ok)}return r});
 ok('story images served',imgs.every(Boolean),JSON.stringify(imgs));
 // زعيم يتكلم
 await ev(()=>{GAME.P.hp=1e6;GAME.P.depth=10;GAME.resetFloor()});
 await p.waitForFunction(()=>document.querySelectorAll('.bubble').length>0,null,{timeout:60000}).catch(()=>{});
 ok('boss bubble',await ev(()=>document.querySelectorAll('.bubble').length>0),await ev(()=>[...document.querySelectorAll('.bubble')].map(b=>b.textContent).join('|')));
 // تعليقات الموت بتتغير
 const lines=[];
 for(let i=0;i<5;i++){await ev(()=>{GAME.P.hp=1;GAME.P.depth=5;GAME.hurt(9999,{type:'archer',st:{},affixes:[],state:'chase'})});await wait(200);
  lines.push(await ev(()=>document.getElementById('summary').textContent));await ev(()=>GAME.startNew());await wait(300);await ev(()=>{const c=document.getElementById('cine');if(!c.hidden)c.querySelector('#cine-skip').click()})}
 ok('death lines vary',new Set(lines.map(l=>l.split('وصلت')[0])).size>=3,JSON.stringify(lines.map(l=>l.split('وصلت')[0].slice(0,25))));
 // المشهد النهائي: الملك
 await ev(()=>{GAME.P.hp=1e6;GAME.P.depth=50;GAME.P.endless=false;GAME.resetFloor()});
 await p.waitForFunction(()=>GAME.enemies.some(e=>e.boss),null,{timeout:60000}).catch(()=>{});
 await ev(()=>{GAME.kill(GAME.enemies.find(e=>e.boss))});
 await p.waitForFunction(()=>!document.getElementById('cine').hidden,null,{timeout:60000}).catch(()=>{});
 ok('final scene after king',await ev(()=>!document.getElementById('cine').hidden&&document.getElementById('cine-img').src.includes('final')));
 for(let i=0;i<3;i++){await click('#cine-next');await wait(100)}
 ok('3 choices',await ev(()=>[...document.querySelectorAll('#cine-btns [data-choice]')].map(b=>b.dataset.choice).join())==='home,endless,curse',await ev(()=>document.getElementById('cine-btns').textContent));
 ok('skip hidden on choice',await ev(()=>document.getElementById('cine-skip').hidden));
 // اختيار: نكمل
 await click('[data-choice=endless]');await wait(500);
 ok('endless flag + reward',await ev(()=>GAME.P.endless===true&&GAME.panel==='reward'),await ev(()=>GAME.panel));
 await click('[data-do=reward]');
 // اختيار: كسر اللعنة
 await ev(()=>{GAME.P.endless=false;GAME.P.depth=50;GAME.resetFloor()});
 await p.waitForFunction(()=>GAME.enemies.some(e=>e.boss),null,{timeout:60000}).catch(()=>{});
 await ev(()=>{GAME.kill(GAME.enemies.find(e=>e.boss))});
 await p.waitForFunction(()=>!document.getElementById('cine').hidden,null,{timeout:60000}).catch(()=>{});
 for(let i=0;i<3;i++){await click('#cine-next');await wait(100)}
 await click('[data-choice=curse]');await wait(200);
 ok('curse ending plays',await ev(()=>!document.getElementById('cine').hidden&&document.getElementById('cine-line').textContent.includes('الجوهرة')));
 await click('#cine-skip');await wait(500);
 ok('curse ending recorded',await ev(()=>GAME.META.endings.curse===true&&GAME.menuOn),await ev(()=>JSON.stringify(GAME.META.endings)+GAME.menuOn));
 // اللعبة الجديدة بعد النهاية: حوار الترحيب + نقطة هدية
 await ev(()=>{GAME.P.stats.games=5});
 await ev(()=>GAME.startNew());await wait(500);
 ok('welcome bubble after ending',await ev(()=>document.querySelectorAll('.bubble').length>0),await ev(()=>[...document.querySelectorAll('.bubble')].map(b=>b.textContent).join('|')));
 ok('curse bonus point',await ev(()=>GAME.P.points>=1),await ev(()=>GAME.P.points));
});
