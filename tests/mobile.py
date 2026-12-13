"""Run UI checks in fresh browser profiles. No real user data is read or changed."""
from argparse import ArgumentParser
from pathlib import Path
import os
from playwright.sync_api import sync_playwright, expect

def test(browser, base, width, height, full, screenshots):
    phone = width <= 720
    context = browser.new_context(viewport={"width": width, "height": height},
        is_mobile=phone, has_touch=phone, locale="zh-CN", reduced_motion="reduce")
    page = context.new_page()
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    loc = page.locator

    def check(name):
        problems = page.evaluate("""() => {
          const boxes = [document.documentElement, ...document.querySelectorAll(
            'nav,.bar,.quick-search,.section-head,.tabs,.paircard,.daypanel,.diarybuttons,.criteria,dialog[open],dialog[open] .sheet-body,dialog[open] .sheet-foot'
          )]
          return boxes.filter(e => e.clientWidth && e.scrollWidth > e.clientWidth+2)
            .map(e => [e.className || e.tagName,e.scrollWidth,e.clientWidth])
        }""")
        assert not problems, (name, width, problems)
        assert not errors, errors
        if screenshots:
            page.evaluate("""()=>Promise.all([...document.images]
              .filter(img=>img.getBoundingClientRect().top<innerHeight && img.getBoundingClientRect().bottom>0 && img.offsetWidth)
              .map(img=>{img.loading='eager';return img.decode().catch(()=>{throw Error(img.src)})}))""")
            page.screenshot(path=screenshots/f"{width}-{name}.png", animations="disabled")

    def tap(action, value=None, prefix=""):
        target = prefix + f'[data-go="{action}"]'
        if value is not None:
            target += f'[data-v="{value}"]'
        button = loc(target + ':visible').first
        if phone:
            button.tap()
        else:
            button.click()

    def close():
        tap('close', prefix='.sheet-head ')

    try:
        assert page.goto(base, timeout=60000).ok
        expect(loc('.card')).to_have_count(30)
        check('home')
        if phone:
            assert loc('.card').first.bounding_box()['y'] < loc('nav').bounding_box()['y']
            tap('search')
            loc('#lookup').fill('西红柿')
            expect(loc('#hits')).to_contain_text('番茄炒蛋')
            check('search')
            tap('fromSearch',0)
            close()
            expect(loc('#lookup')).to_have_value('西红柿')
            close()
        tap('need','直接做')
        expect(loc('.card')).to_have_count(4)
        tap('need','差 1 样')
        expect(loc('.card')).to_have_count(14)
        tap('need','全部')
        tap('priority','小青菜')
        expect(loc('.card h3').first).to_have_text('香菇炒青菜')
        tap('priority','小青菜')
        tap('manage')
        check('fridge')
        loc('#query').fill('马铃薯')
        expect(loc('.picked')).to_contain_text('土豆')
        close()
        tap('filters')
        check('filters')
        tap('length',10)
        loc('#searchTerm').fill('西红柿')
        tap('applyFilter')
        expect(loc('.card h3').first).to_have_text('番茄炒蛋')
        tap('nofilter')
        tap('heart',0,prefix='.card ')
        tap('save')
        expect(loc('.card')).to_have_count(1)
        check('saved')
        tap('home',prefix='nav ')
        tap('boost')
        check('boost')
        tap('option','牛奶')
        expect(loc('.compare')).to_contain_text('牛奶')
        tap('option','豆腐')
        tap('tryPair')
        expect(loc('.pairPage h2').first).to_contain_text('15 组')
        check('pair')
        tap('choose')
        expect(loc('.chosen .sums')).to_contain_text('500 克')
        check('chosen')
        k = loc('.chosen .macros b').first
        initial = int(k.inner_text())
        tap('tofu','南豆腐')
        assert initial-int(k.inner_text())==100
        tap('pairBuy')
        expect(loc('.buyrow')).to_have_count(1)
        expect(loc('.buyrow')).to_contain_text('500 克')
        check('basket')
        tap('tick','豆腐')
        tap('put')
        tap('home',prefix='nav ')
        tap('need','直接做')
        expect(loc('.card')).to_have_count(7)
        tap('dish',0)
        check('detail')
        tap('portion',1)
        expect(loc('#people')).to_have_text('3 人份')
        tap('portion',-1)
        tap('adjust')
        loc('#g2').fill('6')
        tap('keepAmount')
        expect(loc('#amounts .macros b').first).to_have_text('158')
        tap('diaryAdd')
        loc('#qty').fill('0.5')
        tap('commitLog')
        expect(loc('.daypanel .macros b').first).to_have_text('79')
        check('journal')
        tap('manual','pack')
        check('pack')
        if full:
            assert loc('[data-go="commitLog"]').is_disabled()
            for key,value in [('foodname','原味酸奶'),('packK','418.4'),('packP','3'),
                              ('packF','4'),('packC','5'),('qty','150')]:
                loc('#'+key).fill(value)
            tap('commitLog')
            expect(loc('.daypanel .macros b').first).to_have_text('229')
            tap('removeLog',1)
            tap('undo')
            expect(loc('.logrow')).to_have_count(2)
            tap('manual','food')
            loc('#single').select_option('鸡蛋')
            tap('commitLog')
            expect(loc('.logrow')).to_have_count(3)
            page.reload()
            tap('journal')
            expect(loc('.logrow')).to_have_count(3)
            tap('home',prefix='nav ')
            tap('dish',0)
            tap('cook')
            tap('next')
            tap('recheck')
            tap('resume')
            expect(loc('.sheet-body')).to_contain_text('第 2 / 3 步')
            tap('next')
            tap('next')
            loc('.finishrow input').first.check()
            tap('finish')
            expect(loc('.chip')).to_have_count(5)
            tap('undo')
            expect(loc('.chip')).to_have_count(6)
            tap('add')
            tap('empty')
            tap('apply')
            expect(loc('.chip')).to_have_count(0)
            check('empty')
            tap('add')
            for item in loc('.choicegrid button').all():
                if item.get_attribute('aria-pressed') == 'false':
                    item.click()
            tap('apply')
            expect(loc('.chip')).to_have_count(24)
            page.evaluate('scrollTo(0,0)')
            check('full')
            tap('manage')
            tap('demo',prefix='dialog ')
            tap('apply')
            expect(loc('.chip')).to_have_count(5)
            tap('settings')
            check('settings')
            loc('dialog a[href="./brief.html"]').click()
            expect(loc('h1')).to_contain_text('只多买一样')
            check('guide')
            loc('header a').click()
            expect(loc('.card')).to_have_count(30)
            if browser.browser_type.name == 'chromium':
                page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
                context.set_offline(True)
                page.reload()
                expect(loc('.card')).to_have_count(30)
                tap('save')
                expect(loc('.card')).to_have_count(1)
                tap('dish',0)
                assert page.locator('.bigpic img').evaluate('async img=>{await img.decode();return img.naturalWidth>0}')
                check('offline')
        assert not errors, errors
        print(browser.browser_type.name,width,height,'PASS', 'extended' if full else 'standard', flush=True)
    except Exception:
        if screenshots:
            page.screenshot(path=screenshots/f'{width}-failure.png')
        print('Failed',width,page.url,errors,flush=True)
        raise
    finally:
        context.close()

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--url',default='http://127.0.0.1:49176/')
    parser.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
    parser.add_argument('--sizes',nargs='+',default=['320x568','390x844','430x932','768x1024','1280x880'])
    parser.add_argument('--shots',type=Path)
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=getattr(pw,args.engine).launch(executable_path=os.getenv('TEST_BROWSER'))
        for size in args.sizes:
            w,h=map(int,size.split('x'))
            test(browser,args.url,w,h,w in (320,390),args.shots)
        browser.close()
