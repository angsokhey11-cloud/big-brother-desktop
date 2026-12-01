#!/usr/bin/env python3
"""Desktop v0.3.13 native alerts + branded update progress safety checks."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]
main=(root/"src/MainWindow.cs").read_text(encoding="utf-8")
updates=(root/"src/UpdateService.cs").read_text(encoding="utf-8")
setup=(root/"bootstrapper/OnlineSetup.cs").read_text(encoding="utf-8")
checks={
 "Accounting WebView uses custom script dialogs":
  "web.Settings.AreDefaultScriptDialogsEnabled = false;" in main
  and "web.ScriptDialogOpening += OnAccountingScriptDialog;" in main,
 "System Alert header only for trusted accounting pages":
  'var title = local ? "System Alert!" : "Website Alert";' in main
  and 'origin.Host.Equals("app.bigbrother.test"' in main,
 "Alert, Confirm, Prompt, Beforeunload all preserve decisions":
  all(('case CoreWebView2ScriptDialogKind.'+x+':') in main
      for x in ('Alert','Confirm','Prompt','Beforeunload'))
  and "args.ResultText = answer;" in main
  and "deferred.Complete();" in main,
 "No forced acceptance for cancellation": "if (dialog.ShowDialog() != true) return false;" in main,
 "No browser ghost overlay": "WebView2CompositionControl" not in main,
 "Existing in-app update checks are still GitHub verified":
  "new GithubSource(" in updates,
 "New-PC setup still checks approved release and SHA256":
  "https://api.github.com/repos/" in setup
  and "selectedRelease.Sha256" in setup,
 "Progress now calls BIG BROTHER Main Server":
  "Downloading BIG BROTHER update from Main Server" in updates
  and "Connecting to BIG BROTHER Main Server" in setup,
 "Old GitHub progress text removed":
  "from GitHub…" not in updates and "Connecting to GitHub Releases" not in setup
  and " from GitHub..." not in setup
}
for name,ok in checks.items():
 assert ok, "FAILED: "+name
 print("PASS",name)
print("PASS Desktop System Alert and update branding.")

# Workspace focus recovery is shared, local and event-driven.
focus=main.split("private void QueueWorkspaceFocus()",1)[1].split("public MainWindow()",1)[0]
signal=main.split('private const string WorkspaceFocusSignalScript = """',1)[1].split('""";',1)[0]
restore=main.split('private const string RestoreWorkspaceFrameFocusScript = """',1)[1].split('""";',1)[0]
assert "WindowState == WindowState.Minimized" in focus and "!IsActive" in focus and "_accountingDialogDepth != 0" in focus
assert "_workspaceView.Focus();" in focus and "DispatcherPriority.ContextIdle" in focus
assert ".Activate()" not in focus and "DispatcherTimer" not in focus
assert "bbDesktopWorkspaceFocusReadyV2" in signal and "bbDesktopWorkspaceFocusReadyV2" in main
assert "frame.contentWindow.location.href" in signal and "u.origin!==location.origin" in signal
assert "frame.dataset.module" not in signal and "frame.dataset.module" not in restore
assert "workspace.hidden" in signal and "home&&wasHome===false" in signal
assert "active===document.body||active===document.documentElement" in restore
assert main.count("QueueWorkspaceFocus();")==2 and "_accountingDialogDepth--;" in main
print("PASS shared native workspace and dialog focus recovery guards")

# Long accounting confirmations must keep their actions visible and fail closed.
confirm_case=main.split("case CoreWebView2ScriptDialogKind.Confirm:",1)[1].split("case CoreWebView2ScriptDialogKind.Prompt:",1)[0]
confirm=main.split("private bool ShowAccountingConfirmation(",1)[1].split("private bool TrySystemPrompt(",1)[0]
assert "if (ShowAccountingConfirmation(title, message))" in confirm_case
assert "args.Accept();" in confirm_case and "MessageBox.Show" not in confirm_case
assert "Owner = this" in confirm and "SizeToContent = SizeToContent.Height" in confirm
assert "MaxHeight = workArea.Height * 0.85" in confirm
assert "VerticalScrollBarVisibility = ScrollBarVisibility.Auto" in confirm and "TextWrapping = TextWrapping.Wrap" in confirm
assert "Grid.SetRow(buttons, 1);" in confirm and "Height = GridLength.Auto" in confirm
assert "IsCancel = true, IsDefault = true" in confirm and "no.Focus()" in confirm
assert "no.Click += (_, _) => dialog.DialogResult = false;" in confirm
assert "yes.Click += (_, _) => dialog.DialogResult = true;" in confirm
assert "return dialog.ShowDialog() == true;" in confirm and "Topmost" not in confirm
print("PASS bounded scrollable accounting confirmation and fail-closed decision guards")
 
# Salary setup deletion uses window.prompt, not window.confirm.
prompt_case=main.split("case CoreWebView2ScriptDialogKind.Prompt:",1)[1].split("case CoreWebView2ScriptDialogKind.Beforeunload:",1)[0]
prompt=main.split("private bool TrySystemPrompt(",1)[1].split("private void NavigateWorkspace(",1)[0]
assert "TrySystemPrompt(title, message, args.DefaultText, out var answer)" in prompt_case
assert "args.ResultText = answer;" in prompt_case and "args.Accept();" in prompt_case
assert "Height = 230" not in prompt and "SizeToContent = SizeToContent.Height" in prompt
assert "Owner = this" in prompt and "MaxHeight = workArea.Height * 0.85" in prompt
assert "VerticalScrollBarVisibility = ScrollBarVisibility.Auto" in prompt and "TextWrapping = TextWrapping.Wrap" in prompt
assert "panel.Children.Add(scroll);" in prompt
assert prompt.count("Height = GridLength.Auto") == 2
assert "Grid.SetRow(input, 1);" in prompt and "Grid.SetRow(row, 2);" in prompt
assert "Text = initialValue ??" in prompt and "result = input.Text;" in prompt
assert "IsCancel = true" in prompt and "if (dialog.ShowDialog() != true) return false;" in prompt
assert "cancel.Click += (_, _) => dialog.DialogResult = false;" in prompt
assert "ok.Click += (_, _) => dialog.DialogResult = true;" in prompt
print("PASS long text-entry prompts preserve input, visible actions and cancellation")
 
# Staff Salary Stop action must be present in the bundled Master Data frontend.
salary=(root/"build/web/big-brother-master-data/staff-payment-settings.html").read_text(encoding="utf-8")
assert 'data-stop-salary=' in salary and 'id="salaryStopDialog"' in salary
assert 'id="salaryStopMonth" type="month" required' in salary
assert 'rpc("bb_staff_relation_admin_stop_salary"' in salary
assert 'p_expected_updated_at:row.updatedAt' in salary and 'p_stop_from:month+"-01"' in salary
assert 'rpc("bb_staff_relation_admin_delete_salary"' in salary
assert 'isSalaryStop(r)' in salary and '[SALARY STOP]' in salary
print("PASS Stop Salary effective-month dialog bundled; Delete retained separately")

# Default view excludes stopped, expired, zero and future salary setups.
assert 'id="showSalaryHistory"' in salary and 'id="showSalaryHistory" checked' not in salary
assert 'function isActiveSalary(r,today)' in salary
assert '!isSalaryStop(r) && num(r.netSalary)>0' in salary
assert 'from<=today && (!to || to>=today)' in salary
assert '.filter(r=>showHistory || isActiveSalary(r,today))' in salary
assert '$("showSalaryHistory").addEventListener("change",renderSalary)' in salary
print("PASS active-only salary default and optional retained history")
