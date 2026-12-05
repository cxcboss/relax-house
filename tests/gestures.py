import math, statistics
def circle(n,cx,cy,rx,ry,start=-math.pi/2):
    return [(cx+rx*math.cos(start+2*math.pi*i/n),cy+ry*math.sin(start+2*math.pi*i/n)) for i in range(n)]
def solve_extra(g,v,move,page):
    if g==3:
        paths=[[(95,161),(327,161)]] if v==0 else ([[(99,116),(323,200)]] if v==1 else [[(96,133),(324,133)],[(96,188),(324,188)]])
        for path in paths:move(path)
    elif g==4:
        points=[(118+i%5*46,104+i//5*53) for i in range(15)] if v==0 else ([(210+(i-(n-1)/2)*45,86+j*45) for j,n in enumerate([4,5,4,3]) for i in range(n)] if v==1 else [(210,160)]+circle(6,210,160,42,38)+circle(10,210,160,91,76))
        for point in points:move([point])
    elif g in (5,6,11):
        n=(2 if g==11 else 3)+v
        for i in range(n):
            x=100+220*i/(n-1);y=218-(i%2)*13 if g==6 else 222
            perm=(n-i-1+v)%n
            dest=circle(n,210,121,74,34)[i] if g==5 else ((98+224*perm/(n-1),112-(perm*4 if v==2 else 0)) if g==6 else (210+(i-(n-1)/2)*46,133+(i%2)*12))
            move([(x,y),dest])
        if g==11:move(circle(15,315,200,21,21)*2)
    elif g==7:
        paths=[[(76,202),(113,180),(140,124),(195,104),(254,124),(299,162),(345,131)],[(76,115),(150,103),(260,102),(329,126),(300,158),(150,160),(98,183),(155,213),(330,214)],[(76,203),(115,140),(172,103),(268,102),(327,137),(315,193),(247,216),(174,196),(169,155),(211,132),(258,151),(240,175)]]
        move(paths[v])
    elif g==8:
        for _ in range(v+1):
            move([(210,187),(210,234)]);page.wait_for_timeout(730)
    elif g==9:
        move([(121,101)]);move([(299,101)]);move(circle(20,210,174,44,30)*2)
    elif g==10:
        if v==0:points=circle(17,210,157,82,59)
        elif v==1:
            points=[]
            for i in range(22):
                a=i*math.pi/11;points.append((210+5.8*16*math.sin(a)**3,157-4.8*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))))
        else:points=[(210+math.cos(i*.34)*(10+i*3.4),155+math.sin(i*.34)*(7+i*2.3)) for i in range(25)]
        move(points)
def extra_checks(page,context,cdp):
    # Normal menu controls only. Collect garbage before both endpoint samples.
    def heap():
        cdp.send('HeapProfiler.collectGarbage')
        return cdp.send('Runtime.getHeapUsage')['usedSize']
    def cycle():
        for g in range(12):
            page.locator('#catalog [data-game="'+str(g)+'"]').click()
            page.locator('[data-variant="2"]').click()
    cycle();baseline=heap();before=cdp.send('Memory.getDOMCounters')
    for _ in range(2):cycle()
    end=heap();after=cdp.send('Memory.getDOMCounters')
    assert end-baseline<2_000_000,(baseline,end)
    assert after['documents']<=before['documents']+1
    assert after['nodes']<=before['nodes']+30 and after['jsEventListeners']<=before['jsEventListeners']+8,(before,after)
    page.locator('#catalog [data-game="9"]').click()
    frames=page.evaluate("""()=>new Promise(resolve=>{const a=[];let prev;function sample(t){if(prev)a.push(t-prev);prev=t;if(a.length===90)resolve(a);else requestAnimationFrame(sample)}requestAnimationFrame(sample)})""")
    page.set_viewport_size({'width':320,'height':568});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.set_viewport_size({'width':430,'height':932});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path=str(__import__('pathlib').Path(__file__).resolve().parents[1]/'evidence/06-mobile-mix.png'))
    return {'additional_game_and_variant_switches':72,'warm_heap_bytes':baseline,'end_heap_bytes':end,'dom_before':before,'dom_after':after,'raf_median_ms':statistics.median(frames),'raf_p95_ms':sorted(frames)[85],'raf_samples':len(frames),'narrow_widths_checked':[320,430]}

