/* =========================================================
   גשרון – צ'אט-בוט לפי חוקים קבועים (בלי שרת ובלי AI)
   ========================================================= */
(function () {
  const $toggle = document.getElementById("bot-toggle");
  const $panel = document.getElementById("bot-panel");
  const $log = document.getElementById("bot-log");
  const $quick = document.getElementById("bot-quick");
  const $form = document.getElementById("bot-form");
  const $input = document.getElementById("bot-input");
  const norm = (t) => window.Matcher.normalize(t);
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /** ממיר [טקסט](קישור) לקישור – רק קישורים פנימיים (#/) או https */
  function richText(s) {
    return esc(s).replace(/\[([^\]]+)\]\(((?:#\/|https:\/\/)[^)\s]*)\)/g, (_, t, u) =>
      `<a href="${u}"${u.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`);
  }

  function addMsg(text, who) {
    const div = document.createElement("div");
    div.className = "msg " + who;
    if (who === "bot") div.innerHTML = richText(text);
    else div.textContent = text;
    $log.appendChild(div);
    $log.scrollTop = $log.scrollHeight;
  }

  function setQuick(list) {
    $quick.innerHTML = "";
    (list || []).forEach(q => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = q;
      b.onclick = () => ask(q);
      $quick.appendChild(b);
    });
  }

  /** תשובה ל"מה ללמוד קודם" – לפי המסלול השמור */
  function firstAnswer() {
    const st = window.GesherState;
    if (!st || !st.answers) {
      return "עוד לא מילאתם שאלון, אז ההמלצה הכללית שלי: להתחיל ב[מתחילים עם בינה מלאכותית](#/guide/ai-start) – זה הבסיס לכל השאר. ואם תמלאו את [השאלון](#/quiz) (3 דקות), אבנה לכם סדר אישי.";
    }
    const path = window.Matcher.buildPath(st.answers);
    const next = path.stages.flatMap(s => s.items).find(i => !st.done.has(i.guide.id));
    if (!next) return "סיימתם את כל המסלול! 🎉 אפשר לחזור ל[ספריית המדריכים](#/guides) ולבחור משהו מתקדם, או לעדכן את [השאלון](#/quiz) לתפקיד נוסף.";
    return `לפי המסלול שלכם, הצעד הבא הוא: [${next.guide.title}](#/guide/${next.guide.id}) ${next.guide.icon} – בערך ${next.guide.hours} שעות. ${next.reasons[0] ? "(" + next.reasons[0] + ")" : ""}`;
  }

  /** מציאת מדריך לפי מילה בשאלה */
  function findGuides(text) {
    const n = norm(text);
    return window.GUIDES
      .map(g => ({ g, hits: window.Matcher.adHits(g, n).length + (n.includes(norm(g.title).trim()) ? 3 : 0) }))
      .filter(x => x.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 3)
      .map(x => x.g);
  }

  function respond(text) {
    const sc = window.BOT_SHORTCUTS[text];
    if (sc) { addMsg(sc.answer, "bot"); location.hash = sc.nav; setQuick(["מה ללמוד קודם?"]); return; }

    const n = norm(text);
    // ניקוד כוונות: כמה מילות מפתח הופיעו (ביטויים ארוכים שווים יותר)
    let best = null, bestScore = 0;
    for (const it of window.BOT_INTENTS) {
      let s = 0;
      for (const k of it.keywords) if (window.Matcher.hasKeyword(n, k)) s += k.includes(" ") ? 2 : 1;
      if (s > 0 && it.boost) s += it.boost; // כוונות רגישות (בטיחות) גוברות
      if (s > bestScore) { best = it; bestScore = s; }
    }

    // שאלה שמזכירה כלי ספציפי (אקסל, קנבה...) – עדיף להפנות למדריך
    const gs = findGuides(text);
    const generic = !best || ["hello", "job-ad", "how-site", "thanks"].includes(best.id);
    if (gs.length && generic) {
      addMsg(`מצאתי מדריכים שמתאימים לשאלה שלכם:\n` + gs.map(g => `${g.icon} [${g.title}](#/guide/${g.id})`).join("\n"), "bot");
      setQuick(["מה ללמוד קודם?", "איפה לומדים בחינם?"]);
      return;
    }

    if (best) {
      addMsg(best.action === "first" ? firstAnswer() : best.answer, "bot");
      setQuick(best.quick);
      return;
    }

    addMsg("לא בטוח שהבנתי 🤔 אני עוזר פשוט שמכיר את האתר. נסו לשאול על אחד הנושאים למטה – או העתיקו את השאלה לכלי AI כמו [Claude](https://claude.ai) לתשובה מלאה.", "bot");
    setQuick(["מה ללמוד קודם?", "מה זה AI?", "איפה לומדים בחינם?", "איך משתמשים באתר?"]);
  }

  function ask(text) {
    if (!text.trim()) return;
    addMsg(text, "user");
    setTimeout(() => respond(text), 350);
  }

  function open(v) {
    $panel.hidden = !v;
    $toggle.setAttribute("aria-expanded", String(v));
    if (v) {
      if (!$log.children.length) {
        addMsg("שלום! 👋 אני גשרון, העוזר של האתר. במה אפשר לעזור?", "bot");
        setQuick(["מה ללמוד קודם?", "מה זה AI?", "מה זה Claude?", "איפה לומדים בחינם?", "אני לא טכנולוגי/ת"]);
      }
      setTimeout(() => $input.focus(), 50);
    }
  }

  $toggle.addEventListener("click", () => open($panel.hidden));
  document.getElementById("bot-close").addEventListener("click", () => { open(false); $toggle.focus(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$panel.hidden) { open(false); $toggle.focus(); } });
  $form.addEventListener("submit", (e) => { e.preventDefault(); const t = $input.value; $input.value = ""; ask(t); });
  // קישור פנימי מתוך הצ'אט – לסגור בנייד כדי לראות את הדף
  $log.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a && a.getAttribute("href").startsWith("#/") && window.innerWidth < 800) open(false); });
})();
