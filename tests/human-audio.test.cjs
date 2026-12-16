const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');
const path = require('node:path');
const app = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
const sandbox = () => {
  const events = [];
  const ctx = vm.createContext({
    console, Blob, setTimeout(){}, navigator:{},window:{},
    localStorage:{ getItem(){return null} },
    document:{ querySelector(){return {innerHTML:'', contains:()=>false, querySelectorAll:()=>[]}} },
    Audio: class {
      constructor(src) { this.src = src }
      play() { events.push(this.src); return Promise.resolve() }
      pause(){}
    }
  });
  vm.runInContext(app,ctx);
  ctx.events=events;
  vm.runInContext("speak=(text, lang)=>events.push('device:'+text); getAudio=async()=>undefined; playBlob=async()=>events.push('personal');",ctx);
  return {ctx,events, run: (source)=>vm.runInContext(source,ctx)};
};
test('each of the 28 existing letters uses its own bundled recording',async()=>{
  const {events,run}=sandbox();
  await run("async function verify(){for(let i=0;i<28;i++) await playRecordedOrSpeak('arabic:ar'+i+':ar',data.arabic[i][2]);} verify()");
  assert.equal(new Set(events).size,28);
  assert.ok(events.every(e=>e.startsWith('assets/audio/human/letters/') && fs.existsSync(e)));
  assert.match(events[14],/\/dad\.mp3$/);
  assert.match(events[25],/\/haa\.mp3$/);
});
test('existing user recordings remain playable through the dedicated button',async()=>{
  const {events,run}=sandbox();
  await run("getAudio=async()=>new Blob(['personal']); playRec('arabic:ar14:ar')");
  assert.deepEqual(events,['personal']);
});
test('added story pages keep the 30 existing story slots and their keys',async()=>{
  const {events,run}=sandbox();
  assert.equal(run("stories[0][0]"),'الأرنب والسلحفاة');
  assert.equal(run("stories[30][0]"),'لِنَعُدَّ الحَيَوَانَاتِ');
  assert.equal(run("stories[30][2].length"),8);
  await run("playRecordedOrSpeak('story30:0:ar',stories[30][2][0])");
  assert.deepEqual(events,['assets/audio/human/counting/02.mp3']);
});
test('old Arabic content is not falsely marked as recorded',async()=>{
  const {events,run}=sandbox();
  await run("playRecordedOrSpeak('story0:0:ar',stories[0][2][0])");
  assert.deepEqual(events,['device:كان الأرنب سريعاً جداً.']);
});
test('known human clips never silently become device speech on a playback error',async()=>{
  const {events,ctx,run}=sandbox(); ctx.Audio = class { play(){return Promise.reject(new Error('not ready'))} pause(){} };
  run("toast=(text)=>events.push(text)");
  await run("playRecordedOrSpeak('arabic:ar14:ar','ض')");
  assert.deepEqual(events,['تعذّر تشغيل التسجيل البشري. اضغط للمحاولة مجددًا.']);
});
