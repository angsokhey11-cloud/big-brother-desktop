const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../build/web/big-brother-admin-work/bank-register.html'),'utf8');
const script=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const options=[...html.match(/<select id="bankName" required>([\s\S]*?)<\/select>/)[1].matchAll(/<option value="([^"]*)">/g)].map(x=>({value:x[1]}));
assert.deepEqual(options.map(o=>o.value),['','ABA PAY','ABA KHQR','ABA','ACLEDA','Canadia KHQR','KHQR']);
const makeElement=()=>({value:'',dataset:{},style:{},selectedOptions:[],options:[],hidden:false,disabled:false,textContent:'',className:'',addEventListener(){},querySelectorAll(){return []},replaceChildren(){},add(){}});
async function run(kind){
 const els={};const $=id=>els[id]??(els[id]=makeElement());
 const calls=[],conf=[];
 const bank=$('bank');bank.value='Test Payer';bank.selectedOptions=[{dataset:{identity:'1',bank:'Sending Bank'}}];
 $('bankName').options=options;
 $('customer').value='Outlet One [C-1] · PP-01';$('transaction').value='TEST-1234';$('amount').value='20';$('currency').value='USD';$('invoiceCurrency').value='USD';$('rate').value='1';$('receivedDate').value='2026-12-30';
 $('wallet').value=kind==='shared'?'G-1':kind==='split'?'split':'';
 if(kind==='split')$('splitRows').querySelectorAll=()=>[{dataset:{outlet:'C-1'},value:'10'},{dataset:{outlet:'C-2'},value:'10'}];
 const context={console,document:{getElementById:$},window:{
 BBAdminWorkAdapter:{rpc:async(name,args)=>{calls.push({name,args});return name==='bb_bank_reregistration_status_v1'?{status:'NEW',transactionId:args.p_transaction_id}:{success:true}}},
 bbConfirm:async message=>{conf.push(message);if(kind==='changed')$('bankName').value='ACLEDA';return true}
 },setTimeout,clearTimeout,confirm:()=>true};
 const boot=`customers=[{customer_id:'C-1',customer_name:'Outlet One',location_code:'PP-01'},{customer_id:'C-2',customer_name:'Outlet Two',location_code:'SR-01'}];identities=[{customer_id:'C-1',identity_id:1,active:true,account_holder_name:'Test Payer'}];outletKey=1;outletRows=[{customerId:'C-1',name:'Outlet One'},{customerId:'C-2',name:'Outlet Two'}];walletGroups=[{id:'G-1',name:'Group One',members:['C-1','C-2']}];`;
 vm.runInNewContext(script.replace(/\ninit\(\);\n/, '\n'+boot+'\n'),context);
 await $('verify').onclick();assert($('message').textContent.includes('actual receiving bank'));assert.equal(calls.length,0);
 $('bankName').value='ABA KHQR';await $('verify').onclick();
 if(kind==='changed'){assert($('message').textContent.includes('Form changed'));assert.equal(calls.length,1);}
 else {const save=calls[1];assert.equal(save.name,kind==='shared'?'bb_wallet_admin':kind==='split'?'bb_bank_verify_split_v1':'bb_bank_register_invoice_tx_v4');const args=kind==='shared'?save.args.p.args:save.args;
 assert.equal(args.p_bank_name,'ABA KHQR');assert.equal(args.p_payer_identity_id,1);assert.equal($('bankName').value,'');assert(conf[0].includes('Bank: ABA KHQR'));assert(conf[0].includes('Payer: Test Payer'));assert($('message').textContent.includes('Verified receipt registered'));
 if(kind==='split')assert.equal(args.p_shares.length,2);}
 console.log('PASS',kind);
}
(async()=>{for(const kind of ['individual','shared','split','changed'])await run(kind);})().catch(e=>{console.error(e);process.exit(1)});
