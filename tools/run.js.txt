// تشغيل موحّد: node run.js [اسم|اسم,اسم] [--list]
// كل اختبار: ملف + env + مهلة + محاولات (للتوقيت فقط). النتيجة: ملخص واحد + exit code
const {spawnSync}=require('child_process'),fs=require('fs');
const T=[
 {id:'vt',  file:'vt.js',  desc:'صحة بيانات المحتوى (validate)'},
 {id:'skt', file:'skt.js', desc:'345 مهارة × 5 أسلحة + ترقية المفاتيح'},
 {id:'t5',  file:'t5.js',  desc:'واجهة: ورشة/عتاد/إحصائيات'},
 {id:'r1t', file:'r1t.js', env:{KEEP:'ppick,reward'}, desc:'بداية الجولة والسوق'},
 {id:'r2t', file:'r2t.js', env:{KEEP:'ppick,levelup,reward'}, desc:'مسار جولة كاملة'},
 {id:'aim', file:'aimt.js', desc:'تصويب بالسحب + نقط الإحصائيات'},
 {id:'story', file:'storyt.js', env:{KEEP:'reward'}, desc:'القصة: مقدمة، زعيم، موت، نهايات'},
 {id:'wsk', file:'wsk.js', desc:'ورشة Noita وسقوط القطع'},
 {id:'ent', file:'ent.js', timeout:1500, desc:'الأعداء: كل نوع بمهاراته + الملاحة حوالين العوائق'},
 {id:'net', file:'nett.js', desc:'الشبكة: كودين (نفس الشبكة) + غرفة أونلاين'},
 {id:'pvp', file:'pvpt.js', timeout:400, desc:'ضد صاحبك: نفس الشبكة، جولات ونتيجة'},
 {id:'pvpo', file:'pvpt.js', env:{MODE:'online'}, timeout:400, desc:'ضد صاحبك: أونلاين'},
 {id:'wall',file:'wallt.js',desc:'الجدار ثلاثي الأبعاد'},
 {id:'fs',  file:'fst.js', desc:'زر ملء الشاشة'},
 ...[1,2,3,5,6,7,8,9,10,11].map(n=>({id:'m'+n,file:`m${n}t.js`,retries:n===9?2:0,desc:'مرحلة '+n}))
];
const a=process.argv.slice(2);
if(a.includes('--list')){T.forEach(t=>console.log(t.id.padEnd(5),t.desc));process.exit(0)}
const pick=a.filter(x=>!x.startsWith('--')).join(',').split(',').filter(Boolean);
const run=pick.length?T.filter(t=>pick.includes(t.id)):T;
const rows=[];
for(const t of run){
 if(!fs.existsSync(__dirname+'/'+t.file)){rows.push([t.id,'-','-','مفقود']);continue}
 let out='',tries=(t.retries||0)+1,pass=0,fail=0;
 for(let k=0;k<tries;k++){
  spawnSync('pkill',['-f','chromium']);spawnSync('sleep',['1']);
  const r=spawnSync('node',[t.file],{cwd:__dirname,env:{...process.env,...(t.env||{})},timeout:(t.timeout||300)*1000,encoding:'utf8'});
  out=(r.stdout||'')+(r.stderr||'');
  pass=(out.match(/^PASS/gm)||[]).length;fail=(out.match(/^FAIL/gm)||[]).length;
  if(r.status===null)fail++,out+='\nFAIL timeout';
  else if(r.status!==0&&!fail)fail++,out+='\nFAIL crash exit '+r.status;
  if(!fail)break;
 }
 fs.writeFileSync('/tmp/run_'+t.id+'.log',out);
 rows.push([t.id,pass,fail,fail?'FAIL → /tmp/run_'+t.id+'.log':'ok']);
 console.log(t.id.padEnd(5),String(pass).padStart(3),'pass',String(fail).padStart(2),'fail',fail?'  ✗':'  ✓');
}
const bad=rows.filter(r=>r[2]>0||r[3]==='مفقود');
console.log(bad.length?'\nفشل: '+bad.map(r=>r[0]).join(', '):'\nكل الاختبارات نجحت');
process.exit(bad.length?1:0);
