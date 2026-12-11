const assert = require('node:assert/strict');
const { test } = require('node:test');
const { mkdtemp, rm } = require('node:fs/promises');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { chromium, webkit } = require('playwright');
const url = process.env.BADR_TEST_URL || 'http://127.0.0.1:8768/index.html';
const fixture = { stars:8, learned:{cat:1}, stories:{29:1}, games:3 };
const titles = ['الطائرة الورقيّة','جسر الألوان','صندوق الأصوات','مكتبة تحت الشجرة'];
test('compact home and real quick entrances on narrow iPhone widths', async t => {
  const b = await (process.env.BROWSER==='chromium'?chromium:webkit).launch({executablePath:process.env.BROWSER_PATH});
  t.after(() => b.close());
  for(const width of [320,390]) {
    const page = await b.newPage({viewport:{width,height:640},hasTouch:true,reducedMotion:'reduce'});
    await page.goto(url);
    const hero = page.getByRole('heading',{name:'عالم بدر',exact:true});
    await hero.waitFor({timeout:2000});
    assert.ok((await page.locator('.badr-welcome').boundingBox()).height <= 240);
    const quick = page.getByRole('navigation',{name:'ابدأ من هنا'});
    assert.equal(await quick.getByRole('button').count(),3);
    assert.ok((await quick.boundingBox()).y < 265);
    assert.ok((await page.locator('.badr-first-learning .tile').first().boundingBox()).y < 550);
    assert.equal(await page.getByRole('button',{name:/الوالدان/}).count(),1);
    assert.equal(await page.getByRole('button',{name:'ابدأ التعلّم'}).evaluate(el=>el.getBoundingClientRect().height >= 44),true);
    await page.getByRole('button',{name:'ابدأ التعلّم'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'learn-sections');
    await quick.getByRole('button',{name:'الألعاب',exact:true}).click();
    assert.equal(await page.locator('.gameTile').count(),8);
    await page.locator('.nav button').first().click();
    await quick.getByRole('button',{name:'الحروف',exact:true}).click();
    assert.match(await page.locator('.chip').textContent(),/الحروف العربية/);
    await page.locator('.nav button').first().click();
    await quick.getByRole('button',{name:'القصص',exact:true}).click();
    assert.equal(await page.locator('.story-card').count(),34);
    assert.equal(await page.getByRole('heading',{name:'قصص جديدة'}).count(),1);
    await page.locator('.nav button').first().click();
    if (process.env.BADR_HOME_SCREENSHOT && width===390) await page.screenshot({path:process.env.BADR_HOME_SCREENSHOT});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
    await page.close();
  }
});
test('new stories append IDs, preserve old audio/bookmarks, and give retryable comprehension feedback', async t => {
  const profile=await mkdtemp(join(tmpdir(),'badr-expanded-test-'));
  const browserType=process.env.BROWSER==='chromium'?chromium:webkit;
  const ctx=await browserType.launchPersistentContext(profile,{executablePath:process.env.BROWSER_PATH,viewport:{width:320,height:680}});
  t.after(async()=>{ await ctx.close(); await rm(profile,{recursive:true,force:true}) });
  const page=await ctx.newPage();
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  await page.addInitScript(state=>{
    if(!localStorage.getItem('badr-kids-state-v3')) {
      localStorage.setItem('badr-kids-state-v3',JSON.stringify(state));
      localStorage.setItem('badr-kids-bookmark-v1','[29,2]');
    }
  },fixture);
  await page.goto(url);
  await page.evaluate(()=>putAudio('story29:2:ar',{blob:new Blob(['existing clip'])}));
  await page.getByRole('button',{name:'تابع آخر قصة'}).click();
  assert.match(await page.locator('.storyText').textContent(),/التعلم ممتع/);
  assert.equal(await page.evaluate(async ()=>(await getAudio('story29:2:ar')).text()),'existing clip');
  await page.getByRole('button',{name:'القصص',exact:true}).first().click();
  for(const title of titles) assert.equal(await page.getByRole('button',{name:new RegExp(title)}).count(),1);
  await page.getByRole('button',{name:/الطائرة الورقيّة/}).click();
  assert.equal(await page.locator('[data-rec-key]').getAttribute('data-rec-key'),'story30:0:ar');
  for(let i=0;i<4;i++) await page.getByRole('button',{name:'التالي'}).click();
  await page.getByRole('button',{name:/أنهيت القصة/}).click();
  assert.match(await page.getByRole('heading',{name:/ماذا ثبّت بدر/}).textContent(),/بذنْب الطائرة/);
  const old=await page.evaluate(()=>JSON.parse(localStorage.getItem('badr-kids-state-v3')));
  assert.deepEqual(old,{...fixture,stars:10,stories:{29:1,30:1}});
  await page.getByRole('button',{name:'ورقة كبيرة'}).click();
  assert.match(await page.getByRole('status').textContent(),/حاول مرة أخرى/);
  await page.getByRole('button',{name:'شريطًا أزرق'}).click();
  assert.match(await page.getByRole('status').textContent(),/أحسنت/);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('badr-kids-state-v3')).stars),10);
  assert.deepEqual(errors,[]);
});
