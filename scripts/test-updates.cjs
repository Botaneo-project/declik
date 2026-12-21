const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const oldBuild='a'.repeat(64),newBuild='b'.repeat(64);
const settle=async()=>{for(let i=0;i<8;i++)await new Promise(resolve=>setImmediate(resolve));};
function boot({remote=oldBuild,pageBuild=remote,offline=false,savedResume=null,sessionBlocked=false}={}){
 const elements=new Map(),events=new Map(),storage=new Map(),timers=new Map(),requests=[];let now=10000,timerId=0,reloads=0;
 if(savedResume)storage.set('declik.update.resumeCamera',savedResume);
 const get=id=>{if(!elements.has(id))elements.set(id,{style:{},checked:false,hidden:false,disabled:false,setAttribute(){},addEventListener(){},classList:{add(){},remove(){},toggle(){}}});return elements.get(id);};
 const location={protocol:'https:',href:'https://example.test/declik/',reload(){reloads++;}};
 const context={document:{visibilityState:'visible',documentElement:{dataset:{}},getElementById:get,querySelector(selector){return selector.includes('declik-build')?{content:oldBuild}:{setAttribute(){}};},addEventListener:(name,fn)=>events.set(name,fn)},window:{location,addEventListener:(name,fn)=>events.set(name,fn),removeEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}})},localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:k=>{if(sessionBlocked)throw Error('blocked');return storage.get(k)||null;},removeItem:k=>storage.delete(k),setItem:(k,v)=>{if(sessionBlocked)throw Error('blocked');storage.set(k,v);}},navigator:{permissions:{query:async()=>({state:'granted'})},mediaDevices:{getUserMedia:async()=>({getTracks:()=>[],getVideoTracks:()=>[{getSettings:()=>({width:1920,height:1080}),getCapabilities:()=>({})}]}),enumerateDevices:async()=>[]}},URL,AbortController,Date:{now:()=>now},setTimeout(fn,delay){const id=++timerId;timers.set(id,{fn,delay});return id;},clearTimeout:id=>timers.delete(id),setInterval:()=>++timerId,clearInterval(){},fetch:async(url,options)=>{requests.push({url:String(url),options});if(offline)throw Error('offline');return{ok:true,json:async()=>({build:remote}),text:async()=>`<meta name="declik-build" content="${pageBuild}">`};},console};
 get('video').play=async()=>{};get('camera').replaceChildren=()=>{};
 vm.createContext(context);vm.runInContext(script,context);
 return{context,get,events,storage,requests,run:code=>vm.runInContext(code,context),reloads:()=>reloads,advance:()=>{now+=6000;},drain:async()=>{const pending=[...timers.values()];timers.clear();for(const t of pending)if(t.delay<10000)await t.fn();await settle();}};
}
(async()=>{
 let page=boot();await settle();page.advance();await page.drain();assert.equal(page.reloads(),0);assert(page.requests.every(r=>r.options.cache==='no-store'));
 page=boot({remote:newBuild});await settle();assert.equal(page.reloads(),0);page.advance();await page.drain();assert.equal(page.reloads(),1);
 page=boot({remote:newBuild});page.run('photos.push({})');await settle();page.advance();await page.drain();assert.equal(page.reloads(),0);assert.equal(page.get('applyUpdate').disabled,true);assert.match(page.get('updateMessage').textContent,/photos/);assert.equal(page.run('photos.length'),1);page.run('photos.length=0;updateCount()');await page.drain();assert.equal(page.reloads(),1);
 for(const field of ['capturing','starting','copying']){page=boot({remote:newBuild});page.run(`${field}=true`);await settle();page.advance();await page.drain();assert.equal(page.reloads(),0,field);page.run(`${field}=false;refreshUpdateNotice()`);await page.drain();assert.equal(page.reloads(),1,field);}
 page=boot({remote:newBuild,pageBuild:oldBuild});await settle();page.advance();await page.drain();assert.equal(page.reloads(),0);
 page=boot({remote:newBuild,offline:true});await settle();page.advance();await page.drain();assert.equal(page.reloads(),0);
 page=boot({remote:newBuild});await settle();page.context.document.visibilityState='hidden';page.advance();await page.drain();assert.equal(page.reloads(),0);page.context.document.visibilityState='visible';page.events.get('visibilitychange')();await settle();await page.drain();assert.equal(page.reloads(),1);
 page=boot({remote:newBuild});await settle();page.run('stream={}');page.advance();await page.drain();assert.equal(page.storage.get('declik.update.resumeCamera'),'true');assert.equal(page.reloads(),1);
 page=boot({remote:newBuild,sessionBlocked:true});await settle();page.run('stream={}');page.advance();await page.drain();assert.equal(page.reloads(),0);assert.equal(page.run('installUpdate(true)'),true);
 page=boot({remote:newBuild});await settle();page.events.get('pointerdown')();await page.drain();assert.equal(page.reloads(),0);page.advance();await page.drain();assert.equal(page.reloads(),1);
 console.log('OK : mise à jour automatique, photos préservées, reprise caméra, réseau indisponible, publication partielle, onglet masqué et interaction en cours.');
})().catch(error=>{console.error(error);process.exitCode=1;});
