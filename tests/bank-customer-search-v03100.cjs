const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../build/web/big-brother-admin-work/bank-register.html'),'utf8');
assert(!html.includes('<datalist'));assert(html.includes('role="combobox"'));assert(html.includes('id="addPayer"'));assert(html.includes('id="customerRefresh"'));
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
const calls=[],conf=[];let failRefreshAfterSave=false,justSaved=false;
const win={BBAdminWorkAdapter:{ensureSession:async()=>true,rpc:async(name,args)=>{calls.push({name,args});if(name==='bb_bank_register_customers')return customers;if(name==='bb_customer_bank_identity_list'){if(justSaved&&failRefreshAfterSave){failRefreshAfterSave=false;throw Error('Mock network error');}return identities.slice()}if(name==='bb_wallet_admin'&&args.p.op==='list')return{groups:[]};if(name==='bb_bank_reregistration_status_v1')return{status:'NEW',transactionId:args.p_transaction_id};if(name==='bb_bank_verify_outlet_candidates_v1')return[{customerId:'DEMO-001',name:'Demo',location:'BTB-01',usd:0,khr:3000000}];if(name==='bb_customer_bank_identity_save'){identities.push({identity_id:99,customer_id:args.p_customer_id,bank_name:args.p_bank_name,account_holder_name:args.p_holder_name,alternative_names:args.p_alternative_names,active:true});justSaved=true;return 99;}if(name==='bb_bank_register_invoice_tx_v4')return{success:true};throw Error(name)}},bbConfirm:async m=>{conf.push(m);return true}};
const inject='window.__api={findCustomers,chooseCustomer,showCustomerResults,activeNotice,init,selectedCustomer,readTransaction};';
vm.runInNewContext(script.replace(/\ninit\(\);\n/,'\n'+inject+'\n'),{console,document:{getElementById:$},window:win,Option:function(l,v){return opt(l,v)},Date:FixedDate,setTimeout,clearTimeout,confirm:()=>true});
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
await win.__api.init();
for(const q of ['ចាន់តារា','ចាន់ តារា','ចាន់\u200bតារា','DEMO-001','BTB-01'])assert.equal(win.__api.findCustomers(q)[0].customer_id,'DEMO-001');
assert.equal(win.__api.findCustomers('none123').length,0);assert.equal(win.__api.findCustomers('').length,4);
$('noticeText').value=notice;$('readTransaction').onclick();await tick();assert.equal($('amount').value,'2023200');assert.equal($('bankName').value,'ACLEDA');assert.equal($('customer').value,'');
$('customer').value='ចាន់តារា';$('customer').emit('input');assert($('customerOptions').innerHTML.includes('DEMO-001'));
$('customer').emit('keydown',{key:'ArrowDown'});$('customer').emit('keydown',{key:'Enter'});assert.equal($('customer').value,'ចាន់តារា [DEMO-001] · BTB-01');assert.equal($('identityModal').hidden,false);assert.equal($('identityHolder').value,'Demo New Payer');assert.equal($('identityBank').value,'');assert.equal($('identityAccount').value,'');
$('identityCancel').onclick();$('bank').value='Existing Payer';$('bank').emit('change');await tick();await $('verify').onclick();assert($('message').textContent.includes('does not match'));assert(!calls.some(c=>c.name==='bb_bank_register_invoice_tx_v4'));
$('addPayer').onclick();assert.equal($('identityAliasPanel').hidden,false);$('identityModeNew').onclick();assert.equal($('identityNewPanel').hidden,false);$('identityBank').value='ACLEDA';failRefreshAfterSave=true;await $('identitySave').onclick();assert($('identityMessage').textContent.includes('Identity saved. Retry'));await $('identitySave').onclick();await tick();assert.equal($('identityModal').hidden,true);assert.equal($('bank').value,'Demo New Payer');assert.equal($('transaction').value,'6364000000');assert.equal($('amount').value,'2023200');assert.equal(calls.filter(c=>c.name==='bb_customer_bank_identity_save').length,1);assert.equal(identities.length,2);assert.equal(identities[0].account_holder_name,'Existing Payer');const saved=calls.find(c=>c.name==='bb_customer_bank_identity_save');assert.equal(saved.args.p_customer_id,'DEMO-001');assert.equal(saved.args.p_account_number,null);assert.equal(conf.length,0);
await $('verify').onclick();assert(calls.some(c=>c.name==='bb_bank_register_invoice_tx_v4'&&c.args.p_payer_identity_id===99));assert.equal(conf.length,1);
$('noticeText').value=notice.replace('6364000000','6364000001');$('readTransaction').onclick();await tick();assert.equal($('customer').value,'ចាន់តារា [DEMO-001] · BTB-01');assert.equal($('bank').value,'Demo New Payer');
$('customer').value='DEMO-002';$('customer').emit('input');$('customerOptions').emit('click',{target:{closest:()=>({dataset:{customerIndex:0}})}});assert.equal($('identityModal').hidden,false);$('identityCancel').onclick();
$('customer').value='none123';$('customer').emit('input');assert($('customerOptions').innerHTML.includes('No matching active customer'));customers.push({customer_id:'DEMO-005',customer_name:'none123 Fresh',location_code:'PP-01'});await $('customerRefresh').onclick();assert($('customerOptions').innerHTML.includes('DEMO-005'));
console.log('PASS customer search: Khmer normalization, exact ID/location, keyboard & click, existing customer/new payer, guard mismatched payer, no duplicate after save/refresh failure, original receipt retained, future match, no-identity customer and refresh.');
})().catch(e=>{console.error(e);process.exit(1)});
