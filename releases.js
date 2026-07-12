// Resolves the newest Mac (.dmg, tag v*) and Windows (.exe, tag win-v*)
// assets from the eman5oh/nextword-releases GitHub API payload.
// Windows releases are marked pre-release, so GitHub's /releases/latest
// URL can never serve them — that's why this runs client-side.
function resolveAssets(releases) {
  function find(tagRe, assetRe) {
    for (const rel of releases) {
      if (!tagRe.test(rel.tag_name || "")) continue;
      const asset = (rel.assets || []).find(
        (a) =>
          assetRe.test(a.name || "") &&
          typeof a.browser_download_url === "string" &&
          a.browser_download_url.startsWith("https://github.com/eman5oh/nextword-releases/")
      );
      if (asset) {
        return {
          url: asset.browser_download_url,
          version: rel.tag_name.replace(/^win-v/, "").replace(/^v/, ""),
        };
      }
    }
    return null;
  }
  return {
    mac: find(/^v/, /\.dmg$/i),
    win: find(/^win-v/, /\.exe$/i),
  };
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    fetch("https://api.github.com/repos/eman5oh/nextword-releases/releases?per_page=50")
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((releases) => {
        const found = resolveAssets(releases);
        for (const platform of ["mac", "win"]) {
          const hit = found[platform];
          if (!hit) continue;
          document.querySelectorAll(`a[data-dl="${platform}"]`).forEach((a) => {
            a.href = hit.url;
            const v = a.querySelector("[data-dl-version]");
            if (v) v.textContent = hit.version;
          });
        }
      })
      .catch(() => {
        /* keep the baked-in fallback hrefs */
      });
  });
}
