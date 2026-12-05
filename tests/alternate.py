"""Second-pass checks for wrong direction, shortcuts, cancelled drags and replay."""
from workshop import Bench,check,record,sync_playwright,os,paths,xyline,errors
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/google-chrome'),args=['--no-sandbox'])
 q=Bench(b,390,844,True,'chromium')
 q.select(0,1);q.tap(132,184);q.tap(244,152);q.action('试推首牌');q.p.wait_for_function("document.querySelector('#hint').textContent.includes('链条停了')");q.clear();q.tap(132,184);q.action('试推首牌');q.award('direction-fix');q.click('返回工作台');record('wrong-domino-orientation',recovered=True)
 q.select(0,2);q.tap(136,223);q.tap(256,223);q.action('试推首牌');r=q.award('only-main-bell');check('主铃响起' in r and '匠心挑战完成' not in r,'bonus indistinguishable');q.click('再玩一次');q.tap(136,223);q.tap(256,223);q.tap(240,159);q.tap(240,159);q.action('试推首牌');q.award('both-bells');check(q.p.locator('#paneltitle').inner_text()=='再次修好','duplicate reward');q.click('返回工作台');record('short-vs-bonus-route',outcomes=['主铃','双铃'],repeat='再次修好')
 q.select(1,0);q.action('软刷');q.motion([(100,148),(130,148)]*4);hint=q.hint();q.select(1,0);check('1 / 3' in q.hint() and q.hint()==hint,'reselect erased clean');record('reselect-preserves-clean',state=hint)
 q.select(2,0);q.motion([(76,143),(293,145)]);check('折痕' in q.hint(),'teleport accepted');q.clear();q.action('压平折痕')
 q.motion(xyline((76,143),(121,143)),cancel=True);q.motion(xyline((220,145),(293,145)));q.clear();q.motion(xyline((121,143),(177,142))+xyline((177,142),(293,145))[1:],18);q.award('cancel-regrip');q.click('返回工作台');record('film-teleport-cancel-regrip',recovered=True)
 q.select(3,2);q.motion([(184,80),(200,320)]);q.clear();check('导轨' in q.hint(),'ball teleported');q.tap(125,251);q.action('放一颗滚珠');q.award('physical-travel');q.click('返回工作台');record('marble-no-drag-teleport',recovered=True)
 q.select(4,0);q.motion([(163,306),(135,190)],cancel=True);q.motion([(305,200),(100,180)]*5);q.action('上发条');q.p.wait_for_timeout(770);check('断口' in q.hint(),'cancelled or waggled gear connected');q.motion([(237,306),(135,190)]);q.action('上发条');q.p.wait_for_timeout(770);check('相撞' in q.hint(),'oversize gear worked');q.motion([(135,190),(237,306)]);q.motion([(163,306),(135,190)]);q.action('上发条');q.award('oversize-fix');q.click('返回工作台');record('gear-cancel-waggle-overlap',recovered=True)
 q.p.locator('#sound').click();q.p.reload();check(q.p.locator('#sound').inner_text()=='音效 关','muted pref lost');q.close();b.close();check(not errors,str(errors));record('console',errors=errors)
