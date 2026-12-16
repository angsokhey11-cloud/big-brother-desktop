"""Static updater and release publication safety contracts."""
from pathlib import Path
root = Path(__file__).resolve().parents[1]
fast = (root / "src/FastUpdateDiscovery.cs").read_text(encoding="utf-8")
update = (root / "src/UpdateService.cs").read_text(encoding="utf-8")
publish = (root / ".github/workflows/publish-desktop-github-dev.yml").read_text(encoding="utf-8")
ci = (root / ".github/workflows/windows-desktop-dev.yml").read_text(encoding="utf-8")
assert "Timeout = TimeSpan.FromSeconds(4)" in fast
assert "MaxResponseContentBufferSize = 4096" in fast
assert "NoCache = true" in fast
assert 'root.GetProperty("channel").GetString() != "dev"' in fast
assert 'root.GetProperty("tag").GetString() != "desktop-dev-v" + version' in fast
assert "TimeSpan.FromHours(24)" in fast and "RecordCurrent" in fast
assert "update-discovery.log" in fast and "131072" in fast
assert update.index("manager.UpdatePendingRestart") < update.index("FastUpdateDiscovery.ReadAsync()")
assert "localUpdateFolder is not null" in update and "new UpdateManager(localUpdateFolder)" in update
assert "h.Version == installed" in update and "IsCurrentHintFresh" in update
assert "next.Version > installed" in update
assert "new SimpleWebSource(" in update and '"/releases/download/desktop-dev-v"' in update
assert "candidate.TargetFullRelease.Version.ToString() == next.Version.ToString()" in update
assert "new GithubSource(" in update and "WaitAsync(TimeSpan.FromSeconds(15))" in update
assert "WaitAsync(TimeSpan.FromSeconds(8))" in update
assert update.index("MessageBoxResult.Yes)\n            {\n                status(\"Update postponed\")") < update.index("manager.DownloadUpdatesAsync")
assert "manager.ApplyUpdatesAndRestart(update)" in update
assert publish.index("vpk upload github") < publish.index("Publish fast discovery pointer")
assert publish.index("Direct downloadable branded Windows Setup EXE is published") < publish.index("Publish fast discovery pointer")
assert "Published dev feed missing" in publish and "Published versioned full package missing" in publish
assert "Refusing to regress discovery version" in publish
assert '"branch=desktop-update-feed"' in publish and '"sha=$($old.sha)"' in publish
assert "test_fast_update_discovery_v0351.py" in ci and "test_fast_update_discovery_v0351.py" in publish
print("PASS fast version discovery, bounded fallback, approval and published-feed contracts")
