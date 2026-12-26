const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../build/web');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const dash=read('big-brother-dashboard/legacy-dashboard-v3.40.html');
assert(dash.includes('https://app.bigbrother.test/invoice-history/index.html?embed=1'));
assert(dash.includes('https://app.bigbrother.test/big-brother-ar/index.html?embed=1&view=all'));
for(const p of ['index.html','all-receivable-engine-mobile.html'])assert(read('big-brother-ar/'+p).includes('ar-bank-assistant-v1.js?v=20261220-refund-date3'));
const index=read('invoice-history/index.html'),all=read('invoice-history/invoice-history-all.html');
assert(index.includes('installHistoryDesktopBufferV3()'));
assert(index.includes('supabase-history-adapter.js?v=20261223-editor-v2-split1'));
assert(all.includes("mobileScope?'    installHistoryDesktopBufferV3(true);':'    installHistoryDesktopBufferV3();'"));
for(const [p,scope] of [['supabase-history-adapter.js','assigned'],['supabase-history-all-adapter.js','all']]){
 const s=read('invoice-history/'+p);assert(s.includes("rpc('bb_invoice_history_desktop_snapshot_v1',{p_scope:'"+scope+"',p_full:params.full===true})"));
}
assert(read('big-brother-ar/ar-bank-assistant-v1.js').includes('bb_ar_bank_assistant_submit_v1'));
console.log('PASS packaged routes, versioned scripts, native origin and existing permission scopes');
