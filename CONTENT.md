# دليل إضافة المحتوى (أقل خطوات ممكنة)

بعد أي إضافة افتح اللعبة: لو فيه غلطة في الأسماء أو الموديلات هتلاقي رسالة واضحة في الكونسول («مشاكل في المحتوى»)، أو شغّل `GAME.validate()` وهيرجّع قايمة. القايمة الفاضية = كله سليم.
اختبار شامل لكل التركيبات: `build/skt.js` (بيجرب 345 تركيبة بكل الأسلحة).

## مهارة
المفتاح: `شكل.عنصر.تأثير.تعديل1+تعديل2@مستوى` مثال `cone.fire.stun.homing+pierce@3`. المفاتيح القديمة بتتحول لوحدها.

| عايز تضيف | الملف | الخطوات |
| --- | --- | --- |
| عنصر | parts.js `ELEMENTS` | سطر واحد (لون وجزيئات وصوت). لو عايز حالة على العدو: سطر `if (el === ...)` في `hit()` بـ combat.js، وتفاعل جديد في `REACTIONS` (data.js) + سطره في `react()` (combat.js) |
| شكل | parts.js `SHAPES` + ملف `skills/shapes/<id>.js` + سطر في `skills/index.js` | سطر بياناته (مانا/تبريد/ضرر + وصف لكل سلاح)، ودالة بتنفذه. لو عايزه يتصرف مختلف مع سلاح: مدخل في `special` |
| تأثير | parts.js `RUNES` بـ `slot:'effect'` | سطر بياناته + شرط في `strike()` بـ skills/kit.js |
| تعديل | parts.js `RUNES` بـ `slot:'mod'` | سطر بياناته (لو بيغير mp/dmg/size/cd لوحده خلاص) أو شرط في skills/kit.js |

## عتاد وسلاح
- قطعة عتاد: سطر في `ITEMS` (data.js). `body`/`from` = الشخصية اللي بناخد منها الموديل، `parts` = أسماء القطع جواه. الإحصائيات `add` و`pct`.
- سلاح جديد: قطعة في `ITEMS` بـ `slot:'weapon'` + `WEAPON_STYLE` (parts.js) + `EVOLUTIONS` (data.js) + وصف كل شكل مهارة له في `by` (parts.js). الفاحص بيقولك أنهي واحدة ناقصة.
- خصائص عشوائية لخانة: `MODS` (data.js).

## باسيف وأعداء وأحداث
- باسيف: مدخل في `PASSIVES` (data.js) بالأحداث اللي يحتاجها (onHit/onKill/...).
- عدو: مدخل في `TYPES` (enemies.js) + وزنه في `BIOME_RULES` للبيوم اللي يظهر فيه. الموديل لازم يكون من الأصول.
- حدث: مدخل في `EVENTS` (story.js).
- بيوم: مدخل في `BIOMES` (story.js) + قواعده في `BIOME_RULES` + زعيمه في `bossFor`.

## موديل جديد
الموديلات في assets.json (بتتبني بـ tools/pack.py من ريبوهات KayKit). بعد ما تضيف موديل، اكتب اسمه في `ITEMS` أو `TYPES`؛ لو الاسم غلط الفاحص بيقول «الموديل X مش موجود».

## أين الكود؟ (بعد تقسيم game.js)
| الملف | فيه إيه |
| --- | --- |
| state.js | `ST`: كل المتغيرات المشتركة اللي بتتغير (لوحة مفتوحة، ميت، الأعداء...) |
| dom.js | عناصر الصفحة و`$` |
| core.js | حالة اللاعب P، الحفظ والتحميل والتحويل من القديم، `stat()` |
| scene.js | المشهد والإضاءة وتحميل الموديلات |
| room.js | الغرفة والعوايق والديكور |
| hero.js | الشخصية المودولار والعتاد المركّب والقوس |
| depth.js | الطوابق والبوابة وظهور الأعداء |
| npc.js | التاجر والأحداث والمكافآت واختيارات الترقية |
| combat.js | الضرب والمهارات والضرر والتفاعلات والباسيف والغنايم |
| loop.js | التحديث كل إطار والرسم |
| panels/skills.js | ورشة المهارات (Noita): خانات شكل/عنصر/تأثير/2 تعديل + شبكة القطع. القطع المفتوحة في `P.parts` (core.js: ownsPart/unlockPart)، وبتتفتح من `dropPart` (combat.js) أو من أي مهارة كاملة بتاخدها |
| aim.js | التصويب بالسحب: خط الاتجاه على الأرض. المنطق (جلسة السحب) في input.js `aimBegin/aimMove/aimEnd`، والاتجاه في `ST.aimDir` اللي `aim()` في combat.js بيحترمه |
| story.js + storyplay.js + cine.js | القصة كلها: story.js فيه النصوص (INTRO، BOSS_LINES، DEATH_LINES، WELCOME، FINAL، END_HOME، END_CURSE)، cine.js بيشغّل المشاهد بالصور (story/*.jpg) وزر تخطي، storyplay.js بيربطها باللعبة (مقدمة، كلام الزعيم، النهاية). نص جديد = سطر في story.js. `STORY=false` بيقفل الكل. في الاختبارات الآلية المشاهد بتتخطى لوحدها إلا لو `window.__story=true` |
| pvp.js | مود «ضد صاحبك»: الخصم كيان `state:'pvp'` في `ST.enemies` (فكل المهارات تشتغل عليه)، الضرر بيتبعت بالشبكة (`hitOpp` من hit() في combat.js) والمخصوم عند الخصم. جولات (أفضل من 3)، تجهيز، حالات العناصر. توازن الضرر/الدم في `PVP` أول الملف |
| net.js | الاتصال: `lanHost/lanJoin` (نفس الشبكة بكودين من غير سيرفر) و`onlineHost/onlineJoin` (كود غرفة بـ PeerJS، المكتبة في lib/peerjs.min.js). كله بيرجّع `link.send/on` |
| arena.js | ساحة اللعب ضد صاحبك (أكبر، صناديق وبراميل صغيرة متماثلة). `HALF_X/HALF_Z` في room.js بقت متغيرة (`setBounds`) |
| panels/pvp.js, pvpprep.js, pvpend.js | شاشات: الاتصال، التجهيز (3 مهارات + باسيف من 3)، النتيجة. أي data-do بيبدأ بـ `pv` بيروح لـ `pvpClick` في pvp.js |
| ui.js | الـ HUD + معالج الضغطات (data-do) |
| panels/<id>.js | كل لوحة في ملف (gear, skills, passives, stats, menu, settings, record, new, market, event, talk, reward, levelup, ppick) + سجل panels/index.js. لوحة جديدة = ملف + سطر |
| engine.js + skills/ | engine.js بيجمع: skills/kit.js (أدوات: ring/area/bolt/strike…)، skills/shapes/<id>.js (شكل لكل ملف)، skills/special/<weapon>.js (تخصيص السلاح لشكل)، skills/index.js (السجل) |
| input.js | اللمس والجودة وملء الشاشة |
| flow.js | القائمة الرئيسية وبداية المحاولة والتدريب |
| systems.js | بيبني الأعداء والمؤثرات ومحرك المهارات (`initSystems`) |
| game.js | نقطة الدخول: بيربط كل حاجة وبيعرّف `window.GAME` |

قاعدة: متغير جديد بيتغير ومحتاجه من أكتر من ملف يتحط في `ST` (state.js). أي كود بيشتغل لحظة تحميل الملف (مستمعات اللمس مثلًا) لازم يتحط جوه `bind_اسم()` مش على مستوى الملف.


## الاختبارات (موحّدة)
`cd build && node run.js` بيشغّل الكل ويطلّع ملخص واحد (لوجات كل اختبار في /tmp/run_<id>.log). `node run.js skt,m9` لاختبارات معينة، `node run.js --list` للقايمة. اختبار جديد = ملف + سطر في مصفوفة T أول run.js. الأداة المشتركة h.js: متغير `KEEP=ppick,levelup,reward` بيمنعها من قفل اللوحات دي أوتوماتيك.

اختبارات ضد صاحبك: `node run.js net,pvp,pvpo` (محتاجة `npm i peer` في /home/claude/pvpdev لسيرفر الربط المحلي). بتفتح متصفحين وتلعب مباراة كاملة من الواجهة.
