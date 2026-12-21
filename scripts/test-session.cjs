const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const script = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const settle = async () => { for (let i=0;i<8;i++) await new Promise(resolve=>setImmediate(resolve)); };
function boot({saved=null,permission='granted',blockedStorage=false,query=null,media=null,theme=null,systemDark=false,mirror=null}={}) {
  const elements=new Map(), listeners=new Map(), store=new Map();
  const calls={media:0,query:0,stopped:0};
  if(saved!==null)store.set('declik.camera.autoStart',saved);
  if(theme!==null)store.set('declik.theme',theme);
  if(mirror!==null)store.set('declik.preview.mirror',mirror);
  function element(){return {style:{},checked:false,disabled:false,hidden:false,children:[],classList:{add(){},remove(){},toggle(){}},addEventListener(name,fn){this.handlers??={};this.handlers[name]=fn;},setAttribute(){},removeAttribute(){},append(...nodes){this.children.push(...nodes);},prepend(node){this.children.unshift(node);},replaceChildren(...nodes){this.children=nodes;},remove(){},play:async()=>{},showModal(){this.open=true;},close(){this.open=false;this.handlers?.close?.();}};}
  const get=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id);};
  const track={stop(){calls.stopped++;},getSettings:()=>({width:1920,height:1080,deviceId:'test'}),getCapabilities:()=>({})};
  const stream={getTracks:()=>[track],getVideoTracks:()=>[track]};
  const context={document:{documentElement:{dataset:{}},getElementById:get,createElement:()=>element()},window:{matchMedia:()=>({matches:systemDark,addEventListener(){}}),addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:(name,fn)=>{if(listeners.get(name)===fn)listeners.delete(name);}},localStorage:{getItem:k=>{if(blockedStorage)throw Error('blocked');return store.get(k)||null;},setItem:(k,v)=>{if(blockedStorage)throw Error('blocked');store.set(k,v);}},navigator:{permissions:{query:async()=>{calls.query++;return query?query():{state:permission};}},mediaDevices:{getUserMedia:async()=>{calls.media++;return media?media(stream):stream;},enumerateDevices:async()=>[{kind:'videoinput',deviceId:'test',label:'Test webcam'}]}},Option:function(text,value){this.text=text;this.value=value;},URL:{createObjectURL:()=>`blob:test-${Math.random()}`,revokeObjectURL(){}},console};
  vm.createContext(context);vm.runInContext(script,context);
  return {context,get,store,calls,listeners,run:code=>vm.runInContext(code,context)};
}
(async()=>{
  let mirrorPage=boot({mirror:'true'});assert.equal(mirrorPage.get('mirrorView').checked,true);assert.equal(mirrorPage.get('video').style.transform,'scaleX(-1)');mirrorPage.get('mirrorView').checked=false;mirrorPage.get('mirrorView').onchange();assert.equal(mirrorPage.store.get('declik.preview.mirror'),'false');assert.equal(mirrorPage.get('video').style.transform,'');
  mirrorPage=boot({mirror:'false'});assert.equal(mirrorPage.get('video').style.transform,'');mirrorPage.get('mirrorView').checked=true;mirrorPage.get('mirrorView').onchange();assert.equal(mirrorPage.store.get('declik.preview.mirror'),'true');
  mirrorPage=boot({blockedStorage:true});mirrorPage.get('mirrorView').checked=true;mirrorPage.get('mirrorView').onchange();assert.equal(mirrorPage.get('video').style.transform,'scaleX(-1)');
  let page=boot({systemDark:true});await settle();assert.equal(page.run('document.documentElement.dataset.theme'),'dark');page.get('themeToggle').onclick();assert.equal(page.store.get('declik.theme'),'light');
  page=boot({systemDark:true,theme:'light'});await settle();assert.equal(page.run('document.documentElement.dataset.theme'),'light');
  page=boot({theme:'dark'});await settle();assert.equal(page.run('document.documentElement.dataset.theme'),'dark');
  page=boot({theme:'invalid'});await settle();assert.equal(page.run('document.documentElement.dataset.theme'),'light');
  page=boot();await settle();assert.equal(page.calls.query,0);assert.equal(page.calls.media,0);
  page.get('autoCamera').checked=true;page.get('autoCamera').onchange();assert.equal(page.store.get('declik.camera.autoStart'),'true');
  page=boot({saved:'true'});await settle();assert.equal(page.calls.media,1);
  page.get('stop').onclick();assert.equal(page.store.get('declik.camera.autoStart'),'false');assert.equal(page.calls.stopped,1);
  page=boot({saved:'false'});await settle();assert.equal(page.calls.media,0);
  for(const permission of ['prompt','denied']){page=boot({saved:'true',permission});await settle();assert.equal(page.calls.media,0);assert.match(page.get('status').textContent,/autoriser/);}
  page=boot({blockedStorage:true});await settle();assert.equal(page.calls.media,0);page.get('autoCamera').checked=true;page.get('autoCamera').onchange();assert.match(page.get('cameraPreference').textContent,/uniquement dans cette fenêtre/);
  let resolveQuery;page=boot({saved:'true',query:()=>new Promise(resolve=>resolveQuery=resolve)});page.get('autoCamera').checked=false;page.get('autoCamera').onchange();resolveQuery({state:'granted'});await settle();assert.equal(page.calls.media,0);
  let resolveMedia;page=boot({saved:'true',media:stream=>new Promise(resolve=>resolveMedia=()=>resolve(stream))});await settle();page.get('stop').onclick();resolveMedia();await settle();assert.equal(page.calls.stopped,1);assert.equal(page.run('stream'),null);
  page=boot();let prevented=false;page.run('warnBeforeLeaving')({preventDefault(){prevented=true;}});assert.equal(prevented,false);
  page.run('addPhoto({})');assert.ok(page.listeners.has('beforeunload'));
  const event={preventDefault(){prevented=true;}};page.listeners.get('beforeunload')(event);assert.equal(prevented,true);assert.equal(event.returnValue,'');
  const first=page.run('photos[0]');const preview=first.card.children[0];preview.onclick();assert.equal(page.get('photoDialog').open,true);assert.equal(page.get('largePhoto').src,first.url);
  page.get('closePhoto').onclick();assert.equal(page.get('photoDialog').open,false);
  const remove=first.card.children[1].children[2];remove.onclick();assert.equal(page.listeners.has('beforeunload'),false);
  console.log('OK : préférence oui/non, autorisation requise, stockage indisponible, arrêt pendant ouverture, avertissement et agrandissement.');
})().catch(error=>{console.error(error);process.exitCode=1;});
