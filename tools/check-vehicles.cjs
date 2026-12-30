// Optional browser regression test. Run with Playwright and a locally installed browser.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const engine=process.argv[2]||'chromium';
const url=pathToFileURL(path.resolve(__dirname,'../docs/index.html'));

async function check(browser,mobile){
  const page=await browser.newPage({
    viewport:mobile?{width:390,height:844}:{width:1380,height:866},
    hasTouch:mobile,deviceScaleFactor:mobile?2:1
  });
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url.href+(mobile?'?lang=id':'?lang=en'));
  await page.waitForFunction(()=>document.body.dataset.ready==='true');
  if(await page.getAttribute('#play','data-playing')==='true')await page.click('#play');
  await page.click('.simFace');
  await page.fill('#clockTime','07:30');
  await page.click('[data-action=applyTime]');

  const result=await page.evaluate(async()=>{
    const m=BaliMap,canvas=document.getElementById('vehicles'),ctx=canvas.getContext('2d');
    const paint=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    const active=T.vehicles(27000);
    let tested=0;
    // Read actual paint and hit targets. A shared symbol must give access
    // to each of the scheduled runs under it.
    async function verify(label,include=()=>true){
      await paint();
      const {x0,x1,y0,y1}=m.stage().port;
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      let count=0;
      for(const v of active){
        if(!include(v.d.l))continue;
        const [x,y]=m.screen(v);
        if(x<x0+20||x>x1-20||y<y0+20||y>y1-20)continue;
        const cx=Math.round(x*canvas.width/innerWidth),cy=Math.round(y*canvas.height/innerHeight);
        let alpha=0;
        for(let i=cx-2;i<=cx+2;i++)for(let j=cy-2;j<=cy+2;j++){
          alpha=Math.max(alpha,pixels[4*(j*canvas.width+i)+3]);
        }
        const hit=m.hit(x,y,true),options=hit.group||[hit.v];
        const found=options.some(r=>r?.d===v.d&&r.origin===v.origin);
        if(!alpha||!found)throw Error(label+' lost '+v.d.l.code+' at '+v.origin);
        count++;
      }
      if(!count)throw Error('No runs checked for '+label);
      tested+=count;
    }
    m.region('bali',0);
    await verify('overview');
    for(const z of [29,30,31,55,112,255,520,940,112]){
      m.go(T.S.pup,z,0);
      await verify('zoom '+z);
      m.go({x:T.S.pup.x+12000/z,y:T.S.pup.y-4000/z},z,0);
      await verify('pan '+z);
    }
    m.set({focus:T.L.B54});
    m.fit(T.L.B54.nodes,0);
    await verify('B54',l=>l===T.L.B54);
    m.set({focus:null,vehicles:false});
    await paint();
    if(ctx.getImageData(0,0,canvas.width,canvas.height).data.some(Boolean))throw Error('Layer did not turn off');
    m.set({vehicles:true});
    m.go(T.S.pup,520,0);
    await verify('interchange');
    return {tested,point:m.screen(T.S.pup)};
  });
  if(mobile)await page.touchscreen.tap(...result.point);
  else await page.mouse.click(...result.point);
  const menu=page.locator('#popover');
  await menu.waitFor();
  assert.equal(await menu.locator('[data-action=departure]').count(),4);
  await menu.locator('[data-id^="B13|"]').click();
  await page.waitForSelector('#vehicleInfo');
  await page.evaluate(()=>BaliMap.zoom(1.2,undefined,undefined,0));
  assert.equal(await page.evaluate(()=>BaliMap.stage().follow?.d.l.code),'B13');
  assert.deepEqual(errors,[]);
  console.log(engine,mobile?'phone':'desktop',result.tested,'markers checked');
  await page.close();
}

(async()=>{
  const browser=await require('playwright')[engine].launch({headless:true});
  try{await check(browser,false);await check(browser,true)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
