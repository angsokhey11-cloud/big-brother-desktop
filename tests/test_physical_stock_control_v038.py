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
assert "physical-stock-control-v2.js?v=2.7" in html
assert "button-contrast" in html
assert "close_only" in js and "BB_PSC_NAV_V2" in js and "stockOutAvailable" in js
assert "physical-stock-control" in (p / "supabase-submenu-permissions.js").read_text(encoding="utf-8")
assert "#bbSystemDialogRoot .bb-dialog-btn-primary" in (p / "bb-system-dialog-v1.js").read_text(encoding="utf-8")
print("Bundled Physical Stock Control V2.7 routes, permissions, alerts and assets verified")
