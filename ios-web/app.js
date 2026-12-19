const $=s=>document.querySelector(s); const app=$('#app');
const LS='badr-kids-state-v3', RDB='badr-kids-recordings-v1';
function readBadrState(){
 const initial={stars:0,learned:{},stories:{},games:0,storyResume:null,storyPages:{}};
 try{
  const raw=JSON.parse(localStorage.getItem(LS));
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return initial;
  for(const field of ['stars','games'])if(Number.isSafeInteger(raw[field])&&raw[field]>=0)initial[field]=raw[field];
  for(const field of ['learned','stories'])if(raw[field]&&typeof raw[field]==='object'&&!Array.isArray(raw[field]))initial[field]=raw[field];
  initial.storyResume=raw.storyResume;
  if(raw.storyPages&&typeof raw.storyPages==='object'&&!Array.isArray(raw.storyPages)){
   for(const [id,page] of Object.entries(raw.storyPages)){
    if(/^(?:0|[1-9][0-9]?)$/.test(id)&&Number.isInteger(page)&&page>=0&&page<20)initial.storyPages[id]=page;
   }
  }
  if(Number.isInteger(raw.storyResume?.story)&&raw.storyResume.story>=0&&raw.storyResume.story<100&&
     Number.isInteger(raw.storyResume.page)&&raw.storyResume.page>=0&&raw.storyResume.page<20&&
     initial.storyPages[raw.storyResume.story]===undefined)initial.storyPages[raw.storyResume.story]=raw.storyResume.page;
 }catch{}
 return initial;
}
const state=readBadrState();
function save(){try{localStorage.setItem(LS,JSON.stringify(state));}catch{}}
function savedStory(){
 const x=state.storyResume;
 if(!x||!Number.isInteger(x.story)||!Number.isInteger(x.page))return null;
 if(x.story<0||x.story>=stories.length||x.page<0||x.page>=stories[x.story][2].length)return null;
 return x;
}
function resumeCard(){
 const x=savedStory();
 if(!x)return '';
 const s=stories[x.story];
 return `<section class="card" aria-label="آخر قصة"><b>${s[0]}</b><p>الصفحة ${x.page+1} من ${s[2].length}</p><button class="btn green" onclick="continueStory()">متابعة القراءة</button></section>`;
}
function continueStory(){const x=savedStory();if(x)story(x.story,x.page);}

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
const HUMAN_LETTER_NAMES=["alif","ba","ta","tha","jim","ha","kha","dal","dhal","ra","zay","sin","shin","sad","dad","tta","zza","ayn","ghayn","fa","qaf","kaf","lam","mim","nun","haa","waw","ya"];
stories.push(["لِنَعُدَّ الحَيَوَانَاتِ","🐘",["فِيلٌ وَاحِدٌ ذَاهِبٌ لِشُرْبِ المَاءِ.","زَرَافَتَانِ ذَاهِبَتَانِ لِشُرْبِ المَاءِ.","ثَلاَثَة جَوَامِيسَ وَأَرْبَعَةُ طُيُورٍ ذَاهِبُونَ أَيْضًا لِشُرْبِ المَاءِ.","خَمْسَةُ ظِبَاءٍ وَسِتَّةُ خَنَازِيرَ بَرِّيَّةٍ يَسِيرُونَ نَحْوَ المَاءِ.","سَبْعَةُ أَحْمِرَةٍ وَحْشِيَّةٍ تَجْرِي نَحْوَ المَاءِ.","ثَمَانِي ضَفَادِعَ وَتِسْعُ سَمَكَاتٍ يَسْبَحْنَ فِي المَاءِ.","أَسَدٌ وَاحِدٌ يُزَمْجِرُ. هُوَ أَيْضًا يُرِيدُ أَنْ يَشْرَبَ. مَنْ ذَا الذِي يَخَافُ مِنَ الأَسَدِ؟","فِيلٌ وَاحِدٌ يَشْرَبُ المَاءَ مَعَ الأَسَدِ."]]);
// Local human recordings. Older lesson/story IDs and user recordings are unchanged.
let audioTurn=0;
function humanRecordingPath(key){
  const letter=/^arabic:ar(\d+):ar$/.exec(key);
  if(letter && HUMAN_LETTER_NAMES[Number(letter[1])]){
    return '../assets/audio/human/letters/'+HUMAN_LETTER_NAMES[Number(letter[1])]+'.mp3';
  }
  const page=/^story30:([0-7]):ar$/.exec(key);
  return page ? '../assets/audio/human/counting/'+String(Number(page[1])+2).padStart(2,'0')+'.mp3' : null;
}
// Own at most one media element for approved clips, animal sounds and personal recordings.
let lessonPlayer=null;
function syncLessonAudio(message='',playing=false){
 const status=app.querySelector?.('[data-audio-status]');
 const stop=app.querySelector?.('[data-audio-stop]');
 if(status) status.textContent=message;
 if(stop) stop.disabled=!playing;
}
function disposeLessonPlayer(player){
 if(!player||player.disposed)return;
 player.disposed=true;
 if(lessonPlayer===player)lessonPlayer=null;
 player.audio.onended=player.audio.onerror=player.audio.onwaiting=player.audio.onplaying=null;
 try{player.audio.pause();}catch{}
 if(player.objectUrl)URL.revokeObjectURL(player.objectUrl);
}
function playLessonMedia(src,{objectUrl='',failure='تعذّر تشغيل الصوت. حاول مرة أخرى.'}={}){
 // Safari requires play() directly inside the initiating tap for built-in media.
 disposeLessonPlayer(lessonPlayer);
 let audio;
 try{audio=new Audio(src);}catch(error){if(objectUrl)URL.revokeObjectURL(objectUrl);throw error;}
 const player={audio,objectUrl,disposed:false};
 lessonPlayer=player;
 syncLessonAudio('جاري تجهيز الصوت…',true);
 audio.onwaiting=()=>{if(lessonPlayer===player)syncLessonAudio('جاري تجهيز الصوت…',true);};
 audio.onplaying=()=>{if(lessonPlayer===player)syncLessonAudio('جاري التشغيل',true);};
 audio.onended=()=>{if(lessonPlayer===player){disposeLessonPlayer(player);syncLessonAudio('انتهى التشغيل');}};
 audio.onerror=()=>{
  if(lessonPlayer!==player)return;
  disposeLessonPlayer(player);syncLessonAudio(failure);toast(failure);
 };
 const cleanup=error=>{
  if(player.disposed)return;
  disposeLessonPlayer(player);syncLessonAudio(failure);
  throw error;
 };
 try{return Promise.resolve(audio.play()).then(()=>{
  if(lessonPlayer===player)syncLessonAudio('جاري التشغيل',true);
 },cleanup);}catch(error){return Promise.resolve().then(()=>cleanup(error));}
}
function playHumanRecording(path){
 return playLessonMedia(path,{failure:'تعذّر تشغيل التسجيل البشري. اضغط للمحاولة مجددًا.'});
}
async function playAnimal(filename){
 if(!/^[a-z]+\.mp3$/.test(filename))return;
 stopLessonAudio();
 const turn=audioTurn;
 try{await playLessonMedia('../assets/audio/animals/'+filename);}
 catch(error){if(turn===audioTurn)toast('تعذّر تشغيل صوت الحيوان. حاول مرة أخرى.');}
}
function lessonAudioControls(){
 return '<div class="lesson-audio"><p data-audio-status role="status" class="muted"></p><button data-audio-stop type="button" class="btn alt" onclick="stopLessonAudio()" disabled>⏹️ إيقاف الصوت</button></div>';
}
function nav(active){return `<nav class="nav" aria-label="أقسام عالم بدر"><button class="${active==='home'?'on':''}"${active==='home'?' aria-current="page"':''} onclick="home()">🐻<br>الرئيسية</button><button class="${active==='games'?'on':''}"${active==='games'?' aria-current="page"':''} onclick="games()">🎮<br>الألعاب</button><button class="${active==='stories'?'on':''}"${active==='stories'?' aria-current="page"':''} onclick="storiesPage()">📖<br>القصص</button><button class="${active==='ach'?'on':''}"${active==='ach'?' aria-current="page"':''} onclick="achievements()">⭐<br>إنجازاتي</button><button onclick="parentPanel()">👨‍👩‍👧<br>الوالدان</button></nav>`}
function layout(html,active='home'){leaveRecordingScreen();stopLessonAudio();const restoreFocus=app.contains(document.activeElement);app.innerHTML=`<main class="wrap" tabindex="-1">${html}</main>${nav(active)}`;if(restoreFocus)app.querySelector("main").focus({preventScroll:true});app.querySelectorAll('[data-rec-key]').forEach(x=>updateRecStatus(x.dataset.recKey))}
function speak(text,lang='ar-JO'){stopLessonAudio();try{speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(String(text));u.lang=lang;u.rate=lang.startsWith('ar')?.82:.86;u.pitch=1.02;let vs=speechSynthesis.getVoices();let v=vs.find(x=>x.lang&&x.lang.toLowerCase().startsWith(lang.slice(0,2).toLowerCase()))||null;if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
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
let recording=null;
function secureAudioOk(){return location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'}
function releaseRecordingStream(session){
  clearInterval(session.timer);
  session.stream?.getTracks().forEach(track=>track.stop());
  session.stream=null;
}
function failRecording(session,message){
  releaseRecordingStream(session);
  if(recording===session){recording=null;toast(message);}
}
function finishRecording(session){
  if(session.phase!=='active')return;
  session.phase='saving';
  try{
    if(session.recorder.state==='recording')session.recorder.stop();
    releaseRecordingStream(session);
  }catch{failRecording(session,'تعذّر إيقاف التسجيل وحفظه.');}
}
function leaveRecordingScreen(){
  if(recording?.phase==='pending')recording=null;
  else if(recording)finishRecording(recording);
}
window.addEventListener?.('pagehide',leaveRecordingScreen);
async function startRec(key){
  if(!secureAudioOk()){toast('التسجيل يحتاج فتح التطبيق من رابط HTTPS وليس كملف عادي');return;}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('هذا المتصفح لا يدعم التسجيل هنا.');return;}
  if(recording){toast(recording.phase==='saving'?'انتظر حتى ينتهي حفظ التسجيل الحالي.':'هناك تسجيل قيد التشغيل أو بانتظار الإذن.');return;}
  stopLessonAudio();
  const session={key,phase:'pending',stream:null,recorder:null,timer:null,chunks:[]};
  recording=session;
  try{
    session.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    if(recording!==session){releaseRecordingStream(session);return;}
    const mime=bestMime(), recorder=new MediaRecorder(session.stream,mime?{mimeType:mime}:undefined);
    session.recorder=recorder;
    recorder.ondataavailable=e=>{if(recording===session&&e.data?.size>0)session.chunks.push(e.data);};
    recorder.onerror=()=>failRecording(session,'حدث خطأ أثناء التسجيل');
    recorder.onstop=async()=>{
      if(recording!==session)return;
      session.phase='saving';
      releaseRecordingStream(session);
      try{
        const type=recorder.mimeType||mime||session.chunks[0]?.type||'audio/mp4';
        const blob=new Blob(session.chunks,{type});
        if(blob.size<800){toast('التسجيل قصير جداً أو فارغ');return;}
        await putAudio(session.key,{blob,type,createdAt:Date.now(),size:blob.size});
        toast('تم حفظ التسجيل العربي ✅');
        updateRecStatus(session.key);
      }catch{toast('تعذر حفظ التسجيل على الجهاز');}
      finally{if(recording===session)recording=null;}
    };
    recorder.start(250);
    session.phase='active';
    const started=Date.now();
    toast('بدأ التسجيل... قل الكلمة بوضوح ثم اضغط إيقاف');
    session.timer=setInterval(()=>{const el=recordingStatus(key);if(el)el.textContent='🔴 جاري التسجيل: '+Math.max(1,Math.round((Date.now()-started)/1000))+' ث';},500);
  }catch(e){
    failRecording(session,e?.name==='NotAllowedError'?'اسمح للميكروفون من إعدادات المتصفح':'تعذر تشغيل الميكروفون');
  }
}
function stopRec(){
  if(!recording){toast('لا يوجد تسجيل شغال');return;}
  if(recording.phase==='pending'){recording=null;toast('ألغي طلب التسجيل.');return;}
  if(recording.phase==='active')finishRecording(recording);
  if(recording?.phase==='saving')toast('جاري حفظ التسجيل...');
}
async function playBlob(blob){
 const objectUrl=URL.createObjectURL(blob);
 return playLessonMedia(objectUrl,{objectUrl,failure:'تعذّر تشغيل تسجيلك. حاول مرة أخرى.'});
}
function stopLessonAudio(){
 audioTurn++;
 disposeLessonPlayer(lessonPlayer);
 syncLessonAudio();
 if(window.speechSynthesis)window.speechSynthesis.cancel();
}
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)stopLessonAudio();});
window.addEventListener?.('pagehide',stopLessonAudio);
async function playRecordedOrSpeak(key,text){
 stopLessonAudio();
 const turn=audioTurn;
 const path=humanRecordingPath(key);
 if(path){
  try{await playHumanRecording(path);}catch(error){if(turn===audioTurn)toast('تعذّر تشغيل التسجيل البشري. اضغط للمحاولة مجددًا.');}
  return;
 }
 const local=await getAudio(key).catch(()=>null);
 if(turn!==audioTurn)return;
 if(local){
  try{await playBlob(local);}catch(error){if(turn===audioTurn)toast('تعذّر تشغيل تسجيلك. حاول مرة أخرى.');}
  return;
 }
 // Other legacy lessons retain their existing fallback only when there is no recording.
 speak(text,'ar-JO');
}
async function playRec(key){
 stopLessonAudio();const turn=audioTurn;
 try{const blob=await getAudio(key);if(turn!==audioTurn)return;if(blob)await playBlob(blob);else toast('لا يوجد تسجيل محفوظ بعد');}
 catch(error){if(turn===audioTurn)toast('تعذّر تشغيل تسجيلك. حاول مرة أخرى.');}
}
async function deleteRec(key){await delAudio(key);toast('تم حذف التسجيل');updateRecStatus(key)}
function recordingStatus(key){const target=[...app.querySelectorAll('[data-rec-key]')].find(x=>x.dataset.recKey===key);return target?.matches('[data-rec-status]')?target:target?.querySelector('[data-rec-status]');}
async function updateRecStatus(key){const el=recordingStatus(key);if(!el)return;try{let r=await getAudioRecord(key);if(!el.isConnected)return;el.textContent=r?'✅ يوجد تسجيل محفوظ — استمع إليه من «تشغيل تسجيلي»':'لا يوجد تسجيل محفوظ بعد';}catch(e){el.textContent='جاهز للتسجيل'}}

function home(){layout(`<div class="topbar"><button class="pill" onclick="parentPanel()">👨‍👩‍👧 الوالدان</button><button class="iconBtn" onclick="parentPanel()">⚙️</button></div><section class="hero"><div class="heroContent"><div><div class="logo">عالم <b>بدر</b></div><div class="subtitle">نتعلم ونلعب معاً</div></div><div class="badrBig"><span class="heroWave">👋</span></div></div></section>${resumeCard()}<div class="sectionTitle">⭐ أقسام تعليمية مبهرة</div><div class="grid"><button class="tile" onclick="listPage('animals','الحيوانات','🐾')"><div class="emoji">🦁</div><b>الحيوانات</b><span>صور وأصوات</span></button><button class="tile" onclick="listPage('food','الفواكه والخضروات','🍎')"><div class="emoji">🍎</div><b>الفواكه والخضروات</b><span>عربي وإنجليزي</span></button><button class="tile" onclick="listPage('transport','وسائل النقل','🚗')"><div class="emoji">🚗</div><b>وسائل النقل</b><span>مركبات جميلة</span></button><button class="tile" onclick="listPage('colors','الألوان','🎨')"><div class="emoji">🎨</div><b>الألوان</b><span>تعلم باللمس</span></button><button class="tile" onclick="listPage('shapes','الأشكال','🔺')"><div class="emoji">🔺</div><b>الأشكال</b><span>دائرة ومربع</span></button><button class="tile" onclick="listPage('arabic','الحروف العربية','🔤')"><div class="emoji">أ ب</div><b>الحروف العربية</b><span>نطق وتسجيل</span></button><button class="tile" onclick="listPage('english','الحروف الإنجليزية','🔠')"><div class="emoji">A B</div><b>English Letters</b><span>Pronunciation</span></button><button class="tile" onclick="numbersPage()"><div class="emoji">123</div><b>الأرقام</b><span>0 إلى 20</span></button></div><div class="sectionTitle">🎮 ألعاب تعليمية ممتعة</div><div class="grid">${gameTiles()}</div>`,'home')}
function gameTiles(){return [['quizPic','ترتيب الحروف','🧩'],['countGame','الأرقام والعد','🎈'],['englishPic','التركيب والصور','🍎'],['bubbleLetters','اختر الحرف الصحيح','🐱'],['memoryGame','لعبة الذاكرة','🧠'],['quizSound','من أنا؟','🐻'],['colorGame','فقاعات الحروف','🎈'],['shapeGame','متاهة الحيوانات','🐰']].map(g=>`<button class="tile gameTile" onclick="${g[0]}()"><div class="emoji">${g[2]}</div><b>${g[1]}</b><span>اضغط وابدأ</span></button>`).join('')}
function listPage(kind,title,icon){let arr=data[kind];layout(`<div class="row space"><button class="back" onclick="home()">الرئيسية</button><span class="chip">${icon} ${title}</span></div><div class="grid">${arr.map((x,i)=>`<button class="tile" onclick="detail('${kind}',${i})"><div class="emoji">${x[1]}</div><b>${x[2]}</b><span>${x[3]||x[2]}</span></button>`).join('')}</div>`,'home')}
function detail(kind,i){let x=data[kind][i], key=audioKey(kind,x[0]||i,'ar');let animalBtn=(kind==='animals'&&x[4])?`<button class="btn sun" onclick="playAnimal('${x[4]}')">🐾 صوت الحيوان</button>`:'';layout(`<div class="row space"><button class="back" onclick="listPage('${kind}','${kind==='animals'?'الحيوانات':kind==='food'?'الفواكه والخضروات':kind==='transport'?'وسائل النقل':kind==='colors'?'الألوان':kind==='shapes'?'الأشكال':kind==='arabic'?'الحروف العربية':'الحروف الإنجليزية'}','')">رجوع</button><span class="chip">🐻 بدر معك</span></div><div class="wordAr">${x[2]}</div><div class="wordEn">${x[3]||''}</div><div class="scene"><div class="mainEmoji">${x[1]}</div></div><div class="card"><div class="infoBox">${x[5]||`اضغط على النطق، أو سجّل صوتك العربي ليصبح التطبيق بصوت بشري.`}</div><div class="actions"><button class="btn green" onclick="playRecordedOrSpeak('${key}','${x[2]}')">${humanRecordingPath(key)?"🔊 استمع إلى التسجيل البشري":"🔊 نطق عربي"}</button><button class="btn" onclick="speak('${x[3]||x[2]}','en-US')">🔊 English</button>${animalBtn}</div>${lessonAudioControls()}</div><div class="card recordPanel" data-rec-key="${key}"><h3 class="center">🎙️ تسجيل صوتك بالعربي</h3><p class="center">اضغط تسجيل وقل: "${x[2]}"</p><p class="center muted" data-rec-status>جاري فحص التسجيل...</p><div class="actions"><button class="btn pink" onclick="startRec('${key}')">🎙️ تسجيل</button><button class="btn sun" onclick="stopRec()">⏹️ إيقاف</button><button class="btn green" onclick="playRec('${key}')">▶️ تشغيل تسجيلي</button><button class="btn danger" onclick="deleteRec('${key}')">🗑️ حذف</button></div><div class="wavebar"></div></div><div class="thumbs">${data[kind].slice(0,10).map((t,j)=>`<button class="thumb" onclick="detail('${kind}',${j})">${t[1]}</button>`).join('')}</div>`,'home')}
function numbersPage(){let arr=Array.from({length:21},(_,i)=>['num'+i,String(i),String(i),String(i)]);data.numbers=arr;listPage('numbers','الأرقام','🔢')}
const libraryFilters=[['all','كل القصص'],['continue','أتابعها'],['human','صوت بشري'],['done','أنهيتها']];
let storyFilter='all';
function storyBookmark(i){
 const page=state.storyPages[i];
 return Number.isInteger(page)&&page>=0&&page<stories[i][2].length?page:null;
}
function storiesPage(filter=storyFilter,focus=false){
 storyFilter=libraryFilters.some(([key])=>key===filter)?filter:'all';
 const entries=stories.map((s,i)=>({s,i,page:storyBookmark(i),done:Boolean(state.stories[i]),human:Boolean(humanRecordingPath(audioKey('story'+i,0,'ar')))}));
 const filtered=entries.filter(x=>storyFilter==='all'||(storyFilter==='continue'&&x.page!==null)||(storyFilter==='human'&&x.human)||(storyFilter==='done'&&x.done));
 layout(`<div class="row space"><button class="back" onclick="home()">الرئيسية</button><span class="chip">📖 مكتبة القصص</span></div>
 <h2 class="title">أيّ قصة نقرأ؟</h2>
 <div class="story-filters" role="group" aria-label="تصفية القصص">${libraryFilters.map(([id,label])=>`<button type="button" class="btn ${storyFilter===id?'':'alt'}" onclick="storiesPage('${id}',true)" data-story-filter="${id}" aria-pressed="${storyFilter===id}">${label}</button>`).join('')}</div>
 <p class="muted" role="status">${filtered.length? `${filtered.length} قصة` : storyFilter==='continue'?'ابدأ قصة لتتابعها هنا.':'لم تنه قصة بعد.'}</p>
 <div class="grid">${filtered.map(({s,i,page,done,human})=>`<button type="button" class="tile" data-story-id="${i}" onclick="story(${i},${page??0})"><div class="emoji">${s[1]}</div><b>${s[0]}</b><span>${page!==null?`الصفحة ${page+1} من ${s[2].length}`:done?'مكتملة ✓':`${s[2].length} صفحات`}${human?' · صوت بشري':''}</span></button>`).join('')}</div>`,'stories');
 if(focus)app.querySelector(`[data-story-filter="${storyFilter}"]`)?.focus({preventScroll:true});
}
function story(i,p){let s=stories[i];if(!s||!Number.isInteger(p)||p<0||p>=s[2].length)return;state.storyResume={story:i,page:p};state.storyPages[i]=p;save();let pages=s[2], pct=Math.round((p+1)/pages.length*100), key=audioKey('story'+i,p,'ar');layout(`<div class="row space"><button class="back" onclick="storiesPage()">القصص</button><span class="chip">${p+1}/${pages.length}</span></div><div class="card"><div class="progress"><i style="width:${pct}%"></i></div><h2 class="title">${s[0]}</h2><div class="scene"><div class="mainEmoji">${s[1]}</div></div><p class="storyText">${pages[p]}</p>${i===30 ? `<p class="center muted">قراءة مشاعل مهنا · <a href="https://global-asp.github.io/storybooks-arabic/stories/ar/0327/" target="_blank" rel="noopener noreferrer">المصدر</a> · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a></p>` : ""}<p class="center muted" data-rec-status data-rec-key="${key}">جاري فحص التسجيل...</p><div class="actions"><button class="btn green" onclick="playRecordedOrSpeak('${key}','${pages[p]}')">${humanRecordingPath(key)?"🔊 استمع إلى القراءة البشرية":"🔊 اسمع الصفحة"}</button><button class="btn pink" onclick="startRec('${key}')">🎙️ سجل الصفحة</button><button class="btn sun" onclick="stopRec()">⏹️ إيقاف</button><button class="btn alt" onclick="playRec('${key}')">▶️ تسجيلي</button>${p>0?`<button class="btn alt" onclick="story(${i},${p-1})">السابق</button>`:''}${p<pages.length-1?`<button class="btn" onclick="story(${i},${p+1})">التالي</button>`:`<button class="btn sun" onclick="finishStory(${i})">أنهيت القصة ⭐</button>`}</div>${lessonAudioControls()}</div>`,'stories')}
function finishStory(i){if(!state.stories[i]){state.stories[i]=1;state.stars+=2}if(state.storyResume?.story===i)state.storyResume=null;delete state.storyPages[i];save();toast('رائع! أنهيت القصة');storiesPage()}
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
function parentPanel(){layout(`<div class="row space"><button class="back" onclick="home()">الرئيسية</button><span class="chip">👨‍👩‍👧 الوالدان</span></div><div class="card"><h2 class="title">إعدادات مهمة</h2><button type="button" class="btn" data-explapp-reminder data-reminder-title="وقت القراءة في عالم بدر">تذكير بالتقويم أو المنبّه</button><p class="muted">الحروف العربية وقصة «لنعدّ الحيوانات» متاحة بتسجيل بشري. تسجيلاتك الشخصية تبقى على جهازك. في الدروس ذات الصوت البشري، استمع إليها من زر «تشغيل تسجيلي»؛ أما الدروس الأخرى فتستخدم التسجيل الشخصي عند توفره.</p><p class="muted">تسجيل الحروف: <a href="https://commons.wikimedia.org/wiki/Special:ListFiles/Ruaa_GHAREEB" target="_blank" rel="noopener noreferrer">رؤى غريب</a> · <a href="https://amalkit.com/arabic-alphabet" target="_blank" rel="noopener noreferrer">تحرير AmalKit</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></p><button class="btn" onclick="speak('مرحباً يا صديقي، أنا بدر الدب. أحسنت يا بطل','ar-JO')">اختبار نطق الجهاز</button><p class="muted">الصورة المبهرة في الصفحة الرئيسية موجودة داخل: ../assets/images/showcase.png</p></div>`,'home')}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});home();
