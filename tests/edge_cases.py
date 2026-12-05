"""Run after the regular suite in a fresh context, collecting actual Web Audio connections."""
def edge_cases(context,page,cdp):
    page.set_viewport_size({'width':390,'height':844})
    page.add_init_script("""(() => {
        const Native=window.AudioContext;if(!Native)return;
        const metrics=window.audioQA={created:0,live:0,peak:0,firstState:null};
        window.AudioContext=class extends Native {constructor(...a){super(...a);metrics.created++;metrics.firstState=this.state}};
        const oldConnect=GainNode.prototype.connect,oldDisconnect=GainNode.prototype.disconnect;
        GainNode.prototype.connect=function(...a){if(a[0]===this.context.destination&&!this.__qa){this.__qa=true;metrics.live++;metrics.peak=Math.max(metrics.peak,metrics.live)}return oldConnect.apply(this,a)};
        GainNode.prototype.disconnect=function(...a){if(this.__qa){this.__qa=false;metrics.live--}return oldDisconnect.apply(this,a)};
        Object.defineProperty(navigator,'vibrate',{value:undefined,configurable:true});
    })()""")
    page.reload();assert page.locator('#haptic').is_disabled()
    assert page.evaluate('audioQA.created')==0
    page.locator('#pick').click();page.locator('#mobilecatalog [data-game="2"]').click()
    rect=page.locator('#stage').bounding_box()
    def p(x,y,i):return {'x':rect['x']+x*rect['width']/420,'y':rect['y']+y*rect['height']/330,'id':i}
    def send(kind,points):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
    send('touchStart',[p(85,142,1)]);send('touchStart',[p(85,142,1),p(300,142,2)])
    send('touchMove',[p(85,142,1),p(338,142,2)]);page.wait_for_timeout(70)
    assert page.locator('#progress').inner_text()=='0%'
    send('touchCancel',[]);send('touchStart',[p(85,142,3)]);send('touchMove',[p(336,142,3)]);send('touchEnd',[])
    page.locator('#result').wait_for(state='visible');page.locator('#reset').click()
    assert page.locator('#progress').inner_text()=='0%'
    page.locator('#pick').click();page.locator('#mobilecatalog [data-game="0"]').click()
    send('touchStart',[p(68,182,4)]);send('touchEnd',[])
    page.locator('#result').wait_for(state='visible');page.wait_for_timeout(300)
    info=page.evaluate('audioQA');assert info['created']==1 and info['peak']==1 and info['live']==0,info
    page.locator('#audio').click();page.reload();assert page.locator('#audio').get_attribute('aria-pressed')=='false'
    return {'audio_graph':info,'audio_unlocked_by_gesture':True,'mute_restore':True,'missing_vibration_api':True,'secondary_pointer_ignored':True,'cancel_then_regrab':True}

