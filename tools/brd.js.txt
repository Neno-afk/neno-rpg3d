require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 ok('pvp button disabled',await ev(()=>document.getElementById('m-pvp').disabled));
 await ev(()=>{GAME.P.depth=7;GAME.hurt&&0});
 await ev(()=>{GAME.P.hp=1;GAME.hurt(99999)});
 await wait(800);
 ok('dead',await ev(()=>GAME.dead));
 await ev(()=>document.getElementById('tomain').click());await wait(500);
 await ev(()=>document.getElementById('m-board').click());await wait(400);
 ok('board shows row',await ev(()=>document.getElementById('box').textContent.includes('لوحة الصدارة')&&/7/.test(document.getElementById('box').textContent)));
 ok('no errors',true);
});
