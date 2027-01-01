#!/usr/bin/env python3
"""Verify the exact packaged Physical Stock Control entry points and route."""
from pathlib import Path
root = Path(__file__).resolve().parents[1]
p = root / "build/web/big-brother-dashboard"
for name in ("physical-stock-control.html", "physical-stock-control-v2.js",
             "physical-stock-control-v2.css", "bb-system-dialog-v1.js"):
    assert (p / name).is_file(), f"Missing Physical Stock Control asset: {name}"
js = (p / "physical-stock-control-v2.js").read_text(encoding="utf-8")
html = (p / "physical-stock-control.html").read_text(encoding="utf-8")
dashboard = (p / "legacy-dashboard-v3.40.html").read_text(encoding="utf-8")
assert "https://app.bigbrother.test/big-brother-dashboard/physical-stock-control.html" in dashboard
assert "physical-stock-control-v2.js?v=2.17-order" in html
assert "physical-stock-control.html?embed=1&v=2.17-order" in dashboard
assert "refreshProductOrder" in js and "order?.rank" in js and "sort(compareCodes)" in js
stock = root / 'build/web/big-brother-stock-report'
index = (stock/'index.html').read_text(encoding='utf-8')
mobile = (stock/'mobile.html').read_text(encoding='utf-8')
assert "let activeFilter = 'warehouse';" in index and "l.scope==='W'||l.scope==='D'||l.scope==='HELD'" in index
assert "20270101-warehouse-view2" in mobile and "activeFilter='warehouse'" in mobile
assert "button-contrast" in html
assert "close_only" in js and "BB_PSC_NAV_V2" in js and "stockOutAvailable" in js
assert "physical-stock-control" in (p / "supabase-submenu-permissions.js").read_text(encoding="utf-8")
assert "#bbSystemDialogRoot .bb-dialog-btn-primary" in (p / "bb-system-dialog-v1.js").read_text(encoding="utf-8")
css = (p / "physical-stock-control-v2.css").read_text(encoding="utf-8")
assert "physical-stock-control-v2.css?v=2.16" in html
for token in ("opening_products", "invoice-number", "compareRecords", "preview-date", "dailyPreviewSummary", "selectedRecords", "save_entry", "customerSuggestions", "recentMovements", "countEntryTable", "displayDateInput"):
    assert token in js, f"Missing PSC V2.16 feature: {token}"
assert ".transaction-product b{flex:none;white-space:nowrap}" in css
for token in ("verification_history", "fullPeriodRows", "exportClosedExcel", "exportVerificationExcel", "xlsxBytes", "Daily Verification History", "closedToolbar"):
    assert token in js, f"Missing Stock History feature: {token}"
print("Bundled Physical Stock Control V2.17 routes, permissions, alerts and assets verified")
