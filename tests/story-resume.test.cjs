const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync('app.js','utf8');
const KEY='badr-kids-state-v3';
function launch(raw){
 const main={innerHTML:'',contains:()=>false,querySelectorAll:()=>[]};
 const store=new Map(raw===undefined?[]:[[KEY,raw]]);
 const c=vm.createContext({window:{},document:{querySelector:()=>main,createElement:()=>({}),body:{appendChild(){}}},navigator:{},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},setTimeout(){}});
 vm.runInContext(source,c);
 const run=js=>vm.runInContext(js,c);
 return {run,main,load:()=>store.get(KEY)};
}
test('walking away and reopening restores the exact page; completion retains existing stars',()=>{
 const p=launch(JSON.stringify({stars:7,learned:{x:1},stories:{},games:2}));
 p.run('story(30,4)');
 assert.equal(JSON.parse(p.load()).storyResume.page,4);
 const p2=launch(p.load());
 assert.match(p2.main.innerHTML,/متابعة القراءة/);
 p2.run('continueStory()');
 assert.match(p2.main.innerHTML,/5\/8/);
 p2.run('story(30,7); finishStory(30)');
 const s=JSON.parse(p2.load());
 assert.equal(s.stars,9);
 assert.equal(s.learned.x,1);
 assert.equal(s.storyResume,null);
});
test('malformed storage still opens the home screen without a false resume',()=>{
 const p=launch('{');
 assert.doesNotMatch(p.main.innerHTML,/متابعة القراءة/);
});
