"""Browser inputs only; all assertions read visible DOM, canvas captures, or persisted player progress."""
import os, math, json, time, threading, http.server, functools
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get('EVIDENCE',str(ROOT/'review-v2')))
OUT.mkdir(exist_ok=True,parents=True)
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=ROOT/'dist'))
threading.Thread(target=server.serve_forever,daemon=True).start()
BASE=os.environ.get('GAME_URL',f'http://127.0.0.1:{server.server_port}/')
errors=[]; findings=[]
def record(k,**data):
    findings.append(dict(check=k,**data));(OUT/'results.json').write_text(json.dumps(findings,ensure_ascii=False,indent=2));print(k,data,flush=True)
def check(yes,reason):
    if not yes:raise AssertionError(reason)
class Bench:
    def __init__(self,browser,width,height,touch,engine):
        self.w=width;self.h=height;self.engine=engine;self.touch=touch
        self.ctx=browser.new_context(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch,device_scale_factor=1)
        self.p=p=self.ctx.new_page();p.set_default_timeout(5500);p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        p.goto(BASE);p.get_by_role('button',name='试推首牌').wait_for();self.cdp=self.ctx.new_cdp_session(p) if touch and engine=='chromium' else None
    def shot(self,n):
        self.p.locator('#stage[data-material=ready]').wait_for()
        self.p.screenshot(path=OUT/f'{self.engine}-{self.w}x{self.h}-{n}.png')
    def hint(self):return self.p.locator('#hint').inner_text()
    def click(self,name):self.p.get_by_role('button',name=name,exact=True).click()
    def select(self,g,v):
        self.click('选择玩具和关卡');self.p.locator(f'[data-choice="{g}-{v}"]').click()
    def xy(self,pt):
        r=self.p.locator('#stage').bounding_box();return [r['x']+pt[0]*r['width']/400,r['y']+pt[1]*r['height']/400]
    def motion(self,points,pause=9,cancel=False):
        pts=[self.xy(a) for a in points];p=self.p
        if self.cdp:
            for i,(x,y) in enumerate(pts):
                self.cdp.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',touchPoints=[dict(x=x,y=y,id=1)]));p.wait_for_timeout(pause)
            self.cdp.send('Input.dispatchTouchEvent',dict(type='touchCancel' if cancel else 'touchEnd',touchPoints=[]))
        else:
            p.mouse.move(*pts[0]);p.mouse.down()
            for a in pts[1:]:p.mouse.move(*a);p.wait_for_timeout(pause)
            p.mouse.up()
    def tap(self,x,y):self.motion([(x,y)])
    def action(self,name):self.p.locator('#actions').get_by_role('button',name=name,exact=True).click()
    def clear(self):check(not self.p.locator('#panel').is_visible(),'unexpected completion or dialog')
    def award(self,code):
        self.p.locator('.award').wait_for(timeout=12000);text=self.p.locator('.award').inner_text();self.shot(code+'-win');check('下一件' in text,'no result');return text.replace('\n',' ')
    def close(self):self.ctx.close()
def xyline(start,end,step=7):
    x,y=start;X,Y=end;n=max(1,math.ceil(math.hypot(x-X,y-Y)/step));return [(x+(X-x)*i/n,y+(Y-y)*i/n) for i in range(n+1)]
def domino(q,v):
    q.action('试推首牌');q.p.wait_for_function("document.querySelector('#hint').textContent.includes('链条停了')");q.clear();error=q.hint()
    holes=[[(140,219,1)],[(132,184,2),(244,152,1)],[(136,223,1),(256,223,1),(240,159,2)]][v]
    for x,y,n in holes:
        for _ in range(n):q.tap(x,y)
    q.shot(f'0{v}-work');q.action('试推首牌');return error
def clean(q,v):
    targets=[[(115,148,[0]),(236,197,[2]),(281,151,[0])],[(100,160,[1,2]),(192,205,[2]),(282,151,[1,2]),(284,263,[0])],[(97,137,[1,2]),(187,242,[0,2]),(294,154,[0,2]),(101,270,[0]),(284,264,[1,2])]][v]
    tools=['软刷','棉签','绒布'];x,y,_=targets[0];q.action('绒布');q.motion([(x-10,y),(x+10,y),(x-10,y)]);q.clear();error=q.hint();check('换' in error,'wrong tool did not reveal material')
    for j,(x,y,layers) in enumerate(targets):
        for tool in layers:
            q.action(tools[tool]);q.motion([(x-15,y),(x+15,y)]*4)
        if j==0:q.shot(f'1{v}-work')
    return error
paths=[ [[(76,143),(177,142),(293,145)]], [[(86,248),(138,206),(198,175),(270,118)]], [[(76,149),(139,150),(190,166)],[(190,253),(227,204),(270,165),(305,133)]] ]
def film(q,v):
    x,y=paths[v][0][0];q.motion([(x,y),(x+6,y+63)]);q.clear();error=q.hint();check('折痕' in error,'wrong pull did not fold');q.shot(f'2{v}-work');q.action('压平折痕')
    for path in paths[v]:
        pts=[path[0]]
        for a,b in zip(path,path[1:]):pts+=xyline(a,b,6)[1:]
        q.motion(pts,18)
    return error
def marble(q,v):
    buttons=[[(198,146)],[(200,132),(170,218)],[(192,125),(205,191),(125,251)]][v];q.action('放一颗滚珠');q.p.wait_for_function("document.querySelector('#hint').textContent.includes('别的杯')",timeout=12000)
    q.clear();error=q.hint()
    for i in [ [0],[1],[2] ][v]:q.tap(*buttons[i])
    q.action('放一颗滚珠');q.p.wait_for_timeout(510);q.shot(f'3{v}-work');return error
def gear(q,v):
    q.action('上发条');q.p.wait_for_timeout(800);q.clear();error=q.hint();check('断口' in error,'empty train should stop')
    moves=[[(0,135,190)],[(1,124,213),(0,184,213)],[(0,111,215),(1,171,215),(2,171,155)]][v]
    for part,x,y in moves:
        px=200+(part-([2,3,4][v]-1)/2)*74;q.motion([(px,306),(px,288),(x,y)])
    if v==1:
        q.action('上发条');q.p.wait_for_timeout(750);check('刻度' in q.hint(),'wrong ratio should miss');q.action('动力 ×1')
    q.shot(f'4{v}-work');q.action('上发条');return error
def viewport(browser,width,height,engine):
    q=Bench(browser,width,height,width<600,engine);q.shot('start')
    h=q.p.locator('#retry').bounding_box();r=q.p.locator('#stage').bounding_box()
    check(r['width']>=210 and h['x']>=0 and h['y']+h['height']<=height+1,'inaccessible workshop')
    q.tap(140,219);q.shot('interaction');q.action('试推首牌');s=q.award('sample')
    btn=q.p.get_by_role('button',name='下一件',exact=True).bounding_box();dlg=q.p.locator('#panel').bounding_box()
    check(btn['y']+btn['height']<=min(height,dlg['y']+dlg['height'])+1,'next button outside result sheet')
    q.close();record('viewport',engine=engine,size=[width,height],stage=r,footer_bottom=round(h['y']+h['height']),result=s)
def levels(browser,engine):
    q=Bench(browser,390,844,True,engine)
    q.motion([(140,219),(148,222)],cancel=True);q.p.locator('#retry').click()
    for g,play in enumerate([domino,clean,film,marble,gear]):
        for v in range(3):
            code=f'{g}{v}';q.select(g,v);q.shot(code+'-start');err=play(q,v);result=q.award(code);record('level',game=g+1,level=v+1,negative=err,result=result)
            q.click('返回工作台')
    q.p.reload();q.click('选择玩具和关卡');check(sum(('✓' in x or '★' in x) for x in q.p.locator('[data-choice]').all_text_contents())==15,'missing save');q.click('返回工作台')
    q.p.locator('#shelf').click();q.p.locator('.inv button').last.click();q.click('架位 2');check('双轴月钟' in q.p.locator('.shelfgrid button').nth(1).inner_text(),'shelf placement');q.shot('collection');q.close();record('save-and-shelf',completed=15,placed='双轴月钟')
if __name__=='__main__':
    with sync_playwright() as pw:
        for engine in os.getenv('ENGINES','chromium').split(','):
            kwargs={'executable_path':os.getenv('CHROMIUM','/usr/bin/google-chrome'),'args':['--no-sandbox']} if engine=='chromium' else {}
            browser=getattr(pw,engine).launch(**kwargs)
            if os.getenv('ONLY')!='viewport':levels(browser,engine)
            if os.getenv('ONLY')!='levels':
                for w,h in [(320,568),(360,800),(390,844),(430,932),(844,390),(1440,900)]:viewport(browser,w,h,engine)
            browser.close()
    check(not errors,str(errors));record('page-errors',errors=errors)
