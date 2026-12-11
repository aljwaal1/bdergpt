const assert = require('node:assert/strict');
const { test } = require('node:test');
const { chromium, webkit } = require('playwright');
const url = process.env.BADR_TEST_URL || 'http://127.0.0.1:8768/index.html';
const testOffline = process.env.BADR_SKIP_OFFLINE_TEST !== '1';
const bookmark = 'badr-kids-bookmark-v1';
const legacyKey = 'badr-kids-state-v3';
const legacyState = {stars:12, learned:{cat:1}, stories:{1:1}, games:7};
async function setup(t, width = 320) {
  const browserType = process.env.BROWSER === 'chromium' ? chromium : webkit;
  const fs = require('node:fs/promises');
  const profile = await fs.mkdtemp(require('node:path').join(require('node:os').tmpdir(),'badr-test-'));
  const context = await browserType.launchPersistentContext(profile, {
    executablePath:process.env.BROWSER_PATH, timeout:7000,
    viewport:{width,height:720}, hasTouch:true, reducedMotion:'reduce'
  });
  t.after(async () => { await context.close(); await fs.rm(profile,{recursive:true,force:true}); });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  return {context, page, errors};
}
test('legacy state survives '+(testOffline?'offline':'online')+' resume and story reward is exactly once', async t => {
  const {context,page,errors} = await setup(t);
  await page.addInitScript(({key,payload}) => {
    window.mediaRequests = 0;
    navigator.mediaDevices && Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: () => { window.mediaRequests++; throw Error('unrequested'); } });
    if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(payload));
  }, {key:legacyKey,payload:legacyState});
  await page.goto(url);
  const cta = page.getByRole('button',{name:'اختر قصة'});
  await cta.waitFor({timeout:2000});
  await page.evaluate(async () => putAudio('story0:1:ar',{blob:new Blob(['existing recording'],{type:'audio/mp4'})}));
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  if (testOffline) assert.equal(await page.evaluate(async () => {
    const cache = await caches.open('badr-kids-v4-explorer');
    return !!(await cache.match(new URL('./index.html',location.href).href));
  }), true);
  await cta.click();
  assert.equal(await page.locator('.story-card').count(),34);
  assert.match(await page.locator('.story-original .story-card').nth(1).textContent(),/مكتملة/);
  await page.getByRole('button',{name:/الأرنب والسلحفاة/}).click();
  await page.getByRole('button',{name:'التالي'}).click();
  assert.match(await page.locator('.storyText').textContent(),/السلحفاة تمشي/);
  assert.match(await page.locator('[data-rec-status]').textContent({timeout:2000}),/جاري|محفوظ/);
  if (testOffline) await context.setOffline(true);
  await page.reload();
  const stash = page.locator('.badr-bookmark');
  assert.match(await stash.textContent(), /الصفحة 2 من 7/);
  if (testOffline) assert.equal(await stash.locator('img').evaluate(img=>img.complete && img.naturalWidth===160),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
  if (process.env.BADR_SCREENSHOT) await stash.screenshot({path:process.env.BADR_SCREENSHOT});
  await page.getByRole('button',{name:'تابع القراءة'}).click();
  assert.match(await page.locator('.storyText').textContent(),/السلحفاة تمشي/);
  assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),legacyKey),legacyState);
  await page.waitForFunction(()=>document.querySelector('[data-rec-status]')?.textContent.includes('يوجد تسجيل محفوظ'));
  assert.equal(await page.evaluate(async()=>{ const audio=await getAudio('story0:1:ar'); return audio.text(); }),'existing recording');
  for(let i=0;i<5;i++) await page.getByRole('button',{name:'التالي'}).click();
  await page.getByRole('button',{name:/أنهيت القصة/}).click();
  await page.locator('.nav button').first().click();
  assert.equal(await page.getByRole('button',{name:'اختر قصة'}).count(),1);
  assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).stars,legacyKey),14);
  await page.getByRole('button',{name:'اختر قصة'}).click();
  await page.getByRole('button',{name:/الأرنب والسلحفاة/}).click();
  for(let i=0;i<6;i++) await page.getByRole('button',{name:'التالي'}).click();
  await page.getByRole('button',{name:/أنهيت القصة/}).click();
  assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).stars,legacyKey),14);
  assert.equal(await page.evaluate(()=>window.mediaRequests),0);
  assert.deepEqual(errors,[]);
});
test('out-of-range and malformed bookmarks are ignored and new ones function', async t => {
  const {page,errors}=await setup(t,390);
  await page.goto(url);
  for (const bad of ['{','[99,99]','[0,-1]','["1",0]','[0,7]']) {
    await page.evaluate(([k,v])=>localStorage.setItem(k,v),[bookmark,bad]);
    await page.reload();
    await page.getByRole('button',{name:'اختر قصة'}).waitFor({timeout:2000});
    assert.equal(await page.getByRole('button',{name:'تابع القراءة'}).count(),0);
  }
  await page.getByRole('button',{name:'اختر قصة'}).click();
  await page.getByRole('button',{name:/التراب والماء/}).click();
  await page.getByRole('button',{name:'التالي'}).click();
  await page.locator('.nav button').first().click();
  await page.getByRole('button',{name:'تابع القراءة'}).waitFor({timeout:2000});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
  assert.deepEqual(errors,[]);
});
