const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'../build/web',p),'utf8');
const i=read('big-brother-invoice-generator/index.html'),m=read('big-brother-invoice-generator/mobile.html'),w=read('big-brother-invoice-generator/invoice-workspace-v1.js'),h=read('invoice-history/index.html'),a=read('invoice-history/supabase-history-adapter.js'),ar=read('big-brother-ar/index.html'),ara=read('big-brother-ar/supabase-ar-adapter.js');
for(const s of [w,a,ara])new Function(s);
for(const s of [i,h,ar])new Function(s.match(/<script>([\s\S]*?)<\/script>/)[1]);
assert(i.includes('desktop-product-picker-v1.js?v=20261216-product-list2'));
assert(i.includes('invoice-workspace-v1.js?v=20261217-personal-scan-upload1'));
assert(!m.includes('invoice-workspace-v1.js'));assert(!m.includes('20261216-product-list2'));
assert(w.includes("path='/invoice-history/index.html'"));assert(w.includes("path='/big-brother-ar/index.html'"));assert(w.includes("new URL(path,location.origin)"));
assert(w.includes("bb_invoice_workspace_my_list_v2"));assert(w.includes("bb_invoice_workspace_customer_ar_v1"));assert(w.includes("event.source!==frame.el.contentWindow"));assert(w.includes("row.canEdit===true"));assert(w.includes("row.canReceive===true"));assert(w.includes("if(!reset&&(busy||!hasMore))return"));assert(!w.includes("clearAll("));assert(!w.includes("selectedProducts"));assert(!w.includes("bb_ar_list_all"));
assert(h.includes("loadInvoices=async()=>{};historySmartSyncTick=async()=>{}"));assert(h.includes("readHistoryDetailCache=()=>null"));assert(a.includes("bb_invoice_workspace_my_detail_v1"));assert(a.includes("bb_invoice_workspace_ar_detail_v1"));assert(a.includes("bb_invoice_workspace_update_v1"));assert(a.includes("clean(payload?.invoiceId)!==workspaceId"));assert(ara.includes("bb_ar_receive_payment_workspace_v1"));assert(ar.includes('ar-bank-wallet-picker-v1.js?v=20261214-wallet-round1'));assert(a.includes("bb-invoice-workspace-busy")&&ara.includes("bb-invoice-workspace-busy"));
console.log('PASS packaged desktop workspace routes, local origin, creator and customer scope, existing financial guards, draft isolation, mobile loader unchanged');

assert(w.includes("button('Upload Invoice',()=>openChild(row,'upload')"));assert(w.includes("path='/big-brother-real-invoice/index.html'"));assert(w.includes("p_pending:scanMode"));assert(!w.includes("window.addEventListener('focus'"));assert(w.includes("['Created','Invoice / Customer','Invoice date','Payment','Total','Scan','Actions']"));
const scanner=read('big-brother-real-invoice/index.html');assert(scanner.includes('bb_invoice_workspace_scan_target_v1'));assert(scanner.includes('bb-invoice-workspace-uploaded'));console.log('PASS personal pending scan action and request guards');

const sale=read('big-brother-daily-sale-summary/legacy-google-v1.html'),saleLoader=read('big-brother-daily-sale-summary/index.html'),saleAdapter=read('big-brother-daily-sale-summary/supabase-daily-sales-adapter.js');
const cash=read('big-brother-daily-cash-collection/legacy-google-v4.7.html'),cashLoader=read('big-brother-daily-cash-collection/index.html'),receipts=read('big-brother-daily-cash-collection/closing-receipts-v1.js'),refund=read('big-brother-daily-cash-collection/admin-salesman-refund-overview-v1.js');
for(const code of [saleAdapter,receipts,refund])new Function(code);
for(const page of [sale,saleLoader,cash,cashLoader,scanner])for(const m of page.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))if(m[1].trim())new Function(m[1]);
assert(saleAdapter.includes('bb_daily_sale_grouped_source_v2'));assert(sale.includes('function groupKey(inv)'));assert(saleLoader.includes('20261217-batch-source2'));
assert(cashLoader.includes('20261217-date-salesman5'));assert(cashLoader.includes('bb-dcc-compact-actions'));assert(cashLoader.includes('bb-dcc-selected-salesman{display:none!important}'));assert(cash.includes('dccDisplayCollectionDate'));assert(cash.includes('dccSalesmanHeader'));
assert(receipts.includes('width:90vw;height:90dvh'));assert(receipts.includes('@page{size:A4 landscape'));assert(receipts.includes('bb_dcc_closing_receipts_v1'));assert(refund.includes("createElement('details')"));assert(refund.includes("if(section.open&&!loaded)"));
console.log('PASS packaged batch sales, compact cash and landscape receipt contracts');
