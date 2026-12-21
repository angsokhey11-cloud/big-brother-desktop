const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const root=process.argv[2]||path.join(__dirname,'../build/web/big-brother-invoice-generator');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
(async()=>{
 for(const name of ['index.html','mobile.html']){
  let output='',errors=[];
  const source=read(name);
  const script=[...source.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script\s*>/gi)].map(m=>m[1]).find(x=>x.includes('sourceResponse')&&x.includes('document.write'));
  assert.ok(script,name+' missing loader');
  const window={};
  vm.runInNewContext(read('dual-currency-invoice-patch.js'),{window});
  await vm.runInNewContext(script,{
   window,navigator:{userAgent:"Test Mobile"},fetch:async url=>({ok:true,text:async()=>read(url.split('?')[0])}),
   document:{open(){},write(s){output=s},close(){},body:{}},
   console:{error:(...args)=>errors.push(args.join(' '))},
  });
  assert.deepEqual(errors,[],name);
  assert.ok(output.includes('<script src="batch-selling-date-window-v1.js?v=20261221-row-order-date3">'),name+' date/order script not emitted');
  assert.ok(!/NaN\s*<\/body>/i.test(output),name+' invalid feature concatenation');
  const scripts=[...output.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script\s*>/gi)];
  for(const [i,match] of scripts.entries())new vm.Script(match[1],{filename:name+' inline #'+i});
  if(name==='mobile.html'){
   const hook=output.indexOf('const base=getInvoiceSearchPool;');
   assert.ok(hook>output.indexOf('</body>')&&hook<output.lastIndexOf('</body>'),'product-order hook inserted into printable template');
  }
  console.log('PASS '+name+' emits date/order asset and all rendered inline scripts parse');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
