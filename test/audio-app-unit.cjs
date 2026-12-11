const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');

function app() {
  const values = new Map(), elements = new Map(), pageEvents = new Map(), documentEvents = new Map();
  const root = {html:'', get innerHTML(){return this.html;}, set innerHTML(html){
    this.html = html;
    elements.delete('[data-rec-key]');
    elements.delete('[data-rec-status]');
    elements.delete('[data-audio-status]');
    elements.delete('[data-audio-stop]');
    const match = html.match(/data-rec-key="([^"]+)"/);
    if (match) {
      elements.set('[data-rec-key]',{dataset:{recKey: match[1]}});
      elements.set('[data-rec-status]',{textContent:''});
    }
    if (html.includes('data-audio-status')) {
      elements.set('[data-audio-status]',{textContent:''});
      elements.set('[data-audio-stop]',{hidden:true});
    }
  }};
  elements.set('#app',root);
  const DOM = {hidden:false, body:{appendChild(){}}, createElement:()=>({remove(){}}),
    querySelector:key=>elements.get(key), addEventListener:(key,fn)=>documentEvents.set(key,fn)};
  const utterances = [], clips = [], recs = [];
  class Recorder {
    static isTypeSupported(){return true;}
    constructor(stream){this.stream=stream;this.state='inactive';recs.push(this);}
    start(){this.state='recording';}
    stop(){
      this.state='inactive';
      this.ondataavailable({data:new Blob(['a'.repeat(1000)])});
      void this.onstop();
    }
  }
  const win = {MediaRecorder: Recorder, speechSynthesis:{
    cancel(){}, getVoices(){return [{lang:'ar-SA',name:'Majed',localService:true},{lang:'en-US',name:'Samantha',localService:true}];},
    speak(u){utterances.push(u);u.onstart();}
  }, SpeechSynthesisUtterance: class {constructor(text){this.text=text;}}, addEventListener:(key,fn)=>pageEvents.set(key,fn)};
  const navigator = {mediaDevices:{getUserMedia:()=>new Promise(()=>{})}};
  const objectURLs=[];
  const context = vm.createContext({window:win, document:DOM, navigator, location:{protocol:'https:'}, MediaRecorder:Recorder,
    localStorage:{ getItem:key=>values.get(key), setItem:(key,value)=>values.set(key,value) }, Blob,
    URL:{createObjectURL:()=> 'blob:parent',revokeObjectURL:url=>objectURLs.push(url)},
    Audio:class{constructor(src){this.src=src;clips.push(this)} play(){return Promise.resolve()}
      pause(){this.paused=true} load(){} removeAttribute(){}},
    setTimeout(){return 1}, clearTimeout(){}, setInterval(){return 1}, clearInterval(){}});
  for (const file of ['audio.js','app.js']) vm.runInContext(fs.readFileSync(file,'utf8'),context);
  return {run:source=>vm.runInContext(source,context), context, values, elements, DOM,
    pageEvents, documentEvents, navigator, utterances, clips, recs, root, objectURLs};
}

test('existing story recording has priority with direct-tap playback and stops at navigation', async () => {
  const h=app();
  h.run(`getAudio=()=>Promise.resolve(new Blob(['legacy recording']));story(0,0)`);
  assert.match(h.root.html,/playRecordedOrSpeak\('story0:0:ar'/);
  h.run(`playRecordedOrSpeak('story0:0:ar','مرحبا')`);
  assert.equal(h.clips.length,0);
  assert.match(h.elements.get('[data-audio-status]').textContent,/جاري فحص التسجيل/);
  await new Promise(resolve=>setImmediate(resolve));
  h.run(`playRecordedOrSpeak('story0:0:ar','مرحبا')`);
  assert.equal(h.clips[0].src,'blob:parent');
  assert.equal(h.utterances.length,0);
  h.run('story(0,1)');
  assert.equal(h.clips[0].paused,true);
  assert.deepEqual(h.objectURLs,['blob:parent']);
});

test('parent voice tests, stored slow mode, packaged audio quiz and background stop', async () => {
  const h=app();
  h.run("parentPanel();setSlowAudio(true);speak('Hello','en-US')");
  assert.equal(h.values.get('badr-kids-audio-rate-v1'),'slow');
  assert.equal(h.utterances[0].lang,'en-US');
  assert.equal(h.utterances[0].rate,0.76);
  h.run('quizSound()');
  assert.equal(h.clips.length,0);
  assert.equal(h.utterances.length,1);
  const clip=h.root.html.match(/playAnimal\('([a-z]+\.mp3)'\)/)[1];
  assert(fs.existsSync('assets/audio/animals/'+clip));
  h.run(`playAnimal('${clip}')`);
  assert.equal(h.clips[0].src,'assets/audio/animals/'+clip);
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(h.elements.get('[data-audio-status]').textContent,/صوت الحيوان/);
  h.DOM.hidden=true;
  h.documentEvents.get('visibilitychange')();
  assert.equal(h.clips[0].paused,true);
  assert.equal(h.elements.get('[data-audio-stop]').hidden,true);
});

test('late microphone permission after leaving stops the tracks, never records or writes', async () => {
  const h=app();
  let resolvePermission, stops=0;
  h.navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>{resolvePermission=resolve});
  h.context.writes=[];
  h.run(`putAudio=(...args)=>{writes.push(args)};story(0,0)`);
  const result=h.run(`startRec('story0:0:ar')`);
  h.run('home()');
  resolvePermission({getTracks:()=>[{stop(){stops++}}]});
  await result;
  assert.equal(stops,1);
  assert.equal(h.recs.length,0);
  assert.equal(h.context.writes.length,0);
});

test('background discards interrupted takes but explicit Stop keeps the original story key', async () => {
  const h=app();
  h.navigator.mediaDevices.getUserMedia=()=>Promise.resolve({getTracks:()=>[{stop(){}}]});
  h.context.writes=[];
  h.run(`putAudio=(...args)=>{writes.push(args)};story(0,0)`);
  await h.run(`startRec('story0:0:ar')`);
  h.DOM.hidden=true;
  h.documentEvents.get('visibilitychange')();
  assert.equal(h.context.writes.length,0);
  h.DOM.hidden=false;
  await h.run(`startRec('story0:0:ar')`);
  h.run('stopRec();story(0,1)');
  assert.equal(h.context.writes.length,1);
  assert.equal(h.context.writes[0][0],'story0:0:ar');
});
