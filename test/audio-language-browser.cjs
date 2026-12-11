const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const p = require('node:path');
const http = require('node:http');
const { test } = require('node:test');
const { chromium, webkit, devices } = require('playwright');

const root = p.resolve(__dirname, '..');
const getType = name => ({'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json'})[p.extname(name)] || 'application/octet-stream';
let run;
test.before(async () => {
  const server = http.createServer(async (req,res) => {
    try {
      const match = new URL(req.url,'http://127.0.0.1').pathname;
      const file = p.resolve(root,match.slice(1) || 'index.html');
      if(!file.startsWith(root + p.sep))throw Error('invalid path');
      res.writeHead(200, {'Content-Type':getType(file)});
      res.end(await fs.readFile(file));
    } catch { if(!res.headersSent)res.writeHead(404);res.end(); }
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  run={server,url:'http://127.0.0.1:'+server.address().port};
});
test.after(()=>run?.server?.close());

for (const width of [320,390]) test('teaching voice and real animal playback at ' + width,async t=>{
  const engine=process.env.BADR_BROWSER==='webkit'?webkit:chromium;
  const browser=await engine.launch({executablePath:process.env.BADR_BROWSER_PATH,args:engine===chromium?['--no-sandbox']:[]});
  t.after(()=>browser.close());
  const context=await browser.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,viewport:{width,height:720}});
  await context.addInitScript(()=>{
    const utterances=[];
    const speech={
      getVoices:()=>[
        {lang:'ar-SA',name:'Arabic Enhanced',localService:true},
        {lang:'en-US',name:'English',localService:true}
      ],
      speak(u){utterances.push({text:u.text,lang:u.lang,rate:u.rate});u.onstart?.();},
      cancel(){window.cancelCount=(window.cancelCount||0)+1;}
    };
    Object.defineProperty(window,'speechSynthesis',{value:speech});
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
    window.utterances=utterances;
    const RealAudio=window.Audio;
    window.Audio=function(src){const audio=new RealAudio(src);window.latestClip=audio;return audio;};
  });
  const page=await context.newPage();const issues=[];
  page.on('pageerror',err=>issues.push(err.message));
  page.setDefaultTimeout(7500);
  await page.goto(run.url);
  await page.evaluate(()=>detail('arabic',25));
  await page.waitForFunction(()=>document.querySelector('[data-rec-status]').textContent.includes('لا يوجد'));
  await page.getByRole('button',{name:/اسمع بالعربية/}).tap();
  const result=await page.evaluate(()=>window.utterances.at(-1));
  assert.equal(result.text,'هَاء');
  assert.equal(result.lang,'ar-SA');
  assert.ok(await page.locator('[data-audio-stop]').isVisible());
  assert.equal(await page.evaluate(()=>document.querySelector('.badr-audio-controls').getBoundingClientRect().bottom<=document.querySelector('.nav').getBoundingClientRect().top+4),true);
  await page.locator('[data-audio-stop]').tap();
  assert.ok(await page.locator('[data-audio-stop]').isHidden());
  await page.evaluate(()=>parentPanel());
  const toggle=page.getByRole('checkbox',{name:/نطق أبطأ/});
  await toggle.check();
  await page.getByRole('button',{name:'اختبار الصوت الإنجليزي'}).tap();
  const english=await page.evaluate(()=>window.utterances.at(-1));
  assert.equal(english.lang,'en-US');
  assert.ok(english.rate<result.rate);
  const oldCancel=await page.evaluate(()=>window.cancelCount);
  await page.evaluate(()=>detail('animals',14));
  assert.ok((await page.evaluate(()=>window.cancelCount))>oldCancel);

  // The actual application Audio element streams the two bundled MP3 files.
  await page.getByRole('button',{name:/اسمع صوت الحيوان/}).tap();
  await page.waitForFunction(()=>window.latestClip?.src.endsWith('/meow.mp3')&&window.latestClip.currentTime>0.04);
  const cat=await page.evaluate(()=>({length:window.latestClip.duration,playing:!window.latestClip.paused}));
  assert.ok(cat.length>0.65&&cat.length<1&&cat.playing);
  await page.evaluate(()=>detail('animals',13));
  await page.getByRole('button',{name:/اسمع صوت الحيوان/}).tap();
  await page.waitForFunction(()=>window.latestClip?.src.endsWith('/woof.mp3')&&window.latestClip.currentTime>0.04);
  const dog=await page.evaluate(()=>window.latestClip.duration);
  assert.ok(dog>2.4&&dog<2.8);
  await page.evaluate(()=>home());
  assert.ok(await page.evaluate(()=>window.latestClip.paused));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(issues,[]);
});
