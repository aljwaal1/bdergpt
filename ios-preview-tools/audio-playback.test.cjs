'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../ios-web/app.js'),'utf8');
function setup(){
 const media=[],released=[],toasts=[],deferred=[],events={};
 const stop={disabled:true},status={textContent:''};
 const root={innerHTML:'',contains:()=>false,querySelectorAll:()=>[],querySelector:s=>s==='[data-audio-stop]'?stop:status};
 class Audio{
  constructor(src){this.src=src;this.pauses=0;media.push(this);}
  play(){return new Promise((resolve,reject)=>deferred.push({resolve,reject}));}
  pause(){this.pauses++;}
 }
 const box={Blob,Audio,URL:{createObjectURL:()=> 'blob:personal',revokeObjectURL:p=>released.push(p)},
  location:{protocol:'https:'},localStorage:{getItem:()=>null},navigator:{},
  document:{querySelector:()=>root,querySelectorAll:()=>[],body:{appendChild(){}},createElement:()=>({set textContent(t){toasts.push(t);},remove(){}}),
            addEventListener:(name,f)=>events[name]=f},
  window:{addEventListener:(name,f)=>events[name]=f},
  setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){}};
 vm.createContext(box);vm.runInContext(source,box);
 const run=x=>vm.runInContext(x,box);
 run("getAudio=async()=>new Blob(['fixture']); speak=()=>{throw Error('device voice must not replace the approved human or local recording')}");
 return {media,released,toasts,deferred,events,status,stop,box,run};
}
test('recorded playback starts directly, reports progress, and stops on navigation',async()=>{
 const f=setup(),play=f.run("playRecordedOrSpeak('arabic:ar0:ar','ألف')");
 assert.equal(f.media[0].src,'../assets/audio/human/letters/alif.mp3');
 assert.equal(f.stop.disabled,false);
 f.deferred[0].resolve();await play;
 assert.match(f.status.textContent,/جاري التشغيل/);
 f.run('home()');
 assert.equal(f.media[0].pauses,1);
 assert.equal(f.stop.disabled,true);
});
test('personal playback releases its URL exactly once on stop or failed startup',async()=>{
 const f=setup();const first=f.run("playRec('arabic:ar0:ar')");
 await new Promise(setImmediate);assert.equal(f.media[0].src,'blob:personal');
 f.deferred[0].resolve();await first;
 f.run('stopLessonAudio()');
 assert.deepEqual(f.released,['blob:personal']);
 f.media[0].onended?.();
 assert.deepEqual(f.released,['blob:personal']);
 const second=f.run("playRec('arabic:ar0:ar')");
 await new Promise(setImmediate);
 f.deferred[1].reject(Error('blocked'));
 await second;
 assert.deepEqual(f.released,['blob:personal','blob:personal']);
 assert.match(f.toasts.at(-1),/تعذ/);
});
test('stale playback errors are ignored and background stops the current clip',async()=>{
 const f=setup();const first=f.run("playRecordedOrSpeak('arabic:ar0:ar','ألف')");
 f.run("home()");
 f.deferred[0].reject(Error('abort'));
 await first;assert.deepEqual(f.toasts,[]);
 const animal=f.run("playAnimal('roar.mp3')");
 assert.equal(f.media[1].src,'../assets/audio/animals/roar.mp3');
 f.deferred[1].resolve();await animal;
 f.box.document.hidden=true;f.events.visibilitychange();
 assert.equal(f.media[1].pauses,1);
 assert.equal(f.stop.disabled,true);
});

test('all 36 approved human routes are unchanged and in the iOS service-worker assets',()=>{
 const f=setup(),sw=fs.readFileSync(path.join(__dirname,'../ios-web/sw.js'),'utf8');
 const list=f.run("Array.from({length:28},(_,i)=>humanRecordingPath('arabic:ar'+i+':ar')).concat(Array.from({length:8},(_,i)=>humanRecordingPath('story30:'+i+':ar')))");
 assert.equal(new Set(list).size,36);
 assert.equal(list[0],'../assets/audio/human/letters/alif.mp3');
 assert.equal(list[28],'../assets/audio/human/counting/02.mp3');
 assert.ok(list.every(p=>p.startsWith('../assets/audio/human/')&&p.endsWith('.mp3')&&sw.includes(JSON.stringify(p))));
});
