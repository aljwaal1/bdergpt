"""Run with CHROMIUM_EXEC set (optional) and a staged output directory as argument."""
from functools import partial
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import os, sys
kind='badr'
path=Path(sys.argv[1]).resolve()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=path))
Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXEC'),args=['--no-sandbox'])
 for width in (320,390):
  c=b.new_context(viewport={'width':width,'height':810},is_mobile=True,has_touch=True)
  page=c.new_page(); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{srv.server_port}/'+('ios-web/' if kind=='badr' else ''))
  page.wait_for_function('() => !!navigator.serviceWorker.controller')
  c.set_offline(True);page.reload()
  page.locator('.nav button').nth(2).click()
  page.locator('[data-story-filter="human"]').click(timeout=2500)
  expect(page.locator('[data-story-id]')).to_have_count(1)
  expect(page.locator('[data-story-id="30"]')).to_be_visible()
  page.locator('[data-story-id="30"]').click()
  page.get_by_role('button',name='التالي',exact=True).click()
  page.get_by_role('button',name='القصص',exact=True).first.click()
  page.locator('[data-story-filter="all"]').click()
  page.locator('[data-story-id="0"]').click()
  page.get_by_role('button',name='التالي',exact=True).click()
  page.get_by_role('button',name='التالي',exact=True).click()
  page.reload()
  page.locator('.nav button').nth(2).click()
  page.locator('[data-story-filter="continue"]').click()
  expect(page.locator('[data-story-id]')).to_have_count(2)
  expect(page.locator('[data-story-id="0"]')).to_contain_text('الصفحة 3')
  expect(page.locator('[data-story-id="30"]')).to_contain_text('الصفحة 2')
  page.locator('[data-story-id="30"]').click()
  expect(page.locator('.storyText')).to_contain_text('زَرَافَتَانِ')
  assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), (kind,width)
  assert not errors, errors
  print(width,'offline PASS')
  c.close()
 b.close()

