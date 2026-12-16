using System;
using System.IO;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using Microsoft.Win32;
using Velopack;
using Velopack.Sources;

namespace BBDesktop;

/// <summary>
/// Safe development-channel updater. Checks public GitHub Releases without a
/// browser and obtains Velopack packages, never a new Setup.exe/Actions ZIP.
/// Only approved pre-releases are offered, and restart requires user consent.
/// </summary>
internal static class UpdateService
{
    private const string GithubReleaseRepository =
        "https://github.com/angsokhey11-cloud/big-brother-desktop";

    private static bool _busy;

    internal static async Task PromptLocalUpdateAsync(Window owner, Action<string> status)
    {
        // Keep the offline/downloaded-package option when GitHub is inaccessible.
        var picker = new OpenFileDialog
        {
            Title = "Select the downloaded BIG BROTHER Desktop release feed",
            Filter = "BIG BROTHER update feed (releases.dev.json)|releases.dev.json",
            CheckFileExists = true,
            Multiselect = false
        };
        if (picker.ShowDialog(owner) != true) return;
        var directory = Path.GetDirectoryName(picker.FileName);
        if (string.IsNullOrWhiteSpace(directory)) return;
        if (!File.Exists(Path.Combine(directory, "releases.dev.json")) ||
            Directory.GetFiles(directory, "BigBrother.Desktop-*-dev-full.nupkg").Length == 0)
        {
            MessageBox.Show(owner,
                "Select a release folder containing releases.dev.json and a full Desktop .nupkg package.",
                "BIG BROTHER Desktop", MessageBoxButton.OK, MessageBoxImage.Warning);
            return;
        }
        await CheckForUpdatesAsync(owner, status, localUpdateFolder: directory);
    }

    internal static async Task CheckForUpdatesAsync(Window owner, Action<string> status,
        string? localUpdateFolder = null, bool quietIfCurrent = false)
    {
        if (_busy) return;
        _busy = true;
        UpdateTruckDialog? checking = null;
        try
        {
            // Public GitHub Releases, dev/pre-release channel. There is no
            // GitHub token embedded in the installed application.
            var manager = localUpdateFolder is null
                ? new UpdateManager(new GithubSource(
                    GithubReleaseRepository, accessToken: null, prerelease: true))
                : new UpdateManager(localUpdateFolder);

            if (!manager.IsInstalled)
            {
                status("Desktop update check requires an installed application");
                if (!quietIfCurrent)
                    MessageBox.Show(owner,
                        "This copy of BIG BROTHER Desktop was not started from a Velopack installation. " +
                        "Open it from the Windows Start menu to check for updates.",
                        "BIG BROTHER Desktop", MessageBoxButton.OK, MessageBoxImage.Information);
                return;
            }

            // Bug fix: an update downloaded earlier but deliberately postponed
            // is already ready locally. Do not force the user to download it
            // again, even if GitHub is unavailable on this launch.
            if (manager.UpdatePendingRestart is { } prepared)
            {
                var pendingVersion = prepared.Version.ToString();
                status("BIG BROTHER Desktop v" + pendingVersion + " is ready to install");
                if (MessageBox.Show(owner,
                    "BIG BROTHER Desktop v" + pendingVersion +
                    " is already downloaded on this PC.\n\n" +
                    "Have you saved unfinished invoices, cash collections, and other work? " +
                    "Choose Yes to install and restart now, or No to keep working.",
                    "BIG BROTHER Desktop — Update Ready",
                    MessageBoxButton.YesNo, MessageBoxImage.Question) == MessageBoxResult.Yes)
                {
                    manager.ApplyUpdatesAndRestart(prepared);
                }
                else
                {
                    status("Previously downloaded update retained for later");
                }
                return;
            }

            status("Checking for BIG BROTHER Desktop updates…");
            checking = new UpdateTruckDialog(owner, "Checking for updates…", "Finding the latest application version");
            checking.Show();
            var timer = System.Diagnostics.Stopwatch.StartNew();
            UpdateInfo? update;
            if (localUpdateFolder is not null)
            {
                update = await manager.CheckForUpdatesAsync();
            }
            else
            {
                // Pending downloads were handled before any network access.
                var hint = await FastUpdateDiscovery.ReadAsync();
                Version.TryParse(manager.CurrentVersion?.ToString(), out var installed);
                if (hint is { } h && installed is not null &&
                    h.Version == installed && FastUpdateDiscovery.IsCurrentHintFresh(h.Version, h.Published))
                {
                    update = null;
                    FastUpdateDiscovery.Log("fast current", timer.ElapsedMilliseconds);
                }
                else
                {
                    update = null;
                    if (hint is { } next && installed is not null && next.Version > installed)
                    {
                        try
                        {
                            // Fixed repository and canonical version-derived tag only.
                            var direct = new UpdateManager(new SimpleWebSource(
                                GithubReleaseRepository + "/releases/download/desktop-dev-v" + next.Version + "/"));
                            var candidate = await direct.CheckForUpdatesAsync().WaitAsync(TimeSpan.FromSeconds(8));
                            if (candidate is not null &&
                                candidate.TargetFullRelease.Version.ToString() == next.Version.ToString())
                            {
                                manager = direct;
                                update = candidate;
                                FastUpdateDiscovery.Log("direct release verified", timer.ElapsedMilliseconds);
                            }
                        }
                        catch (Exception error)
                        {
                            FastUpdateDiscovery.Log("direct feed unavailable " + error.GetType().Name, timer.ElapsedMilliseconds);
                        }
                    }
                    if (update is null)
                    {
                        status("Checking original BIG BROTHER release service…");
                        // Bound the read-only discovery wait; never allow a late result
                        // to prompt or install. Download itself retains Velopack's normal flow.
                        try
                        {
                            update = await manager.CheckForUpdatesAsync().WaitAsync(TimeSpan.FromSeconds(15));
                            if (update is null && installed is not null) FastUpdateDiscovery.RecordCurrent(installed);
                            FastUpdateDiscovery.Log("original release check", timer.ElapsedMilliseconds);
                        }
                        catch (Exception error)
                        {
                            FastUpdateDiscovery.Log("original check unavailable " + error.GetType().Name, timer.ElapsedMilliseconds);
                            throw;
                        }
                    }
                }
            }
            if (update == null)
            {
                status("BIG BROTHER Desktop is up to date");
                await checking.FinishAsync("You're up to date!", "Your business is on the move");
                return;
            }

            checking.CloseIfOpen();
            var newVersion = update.TargetFullRelease.Version.ToString();
            var currentVersion = manager.CurrentVersion?.ToString() ?? "unknown";
            status("BIG BROTHER Desktop v" + newVersion + " available");
            var message = "BIG BROTHER Desktop development update available!\n\n" +
                          "Installed: v" + currentVersion + "\n" +
                          "New: v" + newVersion + "\n\n" +
                          "Download the checksum-verified Desktop update package now? " +
                          "You can continue working while it downloads. " +
                          "The app will ask separately before installing and restarting.";
            if (MessageBox.Show(owner, message,
                "BIG BROTHER Desktop — New Update",
                MessageBoxButton.YesNo, MessageBoxImage.Question) != MessageBoxResult.Yes)
            {
                status("Update postponed");
                return;
            }

            var dialog = new UpdateTruckDialog(owner, "Downloading your update…",
                "BIG BROTHER Desktop v" + newVersion + " · 0%", downloading: true);
            try
            {
                dialog.Show();
                status("Downloading BIG BROTHER update from Main Server…");
                await manager.DownloadUpdatesAsync(update, p =>
                {
                    _ = dialog.Dispatcher.BeginInvoke(() =>
                        dialog.SetDownloadProgress(Math.Clamp(p, 0, 100), newVersion));
                });
            }
            finally
            {
                dialog.CloseIfOpen();
            }

            status("BIG BROTHER Desktop v" + newVersion + " downloaded; restart requires approval");
            if (MessageBox.Show(owner,
                "BIG BROTHER Desktop v" + newVersion +
                " is downloaded and ready to install.\n\nHave you saved all unfinished invoices, cash collections, and other accounting work? " +
                "Choose Yes to install and restart now, or No to continue working on the current version.",
                "BIG BROTHER Desktop — Install and Restart",
                MessageBoxButton.YesNo, MessageBoxImage.Warning) == MessageBoxResult.Yes)
            {
                status("Installing BIG BROTHER Desktop update…");
                manager.ApplyUpdatesAndRestart(update);
            }
            else
            {
                status("BIG BROTHER Desktop v" + newVersion + " saved locally; install postponed");
            }
        }
        catch (Exception error)
        {
            status("Update check unavailable; existing Desktop continues working");
            if (checking is { IsOpen: true })
                await checking.FinishAsync("Continuing with your installed version…", "Update service unavailable. Try again later.");
            else if (!quietIfCurrent)
                MessageBox.Show(owner, "Update unavailable: " +
                    (error.Message.Contains("github", StringComparison.OrdinalIgnoreCase) ||
                     error.Message.Contains("https://", StringComparison.OrdinalIgnoreCase)
                        ? "Could not reach BIG BROTHER Main Server. Check your internet connection."
                        : error.Message) +
                    "\n\nYour installed BIG BROTHER Desktop is unchanged. " +
                    "The main update service is only needed for updates, not to open local app files.",
                    "BIG BROTHER Desktop", MessageBoxButton.OK, MessageBoxImage.Information);
        }
        finally
        {
            checking?.CloseIfOpen();
            _busy = false;
        }
    }
}
