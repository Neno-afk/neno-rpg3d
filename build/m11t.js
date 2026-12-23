require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 // boot() يدخل اللعبة تلقائي؛ نرجع للقائمة ونجرب بنفسنا
 await ev(()=>GAME.toMain());await wait(300);
 ok('main menu shown',await ev(()=>GAME.menuOn&&!document.getElementById('main').hidden&&document.getElementById('stage').classList.contains('menu-on')));
 ok('continue shows save',await ev(()=>document.getElementById('m-continue').textContent.includes('العمق 7')&&!document.getElementById('m-continue').disabled));
 ok('no enemies while in menu',await ev(()=>new Promise(r=>setTimeout(()=>r(GAME.enemies.length===0),2500))));
 await p.screenshot({path:'main.png'});
 // إعدادات من القائمة الرئيسية
 await click('#m-settings');ok('settings opens over menu',await ev(()=>GAME.panel==='settings'));
 await p.screenshot({path:'settings.png'});
 await click('[data-do=snd][data-id=off]');await click('[data-do=shake][data-id=off]');await click('[data-do=qual][data-id=low]');
 ok('settings applied',await ev(()=>GAME.SET.muted&&!GAME.SET.shake&&GAME.quality[0]==='low'));
 await click('#close');ok('back to menu from settings',await ev(()=>!GAME.panel&&GAME.menuOn));
 await click('#m-stats');ok('stats opens',await ev(()=>GAME.panel==='record'&&document.getElementById('box').textContent.includes('أعمق عمق')));
 await p.screenshot({path:'record.png'});await click('#close');
 ok('opening panels in menu did not create changes',await ev(()=>GAME.menuOn));
 // متابعة
 await click('#m-continue');await wait(600);
 ok('continue enters game',await ev(()=>!GAME.menuOn&&GAME.P.depth===7&&GAME.P.level===9&&document.getElementById('main').hidden));
 await wait(3000);ok('enemies spawn in game',await ev(()=>GAME.enemies.length>0));
 // إيقاف
 await ev(()=>document.getElementById('pause').click());await wait(200);
 ok('pause opens',await ev(()=>GAME.panel==='menu'));
 await p.screenshot({path:'pause.png'});
 const t0=await ev(()=>GAME.P.stats.time);await wait(1500);
 ok('time frozen while paused',await ev(t=>Math.abs(GAME.P.stats.time-t)<0.05,t0));
 await click('[data-do=go][data-id=settings]');ok('settings from pause',await ev(()=>GAME.panel==='settings'));
 await click('#close');ok('back returns to pause',await ev(()=>GAME.panel==='menu'));
 await click('[data-do=go][data-id=record]');await click('#close');
 await click('[data-do=close]');ok('resume',await ev(()=>!GAME.panel&&!GAME.menuOn));
 await wait(1200);ok('time runs again',await ev(t=>GAME.P.stats.time>t+0.5,t0));
 // Escape
 await p.keyboard.press('Escape');ok('escape pauses',await ev(()=>GAME.panel==='menu'));await p.keyboard.press('Escape');ok('escape resumes',await ev(()=>!GAME.panel));
 // Game over
 await wait(1000);await ev(()=>{GAME.P.hp=5;GAME.P.stats.deaths=0});
 for(let i=0;i<8&&!await ev(()=>GAME.dead);i++){await ev(()=>GAME.hurt(9999));await wait(700);}
 ok('game over shown',await ev(()=>!document.getElementById('dead').hidden&&GAME.P.stats.deaths===1&&document.getElementById('summary').textContent.includes('7')));
 await p.screenshot({path:'over.png'});
 ok('death wipes run save',await ev(()=>localStorage.getItem('neno-rpg3d-v1')===null));
 await click('#revive');await wait(400);await ev(()=>{const b=document.querySelector('[data-do=ppick]');b&&b.click()});ok('death starts new run from floor 1',await ev(()=>!GAME.dead&&GAME.P.depth===1&&GAME.P.level===1&&GAME.P.hp>0&&document.getElementById('dead').hidden));
 await wait(1000);
 for(let i=0;i<8&&!await ev(()=>GAME.dead);i++){await ev(()=>GAME.hurt(9999));await wait(700);}
 await click('#tomain');ok('game over -> main menu',await ev(()=>GAME.menuOn&&!GAME.dead&&document.getElementById('dead').hidden&&!document.getElementById('main').hidden));
 ok('continue disabled after death',await ev(()=>document.getElementById('m-continue').disabled));
 // لعبة جديدة
 await click('#m-new');ok('new game panel',await ev(()=>GAME.panel==='new'));
 await p.screenshot({path:'newgame.png'});
 await click('[data-do=ndiff][data-id=night]');await click('[data-do=start]');await wait(500);
 ok('new run starts',await ev(()=>!GAME.menuOn&&GAME.P.level===1&&GAME.P.depth===1&&GAME.P.diff==='night'&&GAME.P.library.length===0&&GAME.P.stats.deaths===2&&GAME.SET.muted));
 ok('new game reset',await ev(()=>!GAME.menuOn&&GAME.P.level===1&&GAME.P.depth===1&&GAME.P.diff==='night'&&GAME.P.library.length===0&&GAME.P.stats.games===2&&GAME.P.stats.deaths===2&&GAME.SET.muted));
 // pause -> main -> continue keeps progress
 await ev(()=>{GAME.P.depth=3;GAME.P.best=3});
 await ev(()=>document.getElementById('pause').click());await click('[data-do=tomain]');
 ok('pause -> main',await ev(()=>GAME.menuOn&&!GAME.panel));
 await p.reload();await ev(()=>{window.__x=1});
 await p.waitForFunction('window.GAME');await wait(1500);
 ok('after reload shows menu with continue',await ev(()=>GAME.menuOn&&GAME.P.depth===3&&GAME.SET.muted&&!GAME.SET.shake&&GAME.quality[0]==='low'&&!document.getElementById('m-continue').disabled));
 await click('#m-continue');ok('continue after reload',await ev(()=>!GAME.menuOn));
},{level:9,depth:7,best:9,library:['wave.ice.split@3'],mastery:{axe:40},slots:['wave.ice.split','nova.fire.linger','dash.volt.swift'],equip:{armor:'cloth',head:null,weapon:'axe'}});
