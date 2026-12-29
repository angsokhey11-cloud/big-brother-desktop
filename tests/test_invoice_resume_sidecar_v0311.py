"""Regression guard for installed Desktop v0.3.11 (no DB / browser needed)."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "build" / "web"

invoice_dir = WEB / "big-brother-invoice-generator"
dashboard_dir = WEB / "big-brother-dashboard"
adapter = (invoice_dir / "supabase-adapter.js").read_text(encoding="utf-8")
invoice_loader = (invoice_dir / "index.html").read_text(encoding="utf-8")
mobile_loader = (invoice_dir / "mobile.html").read_text(encoding="utf-8")
side = (dashboard_dir / "dashboard-sidebar-toggle-v1.js").read_text(encoding="utf-8")
dash = (dashboard_dir / "index.html").read_text(encoding="utf-8")

def check(condition, description):
    assert condition, description
    print("PASS:", description)

check(
    "restoredBatchSelect.dispatchEvent(new Event('change', { bubbles: true }))" in adapter,
    "Batch restoration triggers the existing invoice-number RPC change handler",
)
check(
    "restoredBatch?.batchId === restoredBatchId" in adapter,
    "Only a loaded valid Batch triggers automatic Batch invoice-number lookup",
)
check(
    "await window.loadNextInvoiceNumber();" in adapter,
    "Direct Sale still loads the normal invoice-number sequence",
)
check(
    "if(request!==seqRequest||seqBatch.value!==batch)return;" in adapter,
    "Stale Batch invoice-number RPC responses cannot replace a newer selection",
)
version = re.search(r"supabase-adapter\.js\?v=(bbui-[a-f0-9]{16})", invoice_loader)
check(version is not None, "Desktop invoice loader uses content fingerprint")
rev = version.group(1)
check(
    f"supabase-adapter.js?v={rev}" in invoice_loader,
    "Desktop generator uses revised Supabase adapter",
)
check(
    f"supabase-adapter.js?v={rev}" in mobile_loader,
    "Mobile PWA generator uses revised Supabase adapter",
)
check(
    'body.bb-sidebar-collapsed #moduleWorkspace:has(#moduleFrame[data-module="invoice"])' not in side,
    "Sidebar collapse never reserves invoice-only native browser space",
)
check(
    "width:calc(100% - 430px)" not in side and "#moduleFrame{display:block;width:100%!important" in side,
    "Every active iframe fills its actual available workspace",
)
check(
    "dashboard-sidebar-toggle-v1.js?v=20261123-invoice-sidecar1" in dash,
    "Installed Dashboard reloads the revised sidebar stylesheet",
)
check(
    f"big-brother-invoice-generator/index.html?embed=1&v={rev}" in dash,
    "Installed Dashboard loads the corrected Invoice Generator version",
)
bank = (invoice_dir / "bank-payment-protection-v2.js").read_text(encoding="utf-8")
for loader in (invoice_loader, mobile_loader):
    check("preview/multi-source-wallet-preview.js" not in loader and "preview/multi-source-wallet-panel.js" not in loader, "Legacy pilot cannot override unified wallet selection")
    check("bank-payment-protection-v2.js?v=20261220-consolidated-wallet1" in loader, "Native invoice loader uses the inline bank selector")
check("Select Bank Payments</button>" not in bank and "box.appendChild(overlay);redraw();" in bank, "Registered bank list renders inline")
check("walletSnapshot()" in bank and "BBInvoiceMultiSourceSelection" in bank, "Registered wallet validation and multi-source settlement retained")
print("All installed Invoice resume and responsive workspace regression checks passed.")
