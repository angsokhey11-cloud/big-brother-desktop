"""Read-only Receive Payment invoice date regression."""
from pathlib import Path
import subprocess
root=Path(__file__).resolve().parents[1]
page=(root/"build/web/big-brother-ar/legacy-google-v3.html").read_text(encoding="utf-8")
start=page.index("function receivableDateParts(")
end=page.index("function receivableInvoiceDateSortValue(")
begin=page.index("  const invoiceDateLabel=requesting?")
finish=page.index("  $('payDate').value=today();",begin)
header=page[begin:finish]
test=page[start:end]+"""
function render(currentInvoice,requesting){
 const el={}; const $=()=>el; const money=(v,c)=>c+' '+v;
"""+header+"""
 return el.textContent;
}
const row={invoiceNo:'INV-12282',invoiceDate:'2026-11-06',customer:'Test',locationCode:'BTB-01',outstanding:2676000,currency:'KHR'};
if(!render(row,false).includes('INV-12282 · Invoice Date: 06-Nov-2026'))throw Error('Original invoice date absent');
if(render(row,true).includes('Invoice Date'))throw Error('Staff request changed');
if(!render({...row,invoiceDate:null},false).includes('Invoice Date: -'))throw Error('Missing date fallback');
"""
subprocess.run(["node","-e","eval(require('fs').readFileSync(0,'utf8'))"],input=test.encode("utf-8"),check=True)
print("PASS Receive Payment original invoice date and unchanged Direct Request")
