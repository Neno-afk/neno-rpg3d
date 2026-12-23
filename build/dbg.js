require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await wait(500);
 for(let i=0;i<8&&!await ev(()=>GAME.dead);i++){await ev(()=>GAME.hurt(9999));await wait(700);}
 await click('#tomain');
 await click('#m-new');
 console.log(await ev(()=>[GAME.panel,localStorage.getItem('neno-rpg3d-v1')]));
 await click('[data-do=ndiff][data-id=night]');
 console.log(await ev(()=>[GAME.panel,document.querySelectorAll('[data-do=ndiff].on').length]));
 console.log(await ev(()=>{try{document.querySelector('[data-do=start]').click();return [GAME.menuOn,GAME.panel,document.getElementById('box').textContent.slice(0,60)]}catch(e){return e.message}}));
 console.log(await ev(()=>[GAME.menuOn,GAME.panel,GAME.P.diff, localStorage.getItem('neno-rpg3d-v1')!==null]));
},{level:9,depth:7});
