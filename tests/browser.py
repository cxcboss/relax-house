"""Black-box toy-house tests. Start the static server and set GAME_URL if needed."""
import argparse, json, math, mimetypes, os, statistics, time
from urllib.parse import urlparse, unquote
from pathlib import Path
from gestures import solve_extra, extra_checks
from edge_cases import edge_cases
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get('EVIDENCE_DIR', ROOT/'evidence'))
OUT.mkdir(parents=True,exist_ok=True)
URL=os.environ.get('GAME_URL','http://localhost/')
def run(first):
    errors=[]; passed=[]; latency=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
        context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2)
        if 'GAME_URL' not in os.environ:
            def serve(route):
                path=(ROOT/'dist'/unquote(urlparse(route.request.url).path).strip('/')).resolve()
                if path==ROOT/'dist':path=path/'index.html'
                if path.is_relative_to(ROOT/'dist') and path.is_file():
                    route.fulfill(path=path,content_type=mimetypes.guess_type(str(path))[0] or 'application/octet-stream')
                else:route.fulfill(status=404,body='')
            context.route('http://localhost/**',serve)
        page=context.new_page()
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
        page.goto(URL); page.wait_for_selector('#levelcaption:not(:empty)')
        cdp=context.new_cdp_session(page)
        def box():
            r=page.locator('#stage').bounding_box(); s=min(r['width']/420,r['height']/330)
            return r['x']+(r['width']-420*s)/2,r['y']+(r['height']-330*s)/2,s
        def gesture(pts,touch=True,cancel=False):
            x0,y0,s=box(); pp=[(x0+x*s,y0+y*s) for x,y in pts]
            if touch:
                for i,(x,y) in enumerate(pp):
                    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart' if i==0 else 'touchMove','touchPoints':[{'x':x,'y':y,'id':1}]})
                cdp.send('Input.dispatchTouchEvent',{'type':'touchCancel' if cancel else 'touchEnd','touchPoints':[]})
            else:
                page.mouse.move(*pp[0]);page.mouse.down()
                for point in pp[1:]:
                    page.mouse.move(*point,steps=2);page.wait_for_timeout(18)
                page.mouse.up()
        def select(g,v):
            page.locator('#pick').click();page.locator('#mobilecatalog [data-game="'+str(g)+'"]').click()
            page.locator('[data-variant="'+str(v)+'"]').click()
            page.wait_for_timeout(70)
        def solve(g,v,touch):
            move=lambda pts:gesture(pts,touch)
            if g==0:move([[(68,182),(68,166),(68,168)][v]])
            if g==1:
                pts=[]
                for row in range(6):
                    y=80+row*31; pts.extend([(75,y),(348,y)] if row%2==0 else [(348,y),(75,y)])
                move(pts)
            if g==2:move([[(85,142),(340,142)],[(210,82),(210,238)],[(88,85),(336,235)]][v])
            if g>=3:solve_extra(g,v,move,page)
        page.screenshot(path=OUT/'01-mobile-domino.png')
        for g in range(3 if first else 12):
            for v in range(3):
                select(g,v)
                for rep in range(2):
                    start=time.monotonic();solve(g,v,rep==0)
                    try:page.locator('#result').wait_for(state='visible',timeout=5000)
                    except Exception:
                        page.screenshot(path=OUT/'diagnostic.png');print(f'Failed game={g} level={v} rep={rep} progress={page.locator("#progress").inner_text()}',flush=True);raise
                    latency.append(round(time.monotonic()-start,3));passed.append([g,v,'touch' if rep==0 else 'mouse'])
                    if rep==0:
                        page.locator('#replay').click();page.wait_for_selector('#stage[aria-busy=false]');page.wait_for_timeout(65)
                print(f'OK {g+1:02} / {v+1}',flush=True)
        select(1,1);gesture([(80,92),(232,115)],True,True)
        before=page.locator('#progress').inner_text();page.locator('#reset').click();assert page.locator('#progress').inner_text()=='0%'
        gesture([(77,99),(210,138)]);page.screenshot(path=OUT/'02-mobile-glass.png')
        select(2,2);gesture([(88,85),(197,159)]);page.screenshot(path=OUT/'03-mobile-film.png')
        page.locator('#home').click();page.locator('#inventory button').first.click()
        assert '月牙骨牌' in page.locator('#roomtip').inner_text()
        page.locator('[data-slot="8"]').tap()
        page.wait_for_function("JSON.parse(localStorage.getItem('little-toy-house-v1')).slots[8] === 0",timeout=3000)
        state=page.evaluate("JSON.parse(localStorage.getItem('little-toy-house-v1'))");assert state['slots'][8]==0
        page.screenshot(path=OUT/'04-mobile-room.png');page.reload()
        assert page.locator('#count').inner_text()==str(len(passed)//2)
        assert page.evaluate("JSON.parse(localStorage.getItem('little-toy-house-v1')).slots[8]")==0
        page.set_viewport_size({'width':1280,'height':850});page.screenshot(path=OUT/'05-desktop.png')
        assert not errors,errors
        report={'browser':browser.version,'url':URL,'passes':passed,'mobile':[390,844],'desktop':[1280,850],'console_errors':errors,'cancel_progress_before_reset':before,'save_restore':True,'longest_automated_solve_seconds':max(latency)}
        if not first:
            report.update(extra_checks(page,context,cdp));report.update(edge_cases(context,page,cdp));assert not errors,errors
        (OUT/('first-three.json' if first else 'acceptance.json')).write_text(json.dumps(report,indent=2,ensure_ascii=False))
        browser.close()
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--first',action='store_true')
    run(parser.parse_args().first)

