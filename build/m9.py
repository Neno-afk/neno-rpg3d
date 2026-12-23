root='/home/claude/rpg3d/site/'
def patch(f, pairs):
    s=open(root+f,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1, (f,a)
        s=s.replace(a,b)
    open(root+f,'w',encoding='utf-8').write(s)
patch('enemies.js',[
 ("  boss:    {model:'Skeleton_Warrior',","  boss:    {name:'قائد العضم', model:'Skeleton_Warrior',"),
 ("from:5, boss:true},\n};","""from:5, boss:true},
  necro:   {name:'ساحر القبور', model:'Skeleton_Mage',  hp:1100, atk:24, speed:1.8, r:1.1, scale:1.85, xp:240, from:10, boss:true},
  hunter:  {name:'صياد الضلمة', model:'Skeleton_Rogue', hp:1200, atk:30, speed:2.6, r:1.0, scale:1.85, xp:280, from:15, boss:true},
};
/* الزعما بيتبدلوا: كل خامس عمق واحد */
export const bossFor = depth => ['boss', 'necro', 'hunter'][(Math.max(1, Math.floor(depth / 5)) - 1) % 3];"""),
 ("""  function shoot(e) {
    const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1;""","""  function shoot(e, angle = Math.atan2(P.z - e.z, P.x - e.x), speed = 6.5) {"""),
 ("vx:dx / d * 6.5, vz:dz / d * 6.5,","vx:Math.cos(angle) * speed, vz:Math.sin(angle) * speed,"),
 ("""  /* المتفجر:""","""  /* خط تحذير قبل اندفاعة الصياد */
  function warnLine(e, angle) {
    const length = 9;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(length, 1.6), new THREE.MeshBasicMaterial({color:'#ff3b3b', transparent:true, opacity:0.25, depthWrite:false, side:THREE.DoubleSide}));
    mesh.rotation.set(-Math.PI / 2, 0, -angle); mesh.position.set(e.x + Math.cos(angle) * length / 2, 0.07, e.z + Math.sin(angle) * length / 2); scene.add(mesh);
    marks.push({mesh, line:true, t:0.8, max:0.8, from:e});
  }
  /* ساحر القبور: حلقة كور، وبعدين يختفي ويظهر بعيد ويضرب تلاتة */
  function necroCast(e) {
    e.moves++;
    if (e.moves % 2) { for (let i = 0; i < 12; i++) shoot(e, i / 12 * Math.PI * 2 + e.moves * 0.13, 5); return; }
    for (let i = 0; i < 20; i++) {
      const x = (Math.random() - 0.5) * 15, z = (Math.random() - 0.5) * 11;
      if (ctx.blocked(x, z, e.r) || Math.hypot(x - P.x, z - P.z) < 5) continue;
      ctx.blink(e.x, e.z); e.x = x; e.z = z; ctx.blink(x, z); break;
    }
    const aim = Math.atan2(P.z - e.z, P.x - e.x);
    for (const off of [-0.28, 0, 0.28]) shoot(e, aim + off, 7.5);
  }
  /* المتفجر:"""),
 ("if (e.state !== 'rest') e.root.rotation.y","if (!['rest','aim','charge'].includes(e.state)) e.root.rotation.y"),
 ("""      if (e.state === 'chase') {
        if (e.ranged) {""","""      if (e.state === 'chase') {
        if (e.type === 'necro') {
          if (d > 9) walk(1, 'Walking_A');
          else { e.state = 'necro'; e.t = 0.9; e.anim = null; e.mixer.stopAllAction(); animate(e, 'Spellcast_Shoot', true, 0.9); }
        } else if (e.type === 'hunter' && d > 2.5 && d < 10 && !e.rested) {
          e.state = 'aim'; e.t = 0.8; e.dir = Math.atan2(dz, dx); warnLine(e, e.dir); animate(e, 'Idle');
        } else if (e.ranged) {"""),
 ("} else if (e.boss && d < 7 && e.moves % 3 === 2) {","} else if (e.type === 'boss' && d < 7 && e.moves % 3 === 2) {"),
 ("if (d < e.r + 1.4) ctx.hurt(e.atk, e);\n        e.state = 'rest';","if (d < e.r + 1.4) ctx.hurt(e.atk, e);\n        e.rested = false; e.state = 'rest';"),
 ("      else if (e.state === 'slam' && e.t <= 0)","""      else if (e.state === 'necro' && e.t <= 0) { necroCast(e); e.state = 'rest'; e.t = 1.5; }
      else if (e.state === 'aim' && e.t <= 0) { e.state = 'charge'; e.t = 0.55; e.struck = false; animate(e, 'Running_A'); }
      else if (e.state === 'charge') {
        const step = 15 * slow * dt;
        ctx.move(e, Math.cos(e.dir) * step, Math.sin(e.dir) * step);
        if (!e.struck && d < e.r + 0.8) { e.struck = true; ctx.hurt(Math.round(e.atk * 1.3), e); }
        if (e.t <= 0) { e.rested = true; e.state = 'rest'; e.t = 0.9; e.anim = null; e.mixer.stopAllAction(); }
      }
      else if (e.state === 'slam' && e.t <= 0)"""),
 ("if (live) {\n        ctx.slammed(m);","if (live && !m.line) {\n        ctx.slammed(m);"),
])
patch('game.js',[
 ("pickType, rollAffixes, createEnemies}","pickType, rollAffixes, bossFor, TYPES, createEnemies}"),
 ("  slammed: m =>","  blink: (x, z) => { ring(x, z, 1.4, '#b04dff', 0.35); fx.burst('void', x, 1, z, 16, 3); },\n  slammed: m =>"),
 ("spawn(bossFloor() ? 'boss' : undefined)","spawn(bossFloor() ? bossFor(P.depth) : undefined)"),
 ("say(bossFloor() ? `العمق ${P.depth}: الزعيم!` : `العمق ${P.depth}`);","say(bossFloor() ? `العمق ${P.depth}: ${TYPES[bossFor(P.depth)].name}!` : `العمق ${P.depth}`);"),
 ("bossFloor() ? 'اقضي على الزعيم' :","bossFloor() ? `اقضي على ${TYPES[bossFor(P.depth)].name}` :"),
 ("const MOODS = [['#fff1d8', '#12131f'], ['#cfe6ff', '#0f1a26'], ['#e9d2ff', '#1c1026'], ['#ffd0b0', '#24120f'], ['#d6ffd0', '#0f1f16']];",
  "// [لون الشمس، لون الخلفية، صبغة المكان]\nconst MOODS = [['#fff1d8', '#12131f', '#ffffff'], ['#cfe6ff', '#0f1a26', '#bcd4ff'], ['#e9d2ff', '#1c1026', '#dcc0ff'], ['#ffd0b0', '#24120f', '#ffc2a6'], ['#d6ffd0', '#0f1f16', '#c2e6b6']];"),
 ("const [light, back] = MOODS","const [light, back, tint] = MOODS"),
 ("sun.color.set(light); scene.background.set(back);","sun.color.set(light); scene.background.set(back);\n  if (roomMaterial) roomMaterial.color.set(tint);"),
])
