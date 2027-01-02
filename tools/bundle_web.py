#!/usr/bin/env python3
"""Build-time, reproducible Windows frontend packaging; never writes to live systems."""
from __future__ import annotations

import collections
import hashlib
import json
import pathlib
import re
import shutil
import subprocess
import tempfile
from urllib.parse import urlparse

ROOT = pathlib.Path(__file__).resolve().parents[1]
LOCK = ROOT / "config" / "modules.lock.json"
OUT = ROOT / "build" / "web"
TEXT_EXT = {".html", ".htm", ".js", ".mjs", ".css", ".json", ".webmanifest", ".svg"}
BINARY_EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".bmp", ".woff", ".woff2", ".ttf", ".otf", ".pdf"}
SKIP_DIRS = {".git", ".github", "node_modules", "sql", "docs", "windows-workstation",
             "android-local-app", "android-online-app", "tests", "__pycache__", ".venv"}
SKIP_FILES = {".env", ".env.local", ".env.production", "package-lock.json", "yarn.lock"}
HTTP_RE = re.compile(r"https?://[a-zA-Z0-9.-]+", re.I)


def git(*args: str) -> None:
    subprocess.run(["git", *args], check=True, stdout=subprocess.DEVNULL)


# Desktop-only reconciliation for the two Sales Support customer screens.
# The normal Dashboard loader skips navigation if frame.dataset.module
# already matches the button clicked. Add Customer and Customer Map used to
# replace frame.src without updating that marker, so returning to Your
# Customer looked like a no-op. Keep the source Cloud/PWA repositories intact.
SALES_SUPPORT_ROUTE_MARKERS = {
    "supabase-sales-support-add-customer.js": (
        "workspace.hidden=false;frame.src=target.href;markActive();",
        "workspace.hidden=false;frame.dataset.module=ROUTE;frame.src=target.href;markActive();",
    ),
    "supabase-sales-support-customer-map.js": (
        "workspace.hidden=false;frame.src=URL;markActive();",
        "workspace.hidden=false;frame.dataset.module=ROUTE;frame.src=URL;markActive();",
    ),
}


def patch_desktop_sales_support_navigation(repo: str, relative: str, data: str) -> str:
    if repo != "big-brother-dashboard" or relative not in SALES_SUPPORT_ROUTE_MARKERS:
        return data
    before, after = SALES_SUPPORT_ROUTE_MARKERS[relative]
    if data.count(before) == 1:
        # Historical pinned dashboard versions still need the Desktop patch.
        return data.replace(before, after, 1)
    # Newer Cloud/PWA Dashboard revisions include this exact fix natively,
    # with the route marker and deferred-switch token updated on separate
    # lines. Accept the already-correct code instead of failing bundling.
    target = "target.href" if "add-customer" in relative else "URL"
    if (data.count("frame.dataset.module=ROUTE;") == 1
        and data.count("frame.dataset.bbSwitchToken=") >= 1
        and data.count(f"frame.src={target};") == 1):
        return data
    raise RuntimeError(
        f"Desktop Sales Support route patch missing or changed: {repo}/{relative}"
    )


# Notification Center's Telegram Manager tool URLs are constructed at
# runtime from a host-only TOOL_ORIGIN constant (without a trailing slash).
# The generic static GitHub Pages URL rewrite intentionally cannot match it.
# In the installed Desktop, all admin tools live at app.bigbrother.test,
# while access to GitHub Pages is blocked. Keep the exact tool allow-list,
# origin gate, scripts and Cloud/PWA repository untouched.
def patch_desktop_telegram_tool_origin(repo: str, relative: str, data: str) -> str:
    if repo != "big-brother-notification-center" or relative != "app.js":
        return data
    original = "const TOOL_ORIGIN = 'https://angsokhey11-cloud.github.io';"
    local = "const TOOL_ORIGIN = 'https://app.bigbrother.test';"
    if data.count(original) != 1:
        raise RuntimeError(
            "Telegram Manager approved-tool origin marker changed; "
            "refusing to package potentially broken Desktop tool routing"
        )
    return data.replace(original, local, 1)


def patch_desktop_native_ar_album(repo: str, relative: str, data: str) -> str:
    if repo != "big-brother-ar" or relative != "receivable-batch-real-invoice-v1.js":
        return data
    helper = (ROOT / "tools" / "native_ar_album_patch.js").read_text(encoding="utf-8")
    replacements = [
        ("function shareDesktopPictures(pkg){", helper + "\nfunction shareDesktopPictures(pkg){"),
        ("row.append(labels,addButton(label,()=>{void prepareDesktopGroup(index)},!!folder));",
         """row.append(labels);
   if(nativeAlbumAvailable())row.append(addButton('Attach '+count+' Photos in Browser',()=>{void prepareNativeAlbum(index)},false));
   row.append(addButton(nativeAlbumAvailable()?'Folder fallback':label,()=>{void prepareDesktopGroup(index)},true));"""),
        ("const total=plan.groups.reduce((n,group)=>n+group.length,0);",
         """const total=plan.groups.reduce((n,group)=>n+group.length,0);
  if(nativeAlbumAvailable()){
   indicator('Choose the correct Telegram chat and attach photos in our Browser. Folder fallback remains available.');
   if(plan.groups.length===1&&!plan.documents.length)void prepareNativeAlbum(0);
   return;
  }"""),
        ("help.textContent='Prepare each group of up to 10 pictures in a folder you choose.",
         """help.textContent=nativeAlbumAvailable()?'Windows native album pilot: attach each group in our Browser in order. Choose the recipient, click Attach photos, then Telegram Photo or Video. Verify the preview before Send. Folder fallback is available.':'Prepare each group of up to 10 pictures in a folder you choose."""),
    ]
    for before, after in replacements:
        if data.count(before) != 1:
            raise RuntimeError("Native A/R album source marker changed: " + before)
        data = data.replace(before, after, 1)
    return data


def patch_desktop_native_ar_pdf(repo: str, relative: str, data: str) -> str:
    if repo != "big-brother-ar" or relative != "receivable-audit-pdf-v1.js":
        return data
    helper = (ROOT / "tools" / "native_ar_pdf_patch.js").read_text(encoding="utf-8")
    before = "async function shareCustomerPdf(event){"
    approval = "  if(!mixedCustomerApproval(picked)){show('Sharing cancelled.');return 'cancelled';}"
    native = """
  if(nativePdfAvailable()){
   buttonBusy(true);
   show('Preparing authorized PDF for Windows sharing…');
   const signature=selectionSignature(picked);
   const prepared=await prepareCustomerPdf(picked);
   await transferNativePdf(prepared.file,()=>!$('summaryOverlay')?.classList.contains('hidden')&&
     !!$('summaryOverlay')&&selectionSignature(selectedRows())===signature);
   show('PDF ready in our Browser. Select the customer chat, click Attach PDF, then Telegram Document or File. Review and send manually.');
   return 'windows-ready';
  }"""
    # Scope the approval marker to the share function, not the Save PDF handler.
    if data.count(before) != 1:
        raise RuntimeError("A/R PDF share entry changed")
    start = data.index(before)
    head, tail = data[:start], data[start:]
    if tail.count(approval) != 1:
        raise RuntimeError("A/R PDF approval marker changed")
    return head + helper + "\n" + tail.replace(approval, approval + native, 1)


def patch_desktop_invoice_viewport(repo: str, relative: str, data: str) -> str:
    if repo == "big-brother-stock-managemenet" and relative in ("index.html", "mobile.html"):
        previous = "back-sale-prefill-v1.js?v=" + ("20261024-manual-refresh1" if relative == "index.html" else "20261003-damagevisibility1")
        current = "back-sale-prefill-v1.js?v=20261224-lots1"
        if data.count(previous) == 1:
            return data.replace(previous, current, 1)
        if data.count(current) == 1:
            # The reviewed order-aware mobile source already contains the lock.
            return data
        raise RuntimeError("Back Sale import loader marker changed")
    if repo == "invoice-history" and relative == "index.html":
        # The reviewed History revisions already emit exact cache markers.
        if (data.count("legacy-google-v4.6.3.html?v=20261226-smart-search1") == 1 or data.count("legacy-google-v4.6.3.html?v=20261229-actions1") == 1) and data.count("supabase-history-adapter.js?v=20261223-editor-v2-split1") == 1:
            return data
        for version in ("20261223-editor-v2-split1", "20261223-cancel-photo2"):
            reviewed = (f"legacy-google-v4.6.3.html?v={version}",
                        f"supabase-history-adapter.js?v={version}")
            if all(data.count(asset) == 1 for asset in reviewed):
                return data
        for previous in ("legacy-google-v4.6.3.html?v=20261214-edit-permission1",
                         "supabase-history-adapter.js?v=20261216-workspace2"):
            current = previous.split("?v=")[0] + "?v=20261217-paper-number1"
            if data.count(current) == 1 and data.count(previous) == 0:
                # The reviewed workspace scroll loader already has this marker.
                continue
            if data.count(previous) != 1 or data.count(current) != 0:
                raise RuntimeError("History cache marker changed: " + previous)
            data = data.replace(previous, current, 1)
        return data
    if repo == "big-brother-invoice-generator" and relative == "mobile.html":
        for previous, current in (
            ("supabase-adapter.js?v=20261210-location-v2", "supabase-adapter.js?v=20261222-smart-customer1"),
            ("split-payment-v1.js?v=20260925-mobile-desktopcore1", "split-payment-v1.js?v=20261217-payment-balance1"),
            ("bank-payment-protection-v2.js?v=20261112-received-date-rule1", "bank-payment-protection-v2.js?v=20261220-consolidated-wallet1"),
            ("invoice-bank-currency-equivalent-v1.js?v=20261027-customer-bank-reset1", "invoice-bank-currency-equivalent-v1.js?v=20261222-matching-rate1"),
        ):
            if data.count(previous) != 1:
                raise RuntimeError("Mobile invoice loader marker changed: " + previous)
            data = data.replace(previous, current, 1)
        head_marker = "        +html.slice(headClose);"
        body_marker = "      document.open();"
        if data.count(head_marker) != 1 or data.count(body_marker) != 1:
            raise RuntimeError("Mobile product ordering injection markers changed")
        data = data.replace(head_marker, "        +'<scr'+'ipt src=\"../big-brother-products-editor/company-product-order.js?v=20261221-order1\"></scr'+'ipt>'\n" + head_marker, 1)
        return data.replace(body_marker, "      const bbOrderBody=html.toLowerCase().lastIndexOf('</body>');if(bbOrderBody<0)throw Error('Invoice body missing');html=html.slice(0,bbOrderBody)+'<scr'+'ipt>(function(){const base=getInvoiceSearchPool;getInvoiceSearchPool=function(){const rows=base.apply(this,arguments);return rows.slice().sort((a,b)=>window.BBProductOrder?.compare(a,b)||0)};document.getElementById(\"productSearch\")?.addEventListener(\"focus\",()=>window.BBProductOrder?.ready().then(()=>{if(document.getElementById(\"productSearch\")?.value)document.getElementById(\"productSearch\").dispatchEvent(new Event(\"input\"))}));window.BBProductOrder?.ready().then(()=>{if(document.getElementById(\"productSearch\")?.value)document.getElementById(\"productSearch\").dispatchEvent(new Event(\"input\"))});})();</scr'+'ipt>'+html.slice(bbOrderBody);\n" + body_marker, 1)
    if repo != "big-brother-invoice-generator" or relative != "index.html":
        return data
    # The unified selector owns the wallet API. The old pilot overwrites it.
    for legacy in (
        "preview/multi-source-wallet-preview.js?v=20261026-dev2",
        "preview/multi-source-wallet-panel.js?v=20261027-customer-isolation1",
    ):
        lines = data.splitlines(keepends=True)
        if sum(legacy in line for line in lines) != 1:
            raise RuntimeError("Legacy wallet loader marker changed: " + legacy)
        data = "".join(line for line in lines if legacy not in line)
    # The two removed pilot script lines leave their concatenation operators.
    # Collapse the exact dangling operators so the date/order script is emitted
    # as a script tag, not unary-plus NaN.
    dangling = r"(featureScripts\s*\+)\s*\+\s*\+(?='<scr'\+'ipt src=\"batch-selling-date-window-v1\.js)"
    data, fixes = re.subn(dangling, r"\1\n        ", data)
    if fixes != 1:
        raise RuntimeError("Invoice feature script join changed")
    # Retain the installed loader, changing only reviewed invoice asset versions.
    for previous, current in (
        ("desktop-source-v20260924-invoiceseq1.html?v=20261120-date-default1", "desktop-source-v20260924-invoiceseq1.html?v=20261217-confirm-prices2"),
        ("supabase-adapter.js?v=20261210-location-v2", "supabase-adapter.js?v=20261222-smart-customer1"),
        ("desktop-product-picker-v1.js?v=20261216-product-list2", "desktop-product-picker-v1.js?v=20261222-compact-picker1"),
        ("invoice-workspace-v1.js?v=20261216-workspace2", "invoice-workspace-v1.js?v=20261217-personal-scan-upload1"),
        ("invoice-customer-bank-balance-header-v1.js?v=20261020-bulk-bank-v1", "invoice-customer-bank-balance-header-v1.js?v=20261220-consolidated-wallet1"),
        ("desktop-invoice-range-v1.js?v=20261210-exact-skip1", "desktop-invoice-range-v1.js?v=20261217-batch-reset2"),
        ("split-payment-v1.js?v=20260924-cashbank1", "split-payment-v1.js?v=20261217-payment-balance1"),
        ("invoice-bank-currency-equivalent-v1.js?v=20261027-customer-bank-reset1", "invoice-bank-currency-equivalent-v1.js?v=20261222-matching-rate1"),
        ("bank-payment-protection-v2.js?v=20261112-received-date-rule1", "bank-payment-protection-v2.js?v=20261220-consolidated-wallet1"),
    ):
        if data.count(previous) != 1:
            raise RuntimeError(f"Invoice session 1 loader marker changed: {previous}")
        data = data.replace(previous, current, 1)
    # Inject only the tested PWA screen CSS; retain pinned desktop keyboard
    # picker, personal invoice workspace and all financial code.
    css = (ROOT / "tools" / "invoice_viewport_fit.css").read_text(encoding="utf-8")
    marker = "      document.open();"
    if data.count(marker) != 1:
        raise RuntimeError("Invoice viewport loader marker changed")
    script = (
        "      const bbNativeFit = " + json.dumps('<style id="bbDesktopPwaViewportFitV1">' + css + "</style>") + ";\n"
        "      const bbNativeFitHead = html.toLowerCase().indexOf('</head>');\n"
        "      if (bbNativeFitHead < 0) throw Error('Invoice viewport head missing');\n"
        "      html = html.slice(0,bbNativeFitHead) + bbNativeFit + html.slice(bbNativeFitHead);\n"
    )
    return data.replace(marker, script + marker, 1)


def bundle() -> None:
    lock = json.loads(LOCK.read_text(encoding="utf-8"))
    owner = lock["owner"]
    names = {m["name"] for m in lock["modules"]}
    old = lock["sourceHost"]
    new = lock["desktopHost"]
    assert old.startswith("https://") and new == "https://app.bigbrother.test/"
    assert len(names) == len(lock["modules"])
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    hosts = collections.Counter()
    files = 0
    bytes_count = 0
    base = re.escape(new)
    root_pattern = re.compile(r"(" + base + r"(" + "|".join(re.escape(n) for n in sorted(names, key=len, reverse=True)) + r")/)(?=[\x22\x27\s?#<])")
    with tempfile.TemporaryDirectory(prefix="bb-desktop-modules-") as root_tmp:
        tmp = pathlib.Path(root_tmp)
        for item in lock["modules"]:
            name, sha = item["name"], item["sha"]
            if not re.fullmatch(r"[a-zA-Z0-9_.-]+", name):
                raise ValueError("Unsafe repository name")
            if not re.fullmatch(r"[0-9a-f]{40}", sha):
                raise ValueError(f"Unpinned repository: {name}")
            source = tmp / name
            source.mkdir()
            git("-C", str(source), "init", "-q")
            git("-C", str(source), "remote", "add", "origin", f"https://github.com/{owner}/{name}.git")
            git("-C", str(source), "fetch", "--quiet", "--depth=1", "origin", sha)
            git("-C", str(source), "checkout", "--quiet", "--detach", "FETCH_HEAD")
            # Explicitly reviewed single-file frontend overrides. Do not pull
            # unrelated upstream changes into the installed application.
            for relative, override_sha in item.get("fileOverrides", {}).items():
                if (name, relative) not in {
                     ("big-brother-notification-center", "index.html"),
                     ("big-brother-notification-center", "location-routing-v1.js"),
                     ("big-brother-notification-center", "staff-assistant-mapping.html"),
                     ("big-brother-notification-center", "bank-transaction-bulk-review.html"),
                     ("big-brother-admin-work", "bank-register.html"),
                     ("big-brother-admin-work", "bank-history.html"),
                     ("big-brother-customers-editor", "legacy-google-v2.1.html"),
                     ("big-brother-customers-editor", "index.html"),
                     ("big-brother-payment-history", "legacy-google-v6.6.html"),
                     ("big-brother-payment-history", "index.html"),
                     ("big-brother-notification-center", "bank-transaction-batch-review.html"),
                     ("big-brother-notification-center", "bank-new-invoice-review.html"),
                     ("big-brother-sales-support", "legacy-google-v1.10.html"),
                     ("big-brother-sales-support", "index.html"),
                     ("invoice-history", "invoice-history-all.html"),
                     ("invoice-history", "invoice-history-mobile.html"),
                     ("invoice-history", "invoice-history-registered-wallet-v1.js"),
                     ("invoice-history", "supabase-history-mobile-adapter.js"),
                     ("invoice-history", "invoice-history-cancellation-v1.js"),
                     ("big-brother-admin-work", "company-control.html"),
                     ("big-brother-stock-report", "batch-v2-page.js"),
                     ("big-brother-stock-report", "batch-report.html"),
                     ("big-brother-stock-report", "batch-mobile.html"),
                     ("big-brother-stock-report", "closed-batch.html"),
                     ("big-brother-dashboard", "dashboard-sidebar-toggle-v1.js"),
                     ("big-brother-dashboard", "physical-stock-control.html"),
                     ("big-brother-dashboard", "physical-stock-control-v2.js"),
                     ("big-brother-dashboard", "physical-stock-control-v2.css"),
                     ("big-brother-invoice-generator", "desktop-invoice-range-v1.js"),
                     ("big-brother-invoice-generator", "invoice-workspace-v1.js"),
                     ("big-brother-invoice-generator", "supabase-adapter.js"),
                     ("big-brother-invoice-generator", "invoice-quick-actions-admin-v1.js"),
                     ("big-brother-invoice-generator", "desktop-source-v20260924-invoiceseq1.html"),
                     ("big-brother-invoice-generator", "split-payment-v1.js"),
                     ("big-brother-invoice-generator", "invoice-bank-currency-equivalent-v1.js"),
                     ("big-brother-invoice-generator", "bank-payment-protection-v2.js"),
                     ("big-brother-invoice-generator", "invoice-customer-bank-balance-header-v1.js"),
                     ("invoice-history", "index.html"),
                     ("invoice-history", "legacy-google-v4.6.3.html"),
                     ("invoice-history", "supabase-history-adapter.js"),
                     ("big-brother-stock-managemenet", "back-sale-prefill-v1.js"),
                     ("big-brother-invoice-generator", "desktop-product-picker-v1.js"),
                     ("big-brother-invoice-generator", "batch-selling-date-window-v1.js"),
                     ("big-brother-stock-managemenet", "desktop-keyin-parity-v1.js"),
                     ("big-brother-stock-managemenet", "stock-allocation-prefill-v1.js"),
                     ("big-brother-stock-managemenet", "batch-transfer-prefill-v1.js"),
                     ("big-brother-stock-managemenet", "index.html"),
                     ("big-brother-stock-managemenet", "mobile.html"),
                     ("big-brother-stock-managemenet", "legacy-google-v3.html"),
                     ("big-brother-stock-managemenet", "batch-v2-stock-guard.js"),
                     ("big-brother-stock-managemenet", "batch-existing-rollover-keyin-v1.js"),
                     ("big-brother-stock-managemenet", "damaged-clearance-keyin.js"),
                     ("big-brother-stock-managemenet", "stock-flow.js"),
                     ("big-brother-stock-managemenet", "expiry-lots.js"),
                     ("big-brother-stock-managemenet", "lots.css"),
                     ("big-brother-stock-managemenet", "phone.css"),
                     ("big-brother-stock-managemenet", "mobile-back-sale-edit-v1.js"),
                     ("big-brother-stock-report", "index.html"),
                     ("big-brother-stock-report", "batch-v2-page.js"),
                     ("big-brother-daily-cash-collection", "legacy-google-v4.7.html"),
                     ("big-brother-daily-cash-collection", "daily-cash-collection-ar-cash-v1.js"),
                     ("big-brother-daily-cash-collection", "closing-receipts-v1.js"),
                     ("big-brother-daily-cash-collection", "index.html"),
                     ("big-brother-daily-cash-collection", "mobile.html"),
                     ("big-brother-admin-work", "legacy-google-v6.5.html"),
                     ("big-brother-admin-work", "pending-daily-cash-mobile.html"),
                     ("big-brother-admin-work", "index.html"),
                     ("big-brother-admin-work", "staff-request-mobile.html"),
                     ("big-brother-admin-work", "staff-request-cash-settlement-v1.js"),
                     ("big-brother-admin-work", "staff-request.html"),
                     ("big-brother-admin-work", "staff-request-v2.html"),
                     ("big-brother-admin-work", "staff-request-mobile-v1.js"),
                     ("big-brother-admin-work", "staff-request-mobile-v1.css"),
                     ("big-brother-admin-work", "batch-earning-review-v1.js"),
                     ("big-brother-admin-work", "driver-allowance-request-v1.js"),
                     ("big-brother-staff-relation", "staff-relation.js"),
                     ("big-brother-staff-relation", "staff-relation-mobile-payment-history-v4.js"),
                     ("big-brother-staff-relation", "index.html"),
                     ("big-brother-staff-relation", "mobile.html"),
                 }:
                    raise ValueError(f"Unapproved file override: {name}/{relative}")
                if not re.fullmatch(r"[0-9a-f]{40}", override_sha):
                    raise ValueError(f"Unpinned file override: {name}/{relative}")
                git("-C", str(source), "fetch", "--quiet", "--depth=1", "origin", override_sha)
                git("-C", str(source), "checkout", "FETCH_HEAD", "--", relative)
            for entry in source.rglob("*"):
                if not entry.is_file() or entry.is_symlink():
                    continue
                rel = entry.relative_to(source)
                if any(segment in SKIP_DIRS or segment.startswith(".") for segment in rel.parts[:-1]):
                    continue
                if entry.name in SKIP_FILES or entry.name.startswith("."):
                    continue
                if any(word in entry.name.lower() for word in ("service-role", "private-key", "secret-key", "credentials")):
                    continue
                suffix = entry.suffix.lower()
                if suffix not in TEXT_EXT | BINARY_EXT:
                    continue
                if entry.stat().st_size > 20 * 1024 * 1024:
                    raise ValueError(f"Unexpectedly large web asset: {name}/{rel}")
                target = OUT / name / rel
                target.parent.mkdir(parents=True, exist_ok=True)
                if suffix in TEXT_EXT:
                    try:
                        data = entry.read_text(encoding="utf-8")
                    except UnicodeDecodeError as exc:
                        raise ValueError(f"Non-UTF8 web source: {name}/{rel}") from exc
                    # Rewrite only first-party GitHub Pages URLs. Preserve backend/API origins.
                    data = re.sub(re.escape(old), new, data, flags=re.I)
                    data = re.sub(re.escape(old.removeprefix("https:")), new, data, flags=re.I)
                    # WebView2 static host mapping need not serve a directory index.
                    data = root_pattern.sub(lambda m: m.group(1) + "index.html", data)
                    data = patch_desktop_sales_support_navigation(
                        name, rel.as_posix(), data
                    )
                    data = patch_desktop_telegram_tool_origin(
                        name, rel.as_posix(), data
                    )
                    data = patch_desktop_native_ar_album(name, rel.as_posix(), data)
                    data = patch_desktop_native_ar_pdf(name, rel.as_posix(), data)
                    data = patch_desktop_invoice_viewport(name, rel.as_posix(), data)
                    if name == "big-brother-invoice-generator" and rel.as_posix() in ("index.html", "mobile.html"):
                        data = data.replace("batch-selling-date-window-v1.js?v=20261118-sticky-batch-date-v2", "batch-selling-date-window-v1.js?v=20261221-row-order-date3")

                    if name == "big-brother-dashboard":
                        if rel.as_posix() == "legacy-dashboard-v3.40.html":
                            data = re.sub(r"(physical-stock-control\.html\?embed=1&v=)2\.\d+", r"\g<1>2.17-order", data)
                        data = data.replace("⌨️ Stock In-Out (Keyin)", "⇄ Stock-Flow").replace("Stock In / Out", "Stock-Flow").replace("'stock-keyin':'package'", "'stock-keyin':'arrow-left-right'")
                    for url in HTTP_RE.findall(data):
                        host = urlparse(url).netloc.lower()
                        if host not in ("app.bigbrother.test", "angsokhey11-cloud.github.io"):
                            hosts[host] += 1
                    target.write_text(data, encoding="utf-8", newline="\n")
                else:
                    shutil.copy2(entry, target)
                files += 1
                bytes_count += target.stat().st_size
            # Repositories stay under the temporary build directory until
            # context-manager cleanup, which handles read-only Git objects on Windows.
            print(f"Bundled {name} @ {sha[:12]}", flush=True)

    # Preserve the installed native frontend and apply only the reviewed Inventory V2 delta.
    from inventory_v2_overlay import apply as apply_inventory_v2
    apply_inventory_v2(OUT, "Windows", ROOT / "config" / "inventory-v2-overlay.json")
    # Verified beginning-stock screen, with the original native URL mapping retained.
    from beginning_stock_overlay import apply as apply_beginning_stock
    beginning_stock = OUT / "big-brother-stock-report" / "index.html"
    beginning_stock.write_bytes(apply_beginning_stock(beginning_stock.read_bytes()))
    from warehouse_view_overlay import apply as apply_warehouse_view
    apply_warehouse_view(OUT)

    from accounting_fixes_overlay import apply as apply_accounting_fixes
    apply_accounting_fixes(OUT, ROOT / "config" / "accounting-fixes-pins.json")

    # Scoped damage expiry fix applied after both reviewed V2/accounting overlays.
    apply_accounting_fixes(OUT, ROOT / "config" / "damage-expiry-pins.json")
    from swap_price_consolidation_overlay import apply as apply_swap_consolidation
    apply_swap_consolidation(OUT)
    from stock_adjustment_permission_overlay import apply as apply_adjustment_permissions
    apply_adjustment_permissions(OUT)
    from stock_swap_recovery_overlay import apply as apply_swap_recovery
    apply_swap_recovery(OUT)
    from stock_adjustment_menu_overlay import apply as apply_adjustment_menu
    apply_adjustment_menu(OUT)
    from stock_adjustment_ui_overlay import apply as apply_adjustment_ui
    apply_adjustment_ui(OUT)
    # Bank Register is pinned directly to the reviewed consolidated source in modules.lock.json.
    # Standard native URL rewriting happens before the remaining scoped overlays.
    stock = OUT / "big-brother-stock-managemenet"
    for loader in ("index.html", "mobile.html"):
        if "stock-flow.js?v=20261230-damage-expiry1" not in (stock / loader).read_text(encoding="utf-8"):
            raise RuntimeError("Stale Stock-Flow expiry loader: " + loader)
    for target in (OUT / "big-brother-dashboard").rglob("*"):
        if target.is_file() and target.suffix in (".html", ".js"):
            data = target.read_text(encoding="utf-8")
            updated = re.sub(r"(big-brother-stock-managemenet/(?:mobile\.html\?embed=1|index\.html\?embed=1&view=keyin)&v=)[\w.-]+", lambda m: m.group(1) + "20261230-damage-expiry1", data)
            if updated != data:
                target.write_text(updated, encoding="utf-8", newline="\n")

    # Derive invoice loader and dashboard route asset versions from final installed bytes.
    # Do this after overlays, so no subsequent patch can reintroduce an old loader URL.
    inv = OUT / "big-brother-invoice-generator"
    fingerprint = hashlib.sha256()
    for relative in ("supabase-adapter.js", "desktop-source-v20260924-invoiceseq1.html", "invoice-quick-actions-admin-v1.js"):
        fingerprint.update(relative.encode("utf-8"))
        fingerprint.update((inv / relative).read_bytes())
    invoice_revision = "bbui-" + fingerprint.hexdigest()[:16]
    adapter = (inv / "supabase-adapter.js").read_text(encoding="utf-8")
    if "bbCustomerListForLocation" not in adapter or "bbCustomerSearchTimer" in adapter:
        raise RuntimeError("Pinned Invoice Generator customer engine is stale")
    for loader in ("index.html", "mobile.html"):
        target = inv / loader
        data = target.read_text(encoding="utf-8")
        for relative in ("supabase-adapter.js", "desktop-source-v20260924-invoiceseq1.html"):
            data, count = re.subn(r"(" + re.escape(relative) + r"\?v=)[\w.-]+", lambda m: m.group(1) + invoice_revision, data)
            if count != 1:
                raise RuntimeError("Missing installed invoice loader reference: " + loader + "/" + relative)
        target.write_text(data, encoding="utf-8", newline="\n")
    for target in (OUT / "big-brother-dashboard").rglob("*"):
        if target.is_file() and target.suffix in (".html", ".js"):
            data = target.read_text(encoding="utf-8")
            updated = re.sub(r"(big-brother-invoice-generator/(?:mobile|index)\.html\?embed=1&v=)[\w.-]+", lambda m: m.group(1) + invoice_revision, data)
            if updated != data:
                target.write_text(updated, encoding="utf-8", newline="\n")
    print("Invoice static assets version:", invoice_revision)

    # V2.14 terminology only; preserve the previous reviewed V2 overlay and all routes.
    for rel in ("big-brother-dashboard/index.html", "big-brother-dashboard/legacy-dashboard-v3.40.html",
                "big-brother-dashboard/mobile.js", "big-brother-dashboard/mobile-main-menu-stockcontrol-v5.js",
                "big-brother-dashboard/mobile-main-menu-v3.js", "big-brother-dashboard/mobile-sales-support-home.js",
                "big-brother-stock-managemenet/pending-borrowed-stock.html"):
        target = OUT / rel
        if target.is_file():
            data = target.read_text(encoding="utf-8")
            updated = data.replace("Pending Borrowed Stock", "Outstanding Stock Loan").replace("Outstanding Stock Loans", "Outstanding Stock Loan")
            if updated != data:
                target.write_text(updated, encoding="utf-8", newline="\n")

    for required in ("big-brother-dashboard/index.html",
                     "big-brother-dashboard/legacy-dashboard-v3.40.html",
                     "big-brother-invoice-generator/index.html",
                     "big-brother-ar/index.html",
                     "big-brother-sales-support/index.html"):
        if not (OUT / required).is_file():
            raise RuntimeError(f"Required frontend file missing: {required}")
    digest = hashlib.sha256()
    for entry in sorted(p for p in OUT.rglob("*") if p.is_file()):
        digest.update(str(entry.relative_to(OUT)).encode("utf-8"))
        digest.update(hashlib.sha256(entry.read_bytes()).digest())
    report = {
        "moduleCount": len(lock["modules"]), "fileCount": files,
        "assetBytes": bytes_count, "assetHash": digest.hexdigest(),
        "invoiceAssetRevision": invoice_revision,
        "remainingExternalHosts": dict(sorted(hosts.items())),
        "sourceRevisions": {m["name"]: m["sha"] for m in lock["modules"]},
        "fileOverrides": {m["name"]: m["fileOverrides"] for m in lock["modules"] if m.get("fileOverrides")},
    }
    (ROOT / "build" / "bundle-report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"Bundled {files} assets from {len(lock['modules'])} pinned repositories ({bytes_count:,} bytes).", flush=True)
    print("External-dependency audit: build/bundle-report.json", flush=True)


if __name__ == "__main__":
    bundle()
