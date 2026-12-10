# BIG BROTHER Desktop 0.2.2 — internal development

- Dedicated desktop app repository.
- Reuse proven native Windows WebView2 floating Telegram browser.
- Bundle approved frontend revisions of 32 accounting modules under installed web assets.
- Open locally installed Dashboard rather than GitHub Pages.
- First Windows Velopack Setup.exe with consent-based updater.
- Source and dependency inventory included with each CI build.

Not a stable production release; full Cloud authentication and accounting workflow validation still required.

- Edge-to-edge accounting Dashboard: no duplicate Windows navigation header.
- Native Telegram browser shown only inside the Invoice Generator iframe; preserved when switching functions.
- Branded multi-resolution BIG BROTHER app icon for Windows taskbar, Setup.exe, and shortcuts.

## Desktop v0.2.6 — approved BB accounting icon

- Replace the old Windows BB emblem with the user-approved navy/blue/teal interlocking BB accounting icon.
- Use high-contrast simplified icon frames at 16–32px and full approved BB artwork at larger sizes.
- Apply the icon to the native EXE, Windows taskbar/title bar and shortcuts, large offline Setup.exe, and lightweight online installer EXE.
- No changes to any invoice, stock, cash, banking, receivable, or database code.

## BIG BROTHER Desktop v0.2.7 — Updater regression test

- **Fix**: Previously downloaded updates are recognized on subsequent launches and can be installed without re-downloading.
- **Clarity**: Update prompt shows installed and new version numbers; native Windows title bar displays current Desktop version and download/check status.
- **Safe operation**: Updates still require explicit download approval and explicit install/restart confirmation.
- **Scope**: Desktop shell/updater only. No change to the 32 pinned accounting modules, Supabase schema, stock, banking, A/R, invoices, or accounting values.
- **Verification**: v0.2.6 → v0.2.7 will be tested on the real installed app. Production staff release is not yet approved.

## BIG BROTHER Desktop v0.2.8 — Sales Support navigation bug

- **Fixed:** Your Customer → Add Customer → Your Customer returns to Your Customer instead of doing nothing.
- **Fixed:** Your Customer → Customer Map → Your Customer returns to Your Customer instead of doing nothing.
- Root cause: the two direct Sales Support adapters replaced the Dashboard module iframe URL but did not update `frame.dataset.module`, leaving the Dashboard's same-module optimization convinced Your Customer was still open.
- A **Desktop-only build-time fix** applies to the exact pinned Dashboard adapters, preserving original sources and existing permissions.
- Reproduction/regression harness `tests/sales_support_navigation_regression.js` runs in both development and release Windows builds.
- No change to Cloud/PWA files, staff permissions, customer records, backend, or accounting business logic.

## Desktop v0.2.9 — Prevent mouse capture escaping to other Windows apps

- Fixed a native floating-browser drag/resize mouse-capture cleanup bug that could interfere with mouse input or app switching.
- Release capture explicitly when leaving Invoice Generator, hiding the browser, losing focus, minimizing the app or closing it.
- Release captured mouse even if an old drag flag has already been cleared, handle mouse-up outside the captured element, and only mark drag active when capture succeeds.
- Added Windows CI capture-cleanup regression guard. Intermittent PC input behavior still requires a real-device acceptance test.
- No accounting functions, Cloud/PWA files, customer data, or Supabase migrations changed.

## BIG BROTHER Desktop v0.3.0 — Restore normal Windows mouse interaction

- Replaced both composition-mode WPF WebView2 controls with standard HWND-hosted WebView2 to avoid the reported invisible composition/ghost layer that can prevent clicks on other Windows applications.
- Invoice Generator native Telegram browser retained in two small, non-topmost, owned Windows: an invoice-only bubble and an invoice-bounded browser panel, not a full-screen overlay.
- Owned browser windows hide on app deactivation or minimization; no invisible full-screen WPF/Win32 layer is created.
- Retains existing device-specific WorkspaceProfile/BrowserProfile data directories and GitHub auto-update support; no Supabase, accounting, Cloud/PWA, or other function code changed.
- Windows CI and actual PC tests needed for edge cases: restoring focus, clicking Excel while Desktop is open, Telegram session after minimize, dragging/resizing within invoice.

## Approved v0.3.38 — Physical Stock Control and shared button contrast

- User confirmed the PWA button contrast fix and explicitly requested publication of the new Physical Stock Control function and fixes to Android and Windows.
- Pin Dashboard revision 6dc26d7e74d7be18da6a2e431c7718fd60f062bb; preserve all other frontend pins, native shell, signing/update identities, and v0.3.37 salary changes.
- Include Physical Stock Control V2.7: warehouse-specific active and historical reports, report-aware product selection, refresh restoration, compact mobile UI, both closing modes, and standard BIG BROTHER alerts. Shared mobile theme protects button text contrast.
- Use existing development prerelease channel only. Full bundled-source checks, Windows compilation, and release packaging must succeed before GitHub publication. Actual Windows and Android device acceptance remains pending. No new database migration or accounting write is performed by the build.


## Desktop v0.3.39 — Physical Stock Control V2.11

- Updated the installed Physical Stock Control module to match the latest deployed PWA.
- Positive warehouse opening-product filter, required Stock Out invoice field, invoice sorting, compact product pairs, calendar-selected daily stock preview and day CSV export.
- Existing development channel and updater preserved. Device acceptance testing remains required.

## Desktop v0.3.40 — Sangha Menu Permissions

- Add the per-user Sangha shortcut editor, Select All/Clear All and menu preview to the existing Telegram Manager / Private Staff Mapping screen.
- Use the same live admin-authorized backend and permissions as Cloud. No changes to APP or Serey permissions, existing staff assignments or other accounting modules.
- Targeted single-file source pin, Windows local-origin compatibility and a bundled-page regression check. Existing development updater remains unchanged.

- Release retry: corrected the Sangha regression test's multiline inline-script extractor; all permission editor, routing, JavaScript syntax, packaging and exact-commit CI safeguards remain required.


## Desktop v0.3.47 — Bank Assistant V2 and Invoice History V3

- Numbered customer bank ledger with expandable transaction rows and local filters.
- Latest 30 invoices first, full background snapshot, local scrolling and immediate filters.
- Only the two pinned accounting modules updated; existing financial approval rules and native features retained.
