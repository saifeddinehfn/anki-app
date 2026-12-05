import test from 'node:test';
import assert from 'node:assert/strict';
import {handleTrainingApi} from '../worker/training-api.mjs';
const URL='https://example.workers.dev';
const req=(path,opts)=>new Request(`${URL}${path}`,opts);
const mockFood=async()=>new Response(JSON.stringify({status:1,product:{code:'1234567890123',product_name:'Test Milk',brands:'Maroc',nutriments:{'energy-kcal_100g':62,'proteins_100g':3.2,'carbohydrates_100g':4.7,'fat_100g':3.3}}}),{status:200});
test('rejects invalid barcodes and methods without contacting upstream',async()=>{
 assert.equal((await handleTrainingApi(req('/api/training/food/123'),{},mockFood)).status,400);
 assert.equal((await handleTrainingApi(req('/api/training/food/1234567890123',{method:'POST'}),{},mockFood)).status,405);
});
test('barcode lookup normalizes Open Food Facts nutriments',async()=>{
 const res=await handleTrainingApi(req('/api/training/food/1234567890123'),{},mockFood);
 const data=await res.json();assert.equal(res.status,200);assert.equal(data.kcal,62);assert.equal(data.p,3.2);assert.equal(data.name,'Test Milk');
});
test('unknown product does not invent macros',async()=>{
 const res=await handleTrainingApi(req('/api/training/food/1234567890123'),{},async()=>new Response('{"status":0}',{status:200}));
 assert.equal(res.status,404);
});
test('search requires bounded text and strips products without nutrition facts',async()=>{
 const invalid=await handleTrainingApi(req('/api/training/food-search?q=x'),{},mockFood);assert.equal(invalid.status,400);
 const ok=await handleTrainingApi(req('/api/training/food-search?q=milk'),{},async()=>new Response(JSON.stringify({products:[{code:'12345678',product_name:'Milk',nutriments:{'energy-kcal_100g':60}}]})));
 const body=await ok.json();assert.equal(body.products[0].kcal,60);
});
test('AI accepts same origin only, never runs without a caller key',async()=>{
 const noOrigin=await handleTrainingApi(req('/api/training/ai',{method:'POST',headers:{'content-type':'application/json'},body:'{}'}),{},async()=>{throw Error('should not run')});
 assert.equal(noOrigin.status,403);
 const badKey=await handleTrainingApi(req('/api/training/ai',{method:'POST',headers:{origin:URL,'content-type':'application/json'},body:JSON.stringify({kind:'food',text:'2 eggs',apiKey:'short'})}),{},async()=>{throw Error('should not run')});
 assert.equal(badKey.status,401);
});
test('Gemini food request yields validated estimated items',async()=>{
 let endpoint='',headerKey='';
 const fake=async(url,opts)=>{endpoint=url;headerKey=opts.headers['x-goog-api-key'];return new Response(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify({items:[{name:'Eggs',grams:100,calories:143,protein:12,carbs:1,fat:9}],note:'Estimated'})}]}}]}));};
 const key='A'.repeat(39);
 const res=await handleTrainingApi(req('/api/training/ai',{method:'POST',headers:{origin:URL,'content-type':'application/json'},body:JSON.stringify({kind:'food',text:'2 eggs',apiKey:key})}),{},fake);
 const d=await res.json();assert.equal(res.status,200);assert.equal(d.items[0].calories,143);assert.equal(d.items[0].source,'Gemini estimate');assert.equal(headerKey,key);assert.ok(endpoint.includes('gemini-2.5-flash'));
});