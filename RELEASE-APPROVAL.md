# Approved Desktop Development Update

APPROVED_VERSION=0.3.110

This approval is **for the internal BIG BROTHER Desktop development channel only**.

- Source: exact committed module revisions in `config/modules.lock.json`.
- Distribution: public GitHub Releases **prerelease** with Velopack channel `dev`.
- Installer and update package: `BigBrother.Desktop` application ID.
- Automatic check: the app checks GitHub after it opens; no automatic download or restart without explicit user consent.
- Validation status: compilation and packaging must pass before the release is published. End-to-end business function validation and production use are **not approved**.
- Security: no secret credentials in binary or release; no automatic SQL, database, or accounting data migrations.
- Release workflow runs only from `desktop-release` branch, not ordinary `main` development commits.
- Never republish or overwrite an existing tagged version.

To approve the next version, bump the app/pack version, validate CI, update `APPROVED_VERSION`, then deliberately advance `desktop-release` to that reviewed commit.

## Approved v0.2.5 changes

- Publish the lightweight branded one-file online setup via GitHub Releases.
- Users may choose both the installed application folder and the separate per-user browser/settings data folder.
- The online setup downloads and checksum-verifies the full approved package before delegating to the Velopack installer; existing users continue updating within the app.
- Main accounting frontend revisions remain pinned; no DB writes, SQL migrations or financial logic changes.
- The small setup EXE is unsigned development software and needs Windows .NET Framework and internet access on first install.
- Pre-release source/installer CI and real custom-folder Windows setup tests have passed.

## Approved v0.2.6 change — User-selected Desktop branding

- Replace the native Windows app icon with the user's selected BB financial-ledger artwork (navy, blue and teal).
- Use a simplified variant for 16, 24, and 32px Windows taskbar sizes; use detailed original art for larger icon sizes.
- Keep native WPF titlebar/taskbar, shortcuts, standard Velopack Setup.exe and lightweight Online Setup.exe consistent.
- Verified Windows online-installer build, icon-asset SHA256 integrity check, multi-resolution ICO generation, complete 32-module Desktop build and package succeeded on main.
- No Supabase schema or accounting-data changes and no changes to Cloud/PWA function repositories.
- Development prerelease only; staff production use remains unapproved until full acceptance testing.

## Approved v0.2.7 — updater regression

- Recognizes an already downloaded-but-postponed Desktop update on next launch without downloading it again.
- Shows installed and available version numbers in the new-update prompt; installed app version is visible in normal Windows title bar, without an extra custom header.
- Upgrade remains consent-driven: user approves download and separately approves install/restart after saving unfinished accounting work.
- Full Windows CI passed: 32 pinned accounting module assets, native app compilation, installer packaging and essential files verified (run 44995896855).
- Only updater/desktop shell code changed; no accounting module, bank, sales, A/R, inventory, COGS or database changes.
- Publish on development GitHub prerelease channel for user-controlled acceptance test; **not** a stable staff release.

## Approved v0.2.8 — Your Customer return-navigation bug fix

- Reproduced root cause: Add Customer and Customer Map replaced the Dashboard iframe URL without updating the `data-module` marker, causing the regular Your Customer loader to skip returning to it.
- Desktop-only bundler now sets `frame.dataset.module=ROUTE` in those two adapters before switching their iframe URL.
- Automated Node regression passed on pinned bundled files for both routes and the normal Dashboard same-module guard.
- Windows CI full build **44996994404** passed, including all 32 pinned frontend modules, regression test, native compilation, and Velopack installer packaging.
- No changes to original Cloud/PWA source repositories, accounting database, customer records, permissions, or financial functions.
- Publish to internal development-update channel for real-PC navigation confirmation, not staff-stable release.

## Approved v0.2.9 — Windows input/focus capture safety

- Scope: Desktop native floating browser mouse capture only. No backend, accounting frontend, customer record, Supabase schema, Cloud/PWA, permission, or financial logic changes.
- Fix: Explicitly release drag/resize pointer capture on Invoice Generator exit, browser minimize, application deactivation, Windows minimization, close, Escape, and release outside the captured element.
- Root cause candidate: earlier code could clear `_dragging` without `ReleaseMouseCapture()`, potentially leaving another app's mouse clicks intercepted. Full intermittent real-PC behavior requires acceptance testing to confirm.
- Windows build 44997774478 passed compilation, both frontend/navigation regression and native pointer-capture guard, and full installer packaging.
- Internal GitHub development prerelease only, not yet staff-approved stable production software.

## Approved v0.3.0 — Desktop WebView2 ghost-click isolation test

- Confirmed v0.2.9 mouse capture cleanup did not resolve the user's symptom: other Windows programs cannot be clicked even when the floating Invoice Generator browser was never opened; closing BIG BROTHER Desktop restores normal clicks.
- Microsoft open WebView2 issues #4829 and #5459 describe similar desktop-click obstruction and ghost-layer behavior in WPF WebView2.
- Changed the desktop's always-on Dashboard from WPF WebView2CompositionControl (screen-capture/composition rendering) to standard HWND-hosted WPF WebView2. The Invoice Generator native browser also uses standard WebView2, in small non-topmost owned Windows rather than a full-frame WPF overlay.
- Native bubble/panel exist only within Invoice Generator. Both automatically hide when the main app minimizes, closes, switches away, or another application becomes active. Browser settings/profiles remain in the existing user directory.
- Passed Windows full CI run 44998929882: 32 pinned module packaging, static shell/capture regression guards, navigation regression, .NET 10 warnings-as-errors compilation, self-contained publish and Velopack packaging.
- This is a **diagnostic development build**, not yet user-confirmed. Validate on the user's PC: clicks on Excel/Chrome/desktop icons before Invoice Generator, after minimize/restore, after opening/minimizing floating Telegram browser; ensure Telegram login persists.
- No Cloud/PWA source, Supabase configuration/schema, accounting workflow, invoice, bank, stock or COGS changes. Production staff rollout remains unapproved.

## Approved v0.3.1 — Browser Workspace live URL and named shortcuts

- Internal development release for user acceptance testing only, following the verified v0.3.0 ghost-click fix. The standard HWND WebView2 architecture and native window focus isolation stay intact.
- Keep the native address field synchronized with WebView2 navigation, redirects and SPA route changes using SourceChanged and NavigationStarting. The displayed URL remains complete, while persisted session start URLs and bookmark targets deliberately exclude sensitive query strings and fragments.
- Save the current live website through a naming dialog; rename and explicitly remove saved shortcuts. Existing Bookmarks list and saved WebView2 user profiles remain backward-compatible, while shortcut labels persist separately under the same user data directory.
- Add an on/off address bar control in the native blue browser title strip; retain the preference through application restart and upgrades without hiding the saved shortcuts.
- Protect native shortcut dialogs from unexpected owner-window hiding without restoring an always-on-top or full-desktop browser overlay.
- Full Windows development CI run **45000908131** passed: v0.3.1 browser regression, native window focus/ghost-click guards, Sales Support navigation regression, .NET 10 warnings-as-errors compilation, 32 pinned module bundle, Velopack packaging and Setup.exe artifact upload.
- No Cloud/PWA, Local Brain, Supabase schema, bank, sales, inventory, A/R, invoice or other accounting rules changed. Released only to the approved user-controlled GitHub prerelease channel; not staff production software.

## Approved v0.3.2 — Clickable browser shortcuts with full Telegram chat URLs

- Replace the saved-websites dropdown with a horizontally scrollable strip of directly clickable named buttons beside Telegram Web. The original saved bookmark list and labels are retained, and saved items are loaded from the same user profile. New buttons show immediately after pressing Save.
- Move Save to the far right of the browser URL row beside Go. Keep URL collapse/expand setting and live SourceChanged address display.
- A single click on a shortcut opens it; three quick clicks rename the selected shortcut without accidentally navigating on earlier clicks. Right-click provides Rename and Remove actions. Save no longer toggles or deletes an existing shortcut.
- A shortcut explicitly saved by the user now retains the complete current WebView2 URL, including query and fragment, to allow Telegram Web deep links to a particular chat. Sensitive URL parameters are only persisted by the explicit Save action; automatic BrowserUrl session restore remains sanitized to path-only. As full URLs may contain private chat identifiers, profile settings remain local to the device and should only be used on trusted computers.
- Existing pre-v0.3.2 shortcuts remain compatible but cannot recover a chat fragment that previous versions already discarded; re-save specific chat after update.
- Preserve v0.3.0 standard WebView2 HWND ghost-click isolation, Telegram persistent device profile, and all accounting module/backend boundaries. No Cloud/PWA, Local Brain, Supabase, invoice, bank, stock, A/R or accounting schema changes.
- Development Windows CI **45002083544** passed: all static browser and focus safety regressions, Sales Support navigation regression, warnings-as-errors Windows build, 32 pinned frontend bundles, Velopack installer packaging and uploaded dev installer artifact.
- Release only to the consent-driven internal development prerelease channel, not to production staff.

## Approved v0.3.3 — Repeatable Telegram chat shortcuts and removable default

- User reported two v0.3.2 defects after real-PC testing: saved Telegram chat URL buttons worked only once and subsequently reopened Telegram's home page instead of the specific conversation; the permanent Telegram Web button could not be removed.
- For an already-open web document and a saved URL that differs only by hash, use the existing WebView2 document's JavaScript location.hash update, avoiding a full top-level WebView2.Navigate reload of Telegram's SPA and preserving the signed-in session. Cross-site or non-hash navigations continue to use CoreWebView2.Navigate.
- Render Telegram Web as the first optional button under the same direct-open, triple-click rename and right-click Rename/Remove controls as saved shortcuts. Removing that button changes only its persisted visibility, not Telegram Web access, saved chat buttons, or the browser profile; the user may still type or Save Telegram Web again.
- Persist the optional default shortcut's visibility and name in settings while retaining backward compatibility with existing Bookmarks and BookmarkTitles. URL bar Save position, full explicitly saved chat URLs, chat session profile, auto-sanitized BrowserUrl, and URL bar collapse preference remain unchanged.
- Retain native HWND WebView2 and ghost-click safety guards, dialog focus isolation and all accounting UI/financial rules. No Cloud/PWA, Local Brain, Supabase, bank, invoice, A/R or inventory changes.
- Full development Windows CI **45003200797** passed: browser shortcut/SPA static regression, desktop focus/ghost-click safety, Sales Support navigation regression, Windows warnings-as-errors compilation, 32 pinned accounting frontend bundles, and Velopack packaging and installer artifact upload. Real Telegram chat navigation on user PC remains an acceptance test.
- Approved for consent-driven BIG BROTHER Desktop GitHub development prerelease only, not staff production rollout.

## Approved v0.3.4 — Telegram Web A chat bookmark bootstrap routing

- Real-PC report from v0.3.3: selecting a saved chat made its ID appear in the URL for roughly one second, then Telegram restored the old screen. Source inspection of the public Telegram Web A project (Ajaxy/telegram-tt) confirms its routing.ts captures the initial chat fragment at module startup and Main.tsx uses parseLocationHash in an effect keyed on currentUserId, not as a general hashchange handler.
- Fix exact saved Telegram /a/, /k/, or /z/ chat links that share the current document base: use a single script evaluation to history.replaceState the full target URL, followed immediately by window.location.reload() so the target fragment is consumed by Telegram at initialization instead of briefly changing the address bar.
- Other websites and cross-site route changes continue to use WebView2 navigation, and saved chats retain their full URLs only after the user's explicit Save action. Existing shortcut buttons, labels, the optional removable Telegram Web shortcut, popup-free browser profile, and URL-toolbar collapse are preserved.
- Preserve the confirmed standard WebView2 HWND ghost-screen workaround, no topmost overlay or backend/accounting logic changes.
- Full development Windows CI run **45004238898** succeeded: browser regression, ghost-click safety, Sales Support navigation, warnings-as-errors .NET 10 compilation, 32 frontend snapshots, installer and Velopack package artifact.
- This is an internal consent-driven development prerelease. Telegram's real app behavior still requires acceptance testing on the user's signed-in PC; CI cannot exercise private Telegram chat navigation.

## Approved v0.3.5 — Global Browser Workspace V2 with Home and multi-tabs

- Promote the native WebView2 browser from an Invoice Generator-only scope to a small dashboard-wide circle, accessible in Dashboard, Sales, Stock, Sales Support, Receivables, and other main modules. The former Invoice-scoped browser is no longer constructed or activated, and the old dashboard polling hook is no longer registered.
- Use a separate GlobalBrowserWorkspace with bounded, non-topmost, main-window-owned WPF windows and ordinary HWND-hosted WebView2 controls. The native circle is anchored near the upper-right edge of the Dashboard sidebar; the browser can be moved/resized. Keep owner deactivation/minimize logic to prevent ghost-screen or input interception in other Windows programs.
- Start each new browser session on a clean native Home page with existing saved website and Telegram chat shortcuts. Do not automatically navigate to the last opened page; minimizing and reopening the circle preserves the current live tabs.
- Allow up to eight independent tabs with shared existing BrowserProfile cookies/local session. Each tab has its own history and WebView2, plus New Tab, select, and Close Tab controls. Target-blank HTTP(S) links open another tab.
- Add explicit Close Browser action distinct from Minimize: dispose every live WebView2 tab, hide the panel, keep the circle, and open to a fresh Home on next launch. Never wipe browser user profile, saved shortcuts, login cookies or preference data.
- Preserve full explicitly saved chat URLs, rename/remove buttons and URL-bar toggle; prior local preferences remain compatible. Migrate former Invoice-relative browser panel position once to dashboard-relative coordinates.
- Preserve v0.3.0 standard WebView2 ghost-click isolation and the Telegram chat-link reload behavior from v0.3.4. User's existing accounting UI/frontend, bank/stock/receivables rules, Supabase, Cloud/PWA, and Local Brain are not modified.
- Windows CI **45011342805** passed static global browser lifecycle/ghost-click checks, shortcut/Home/tab tests, Sales Support navigation regression, warnings-as-errors .NET 10 compilation, bundling of all 32 pinned accounting frontends, and Velopack Windows installer packaging.
- Consent-controlled **internal development prerelease only**. Real Windows acceptance is required for tab switching, browser full Close, 3rd-party links, login persistence and system-wide mouse safety.

## Approved v0.3.6 — Browser identity, branded Home and collapsible shortcuts

- Approved BIG BROTHER Desktop Browser appearance: replace square blue target badge with an unboxed professional white vector globe in the sidebar brand header and a "Browser" caption below, using a fully transparent WPF click target that preserves the small non-topmost HWND window and system-wide mouse isolation.
- Replace duplicate Home shortcut tiles with a locally rendered BIG BROTHER dairy-distribution Home: branded welcome hero, native vector milk-bottle/warehouse/delivery illustration and brief business/browser information. Retain the exact existing saved website/chat shortcuts only in the top strip, without hard-coded live accounting numbers or new API calls.
- Add an explicit "Shortcuts ▴ / Shortcuts ▾" control immediately before the horizontal saved shortcuts strip. Collapse/expand changes only visibility and row height, never deletes bookmarks, names, or WebView2 profile. Persist BrowserShortcutsExpanded=true by default in backwards-compatible workstation settings.
- Keep existing URL collapse toggle, tabs, browser Close-vs-Minimize semantics, full explicit Telegram saved URLs, multi-tab WebView2 profile reuse and global Dashboard availability.
- No Cloud/PWA, Local Brain, Supabase, invoice, bank, stock, A/R, backend, or accounting-rule changes. No full-desktop, composition, or topmost overlay was introduced.
- Full Windows development CI run **45012927350** passed: browser Home and launcher regression, shortcuts collapse and persistence checks, native ghost-screen focus safety checks, Sales Support navigation regression, warning-as-error .NET 10 build, bundled accounting frontend snapshots, and Windows Velopack development installer artifact upload.
- Approved for **internal development prerelease only**. Real Windows UI acceptance and ghost-screen sanity testing still required.

## Approved v0.3.7 — Windows display name and Browser shortcut UX

- User requested clean Windows app name: BIG BROTHER Desktop, without “(Development)” on Windows Start-menu/installed shortcuts and the displayed installer title. Update both development and release packaging workflows to use --packTitle "BIG BROTHER Desktop" and the GitHub release name without the suffix.
- Crucial: Keep Velopack package ID BigBrother.Desktop, channel dev, versioned dev prerelease and consent-based updater unchanged, so this is an in-place update, not a separate app or staff production release. Main native window title remains BIG BROTHER Desktop • v0.3.7.
- Fix Browser Shortcuts collapse: move Shortcuts ▴/▾ to the always-visible tab bar next to New Tab. When collapsed, shrink the shortcut row to exactly zero height and hide the scroller, returning the freed space to the browser page; do not delete saved URLs, names, or login data.
- Remove the visible horizontal shortcut scrollbar but retain scrolling through PreviewMouseWheel over the shortcut row, mapping the normal mouse wheel to horizontal offset.
- Support a standard left-button hold and drag/drop gesture to rearrange saved website and Telegram shortcuts, including the optional default Telegram Web button. Persist ordered shortcut keys in local workstation settings without changing the saved bookmark URL list, names, or full chat-specific addresses. Keep single-click open, triple-click rename, and right-click rename/remove. Drag payload carries no private URL and avoids manual global pointer capture.
- Defer WPF button redraw until after the native drag has ended, protecting the previously fixed Windows ghost-click issue.
- Move the unboxed white globe Browser launcher down into the reserved right edge of the dark sidebar below BIG BROTHER branding, preventing visual/click overlap while retaining its full 78x77 native click target. Preserve non-topmost bounded HWND-hosted WebView2 and off-app focus behavior.
- No Cloud/PWA, Local Brain, Supabase, bank, inventory, invoice, A/R, financial logic or migration change.
- Full Windows CI **45014130995** passed: cleaned desktop-name/pack identity assertions, global Browser and shortcut UX regressions, standard WebView2 ghost-screen and mouse-safety tests, Sales Support navigation, warnings-as-errors Windows compile, 32 pinned accounting frontends and Windows Velopack installer artifact upload.
- This version remains an internal consent-controlled dev-channel prerelease only; real-Windows acceptance for launcher placement, wheel scroll and drag/drop remains necessary.

## Approved v0.3.8 — Transparent text-only Dashboard branding and Browser launcher restoration

- The user's v0.3.7 screenshot showed the globe Browser launcher below BIG BROTHER, which looked awkward. The Dashboard's built-in .brand-home button had width:100% and a blue-tinted :hover background, making its hit area extend across the logo card instead of the displayed BIG BROTHER name/subtitle.
- Add a narrowly scoped, desktop-only CSS override to the already installed native desktop workspace stylesheet: remove .brand painted backgrounds/hover, constrain .brand-home width to visible content with room reserved for the Browser globe, retain the existing onclick Dashboard navigation when the name/subtitle is clicked. Do not modify the Cloud/PWA branding, sidebar routes or accounting code.
- Restore the unboxed white Browser globe and label to the top-right of the Dashboard logo header (origin x=182, y=25 relative to the main window), with a slightly narrower 66px native transparent clickable window to eliminate text overlap. Keep non-topmost HWND-hosted WebView2, off-app focus hiding and ghost-click prevention.
- All v0.3.7 features remain: clean BIG BROTHER Desktop Windows display title without “(Development)”, persisted shortcut order, wheel scrolling, zero-height Shortcut collapse, full Telegram saved URLs and global multi-tab Browser.
- Verified Windows development CI run **45015339851** passed the new logo hit-area regression, Browser focus/shortcuts/tabs regressions, Sales Support navigation, warnings-as-errors .NET build, pinned frontend bundling, and Velopack installer artifact upload.
- Approve for internal consent-based GitHub development prerelease only. User-PC confirmation remains needed for native click boundaries and visual placement. Production/staff approval not granted; no Supabase, Cloud/PWA or Local Brain changes.

## Approved v0.3.9 — Browser globe follows collapsed Dashboard sidebar

- User-confirmed v0.3.8 bug: when collapsing the installed Desktop Dashboard sidebar (body.bb-sidebar-collapsed / .sidebar display:none), the separate native Browser globe stayed at the previous screen coordinates and floated over Invoice Generator/accounting workspace, potentially intercepting invoice form clicks.
- Desktop native host now observes the trusted top-level installed Dashboard shell's actual sidebar visibility via an injected one-way MutationObserver (body class, initial DOM load, resize). It emits only bbDesktopSidebarCollapsedV1:0/1 through WebView2; C# accepts only a string from exact app.bigbrother.test/big-brother-dashboard/index.html source and exposes no privileged host objects, accounting values or database commands.
- Native GlobalBrowserWorkspace hides the entire owned globe HWND immediately on sidebar collapse and keeps it hidden through Refresh, window focus changes and browser minimize/Close. When expanding the sidebar, the launcher reappears in its original brand-header corner. An already-open Browser window remains open with its active tabs, shortcuts, Telegram login and browser profile unaffected.
- All v0.3.8 Browser features remain: independent multi-tab browser, branded Home, full explicit Telegram chat URL bookmarks, shortcut row mouse wheel/drag reorder, collapse toggle and BIG BROTHER logo's limited text hit area.
- No Cloud/PWA, Local Brain, Supabase, financial records, invoice, inventory, A/R, bank or accounting logic modifications. Preserve the standard non-topmost HWND WebView2 ghost-click architecture.
- Full development Windows CI run **45016566573** passed: trusted sidebar collapse signaling regression, shortcut, branding and ghost-screen tests, Sales Support navigation, warnings-as-errors .NET 10 compile, bundled accounting frontend snapshots, and Velopack Windows installer artifact upload.
- Approved for internal consent-controlled GitHub development prerelease only. User PC acceptance required for collapsed/expanded navigation and Windows click isolation; staff production rollout not authorized.

## Approved v0.3.10 — Retire PWA Invoice Browser and restore native Browser access

- User observed the obsolete PWA Invoice Generator Browser icon flashing before desktop injection hid it and then reported the native Browser launcher was missing after v0.3.9 sidebar-collapse handling.
- Remove the obsolete Invoice Generator in-page browser script injection and delete its unused invoice-browser-bubble-v1.js / .css from the Invoice Generator source. Pin the cleaned frontend revision a152e243d05dd6bdcb0b4e34fe2b103d9fdcec6a in the desktop's 32-module build, preserving the rest of Invoice Generator accounting behavior.
- Fix native sidebar signal to use only the explicit bb-sidebar-collapsed body class. Never treat a temporarily missing/hidden sidebar element during navigation as a collapsed menu.
- Keep the native Browser globe hidden when the user intentionally collapses the sidebar, but restore access through the Windows system menu: Alt + Space -> Open BIG BROTHER Browser. This opens the existing multi-tab GlobalBrowserWorkspace, preserving live tabs, saved Telegram chats, private device login/profile, and all browser preferences.
- No topmost/transparent full-screen overlay and no reintroduction of the native WebView2 ghost-click issue. No Supabase, Cloud Dashboard route, Local Brain, stock, bank, A/R, invoice financial rule or schema changes.
- Windows development CI run **45018024705** passed: all 32 pinned frontend snapshots, explicit absent-legacy-PWA-browser bundle assertions, native menu and sidebar checks, Sales Support customer navigation, ghost-click/focus regressions, .NET warnings-as-errors compile, and Velopack installer packaging.
- Approve consent-driven internal development prerelease only. Real PC test must verify Alt+Space browser access when sidebar collapsed and no old globe flash in Invoice Generator.


## Approved v0.3.34 — shared offline UI and priority invoice history

- User explicitly approved building and publishing the complete native development package.
- Pin the PWA V180 dashboard, updated Sales Support, Monthly Sales and Invoice History. Retain other module pins and existing desktop native shell, updater and file integrations.
- PC Invoice History requests ten invoices with products first, then twenty more at a time. Existing all-location view permission is preserved by the dedicated read RPC.
- All nine shared mobile offline UI routes included in bundled source. Desktop business workflow and device acceptance still require testing.
- Existing release workflow must pass compilation, bundling and regression guards before publication; no claim of completed CI or production acceptance.

## Approved v0.3.35 — desktop accounting confirmation layout

- User explicitly requested publication to the existing internal development update channel.
- Long confirmation messages use a bounded, owned WPF dialog with scrollable text and separately visible Yes/No actions. Cancel is the default; existing WebView deferral and accounting authorization remain unchanged.
- Synchronize assembly, package and regression version checks. Retain all previously approved v0.3.34 module pins; no accounting data, financial logic, schema or mobile changes.
- Require successful main CI and existing release build, regression and packaging gates before publishing. Actual Windows display/DPI acceptance remains unverified.

## Approved v0.3.36 — salary deletion text-entry prompt layout

- Correct the actual staff salary deletion path: pinned Master Data staff-payment-settings.html invokes window.prompt and requires exact DELETE before its existing RPC. No change to that module or its deletion protections.
- Replace the native fixed-height prompt with a content-sized bounded dialog, scrollable warning, and independently sized input and action rows. Retain prior confirmation fix and prompt cancellation semantics.
- Synchronize version guards and package version. Existing development channel only; main CI and release checks required; real Windows layout acceptance pending.

## Approved v0.3.37 — Stop Salary and active-only salary list

- User requested the Desktop Stop Salary function and a clean list showing only active salary setups.
- Bundle Master Data revision 1b804fa246e6be7d4a38f62e347d2101ef8e06c2. Select a stop month; preserve existing earnings and advances using the deployed admin-only RPC. Current positive salary rows are selected by effective dates; expired, stopped, zero and scheduled future rows are hidden by default. Optional Show history restores the records for review.
- All other frontend pins, native dialog corrections, and release safeguards remain unchanged. No new database change in this release. Windows CI, publication and device acceptance must still pass.

## Approved v0.3.38 — Physical Stock Control and shared button contrast

- User confirmed the PWA button contrast fix and explicitly requested publication of the new Physical Stock Control function and fixes to Android and Windows.
- Pin Dashboard revision 6dc26d7e74d7be18da6a2e431c7718fd60f062bb; preserve all other frontend pins, native shell, signing/update identities, and v0.3.37 salary changes.
- Include Physical Stock Control V2.7: warehouse-specific active and historical reports, report-aware product selection, refresh restoration, compact mobile UI, both closing modes, and standard BIG BROTHER alerts. Shared mobile theme protects button text contrast.
- Use existing development prerelease channel only. Full bundled-source checks, Windows compilation, and release packaging must succeed before GitHub publication. Actual Windows and Android device acceptance remains pending. No new database migration or accounting write is performed by the build.

- Release retry: synchronize the two remaining browser regression version assertions to 0.3.38. All behavioral checks remain enabled; successful release CI is required.


## Approved v0.3.39 — Physical Stock Control V2.11

- User explicitly requested the latest Physical Stock Control update on Native APK and Windows App.
- Pin the exact successfully deployed dashboard commit 2ba4ce43931cde9302393d527e103fc0436bcd4b. Opening product availability, required invoice entry, numeric invoice sorting, compact product display, daily calendar preview and date-scoped CSV export.
- No changes to the other 31 module pins or native updater identity. No database migration is part of this release.
- Require successful main development CI for the exact release commit; all existing release checks remain enabled.

## Approved v0.3.40 — Sangha user menu permissions

- User verified Sangha permissions in Telegram and requested the same management editor in Windows.
- Pin only Notification Center staff-assistant-mapping.html to 0bd3f375d786cdeb6273bdcacef9b89dd27df0f6; preserve all 32 existing module base pins, the local tool allowlist and native shell.
- The existing admin API now allows the exact installed origin https://app.bigbrother.test in addition to the existing Cloud origin; login and admin checks remain mandatory. No schema or accounting data changes in this desktop release.
- Require exact main Windows CI and release packaging success before publication to the development prerelease channel. Real PC acceptance remains pending.

- Release retry: corrected the Sangha regression test's multiline inline-script extractor; all permission editor, routing, JavaScript syntax, packaging and exact-commit CI safeguards remain required.

## Approved v0.3.41 — Sangha manual shortcut delegation

- User explicitly requested delivery to the Windows development update channel.
- Pin only Notification Center staff-assistant-mapping.html to b9ee33eaae5f5ef10cdfbf940d4508510daa2969. All 32 base module pins and native shell remain unchanged.
- All thirteen shortcuts are selectable for verified staff; explicit saved permissions control access without Telegram or APP administrator promotion. Legacy unsaved access stays unchanged. Existing admin-only permission management, bank payment approval, and group-review authorization remain separate.
- This package makes no database changes and does not alter any staff permissions. Main CI must pass for the exact commit before the existing publishing workflow can publish; real Windows and Telegram acceptance remains pending.


## v0.3.42 — Desktop Batch Selling Tracker invoice product column

- User requested desktop browser and Windows app only; mobile layout and mobile RPC remain unchanged.
- Pin only Batch Selling Tracker to ea2d87d1ed6e1b965ba2c21e9fecb1e7397e5a29 (desktop index.html feature plus tracked SQL source; mobile files unchanged).
- Show original invoice product name (quantity × recorded unit price), maximum five entries per logical line, wrapping additional entries. No changes to invoice amounts, stock transactions, payments, permissions or mobile entry points.
- The cloud read-only desktop RPC was checked against the selected batch; 78 invoices had saved products and 90 priced lines. Older local databases without this RPC show price unavailable rather than a fabricated price. No SQL is run by this installer.
- Require successful exact-main Windows CI and release packaging before any development prerelease; real-PC acceptance remains pending.

- Correct the regression runner to pass UTF-8 to Node on Windows; retain all validation guards.


## v0.3.43 — Receive Payment original invoice date

- User requested original invoice date in the All Receivable single-payment header, separate from payment date.
- Pin A/R to 7ac90a2ed229fed7186fae7dc24f01e39ca2d35f; only the legacy page header changes among shipped files. The intervening local-only SQL is excluded by the existing bundler. No migration or payment logic changes.
- Staff Direct Request header remains unchanged. Date format and missing date are tested. Exact main CI required before development-channel publication; real-PC acceptance pending.


## v0.3.44 — Exact invoice numbers in Skip field

- User approved Windows delivery of the desktop invoice-range update. Pin the invoice generator to bfd5f6563d9368029b622374c4c456ad14b4ae3e, an isolated snapshot of the previously installed revision plus only the tested range helper and loader change; do not implicitly enable the unrelated newer invoice PNG archive workflow.
- Convert old saved positional skip values using their saved bounds; accept exact in-range invoice numbers only, deduplicate, and highlight invalid entries. Retain invoice sequence and completion guards.
- Require exact-main Windows CI and release packaging before publication. No database changes, no mobile changes, no other module pins. Real-PC acceptance pending.


## v0.3.45 — Invoice Location Control V2 and in-app A/R allocation

- Owner approved the four discussed changes: assigned batch locations, location-first customer search with explicit other-location action, PP-01 Direct Sale default subject to assigned access, and Bank History allocation within the existing A/R modal.
- Pin Invoice Generator to d5cd44a341a026ffd538400e39829c3ce0a0ecc4 (isolated from unrelated PNG archiving) and A/R to 77dbc12030ebca0379d55089dd87caa9256a4871; preserve remaining 30 module revisions and existing bank-history approval RPCs.
- Cloud adds one read-only customer search RPC with current module/location authorization and no anonymous grants. No accounting rows or payment calculations changed. Existing Local Brain installations can use the explicit legacy search fallback if the new endpoint is missing.
- Batch list and save controls retain backend authorization. Existing A/R selected invoices stay mounted; close or successful approval refreshes balances without automatic payment posting.
- Require exact main Windows CI and publication checks. Real-PC signed-in acceptance pending; internal dev prerelease only.

- Correct the prior cache-version regression assertion and align the bundled mobile entry loader with Location V2. Updated invoice module pin: ab7d585908cc2fbad2a61b0ef108f3523b6e8afb. All batch-restoration behavior checks remain enforced.


## v0.3.46 — Sales Support permission-aware sidebar

- Owner approved Windows delivery of the two deployed dashboard fixes. Pin dashboard to 83f86179340532b619cb560f2f8d12af6449153a, an isolated snapshot of the prior installed dashboard with only the tracker-parent and empty-section changes; other 31 module revisions remain unchanged.
- Preserve the existing permission checks, route restoration and collapsible sections. No new grants or database changes. Verify tracker-only access, denied siblings and dynamic section visibility in the actual bundled dashboard.
- Require exact-main Windows CI and publication checks. Real-PC acceptance pending.


## Approved v0.3.47 — Bank Assistant ledger and Invoice History buffer

- User requested both confirmed working web updates in the installed Windows app.
- Pin only A/R and Invoice History to the exact reviewed source commits. Retain other 30 modules and existing native shell, updater identity and browser profile.
- Bank Assistant: numbered expandable customers, location/name filtering, oldest received dates first, separate currency totals, existing pending payment review.
- Invoice History: first 30 with details, one full background snapshot, local 30-row reveal and immediate filters. Existing scope-specific read RPC and revision checks retained.
- No database migrations, accounting writes or new staff rollout in Desktop packaging. Existing Cloud snapshot RPC already deployed.
- Publication conditional on exact main Windows CI and existing release workflow validation. Real Windows acceptance test remains required. Unsigned internal development prerelease only.


## Approved v0.3.48 — Cross-currency A/R wallet

- User requested the existing cloud Receive Payment wallet update in native Windows and Android online app.
- Pin the reviewed A/R module a11f6325995d91f1c508656cdccff16146e18ad6 only; includes prior Khmer OS System Excel export fix. Other module pins unchanged.
- Both currency directions, manual actual exchange rate when not preapproved, original receipt currency/date and wallet balance retained; server enforces permission and balance. Batch payment behavior unchanged.
- Cloud module FX checks passed (49340243320). Exact main Windows CI and package checks are required by existing publish gate; real device and live payment acceptance remain pending. Internal development prerelease only; no data mutation or new database migration in package.

- Publication retry: update the three hard-coded version assertions to 0.3.48 (all existing behavioral and release guards retained); advance only the A/R pin to abd8c4d249e2658fa9a33399adaeaeeae32aebed to include its tested small-remainder preview. No change to original payment records. Exact retry main CI must pass before publication.

- Retry: reviewed the A/R pin delta; reversal script unchanged, original loader, admin authorization and token checks retained. Update the exact pin assertion to the reviewed A/R revision. No other module changes.


## Approved v0.3.49 — Desktop Invoice Generator workspaces

- Owner confirmed desktop PWA works and explicitly requested Windows only, no mobile APK release.
- Invoice Generator isolated from installed v0.3.48 revision: only index loader, product picker, and workspace script change (9e0867bfce62524bc9fd7a28774b9455f0fb2ace). Preserve native layout, existing mobile loader, invoice sequence, stock guards, and previous Telegram workflow. Do not implicitly enable unrelated PNG archive changes.
- Pin Invoice History to 4c549c5f5d43c0227e8a64f7adaf0d54b9f5ce49 and A/R to 02cc27a81cda8396556f46ba78e9f42ae38472bb for exact-ID embedded previews, existing editor and scoped payment engine. Includes already approved history Edit permission and wallet preview. Remaining 29 module pins unchanged.
- Personal list by authenticated creator, first 30 with keyset paging, selected-customer-only A/R, server-enforced edit and All Receivable receive permission, preserve active draft. Product list search, arrow navigation, approved Kirisu yogurt placement, hide nonpositive Direct Sale stock. Existing payment, invoice and stock engines reused.
- Cloud read-only isolation tests and source regression checks passed; user confirmed PWA. No database changes in Windows installer, no mobile branch touched. Native acceptance remains pending. Exact main CI and existing release checks required before internal dev publication.

## Approved scope v0.3.50 — Responsive Windows workspace and native browser docking

- Owner tested shared PWA responsive workspace and requested both native browser docking and responsive desktop layouts. Internal development package only; no stable staff rollout approved.
- Pin the reviewed dashboard layout script as a single-file override. Apply the existing PWA invoice responsive CSS to the pinned Windows invoice loader, retaining the keyboard picker, personal invoice workspace, customer A/R and financial logic. All existing module revisions, database and Android remain unchanged.
- Four-edge native docking, adjustable split, floating browser, restore full accounting viewport on minimize/close, persisted side and ratio. Existing HWND WebView2 and separate persistent browser profile retained. Narrow workspaces fall back to floating when there is insufficient usable space.
- Exact main CI must pass before publication. Real Windows drag, multi-monitor DPI, focus, layout and sharing acceptance remain pending; test without writing dummy accounting transactions.

## Approved scope v0.3.51 — Fast update discovery

- Owner requested faster Windows update detection. Add a small public dev pointer on a separate branch, published only after verified prerelease assets exist. Read with a four-second HTTP timeout, resolve known new tag with the Velopack static source, and retain original GitHub prerelease discovery as a bounded fallback. Revalidate stale current hints daily.
- Preserve local pending-restart recovery, offline folder updates, existing verified package download and separate user consent for download and restart. No accounting module pin, schema, mobile or PWA changes.
- Internal development channel only; exact main CI must pass before publish. Live timing and direct GitHub asset-feed behavior require real-PC acceptance. Discovery timeout bounds UI wait, not underlying Velopack network cancellation.

- v0.3.51 also includes the owner-reported native right docking fix: detect right window edge contact during a rightward drag even if the left-hand grip cannot reach the screen boundary. Preserve other pointer-based edges and floating mode. Real-PC acceptance still required.


## Approved scope v0.3.52 — Session 1 accounting workflow delivery

- Owner explicitly requested Windows delivery of the PWA changes. Preserve existing native four-edge browser docking, updater, local origin and settings. Internal development channel only.
- Update the three reviewed Invoice Generator scripts via exact per-file overrides, retaining the installed loader, mobile entry, keyboard picker and existing Telegram archive behavior. Includes existing auth refresh hardening from reviewed adapter, batch range/reset, personal Pending Scan, Created-first, and no focus-triggered reload. Pin Real Invoice Scanner for exact-ID upload.
- Pin Daily Sale Summary and Daily Cash Collection to reviewed main commits, including batch/direct sale groups, receipt history and immediate submission preview, 90% landscape receipt, compact action row, lazy refund details, date display and salesman headers. Unrelated reports and other module pins unchanged.
- No database migration or accounting writes in Windows package. Existing cloud RPCs required. Exact-main Windows CI and package validation must pass before publication; native acceptance remains pending.


## Approved scope v0.3.53 — Fast Daily Sale Summary and priced invoice confirmation

- Owner confirmed the updated PWA report previews and priced confirmation and requested Windows delivery. Internal development channel only.
- Advance only Daily Sale Summary to 8eb598f608baa9809dae3cc7441ff17a860a6fc1; use deployed lightweight overview and on-demand detail RPCs, first 15 groups and local progressive rendering, 90% previews, compact metadata, wider landscape PDF and HD image pages. Preserve report totals, access checks, legacy compatibility and Telegram mobile-friendly output.
- Add exact invoice source override e3ef3352492c415e2dd45c6484404df0fe7cbea4, verified identical to the installed source outside the confirmation block. Numbered product names, quantities, unit prices, actual line totals, separate prices and applicable discount. Preserve all existing financial logic, native viewport patch, loader and prior overrides. Remaining module pins unchanged.
- No database migration, accounting writes, Android release or stable staff rollout. Exact main Windows CI and verified package publication required; real Windows acceptance remains pending.


## Approved scope v0.3.54 — Editable paper invoice numbers

- Owner confirmed PWA and requested Windows and Android delivery. Internal development channel only.
- Update only reviewed Invoice Generator adapter and three Invoice History assets with exact per-file pins. Direct Sale number editable; reload highest saved Direct Sale + 1 on reset; manual lower number does not reset sequence. Existing Batch Sale range handling and all prior desktop overrides retained.
- Existing system-wide customer ID + normalized invoice number unique index and save preflight remain authoritative across sale types. History correction preserves internal invoice ID, permissions and linked financial/stock records. No database migration or accounting writes.
- Exact main Windows CI, existing release verification and native device acceptance required.

- Retry: inaccessible cache-only History loader commit replaced by the exact same two version substitutions on the installed loader. All other approved source pins and verification gates unchanged.


## Approved scope v0.3.55 — Payment balance suggestions

- Owner requested Windows and Android delivery. Development channel only.
- Pin two reviewed payment scripts and refresh only their desktop loader versions. Preserve prior invoice numbering, history and all other module pins.
- USD/KHR split remainder, explicit fill actions, partial outstanding credit, full bank shortfall, registered/entered balance caps. No new RPCs or database modifications. Existing settlement and validation remain authoritative.
- Exact main CI and release verification required; device acceptance pending.


## Approved scope v0.3.56 — Prefill single-submit protection

- Owner requested Windows and Android packaging of the reviewed PWA prefill fixes. Development channel only.
- Advance Stock Allocation module by exactly four reviewed files; pin Back Sale claim-before-fill script and refresh its two loader versions. Preserve prior payment scripts and all other module pins.
- Back Sale Receive, Stock Allocation and Batch Transfer: synchronous save lock and same-page stable retry ID. Back Sale key-in: claim before form population, block stock save during import. No database writes or cleanup of existing duplicate reports.
- Exact main CI and release verification required. Native device acceptance pending.

## Approved scope v0.3.57 — Inline registered bank payments

- Owner approved the PWA inline selector and requested native Windows and Android delivery. Development channel only.
- Pin reviewed bank protection, currency equivalent and adapter assets; refresh desktop and mobile loaders. Preserve other module pins and existing database validation. No database changes.
- Exact main CI and release verification required; native device acceptance pending.

## Approved scope v0.3.58 — Remove legacy bank wallet conflict

- Owner reported duplicate wallet and failed invoice completion on Windows. Remove the two obsolete pilot loader entries; retain unified selector and existing atomic server validation. No database changes.
- Guard desktop and mobile loaders against legacy overrides. Exact main CI required before dev publication; device acceptance pending.

## Approved scope v0.3.59 — Bank Review outlet allocation

- Owner requested Windows delivery of Bank Review shared payer A/R allocation and inactive customer filter.
- Pin only reviewed Bank Review and manual Bank Register HTML; preserve other modules and existing native wallet correction. Backend already deployed; no additional database changes in this release.
- Exact main CI must pass before publication; authenticated end-to-end acceptance pending.

## Approved scope v0.3.60 — Batch Report product order

- Owner requested Windows and Android delivery of approved default product sorting in Batch Report and Batch Editor.
- Pin reviewed stock report assets only; preserve all accounting and stock logic and previous Bank Review changes. Exact main CI required before Windows publication; native acceptance pending.

## Approved scope v0.3.61 — Consolidated balances and salesman cash deductions

- Owner requested native Windows and Android delivery after accepting the PWA accounting changes.
- Pin A/R consolidated balance and refund edit/reversal, expense source, cash collection deductions/receipts and automatic closing rate, and Admin Work. Preserve desktop-only invoice and browser integration and unrelated module pins.
- Update invoice wallet and header assets only; maintain existing server permission and transaction protection. No database mutations in this package.
- Exact main CI and release checks required. Native-device acceptance pending.

## Approved scope v0.3.62 — Batch workspace

- Owner requested Windows delivery of compact stock reports, invoice products and centered conditional adjustment columns. Preserve stock and permission checks. Device acceptance pending.

## Approved v0.3.63 changes

- Mixed USD and KHR purchases, independent balances and supplier settlement rates.

## Approved v0.3.64 changes

- Currency-aware purchase edits and multi-invoice supplier payments.

## Approved v0.3.65 — responsive purchase workspace

- Owner approved the three responsive purchase modules for PC, Windows, PWA and bundled Android, including the standard development updater.
- Latest 30 records first; one background snapshot, client-side incremental display, full filtered totals. Compact responsive tables, receipt and payment forms. Received item identity and backend quantity floor preserved.
- Mocked browser regression passed across 320, 390, 768 and 1440px. Production RPC read checks and rolled-back quantity guard checks passed; CI and in-app acceptance remain separate.
- No unrelated module pins changed. Release only after main CI succeeds.

## Approved v0.3.66 change — Company product arrangement

- Central live company product arrangement, dedicated Product Details mobile entry, and shared product order for invoice, purchase, stock key-in, prefill, and live/batch reports. Preserve existing pinned native and accounting modules except the explicitly reviewed ordering files.
- Existing database migration is applied separately; no automatic database migration from the installer.

## Approved v0.3.67 — Purchase product picker polish

- Thin dividers, regular product names, muted codes, one-based row numbering, responsive rows and preserved keyboard/touch selection. Only the Purchase Recorder module pin changes; all accounting and native release gates remain unchanged.

## Approved v0.3.68 — Invoice product rows and Direct Sale date

- Scope: one shared invoice script override and two installed loader cache marker substitutions. Drag/keyboard ordering retains unique line identity, preview and save order; date display syncs on reset. Preserve batch limits and all other pins.

## Approved v0.3.69 — Invoice loader repair

- Restore the date/order script in the bundled desktop loader and keep the mobile product-order script outside the printable template.
- Run the rendered loader regression on both entry points before packaging. No database or accounting logic changes.

## Approved v0.3.70 — Matching exchange rate

- Owner requested the approved cross-currency full bank-payment matching-rate UI in Windows via the existing development updater. Pin only invoice-bank-currency-equivalent-v1.js at 578669d08695d5b48c153573eacac1a4da29b6a6, refresh both loader markers, keep all existing module pins and accounting/security logic. Release only after exact main CI passes.

## Approved v0.3.71 — Compact invoice picker and smart customer search

- Owner requested both updates together for Windows development auto-update. Pin only the reviewed desktop-product-picker-v1.js (df6bd600656d46579fd82a79dbf88bc7d4bd935a) and shared supabase-adapter.js (bda4f784da700dd75f424d9f94ba81473ebc609c); refresh corresponding loader markers.
- Four-row scrollable desktop picker, recent added product, duplicate opt-in, preserve invoice rows and stock safeguards. Customer suggestions rank local name matches, ignore spacing/punctuation, tolerate bounded spelling errors, and preserve location-first, explicit other-location RPC and exact selection/identity. No database migrations or financial changes.
- Preserve existing native shell, update identity, other module pins, and all prior release gates. Publish only after exact main CI passes.

## v0.3.72 development build

- Stock-Flow 038991273029fe03b00db00d3d7d400b4e6a3274 for desktop and mobile layouts. Preserve the app shell and earlier module pins.
- Development build and review only. Distribution remains pending testing and approval.

## v0.3.73 Stock-Flow layout approval

Owner requested publication on 23-Dec-2026 after reviewing the live PWA. Use approved Stock-Flow revision 8f9c8bc498b1ee2ea2ae5466dac99f72df5fa1f0, with compact receiving headers, desktop/mobile typography, centered quantities and smaller mobile buttons. Preserve all existing packaging and release guards. Publish only after exact main CI succeeds.


## Approved v0.3.74 — Stock-Flow stable startup

Owner approved the usual Windows development auto-update on 23-Dec-2026. Pin only the five reviewed Stock-Flow presentation/loader files at a6166c6a3b9d26899584f4803b0c4ae778aefce0. Render SVGs directly, remove redundant startup rerenders and reveal only the ready UI. Preserve stock logic, existing permissions, native app and all other module pins. Exact main CI (including the Stock-Flow regression) is required before publishing; device acceptance remains separate.


## Approved v0.3.75 — My Recent Invoices editor scroll

Owner requested the usual Windows development auto-update on 23-Dec-2026. Only invoice-history/index.html is overridden at a2a5f38e0dcd0d296e4a6232a365aba501de2c22. The workspace editor's fixed-height card now has a flex-based internal scrollport so all invoice rows, totals, and existing Save Changes control are reachable. Preserve existing invoice data, edit permission checks, save RPC, app shell and all other module pins. The bundled loader accepts only the existing paper-number cache markers, and the scrollport has a packaging regression assertion. Publish only after the exact Windows development CI and Invoice History browser regression pass; device acceptance remains separate.


## Approved v0.3.76 — Cancel Invoice and original photo cleanup

Owner confirmed the live PWA flow works and requested the usual Windows development auto-update on 23-Dec-2026. Pin Invoice History at 89a67dcf815f2b6fdc4c31902fab1351f2c15bcf (includes earlier scroll and paper-number fixes; remove obsolete overrides) and Admin Work at 2c4efdd842954b02b7b842c2341dcca80f8e52ea (dedicated action permission controls; preserve Bank Register override). The app exposes Cancel Invoice only for permitted users, the immutable cancelled-invoice history, and original photo cleanup status. The backend has already been deployed and separately validated; Windows packaging performs no live database, accounting, storage or schema mutations. Preserve Invoice Reversal and all other module pins, upgrade identity and consent gates. History source CI passed all three workflows. Bundled permission/cancellation and editor checks, exact Windows main CI and release verification must pass before publication. Device acceptance remains separate.


## Approved v0.3.77 — Invoice History editor V2

Owner confirmed the redesigned PWA editor looks good and requested Windows auto-update only on 23-Dec-2026. Pin Invoice History at 172f79cd363eff149fc675d3eb0143412b6da932; include the product-name-first table and company-order lookup, accessible sticky Save, distinctive row actions, original-stock allocation and numeric Cash + Bank split totals. Preserve all existing accounting RPCs, cancellation permissions, original photo cleanup, other pinned module revisions, desktop shell and Android distribution. Publish to the existing development updater only after exact source browser and Windows CI checks pass; installed-device acceptance remains separate.


## Approved v0.3.78 — A/R filter cleanup

Owner requested publication to the existing Windows development auto-update channel on 24-Dec-2026. Pin only big-brother-ar at 3f02a90e88af8b44606918e54d41524bf7d755cc, the deployed PWA revision with All/Your Receivable invoice-number search removed; customer, location, currency, status, date and amount filters remain. Keep affected payment/data behavior and every other native and module revision unchanged. Publish only after exact Windows CI passes.

## Approved v0.3.79 — Stock Flow and Stock Control

Owner approved the internal auto-update on 24-Dec-2026. Bundle responsive controls and expiry-aware allocation, returns, transfers and reports from b1a07bd32603980d439dbbdf3a9ce96487663b73 and b619dbb1ac012e0e5d9c5886feab938b7c569b4d. Existing updater unchanged.

## Approved v0.3.80 — Stock Control reports

Publish report dates and item units through the development updater. Batch Transfer stays copy-only.

## Approved v0.3.81 — Daily cash and sale preview

Owner requested publication through the Windows dev updater on 25-Dec-2026. Includes combined cash allocation, scoped old A/R search, receipt pictures and daily sale filters.

## Approved v0.3.82 — Closing receipt delivery

Correct the Windows receipt sharing flow for the requested auto-update. Include private Telegram and authorized location topic selection.

## v0.3.83 — Closing receipt picture

Follow-up to the requested Windows auto-update. Size the shared and saved PNG to its receipt rows while preserving print layout.

## v0.3.84 — Daily Sale Cash Collection topics

Telegram Manager can map a dedicated closing receipt group or topic per location. No destinations are preconfigured.

## v0.3.85 — Daily credit reports and bank balances

Verify selected customer funds in Invoice Generator and share current outstanding invoices by currency from Daily Sale Preview.

## v0.3.86 — Daily Sale Summary sharing

Share the same table pages as Preview Summary and show the picture count before sending.


## Approved v0.3.87 — Smart customer search

Owner requested desktop and Android updates. Pin only the reviewed search files; preserve native shell, existing permission scopes, payment identities and all unrelated module pins. Local search matches Khmer spacing, punctuation and limited name typos. Publish only after exact main CI passes.


## Approved v0.3.88 — Batch A/R bank wallet converter

Scope: reviewed A/R revision only. Use actual approved/entered payment FX rate for a single-customer full selected batch. All same-currency, manual Admin, multi-outlet, and insufficient-balance guards remain. Existing native shell and other pins unchanged. Release only after exact main CI passes.

0.3.89 includes customer group wallets, manual and bulk review, FIFO, paginated bank search and sortable A/R dates.

0.3.91 includes smart A/R clearing, multi-outlet payments, customer and bank workspaces.

## Approved v0.3.92 — Inventory V2 preparation

- Exact disabled-compatible 44-file native overlay from the verified V2 prep candidate, preserving all existing native-specific edits and module pins. Release must pass current CI and overlay syntax validation.
- Production schema installed separately, disabled and unseeded. No activation or database writes from installer. Start only with the approved 01-Jan-2027 cutover.
- Existing Velopack dev channel and application identity unchanged; no stable release.

## Approved v0.3.93 user-requested accounting fixes
- Apply exact pinned expense, customer wallet, stock expiry and supplier-label source deltas over the existing Inventory V2 bundle.
- Publish to the existing development channel only after build validation.

## Approved v0.3.94 — Invoice History payment and mobile actions

- User requested the Windows dev update. Pin the reviewed mixed USD/KHR wallet correction and shared mobile action menu files only.
- Existing accounting data, permission scopes, Inventory V2 preparation, updater identity, and all unrelated module pins remain unchanged.
- Publish only after exact main CI succeeds.

## Approved v0.3.95 — Physical Stock Control 2.14

- Pin the three reviewed Physical Stock Control assets. Require invoice numbers in every movement, show recent own entries, suggest location-scoped customer names, and convert pack counts in daily physical verification.
- The cloud database migration is separate and does not change accounting inventory or COGS. Existing module locks, native release identity, and the disabled V2 preparation remain unchanged.
- Publish only after exact main CI succeeds.

## Approved v0.3.96 — Shared invoice customer lookup and release parity

- Owner explicitly approved Windows, Android and PWA publication after tests pass.
- Pin only the reviewed invoice adapter, embedded quick creation and matching standalone quick creation source. Use final content hashes for invoice loader and dashboard route versions; block stale customer engines in CI.
- Cache authorized names once per visited location per authenticated page, invalidate after customer creation, retain explicit other-location search and exact customer identity.
- Existing accounting, permissions, Inventory V2 preparation and updater identity unchanged. Publish only after main CI succeeds.

## Approved v0.3.97 — Damage expiry picker consistency

- Owner requested publishing the expiry recommendation and damage table label fix to all three platforms (30-Dec-2026).
- Apply only three scoped stock source file deltas after existing Inventory V2 and accounting overlays. Preserve accounting engine, native platform, other module pins, and all data.
- Require actual bundled picker-state, save-payload, loader and existing regressions to pass on Windows CI before prerelease publication.

## Approved v0.3.98 — Manual bank registration receiving bank

- Owner explicitly approved PWA and Windows dev auto-update on 30-Dec-2026; native Android unchanged.
- Apply only the exact reviewed bank-register.html delta after the existing accounting and damage overlays. Require receiving bank/channel, preserve payer identity, include the bank in confirmation and registration for individual, shared wallet and split receipts.
- No backend migration, historical data edits, unrelated module changes, or updater changes. Require the bundled registration regression and exact main CI to pass before publication.

## Approved v0.3.99 — Smart Transaction Reader

- Owner approved PWA and Windows development publication (30-Dec-2026); Android remains unchanged.
- Pin only the consolidated, reviewed Bank Register HTML source to its exact PWA commit; this supersedes the older Bank Register-only wallet and bank-name overlays and preserves standard native URL rewriting. All other module pins and scoped overlays remain unchanged. Remove Admin Work navigation; add local deterministic parsing based on deployed Sangha v112, exact payer/alias matching, existing shared-wallet routing and editable review before verified registration.
- No new bank registration RPC, backend migration, accounting-data edits or updater changes. Fail closed on ambiguous payer, multiple receipts, missing fields or duplicate IDs. Require the bundled reader regression and exact main CI success before release.


## Approved v0.3.100 — Bank Register customer search and new payer

- Owner approved PWA and Windows development publication (30-Dec-2026); native Android unchanged.
- Pin only Bank Register HTML to the exact reviewed PWA source. Replace native datalist with Khmer-aware full-list search by name, ID and location; preserve explicit customer selection and existing wallet logic. Offer an additional payer identity even when the customer has another registered payer. Require explicit save and separate transaction confirmation; prevent mismatched payer and duplicate retries.
- No database migration, historical accounting-data edits, other module pin changes or updater changes. Require existing and new bundled regressions and exact main CI success before release.


## Approved v0.3.101 — Prefer alternative payer names

- Owner approved PWA and Windows development publication (31-Dec-2026); native Android unchanged.
- Pin only Bank Register HTML to its exact reviewed PWA source. For customers with an active identity, recommend adding a payer alias via the existing atomic admin-only RPC, require explicit identity selection when multiple exist, and retain separate payer registration as an explicit option. Preserve existing identity bank/holder and the distinct, verified receiving bank; no automatic transaction registration.
- No schema migration, unrelated module pin changes or updater changes. Require prior Bank Register, search, wallet and new alias-specific regression tests and exact main CI success before release.

## Approved v0.3.102 — Register once without directory identity
- User approved PWA and Windows. Pin only the reviewed Bank Register HTML to its exact PWA commit. Register once is the default when no active identity exists, and explicitly available alongside alias/new identity for existing customers. Preserve actual sender name on the verified receipt; reuse the existing admin-only no-directory registration RPC and shared wallet route. Preserve duplicate and confirmation checks. Manual linked-outlet splitting still requires an active directory identity.
- No schema migration or customer directory edits. Require existing regression suites and the new one-time registration regression; release only after exact main CI success.

## Approved v0.3.103 — Expense correction and salesman cash source
- Owner explicitly approved PWA and Windows on 31-Dec-2026.
- Pin the reviewed Expense module correction. Use an application dialog instead of suppressed native confirmation, show save failures and require a verified server response before success. Keep salesman and location independently selectable. Keep the existing atomic admin RPC, closed-collection guards, and audit records unchanged.
- Rollback-only database regression verified expense and deduction correction to $1.50 at an independently selected location; frontend logic exercised successful, failed, cancelled and unverified responses. No production expense was modified. Native Android unchanged. Require exact main CI success before release.

## v0.3.104 — Cash shortage closing and authorized staff settlement
- User requested the cash shortage feature and uses the established PWA and Windows development channels. Keep native Android unchanged.
- Pin only the reviewed Daily Cash Collection, Admin Work and Staff Relation files. Record actual physical cash, separate shortage review and documented lawful recovery, prevent repeated recovery, and show gross and net staff payouts separately. Include compact report and receipt rows. Database migration and Sangha edge deployments are separate from this installer.
- Rollback-only database tests passed cash shortage, combined A/R handover, net cash and bank settlement, insufficient balance, explicit admin review and receipt reporting. Frontend syntax and pure paid-receipt rendering passed. Windows publication requires successful exact main CI; real-device acceptance remains pending.


## v0.3.105 — Cash Shortages review and Staff Request startup
- Owner approved PWA, Windows and native Android on 01-Jan-2027. Pin the nine reviewed Admin Work assets to e5a93b9d419d164bec1dd9fa05227674b3f205b6.
- Keep approval and settlement rules unchanged; expose Cash Shortages on desktop and mobile, isolate review event handlers, share session refresh, and fail closed when shortage context cannot be verified.
- Chromium regression passed all four entry points, including delayed module startup (run 53073172413). No database writes or migrations. Require exact main CI and device acceptance remains pending.


## v0.3.106 — Stock History reports
- Owner approved PWA, Windows, native Android on 01-Jan-2027. Pin three reviewed Physical Stock Control assets to 79167ce7cf239fbda94453143815c31b6fc32cef.
- Full-period closed report, daily detail, read-only verification history, scoped warehouse reader, real XLSX export and print. Preserve closed report guards, inventory and other module pins. Browser and workbook regression run 53078357442 passed desktop and mobile; no write RPCs. Database read-only reporting endpoint deployed independently; no stock records modified.
- Require exact main CI and release feed validation; real-device acceptance remains pending.


## Approved v0.3.107 — Inventory V2 beginning stock

- Owner approved release on 01-Jan-2027, conditional on exact successful Windows CI, signed compatible Android candidate and production accounting reconciliation.
- Preserves the V2 overlay and native shell; adds only the checked accounting-date beginning-stock UI after the original overlay. Production activation remains a separate guarded database transaction.
- This document is authorization, not a claim that CI or publishing has completed. Keep release branch unchanged until all release gates pass.


## Approved v0.3.108 — Warehouse view and physical product arrangement

- Owner explicitly approved Windows and native Android publication on 01-Jan-2027. Apply the verified stock default/expiry scope overlay after the V2 beginning-stock overlay; pin only the reviewed Physical Stock Control HTML and JS. Preserve accounting logic, quantities, company-wide values, history and native identity.
- Require exact Windows main CI and PWA browser checks before publishing. Installed-device acceptance remains separate.

## Approved v0.3.109 changes
- V2 same-product-group stock swaps accept unequal positive carrying costs and conserve transferred value; legacy guard unchanged. Exact bundled regression required before release. User approved Windows, web and Android publication.

## Approved v0.3.110 changes
- Independent Stock Adjustment View/Create access and mobile dashboard route, view-only safety, admin count/expiry restriction preserved. Approved all platform publication after regressions.
