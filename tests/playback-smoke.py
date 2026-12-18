"""Optional actual media/browser smoke: run with Playwright available."""
import http.server, os, threading
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
class AppHandler(http.server.SimpleHTTPRequestHandler):
 def do_GET(self):
  if self.server.origin_disabled:
   self.send_error(503, 'origin disabled for offline test')
  else:
   super().do_GET()
Handler = partial(AppHandler, directory=root)
init = """
window.playingUrls=[];
document.addEventListener('playing', (e)=>{if(e.target instanceof HTMLAudioElement) playingUrls.push(e.target.currentSrc);},true);
const NativeAudio=window.Audio;
window.Audio = function(src){
  const media=new NativeAudio(src);
  media.addEventListener('playing',()=> playingUrls.push(media.currentSrc));
  return media;
};
window.Audio.prototype=NativeAudio.prototype;
"""
with http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
 server.origin_disabled=False
 threading.Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  engine=os.environ.get('BROWSER_ENGINE','webkit')
  kwargs={'executable_path':os.environ['BROWSER_BINARY']} if os.environ.get('BROWSER_BINARY') else {}
  with getattr(pw,engine).launch(**kwargs) as browser:
   for width in (320,390):
    ctx=browser.new_context(viewport={'width':width,'height':844}, has_touch=True, is_mobile=True)
    ctx.add_init_script(init)
    page=ctx.new_page()
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.evaluate('navigator.serviceWorker.ready')
    page.reload()
    page.wait_for_function('!!navigator.serviceWorker.controller')
    defined=page.evaluate("""async ()=>{
      const path=humanRecordingPath('arabic:ar14:ar');
      const r=await fetch(path,{headers:{Range:'bytes=0-1'}});
      const bad=await fetch(path,{headers:{Range:'bytes=1000000-'}});
      const names=(await caches.keys()).filter(k=>k.startsWith('badr-kids-'));
      if(names.length!==1) throw Error('Unexpected app caches: '+names.join());
      const cache=await caches.open(names[0]);
      return [r.status,(await r.arrayBuffer()).byteLength,bad.status,(await cache.keys()).filter(q=>q.url.includes('/audio/human/')).length];
    }""")
    assert defined==[206,2,416,36],defined
    page.get_by_text('الحروف العربية',exact=True).first.tap()
    page.locator("button[onclick=\"detail('arabic',14)\"]").tap()
    page.get_by_role('button',name='استمع إلى التسجيل البشري').tap()
    page.wait_for_function("playingUrls.some(x=>x.endsWith('/dad.mp3'))")
    server.origin_disabled=True
    page.locator(".nav button").nth(2).tap()
    page.get_by_text('لِنَعُدَّ الحَيَوَانَاتِ',exact=True).tap()
    page.get_by_role('button',name='استمع إلى القراءة البشرية').tap()
    page.wait_for_function("playingUrls.some(x=>x.endsWith('/counting/02.mp3'))")
    page.get_by_role('button',name='التالي').tap()
    page.get_by_role('button',name='استمع إلى القراءة البشرية').tap()
    page.wait_for_function("playingUrls.some(x=>x.endsWith('/counting/03.mp3'))")
    print(f'{engine} {width}px: 36 cached, byte range 206/416, actual letter audio and 2 offline story pages',flush=True)
    ctx.close()
    server.origin_disabled=False
