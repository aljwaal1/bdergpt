const $=s=>document.querySelector(s); const app=$('#app');
const LS='badr-kids-state-v3', RDB='badr-kids-recordings-v1';
const state=JSON.parse(localStorage.getItem(LS)||'{"stars":0,"learned":{},"stories":{},"games":0}');
function save(){localStorage.setItem(LS,JSON.stringify(state))}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent='🐻 بدر: '+t;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
const data={
 animals:[['lion','🦁','أسد','Lion','roar.mp3','الأسد هو ملك الغابة. قوي وشجاع.'],['tiger','🐯','نمر','Tiger','roar.mp3','النمر سريع وله خطوط جميلة.'],['elephant','🐘','فيل','Elephant','trumpet.mp3','الفيل كبير وله خرطوم طويل.'],['giraffe','🦒','زرافة','Giraffe','giraffe.mp3','الزرافة لها رقبة طويلة.'],['monkey','🐒','قرد','Monkey','monkey.mp3','القرد يحب اللعب والقفز.'],['bear','🐻','دب','Bear','roar.mp3','الدب كبير ولطيف في قصتنا.'],['rabbit','🐰','أرنب','Rabbit','squeak.mp3','الأرنب سريع ويحب الجزر.'],['fox','🦊','ثعلب','Fox','fox.mp3','الثعلب ذكي وهادئ.'],['horse','🐴','حصان','Horse','neigh.mp3','الحصان يجري بسرعة.'],['cow','🐮','بقرة','Cow','moo.mp3','البقرة تعطينا الحليب.'],['sheep','🐑','خروف','Sheep','baa.mp3','الخروف له صوف ناعم.'],['goat','🐐','ماعز','Goat','baa.mp3','الماعز يحب التسلق.'],['camel','🐪','جمل','Camel','camel.mp3','الجمل يعيش في الصحراء.'],['dog','🐶','كلب','Dog','woof.mp3','الكلب وفيّ ويحرس البيت.'],['cat','🐱','قطة','Cat','meow.mp3','القطة ناعمة وتحب اللعب.'],['chicken','🐔','دجاجة','Chicken','cluck.mp3','الدجاجة تضع البيض.'],['duck','🦆','بطة','Duck','quack.mp3','البطة تسبح في الماء.'],['fish','🐟','سمكة','Fish','bubbles.mp3','السمكة تعيش في الماء.'],['turtle','🐢','سلحفاة','Turtle','turtle.mp3','السلحفاة بطيئة وصبورة.'],['dolphin','🐬','دولفين','Dolphin','dolphin.mp3','الدولفين ذكي ويحب البحر.']],
 food:[['apple','🍎','تفاحة','Apple'],['banana','🍌','موز','Banana'],['orange','🍊','برتقال','Orange'],['grapes','🍇','عنب','Grapes'],['strawberry','🍓','فراولة','Strawberry'],['watermelon','🍉','بطيخ','Watermelon'],['cherry','🍒','كرز','Cherry'],['mango','🥭','مانجو','Mango'],['lemon','🍋','ليمون','Lemon'],['pomegranate','🍎','رمان','Pomegranate'],['tomato','🍅','طماطم','Tomato'],['cucumber','🥒','خيار','Cucumber'],['carrot','🥕','جزر','Carrot'],['potato','🥔','بطاطا','Potato'],['onion','🧅','بصل','Onion'],['corn','🌽','ذرة','Corn'],['lettuce','🥬','خس','Lettuce'],['pepper','🫑','فلفل','Pepper'],['peas','🟢','بازلاء','Peas'],['broccoli','🥦','بروكلي','Broccoli']],
 transport:[['car','🚗','سيارة','Car'],['bus','🚌','حافلة','Bus'],['truck','🚚','شاحنة','Truck'],['train','🚆','قطار','Train'],['plane','✈️','طائرة','Airplane'],['helicopter','🚁','مروحية','Helicopter'],['ship','🚢','سفينة','Ship'],['boat','⛵','قارب','Boat'],['bike','🚲','دراجة','Bicycle'],['motorcycle','🏍️','دراجة نارية','Motorcycle'],['police','🚓','سيارة شرطة','Police car'],['ambulance','🚑','سيارة إسعاف','Ambulance'],['fire','🚒','سيارة إطفاء','Fire truck'],['tractor','🚜','جرار','Tractor'],['excavator','🏗️','حفارة','Excavator'],['metro','🚇','مترو','Metro'],['tram','🚋','ترام','Tram'],['rocket','🚀','صاروخ','Rocket'],['balloon','🎈','منطاد','Balloon'],['space','🛸','مركبة فضائية','Spaceship']],
 colors:[['🔴','أحمر','Red'],['🔵','أزرق','Blue'],['🟢','أخضر','Green'],['🟡','أصفر','Yellow'],['🟠','برتقالي','Orange'],['🟣','بنفسجي','Purple'],['⚫','أسود','Black'],['⚪','أبيض','White'],['🟤','بني','Brown'],['🩷','وردي','Pink']],
 shapes:[['●','دائرة','Circle'],['■','مربع','Square'],['▲','مثلث','Triangle'],['▬','مستطيل','Rectangle'],['★','نجمة','Star'],['♥','قلب','Heart'],['⬭','بيضاوي','Oval'],['◆','معين','Diamond'],['☾','هلال','Crescent'],['⬟','خماسي','Pentagon']],
 arabic:'أ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن هـ و ي'.split(' ').map((l,i)=>['ar'+i,l,l,'']),
 english:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l,i)=>['en'+i,l,l,''])
};
const stories=[['الأرنب والسلحفاة','🐰',['كان الأرنب سريعاً جداً.','كانت السلحفاة تمشي بهدوء.','بدأ السباق بينهما.','نام الأرنب في الطريق.','واصلت السلحفاة السير.','وصلت السلحفاة أولاً.','تعلم الأرنب ألا يتكبر.']],['النملة والحمامة والصياد','🐜',['سقطت نملة صغيرة في الماء.','رأتها حمامة طيبة.','ألقت الحمامة ورقة قرب النملة.','صعدت النملة على الورقة ونجت.','جاء صياد يريد الإمساك بالحمامة.','قرصت النملة قدم الصياد.','طارت الحمامة وشكرت النملة.']],['التراب والماء','🌱',['كانت هناك بذرة صغيرة.','سقطت البذرة في التراب.','جاء الماء وسقاها بلطف.','بدأت البذرة تنمو.','خرجت نبتة خضراء.','كبرت النبتة وصارت زهرة.','شكرت الزهرة التراب والماء.']],['الأسد والفأر','🦁',['نام الأسد تحت الشجرة.','لعب فأر صغير قربه.','استيقظ الأسد وأمسك الفأر.','قال الفأر: سامحني يا أسد.','ترك الأسد الفأر يذهب.','وقع الأسد في شبكة.','ساعده الفأر وقطع الشبكة.']],['الغراب والثعلب','🦊',['كان الغراب يحمل قطعة جبن.','رآه الثعلب وقال: صوتك جميل.','فرح الغراب وفتح فمه.','سقطت قطعة الجبن.','تعلم الغراب ألا يصدق كل كلام جميل.']],['البذرة الصغيرة','🌻',['وجد بدر بذرة صغيرة.','وضعها في التراب.','سقاها كل يوم.','خرجت أوراق صغيرة.','كبرت وصارت زهرة جميلة.']],['رحلة قطرة ماء','💧',['نزلت قطرة ماء من السحابة.','سقطت على وردة عطشى.','فرحت الوردة كثيراً.','جرت القطرة إلى النهر.','ثم عادت إلى السماء مع الشمس.']],['الشجرة الكريمة','🌳',['كانت شجرة كبيرة في الحديقة.','أعطت الأطفال ظلاً جميلاً.','أعطت العصافير بيتاً آمناً.','قال بدر: شكراً أيتها الشجرة.']],['السحابة والمطر','☁️',['سارت سحابة بيضاء في السماء.','رأت أرضاً عطشى.','نزل المطر بهدوء.','فرحت الزهور والأشجار.']],['النحلة والزهور','🐝',['طارت نحلة صغيرة.','زارت زهرة حمراء.','ثم زهرة صفراء.','جمعت الرحيق وصنعت عسلاً حلواً.']]];
while(stories.length<30){let i=stories.length+1;stories.push([`قصة بدر القصيرة ${i}`,'🐻',[`خرج بدر في نزهة جميلة.`,`رأى شيئاً جديداً وتعلم اسمه.`,`قال بدر: التعلم ممتع.`,`عاد بدر سعيداً إلى البيت.`]])}
// IDs 0–29 are permanent: existing completion, bookmarks and voice recordings use these positions.
const newStoryStart = stories.length;
const newStories = [
  {
    title: 'الطائرة الورقيّة', icon: '🪁', pages: [
      'صنع بدر طائرة ورقيّة، ورسم عليها نجمة.',
      'ركض في الحقل، لكن الطائرة مالت ولم ترتفع.',
      'لاحظت ليلى أن ذنْب الطائرة قصير.',
      'ثبّت بدر شريطًا أزرق في آخر الذنْب، وحاول من جديد.',
      'ارتفعت الطائرة. ابتسم بدر وقال: جرّبنا فكرتين، ونجحت الثانية!'
    ],
    question: 'ماذا ثبّت بدر بذنْب الطائرة؟',
    options: ['ورقة كبيرة', 'شريطًا أزرق', 'نجمة حمراء'], answer: 1,
    explanation: 'ثبّت بدر شريطًا أزرق حتى يساعد الطائرة على الاتزان.'
  },
  {
    title: 'جسر الألوان', icon: '🌈', pages: [
      'وجد بدر بركة صغيرة في طريقه إلى الحديقة.',
      'وضعت سلمى حجرًا أحمر عند طرف البركة.',
      'أضاف بدر حجرًا أصفر، ثم حجرًا أزرق.',
      'عبر بدر فوق الحجارة بالترتيب: الأحمر ثم الأصفر ثم الأزرق.',
      'قالت سلمى: عندما نعمل معًا، نجد طريقة لعبور البركة!'
    ],
    question: 'ما لون الحجر الذي كان في الوسط؟',
    options: ['أصفر', 'أزرق', 'أحمر'], answer: 0,
    explanation: 'كان الحجر الأصفر في الوسط، بين الأحمر والأزرق.'
  },
  {
    title: 'صندوق الأصوات', icon: '🎵', pages: [
      'صنع بدر لعبة: أغلق عينيك وخمّن الصوت.',
      'حرّكت ليلى مفاتيحها. سمع بدر رنينًا خفيفًا.',
      'هزّت علبة فيها حبّات أرز. سمع خشخشة سريعة.',
      'ثم نفخت في صفّارة صغيرة. قال بدر: هذا الصوت عرفته فورًا!',
      'ضحكت ليلى وقالت: الآن دورك، وأنا سأستمع.'
    ],
    question: 'ماذا وضعت ليلى في العلبة؟',
    options: ['مفاتيح', 'أوراقًا', 'حبّات أرز'], answer: 2,
    explanation: 'حين هزّت ليلى العلبة، خشخشت حبّات الأرز.'
  },
  {
    title: 'مكتبة تحت الشجرة', icon: '🌳', pages: [
      'وضع بدر صندوقًا تحت الشجرة، وكتب عليه: خذ قصة وأعدها.',
      'أخذ سامي كتابًا عن النجوم، وأعاده في اليوم التالي.',
      'وجدت ليلى كتابًا انثنت صفحته، فوضعت فيه علامة من الورق.',
      'أحضر سامي قصة من بيته ليقرأها أصدقاؤه.',
      'قال بدر: الآن عندنا مكتبة صغيرة، ونعتني بها معًا.'
    ],
    question: 'ماذا وضعت ليلى داخل الكتاب؟',
    options: ['قلمًا أزرق', 'علامة من الورق', 'ورقة شجر'], answer: 1,
    explanation: 'وضعت ليلى علامة من الورق بدل أن تطوي الصفحة.'
  }
];
for (const item of newStories) stories.push([item.title, item.icon, item.pages]);

function nav(active){return `<div class="nav"><button class="${active==='home'?'on':''}" onclick="home()">🐻<br>الرئيسية</button><button class="${active==='games'?'on':''}" onclick="games()">🎮<br>الألعاب</button><button class="${active==='stories'?'on':''}" onclick="storiesPage()">📖<br>القصص</button><button class="${active==='ach'?'on':''}" onclick="achievements()">⭐<br>إنجازاتي</button><button onclick="parentPanel()">👨‍👩‍👧<br>الوالدان</button></div>`}
function layout(html,active='home'){app.innerHTML=`<main class="wrap">${html}</main>${nav(active)}`;window.scrollTo?.(0,0);setTimeout(()=>document.querySelectorAll('[data-rec-key]').forEach(x=>updateRecStatus(x.dataset.recKey)),80)}
function speak(text,lang='ar-JO'){try{speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(String(text));u.lang=lang;u.rate=lang.startsWith('ar')?.82:.86;u.pitch=1.02;let vs=speechSynthesis.getVoices();let v=vs.find(x=>x.lang&&x.lang.toLowerCase().startsWith(lang.slice(0,2).toLowerCase()))||null;if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
if('speechSynthesis'in window){speechSynthesis.onvoiceschanged=()=>speechSynthesis.getVoices();setTimeout(()=>speechSynthesis.getVoices(),300)}
function audioKey(kind,id,field='ar'){return `${kind}:${id}:${field}`}
function openDB(){return new Promise((res,rej)=>{
  if(!('indexedDB' in window)){rej(new Error('indexedDB غير متاح'));return}
  let r=indexedDB.open(RDB,2);
  r.onupgradeneeded=()=>{let db=r.result;if(!db.objectStoreNames.contains('audios'))db.createObjectStore('audios')};
  r.onsuccess=()=>res(r.result);
  r.onerror=()=>rej(r.error||new Error('تعذر فتح قاعدة التسجيلات'));
})}
async function putAudio(key,record){let db=await openDB();return new Promise((res,rej)=>{let tx=db.transaction('audios','readwrite');tx.objectStore('audios').put(record,key);tx.oncomplete=()=>{db.close();res()};tx.onerror=()=>{db.close();rej(tx.error)}})}
async function getAudioRecord(key){let db=await openDB();return new Promise((res,rej)=>{let tx=db.transaction('audios','readonly'),rq=tx.objectStore('audios').get(key);rq.onsuccess=()=>{db.close();res(rq.result)};rq.onerror=()=>{db.close();rej(rq.error)}})}
async function getAudio(key){let r=await getAudioRecord(key);return r&&r.blob?r.blob:r}
async function delAudio(key){let db=await openDB();return new Promise((res,rej)=>{let tx=db.transaction('audios','readwrite');tx.objectStore('audios').delete(key);tx.oncomplete=()=>{db.close();res()};tx.onerror=()=>{db.close();rej(tx.error)}})}
function bestMime(){let opts=['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'];return opts.find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||''}
let mediaRecorder=null, chunks=[], recKey='', recStream=null, recTimer=null, recStartedAt=0;
function secureAudioOk(){return location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'}
async function startRec(key){try{
  if(!secureAudioOk()){toast('التسجيل يحتاج فتح التطبيق من رابط HTTPS وليس كملف عادي');return}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('المتصفح لا يدعم تسجيل الصوت هنا');return}
  if(!window.MediaRecorder){toast('هذا المتصفح لا يدعم MediaRecorder. جرب Safari/Chrome محدث');return}
  if(mediaRecorder&&mediaRecorder.state==='recording')stopRec();
  recStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  chunks=[];recKey=key;recStartedAt=Date.now();let mime=bestMime();
  mediaRecorder=new MediaRecorder(recStream,mime?{mimeType:mime}:undefined);
  mediaRecorder.ondataavailable=e=>{if(e.data&&e.data.size>0)chunks.push(e.data)};
  mediaRecorder.onerror=()=>toast('حدث خطأ أثناء التسجيل');
  mediaRecorder.onstop=async()=>{
    try{
      clearInterval(recTimer);recTimer=null;
      recStream&&recStream.getTracks().forEach(t=>t.stop());recStream=null;
      if(!chunks.length){toast('لم يتم التقاط صوت. جرّب مرة أخرى');return}
      let type=mediaRecorder.mimeType||mime||chunks[0].type||'audio/mp4';
      let blob=new Blob(chunks,{type});
      if(blob.size<800){toast('التسجيل قصير جداً أو فارغ');return}
      await putAudio(recKey,{blob,type,createdAt:Date.now(),size:blob.size});
      toast('تم حفظ التسجيل العربي ✅');
      updateRecStatus(recKey);
    }catch(err){toast('تعذر حفظ التسجيل على الجهاز')}
  };
  mediaRecorder.start(250);
  toast('بدأ التسجيل... قل الكلمة بوضوح ثم اضغط إيقاف');
  recTimer=setInterval(()=>{let el=document.querySelector('[data-rec-status]');if(el)el.textContent='🔴 جاري التسجيل: '+Math.max(1,Math.round((Date.now()-recStartedAt)/1000))+' ث'},500);
}catch(e){toast(e&&e.name==='NotAllowedError'?'اسمح للميكروفون من إعدادات المتصفح':'تعذر تشغيل الميكروفون')}}
function stopRec(){if(mediaRecorder&&mediaRecorder.state==='recording'){mediaRecorder.stop();toast('جاري حفظ التسجيل...')}else toast('لا يوجد تسجيل شغال')}
async function playBlob(blob){return new Promise((res,rej)=>{let url=URL.createObjectURL(blob),a=new Audio(url);a.onended=()=>{URL.revokeObjectURL(url);res()};a.onerror=()=>{URL.revokeObjectURL(url);rej()};a.play().catch(rej)})}
async function playRecordedOrSpeak(key,text){try{let b=await getAudio(key); if(b){await playBlob(b)} else speak(text,'ar-JO')}catch(e){speak(text,'ar-JO')}}
async function playRec(key){try{let b=await getAudio(key); if(b)await playBlob(b); else toast('لا يوجد تسجيل محفوظ بعد')}catch(e){toast('تعذر تشغيل التسجيل')}}
async function deleteRec(key){await delAudio(key);toast('تم حذف التسجيل');updateRecStatus(key)}
async function updateRecStatus(key){let el=document.querySelector('[data-rec-status]');if(!el)return;try{let r=await getAudioRecord(key);el.textContent=r?'✅ يوجد تسجيل محفوظ — سيتم تشغيله بدل نطق الجهاز':'لا يوجد تسجيل محفوظ بعد';}catch(e){el.textContent='جاهز للتسجيل'}}
setTimeout(()=>document.querySelectorAll('[data-rec-key]').forEach(x=>updateRecStatus(x.dataset.recKey)),300);
const BOOKMARK_KEY = 'badr-kids-bookmark-v1';

function validStoryPage(id, page) {
  return Number.isInteger(id) && Number.isInteger(page) && id >= 0 &&
    id < stories.length && page >= 0 && page < stories[id][2].length;
}

function readStoryBookmark() {
  try {
    const saved = JSON.parse(localStorage.getItem(BOOKMARK_KEY));
    return Array.isArray(saved) && saved.length === 2 && validStoryPage(...saved) ? saved : null;
  } catch {
    return null;
  }
}

function saveStoryBookmark(id, page) {
  try { localStorage.setItem(BOOKMARK_KEY, JSON.stringify([id, page])); } catch {}
}

function clearStoryBookmark(id) {
  try { if (readStoryBookmark()?.[0] === id) localStorage.removeItem(BOOKMARK_KEY); } catch {}
}

function storyBookmarkCard() {
  const saved = readStoryBookmark();
  const current = saved && stories[saved[0]];
  return `<section class="badr-bookmark" aria-labelledby="badr-bookmark-heading">
    <img class="badr-bookmark-art" src="assets/images/story-lantern.svg" alt="" width="160" height="160" />
    <div class="badr-bookmark-copy">
      <span class="badr-bookmark-kicker">ركن القصص</span>
      <h2 id="badr-bookmark-heading">مغامرتي مع بدر</h2>
      ${current ? `<p><b>${current[0]}</b><span>الصفحة ${saved[1]+1} من ${current[2].length}</span></p>`
        : '<p>افتح قصة، وسيحتفظ بدر بآخر صفحة وصلت إليها.</p>'}
      <button class="badr-bookmark-cta" onclick="${saved ? `story(${saved[0]},${saved[1]})` : 'storiesPage()'}">
        ${saved ? 'تابع القراءة' : 'اختر قصة'} <span aria-hidden="true">←</span>
      </button>
    </div>
  </section>`;
}
function focusLearning() {
  const title = document.getElementById('learn-sections');
  title.focus();
  title.scrollIntoView({block:'start'});
}

function home() {
  const saved = readStoryBookmark();
  layout(`<section class="badr-welcome" aria-labelledby="badr-home-title">
    <div class="badr-welcome-copy">
      <span class="badr-welcome-kicker">أهلًا يا صديقي!</span>
      <h1 id="badr-home-title">عالم بدر</h1>
      <p>نتعلّم كلمة، نلعب لعبة، ونقرأ حكاية.</p>
      <button class="badr-welcome-cta" onclick="focusLearning()">ابدأ التعلّم <span aria-hidden="true">↓</span></button>
      ${saved ? `<button class="badr-welcome-resume" onclick="story(${saved[0]},${saved[1]})">تابع آخر قصة</button>` : ''}
    </div>
    <img class="badr-welcome-art" src="assets/images/badr-explorer.svg" width="216" height="210" alt="" />
  </section>
  <nav class="badr-quick" aria-label="ابدأ من هنا">
    <button onclick="storiesPage()"><span aria-hidden="true">📚</span>القصص</button>
    <button onclick="games()"><span aria-hidden="true">🎮</span>الألعاب</button>
    <button onclick="listPage('arabic','الحروف العربية','🔤')"><span aria-hidden="true">أ ب</span>الحروف</button>
  </nav>
  <h2 class="badr-section-heading" id="learn-sections" tabindex="-1">ماذا نكتشف اليوم؟</h2><div class="grid badr-first-learning"><button class="tile" onclick="listPage('animals','الحيوانات','🐾')"><div class="emoji">🦁</div><b>الحيوانات</b><span>صور وأصوات</span></button><button class="tile" onclick="listPage('food','الفواكه والخضروات','🍎')"><div class="emoji">🍎</div><b>الفواكه والخضروات</b><span>عربي وإنجليزي</span></button></div>
  ${storyBookmarkCard()}
  <div class="grid"><button class="tile" onclick="listPage('transport','وسائل النقل','🚗')"><div class="emoji">🚗</div><b>وسائل النقل</b><span>مركبات جميلة</span></button><button class="tile" onclick="listPage('colors','الألوان','🎨')"><div class="emoji">🎨</div><b>الألوان</b><span>تعلم باللمس</span></button><button class="tile" onclick="listPage('shapes','الأشكال','🔺')"><div class="emoji">🔺</div><b>الأشكال</b><span>دائرة ومربع</span></button><button class="tile" onclick="listPage('arabic','الحروف العربية','🔤')"><div class="emoji">أ ب</div><b>الحروف العربية</b><span>نطق وتسجيل</span></button><button class="tile" onclick="listPage('english','الحروف الإنجليزية','🔠')"><div class="emoji">A B</div><b>English Letters</b><span>Pronunciation</span></button><button class="tile" onclick="numbersPage()"><div class="emoji">123</div><b>الأرقام</b><span>0 إلى 20</span></button></div>
  <div class="sectionTitle">🎮 ألعاب تعليمية ممتعة</div><div class="grid">${gameTiles()}</div>`,'home');
}
function gameTiles(){return [['quizPic','ترتيب الحروف','🧩'],['countGame','الأرقام والعد','🎈'],['englishPic','التركيب والصور','🍎'],['bubbleLetters','اختر الحرف الصحيح','🐱'],['memoryGame','لعبة الذاكرة','🧠'],['quizSound','من أنا؟','🐻'],['colorGame','فقاعات الحروف','🎈'],['shapeGame','متاهة الحيوانات','🐰']].map(g=>`<button class="tile gameTile" onclick="${g[0]}()"><div class="emoji">${g[2]}</div><b>${g[1]}</b><span>اضغط وابدأ</span></button>`).join('')}
function listPage(kind,title,icon){let arr=data[kind];layout(`<div class="row space"><button class="back" onclick="home()">الرئيسية</button><span class="chip">${icon} ${title}</span></div><div class="grid">${arr.map((x,i)=>`<button class="tile" onclick="detail('${kind}',${i})"><div class="emoji">${x[1]}</div><b>${x[2]}</b><span>${x[3]||x[2]}</span></button>`).join('')}</div>`,'home')}
function detail(kind,i){let x=data[kind][i], key=audioKey(kind,x[0]||i,'ar');let animalBtn=(kind==='animals'&&x[4])?`<button class="btn sun" onclick="new Audio('assets/audio/animals/${x[4]}').play()">🐾 صوت الحيوان</button>`:'';layout(`<div class="row space"><button class="back" onclick="listPage('${kind}','${kind==='animals'?'الحيوانات':kind==='food'?'الفواكه والخضروات':kind==='transport'?'وسائل النقل':kind==='colors'?'الألوان':kind==='shapes'?'الأشكال':kind==='arabic'?'الحروف العربية':'الحروف الإنجليزية'}','')">رجوع</button><span class="chip">🐻 بدر معك</span></div><div class="wordAr">${x[2]}</div><div class="wordEn">${x[3]||''}</div><div class="scene"><div class="mainEmoji">${x[1]}</div></div><div class="card"><div class="infoBox">${x[5]||`اضغط على النطق، أو سجّل صوتك العربي ليصبح التطبيق بصوت بشري.`}</div><div class="actions"><button class="btn green" onclick="playRecordedOrSpeak('${key}','${x[2]}')">🔊 نطق عربي</button><button class="btn" onclick="speak('${x[3]||x[2]}','en-US')">🔊 English</button>${animalBtn}</div></div><div class="card recordPanel" data-rec-key="${key}"><h3 class="center">🎙️ تسجيل صوتك بالعربي</h3><p class="center">اضغط تسجيل وقل: "${x[2]}"</p><p class="center muted" data-rec-status>جاري فحص التسجيل...</p><div class="actions"><button class="btn pink" onclick="startRec('${key}')">🎙️ تسجيل</button><button class="btn sun" onclick="stopRec()">⏹️ إيقاف</button><button class="btn green" onclick="playRec('${key}')">▶️ تشغيل تسجيلي</button><button class="btn danger" onclick="deleteRec('${key}')">🗑️ حذف</button></div><div class="wavebar"></div></div><div class="thumbs">${data[kind].slice(0,10).map((t,j)=>`<button class="thumb" onclick="detail('${kind}',${j})">${t[1]}</button>`).join('')}</div>`,'home')}
function numbersPage(){let arr=Array.from({length:21},(_,i)=>['num'+i,String(i),String(i),String(i)]);data.numbers=arr;listPage('numbers','الأرقام','🔢')}
function storiesPage() {
  const saved = readStoryBookmark();
  function storyTile(s, i) {
    const reading = saved?.[0] === i;
    const progress = reading ? 'تابع من الصفحة ' + (saved[1]+1) : '';
    const completed = state.stories[i] ? 'مكتملة' : '';
    return `<button class="tile story-card${reading ? ' is-reading' : ''}" onclick="story(${i},${reading ? saved[1] : 0})">
      <div class="emoji" aria-hidden="true">${s[1]}</div><b>${s[0]}</b><span>${s[2].length} صفحات</span>
      ${completed ? `<span class="story-badge story-done">${completed}</span>` : ''}
      ${progress ? `<span class="story-badge">${progress}</span>` : ''}
    </button>`;
  }
  layout(`<div class="row space"><button class="back" onclick="home()">الرئيسية</button><span class="chip">📖 ${stories.length} قصة قصيرة</span></div>
    <h1 class="badr-section-heading">قصص جديدة</h1>
    <p class="badr-section-lead">بعد كل حكاية جديدة، جرّب سؤالًا قصيرًا عن أحداثها.</p>
    <div class="grid story-library story-featured">${stories.slice(newStoryStart).map((s, j) => storyTile(s, newStoryStart + j)).join('')}</div>
    <h2 class="badr-section-heading">بقية المكتبة</h2>
    <div class="grid story-library story-original">${stories.slice(0, newStoryStart).map(storyTile).join('')}</div>`,'stories');
}
function story(i,p){if(!validStoryPage(i,p))return storiesPage();saveStoryBookmark(i,p);let s=stories[i], pages=s[2], pct=Math.round((p+1)/pages.length*100), key=audioKey('story'+i,p,'ar');layout(`<div class="row space"><button class="back" onclick="storiesPage()">القصص</button><span class="chip" aria-label="الصفحة ${p+1} من ${pages.length}"><bdi>${p+1}/${pages.length}</bdi></span></div><div class="card"><div class="progress" role="progressbar" aria-label="تقدّم القصة" aria-valuemin="0" aria-valuemax="${pages.length}" aria-valuenow="${p+1}"><i style="width:${pct}%"></i></div><h2 class="title">${s[0]}</h2><div class="scene"><div class="mainEmoji">${s[1]}</div></div><p class="storyText">${pages[p]}</p><p class="center muted" data-rec-status data-rec-key="${key}">جاري فحص التسجيل...</p><div class="actions"><button class="btn green" onclick="playRecordedOrSpeak('${key}','${pages[p]}')">🔊 اسمع الصفحة</button><button class="btn pink" onclick="startRec('${key}')">🎙️ سجل الصفحة</button><button class="btn sun" onclick="stopRec()">⏹️ إيقاف</button><button class="btn alt" onclick="playRec('${key}')">▶️ تسجيلي</button>${p>0?`<button class="btn alt" onclick="story(${i},${p-1})">السابق</button>`:''}${p<pages.length-1?`<button class="btn" onclick="story(${i},${p+1})">التالي</button>`:`<button class="btn sun" onclick="finishStory(${i})">أنهيت القصة ⭐</button>`}</div></div>`,'stories')}
function finishStory(i) {
  if (!validStoryPage(i,0)) return storiesPage();
  clearStoryBookmark(i);
  if (!state.stories[i]) { state.stories[i]=1;state.stars+=2;save(); }
  if (newStories[i-newStoryStart]) return storyQuestion(i);
  toast('رائع! أنهيت القصة');
  storiesPage();
}

function storyQuestion(i) {
  const q = newStories[i-newStoryStart];
  layout(`<div class="row space"><button class="back" onclick="storiesPage()">القصص</button><span class="chip">💡 تذكّر الحكاية</span></div>
    <section class="card badr-quiz" aria-labelledby="badr-quiz-heading">
      <span class="badr-quiz-icon" aria-hidden="true">${q.icon}</span>
      <h1 id="badr-quiz-heading" tabindex="-1">${q.question}</h1>
      <div class="badr-quiz-options">${q.options.map((answer,j) => `<button data-quiz-choice onclick="checkStoryAnswer(this,${i},${j})">${answer}</button>`).join('')}</div>
      <p class="badr-quiz-feedback" role="status"></p>
      <button class="btn alt" onclick="storiesPage()">العودة إلى المكتبة</button>
    </section>`,'stories');
  $('#badr-quiz-heading').focus();
}

function checkStoryAnswer(button, i, choice) {
  const q = newStories[i-newStoryStart];
  if (button.getAttribute('aria-disabled') === 'true') return;
  const feedback = $('.badr-quiz-feedback');
  if (choice !== q.answer) {
    feedback.textContent = 'حاول مرة أخرى. تذكّر ما حدث في القصة.';
    return;
  }
  feedback.textContent = 'أحسنت! ' + q.explanation;
  button.classList.add('is-correct');
  document.querySelectorAll('[data-quiz-choice]').forEach(option => option.setAttribute('aria-disabled','true'));
}
function games(){layout(`<div class="sectionTitle">🎮 ألعاب تعليمية مفتوحة</div><div class="grid">${gameTiles()}</div>`,'games')}
function pick(a){return a[Math.floor(Math.random()*a.length)]}function shuffle(a){return [...a].sort(()=>Math.random()-.5)}function pool(){return [...data.animals,...data.food,...data.transport]}
function check(btn,ok,next){document.querySelectorAll('.qopt,.tile').forEach(b=>b.disabled=true);btn.classList.add(ok?'good':'bad'); if(ok){state.stars++;state.games++;save();speak('أحسنت','ar-JO');toast('إجابة صحيحة ⭐')}else speak('حاول مرة أخرى','ar-JO');let p=document.createElement('div');p.className='card center';p.innerHTML=`<button class="btn green" onclick="${next}()">السؤال التالي ▶</button><button class="btn alt" onclick="games()">رجوع للألعاب</button>`;$('.wrap').appendChild(p)}
function quizPic(){let ans=pick(pool()),opts=shuffle([ans,...shuffle(pool().filter(x=>x!==ans)).slice(0,3)]);layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button><button class="btn small" onclick="quizPic()">سؤال جديد</button></div><h2 class="title">👀 أين ${ans[2]}؟</h2><div class="card center"><button class="btn" onclick="speak('أين ${ans[2]}؟','ar-JO')">🔊 اسمع</button>${opts.map(o=>`<button class="btn qopt" onclick="check(this,${o===ans},'quizPic')"><span style="font-size:54px">${o[1]}</span><br>${o[2]}</button>`).join('')}</div>`,'games')}
function quizSound(){let ans=pick(pool()),opts=shuffle([ans,...shuffle(pool().filter(x=>x!==ans)).slice(0,3)]);layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title">🔊 اسمع واختر</h2><div class="card center"><button class="btn sun" onclick="speak('${ans[2]}','ar-JO')">تشغيل الصوت</button>${opts.map(o=>`<button class="btn qopt" onclick="check(this,${o===ans},'quizSound')"><span style="font-size:54px">${o[1]}</span><br>${o[2]}</button>`).join('')}</div>`,'games');setTimeout(()=>speak(ans[2],'ar-JO'),400)}
function countGame(){let n=1+Math.floor(Math.random()*10),e=pick(['🍎','⭐','🐻','🚗','🍌']),opts=shuffle([n,n+1,Math.max(1,n-1),n+2].filter((v,i,a)=>a.indexOf(v)===i));layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title">🔢 كم العدد؟</h2><div class="card center"><div style="font-size:42px;line-height:1.35">${e.repeat(n)}</div>${opts.map(o=>`<button class="btn qopt" onclick="check(this,${o===n},'countGame')">${o}</button>`).join('')}</div>`,'games')}
function bubbleLetters(){let letters=[...data.arabic.map(x=>x[1]),...data.english.map(x=>x[1])],ans=pick(letters),opts=shuffle([ans,...shuffle(letters.filter(x=>x!==ans)).slice(0,5)]);layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title">🎈 اضغط على حرف: ${ans}</h2><div class="grid">${opts.map(o=>`<button class="tile" onclick="check(this,'${o}'==='${ans}','bubbleLetters')"><div style="font-size:60px;font-weight:1000">${o}</div></button>`).join('')}</div>`,'games')}
function englishPic(){let ans=pick(pool()),opts=shuffle([ans,...shuffle(pool().filter(x=>x!==ans)).slice(0,3)]);layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title" style="direction:ltr">🇬🇧 ${ans[3]}</h2><div class="card center"><button class="btn green" onclick="speak('${ans[3]}','en-US')">🔊 English</button>${opts.map(o=>`<button class="btn qopt" onclick="check(this,${o===ans},'englishPic')"><span style="font-size:54px">${o[1]}</span><br>${o[2]}</button>`).join('')}</div>`,'games')}
function colorGame(){let ans=pick(data.colors),opts=shuffle([ans,...shuffle(data.colors.filter(x=>x!==ans)).slice(0,3)]);layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title">🎨 أين لون ${ans[1]}؟</h2><div class="card center">${opts.map(o=>`<button class="btn qopt" onclick="check(this,${o===ans},'colorGame')"><span style="font-size:64px">${o[0]}</span><br>${o[1]}</button>`).join('')}</div>`,'games')}
function shapeGame(){let ans=pick(data.shapes),opts=shuffle([ans,...shuffle(data.shapes.filter(x=>x!==ans)).slice(0,3)]);layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title">🔺 أين شكل ${ans[1]}؟</h2><div class="card center">${opts.map(o=>`<button class="btn qopt" onclick="check(this,${o===ans},'shapeGame')"><span style="font-size:64px">${o[0]}</span><br>${o[1]}</button>`).join('')}</div>`,'games')}
let mf=null,ml=false,found=0;function memoryGame(){let base=shuffle(pool()).slice(0,4),cards=shuffle([...base,...base]);mf=null;ml=false;found=0;layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button><button class="btn small" onclick="memoryGame()">خلط جديد</button></div><h2 class="title">🧠 ذاكرة الصور</h2><div class="memoryGrid">${cards.map(c=>`<button class="mem" data-k="${c[2]}" data-e="${c[1]}" onclick="memClick(this)">❔</button>`).join('')}</div>`,'games')}
function memClick(b){if(ml||b.classList.contains('done')||b===mf)return;b.textContent=b.dataset.e;if(!mf){mf=b;return}ml=true;if(mf.dataset.k===b.dataset.k){b.classList.add('done');mf.classList.add('done');mf=null;ml=false;found++;if(found>=4){state.stars+=2;state.games++;save();toast('فزت في الذاكرة ⭐')}}else setTimeout(()=>{b.textContent='❔';mf.textContent='❔';mf=null;ml=false},650)}
function achievements(){let learned=Object.keys(state.learned).length,st=Object.keys(state.stories).length;layout(`<h2 class="title">⭐ إنجازاتي</h2><div class="grid"><div class="card center"><div class="stars">${state.stars}</div><b>نجمة</b></div><div class="card center"><div class="stars">${learned}</div><b>عنصر تعلمته</b></div><div class="card center"><div class="stars">${st}</div><b>قصة مكتملة</b></div><div class="card center"><div class="stars">${state.games}</div><b>إجابة صحيحة</b></div></div><div class="card center"><div class="badrBig" style="margin:auto;width:150px"></div><p class="muted"><b>بدر فخور بك جداً!</b></p><button class="btn" onclick="speak('بدر فخور بك، أحسنت يا بطل','ar-JO')">🔊 اسمع بدر</button></div>`,'ach')}
function parentPanel(){layout(`<div class="row space"><button class="back" onclick="home()">الرئيسية</button><span class="chip">👨‍👩‍👧 الوالدان</span></div><div class="card"><h2 class="title">إعدادات مهمة</h2><p class="muted">أفضل نطق عربي مجاني هو التسجيل البشري. سجّل الكلمات والقصص من داخل كل صفحة، وسيشغل التطبيق تسجيلك بدل صوت الجهاز.</p><button class="btn" onclick="speak('مرحباً يا صديقي، أنا بدر الدب. أحسنت يا بطل','ar-JO')">اختبار نطق الجهاز</button></div>`,'home')}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});home();
