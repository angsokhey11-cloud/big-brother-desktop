"""Static package and source contracts; native interaction requires a real PC."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
web = root / "build/web"
browser = (root / "src/GlobalBrowserWorkspace.cs").read_text(encoding="utf-8")
main = (root / "src/MainWindow.cs").read_text(encoding="utf-8")
settings = (root / "src/SettingsStore.cs").read_text(encoding="utf-8")
dashboard = (web / "big-brother-dashboard/dashboard-sidebar-toggle-v1.js").read_text(encoding="utf-8")
invoice = (web / "big-brother-invoice-generator/index.html").read_text(encoding="utf-8")
mobile = (web / "big-brother-invoice-generator/mobile.html").read_text(encoding="utf-8")
css = (root / "tools/invoice_viewport_fit.css").read_text(encoding="utf-8")
lock = json.loads((root / "config/modules.lock.json").read_text(encoding="utf-8"))

assert "430px" not in dashboard
assert "bbAccountingViewportFitV1" in dashboard
assert "#moduleFrame{display:block;width:100%!important" in dashboard
assert "doc.location.origin!==location.origin" in dashboard
assert "bbDesktopPwaViewportFitV1" in invoice
assert "bbNativeFitHead" in invoice
assert "desktop-product-picker-v1.js?v=20261222-compact-picker1" in invoice
assert "invoice-workspace-v1.js?v=20261217-personal-scan-upload1" in invoice
assert "bbDesktopPwaViewportFitV1" not in mobile
assert "@media screen" in css and "max-width:none!important" in css
assert len(lock["modules"]) == 32
assert 'BrowserDockSide' in settings and 'BrowserDockFraction' in settings
assert 'is "left" or "right" or "top" or "bottom"' in browser
assert "view.Margin = inset;" in browser
assert "view.Margin = new Thickness(0);" in browser
assert "if (_panelOpen && TryPositionDock()) return;" in browser
assert "SnapAfterDrag(dragStart);" in browser and "UndockForDrag();" in browser
assert "p.X - start.X >= 12" in browser
assert "p.X - start.X >= Math.Abs(p.Y - start.Y)" in browser
assert "body.PointFromScreen(_dockHost.PointToScreen(" in browser
assert "rightEdge >= body.ActualWidth - DockEdge" in browser
assert 'side = "right";' in browser
assert "_dockDivider.DragDelta" in browser and "CursorInBody()" in browser
assert "_dockDivider.ReleaseMouseCapture();" in browser
assert "_body.SizeChanged += (_, _) => _globalBrowser.Position();" in main
for method in ("private void Minimize()", "private void CloseAll()"):
    body = browser.split(method, 1)[1].split("private ", 1)[0]
    assert "_panelOpen = false;" in body and "Refresh();" in body
assert "ClearDockInsets();" in browser.split("public void Refresh()", 1)[1].split("public void HideIfOtherAppActive()", 1)[0]
assert "Topmost = true" not in browser and "WebView2CompositionControl" not in browser
print("PASS: shared responsive package, invoice CSS, four-edge docking and full-area restoration source contracts")
