/* =========================================================
   הגשר – לוגיקת ההתאמה (חוקים קבועים, בלי שרת ובלי AI)
   ========================================================= */
(function () {
  const ALWAYS = ["ai-start", "free-learning"];

  /** נרמול טקסט: אותיות קטנות, בלי ניקוד, סימני פיסוק → רווח */
  function normalize(text) {
    return (" " + (text || "") + " ")
      .toLowerCase()
      .replace(/[֑-ׇ]/g, "")           // ניקוד וטעמים
      .replace(/[׳']/g, "'")
      .replace(/[^א-תa-z0-9'+#\s-]/g, " ")
      .replace(/\s+/g, " ");
  }

  /** האם מילת מפתח מופיעה בטקסט מנורמל.
      אנגלית – כמילה שלמה (כדי ש-"ai" לא יימצא בתוך "mail").
      עברית – כתת-מחרוזת (כדי לתפוס תחיליות: "באקסל", "ולינקדאין"). */
  function hasKeyword(normText, keyword) {
    const k = normalize(keyword).trim();
    if (!k) return false;
    const esc = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (/^[a-z0-9'+# -]+$/.test(k)) {
      return new RegExp("(^|[^a-z0-9])" + esc + "($|[^a-z0-9])").test(normText);
    }
    // עברית: מתחילת מילה, עם עד 2 אותיות תחילית (ו/ב/ל/ה/מ/ש/כ). מילה של עד 2 אותיות – רק כמילה שלמה
    const end = k.length <= 2 ? "(\\s|$)" : "";
    return new RegExp("(^|[\\s-])[ובלהמשכ]{0,2}" + esc + end).test(normText);
  }

  /** תצוגה יפה של מילת מפתח (ai → AI) */
  const pretty = (k) => k.replace(/\b(ai|crm|cv|hr|llm|gpt|pdf)\b/g, s => s.toUpperCase()).replace(/\b(excel|monday|zoom|canva|word|outlook|gmail|claude|linkedin|powerpoint|salesforce|notion|zapier)\b/g, s => s[0].toUpperCase() + s.slice(1));

  /** אילו מילות מפתח של מדריך מופיעות בטקסט */
  function adHits(guide, normAd) {
    if (!normAd.trim()) return [];
    const hits = [];
    for (const kw of guide.keywords) {
      if (hasKeyword(normAd, kw) && !hits.some(h => normalize(h).trim() === normalize(kw).trim())) hits.push(pretty(kw));
    }
    return hits;
  }

  /**
   * בונה מסלול לימוד.
   * answers: { role, years, skills: {toolId: none|basic|master}, hours, format, lang, ad }
   * מחזיר: { stages: [{id,title,items:[{guide,score,reasons}]}], totalHours, weeks, adFound:[...] }
   */
  function buildPath(answers) {
    const guides = window.GUIDES;
    const role = window.ROLES.find(r => r.id === answers.role) || null;
    const ratingQ = window.QUESTIONS.find(q => q.type === "rating");
    const skills = answers.skills || {};
    const normAd = normalize(answers.ad || "");
    const levelLabel = Object.fromEntries(ratingQ.levels.map(l => [l.value, l.label]));

    const results = [];
    const adFound = new Set();

    for (const g of guides) {
      let score = 0;
      const reasons = [];
      let excluded = false;

      // 1. משקל התפקיד
      const w = role ? (role.weights[g.id] || 0) : 0;
      if (w > 0) {
        score += w;
        if (w >= 2) reasons.push(w === 3 ? `חיוני לתפקיד: ${role.title}` : `חשוב לתפקיד: ${role.title}`);
      }

      // 2. מודעת הדרושים
      const hits = adHits(g, normAd);
      if (hits.length) {
        score += 3;
        hits.slice(0, 3).forEach(h => adFound.add(h));
        reasons.push(`הופיע במודעה: "${hits.slice(0, 3).join('", "')}"`);
      }

      // 3. דירוג עצמי
      for (const tool of ratingQ.tools) {
        const lvl = skills[tool.id];
        if (!lvl) continue;
        if (tool.primary.includes(g.id)) {
          if (lvl === "master") excluded = true;
          else if (lvl === "basic") score -= 1;
          else if (lvl === "none") {
            score += 1;
            reasons.push(`סימנתם: ${tool.label.replace(/^\S+\s/, "")} – ${levelLabel.none}`);
          }
        } else if (tool.secondary.includes(g.id) && lvl === "master") {
          score -= 1;
        }
      }

      // 4. מדריכים שתמיד נכנסים (אלא אם כבר שולטים)
      const always = ALWAYS.includes(g.id);
      if (always && !excluded) {
        score = Math.max(score, 5);
        if (!reasons.length) reasons.push(g.id === "free-learning" ? "כדי ללמוד בחינם ולבדוק זכאות למימון" : "הבסיס לכל השאר");
      }

      if (excluded) continue;
      if (score < 2 && !hits.length) continue;
      results.push({ guide: g, score, reasons, adHit: hits.length > 0, roleWeight: w });
    }

    // מיון: ניקוד יורד, ואז רמה עולה (קודם הקל)
    results.sort((a, b) => b.score - a.score || a.guide.level - b.guide.level);

    // חלוקה לשלבים
    const stage1 = [], stage2 = [], bonus = [];
    for (const r of results) {
      if (r.guide.id === "free-learning") continue; // נוסיף בסוף שלב 1
      if (r.guide.level === 3) { bonus.push(r); continue; }
      const key = r.score >= 4 || r.guide.id === "ai-start" || (r.score >= 3 && (r.roleWeight === 3 || r.adHit));
      if (stage1.length < 4 && key) stage1.push(r);
      else if (r.score >= 3 || r.adHit) stage2.push(r);
      else bonus.push(r);
    }
    // ai-start תמיד ראשון אם קיים
    stage1.sort((a, b) => (b.guide.id === "ai-start") - (a.guide.id === "ai-start"));
    const fl = results.find(r => r.guide.id === "free-learning");
    if (fl) stage1.push(fl);

    const stages = [
      { id: "s1", title: "מתחילים כאן", subtitle: "הבסיס שהכי חשוב לתפקיד שלכם", items: stage1 },
      { id: "s2", title: "שלב 2", subtitle: "מעמיקים ומתרחבים", items: stage2 },
      { id: "bonus", title: "בונוס", subtitle: "כישורים שיבדלו אתכם מהמתחרים", items: bonus }
    ].filter(s => s.items.length);

    const totalHours = results.reduce((sum, r) => sum + r.guide.hours, 0);
    const perWeek = parseInt(answers.hours, 10) || 4;
    const weeks = Math.max(1, Math.ceil(totalHours / perWeek));

    return { stages, totalHours, weeks, adFound: [...adFound], role };
  }

  /** סידור הקישורים במדריך לפי העדפות */
  function sortLinks(links, answers) {
    const fmt = answers && answers.format;
    const he = answers && answers.lang === "he";
    const rank = (l) => {
      let r = 0;
      const isHe = ["course-he", "youtube-he", "article-he"].includes(l.type);
      const isVideo = l.type.startsWith("youtube");
      if (he) r += isHe ? 0 : 10;
      if (fmt === "video") r += isVideo ? 0 : 3;
      if (fmt === "reading") r += isVideo ? 3 : 0;
      if (l.type === "course-he") r -= 1;
      return r;
    };
    return links.map((l, i) => ({ l, i })).sort((a, b) => rank(a.l) - rank(b.l) || a.i - b.i).map(x => x.l);
  }

  /** פרומפט אישי להעתקה לכלי AI */
  function buildPrompt(answers, path) {
    const role = path.role ? path.role.title : "לא ציינתי";
    const yearsOpt = window.QUESTIONS.find(q => q.id === "years").options.find(o => o.value === answers.years);
    const hoursOpt = window.QUESTIONS.find(q => q.id === "hours").options.find(o => o.value === answers.hours);
    const ratingQ = window.QUESTIONS.find(q => q.type === "rating");
    const lvl = Object.fromEntries(ratingQ.levels.map(l => [l.value, l.label]));
    const skillsTxt = ratingQ.tools
      .filter(t => answers.skills && answers.skills[t.id])
      .map(t => `- ${t.label.replace(/^\S+\s/, "")}: ${lvl[answers.skills[t.id]]}`)
      .join("\n");
    const pathTxt = path.stages.map(s => `${s.title}:\n` + s.items.map(i => `- ${i.guide.title}`).join("\n")).join("\n");

    return `אני מחפש/ת עבודה בתחום: ${role}.
ניסיון מקצועי: ${yearsOpt ? yearsOpt.label : "לא ציינתי"}.
זמן ללמידה: ${hoursOpt ? hoursOpt.label : "לא ציינתי"} בשבוע.

ההיכרות שלי עם כלים דיגיטליים:
${skillsTxt || "- לא ציינתי"}
${answers.ad && answers.ad.trim() ? `\nמודעת הדרושים שמעניינת אותי:\n"""\n${answers.ad.trim()}\n"""\n` : ""}
אתר "הגשר" הציע לי את מסלול הלימוד הזה:
${pathTxt}

בבקשה:
1. תבנה לי תוכנית לימוד שבועית מפורטת לפי הזמן שיש לי (מה לעשות בכל שבוע).
2. תציע לכל שבוע משימה מעשית אחת שקשורה לעבודה ב${role}, כדי שאוכל להראות אותה בראיון.
3. תגיד לי איך להציג את הניסיון שלי + הכישורים החדשים בקורות החיים ובלינקדאין.
4. אם חסר לך מידע עליי – תשאל אותי לפני שאתה עונה.
תכתוב בעברית פשוטה ומעודדת.`;
  }

  window.Matcher = { normalize, hasKeyword, adHits, buildPath, sortLinks, buildPrompt };
})();
