#!/usr/bin/env python3
"""Telegram Manager Desktop host-only URL fix regression (no DB/Telegram usage)."""
from pathlib import Path
import importlib.util
root=Path(__file__).resolve().parents[1]
bundle=root/"tools/bundle_web.py"
spec=importlib.util.spec_from_file_location("desktop_bundle", bundle)
mod=importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

directory=root/"build/web"
manager=directory/"big-brother-notification-center/app.js"
assert manager.is_file(), "Bundled Telegram Manager missing"
code=manager.read_text(encoding="utf-8")
checks={
    "Local approved-tool origin": "const TOOL_ORIGIN = 'https://app.bigbrother.test';" in code,
    "No Cloud Pages tool origin remains": "const TOOL_ORIGIN = 'https://angsokhey11-cloud.github.io';" not in code,
    "Existing same-origin tool allow-list preserved":
        "locationURL.origin===TOOL_ORIGIN" in code
        and "toolKeyFromPath(locationURL.pathname)" in code,
    "Customer Bank Directory points to bundled local file":
        "'customer-bank-directory': {title:'Customer Bank Directory',path:'/big-brother-admin-work/customer-bank-directory.html'}" in code
        and (directory/"big-brother-admin-work/customer-bank-directory.html").is_file(),
    "Other Telegram tools are bundled":
        (directory/"big-brother-notification-center/invoice-photo-organizer.html").is_file()
        and (directory/"big-brother-admin-work/bank-assistant-setup.html").is_file(),
    "Dark tool theme still bundled":
        (directory/"big-brother-notification-center/telegram-workspace-tools-v1.css").is_file(),
    "Non-Telegram source is never rewritten":
        mod.patch_desktop_telegram_tool_origin(
            "big-brother-admin-work","app.js",
            "const TOOL_ORIGIN = 'https://angsokhey11-cloud.github.io';"
        )=="const TOOL_ORIGIN = 'https://angsokhey11-cloud.github.io';",
}
for label,ok in checks.items():
    assert ok,"FAILED "+label
    print("PASS",label)
# A source marker change must fail closed rather than silently breaking tools.
try:
    mod.patch_desktop_telegram_tool_origin(
        "big-brother-notification-center","app.js","const TOOL_ORIGIN = 'https://somewhere.invalid';")
except RuntimeError:
    print("PASS Origin build guard rejects unrecognized source")
else:
    raise AssertionError("Origin build guard missing")
print("PASS Desktop Telegram Manager embedded routing regression")

# Bank Review uses its own permission-gated native route, not Bank History.
dashboard=directory/"big-brother-dashboard"
index=(dashboard/"index.html").read_text(encoding="utf-8")
sections=(dashboard/"desktop-admin-work-sections-v1.js").read_text(encoding="utf-8")
adapter=(dashboard/"supabase-dashboard-adapter-core-v1.3.js").read_text(encoding="utf-8")
assert "navAdminBankReview" in index and "loadWorkspace(\\'admin-bank-review\\')" in index
assert '"admin-bank-review": "https://app.bigbrother.test/big-brother-notification-center/bank-transaction-bulk-review.html?dashboard=1' in index
assert "moduleName === 'admin-bank-review'" in index
assert "'admin-bank-review':{module:'admin_work',action:'view',adminOnly:true}" in adapter
assert 'window.loadWorkspace("admin-bank-history",false)' not in sections
assert (directory/"big-brother-notification-center/bank-transaction-bulk-review.html").is_file()
print("PASS Bank Review native route, local origin, and admin guard")

# Directory saves must not open native WebView confirmation dialogs or rebuild sibling cards.
review=(directory/"big-brother-notification-center/bank-transaction-bulk-review.html").read_text(encoding="utf-8")
handler=review.split("async function rememberPayer(r){",1)[1].split("function setBusy(",1)[0]
assert "confirmDirectoryChange(" in handler and "confirm(" not in handler and "prompt(" not in handler
assert handler.count("finally{setDirectoryBusy(false,r)}")==2
assert 'el("rows").inert=state' in review
assert 'row.expanded=!row.expanded;renderRow(row)' in review
print("PASS repeat directory save and customer focus guards")

# Sangha per-user shortcut editor is bundled at the existing local route.
import json
import re
import subprocess
lock = json.loads((root/"config/modules.lock.json").read_text(encoding="utf-8"))
module = next(m for m in lock["modules"] if m["name"] == "big-brother-notification-center")
assert module["sha"] == "c636c02e6d5a14fc7a063d239e93815d2693fad2"
assert module["fileOverrides"]["staff-assistant-mapping.html"] == "b9ee33eaae5f5ef10cdfbf940d4508510daa2969"
page = (directory/"big-brother-notification-center/staff-assistant-mapping.html").read_text(encoding="utf-8")
for marker in ('id="permissionPanel"', 'id="permSave"', 'action:"save_menu_permissions"', 'function effectiveKeys', 'function renderPreview', 'revision:account.updated_at', 'function isBotAdmin'):
    assert marker in page, "Missing Sangha permission UI: " + marker
assert "'staff-assistant-mapping': {title:'Private Staff Mapping',path:'/big-brother-notification-center/staff-assistant-mapping.html'}" in code
assert "/functions/v1/bb-staff-assistant-admin" in page
match = re.search(r"<script>(.*?)</script>", page, re.DOTALL)
assert match is not None, "Sangha page inline JavaScript missing"
script = match.group(1)
subprocess.run(["node", "-e", "new Function(require('fs').readFileSync(0,'utf8'))"], input=script, encoding="utf-8", check=True)
print("PASS Sangha permission editor, local route, API and JavaScript syntax")

# Explicit shortcut delegation: old Admin-only labels and disabled choices must not return.
assert 'function eligibleKeys(account){return SHORTCUTS;}' in page
assert 'const disabled=false;' in page
assert '(Admin only)' not in page
assert 'No Telegram or APP Admin promotion is required.' in page
assert 'id="permAll">Select All</button>' in page
assert 'account.menu_keys===null?SHORTCUTS.filter(x=>!x[2]||isBotAdmin(account))' in page, "Legacy access must not be expanded"
print("PASS all thirteen Sangha shortcuts selectable; legacy defaults preserved")
