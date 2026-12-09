#!/usr/bin/env python3
"""Guard desktop-only product-price column and pinned mobile route."""
import json
import re
import subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
lock=json.loads((root/"config/modules.lock.json").read_text(encoding="utf-8"))
item=next(m for m in lock["modules"] if m["name"]=="big-brother-batch-selling-tracker")
assert item["sha"]=="ea2d87d1ed6e1b965ba2c21e9fecb1e7397e5a29"
# Use the same bundle directory discovery as other module regressions.
candidates=[p for p in root.rglob("index.html") if p.parent.name=="big-brother-batch-selling-tracker"]
assert candidates, "Tracker bundled page not found"
for page in candidates:
    source=page.read_text(encoding="utf-8")
    for marker in ("Invoice Product Sold","start+=5","desktopSold?desktopSoldCell(r):''","get('mobile')!=='1'","bb_sales_support_batch_selling_tracker_desktop_v1","price unavailable"):
        assert marker in source, "Missing tracker feature: "+marker
    script=re.search(r"<script>([\s\S]*?)</script>",source).group(1)
    subprocess.run(["node","-e","new Function(require('fs').readFileSync(0,'utf8'))"],input=script.encode('utf-8'),check=True)
    start=script.index("const clean=")
    end=script.index("function readSession")
    helpers=re.sub(r"let session=[\s\S]*?function invoiceSoldPrice","function invoiceSoldPrice",script[start:end])
    test=helpers+"""
const row={currency:'USD',invoiceProducts:Array.from({length:6},(_,i)=>({productName:i===0?'A & B':'Item '+i,qty:i===0?2.5:3,unitPrice:i===0?0:1.25}))};
const html=desktopSoldCell(row);
if((html.match(/class="sold-line"/g)||[]).length!==2 || (html.match(/class="sold-product"/g)||[]).length!==6 || !html.includes('A &amp; B (2.5 × $0.00)') || !html.includes('Item 5 (3 × $1.25)') || invoiceSoldPrice(null,'USD')!=='price unavailable') throw Error('Invoice product display regression');
"""
    subprocess.run(["node","-e","eval(require('fs').readFileSync(0,'utf8'))"],input=test.encode("utf-8"),check=True)
print("PASS Desktop batch tracker product pricing, mobile guard and wrapping")
