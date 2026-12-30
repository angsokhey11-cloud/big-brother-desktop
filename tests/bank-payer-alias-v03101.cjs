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
const calls=[],conf=[];let failRefreshAfterSave=false,justSaved=false,rejectAlias=false;
const win={BBAdminWorkAdapter:{ensureSession:async()=>true,rpc:async(name,args)=>{calls.push({name,args});if(name==='bb_bank_register_customers')return customers;if(name==='bb_customer_bank_identity_list'){if(justSaved&&failRefreshAfterSave){failRefreshAfterSave=false;throw Error('Mock network error');}return identities.slice()}if(name==='bb_wallet_admin'&&args.p.op==='list')return{groups:[]};if(name==='bb_bank_reregistration_status_v1')return{status:'NEW',transactionId:args.p_transaction_id};if(name==='bb_bank_verify_outlet_candidates_v1')return[{customerId:'DEMO-001',name:'Demo',location:'BTB-01',usd:0,khr:3000000}];if(name==='bb_customer_bank_identity_add_alias_v1'){if(rejectAlias)throw Error('Payer name is already linked to another bank identity');const row=identities.find(r=>String(r.identity_id)===String(args.p_identity_id)&&r.customer_id===args.p_customer_id&&r.active);if(!row)throw Error('Invalid identity');if(!row.alternative_names.includes(args.p_alias_name))row.alternative_names.push(args.p_alias_name);justSaved=true;return {identity_id:row.identity_id,customer_id:row.customer_id,original_holder_unchanged:true};}if(name==='bb_customer_bank_identity_save'){identities.push({identity_id:99,customer_id:args.p_customer_id,bank_name:args.p_bank_name,account_holder_name:args.p_holder_name,alternative_names:args.p_alternative_names,active:true});justSaved=true;return 99;}if(name==='bb_bank_register_invoice_tx_v4')return{success:true};throw Error(name)}},bbConfirm:async m=>{conf.push(m);return true}};
const inject='window.__api={findCustomers,chooseCustomer,showCustomerResults,activeNotice,init,selectedCustomer,readTransaction};';
vm.runInNewContext(script.replace(/\ninit\(\);\n/,'\n'+inject+'\n'),{console,document:{getElementById:$},window:win,Option:function(l,v){return opt(l,v)},Date:FixedDate,setTimeout,clearTimeout,confirm:()=>true});
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 await win.__api.init();
 $('noticeText').value=notice;$('readTransaction').onclick();await tick();
 win.__api.chooseCustomer(customers[0]);assert.equal($('identityModal').hidden,false);assert.equal($('identityModes').hidden,false);assert.equal($('identityModeAlias').attrs['aria-pressed'],'true');assert.equal($('identityAliasPanel').hidden,false);assert.equal($('identityNewPanel').hidden,true);assert.equal($('identityAliasTarget').value,'88');assert.equal($('identityAliasName').value,'Demo New Payer');
 // Never write an alias that does not match the read notification.
 $('identityAliasName').value='Unrelated name';await $('identitySave').onclick();assert($('identityMessage').textContent.includes('must match'));assert(!calls.some(c=>c.name==='bb_customer_bank_identity_add_alias_v1'));
 $('identityAliasName').value='Demo New Payer';rejectAlias=true;await $('identitySave').onclick();assert($('identityMessage').textContent.includes('already linked'));assert.equal(identities[0].alternative_names.length,0);assert(!calls.some(c=>c.name==='bb_customer_bank_identity_save'));rejectAlias=false;
 // Save alias once, even if refresh after the RPC fails.
 failRefreshAfterSave=true;await $('identitySave').onclick();assert($('identityMessage').textContent.includes('Identity saved. Retry'));assert.equal($('identityModeNew').disabled,true);const before=calls.filter(c=>c.name==='bb_customer_bank_identity_add_alias_v1').length;await $('identitySave').onclick();await tick();assert.equal(calls.filter(c=>c.name==='bb_customer_bank_identity_add_alias_v1').length,before);
 assert.equal($('identityModal').hidden,true);assert.equal(identities.length,1);assert.equal(identities[0].account_holder_name,'Existing Payer');assert.equal(identities[0].bank_name,'ABA');assert.deepEqual(identities[0].alternative_names,['Demo New Payer']);assert.equal($('bank').value,'Existing Payer');assert.equal($('bankName').value,'ACLEDA');assert.equal($('transaction').value,'6364000000');assert.equal($('amount').value,'2023200');assert.equal(conf.length,0);assert(!calls.some(c=>c.name==='bb_bank_register_invoice_tx_v4'));
 const saved=calls.find(c=>c.name==='bb_customer_bank_identity_add_alias_v1'&&c.args.p_alias_name==='Demo New Payer');assert.equal(saved.args.p_customer_id,'DEMO-001');assert.equal(saved.args.p_identity_id,88);
 await $('verify').onclick();assert(calls.some(c=>c.name==='bb_bank_register_invoice_tx_v4'&&c.args.p_payer_identity_id===88&&c.args.p_bank_name==='ACLEDA'));assert(conf[0].includes('Read sender (alternative name): Demo New Payer'));
 // Next receipt automatically matches by alias to the original identity.
 $('noticeText').value=notice.replace('6364000000','6364000001');$('readTransaction').onclick();await tick();assert.equal($('customer').value,'ចាន់តារា [DEMO-001] · BTB-01');assert.equal($('bank').value,'Existing Payer');
 // Multiple existing identities require explicit target, no guessing.
 identities.push({identity_id:77,customer_id:'DEMO-001',account_holder_name:'Other Payer',bank_name:'ACLEDA',alternative_names:[],active:true});await $('customerRefresh').onclick();
 $('noticeText').value=notice.replace('Demo New Payer','Third Payer').replace('6364000000','6364000002');$('readTransaction').onclick();await tick();win.__api.chooseCustomer(customers[0]);assert.equal($('identityAliasTarget').value,'');await $('identitySave').onclick();assert($('identityMessage').textContent.includes('Choose the existing active payer identity'));$('identityCancel').onclick();
 // A customer without any active identity defaults to register once; first-identity remains available.
 win.__api.chooseCustomer(customers[1]);assert.equal($('identityModes').hidden,false);assert.equal($('identityModeAlias').hidden,true);assert.equal($('identityOncePanel').hidden,false);assert.equal($('identityNewPanel').hidden,true);$('identityModeNew').onclick();assert.equal($('identityNewPanel').hidden,false);
 assert(!calls.some(c=>c.name==='bb_customer_bank_identity_save'));
 console.log('PASS alias: default alternative name, explicit target, mismatch and conflict blocks, no duplicate on retry, canonical holder/bank unchanged, receipt retained, correct bank on register, future automatic match, first-identity fallback.');
})().catch(e=>{console.error(e);process.exit(1)});
