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
// Keep legacy identifiers and record keys stable; these are teaching/spoken labels only.
const learningSections = {
  animals:['الحيوانات','🐾'], food:['الفواكه والخضروات','🍎'], transport:['وسائل النقل','🚗'],
  colors:['الألوان','🎨'], shapes:['الأشكال','🔺'], arabic:['الحروف العربية','🔤'],
  english:['الحروف الإنجليزية','🔠'], numbers:['الأرقام','🔢']
};
const arabicLetterNames = [
  ['ألف','أَلِف','أَسَد'], ['باء','بَاء','بَطَّة'], ['تاء','تَاء','تَمْر'], ['ثاء','ثَاء','ثَعْلَب'],
  ['جيم','جِيم','جَمَل'], ['حاء','حَاء','حِصَان'], ['خاء','خَاء','خُبْز'], ['دال','دَال','دَجَاجَة'],
  ['ذال','ذَال','ذُرَة'], ['راء','رَاء','رُمَّان'], ['زاي','زَاي','زَرَافَة'], ['سين','سِين','سَفِينَة'],
  ['شين','شِين','شَجَرَة'], ['صاد','صَاد','صُنْدُوق'], ['ضاد','ضَاد','ضِفْدَع'], ['طاء','طَاء','طَائِرَة'],
  ['ظاء','ظَاء','ظِلّ'], ['عين','عَيْن','عِنَب'], ['غين','غَيْن','غَزَال'], ['فاء','فَاء','فِيل'],
  ['قاف','قَاف','قِطَار'], ['كاف','كَاف','كُرَة'], ['لام','لَام','لَيْمُون'], ['ميم','مِيم','مَوْز'],
  ['نون','نُون','نَجْمَة'], ['هاء','هَاء','هِلَال'], ['واو','وَاو','وَرْدَة'], ['ياء','يَاء','يَد']
];
const numbersAr = ['صِفْر','وَاحِد','اِثْنَان','ثَلَاثَة','أَرْبَعَة','خَمْسَة','سِتَّة','سَبْعَة','ثَمَانِيَة','تِسْعَة','عَشَرَة','أَحَدَ عَشَر','اِثْنَا عَشَر','ثَلَاثَةَ عَشَر','أَرْبَعَةَ عَشَر','خَمْسَةَ عَشَر','سِتَّةَ عَشَر','سَبْعَةَ عَشَر','ثَمَانِيَةَ عَشَر','تِسْعَةَ عَشَر','عِشْرُون'];
const numbersEn = ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'];
data.numbers = numbersAr.map((_, i) => ['num'+i, String(i), String(i), numbersEn[i]]);
const arabicSpokenWords = {
  animals:['أَسَد','نَمِر','فِيل','زَرَافَة','قِرْد','دُبّ','أَرْنَب','ثَعْلَب','حِصَان','بَقَرَة','خَرُوف','مَاعِز','جَمَل','كَلْب','قِطَّة','دَجَاجَة','بَطَّة','سَمَكَة','سُلَحْفَاة','دُولْفِين'],
  food:['تُفَّاحَة','مَوْز','بُرْتُقَال','عِنَب','فَرَاوْلَة','بِطِّيخ','كَرَز','مَانْجُو','لَيْمُون','رُمَّان','طَمَاطِم','خِيَار','جَزَر','بَطَاطَا','بَصَل','ذُرَة','خَسّ','فُلْفُل','بَازِلَّاء','بْرُوكُلِي'],
  transport:['سَيَّارَة','حَافِلَة','شَاحِنَة','قِطَار','طَائِرَة','مِرْوَحِيَّة','سَفِينَة','قَارِب','دَرَّاجَة','دَرَّاجَة نَارِيَّة','سَيَّارَة شُرْطَة','سَيَّارَة إِسْعَاف','سَيَّارَة إِطْفَاء','جَرَّار','حَفَّارَة','مِتْرُو','تْرَام','صَارُوخ','مِنْطَاد','مَرْكَبَة فَضَائِيَّة'],
  colors:['أَحْمَر','أَزْرَق','أَخْضَر','أَصْفَر','بُرْتُقَالِيّ','بَنَفْسَجِيّ','أَسْوَد','أَبْيَض','بُنِّيّ','وَرْدِيّ'],
  shapes:['دَائِرَة','مُرَبَّع','مُثَلَّث','مُسْتَطِيل','نَجْمَة','قَلْب','شَكْل بَيْضَاوِيّ','مُعَيَّن','هِلَال','خُمَاسِيُّ الأَضْلَاع']
};

function learningCard(kind, i) {
  const x = data[kind]?.[i];
  if (!x || !learningSections[kind]) return null;
  const [title, backIcon] = learningSections[kind];
  const base = { keyId:x[0], title, backIcon, icon:x[1], ar:x[2], en:x[3], note:x[5]||'', soundFile:x[4]||'' };
  if (kind === 'arabic') {
    const [ar, arSpeech, example] = arabicLetterNames[i];
    return { ...base, icon:i === 25 ? 'ه' : x[1], ar, arSpeech, en:'', enSpeech:'',
      note:'اقرأ اسم الحرف، ثم لاحظه في كلمة: '+example };
  }
  if (kind === 'english') {
    return { ...base, icon:x[1]+' '+x[1].toLowerCase(), ar:'', en:'حرف كبير وحرف صغير',
      arSpeech:'', enSpeech:'Letter '+x[1], note:'للحرف شكل كبير وشكل صغير، والاسم نفسه في الحالتين.' };
  }
  if (kind === 'numbers') {
    return { ...base, ar:numbersAr[i], arSpeech:numbersAr[i], enSpeech:numbersEn[i],
      note:'تعرّف إلى الرقم واسمع اسمه بالعربية والإنجليزية.' };
  }
  if (kind === 'colors' || kind === 'shapes') {
    return { ...base, icon:x[0], ar:x[1], en:x[2], arSpeech:arabicSpokenWords[kind][i], enSpeech:x[2] };
  }
  return { ...base, arSpeech:arabicSpokenWords[kind]?.[i] ?? x[2], enSpeech:x[3] };
}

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
const audioMessages={
  idle:'', starting:'جاري تشغيل الصوت…', device:'🔊 صوت الجهاز', recording:'▶ تشغيل تسجيلك', animal:'🐾 تشغيل صوت الحيوان',
  loadingVoices:'لم تظهر أصوات الجهاز. اضغط مجددًا، أو نزّل صوتًا عبر إعدادات النطق على جهازك.',
  arVoiceMissing:'لا يوجد صوت عربي محلي. نزّل صوتًا عربيًا من إعدادات النطق، أو استخدم تسجيلك.',
  enVoiceMissing:'لا يوجد صوت إنجليزي محلي. نزّل صوتًا إنجليزيًا من إعدادات النطق.',
  speechUnsupported:'متصفحك لا يدعم نطق النص. استخدم التسجيل إن توفر.',
  speechError:'تعذر تشغيل صوت الجهاز. جرّب الضغط مرة أخرى.',
  animalError:'تعذر تشغيل هذا المقطع.',
  recordingError:'تعذر تشغيل تسجيلك. اضغط «استمع» مرة أخرى لاستخدام صوت الجهاز.',
  recordingOnlyError:'تعذر تشغيل تسجيلك المحفوظ. لم يُحذف التسجيل.',
  readingRecording:'جاري فحص التسجيل. اضغط مرة أخرى بعد اكتمال الفحص.',
  noRecording:'لا يوجد تسجيل محفوظ بعد.',
  readingError:'لا يمكن الوصول إلى تسجيلك الآن. اضغط مرة أخرى لتجربة صوت الجهاز.',
  recordingBusy:'أنهِ التسجيل أولًا لتشغيل الصوت.'
};
function audioStatus(code,active){
  const status=$('[data-audio-status]'), stop=$('[data-audio-stop]');
  const message=audioMessages[code]||'';
  if(status)status.textContent=message;
  if(stop)stop.hidden=!active;
  $('.badr-audio-controls')?.classList.toggle('has-message',Boolean(message));
}
const player=window.BadrAudio?.createPlayer({
  synthesis:window.speechSynthesis,Utterance:window.SpeechSynthesisUtterance,
  audio:src=>new Audio(src),urlFor:blob=>URL.createObjectURL(blob),revoke:url=>URL.revokeObjectURL(url),
  schedule:(fn,ms)=>setTimeout(fn,ms),unschedule:id=>clearTimeout(id),status:audioStatus
});
const AUDIO_PREF='badr-kids-audio-rate-v1';
function slowAudio(){try{return localStorage.getItem(AUDIO_PREF)==='slow'}catch{return false}}
function setSlowAudio(enabled){try{localStorage.setItem(AUDIO_PREF,enabled?'slow':'normal')}catch{toast('تعذر حفظ إعداد السرعة')}}
function speak(text,lang='ar-JO'){
  if(!audioCanPlay())return;
  if(player)player.speak(text,lang,slowAudio());
  else audioStatus('speechUnsupported',false);
}
function stopPlayback(){player?.stop()}
function playAnimal(file){if(/^[a-z]+\.mp3$/.test(file)&&audioCanPlay())player?.media({src:'assets/audio/animals/'+file},'animal')}
function audioCanPlay(){
  if(document.hidden)return false;
  if(recordingSession){audioStatus('recordingBusy',false);return false}
  return true;
}
function layout(html,active='home'){
  stopPlayback();
  abandonRecording();
  visibleRecording=null;
  const audioControls='<div class="center badr-audio-controls"><p class="muted" data-audio-status role="status" aria-live="polite"></p><button class="btn alt" type="button" data-audio-stop hidden onclick="stopPlayback()">⏹ إيقاف التشغيل</button></div>';
  app.innerHTML=`<main class="wrap">${html}${audioControls}</main>${nav(active)}`;
  window.scrollTo?.(0,0);
  const target=$('[data-rec-key]');
  if(target?.dataset?.recKey)updateRecStatus(target.dataset.recKey);
}
document.addEventListener?.('visibilitychange',()=>{if(document.hidden){stopPlayback();abandonRecording()}});
window.addEventListener?.('pagehide',()=>{stopPlayback();abandonRecording()});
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
let recordingSession=null, savingSession=null, visibleRecording=null;
function secureAudioOk(){return location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'}
function releaseTracks(stream){stream?.getTracks().forEach(track=>track.stop())}
function abandonRecording(){
  const session=recordingSession;
  if(!session)return;
  recordingSession=null;
  clearInterval(session.timer);
  if(session.recorder&&session.recorder.state!=='inactive')session.recorder.stop();
  releaseTracks(session.stream);
  if(!document.hidden)restoreRecordingLabel();
}
async function startRec(key){
  if(recordingSession||savingSession){toast('أنهِ التسجيل الحالي وانتظر حفظه أولًا');return}
  if(!secureAudioOk()){toast('التسجيل يحتاج فتح التطبيق من رابط HTTPS وليس كملف عادي');return}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('المتصفح لا يدعم تسجيل الصوت هنا');return}
  stopPlayback();
  const session={key,chunks:[]};
  recordingSession=session;
  try{
    session.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    if(recordingSession!==session||document.hidden){releaseTracks(session.stream);return}
    const mime=bestMime();
    const recorder=session.recorder=new MediaRecorder(session.stream,mime?{mimeType:mime}:undefined);
    recorder.ondataavailable=event=>{if(event.data?.size)session.chunks.push(event.data)};
    recorder.onerror=()=>{if(recordingSession===session){abandonRecording();toast('حدث خطأ أثناء التسجيل')}};
    recorder.onstop=async()=>{
      clearInterval(session.timer);
      releaseTracks(session.stream);
      if(!session.save)return;
      try{
        const type=recorder.mimeType||mime||session.chunks[0]?.type||'audio/mp4';
        const blob=new Blob(session.chunks,{type});
        if(blob.size<800){restoreRecordingLabel();toast('التسجيل قصير جدًا أو فارغ');return}
        await putAudio(key,{blob,type,createdAt:Date.now(),size:blob.size});
        if(visibleRecording?.key===key)updateRecStatus(key);
        toast('تم حفظ تسجيلك ✅');
      }catch{restoreRecordingLabel();toast('تعذر حفظ التسجيل على الجهاز')}
      finally{if(savingSession===session)savingSession=null}
    };
    recorder.start(250);
    const started=Date.now();
    toast('بدأ التسجيل… قل العبارة ثم اضغط إيقاف التسجيل');
    session.timer=setInterval(()=>{
      const el=$('[data-rec-status]');
      if(el&&visibleRecording?.key===key)el.textContent='🔴 جاري التسجيل: '+Math.max(1,Math.round((Date.now()-started)/1000))+' ث';
    },500);
  }catch(error){
    if(recordingSession!==session)return;
    abandonRecording();
    toast(error?.name==='NotAllowedError'?'اسمح للميكروفون من إعدادات المتصفح':'تعذر تشغيل الميكروفون');
  }
}
function stopRec(){
  const session=recordingSession;
  if(!session?.recorder||session.recorder.state!=='recording'){toast('لا يوجد تسجيل شغّال');return}
  session.save=true;
  recordingSession=null;
  savingSession=session;
  clearInterval(session.timer);
  session.recorder.stop();
  toast('جاري حفظ التسجيل…');
}
function restoreRecordingLabel(){
  const record=visibleRecording, el=$('[data-rec-status]');
  if(!record||!el)return;
  el.textContent=record.status==='ready'?'✅ يوجد تسجيل محفوظ على جهازك':record.status==='loading'?'جاري فحص التسجيل…':record.status==='error'?'تعذر فحص التسجيل':'لا يوجد تسجيل محفوظ بعد';
}
async function updateRecStatus(key){
  const record=visibleRecording={key,status:'loading',failed:false};
  restoreRecordingLabel();
  try{
    record.blob=await getAudio(key);
    record.status=record.blob?.size?'ready':'empty';
  }catch{record.status='error'}
  if(visibleRecording===record&&recordingSession?.key!==key)restoreRecordingLabel();
}
function playRecordedOrSpeak(key,text){
  if(!audioCanPlay())return;
  const record=visibleRecording;
  if(record?.key!==key||record.status==='loading'){
    stopPlayback();audioStatus('readingRecording',false);return;
  }
  if(record.status==='ready'&&!record.failed){
    player?.media({blob:record.blob},'recording',()=>{record.failed=true});
  }else if(record.status==='error'&&!record.failed){
    record.failed=true;
    stopPlayback();audioStatus('readingError',false);
  }else speak(text,'ar-JO');
}
function playRec(key){
  if(!audioCanPlay())return;
  const record=visibleRecording;
  if(record?.key!==key||record.status==='loading'){
    stopPlayback();audioStatus('readingRecording',false);return;
  }
  if(record.status==='ready'){
    player?.media({blob:record.blob},'recording',()=>audioStatus('recordingOnlyError',false));
  }else{
    stopPlayback();audioStatus(record.status==='error'?'recordingOnlyError':'noRecording',false);
  }
}
async function deleteRec(key){
  if(recordingSession||savingSession){toast('أنهِ التسجيل وانتظر حفظه أولًا');return}
  try{
    stopPlayback();await delAudio(key);
    if(visibleRecording?.key===key)updateRecStatus(key);
    toast('تم حذف التسجيل');
  }catch{toast('تعذر حذف التسجيل')}
}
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
function gameTiles() {
  const games = [
    ['quizPic','اعثر على الصورة','🧩'], ['countGame','عُدّ الأشياء','🎈'],
    ['englishPic','الكلمة الإنجليزية','🍎'], ['bubbleLetters','اختر الحرف','🐱'],
    ['memoryGame','لعبة الذاكرة','🧠'], ['quizSound','استمع واختر','🐻'],
    ['colorGame','اختر اللون','🎨'], ['shapeGame','اختر الشكل','🔺']
  ];
  return games.map(([action,label,icon])=>`<button class="tile gameTile" onclick="${action}()"><div class="emoji" aria-hidden="true">${icon}</div><b>${label}</b></button>`).join('');
}

function listPage(kind) {
  const section = learningSections[kind];
  if (!section) return home();
  const [title, icon] = section;
  layout(`<div class="row space"><button class="back" onclick="home()">الرئيسية</button><span class="chip">${icon} ${title}</span></div>
    <div class="grid">${data[kind].map((_,i)=>{
      const card=learningCard(kind,i);
      const english=kind==='english';
      return `<button class="tile" onclick="detail('${kind}',${i})">
        <div class="emoji" ${english ? 'dir="ltr" lang="en"' : 'aria-hidden="true"'}>${card.icon}</div>
        ${card.ar ? `<b>${card.ar}</b>` : ''}
        ${card.en ? `<span ${english ? '' : 'dir="ltr" lang="en"'}>${card.en}</span>` : ''}
      </button>`;
    }).join('')}</div>`,'home');
}

function detail(kind, i) {
  const card = learningCard(kind,i);
  if (!card) return listPage(kind);
  const key = audioKey(kind, card.keyId, 'ar');
  const english = kind === 'english';
  const soundButton = card.soundFile ? `<button class="btn sun" onclick="playAnimal('${card.soundFile}')">🐾 اسمع صوت الحيوان</button>` : '';
  const say = english ? 'انطق اسم الحرف بالإنجليزية.' : `قُل: «${card.arSpeech}».`;
  layout(`<div class="row space"><button class="back" onclick="listPage('${kind}')">رجوع</button><span class="chip">${card.backIcon} ${card.title}</span></div>
    <h1 class="wordAr"${english ? ' dir="ltr" lang="en"' : ''}>${english ? card.icon : card.ar}</h1>
    ${card.en ? `<div class="wordEn"${english ? ' dir="rtl"' : ' lang="en"'}>${card.en}</div>` : ''}
    <div class="scene" aria-hidden="true"><div class="mainEmoji"${english ? ' dir="ltr"' : ''}>${card.icon}</div></div>
    <div class="card">
      ${card.note ? `<div class="infoBox">${card.note}</div>` : ''}
      <div class="actions">
        ${card.arSpeech ? `<button class="btn green" onclick="playRecordedOrSpeak('${key}','${card.arSpeech}')">🔊 اسمع بالعربية</button>` : ''}
        ${card.enSpeech ? `<button class="btn" onclick="speak('${card.enSpeech}','en-US')">🔊 اسمع بالإنجليزية</button>` : ''}
        ${soundButton}
      </div>
    </div>
    <div class="card recordPanel" data-rec-key="${key}">
      <h2 class="center">🎙️ سجّل بصوتك</h2><p class="center">${say}</p>
      <p class="center muted" data-rec-status>جارٍ البحث عن تسجيل محفوظ...</p>
      <div class="actions">
        <button class="btn pink" onclick="startRec('${key}')">🎙️ سجّل</button>
        <button class="btn sun" onclick="stopRec()">⏹️ أوقف التسجيل</button>
        <button class="btn green" onclick="playRec('${key}')">▶️ استمع إلى تسجيلي</button>
        <button class="btn danger" onclick="deleteRec('${key}')">🗑️ احذف التسجيل</button>
      </div><div class="wavebar"></div>
    </div>
    <div class="thumbs">${data[kind].slice(0,10).map((_,j)=>{
      const thumb=learningCard(kind,j);
      return `<button class="thumb" aria-label="${thumb.ar || thumb.icon}" onclick="detail('${kind}',${j})">${english ? thumb.icon[0] : thumb.icon}</button>`;
    }).join('')}</div>`,'home');
}
function numbersPage() { listPage('numbers'); }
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
function story(i,p){if(!validStoryPage(i,p))return storiesPage();saveStoryBookmark(i,p);let s=stories[i], pages=s[2], pct=Math.round((p+1)/pages.length*100), key=audioKey('story'+i,p,'ar');layout(`<div class="row space"><button class="back" onclick="storiesPage()">القصص</button><span class="chip" aria-label="الصفحة ${p+1} من ${pages.length}"><bdi>${p+1}/${pages.length}</bdi></span></div><div class="card"><div class="progress" role="progressbar" aria-label="تقدّم القصة" aria-valuemin="0" aria-valuemax="${pages.length}" aria-valuenow="${p+1}"><i style="width:${pct}%"></i></div><h2 class="title">${s[0]}</h2><div class="scene"><div class="mainEmoji">${s[1]}</div></div><p class="storyText">${pages[p]}</p><p class="center muted" data-rec-status data-rec-key="${key}">جاري فحص التسجيل...</p><div class="actions"><button class="btn green" onclick="playRecordedOrSpeak('${key}','${pages[p]}')">🔊 اسمع الصفحة</button><button class="btn pink" onclick="startRec('${key}')">🎙️ سجل الصفحة</button><button class="btn sun" onclick="stopRec()">⏹️ إيقاف التسجيل</button><button class="btn alt" onclick="playRec('${key}')">▶️ تسجيلي</button>${p>0?`<button class="btn alt" onclick="story(${i},${p-1})">السابق</button>`:''}${p<pages.length-1?`<button class="btn" onclick="story(${i},${p+1})">التالي</button>`:`<button class="btn sun" onclick="finishStory(${i})">أنهيت القصة ⭐</button>`}</div></div>`,'stories')}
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
function quizSound(){
  const unique=new Map();
  for(const animal of data.animals){
    if(animal[4]&&!unique.has(animal[4]))unique.set(animal[4],animal);
  }
  const clips=[...unique.values()];
  const ans=pick(clips), opts=shuffle([ans,...shuffle(clips.filter(x=>x!==ans)).slice(0,3)]);
  layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title">🐾 اسمع واختر الحيوان</h2><div class="card center"><button class="btn sun" onclick="playAnimal('${ans[4]}')">🔊 استمع إلى المقطع</button>${opts.map(o=>`<button class="btn qopt" onclick="check(this,${o===ans},'quizSound')"><span style="font-size:54px">${o[1]}</span><br>${o[2]}</button>`).join('')}</div>`,'games')
}
function countGame(){let n=1+Math.floor(Math.random()*10),e=pick(['🍎','⭐','🐻','🚗','🍌']),opts=shuffle([n,n+1,Math.max(1,n-1),n+2].filter((v,i,a)=>a.indexOf(v)===i));layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title">🔢 كم العدد؟</h2><div class="card center"><div style="font-size:42px;line-height:1.35">${e.repeat(n)}</div>${opts.map(o=>`<button class="btn qopt" onclick="check(this,${o===n},'countGame')">${o}</button>`).join('')}</div>`,'games')}
function bubbleLetters(){let letters=[...data.arabic.map(x=>x[1]),...data.english.map(x=>x[1])],ans=pick(letters),opts=shuffle([ans,...shuffle(letters.filter(x=>x!==ans)).slice(0,5)]);layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title">🎈 اضغط على حرف: ${ans}</h2><div class="grid">${opts.map(o=>`<button class="tile" onclick="check(this,'${o}'==='${ans}','bubbleLetters')"><div style="font-size:60px;font-weight:1000">${o}</div></button>`).join('')}</div>`,'games')}
function englishPic(){let ans=pick(pool()),opts=shuffle([ans,...shuffle(pool().filter(x=>x!==ans)).slice(0,3)]);layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title" style="direction:ltr">🇬🇧 ${ans[3]}</h2><div class="card center"><button class="btn green" onclick="speak('${ans[3]}','en-US')">🔊 English</button>${opts.map(o=>`<button class="btn qopt" onclick="check(this,${o===ans},'englishPic')"><span style="font-size:54px">${o[1]}</span><br>${o[2]}</button>`).join('')}</div>`,'games')}
function colorGame(){let ans=pick(data.colors),opts=shuffle([ans,...shuffle(data.colors.filter(x=>x!==ans)).slice(0,3)]);layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title">🎨 أين لون ${ans[1]}؟</h2><div class="card center">${opts.map(o=>`<button class="btn qopt" onclick="check(this,${o===ans},'colorGame')"><span style="font-size:64px">${o[0]}</span><br>${o[1]}</button>`).join('')}</div>`,'games')}
function shapeGame(){let ans=pick(data.shapes),opts=shuffle([ans,...shuffle(data.shapes.filter(x=>x!==ans)).slice(0,3)]);layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button></div><h2 class="title">🔺 أين شكل ${ans[1]}؟</h2><div class="card center">${opts.map(o=>`<button class="btn qopt" onclick="check(this,${o===ans},'shapeGame')"><span style="font-size:64px">${o[0]}</span><br>${o[1]}</button>`).join('')}</div>`,'games')}
let mf=null,ml=false,found=0;function memoryGame(){let base=shuffle(pool()).slice(0,4),cards=shuffle([...base,...base]);mf=null;ml=false;found=0;layout(`<div class="row space"><button class="back" onclick="games()">الألعاب</button><button class="btn small" onclick="memoryGame()">خلط جديد</button></div><h2 class="title">🧠 ذاكرة الصور</h2><div class="memoryGrid">${cards.map(c=>`<button class="mem" data-k="${c[2]}" data-e="${c[1]}" onclick="memClick(this)">❔</button>`).join('')}</div>`,'games')}
function memClick(b){if(ml||b.classList.contains('done')||b===mf)return;b.textContent=b.dataset.e;if(!mf){mf=b;return}ml=true;if(mf.dataset.k===b.dataset.k){b.classList.add('done');mf.classList.add('done');mf=null;ml=false;found++;if(found>=4){state.stars+=2;state.games++;save();toast('فزت في الذاكرة ⭐')}}else setTimeout(()=>{b.textContent='❔';mf.textContent='❔';mf=null;ml=false},650)}
function achievements(){let learned=Object.keys(state.learned).length,st=Object.keys(state.stories).length;layout(`<h2 class="title">⭐ إنجازاتي</h2><div class="grid"><div class="card center"><div class="stars">${state.stars}</div><b>نجمة</b></div><div class="card center"><div class="stars">${learned}</div><b>عنصر تعلمته</b></div><div class="card center"><div class="stars">${st}</div><b>قصة مكتملة</b></div><div class="card center"><div class="stars">${state.games}</div><b>إجابة صحيحة</b></div></div><div class="card center"><div class="badrBig" style="margin:auto;width:150px"></div><p class="muted"><b>بدر فخور بك جداً!</b></p><button class="btn" onclick="speak('بدر فخور بك، أحسنت يا بطل','ar-JO')">🔊 اسمع بدر</button></div>`,'ach')}
function parentPanel(){
  layout(`<div class="row space"><button class="back" onclick="home()">الرئيسية</button><span class="chip">👨‍👩‍👧 الوالدان</span></div><div class="card"><h2 class="title">إعدادات الصوت</h2><p class="muted">يستخدم بدر أصوات النطق المحفوظة على جهازك. وللقصص والكلمات العربية، يشغّل تسجيلك أولًا إذا كان محفوظًا.</p><div class="actions"><button class="btn" onclick="speak('مَرْحَبًا يا صَديقي. أَنا بَدْرُ الدُّبُّ. أَحْسَنْتَ!','ar-JO')">اختبار الصوت العربي</button><button class="btn alt" onclick="speak('Hello! I am Badr the bear. Well done!','en-US')">اختبار الصوت الإنجليزي</button></div><label class="btn alt"><input type="checkbox" ${slowAudio()?'checked':''} onchange="setSlowAudio(this.checked)"> نطق أبطأ وأوضح</label><p class="muted">يُبطئ هذا الخيار نطق الجهاز فقط. التسجيلات تبقى بسرعة تسجيلها الأصلية.</p><p><a class="badr-audio-credit" href="./assets/audio/animals/CREDITS.html">مصادر أصوات الحيوانات</a></p></div>`,'home')
}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});home();
