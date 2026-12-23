import json,struct,base64
K='/home/claude/kaykit-game-assets/'
A=K+'kaykit-character-pack-adventures-1.0/addons/kaykit_character_pack_adventures/Characters/gltf/'
S=K+'kaykit-character-pack-skeletons-1.0/addons/kaykit_character_pack_skeletons/Characters/gltf/'
D=K+'kaykit-dungeon-remastered-1.0/addons/kaykit_dungeon_remastered/Assets/gltf/'
def read(p):
    d=open(p,'rb').read(); n=struct.unpack('<I',d[12:16])[0]
    return json.loads(d[20:20+n]), d[28+n:]
def write(j,b):
    js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); b+=b'\0'*(-len(b)%4)
    return struct.pack('<4sII',b'glTF',2,28+len(js)+len(b))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(b),b'BIN\0')+b
def prune(p,anims,strip_tex=False):
    j,b=read(p)
    have=[a['name'] for a in j.get('animations',[])]
    j['animations']=[a for a in j.get('animations',[]) if a['name'] in anims]
    if not j['animations']: j.pop('animations')
    if strip_tex:
        for k in ('images','textures','samplers'): j.pop(k,None)
        for m in j.get('materials',[]): m.get('pbrMetallicRoughness',{}).pop('baseColorTexture',None)
    used=[]
    def use(i):
        if i not in used: used.append(i)
    for m in j['meshes']:
        for pr in m['primitives']:
            for i in pr['attributes'].values(): use(i)
            if 'indices' in pr: use(pr['indices'])
    for s in j.get('skins',[]): use(s['inverseBindMatrices'])
    for a in j.get('animations',[]):
        for s in a['samplers']: use(s['input']); use(s['output'])
    amap={o:n for n,o in enumerate(used)}
    acc=[dict(j['accessors'][i]) for i in used]
    views=[];vmap={};out=b''
    def view(i):
        nonlocal out
        if i not in vmap:
            v=dict(j['bufferViews'][i]); o=v.get('byteOffset',0)
            out+=b'\0'*(-len(out)%4); v['byteOffset']=len(out); out+=b[o:o+v['byteLength']]
            vmap[i]=len(views); views.append(v)
        return vmap[i]
    for a in acc: a['bufferView']=view(a['bufferView'])
    for im in j.get('images',[]): im['bufferView']=view(im['bufferView'])
    for m in j['meshes']:
        for pr in m['primitives']:
            pr['attributes']={k:amap[v] for k,v in pr['attributes'].items()}
            if 'indices' in pr: pr['indices']=amap[pr['indices']]
    for s in j.get('skins',[]): s['inverseBindMatrices']=amap[s['inverseBindMatrices']]
    for a in j.get('animations',[]):
        for s in a['samplers']: s['input']=amap[s['input']]; s['output']=amap[s['output']]
    j['accessors']=acc; j['bufferViews']=views; j['buffers']=[{'byteLength':len(out)}]
    return write(j,out),have
HERO=['Idle','Running_A','1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Slice_Diagonal','2H_Melee_Attack_Chop','2H_Melee_Attack_Slice','Dodge_Forward','Spellcast_Shoot','Spellcast_Raise','Death_A','Hit_A','1H_Melee_Attack_Chop','1H_Melee_Attack_Stab','1H_Ranged_Shoot','1H_Ranged_Aiming','Dualwield_Melee_Attack_Chop','Dualwield_Melee_Attack_Slice','Dualwield_Melee_Attack_Stab','2H_Melee_Attack_Spin','2H_Melee_Attack_Stab','Block','Cheer','Walking_A','Throw','Spellcast_Long','Interact']
SK=['Idle','Running_A','Walking_D_Skeletons','Walking_A','1H_Melee_Attack_Chop','Hit_A','Death_A','Spawn_Ground_Skeletons','Death_C_Skeletons','Spellcast_Shoot','Spellcast_Raise','Spellcast_Summon','Spellcast_Long','1H_Melee_Attack_Jump_Chop','2H_Melee_Attack_Spin','2H_Melee_Attack_Stab','Block','Cheer','Taunt','Idle_Combat','Dodge_Forward','1H_Melee_Attack_Stab']
out={}
for n in ['Knight','Barbarian','Mage','Rogue','Rogue_Hooded']:
    data,have=prune(A+n+'.glb',HERO if n=='Knight' else []); out[n]=data
for n in ['Skeleton_Minion','Skeleton_Warrior','Skeleton_Rogue','Skeleton_Mage']:
    data,have=prune(S+n+'.glb',SK); out[n]=data
    print(n,[x for x in have if 'Skel' in x or 'Walk' in x])
pieces='floor_tile_large floor_tile_large_rocks floor_tile_small_weeds_A floor_tile_small_broken_A floor_tile_small wall wall_cracked wall_doorway wall_archedwindow_open wall_corner pillar_decorated torch_mounted banner_red banner_blue barrel_large barrel_small_stack crates_stacked box_small chest_gold trunk_large_A sword_shield candle_triple rubble_half barrier'.split()
for n in pieces:
    import os
    out['d_'+n]=prune(D+n+('.gltf.glb' if os.path.exists(D+n+'.gltf.glb') else '.glb'),[],strip_tex=n!='floor_tile_large')[0]
json.dump({k:base64.b64encode(v).decode() for k,v in out.items()},open('../site/assets.json','w'))
for k,v in out.items():
    if not k.startswith('d_'): print(k,len(v)//1024,'KB')
import os;print('total',os.path.getsize('../site/assets.json')//1024,'KB')
