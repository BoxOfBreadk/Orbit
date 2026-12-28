"""Browser integration checks with deterministic API responses. Run from repo root."""
import shutil
from playwright.sync_api import sync_playwright, expect

STATUS = dict(indexed=7950, updated=1780000000, directories=9, brave=False)
MATCH = dict(kind=2, title='Data & design <em>internship</em>', url='https://www.nasa.gov/careers/test',
             source='www.nasa.gov', checked=1780000000, due='2029-02-03', directory=False,
             excerpt='Use Python to explore images from the telescope.')
RESULT = dict(**STATUS, matches=[dict(MATCH,url='javascript:alert(1)'), MATCH, MATCH],
              highlight=dict(source=2,quote=MATCH['excerpt']),question='Which Python tools will interns use?')

def run():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport=dict(width=390,height=850),reduced_motion='reduce')
        errors=[]
        requests=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.route('http://localhost/',lambda r:r.fulfill(path='Orbit.html',content_type='text/html'))
        page.route('**/api/status',lambda r:r.fulfill(json=STATUS))
        def respond(route):
            body=route.request.post_data_json
            requests.append(body)
            if body['q']=='busy':
                return route.fulfill(status=429,json={})
            if body['q']=='offline':
                return route.abort()
            if body['q']=='nothing':
                return route.fulfill(json=dict(**STATUS,matches=[]))
            return route.fulfill(json=RESULT)
        page.route('**/api/search',respond)
        page.goto('http://localhost/')
        for val in ['High school senior','Internship','Technology','Coding','Weekly']:
            page.locator(f'.option input[value="{val}"]').check()
            page.click('#next')
        expect(page.locator('.web-card')).to_have_count(1)
        assert requests==[dict(q='',kind=0,level='High school senior',goals=['Internship'],topics=['Technology'],skills=['Coding'])]
        expect(page.locator('.web-card h2')).to_have_text(MATCH['title'])
        expect(page.locator('article em')).to_have_count(0)
        expect(page.locator('.evidence a')).to_have_attribute('href',MATCH['url'])
        expect(page.locator('.followup')).to_contain_text(RESULT['question'])
        assert page.evaluate("document.body.scrollWidth===innerWidth")
        page.locator('.web-card .mark').click()
        page.locator('.web-card .link').click()
        expect(page.locator('dialog a.primary')).to_have_attribute('href',MATCH['url'])
        page.click('#plan')
        page.locator('[data-step="0"]').check()
        page.click('#plan')
        page.reload()
        page.click('[data-page="1"]')
        expect(page.locator('.web-card h2')).to_have_text(MATCH['title'])
        page.click('[data-page="2"]')
        expect(page.locator('.web-card')).to_contain_text('1 of 4')
        page.click('[data-page="0"]')
        page.click('[data-type="2"]')
        expect(page.locator('.evidence')).to_be_visible()
        assert requests[-1]['kind']==2
        page.click('#filter')
        page.select_option('select[name="level"]',label='College')
        page.click('#preferences .primary')
        expect(page.locator('.evidence')).to_be_visible()
        assert requests[-1]['level']=='College'
        for q,message in [('busy','busy'),('offline','catalog results'),('nothing','No web matches'),('astronomy','1 web match')]:
            page.fill('#query',q)
            page.press('#query','Enter')
            expect(page.locator('#webPanel')).to_contain_text(message)
            assert requests[-1]['q']==q
        page.route('**/api/search',lambda r:r.fulfill(json={**RESULT,'highlight':{'source':2,'quote':'not in the source'}}))
        page.click('#retryWeb')
        expect(page.locator('.evidence')).to_have_count(0)
        expect(page.locator('.web-card')).to_have_count(1)
        page.route('**/api/search',lambda r:r.abort())
        page.fill('#query','nasa')
        page.click('#runSearch')
        expect(page.locator('#webPanel')).to_contain_text('catalog results')
        expect(page.locator('[data-open=nasa]')).to_be_visible()
        assert not errors,errors
        browser.close()
        print("Passed retrieval, quiz privacy, filters, citations, web bookmarks, planner and error handling.")

if __name__=='__main__':
    run()
