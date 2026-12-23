require('./h.js')(async({p,ok,boot,wait,ev,click})=>{
 await wait(600);await click('[data-do=ppick]');
 await ev(()=>{const it=GAME.makeItem('dagger',1,3);GAME.P.bag.push(it);GAME.wear(it.u)});await wait(300);
 console.log(JSON.stringify(await ev(()=>GAME.hero.blade.map(b=>{b.geometry.computeBoundingBox();const bb=b.geometry.boundingBox;return {parent:b.parent.name,pos:b.position.toArray().map(x=>+x.toFixed(2)),q:b.quaternion.toArray().map(x=>+x.toFixed(2)),min:bb.min.toArray().map(x=>+x.toFixed(2)),max:bb.max.toArray().map(x=>+x.toFixed(2))}}))));
});
