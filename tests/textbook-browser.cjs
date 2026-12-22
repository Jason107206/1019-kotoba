'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    for(const [width,language] of [[360,'en'],[1440,'zh-Hant']]){
      const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'});
      page.setDefaultTimeout(5000);
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(process.env.KOTOBA_TEST_URL||'http://127.0.0.1:4173');
      await page.evaluate(lang=>{state.language=lang;navigate('vocabulary-menu');},language);
      const group=id=>page.locator('#chip-learning-vocabulary-group-'+id);
      const cards=page.locator('[data-lexical-id]');
      assert.equal(await cards.count(),146);
      assert.match(await group('countries').innerText(),language==='en'?/Countries \(25\)/:/國家 \(25\)/);
      await group('countries').click();
      await group('occupations').click();
      assert.equal(await cards.count(),29);
      await page.locator('#chip-learning-vocabulary-chapter-1').click();
      assert.equal(await cards.count(),14);
      assert.equal(await group('commute').count(),0);
      assert.match(await group('countries').innerText(),/\(10\)/);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await page.reload();
      await page.evaluate(()=>navigate('vocabulary-menu'));
      for(const id of ['countries','occupations'])assert.equal(await group(id).getAttribute('aria-pressed'),'true');
      await group('occupations').click();
      const ids=await cards.evaluateAll(nodes=>nodes.map(n=>n.dataset.lexicalId));
      assert.equal(ids.length,10);
      await page.locator('[data-learning-start="rebuild"]').click();
      assert.deepEqual((await page.evaluate(()=>state.round.ids)).sort(),ids.sort());
      assert.deepEqual(errors,[]);
      await page.close();
    }
    console.log('PASS: bilingual category counts, multi-select, chapter changes, reload and Rebuild.');
  }finally{await browser.close();}
})();
