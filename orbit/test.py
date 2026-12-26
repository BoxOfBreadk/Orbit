from playwright.sync_api import sync_playwright
import shutil
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 page=b.new_page(viewport={"width":1400,"height":930},reduced_motion='reduce')
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.route("http://localhost/Orbit.html",lambda route:route.fulfill(path="Orbit.html",content_type="text/html"))
 page.goto("http://localhost/Orbit.html")
 page.set_default_timeout(4000)
 page.evaluate("document.fonts.ready")
 assert page.is_visible("#onboarding")
 assert page.locator("#next").is_disabled()
 assert page.evaluate('getComputedStyle(document.querySelector(".intro"),"::after").backgroundImage.startsWith("url(")')
 for i, choice in enumerate(["High school senior","Internship","Technology","Coding","Weekly"]):
  for w in [320,390,540,768,1024,1300]:
   page.set_viewport_size({"width":w,"height":810})
   assert page.evaluate("document.body.scrollWidth")==w
   assert page.evaluate("document.querySelector('#quiz').scrollWidth<=document.querySelector('#quiz').clientWidth")
  page.locator(f'.option input[value="{choice}"]').check()
  if i==2:
   page.locator('.option input[value="Science"]').check()
   page.locator("#prev").click()
   assert page.locator("input[value=Internship]").is_checked()
   page.locator("#next").click()
   assert page.locator("input[value=Science]").is_checked()
  page.locator("#next").click()
 assert "NASA OSTEM" in page.locator("article").first.inner_text()
 page.reload()
 assert page.is_visible("#directory")
 assert page.locator("#sort").input_value()=="For you"
 page.locator("#user").click()
 assert "Weekly" in page.locator(".quiz-link").inner_text()
 page.locator("#editQuiz").click()
 page.locator("#skip").click()
 page.locator("#leave").click()
 assert page.evaluate("data.profile.level")=="High school senior"
 page.evaluate("localStorage.clear()")
 page.reload()
 page.locator("#skip").click()
 assert "2 of 5" in page.locator("#stepCount").inner_text()
 page.locator("#leave").click()
 page.reload()
 assert page.is_visible("#directory")
 assert page.evaluate("data.onboarding")=="skipped"
 assert page.evaluate('getComputedStyle(document.querySelector("#hero"),"::before").backgroundImage.startsWith("url(")')
 for w in (1400,390,820,1024,320,680,450):
  page.set_viewport_size({"width":w,"height":930})
  assert page.evaluate('document.body.scrollWidth')==w
  assert page.locator('article').count()==15
  print(w,page.evaluate('document.body.scrollWidth'),page.locator('article').count(),errors)
 page.set_viewport_size({"width":1280,"height":850})
 page.locator('[data-open="nasa"]').click(timeout=5000)

 page.locator('#plan').click()
 page.locator('#target').fill('2027-02-15')
 page.locator('[data-step="1"]').check()
 page.locator('#plan').click()
 page.locator('[data-save="nasa"]').click()
 page.reload()
 page.locator('[data-page="2"]').click()
 assert "1 of 4" in page.inner_text('#results') and "Feb 15" in page.inner_text('#results')
 page.locator('[data-page="1"]').click()
 assert page.locator('article').count()==1
 page.locator('[data-page="0"]').click()
 page.fill('#query','xyzzy')
 assert page.locator('article').count()==0
 page.locator('.empty button').click()
 for t in range(1,4):
  page.locator(f'[data-type="{t}"]').click()
  assert page.locator('article').count()==5
 page.locator('[data-type="0"]').click()
 page.locator('#filter').click()
 page.locator('[name="level"]').select_option(label="College")
 page.locator('#preferences .primary').click()
 assert page.locator('article').count()==8
 page.locator('#summary button').first.click()
 page.fill('#query','resume')
 assert 'Résumé' in page.inner_text('#results')
 page.fill('#query','')
 page.locator('#filter').click()
 page.locator('[name="level"]').select_option(label="Grade 9")
 page.locator('#preferences .primary').click()
 page.locator('[data-type="1"]').click()
 assert 'Carson Scholarship' in page.inner_text('#results')
 page.locator('#summary button').first.click()
 page.locator('#user').click()
 page.locator('[name=nick]').fill('Alex')
 page.locator('label:has([value=Health])').click()
 page.locator('#preferences .primary').click()
 assert 'Summer Internship Program' in page.locator('article').first.inner_text()
 page.locator('[data-open="nasa"]').click()
 page.locator('.prep').click()
 assert 'CS50' in page.inner_text('#modalTitle')
 page.locator('.back').click()
 page.locator('#remove').click()
 page.locator('#confirm').click()
 page.locator('[data-page="2"]').click()
 assert page.locator('article').count()==0
 assert not errors,errors
 print('Passed')
