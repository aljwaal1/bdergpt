const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8');
function launch(){
  const pending=[], stopped=[], recorders=[], writes=[];
  const main={innerHTML:'',contains:()=>false,querySelectorAll:()=>[]};
  class Recorder{
    constructor(stream){this.stream=stream;recorders.push(this);}
    start(){this.state='recording';}
    stop(){this.state='inactive';}
    async finish(){
      this.ondataavailable({data:new Blob([this.stream.key.repeat(1200)])});
      await this.onstop();
    }
  }
  const box={window:{MediaRecorder:Recorder},MediaRecorder:Recorder,Blob,
    document:{querySelector:()=>main,createElement:()=>({}),body:{appendChild(){}}},
    navigator:{mediaDevices:{getUserMedia:()=>new Promise(resolve=>pending.push(resolve))}},
    location:{protocol:'https:'},localStorage:{getItem:()=>null},setTimeout(){},setInterval(){},clearInterval(){},
    saveRecord:(key,record)=>writes.push({key,record})};
  vm.createContext(box);vm.runInContext(source,box);
  vm.runInContext('putAudio=async (key,record)=>saveRecord(key,record)',box);
  const grant=(i,key)=>pending[i]({key,getTracks:()=>[{stop:()=>stopped.push(key)}]});
  return {box,recorders,pending,stopped,writes,grant};
}
test('switching screen before permission resolves releases microphone without starting a stale capture',async()=>{
  const t=launch();
  const starting=t.box.startRec('first');
  t.box.home();
  t.grant(0,'old');
  await starting;
  assert.deepEqual(t.stopped,['old']);
  assert.equal(t.recorders.length,0);
});
test('navigating away ends capture, and late recorder events keep the original clip and lesson',async()=>{
  const t=launch();
  const starting=t.box.startRec('first');t.grant(0,'first');await starting;
  t.box.home();
  assert.equal(t.recorders[0].state,'inactive');
  const res=t.box.startRec('second');
  if(t.pending.length>1)t.grant(1,'second');
  await res;
  assert.equal(t.pending.length,1);
  await t.recorders[0].finish();
  assert.deepEqual(t.stopped,['first']);
  assert.equal(t.writes[0].key,'first');
  assert.equal(await t.writes[0].record.blob.text(),'first'.repeat(1200));
  const next=t.box.startRec('second');t.grant(1,'second');await next;
  assert.equal(t.recorders.length,2);
});
