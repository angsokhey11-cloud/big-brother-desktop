const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../build/web/big-brother-admin-work/bank-register.html'),'utf8');
assert(!html.includes('<datalist'));assert(html.includes('role="combobox"'));assert(html.includes('id="addPayer"'));assert(html.includes('id="customerRefresh"'));assert(html.includes('id="identityModeAlias"'));assert(html.includes('id="identityAliasName"'));
const script=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const opt=(label,value)=>({value:String(value),label,dataset:{}});
function el(){
 let value='',options=[],i=-1,markup='';const events={},attrs={};
 const e={hidden:true,disabled:false,dataset:{},style:{},textContent:'',className:'',events,attrs,
 addEventListener(n,fn){(events[n]??=[]).push(fn)},emit(n,x={}){(events[n]||[]).forEach(fn=>fn({preventDefault(){},...x}))},
 querySelectorAll(){return[]},replaceChildren(){options=[];i=-1;value=''},add(o){options.push(o);if(i<0)e.selectedIndex=0},focus(){},setAttribute(k,v){attrs[k]=v},removeAttribute(k){delete attrs[k]},contains(){return false}};
 Object.defineProperties(e,{value:{get:()=>options.length?options[i]?.value||'':value,set:v=>{value=String(v);if(options.length)i=options.findIndex(o=>o.value===value)}},options:{get:()=>options,set:v=>{options=v;i=options.length?0:-1}},selectedIndex:{get:()=>i,set:v=>{i=v;value=options[i]?.value||''}},selectedOptions:{get:()=>i>=0?[options[i]]:[]},innerHTML:{get:()=>markup,set:v=>{markup=v;if(v.startsWith('<option')){options=[...v.matchAll(/<option value="([^"]*)"(?: data-identity="([^"]*)" data-bank="([^"]*)")?>([^<]*)<\/option>/g)].map(x=>({value:x[1],label:x[4],dataset:{identity:x[2],bank:x[3]}}));i=options.length?0:-1;value=options[0]?.value||''}}}});
 return e;
}
class FixedDate extends Date{static now(){return Date.parse('2026-12-30T12:00:00Z')}}
const customers=[{customer_id:'DEMO-001',customer_name:'ចាន់តារា',location_code:'BTB-01'},{customer_id:'DEMO-002',customer_name:'Demo Customer',location_code:'PP-01'},{customer_id:'DEMO-003',customer_name:'ចាន់ តារា 2',location_code:'SR-01'},{customer_id:'DEMO-004',customer_name:'Other',location_code:'KPS-01'}];
const identities=[{identity_id:88,customer_id:'DEMO-001',account_holder_name:'Existing Payer',bank_name:'ABA',alternative_names:[],active:true}];
const notice='បានទទួល 2023200 រៀល ពី 012**2328 Demo New Payer, ថ្ងៃទី 30 ខែធ្នូ ឆ្នាំ 2026, 7:25យប់, លេខយោង 6364000000, នៅ Demo STAND: 0001037195.';
const els={},$=id=>els[id]??(els[id]=el());
$('bankName').options=[...html.match(/<select id="bankName" required>([\s\S]*?)<\/select>/)[1].matchAll(/<option value="([^"]*)">([^<]*)<\/option>/g)].map(x=>opt(x[2],x[1]));
for(const f of ['currency','invoiceCurrency']){$(f).options=['','USD','KHR'].map(v=>opt(v,v));$(f).value='USD'}
const calls=[],conf=[];let status='NEW',confirmResult=true,onConfirm=null;
const win={BBAdminWorkAdapter:{ensureSession:async()=>true,rpc:async(name,args)=>{calls.push({name,args});if(name==='bb_bank_register_customers')return customers;if(name==='bb_customer_bank_identity_list')return identities.slice();if(name==='bb_wallet_admin'&&args.p.op==='list')return{groups:[{id:'G-1',name:'Demo Shared',members:['DEMO-003','DEMO-004']}]};if(name==='bb_bank_reregistration_status_v1')return{status,transactionId:args.p_transaction_id};if(name==='bb_bank_verify_outlet_candidates_v1')return[{customerId:'DEMO-001',name:'Demo',location:'BTB-01',usd:0,khr:3000000}];if(name==='bb_bank_register_invoice_tx_no_directory'||(name==='bb_wallet_admin'&&args.p.op==='register'))return{success:true};throw Error(name)}},bbConfirm:async m=>{conf.push(m);if(onConfirm)onConfirm();return confirmResult}};
const inject='window.__api={chooseCustomer,init,activeOnce};';
vm.runInNewContext(script.replace(/\ninit\(\);\n/,'\n'+inject+'\n'),{console,document:{getElementById:$},window:win,Option:function(l,v){return opt(l,v)},Date:FixedDate,setTimeout,clearTimeout,confirm:()=>true});
const tick=()=>new Promise(r=>setImmediate(r));
const posts=()=>calls.filter(c=>c.name==='bb_bank_register_invoice_tx_no_directory'||(c.name==='bb_wallet_admin'&&c.args.p.op==='register'));
const noDirectoryWrites=()=>assert(!calls.some(c=>c.name==='bb_customer_bank_identity_save'||c.name==='bb_customer_bank_identity_add_alias_v1'));
async function read(i,customer){$('noticeText').value=notice.replace('6364000000','636400000'+i);$('readTransaction').onclick();await tick();win.__api.chooseCustomer(customer);}
async function once(){await $('identitySave').onclick();assert.equal($('identityModal').hidden,true);assert.equal($('bank').value,'__bb_register_once__');}
(async()=>{
 await win.__api.init();
 await read(0,customers[1]);assert.equal($('identityModeAlias').hidden,true);assert.equal($('identityOncePanel').hidden,false);assert.equal($('identityOnceName').value,'Demo New Payer');
 $('identityOnceName').value='Wrong';await $('identitySave').onclick();assert($('identityMessage').textContent.includes('must match'));assert.equal(posts().length,0);
 $('identityOnceName').value='Demo New Payer';await once();assert.equal(posts().length,0);noDirectoryWrites();assert.equal($('wallet').value,'');assert(!$('wallet').options.some(o=>o.value==='split'));
 await $('verify').onclick();assert.equal(posts().length,1);let a=posts()[0].args;assert.equal(a.p_customer_id,'DEMO-002');assert.equal(a.p_payer_name,'Demo New Payer');assert.equal(a.p_bank_name,'ACLEDA');assert.equal(a.p_amount,2023200);assert(!('p_payer_identity_id' in a));assert(conf[0].includes('one-time; no directory entry'));assert.equal(win.__api.activeOnce(),null);assert.equal($('transaction').value,'');
 await read(1,customers[2]);await once();assert.equal($('wallet').value,'G-1');await $('verify').onclick();assert.equal(posts().length,2);let p=posts()[1].args.p;assert.equal(p.gid,'G-1');assert.equal(p.customer,'DEMO-003');assert.equal(p.args.p_payer_name,'Demo New Payer');assert(!('p_payer_identity_id' in p.args));assert(!calls.some(x=>x.name==='bb_bank_verify_outlet_candidates_v1'));
 await read(2,customers[0]);assert.equal($('identityAliasPanel').hidden,false);$('identityModeOnce').onclick();await once();status='ACTIVE';await $('verify').onclick();assert.equal(posts().length,2);
 status='NEW';confirmResult=false;await $('verify').onclick();assert.equal(posts().length,2);confirmResult=true;
 onConfirm=()=>{$('transaction').value='CHANGED';$('transaction').emit('input')};await $('verify').onclick();assert.equal(posts().length,2);assert.equal(win.__api.activeOnce(),null);onConfirm=null;
 await read(3,customers[0]);$('identityModeOnce').onclick();await once();$('noticeText').value=notice.replace('Demo New Payer','Different Sender');$('noticeText').emit('input');assert.equal(win.__api.activeOnce(),null);await $('verify').onclick();assert.equal(posts().length,2);
 $('noticeText').value='';$('noticeText').emit('input');$('transaction').value='MANUAL-ONCE';$('transaction').emit('input');win.__api.chooseCustomer(customers[1]);$('identityModeOnce').onclick();$('identityOnceName').value='';await $('identitySave').onclick();assert($('identityMessage').textContent.includes('valid actual sender'));$('identityOnceName').value='Manual Payer';await once();$('transaction').value='MANUAL-ONCE';$('amount').value='10000';$('bankName').value='ACLEDA';await $('verify').onclick();assert.equal(posts().length,3,JSON.stringify(Object.fromEntries(Object.entries(els).filter(([k,v])=>v.textContent).map(([k,v])=>[k,v.textContent]))));assert.equal(posts()[2].args.p_payer_name,'Manual Payer');noDirectoryWrites();assert.equal(identities.length,1);
 console.log('PASS Register once: individual and shared-wallet RPCs, real sender and bank retained, no directory writes, default/explicit modes, mismatch/duplicate/cancel/form-change guards, manual entry, cleared one-time state.');
})().catch(e=>{console.error(e);process.exit(1)});
