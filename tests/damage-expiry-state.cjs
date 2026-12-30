/* Deterministic regression of the real Stock-Flow picker and payload reader.
 * No live stock, database, or browser dependencies. Pass an extracted bundle
 * stock-flow.js path as argument to test exactly the installed asset. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),stock=fs.readFileSync(process.argv[2]||path.join(root,'stock-flow.js'),'utf8');
const extract=(a,b)=>stock.slice(stock.indexOf(a),stock.indexOf(b,stock.indexOf(a)));
class Element{
 constructor(tag,text='',cls=''){this.tag=tag;this.textContent=text??'';this.className=cls;this.children=[];this.dataset={};this.style={};this.value='';this.events={};this.classList={add(){}};this.isConnected=true}
 append(...x){this.children.push(...x)}
 replaceChildren(...x){this.children=x}
 add(o){this.children.push(o)}
 setAttribute(){}
 addEventListener(k,f){this.events[k]=f}
 get selectedIndex(){return this.children.findIndex(x=>x.value===this.value)}
 querySelector(){return null}
 showModal(){this.open=true}
 close(){this.open=false;this.events.close?.()}
}
function option(text,value){this.textContent=text;this.value=value}
function find(x,p){if(p(x))return x;for(const c of x.children||[]){const hit=find(c,p);if(hit)return hit}}
function all(x,p){return [x,...(x.children||[]).flatMap(y=>all(y,()=>true))].filter(p)}
const opts={state:new WeakMap(),node:(...x)=>new Element(...x),button:(text,fn)=>Object.assign(new Element('button',text),{onclick:fn}),Option:option,
 format:d=>!d?'':d==='unknown'?'Expiry unknown':d.slice(8,10)+'-'+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+d.slice(5,7)-1]+'-'+d.slice(0,4),
 movementType:'STOCK_DAMAGE',isBatch:()=>true,unified:()=>true,window:{flowReported:false},warn:e=>{throw e}};
const ctx=vm.createContext(opts);vm.runInContext(extract('function editor(','\nconst lots=')+extract('function expiryControl(','\nwindow.flowCarry='),ctx);
let item,cell,view,source='B:BAT-000128';
const snapshot=()=>JSON.parse(JSON.stringify(ctx.parts(item,55,source)));
const expected=(expiryDate,qty=55)=>({expiryDate,qty});
const tick=()=>new Promise(setImmediate);
function render(dates,newItem=true,src=source){source=src;ctx.dates=()=>dates;if(newItem)item={productName:'Champei Milk (Mixed)',productCode:'MILK',qty:55,unit:'btl'};cell=new Element('td');ctx.expiryControl(item,src,true,cell);view=cell.children[0];return cell.children[1]}
const select=(d,i=0)=>all(d,x=>x.tag==='select')[i],button=(d,t)=>find(d,x=>x.tag==='button'&&x.textContent===t);
const choose=(d,v,i=0)=>{const el=select(d,i);el.value=v;el.onchange()};
const fill=(field,v)=>{field.value=v;field.oninput()};
(async()=>{
 let d=render(Promise.resolve({MILK:['2027-01-01']}));await tick();
 assert.equal(view.textContent,'01-Jan-2027');assert.equal(select(d).value,'2027-01-01');
 view.onclick();button(d,'Done').onclick();assert.deepEqual(snapshot(),[expected('2027-01-01')]);
 d=render(Promise.resolve({MILK:['2027-01-01']}),false);await tick();assert.equal(view.textContent,'01-Jan-2027');assert.deepEqual(snapshot(),[expected('2027-01-01')]);
 d=render(Promise.resolve({MILK:['2027-01-01','2027-01-03']}));await tick();
 assert.equal(view.textContent,'Select expiry');assert.equal(select(d).value,'');assert.throws(snapshot,/Choose an expiry/);
 choose(d,'2027-01-03');assert.equal(view.textContent,'03-Jan-2027');assert.deepEqual(snapshot(),[expected('2027-01-03')]);
 choose(d,'manual');fill(find(d,x=>x.type==='date'),'2026-12-30');assert.equal(view.textContent,'30-Dec-2026');assert.deepEqual(snapshot(),[expected('2026-12-30')]);
 d=render(Promise.resolve({MILK:['2027-01-01']}),false);await tick();assert.equal(select(d).value,'manual');assert.equal(view.textContent,'30-Dec-2026');
 button(d,'+ Date').onclick();assert.equal(view.textContent,'Review');assert.throws(snapshot,/Choose an expiry/);
 const counts=all(d,x=>x.type==='number');fill(counts[0],'20');fill(counts[1],'35');choose(d,'2027-01-01',1);
 assert.equal(view.textContent,'30-Dec-2026 (20) · 01-Jan-2027 (35)');assert.deepEqual(snapshot(),[expected('2026-12-30',20),expected('2027-01-01',35)]);
 let resolve;d=render(new Promise(r=>resolve=r));choose(d,'manual');fill(find(d,x=>x.type==='date'),'2027-01-09');resolve({MILK:['2027-01-01']});await tick();
 assert.equal(view.textContent,'09-Jan-2027');assert.deepEqual(snapshot(),[expected('2027-01-09')]);
 let late;d=render(new Promise(r=>late=r),true);d=render(Promise.resolve({MILK:['2027-02-01']}),false,'B:OTHER');late({MILK:['2027-01-01']});await tick();
 assert.equal(view.textContent,'01-Feb-2027');assert.deepEqual(snapshot(),[expected('2027-02-01')]);
 console.log('PASS actual picker and payload: recommendation, manual date, split, rerender, late response, source change');
})().catch(e=>{console.error(e);process.exitCode=1});
