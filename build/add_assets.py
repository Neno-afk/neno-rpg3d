# يضيف مجسمات الغابة والمقابر لـ assets.json (بيشغّل مرة واحدة). المصدر: KayKit Forest Nature + Spooktober (CC0)
import json,struct,base64,os
F='/tmp/kk/KayKit_Forest_Nature_Pack_1.0_FREE/KayKit_Forest_Nature_Pack_1.0_FREE/Assets/gltf/'
TEX='/tmp/kk/KayKit_Forest_Nature_Pack_1.0_FREE/KayKit_Forest_Nature_Pack_1.0_FREE/Textures/forest_texture.png'
S='/tmp/kk/KayKit_Spooktober_Seasonal_Pack_1.1/Models/gltf/'
def glb(j,b):
    js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); b+=b'\0'*(-len(b)%4)
    return struct.pack('<4sII',b'glTF',2,28+len(js)+len(b))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(b),b'BIN\0')+b
def forest(n):
    j=json.load(open(F+n+'.gltf')); b=open(F+n+'.bin','rb').read()
    b+=b'\0'*(-len(b)%4); png=open(TEX,'rb').read()
    j['bufferViews'].append({'buffer':0,'byteOffset':len(b),'byteLength':len(png)})
    b+=png
    j['images']=[{'bufferView':len(j['bufferViews'])-1,'mimeType':'image/png'}]
    j['buffers']=[{'byteLength':len(b)}]
    if 'textures' not in j: j['textures']=[{'source':0}]
    j['textures'][0]['source']=0
    return glb(j,b)
out=json.load(open('../site/assets.json'))
for n in ['Tree_1_A_Color1','Tree_2_A_Color1','Tree_4_A_Color1','Tree_Bare_1_A_Color1','Bush_1_A_Color1','Bush_2_A_Color1','Rock_1_A_Color1','Rock_2_A_Color1','Rock_3_A_Color1','Grass_1_A_Color1']:
    if not os.path.exists(F+n+'.gltf'): print('missing',n); continue
    out['f_'+n.replace('_Color1','')]=base64.b64encode(forest(n)).decode()
for n in ['gravestone','coffinA_bottom','treeA_graveyard','treeB_graveyard','fenceSingle','pumpkinLarge','lampPost','shrine','cauldron','candleLarge','jackolantern_big','detail_graveyard']:
    out['s_'+n]=base64.b64encode(open(S+n+'.gltf.glb','rb').read()).decode()
json.dump(out,open('../site/assets.json','w'))
print(sorted(k for k in out if k[:2] in('f_','s_')),os.path.getsize('../site/assets.json')//1024,'KB')
