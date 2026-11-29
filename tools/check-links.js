// בודק את כל הקישורים במדריכים. הרצה: node tools/check-links.js
const fs = require("fs");
const path = require("path");
global.window = {};
eval(fs.readFileSync(path.join(__dirname, "../js/data/guides.js"), "utf8"));
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36";
(async () => {
  const links = window.GUIDES.flatMap(g => g.links.map(l => ({ g: g.id, ...l })));
  const uniq = [...new Map(links.map(l => [l.url, l])).values()];
  let bad = 0;
  for (const l of uniq) {
    let status;
    try {
      if (/youtube\.com\/(watch|playlist)/.test(l.url)) {
        const r = await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(l.url));
        status = r.ok ? "OK" : "YT " + r.status;
      } else {
        const r = await fetch(l.url, { headers: { "User-Agent": UA }, redirect: "follow" });
        status = r.status < 400 ? "OK" : (r.status === 403 || r.status === 400 ? "BLOCKED " + r.status + " (likely bot-blocking)" : "HTTP " + r.status);
      }
    } catch (e) { status = "ERR " + e.message; }
    if (status !== "OK") { bad++; console.log(status, "|", l.g, "|", l.url); }
  }
  console.log(`\nChecked ${uniq.length} unique links. Not OK: ${bad}`);
  process.exit(0);
})();
