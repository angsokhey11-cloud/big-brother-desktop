"""Exact reviewed stock view changes on top of the V107 inventory overlay."""
import json
from pathlib import Path
PATCHES=json.loads("{\"big-brother-stock-report/index.html\":[[\"class=\\\"chip active\\\"\\n          data-filter=\\\"all\\\"\",\"class=\\\"chip\\\"\\n          data-filter=\\\"all\\\"\"],[\"class=\\\"chip\\\"\\n          data-filter=\\\"warehouse\\\"\",\"class=\\\"chip active\\\"\\n          data-filter=\\\"warehouse\\\"\"],[\"let activeFilter = 'all';\",\"let activeFilter = 'warehouse';\"],[\"      &&\\n\\n      (\\n        bPurchased\\n        +\\n        bZero\\n      )\\n      <=\\n      0.000001\\n\\n\",\"\"],[\"activeFilter==='warehouse'?+p.warehouseQty>0&&+p.batchQty===0:\",\"activeFilter==='warehouse'?+p.warehouseQty>0:\"],[\" const scope={W:'Warehouse',B:'Open batch',D:'Damaged',HELD:'Held for supplier settlement'};\",\" const warehouseView=activeFilter==='warehouse';\\n $('rows').classList.toggle('v2-warehouse-view',warehouseView);\\n const scope={W:'Warehouse',B:'Open batch',D:'Damaged',HELD:'Held for supplier settlement'};\"],[\"<span>Product</span><span>Warehouse</span><span>Batch</span><span>Damaged</span>\",\"<span>Product</span><span>Warehouse</span>'+(warehouseView?'':'<span>Batch</span>')+'<span>Damaged</span>\"],[\"+'</span><span data-label=\\\"Batch\\\">'+v2Qty(p.batchQty)+'</span><span data-label=\\\"Damaged\\\">'\",\"+'</span>'+(warehouseView?'':'<span data-label=\\\"Batch\\\">'+v2Qty(p.batchQty)+'</span>')+'<span data-label=\\\"Damaged\\\">'\"],[\".v2-stock-columns{background:#edf4fa;\",\".v2-warehouse-view .v2-stock-columns,.v2-warehouse-view .v2-stock-item summary{grid-template-columns:minmax(160px,2fr) repeat(4,minmax(75px,1fr))}\\n@media(max-width:700px){.v2-warehouse-view .v2-stock-item summary{grid-template-columns:repeat(2,minmax(0,1fr))}.v2-warehouse-view .v2-stock-item summary span:last-child{grid-column:span 1}}\\n.v2-stock-columns{background:#edf4fa;\"],[\" document.body.classList.remove('bb-inventory-v2');\",\" document.body.classList.remove('bb-inventory-v2');\\n $('rows').classList.remove('v2-warehouse-view');\"],[\"Purchased Stock + Zero-Cost Stock · Real-time Supabase inventory\",\"Live inventory · Real-time Supabase stock\"],[\"((p.expiryLots||[]).map(l=>\",\"((p.expiryLots||[]).filter(l=>!warehouseView||l.scope==='W'||l.scope==='D'||l.scope==='HELD').map(l=>\"]],\"big-brother-stock-report/mobile.html\":[[\"fetch('index.html?v=inventory-v2-read-candidate',{cache:'no-store'})\",\"fetch('index.html?v=20270101-warehouse-view2',{cache:'no-store'})\"],[\"document.body.classList.add('bb-live-stock-mobile');\",\"document.body.classList.add('bb-live-stock-mobile');\\n// This mobile document has its own startup state. Never inherit the legacy All filter.\\nif(typeof activeFilter!=='undefined'){\\n  activeFilter='warehouse';\\n  document.querySelectorAll('.chip').forEach(chip=>chip.classList.toggle('active',chip.dataset.filter==='warehouse'));\\n  if(typeof render==='function')render();\\n}\"]]}")
def patch(data,pairs):
    text=data.decode('utf-8')
    for old,new in pairs:
        if text.count(old)!=1:
            raise RuntimeError('Warehouse view overlay anchor changed: '+old[:100])
        text=text.replace(old,new,1)
    return text.encode('utf-8')
def apply(root):
    for relative,pairs in PATCHES.items():
        p=Path(root)/relative
        data=patch(p.read_bytes(),pairs)
        p.write_bytes(data)
        print('Verified warehouse view overlay',relative)
    stock=Path(root)/'big-brother-stock-report/index.html'
    assert "let activeFilter = 'warehouse';" in stock.read_text(encoding='utf-8')
    assert "l.scope==='W'||l.scope==='D'||l.scope==='HELD'" in stock.read_text(encoding='utf-8')
