const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('app.js','utf8');
function boot() {
  const root = {innerHTML:''};
  const context = vm.createContext({document:{querySelector:()=>root}, window:{}, navigator:{}, setTimeout(){},
    localStorage:{ getItem(){return null;}, setItem(){}, removeItem(){} }});
  vm.runInContext(source,context);
  return {root, eval(expr) { return vm.runInContext(expr,context); }};
}
test('28 Arabic cards teach vowelled letter names, not isolated glyphs, without renumbering recordings', () => {
  const app = boot();
  assert.equal(app.eval('data.arabic.length'),28);
  assert.equal(app.eval('data.arabic.every((_,i)=>learningCard("arabic",i).keyId==="ar"+i)'),true);
  assert.equal(app.eval('data.arabic.every((_,i)=>learningCard("arabic",i).arSpeech.length>1)'),true);
  assert.equal(app.eval('learningCard("arabic",25).icon'),'ه');
  assert.equal(app.eval('learningCard("arabic",25).arSpeech'),'هَاء');
  app.eval('detail("arabic",25)');
  assert.match(app.root.innerHTML,/arabic:ar25:ar/);
  assert.match(app.root.innerHTML,/هَاء/);
  assert.match(app.root.innerHTML,/هِلَال/);
  assert.doesNotMatch(app.root.innerHTML,/Pronounce in English|🔊 English/);
});

test('English cards show both letter forms; numbers use Western digits and read Arabic and English names', () => {
  const app = boot();
  app.eval('detail("english",0)');
  assert.match(app.root.innerHTML,/A a/);
  assert.match(app.root.innerHTML,/Letter A/);
  assert.match(app.root.innerHTML,/english:en0:ar/);
  app.eval('numbersPage()');
  assert.match(app.root.innerHTML,/\b20\b/);
  app.eval('detail("numbers",20)');
  assert.match(app.root.innerHTML,/numbers:num20:ar/);
  assert.match(app.root.innerHTML,/عِشْرُون/);
  assert.match(app.root.innerHTML,/Twenty/);
  assert.match(app.root.innerHTML,/listPage\('numbers'/);
});

test('colors and shapes show the correct Arabic/English pairing and keep old voice-recording keys', () => {
  const app = boot();
  app.eval('detail("colors",0)');
  assert.match(app.root.innerHTML,/أحمر/);
  assert.match(app.root.innerHTML,/أَحْمَر/);
  assert.match(app.root.innerHTML,/Red/);
  assert.match(app.root.innerHTML,/colors:🔴:ar/);
  app.eval('detail("shapes",0)');
  assert.match(app.root.innerHTML,/دائرة/);
  assert.match(app.root.innerHTML,/دَائِرَة/);
  assert.match(app.root.innerHTML,/Circle/);
  assert.match(app.root.innerHTML,/shapes:●:ar/);
});

test('labels describe the actual learning game rather than an unrelated mechanic', () => {
  const app = boot();
  app.eval('games()');
  assert.match(app.root.innerHTML,/اعثر على الصورة/);
  assert.match(app.root.innerHTML,/اختر اللون/);
  assert.match(app.root.innerHTML,/اختر الشكل/);
  assert.doesNotMatch(app.root.innerHTML,/ترتيب الحروف|متاهة الحيوانات/);
});
