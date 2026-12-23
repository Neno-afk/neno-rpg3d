root='/home/claude/rpg3d/site/'
s=open(root+'game.js',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:80],s.count(a)); s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
rep("P.stats = META.stats; backup = null;\n}","P.stats = META.stats; backup = null; resetPassives(); draft = null; ppickOpts = []; syncEquip();\n}")
rep("const armor = ITEMS[P.equip.armor], head","const armor = ITEMS[P.equip.armor || 'cloth'], head")
# bow mesh
rep("  hero.blade = hero.gear.slice(first);","  if (weapon.bow) addBow();\n  hero.blade = hero.gear.slice(first);")
rep("function dress() {","""function addBow() {
  const wood = new THREE.MeshToonMaterial({color:'#8a5a2b'}), cord = new THREE.MeshToonMaterial({color:'#f2ead8'});
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 8, 24, Math.PI * 0.82), wood);
  arc.rotation.z = Math.PI / 2 - Math.PI * 0.41; arc.rotation.y = Math.PI / 2;
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62 * 2 * Math.sin(Math.PI * 0.41), 4), cord);
  string.position.set(0, 0, -0.62 * (1 - Math.cos(Math.PI * 0.41)) );
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 8), new THREE.MeshToonMaterial({color:'#4a2f18'}));
  const bowRoot = new THREE.Group(); bowRoot.add(arc, string, grip);
  const holder = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({visible:false}));
  holder.add(bowRoot);
  holder.userData.isBow = true;
  holder.material.dispose = () => { arc.geometry.dispose(); string.geometry.dispose(); grip.geometry.dispose(); wood.dispose(); cord.dispose(); };
  (hero.bones['handslot.l'] || hero.root).add(holder);
  bowRoot.position.set(0, 0.1, 0.18); bowRoot.rotation.set(0, 0, 0);
  hero.gear.push(holder);
}
function dress() {""")
open(root+'game.js','w',encoding='utf-8').write(s)
