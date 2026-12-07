import assert from 'node:assert/strict';
import {chromium as playwright} from 'playwright-core';
import chromium from '@sparticuz/chromium';
const browser=await playwright.launch({executablePath:process.env.BROWSER_EXECUTABLE||await chromium.executablePath(),args:[...chromium.args,'--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.PREVIEW_URL||'http://127.0.0.1:4173')+'/?qa');await page.waitForSelector('#loading.hidden',{state:'attached',timeout:60000});
 await page.click('#new-game');await page.locator('.save-slot button').first().click();await page.waitForSelector('body[data-screen="opening"]',{timeout:60000});await page.locator('#skip-opening').evaluate(b=>b.click());await page.waitForSelector('body[data-screen="game"]');
 const travel=async points=>{const result=await page.evaluate(points=>window.__regionQA.travel(points),points);console.log('TRAVERSED',JSON.stringify(points),result.steps);assert.ok(result.steps>0);return result;};
 await travel([[0,-14],[-12,-22],[-30,-30]]);
 await travel([[-49,-12],[-50,10],[-40,24]]);
 await travel([[-28,42],[-4,54],[8,59],[12.5,59]]);
 await page.keyboard.press('r');await page.waitForFunction(()=>window.__regionQA.state().region.completed.includes('root-gate'));
 await travel([[20,59],[44,66],[58,60],[56,38],[30,22],[30,18]]);
 await page.keyboard.press('r');await page.waitForFunction(()=>window.__regionQA.state().region.completed.includes('river-inscription'));
 await travel([[48,-5],[40,-27]]);
 await page.keyboard.press('r');await page.waitForFunction(()=>window.__regionQA.state().region.completed.includes('reed-essence'));
 await travel([[43,-30]]);await page.keyboard.press('r');
 // Ensure every authored public location was actually entered, not set via teleport.
 let state=await page.evaluate(()=>window.__regionQA.state());assert.equal(state.region.discovered.length,7);assert.equal(state.region.completed.length,3);assert.equal(state.region.checkpoint,'reed-lamp');
 await page.waitForFunction(()=>window.__regionQA.state().creature.loaded,{timeout:30000});
 await page.evaluate(()=>window.__regionQA.resetProfile());await page.waitForTimeout(5000);const profile=await page.evaluate(()=>window.__regionQA.profile());console.log('MEASURED SOFTWARE-CHROMIUM',JSON.stringify(profile));
 assert.equal(await page.evaluate(()=>window.__regionQA.save()),true);
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('lantern-vale.save.0')));assert.equal(before.version,2);assert.equal(before.world.region.completed.length,3);assert.ok(Math.abs(before.player.position[0]-43)<.4);
 await page.screenshot({path:'/tmp/region-foundation.png'});
 await page.reload();await page.waitForSelector('#loading.hidden',{state:'attached',timeout:60000});await page.click('#continue-game');await page.waitForSelector('body[data-screen="game"]',{timeout:60000});state=await page.evaluate(()=>window.__regionQA.state());assert.equal(state.region.completed.length,3);assert.equal(state.region.discovered.length,7);assert.equal(state.region.checkpoint,'reed-lamp');assert.ok(Math.abs(state.position[0]-before.player.position[0])<.5);assert.deepEqual(errors,[]);
 console.log('PASS seven-location continuous traversal, optional passage, three lantern transactions, checkpoint, save/reload and lazy encounter load. Accelerated same-controller travel, not a human playtest.');
}finally{await browser.close();}
