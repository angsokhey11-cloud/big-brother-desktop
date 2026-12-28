const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'../build/web',p),'utf8');
const i=read('big-brother-invoice-generator/index.html'),m=read('big-brother-invoice-generator/mobile.html'),w=read('big-brother-invoice-generator/invoice-workspace-v1.js'),h=read('invoice-history/index.html'),a=read('invoice-history/supabase-history-adapter.js'),ar=read('big-brother-ar/index.html'),ara=read('big-brother-ar/supabase-ar-adapter.js');
for(const s of [w,a,ara])new Function(s);
for(const s of [i,h,ar])new Function(s.match(/<script>([\s\S]*?)<\/script>/)[1]);
assert(i.includes('desktop-product-picker-v1.js?v=20261222-compact-picker1'));
assert(i.includes('invoice-workspace-v1.js?v=20261217-personal-scan-upload1'));
assert(!m.includes('invoice-workspace-v1.js'));assert(!m.includes('20261222-compact-picker1'));
assert(w.includes("path='/invoice-history/index.html'"));assert(w.includes("path='/big-brother-ar/index.html'"));assert(w.includes("new URL(path,location.origin)"));
assert(w.includes("bb_invoice_workspace_my_list_v2"));assert(w.includes("bb_invoice_workspace_customer_ar_v1"));assert(w.includes("event.source!==frame.el.contentWindow"));assert(w.includes("row.canEdit===true"));assert(w.includes("row.canReceive===true"));assert(w.includes("if(!reset&&(busy||!hasMore))return"));assert(!w.includes("clearAll("));assert(!w.includes("selectedProducts"));assert(!w.includes("bb_ar_list_all"));
assert(h.includes("loadInvoices=async()=>{};historySmartSyncTick=async()=>{}"));assert(h.includes("readHistoryDetailCache=()=>null"));assert(a.includes("bb_invoice_workspace_my_detail_v1"));assert(a.includes("bb_invoice_workspace_ar_detail_v1"));assert(a.includes("bb_invoice_workspace_update_v1"));assert(a.includes("clean(payload?.invoiceId)!==workspaceId"));assert(ara.includes("bb_ar_receive_payment_workspace_v1"));assert(ar.includes('ar-bank-wallet-picker-v1.js?v=20261226-batch-wallet-fx1'));assert(a.includes("bb-invoice-workspace-busy")&&ara.includes("bb-invoice-workspace-busy"));
console.log('PASS packaged desktop workspace routes, local origin, creator and customer scope, existing financial guards, draft isolation, mobile loader unchanged');

assert(w.includes("button('Upload Invoice',()=>openChild(row,'upload')"));assert(w.includes("path='/big-brother-real-invoice/index.html'"));assert(w.includes("p_pending:scanMode"));assert(!w.includes("window.addEventListener('focus'"));assert(w.includes("['Created','Invoice / Customer','Invoice date','Payment','Total','Scan','Actions']"));
const scanner=read('big-brother-real-invoice/index.html');assert(scanner.includes('bb_invoice_workspace_scan_target_v1'));assert(scanner.includes('bb-invoice-workspace-uploaded'));console.log('PASS personal pending scan action and request guards');

const sale=read('big-brother-daily-sale-summary/legacy-google-v1.html'),saleLoader=read('big-brother-daily-sale-summary/index.html'),saleAdapter=read('big-brother-daily-sale-summary/supabase-daily-sales-adapter.js');
const cash=read('big-brother-daily-cash-collection/legacy-google-v4.7.html'),cashLoader=read('big-brother-daily-cash-collection/index.html'),receipts=read('big-brother-daily-cash-collection/closing-receipts-v1.js'),refund=read('big-brother-daily-cash-collection/admin-salesman-refund-overview-v1.js');
for(const code of [saleAdapter,receipts,refund])new Function(code);
for(const page of [sale,saleLoader,cash,cashLoader,scanner])for(const m of page.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))if(m[1].trim())new Function(m[1]);
assert(saleAdapter.includes('bb_daily_sale_grouped_source_v2'));assert(sale.includes('function groupKey(inv)'));assert(saleLoader.includes('20261226-preview1'));
assert(sale.includes('pages=onlyCredit?creditPages(report,credit):buildDailySalePdfPages()'));
assert(!sale.includes('buildDigitalSalePages('));
assert(sale.includes('id="sendCreditBtn"') && saleAdapter.includes('report:params.report'));
const credits=new Function('num','dateOnly','invoiceCompare','displaySaleDate',sale.slice(sale.indexOf('function creditSet('),sale.indexOf('function creditPages('))+';return creditSet')(Number,String,(a,b)=>a.localeCompare(b),String);
const sample=credits([{currency:'USD',invoiceDate:'2026-12-25',grandTotal:80,outstanding:50},{currency:'KHR',invoiceDate:'2026-12-22',grandTotal:250000,outstanding:150000},{currency:'USD',invoiceDate:'2026-12-24',grandTotal:10,outstanding:0}]);
assert.equal(sample.list.length,2);assert.equal(sample.list[0].currency,'KHR');
assert.equal(sample.totals.USD.due,5000);assert.equal(sample.totals.KHR.due,150000);
assert(read('big-brother-invoice-generator/bank-payment-protection-v2.js').includes('bb_invoice_selected_customer_bank_v1'));
assert(cashLoader.includes('20261220-deduction-rate2'));assert(cashLoader.includes('bb-dcc-compact-actions'));assert(cashLoader.includes('bb-dcc-selected-salesman{display:none!important}'));assert(cash.includes('dccDisplayCollectionDate'));assert(cash.includes('dccSalesmanHeader'));
assert(receipts.includes('width:90vw;height:90dvh'));assert(receipts.includes('@page{size:A4 landscape'));assert(receipts.includes('bb_dcc_closing_receipts_v1'));assert(refund.includes("createElement('details')"));assert(refund.includes("if(loading)return;"));assert(refund.includes("section.addEventListener('toggle',()=>{if(section.open)void refresh();});"));assert(refund.includes("headline.textContent=open.length+' unsettled · '+fmtTotals(totals(open));"));assert(refund.includes("result.expenses.map"));assert(refund.includes(" void refresh();\n}"));
console.log('PASS packaged batch sales, compact cash and landscape receipt contracts');

assert(saleAdapter.includes('bb_daily_sale_fast_summary_v3'));assert(saleAdapter.includes('bb_daily_sale_fast_detail_v3'));assert(saleLoader.includes('batchSourceVersion:3'));
assert(sale.includes('const SALE_PAGE_SIZE=15'));assert(sale.includes("saleGroupCache.set('batch'"));assert(sale.includes("saleGroupCache.set('direct'"));assert(sale.includes("action:'reportDetail'"));
assert(sale.includes('#previewOverlay>.modal,#summaryPreviewOverlay>.modal{width:90vw;max-width:none;height:90dvh'));assert(sale.includes('function saleHeaderHtml(g)'));assert(!sale.includes('id="previewMeta"'));assert(sale.includes("new jsPDF('l','mm','a4')"));assert(sale.includes("pdf.addPage('a4','l')"));
const confirmation=read('big-brother-invoice-generator/desktop-source-v20260924-invoiceseq1.html');
assert(i.includes('desktop-source-v20260924-invoiceseq1.html?v=20261217-confirm-prices2'));
const prompt=confirmation.slice(confirmation.indexOf('function bbConfirmInvoiceCompletion(payload)'),confirmation.indexOf('function bbShowInvoiceSuccess('));
assert(prompt.includes('productName || item.sku'));assert(prompt.includes('sku,unit,validPrice'));assert(prompt.includes('item?.amount ?? item?.total'));assert(prompt.includes('bb-invoice-prompt-item-price'));assert(prompt.includes('bb-invoice-prompt-item-total'));
let markup='',handlers={};
const fakeNode={setAttribute(){},querySelector(sel){return {addEventListener(event,fn){handlers[sel]=fn},focus(){}}},addEventListener(){},remove(){},set innerHTML(v){markup=v}};
const doc={getElementById:()=>null,createElement:()=>fakeNode,addEventListener(){},removeEventListener(){},body:{appendChild(){}}};
const confirm=new Function('document','bbEnsureInvoicePromptStyle','escapeHtml','formatMoney','setTimeout',prompt+'return bbConfirmInvoiceCompletion;')(doc,()=>{},String,(v,c)=>c==='USD'?'$'+Number(v).toFixed(2):'៛'+Math.round(v),fn=>fn());
const pending=confirm({currency:'USD',grandTotal:23,items:[{productCode:'TEST',productName:'Milk',qty:2,unit:'btl',unitPrice:3,amount:6},{productCode:'TEST',productName:'Milk',qty:3,unit:'btl',unitPrice:3,amount:9},{productCode:'TEST',productName:'Milk',qty:2,unit:'btl',unitPrice:4,amount:8}]});
assert(markup.includes('>5 btl</div>'));assert(markup.includes('>$15.00</div>'));assert(markup.includes('>$8.00</div>'));assert(markup.includes('>$4.00</div>'));assert(markup.includes('>Milk</div>'));assert(!markup.includes('>TEST</div>'));
handlers['.bb-invoice-prompt-complete']();pending.then(value=>assert.equal(value,true)).catch(e=>{console.error(e);process.exitCode=1});
console.log('PASS fast sale overview, lazy detail, wide report and priced confirmation contracts');

const seqAdapter=read('big-brother-invoice-generator/supabase-adapter.js'),editSource=read('invoice-history/legacy-google-v4.6.3.html');
assert(seqAdapter.includes("if (!document.getElementById('batchNumber')?.value) return '';"));assert(seqAdapter.includes('const locked=false;'));assert(seqAdapter.includes('request===bbDirectSequenceRequest'));assert(seqAdapter.includes("'bb_sales_check_invoice_customer'"));assert(editSource.includes('invoiceNumberField.readOnly=false'));assert(editSource.includes('invoiceId:currentEditInvoice.invoiceId'));assert(a.includes('uq_invoices_invoice_no_customer_id'));assert(h.includes('20261223-editor-v2-split1'));
console.log('PASS editable paper number, server direct reset, customer-wide duplicate and exact-ID History correction contracts');

const splitBalance=read('big-brother-invoice-generator/split-payment-v1.js'),bankBalance=read('big-brother-invoice-generator/invoice-bank-currency-equivalent-v1.js');
for(const script of [splitBalance,bankBalance])new Function(script);
for(const loader of [i,m]){assert(loader.includes('split-payment-v1.js?v=20261217-payment-balance1'));assert(loader.includes('invoice-bank-currency-equivalent-v1.js?v=20261222-matching-rate1'));}
const balanceNodes={};
for(const id of ['paymentMethod','grandTotal','currency','splitCashAmount','splitBankAmount','amountPaid','bbPartialPaymentBalance','splitPaymentHelp','bbApplyCashRemainder','bbApplyBankRemainder','bbPaymentBalanceNote','bbActualBankAmount','bbActualBankCurrency','exchangeRate','transactionId','bbInvoiceBankEquivalentV1','bbBankEquivalentText','bbBankEquivalentAvailable','bbBankEquivalentApply'])balanceNodes[id]={value:'',textContent:'',style:{},dispatchEvent(){},setAttribute(){},removeAttribute(){}};
const balanceDoc={getElementById:id=>balanceNodes[id]||null,readyState:'loading',addEventListener(){}};
const balanceWin={getCurrency:()=>balanceNodes.currency.value,getExchangeRate:()=>Number(balanceNodes.exchangeRate.value),bbGetSelectedCustomerForBank:()=>({customerId:'test'})};
const bankTest=new Function('window','document',bankBalance.slice(bankBalance.indexOf('const $='),bankBalance.indexOf('function apply(){'))+'return {update,setSelection:v=>selection=v};')(balanceWin,balanceDoc);
const splitTest=new Function('window','document','Event',splitBalance.slice(splitBalance.indexOf('  const METHOD='),splitBalance.indexOf('  function applyUI(){'))+'return {updateStatus,candidate,applyRemainder};')(balanceWin,balanceDoc,function(){});
Object.assign(balanceNodes.paymentMethod,{value:'Cash + Bank'});balanceNodes.grandTotal.textContent='243.12';balanceNodes.currency.value='USD';balanceNodes.splitBankAmount.value='22.04';balanceNodes.exchangeRate.value='4060';balanceNodes.bbActualBankAmount.value='89500';balanceNodes.bbActualBankCurrency.value='KHR';
assert.equal(splitTest.candidate('splitCashAmount').amount,221.08);splitTest.applyRemainder('splitCashAmount');assert.equal(balanceNodes.splitCashAmount.value,'221.08');assert.equal(balanceNodes.splitBankAmount.value,'22.04');
balanceNodes.splitBankAmount.value='';assert.equal(splitTest.candidate('splitBankAmount').amount,22.04);balanceNodes.splitCashAmount.value='220';assert.equal(splitTest.candidate('splitBankAmount'),null);
balanceNodes.currency.value='KHR';balanceNodes.grandTotal.textContent='987000';balanceNodes.splitCashAmount.value='';balanceNodes.splitBankAmount.value='89500';assert.equal(splitTest.candidate('splitCashAmount').amount,897500);
balanceNodes.paymentMethod.value='Partially Paid in Cash';balanceNodes.currency.value='USD';balanceNodes.grandTotal.textContent='243.12';balanceNodes.amountPaid.value='22.04';splitTest.updateStatus();assert(balanceNodes.bbPartialPaymentBalance.textContent.includes('221.08'));
balanceNodes.paymentMethod.value='Bank';bankTest.update();assert(balanceNodes.bbBankEquivalentAvailable.textContent.includes('221.08'));
console.log('PASS live payment balance: USD/KHR, bank cap, partial credit, full bank shortfall, click-only correction');

;(async()=>{
 for(const file of ['back-sale-mobile.html','mobile.html','batch-transfer.html']){
  const page=read('big-brother-stock-allocation/'+file);
  for(const m of page.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))if(m[1].trim())new Function(m[1]);
  const start=page.indexOf('let bbPrefillSaving=false'),end=page.indexOf(file==='back-sale-mobile.html'?'async function saveShared':'async function save(){',start);
  assert(start>=0&&end>start);
  const nodes=new Proxy({}, {get:(o,k)=>o[k]||(o[k]={disabled:false,inert:false,textContent:'Save'})});
  const t=new Function('$','alert','confirm','editing',page.slice(start,end)+'return {run:bbRunPrefillSave,prepare:bbPreparePrefill,clear:bbClearUnconfirmed,pending:()=>bbPendingPrefill};')(id=>nodes[id],()=>{},()=>true,null);
  let release,requests=0;const gate=new Promise(r=>release=r);
  const work=async()=>{requests++;await gate;t.prepare({id:'TEST-1',created:'first',items:[{code:'test',qty:1}]});};
  const first=t.run(work);await t.run(work);assert.equal(requests,1);assert(nodes.save.disabled);release();await first;
  assert.equal(t.prepare({id:'TEST-2',created:'second',items:[{code:'test',qty:1}]}).id,'TEST-1');
  assert(!nodes.save.disabled);assert.throws(()=>t.prepare({id:'TEST-3',items:[{code:'test',qty:2}]}));assert(t.clear());assert.equal(t.pending(),null);
 }
 for(const repo of ['big-brother-stock-allocation','big-brother-stock-managemenet']){
   assert(read(repo+'/expiry-lots.js').includes('bb_flow_plan_lots'));
   assert(read(repo+'/lots.css').includes('.lot-box'));
 }
 assert(read('big-brother-stock-managemenet/phone.css').includes('.sf-phone'));
 assert(read('big-brother-stock-allocation/planner-ui.js').includes('expiryParts'));
 const loader=read('big-brother-stock-managemenet/back-sale-prefill-v1.js');
 new Function(loader);assert(loader.indexOf("await req('consume'")<loader.indexOf("setFlow('INFLOW')"));assert(loader.includes('if(importing||panel.dataset.loading)return'));assert(loader.includes("event.stopImmediatePropagation()"));
 for(const f of ['index.html','mobile.html'])assert(read('big-brother-stock-managemenet/'+f).includes('back-sale-prefill-v1.js?v=20261227-prefillv2'));
 console.log('PASS three prefill submit locks, stable retry identity and Back Sale claim-before-fill guard');
})().catch(e=>{console.error(e);process.exitCode=1});

// Embedded editor must have its own scrollport inside the fixed-height workspace iframe.
const startScroll=h.indexOf('const workspaceEditCss=');const endScroll=h.indexOf(";\n      html=html.slice(0,head)+workspaceEditCss",startScroll);
assert(startScroll>=0&&endScroll>startScroll);
const editCss=new Function('return ('+h.slice(startScroll+'const workspaceEditCss='.length,endScroll)+')')();
assert(editCss.includes('#editContent{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain}'));
assert(editCss.includes('#editModal .modal-head{flex:0 0 auto}'));
assert(editCss.includes('max-height:100%!important;min-height:0;display:flex;flex-direction:column;flex:1 1 auto;overflow:hidden'));
assert(h.includes('if(workspaceEdit){'));assert(editSource.includes('id="editSaveBtn"'));
console.log('PASS bundled workspace editor scrollport, bounded card, stable header and existing Save control');
