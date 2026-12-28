/* Regression: Stock-Flow paints only the final skin and category icons are
 * produced directly instead of re-created by startup timers. No backend. */
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const root=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'..');
const get=f=>fs.readFileSync(path.join(root,f),'utf8');
const scripts=html=>[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(Boolean);
const legacy=get('legacy-google-v3.html'), stock=get('stock-flow.js'), desk=get('desktop-keyin-parity-v1.js'), mobile=get('mobile.html');
async function assemble(file,query){
 let assembled='';
 const document={open(){},write(s){assembled=s},close(){},body:{innerHTML:''}};
 const ctx={document,location:{search:query},URLSearchParams,console,fetch:async url=>{assert.match(url,/legacy-google-v3\.html\?v=20261223-flow-init1/);return {ok:true,text:async()=>legacy}}};
 await vm.runInNewContext(scripts(get(file))[0],ctx);
 assert.ok(assembled,document.body.innerHTML);
 scripts(assembled).forEach(js=>new vm.Script(js));
 return assembled;
}
class Element {
 constructor(tag){this.tag=tag;this.dataset={};this.children=[];this._text='';this._html='';this.changes=0;this.events={};}
 set textContent(text){this._text=String(text);this.children=[];this.changes++}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 set innerHTML(html){this._html=html;this.children=[];this._text='';this.changes++}
 get innerHTML(){return this._html}
 append(...children){this.children.push(...children)}
 appendChild(child){this.append(child);return child}
 replaceChildren(...children){this.changes++;this._text='';this._html='';this.children=children.flatMap(c=>c.tag==='fragment'?c.children:[c])}
 querySelector(q){if(q==='svg'&&this._html.includes('<svg'))return {};for(const child of this.children){const result=child.querySelector?.(q);if(result)return result}return null}
 addEventListener(event,cb){this.events[event]=cb}
}
function testRenderer(source){
 const els={bbCategoryCurrent:new Element('span'),bbMobileCategories:new Element('div')};
 const window={};
 const document={head:new Element('head'),createElement:t=>new Element(t),createDocumentFragment:()=>new Element('fragment'),createTextNode:s=>({textContent:s})};
 const categories=[
  {value:'PURCHASE',flow:'INFLOW',icon:'🛒',label:'Purchase'},
  {value:'RECEIVE_FROM_CLIENT',flow:'INFLOW',icon:'📦',label:'Receive from Client'},
  {value:'BATCH_STOCK',flow:'OUTFLOW',icon:'🚚',label:'Batch Stock'},
 ];
 const state={type:'PURCHASE',flow:'INFLOW',selected:null};
 const ctx={window,document,$:id=>els[id],categories,currentType:()=>state.type,currentFlow:()=>state.flow,activateCategory:meta=>state.selected=meta.value};
 vm.runInNewContext(stock.slice(0,stock.indexOf('\n(()=>{')),ctx);
 const body=source.match(/function renderCategories\(\)\{[\s\S]*?\n\}(?=\nfunction installPurchaseWork)/)[0];
 vm.runInNewContext(body+'\nrenderCategories()',ctx);
 const host=els.bbMobileCategories, label=els.bbCategoryCurrent;
 assert.equal(host.children.length,2);
 assert.ok(host.children.every(b=>b.querySelector('svg')));
 assert.ok(label.querySelector('svg'));
 assert.doesNotMatch(host.textContent+label.textContent,/\p{Extended_Pictographic}/u);
 const previous=host.children.slice(),changes=host.changes,labelChanges=label.changes;
 for(let i=0;i<10;i++)vm.runInNewContext('renderCategories()',ctx);
 assert.equal(host.changes,changes);assert.equal(label.changes,labelChanges);
 assert.equal(host.children[0],previous[0]);assert.equal(host.children[1],previous[1]);
 host.children[1].events.click();assert.equal(state.selected,'RECEIVE_FROM_CLIENT');
 state.type='BATCH_STOCK';state.flow='OUTFLOW';vm.runInNewContext('renderCategories()',ctx);
 assert.equal(host.children.length,1);assert.ok(host.children[0].querySelector('svg'));assert.equal(label.textContent.trim(),'Batch Stock');
 assert.doesNotMatch(source,/\[100,400,1000,1800\]|\[80,250,600,1200,2200,4000\]/);
 assert.match(source,/bb-stock-flow-movement-changed/);
}
async function main(){
 for(const file of ['index.html','mobile.html']){
  const doc=await assemble(file,'?embed=1');
  assert.match(doc,/<html lang="en" data-bb-stock-flow-boot="loading">/);
  assert.match(doc,/stock-flow\.js\?v=20261228-accounting-fixes/);
  assert.ok(doc.indexOf('bb-stock-flow-boot-style')<doc.indexOf('<body>'));
  assert.match(doc,/opacity:0!important;pointer-events:none!important/);
  assert.match(doc,/id="bbStockFlowRetry" hidden/);
  assert.match(doc,/jsonp=window\.BBStockAdapter\.jsonp/);
 }
 const damaged=await assemble('index.html','?embed=1&view=damaged');
 assert.doesNotMatch(damaged,/<html[^>]+data-bb-stock-flow-boot=/);
 assert.doesNotMatch(damaged,/src="stock-flow\.js/);
 testRenderer(desk);testRenderer(mobile);
 assert.match(stock,/document\.addEventListener\('DOMContentLoaded',startPresentation/);
 assert.match(stock,/new MutationObserver\(reconcile\)/);
 assert.match(stock,/reconcile\(\);[\s\S]*?BBStockFlowBootReady/);
 assert.doesNotMatch(stock,/setTimeout\(\(\)=>\{timer=null;sync\(\)\},25\)/);
 // The gate must not depend on a successful backend request.
 const rootState={pending:true,hasAttribute(){return this.pending},removeAttribute(){this.pending=false}};
 const boot=new Element('div'),msg=new Element('span'),retry=new Element('button');retry.hidden=true;boot.remove=()=>{boot.removed=true};
 const win={addEventListener(){}},document={documentElement:rootState,readyState:'complete',getElementById:id=>({bbStockFlowBoot:boot,bbStockFlowBootMessage:msg,bbStockFlowRetry:retry}[id])};
 let watchdog,cleared=false;
 vm.runInNewContext(scripts(legacy)[0],{window:win,document,setTimeout:fn=>{watchdog=fn;return 1},clearTimeout:()=>{cleared=true}});
 assert.ok(rootState.pending);watchdog();assert.equal(retry.hidden,false);assert.match(msg.textContent,/retry/i);assert.ok(rootState.pending);
 win.BBStockFlowBootReady();assert.ok(cleared&&boot.removed&&!rootState.pending);
 console.log('PASS desktop/mobile assembly, startup gate/retry, untouched non-keyin route, SVG first render, stable DOM, movement change');
}
main().catch(e=>{console.error(e);process.exitCode=1});
