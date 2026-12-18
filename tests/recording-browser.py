"""Chromium with a synthetic microphone; exercises real MediaRecorder and IndexedDB."""
import http.server, os, threading
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parent.parent
class AppHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

with http.server.ThreadingHTTPServer(
    ('127.0.0.1', 0), partial(AppHandler, directory=root)
) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    options = {'executable_path': os.environ['BROWSER_BINARY']} if 'BROWSER_BINARY' in os.environ else {}
    with pw.chromium.launch(**options, args=['--autoplay-policy=no-user-gesture-required']) as browser:
        for width in (320, 390):
            ctx = browser.new_context(viewport={'width':width,'height':844}, is_mobile=True, has_touch=True)
            page = ctx.new_page()
            errors=[]
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            page.evaluate('navigator.serviceWorker.ready')
            page.reload()
            page.wait_for_function('!!navigator.serviceWorker.controller')
            ctx.set_offline(True)
            page.reload()
            page.evaluate("""() => {
              navigator.mediaDevices.getUserMedia=async ()=>{
                const ac=new AudioContext();
                const sink=ac.createMediaStreamDestination();
                const source=ac.createOscillator();source.connect(sink);source.start();
                window.testStream=sink.stream;
                return sink.stream;
              };
            }""")
            page.locator('.nav button').nth(2).tap()
            page.get_by_text('لِنَعُدَّ الحَيَوَانَاتِ',exact=True).tap()
            page.get_by_role('button',name='سجل الصفحة').tap()
            page.wait_for_function("testStream.getAudioTracks()[0].readyState==='live'")
            expect(page.locator('[data-rec-status]')).to_contain_text('جاري التسجيل')
            page.get_by_role('button',name='التالي').tap()
            page.wait_for_function("testStream.getAudioTracks()[0].readyState==='ended'")
            page.wait_for_function("async ()=>Boolean(await getAudioRecord('story30:0:ar'))")
            assert page.evaluate("async ()=>!(await getAudioRecord('story30:1:ar'))")
            page.reload()
            page.get_by_role('button',name='متابعة القراءة').tap()
            expect(page.locator('.chip').first).to_have_text('2/8')
            assert page.evaluate("async ()=>(await getAudioRecord('story30:0:ar')).size>=800")
            assert not errors, errors
            ctx.close()
            print(f'{width}px: offline recording, correct page, closed track, persisted resume')
