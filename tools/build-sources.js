// מייצר את research/sources.md מתוך js/data/guides.js
// הרצה: node tools/build-sources.js   (מתוך התיקייה site)
const fs = require("fs");
const path = require("path");
global.window = {};
eval(fs.readFileSync(path.join(__dirname, "../js/data/guides.js"), "utf8"));
eval(fs.readFileSync(path.join(__dirname, "../js/data/stats.js"), "utf8"));
const { GUIDES, CATEGORIES, STATS } = window;
const typeName = { "official": "רשמי", "course-he": "קורס בעברית", "youtube-he": "יוטיוב – עברית", "youtube-en": "יוטיוב – אנגלית", "article-he": "מאמר בעברית", "tool": "כלי" };
let md = `# הגשר – מקורות ומחקר\n\nנספח לפרויקט. כל הקישורים נבדקו בנובמבר 2026 (סרטוני יוטיוב – דרך oEmbed, אתרים – בקשת HTTP).\n\n`;
md += `סה"כ: ${GUIDES.length} מדריכים, ${GUIDES.reduce((s, g) => s + g.links.length, 0)} קישורים.\n\n## נתוני רקע\n\n`;
for (const s of STATS) md += `- **${s.big}** – ${s.text} ([${s.source}](${s.url}))\n`;
for (const c of CATEGORIES) {
  md += `\n## ${c.icon} ${c.title}\n`;
  for (const g of GUIDES.filter(g => g.category === c.id)) {
    md += `\n### ${g.icon} ${g.title}\n\n`;
    for (const l of g.links) md += `- [${l.title}](${l.url}) – ${typeName[l.type] || l.type}${l.free === false ? ", בתשלום" : l.free === "partial" ? ", מסלול חינמי חלקי" : ", חינם"}. ${l.note || ""}\n`;
  }
}
fs.writeFileSync(path.join(__dirname, "../research/sources.md"), md, "utf8");
console.log("sources.md written:", GUIDES.length, "guides");
