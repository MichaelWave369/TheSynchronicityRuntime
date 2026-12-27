from playwright.sync_api import sync_playwright
import os
BASE=os.environ.get("READER_URL","http://127.0.0.1:8765/")
CHROMIUM=os.environ.get("CHROMIUM_EXECUTABLE")
OPTIONS={"executable_path":CHROMIUM} if CHROMIUM else {}
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,**OPTIONS,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1440,'height':920},device_scale_factor=1)
 errs=[];page.on('pageerror',lambda err:errs.append(str(err)))
 page.goto(BASE,wait_until='networkidle')
 assert page.get_by_role('heading',name='The Synchronicity Runtime').is_visible()
 assert page.locator('.cover').evaluate('(img)=>img.complete&&img.naturalWidth>0')
 page.get_by_role('button',name='Back cover',exact=True).click()
 assert 'Back_Cover' in page.locator('.cover').get_attribute('src')
 page.get_by_role('button',name='Begin reading').click()
 assert page.get_by_role('heading',name='Dedication').is_visible()
 page.get_by_role('textbox',name='Search the full manuscript').fill('The Table Runtime')
 assert page.locator('.toc-item',has_text='Chapter 26').count()==1
 page.locator('.toc-item',has_text='Chapter 26').click()
 assert page.get_by_role('heading',name='Breaking Bread: The Simplicity of Being Human Together').is_visible()
 page.get_by_role('button',name='Bookmark section').click()
 page.get_by_role('button',name='Saved (1)').click()
 assert page.locator('.toc-item').count()==1
 page.get_by_role('button',name='Increase text size').click()
 assert page.locator('html').evaluate("(e)=>e.style.getPropertyValue('--reading-size')")=='22px'
 page.get_by_role('button',name='Use light theme').click()
 assert page.locator('html').get_attribute('data-theme')=='light'
 page.get_by_role('button',name='Use dark theme').click()
 page.locator('.reading-main').evaluate('(e)=>e.scrollTop=500')
 page.wait_for_timeout(350)
 page.reload(wait_until='networkidle')
 assert page.get_by_role('button',name='Remove section bookmark').is_visible()
 assert page.locator('.reading-main').evaluate('(e)=>e.scrollTop')>=480
 assert page.get_by_role('button',name='Saved (1)').is_visible()
 assert page.get_by_role('link',name='Open this section in original PDF').get_attribute('href').endswith('#page=87')
 assert not errs,errs
 mobile=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True)
 mobile.goto(BASE,wait_until='networkidle')
 mobile.get_by_role('button',name='Begin reading').click()
 assert mobile.get_by_role('heading',name='Dedication').is_visible()
 mobile.get_by_role('button',name='Open table of contents').click()
 mobile.get_by_role('textbox',name='Search the full manuscript').fill('Chapter 9')
 mobile.locator('.toc-item',has_text='Chapter 9 — Notice').click()
 assert mobile.get_by_role('heading',name='Notice',exact=True).is_visible()
 assert mobile.locator('.reading-main').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
 browser.close()
 print('Desktop + mobile smoke PASS: navigation, cover flip, full text search, bookmark, persistence, themes, font size, PDF deep link and no horizontal overflow.')
