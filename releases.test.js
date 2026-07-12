const fs = require("fs");
const assert = require("assert");
eval(fs.readFileSync(__dirname + "/releases.js", "utf8"));

const releases = [
  { tag_name: "v0.2.0-beta.5", assets: [{ name: "NextWord-0.2.0-beta.5.dmg", browser_download_url: "https://github.com/eman5oh/nextword-releases/releases/download/v0.2.0-beta.5/NextWord-0.2.0-beta.5.dmg" }] },
  { tag_name: "win-v0.2.18-beta", assets: [{ name: "NextWordSetup-0.2.18-beta.exe", browser_download_url: "https://github.com/eman5oh/nextword-releases/releases/download/win-v0.2.18-beta/NextWordSetup-0.2.18-beta.exe" }] },
  { tag_name: "win-v0.2.17-beta", assets: [{ name: "NextWordSetup-0.2.17-beta.exe", browser_download_url: "https://github.com/eman5oh/nextword-releases/releases/download/win-v0.2.17-beta/NextWordSetup-0.2.17-beta.exe" }] },
  { tag_name: "v0.1.9-beta.1", assets: [{ name: "NextWord-0.1.9-beta.1.dmg", browser_download_url: "https://github.com/eman5oh/nextword-releases/releases/download/v0.1.9-beta.1/NextWord-0.1.9-beta.1.dmg" }] },
];

const r = resolveAssets(releases);
assert.strictEqual(r.mac.url, "https://github.com/eman5oh/nextword-releases/releases/download/v0.2.0-beta.5/NextWord-0.2.0-beta.5.dmg");
assert.strictEqual(r.mac.version, "0.2.0-beta.5");
assert.strictEqual(r.win.url, "https://github.com/eman5oh/nextword-releases/releases/download/win-v0.2.18-beta/NextWordSetup-0.2.18-beta.exe");
assert.strictEqual(r.win.version, "0.2.18-beta");

// a win-v tag must never satisfy the mac matcher
const winOnly = resolveAssets([releases[1]]);
assert.strictEqual(winOnly.mac, null);
assert.strictEqual(winOnly.win.version, "0.2.18-beta");

// releases without a matching asset are skipped, not crashed on
const noAssets = resolveAssets([{ tag_name: "v9.9.9", assets: [] }, releases[0]]);
assert.strictEqual(noAssets.mac.version, "0.2.0-beta.5");

// empty / malformed input degrades to nulls
assert.deepStrictEqual(resolveAssets([]), { mac: null, win: null });

// an asset whose browser_download_url is off the allowed GitHub prefix is
// skipped like a missing asset — the resolver falls through to the next
// release that has a valid, correctly-hosted asset.
const spoofedThenValid = resolveAssets([
  { tag_name: "v9.9.9", assets: [{ name: "NextWord-9.9.9.dmg", browser_download_url: "https://evil.example.com/x.dmg" }] },
  releases[0],
]);
assert.strictEqual(spoofedThenValid.mac.url, "https://github.com/eman5oh/nextword-releases/releases/download/v0.2.0-beta.5/NextWord-0.2.0-beta.5.dmg");
assert.strictEqual(spoofedThenValid.mac.version, "0.2.0-beta.5");

// and when no valid fallback exists, it returns null rather than the
// spoofed asset.
const spoofedOnly = resolveAssets([
  { tag_name: "v9.9.9", assets: [{ name: "NextWord-9.9.9.dmg", browser_download_url: "https://evil.example.com/x.dmg" }] },
]);
assert.strictEqual(spoofedOnly.mac, null);

console.log("releases.test.js: all assertions passed");
