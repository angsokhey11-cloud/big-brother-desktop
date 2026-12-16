using System;
using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text.Json;
using System.Threading.Tasks;

namespace BBDesktop;

// This pointer is a discovery hint, never a package or checksum authority.
internal static class FastUpdateDiscovery
{
    private const string PointerUrl =
        "https://raw.githubusercontent.com/angsokhey11-cloud/big-brother-desktop/desktop-update-feed/latest-desktop-dev.json";
    private static readonly HttpClient Client = new()
    {
        Timeout = TimeSpan.FromSeconds(4),
        MaxResponseContentBufferSize = 4096
    };
    private static string VerificationFile => Path.Combine(SettingsStore.Root, "update-discovery-verified.txt");

    internal static async Task<(Version Version, DateTimeOffset Published)?> ReadAsync()
    {
        var timer = Stopwatch.StartNew();
        try
        {
            using var request = new HttpRequestMessage(HttpMethod.Get, PointerUrl);
            request.Headers.CacheControl = new CacheControlHeaderValue { NoCache = true };
            using var response = await Client.SendAsync(request);
            response.EnsureSuccessStatusCode();
            using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            var root = json.RootElement;
            if (root.GetProperty("schema").GetInt32() != 1 ||
                root.GetProperty("channel").GetString() != "dev" ||
                !Version.TryParse(root.GetProperty("version").GetString(), out var version) ||
                version.Revision != -1 || version.Build < 0 ||
                root.GetProperty("tag").GetString() != "desktop-dev-v" + version ||
                !root.GetProperty("publishedUtc").TryGetDateTimeOffset(out var published) ||
                published > DateTimeOffset.UtcNow.AddMinutes(5))
                throw new InvalidDataException("Invalid discovery pointer");
            Log("pointer OK " + version, timer.ElapsedMilliseconds);
            return (version, published);
        }
        catch (Exception error)
        {
            Log("pointer unavailable " + error.GetType().Name, timer.ElapsedMilliseconds);
            return null;
        }
    }

    // Recheck the original release listing at least daily when the pointer
    // stops changing, so an interrupted pointer publication cannot hide updates indefinitely.
    internal static bool IsCurrentHintFresh(Version version, DateTimeOffset published)
    {
        if (DateTimeOffset.UtcNow - published < TimeSpan.FromHours(24)) return true;
        try
        {
            var parts = File.ReadAllText(VerificationFile).Split('|');
            return parts.Length == 2 && parts[0] == version.ToString() &&
                DateTimeOffset.TryParse(parts[1], out var checkedAt) &&
                checkedAt <= DateTimeOffset.UtcNow &&
                DateTimeOffset.UtcNow - checkedAt < TimeSpan.FromHours(24);
        }
        catch { return false; }
    }

    internal static void RecordCurrent(Version version)
    {
        try
        {
            Directory.CreateDirectory(SettingsStore.Root);
            File.WriteAllText(VerificationFile, version + "|" + DateTimeOffset.UtcNow.ToString("O"));
        }
        catch { /* diagnostics must never block the updater */ }
    }

    internal static void Log(string phase, long elapsedMs)
    {
        try
        {
            Directory.CreateDirectory(SettingsStore.Root);
            var path = Path.Combine(SettingsStore.Root, "update-discovery.log");
            if (File.Exists(path) && new FileInfo(path).Length > 131072) File.Delete(path);
            File.AppendAllText(path, DateTimeOffset.UtcNow.ToString("O") + " " +
                phase + " " + elapsedMs + "ms" + Environment.NewLine);
        }
        catch { /* diagnostics must never block the updater */ }
    }
}
