const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
test('real app reads a validated bookmark independently of legacy progress', () => {
  const values = new Map([
    ['badr-kids-state-v3','{"stars":12,"learned":{"cat":1},"stories":{"1":1},"games":7}'],
    ['badr-kids-bookmark-v1','[0,2]'],
  ]);
  const root = {innerHTML:''};
  const context = vm.createContext({
    document:{querySelector:()=>root}, window:{}, navigator:{}, setTimeout(){},
    localStorage:{ getItem:key=>values.get(key), setItem:(key,value)=>values.set(key,value), removeItem:key=>values.delete(key) },
  });
  vm.runInContext(fs.readFileSync('app.js','utf8'),context);
  assert.match(root.innerHTML,/مغامرتي مع بدر/);
  assert.match(root.innerHTML,/تابع القراءة/);
  vm.runInContext('story(0,3)',context);
  assert.equal(values.get('badr-kids-bookmark-v1'),'[0,3]');
  assert.equal(JSON.parse(values.get('badr-kids-state-v3')).stars,12);
  for(const invalid of ['[0,7]','[34,0]','["1",0]','{','[0,-1]']) {
    values.set('badr-kids-bookmark-v1',invalid);
    vm.runInContext('home()',context);
    assert.match(root.innerHTML,/اختر قصة/);
    assert.doesNotMatch(root.innerHTML,/تابع القراءة/);
  }
});
