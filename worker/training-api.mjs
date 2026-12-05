// SAIF TRAINING API: BYOK Gemini bridge + Open Food Facts lookup.
// No Gemini key is ever written to storage or logs.
const JH={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(body,status=200,headers={})=>new Response(JSON.stringify(body),{status,headers:{...JH,...headers}});
const err=(message,status=400)=>json({error:message},status);
const clamp=(n,lo=0,hi=8000)=>Math.max(lo,Math.min(hi,Number(n)||0));
const num=n=>Math.round((Number(n)||0)*10)/10;
const UA='SaifTraining/1.0 (https://github.com/saifeddinehfn/saif-training)';
function cleanText(value,len=160){return typeof value==='string'?value.slice(0,len).replace(/[<>]/g,''):'';}
function productInfo(product){
 const n=product?.nutriments||{};
 const val=(a,b)=>{const v=n[a]??n[b];return Number.isFinite(Number(v))?num(v):null;};
 let kcal=val('energy-kcal_100g','energy-kcal');
 if(kcal===null){const kj=val('energy-kj_100g','energy-kj');kcal=kj===null?null:num(kj/4.184);}
 const p=val('proteins_100g','proteins'),c=val('carbohydrates_100g','carbohydrates'),f=val('fat_100g','fat');
 if(kcal===null&&p===null&&c===null&&f===null)return null;
 return {code:cleanText(product?.code,20),name:cleanText(product?.product_name||product?.product_name_fr||product?.product_name_en||'Product',130),brand:cleanText(product?.brands,90),kcal:kcal??num((p||0)*4+(c||0)*4+(f||0)*9),p:p??0,c:c??0,f:f??0,source:'Open Food Facts',per:'100g'};
}
async function productByCode(code,fetcher){
 const upstream=await fetcher(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=code,product_name,product_name_fr,product_name_en,brands,nutriments`,{headers:{'User-Agent':UA,'Accept':'application/json'}});
 if(!upstream.ok)return err('Open Food Facts is unavailable. Try again later.',502);
 const result=await upstream.json();
 const item=productInfo(result?.product);
 if(result?.status===0||!item)return err('Product not found or nutrition label missing. You can add it manually.',404);
 return json(item,200,{'Cache-Control':'public, max-age=14400'});
}
async function productSearch(q,fetcher){
 const params=new URLSearchParams({search_terms:q,search_simple:'1',action:'process',json:'1',page_size:'12',fields:'code,product_name,product_name_fr,product_name_en,brands,nutriments'});
 const upstream=await fetcher(`https://world.openfoodfacts.org/cgi/search.pl?${params}`,{headers:{'User-Agent':UA,'Accept':'application/json'}});
 if(!upstream.ok)return err('Product search is temporarily unavailable.',502);
 const data=await upstream.json();
 return json({products:(Array.isArray(data?.products)?data.products:[]).map(productInfo).filter(Boolean).slice(0,12)},200,{'Cache-Control':'public, max-age=600'});
}
async function limitedBody(request){
 if(!(request.headers.get('content-type')||'').includes('application/json'))throw Object.assign(new Error('JSON content required'),{status:415});
 if(Number(request.headers.get('content-length')||0)>2_750_000)throw Object.assign(new Error('Request too large'),{status:413});
 const reader=request.body?.getReader();if(!reader)throw Object.assign(new Error('Empty request'),{status:400});
 const chunks=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>2_750_000){await reader.cancel();throw Object.assign(new Error('Request too large'),{status:413});}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
 try{return JSON.parse(new TextDecoder().decode(bytes));}catch{throw Object.assign(new Error('Malformed JSON'),{status:400});}
}
const FOOD_PROMPT=`You are a careful multilingual Moroccan and international nutrition assistant. Understand Darija/Arabizi, Arabic, French, and English. For a user meal description or image, identify only visually supported food, estimate EDIBLE quantity in grams and nutrition of consumed amount (not per 100g). Use plausible reference values, never claim exact numbers from an image. If a printed package nutrition label is legible, calculate from label and say labels should be verified. Do not invent brands, package nutritional details, or high confidence without a verified label. If multiple foods, list separately. If ambiguity materially affects the estimate, state it in note. No dangerous dieting, starvation advice, or diagnosis. Reply as PURE JSON, no markdown: {"items":[{"name":"Arabic or user language name","grams":100,"calories":100,"protein":10,"carbs":10,"fat":2,"confidence":"low","source":"Gemini estimate"}],"note":"short Arabic/Darija limitations and context"}. Use zero items if the image does not appear to contain food, drink, or nutrition label. Max 12 items. All numbers nonnegative.`;
const COACH_PROMPT=`You are Saif Training, a friendly evidence-aware fitness assistant for ADULTS. Accept Arabic, Moroccan Darija, French, English. Analyze the supplied profile, rolling weight trend, nutrition and workout history. Offer actionable but conditional training and food suggestions, RIR guidance, progression and rest ranges where useful. Do not pretend to know readiness from unmeasured symptoms, heart rate, Apple Health or sleep. Do not diagnose or prescribe dangerous weight loss; respect uncertainty and user autonomy. Explain if data is insufficient. Keep concise and accessible. Respond ONLY JSON: {"answer":"reply in user's language, mostly Moroccan Darija if they use Darija"}.`;
async function forwardAI(data,fetcher){
 const key=cleanText(data?.apiKey,140);
 if(!/^[A-Za-z0-9_-]{25,140}$/.test(key))return err('Enter a valid Gemini API key in Settings.',401);
 if(!['food','coach'].includes(data?.kind))return err('Unsupported AI task.',400);
 const model=['gemini-2.5-flash','gemini-2.5-flash-lite','gemini-2.5-pro'].includes(data?.model)?data.model:'gemini-2.5-flash';
 const text=cleanText(data?.text,1300);
 const img=data?.image;
 if(img&&(!['image/jpeg','image/png','image/webp'].includes(img.mimeType)||typeof img.data!=='string'||img.data.length>2_450_000||!/^[a-zA-Z0-9+/=]+$/.test(img.data)))return err('Invalid or oversized image.',400);
 if(!text&&!img)return err('Text or image required.',400);
 const context=JSON.stringify(data?.context||{}).slice(0,16000);
 const prompt=data.kind==='food'?FOOD_PROMPT:COACH_PROMPT;
 const parts=[{text:`${prompt}\n\nUser message: ${text}\nContext (optional): ${context}`}];
 if(img)parts.push({inlineData:{mimeType:img.mimeType,data:img.data}});
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),29000);
 try{
  const response=await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{
   method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},
   body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',temperature:.2,maxOutputTokens:2500}})
  });
  if(response.status===429)return err('Gemini rate limit reached. Try later or another API key.',429);
  if(response.status===401||response.status===403)return err('Gemini API key rejected. Check Google AI Studio.',401);
  if(!response.ok)return err('Gemini API unavailable or model not accessible. Check the model in settings.',502);
  const upstream=await response.json();const raw=(upstream?.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('');
  let parsed;try{parsed=JSON.parse(raw);}catch{try{parsed=JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g,''));}catch{return err('Gemini returned an invalid format. Please retry.',502);}}
  if(data.kind==='coach'){
   const answer=cleanText(parsed?.answer,5000);
   return answer?json({answer}):err('Gemini returned an empty answer.',502);
  }
  const items=(Array.isArray(parsed?.items)?parsed.items:[]).slice(0,12).map(x=>({
   name:cleanText(x?.name,100)||'Food',grams:clamp(x?.grams,1,5000),calories:num(clamp(x?.calories)),protein:num(clamp(x?.protein,0,800)),carbs:num(clamp(x?.carbs,0,1000)),fat:num(clamp(x?.fat,0,800)),confidence:['low','medium','high'].includes(x?.confidence)?x.confidence:'low',
   source:'Gemini estimate'
  })).filter(x=>x.calories+x.protein+x.carbs+x.fat>0);
  return json({items,note:cleanText(parsed?.note,450)||'Estimated by AI; verify portions before saving.'});
 }catch(e){return e?.name==='AbortError'?err('Gemini timed out. Please retry.',504):err('Gemini connection failed. Please retry.',502);}finally{clearTimeout(timeout);}
}
export async function handleTrainingApi(request,env,fetcher=fetch){
 const url=new URL(request.url),path=url.pathname;
 try{
  if(path.startsWith('/api/training/food/')){
   if(request.method!=='GET')return err('Method not allowed',405);
   const code=path.slice('/api/training/food/'.length);
   if(!/^\d{8,14}$/.test(code))return err('Barcode must contain 8-14 digits',400);
   return productByCode(code,fetcher);
  }
  if(path==='/api/training/food-search'){
   if(request.method!=='GET')return err('Method not allowed',405);
   const q=(url.searchParams.get('q')||'').trim();
   if(q.length<2||q.length>65)return err('Search query must be 2-65 characters',400);
   return productSearch(q,fetcher);
  }
  if(path==='/api/training/ai'){
   if(request.method!=='POST')return err('Method not allowed',405);
   const origin=request.headers.get('origin');
   if(!origin||origin!==url.origin)return err('Same-origin request required',403);
   return forwardAI(await limitedBody(request),fetcher);
  }
  return err('Not found',404);
 }catch(e){if(e?.status)return err(e.message,e.status);return err('Service temporarily unavailable',502);}
}