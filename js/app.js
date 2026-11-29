/* =========================================================
   הגשר – האפליקציה: ניתוב, מסכים, שמירה מקומית
   ========================================================= */
(function () {
  const $main = document.getElementById("main");
  const KEY_ANS = "gesher_answers_v1";
  const KEY_DONE = "gesher_done_v1";

  /* ---------- עזרים ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* מצב פרטי */ } };
  const guideById = (id) => window.GUIDES.find(g => g.id === id);

  const state = {
    answers: load(KEY_ANS, null),
    done: new Set(load(KEY_DONE, [])),
    quizStep: 0,
    draft: null
  };
  window.GesherState = state; // לשימוש הצ'אט-בוט

  function setDone(id, val) {
    val ? state.done.add(id) : state.done.delete(id);
    save(KEY_DONE, [...state.done]);
  }

  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }
  window.gesherToast = toast;

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove();
    }
    toast("✓ הועתק! עכשיו הדביקו בכלי ה-AI (Ctrl+V)");
  }

  const LINK_META = {
    "official": { icon: "🏛️", tags: [["official", "רשמי"]] },
    "course-he": { icon: "🎓", tags: [["he", "עברית"], ["official", "קורס"]] },
    "youtube-he": { icon: "▶️", tags: [["he", "עברית"], ["video", "וידאו"]] },
    "youtube-en": { icon: "▶️", tags: [["", "אנגלית"], ["video", "וידאו"]] },
    "article-he": { icon: "📄", tags: [["he", "עברית"], ["", "מדריך כתוב"]] },
    "tool": { icon: "🧰", tags: [["", "כניסה לכלי"]] }
  };

  function linkHTML(l) {
    const m = LINK_META[l.type] || LINK_META.official;
    const tags = [...m.tags];
    if (l.free === true) tags.push(["free", "חינם"]);
    else if (l.free === "partial") tags.push(["free", "יש מסלול חינמי"]);
    else if (l.free === false) tags.push(["paid", "בתשלום"]);
    return `<li><a class="link-item" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">
      <span class="l-icon" aria-hidden="true">${m.icon}</span>
      <span class="l-main"><span class="l-title">${esc(l.title)}</span><span class="l-note">${esc(l.note || "")}</span></span>
      <span class="link-tags">${tags.map(([c, t]) => `<span class="ltag ${c}">${esc(t)}</span>`).join("")}</span>
    </a></li>`;
  }

  const levelTag = (lvl) => `<span class="tag lvl-${lvl}">${esc(window.LEVELS[lvl])}</span>`;

  /* ---------- ניתוב ---------- */
  const routes = {
    "": renderHome,
    "quiz": renderQuiz,
    "path": renderPath,
    "guides": renderGuides,
    "guide": renderGuide,
    "about": renderAbout
  };

  function router() {
    const hash = location.hash.replace(/^#\/?/, "");
    const [name, param] = hash.split("/");
    const fn = routes[name] || renderHome;
    fn(param ? decodeURIComponent(param) : undefined);
    document.querySelectorAll("[data-nav]").forEach(a => {
      const nav = a.dataset.nav;
      a.classList.toggle("active", (nav === "home" && !name) || nav === name || (nav === "guides" && name === "guide"));
    });
    document.getElementById("main-nav").classList.remove("open");
    document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
    window.scrollTo(0, 0);
    $main.focus({ preventScroll: true });
  }

  /* ---------- דף הבית ---------- */
  function renderHome() {
    document.title = "הגשר – מסלול אישי לכישורים דיגיטליים";
    const hasPath = !!state.answers;
    $main.innerHTML = `
      <section class="hero">
        <h1>הניסיון שלכם שווה הרבה.<br>בואו נוסיף לו את הכלים של היום.</h1>
        <p>עונים על שאלון קצר (או מדביקים מודעת דרושים) – ומקבלים <strong>מסלול לימוד אישי</strong>: אילו כישורים דיגיטליים לחזק, מדריכים כתובים בשפה פשוטה, וקישורים לקורסים חינמיים ולסרטונים בעברית.</p>
        <div class="btn-row">
          <a class="btn big" href="#/quiz">${hasPath ? "לשאלון מחדש" : "מתחילים – 3 דקות"} ←</a>
          ${hasPath ? `<a class="btn big secondary" href="#/path">למסלול שלי</a>` : `<a class="btn big secondary" href="#/guides">רק להציץ במדריכים</a>`}
        </div>
      </section>

      <h2>איך זה עובד?</h2>
      <div class="steps-strip">
        <div class="step-box"><span class="num">1</span><h3>מספרים על עצמכם</h3><p>תחום, ניסיון, ואילו כלים אתם כבר מכירים.</p></div>
        <div class="step-box"><span class="num">2</span><h3>מדביקים מודעה</h3><p>המערכת מזהה אילו כלים דורשים במשרה שמעניינת אתכם.</p></div>
        <div class="step-box"><span class="num">3</span><h3>מקבלים מסלול</h3><p>שלבים מסודרים, הערכת זמן, ולמה כל כישור חשוב לכם.</p></div>
        <div class="step-box"><span class="num">4</span><h3>לומדים ומסמנים</h3><p>מדריכים וקישורים נבחרים, ומעקב התקדמות.</p></div>
      </div>

      <h2>למה זה חשוב עכשיו?</h2>
      <div class="grid grid-2">
        ${window.STATS.map(s => `<div class="card stat"><span class="big-num">${esc(s.big)}</span><p>${esc(s.text)}</p><a class="src" href="${esc(s.url)}" target="_blank" rel="noopener">מקור: ${esc(s.source)}</a></div>`).join("")}
      </div>

      <h2 style="margin-top:2.5rem">${window.GUIDES.length} מדריכים, ב-${window.CATEGORIES.length} תחומים</h2>
      <div class="grid grid-3">
        ${window.CATEGORIES.map(c => {
          const n = window.GUIDES.filter(g => g.category === c.id);
          return `<a class="card guide-card" href="#/guides/${c.id}"><span class="g-icon">${c.icon}</span><h3>${esc(c.title)}</h3><p>${n.map(g => esc(g.title)).slice(0, 4).join(" · ")}${n.length > 4 ? " ועוד" : ""}</p></a>`;
        }).join("")}
      </div>
    `;
  }

  /* ---------- השאלון ---------- */
  function renderQuiz() {
    document.title = "השאלון – הגשר";
    if (!state.draft) state.draft = state.answers ? JSON.parse(JSON.stringify(state.answers)) : { skills: {} };
    const qs = window.QUESTIONS;
    const step = Math.min(state.quizStep, qs.length - 1);
    const q = qs[step];
    const d = state.draft;
    const pct = Math.round((step / qs.length) * 100);

    let body = "";
    if (q.type === "single") {
      body = `<div class="options" role="radiogroup" aria-label="${esc(q.title)}">
        ${q.options.map(o => `<label class="option ${d[q.id] === o.value ? "selected" : ""}">
          <input type="radio" name="${q.id}" value="${esc(o.value)}" ${d[q.id] === o.value ? "checked" : ""}>
          <span class="opt-icon" aria-hidden="true">${o.icon || ""}</span><span>${esc(o.label)}</span></label>`).join("")}
      </div>`;
    } else if (q.type === "rating") {
      body = `<table class="rating-table"><tbody>
        ${q.tools.map(t => `<tr class="rating-row"><td>${esc(t.label)}</td><td><div class="seg" role="radiogroup" aria-label="${esc(t.label)}">
          ${q.levels.map(l => `<label class="${d.skills[t.id] === l.value ? "selected" : ""}"><input type="radio" name="sk-${t.id}" value="${l.value}" ${d.skills[t.id] === l.value ? "checked" : ""}>${esc(l.label)}</label>`).join("")}
        </div></td></tr>`).join("")}
      </tbody></table>`;
    } else if (q.type === "text") {
      body = `<label for="q-ad" class="sr-only">${esc(q.title)}</label>
        <textarea id="q-ad" placeholder="${esc(q.placeholder)}">${esc(d.ad || "")}</textarea>
        <p class="muted" id="ad-live"></p>`;
    }

    const isLast = step === qs.length - 1;
    $main.innerHTML = `
      <div class="quiz-wrap">
        <p class="muted">שאלה ${step + 1} מתוך ${qs.length}</p>
        <div class="progress" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <div class="card">
          <h1 class="q-title">${esc(q.title)}</h1>
          <p class="q-help">${esc(q.help)}</p>
          ${body}
          <p class="notice" id="q-error" hidden>נא לבחור תשובה כדי להמשיך 🙂</p>
          <div class="quiz-nav">
            ${step > 0 ? `<button class="btn secondary" id="q-back">→ הקודם</button>` : `<span></span>`}
            <div style="display:flex;gap:.5rem;flex-wrap:wrap">
              ${q.type === "text" || q.type === "rating" ? `<button class="btn ghost" id="q-skip">דלג</button>` : ""}
              <button class="btn" id="q-next">${isLast ? "✨ בנו לי מסלול" : "הבא ←"}</button>
            </div>
          </div>
        </div>
      </div>`;

    // אירועים
    $main.querySelectorAll(".option input").forEach(inp => inp.addEventListener("change", () => {
      d[q.id] = inp.value;
      $main.querySelectorAll(".option").forEach(o => o.classList.toggle("selected", o.contains(inp)));
      // מעבר אוטומטי קצר בשאלות של בחירה אחת
      setTimeout(next, 250);
    }));
    $main.querySelectorAll(".seg input").forEach(inp => inp.addEventListener("change", () => {
      const tool = inp.name.replace("sk-", "");
      d.skills[tool] = inp.value;
      inp.closest(".seg").querySelectorAll("label").forEach(l => l.classList.toggle("selected", l.contains(inp)));
    }));
    const ta = document.getElementById("q-ad");
    if (ta) {
      const live = () => {
        d.ad = ta.value;
        const norm = window.Matcher.normalize(ta.value);
        const found = window.GUIDES.filter(g => window.Matcher.adHits(g, norm).length).map(g => g.title);
        document.getElementById("ad-live").textContent = ta.value.trim()
          ? (found.length ? `🔎 זיהינו במודעה כישורים שקשורים ל: ${found.join(" · ")}` : "עוד לא זיהינו כלים מוכרים – זה בסדר, אפשר להמשיך.")
          : "";
      };
      ta.addEventListener("input", live); live();
    }
    const back = document.getElementById("q-back");
    if (back) back.onclick = () => { state.quizStep--; renderQuiz(); };
    const skip = document.getElementById("q-skip");
    if (skip) skip.onclick = () => next(true);
    document.getElementById("q-next").onclick = () => next();

    function next(skipped) {
      if (!skipped && q.type === "single" && !d[q.id]) {
        document.getElementById("q-error").hidden = false; return;
      }
      if (isLast) return finish();
      state.quizStep++;
      renderQuiz();
      window.scrollTo(0, 0);
    }
  }

  function finish() {
    state.answers = state.draft;
    state.draft = null;
    state.quizStep = 0;
    save(KEY_ANS, state.answers);
    location.hash = "#/path";
  }

  /* ---------- המסלול ---------- */
  function renderPath() {
    document.title = "המסלול שלי – הגשר";
    if (!state.answers) {
      $main.innerHTML = `<div class="card" style="max-width:640px;margin:auto;text-align:center">
        <h1>עוד אין לכם מסלול</h1><p>ענו על שאלון קצר ונבנה לכם מסלול אישי.</p>
        <a class="btn big" href="#/quiz">לשאלון ←</a></div>`;
      return;
    }
    const a = state.answers;
    const path = window.Matcher.buildPath(a);
    const all = path.stages.flatMap(s => s.items);
    const doneCount = all.filter(i => state.done.has(i.guide.id)).length;
    const pct = all.length ? Math.round(doneCount / all.length * 100) : 0;
    const perWeek = window.QUESTIONS.find(q => q.id === "hours").options.find(o => o.value === a.hours);

    $main.innerHTML = `
      <div class="card path-summary">
        <div>
          <h1>המסלול האישי שלכם ${path.role ? `<span class="muted" style="font-size:1rem">· ${esc(path.role.icon)} ${esc(path.role.title)}</span>` : ""}</h1>
          <p>${all.length} מדריכים · כ-${path.totalHours} שעות למידה · ${perWeek ? `בקצב של ${esc(perWeek.label)} בשבוע – בערך <strong>${path.weeks} שבועות</strong>` : ""}</p>
          ${path.adFound.length ? `<p>🔎 מהמודעה זיהינו: <strong>${path.adFound.map(esc).join(", ")}</strong></p>` : ""}
          <div class="big-progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="התקדמות במסלול"><span style="width:${pct}%"></span></div>
          <p class="muted" style="margin-top:.4rem">השלמתם ${doneCount} מתוך ${all.length} (${pct}%)${pct === 100 ? " 🎉 כל הכבוד!" : ""}</p>
        </div>
      </div>

      <div class="btn-row">
        <button class="btn" id="copy-prompt">🤖 העתק פרומפט אישי ל-AI</button>
        <button class="btn secondary" onclick="window.print()">🖨️ הדפס / שמור PDF</button>
        <a class="btn secondary" href="#/quiz">✏️ עדכון תשובות</a>
        <button class="btn ghost" id="reset">התחל מחדש</button>
      </div>
      <details class="card no-print" style="margin-bottom:1rem">
        <summary><strong>מה עושים עם הפרומפט?</strong></summary>
        <p style="margin-top:.6rem">הכפתור מעתיק טקסט מוכן שמתאר אתכם ואת המסלול. פתחו את <a href="https://claude.ai" target="_blank" rel="noopener">Claude</a>, <a href="https://chatgpt.com" target="_blank" rel="noopener">ChatGPT</a> או <a href="https://gemini.google.com" target="_blank" rel="noopener">Gemini</a>, הדביקו (Ctrl+V) – ותקבלו תוכנית שבועית מפורטת ומשימות מעשיות. כך האתר והבינה המלאכותית עובדים יחד.</p>
      </details>

      ${path.stages.map((s, si) => `
        <section class="stage">
          <div class="stage-head"><span class="stage-badge">${si + 1}</span><div><h2 style="margin:0">${esc(s.title)}</h2><span class="muted">${esc(s.subtitle)}</span></div></div>
          <div class="grid">
            ${s.items.map(i => pathCardHTML(i)).join("")}
          </div>
        </section>`).join("")}

      <p class="notice" style="margin-top:2rem">💡 לא חייבים ללכת לפי הסדר. אם משהו מעניין אתכם יותר – התחילו ממנו. העיקר להתחיל.</p>
    `;

    $main.querySelectorAll(".done-check input").forEach(cb => cb.addEventListener("change", () => {
      setDone(cb.dataset.id, cb.checked);
      if (cb.checked) toast("✓ כל הכבוד! עוד צעד קדימה");
      renderPath();
    }));
    document.getElementById("copy-prompt").onclick = () => copyText(window.Matcher.buildPrompt(a, path));
    document.getElementById("reset").onclick = () => {
      if (!confirm("למחוק את התשובות ואת ההתקדמות ולהתחיל מחדש?")) return;
      state.answers = null; state.done.clear();
      localStorage.removeItem(KEY_ANS); localStorage.removeItem(KEY_DONE);
      location.hash = "#/quiz";
    };
  }

  function pathCardHTML(i) {
    const g = i.guide;
    const done = state.done.has(g.id);
    const top = window.Matcher.sortLinks(g.links, state.answers).slice(0, 2);
    return `<article class="card path-card ${done ? "done" : ""}">
      <span class="g-icon" aria-hidden="true">${g.icon}</span>
      <div>
        <h3><a href="#/guide/${g.id}">${esc(g.title)}</a></h3>
        <div class="meta"><span>⏱️ כ-${g.hours} שעות</span>${levelTag(g.level)}<span>🔗 ${g.links.length} קישורים</span></div>
        <div>${i.reasons.map(r => `<span class="reason">${esc(r)}</span>`).join("")}</div>
        <p style="margin:.5rem 0">${esc(g.short)}</p>
        <p class="muted" style="margin:0">להתחלה מהירה: ${top.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title)}</a>`).join(" · ")}</p>
        <a class="btn secondary" style="margin-top:.8rem" href="#/guide/${g.id}">למדריך המלא ←</a>
      </div>
      <label class="done-check"><input type="checkbox" data-id="${g.id}" ${done ? "checked" : ""}> למדתי</label>
    </article>`;
  }

  /* ---------- ספריית המדריכים ---------- */
  function renderGuides(catParam) {
    document.title = "כל המדריכים – הגשר";
    $main.innerHTML = `
      <h1>ספריית המדריכים</h1>
      <p>${window.GUIDES.length} מדריכים כתובים בשפה פשוטה, ולכל אחד קישורים נבחרים: קורסים חינמיים, סרטונים בעברית ומקורות רשמיים.</p>
      <div class="filters">
        <div><label for="f-q" class="sr-only">חיפוש</label><input type="search" id="f-q" placeholder="🔎 חיפוש: אקסל, וידאו, לינקדאין..."></div>
        <div><label for="f-cat" class="sr-only">תחום</label><select id="f-cat"><option value="">כל התחומים</option>${window.CATEGORIES.map(c => `<option value="${c.id}">${c.icon} ${esc(c.title)}</option>`).join("")}</select></div>
        <div><label for="f-lvl" class="sr-only">רמה</label><select id="f-lvl"><option value="">כל הרמות</option>${Object.entries(window.LEVELS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}</select></div>
      </div>
      <div id="g-list"></div>`;
    const draw = () => {
      const q = window.Matcher.normalize(document.getElementById("f-q").value).trim();
      const cat = document.getElementById("f-cat").value;
      const lvl = document.getElementById("f-lvl").value;
      const match = (g) => (!cat || g.category === cat) && (!lvl || String(g.level) === lvl) &&
        (!q || window.Matcher.normalize(g.title + " " + g.short + " " + g.keywords.join(" ")).includes(q));
      const html = window.CATEGORIES.map(c => {
        const gs = window.GUIDES.filter(g => g.category === c.id && match(g));
        if (!gs.length) return "";
        return `<h2 class="cat-title">${c.icon} ${esc(c.title)}</h2><div class="grid grid-3">${gs.map(g => `
          <a class="card guide-card" href="#/guide/${g.id}">
            <span class="g-icon" aria-hidden="true">${g.icon}</span>
            <h3>${esc(g.title)}</h3>
            <p>${esc(g.short)}</p>
            <div class="meta">${levelTag(g.level)}<span>⏱️ ${g.hours} ש'</span><span>🔗 ${g.links.length}</span>${state.done.has(g.id) ? `<span class="tag done">✓ למדתי</span>` : ""}</div>
          </a>`).join("")}</div>`;
      }).join("");
      document.getElementById("g-list").innerHTML = html || `<p class="notice">לא מצאנו מדריך כזה. נסו מילה אחרת, או שאלו את העוזר 💬</p>`;
    };
    ["f-q", "f-cat", "f-lvl"].forEach(id => document.getElementById(id).addEventListener("input", draw));
    if (catParam && window.CATEGORIES.some(c => c.id === catParam)) document.getElementById("f-cat").value = catParam;
    draw();
  }

  /* ---------- דף מדריך ---------- */
  function renderGuide(id) {
    const g = guideById(id);
    if (!g) { $main.innerHTML = `<p class="notice">המדריך לא נמצא. <a href="#/guides">לכל המדריכים</a></p>`; return; }
    document.title = g.title + " – הגשר";
    const cat = window.CATEGORIES.find(c => c.id === g.category);
    const done = state.done.has(g.id);
    const links = window.Matcher.sortLinks(g.links, state.answers);
    const inPath = state.answers && window.Matcher.buildPath(state.answers).stages.some(s => s.items.some(i => i.guide.id === g.id));

    $main.innerHTML = `
      <article class="guide-page">
        <p class="muted no-print"><a href="#/guides">כל המדריכים</a> › ${cat.icon} ${esc(cat.title)}</p>
        <div class="guide-head">
          <span class="g-icon" aria-hidden="true">${g.icon}</span>
          <div><h1>${esc(g.title)}</h1>
          <div class="meta">${levelTag(g.level)}<span>⏱️ כ-${g.hours} שעות</span><span>🔗 ${g.links.length} קישורים</span>${inPath ? `<span class="tag">⭐ במסלול שלכם</span>` : ""}</div></div>
        </div>

        <section class="guide-section card">
          <h2>💡 למה זה חשוב לכם?</h2>
          <p>${esc(g.why)}</p>
          <p class="muted" style="margin:0"><strong>מה צריך:</strong> ${esc(g.needs)}</p>
        </section>

        <section class="guide-section">
          <h2>🪜 צעד אחר צעד</h2>
          <ol class="steps">${g.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
        </section>

        <section class="guide-section exercise">
          <h2>🏋️ תרגיל מעולם העבודה</h2>
          <p>${esc(g.exercise.text)}</p>
          ${g.exercise.prompt ? `<p style="margin-bottom:.2rem"><strong>פרומפט מוכן להעתקה:</strong></p><div class="prompt-box"><button class="copy-btn" data-copy>העתק</button><span>${esc(g.exercise.prompt)}</span></div><p class="muted">החליפו את מה שבסוגריים המרובעים [ ] בפרטים שלכם.</p>` : ""}
        </section>

        <div class="grid grid-2">
          <section class="card"><h2>⚠️ טעויות נפוצות</h2><ul class="clean">${g.mistakes.map(m => `<li>${esc(m)}</li>`).join("")}</ul></section>
          <section class="card"><h2>✨ טיפים</h2><ul class="clean">${g.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>
        </div>

        <section class="guide-section">
          <h2>🔗 איפה ללמוד עוד</h2>
          ${state.answers ? `<p class="muted">הקישורים מסודרים לפי ההעדפות שלכם (${state.answers.lang === "he" ? "עברית קודם" : "כל השפות"}${state.answers.format === "video" ? ", סרטונים קודם" : state.answers.format === "reading" ? ", קריאה קודם" : ""}).</p>` : ""}
          <ul class="links-list">${links.map(linkHTML).join("")}</ul>
        </section>

        <div class="btn-row">
          <label class="btn ${done ? "" : "secondary"}" style="cursor:pointer"><input type="checkbox" id="g-done" ${done ? "checked" : ""} style="width:22px;height:22px;accent-color:#fff"> ${done ? "✓ סימנתי שלמדתי" : "סימנתי שלמדתי"}</label>
          <button class="btn secondary" onclick="window.print()">🖨️ הדפס</button>
          ${state.answers ? `<a class="btn ghost" href="#/path">→ חזרה למסלול</a>` : `<a class="btn ghost" href="#/quiz">בנו לי מסלול אישי ←</a>`}
        </div>
      </article>`;

    document.getElementById("g-done").addEventListener("change", (e) => {
      setDone(g.id, e.target.checked);
      if (e.target.checked) toast("✓ כל הכבוד!");
      renderGuide(id);
    });
    const cb = $main.querySelector("[data-copy]");
    if (cb) cb.onclick = () => copyText(g.exercise.prompt);
  }

  /* ---------- על הפרויקט ---------- */
  function renderAbout() {
    document.title = "על הפרויקט – הגשר";
    const linkCount = window.GUIDES.reduce((s, g) => s + g.links.length, 0);
    const heCount = window.GUIDES.reduce((s, g) => s + g.links.filter(l => l.type.endsWith("-he")).length, 0);
    $main.innerHTML = `
      <div style="max-width:860px;margin:auto">
        <h1>על הפרויקט</h1>
        <section class="about-block card">
          <h2>🎯 הבעיה</h2>
          <p>שוק העבודה משתנה מהר. אנשים בני 40–50 ומעלה שאיבדו את מקום עבודתם מביאים איתם ניסיון רב, ידע ויכולות – אבל לעיתים חסרה להם שליטה בכלים הדיגיטליים שנדרשים היום, גם בתחום שבו עבדו שנים. לא תמיד ברור להם <strong>אילו</strong> כישורים להשלים, <strong>מאיפה</strong> להתחיל, ואיך לתרגם את הלמידה לשימוש מעשי בעבודה.</p>
        </section>
        <section class="about-block card">
          <h2>🌉 הפתרון</h2>
          <p>"הגשר" הוא ממשק מותאם אישית: במקום קורס טכנולוגי כללי, הוא בונה לכל אדם מסלול לפי <strong>התפקיד שהוא מחפש</strong>, <strong>הכלים שהוא כבר מכיר</strong> ו<strong>הדרישות שמופיעות במודעות הדרושים</strong>. כל כישור מגיע עם מדריך כתוב בשפה פשוטה, תרגיל מעולם העבודה וקישורים נבחרים ללמידה – רובם חינמיים ובעברית.</p>
          <ul class="clean">
            <li><strong>${window.GUIDES.length}</strong> מדריכים כתובים ב-${window.CATEGORIES.length} תחומים</li>
            <li><strong>${linkCount}</strong> קישורים שנבדקו, מתוכם <strong>${heCount}</strong> בעברית</li>
            <li>התאמה לפי <strong>${window.ROLES.length}</strong> תחומי עבודה ו-${window.QUESTIONS.find(q => q.type === "rating").tools.length} כלים מרכזיים</li>
            <li>זיהוי אוטומטי של כלים מתוך טקסט של מודעת דרושים (בעברית ובאנגלית)</li>
            <li>פרומפט אישי להמשך ייעוץ עם כלי AI (Claude, ChatGPT, Gemini)</li>
            <li>עוזר וירטואלי (צ'אט-בוט) שעונה על שאלות נפוצות</li>
          </ul>
        </section>
        <section class="about-block card">
          <h2>⚙️ איך זה עובד טכנית?</h2>
          <p>האתר הוא אתר סטטי (HTML, CSS ו-JavaScript) שמתארח ב-GitHub Pages, בלי שרת ובלי מסד נתונים. ההתאמה נעשית לפי חוקים קבועים:</p>
          <ol class="clean">
            <li>לכל תחום עבודה יש "משקל" לכל מדריך (0–3).</li>
            <li>מילות מפתח מהמודעה (למשל "אקסל", "pivot", "CRM") מוסיפות 3 נקודות למדריך המתאים.</li>
            <li>כלי שהמשתמש "שולט" בו יוצא מהמסלול; כלי שהוא "לא מכיר" מקבל עדיפות.</li>
            <li>המדריכים ממוינים לשלבים לפי ניקוד ורמת קושי, עם הערכת זמן לפי השעות הפנויות.</li>
          </ol>
          <p>ההתקדמות נשמרת רק בדפדפן של המשתמש (localStorage) – שום מידע אישי לא נשלח לשום מקום.</p>
        </section>
        <section class="about-block card">
          <h2>📚 מקורות לנתוני הרקע</h2>
          <ul class="sources">${window.STATS.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.source)}</a> – ${esc(s.text)}</li>`).join("")}</ul>
        </section>
      </div>`;
  }

  /* ---------- תפריט נייד ---------- */
  document.querySelector(".menu-toggle").addEventListener("click", (e) => {
    const nav = document.getElementById("main-nav");
    const open = nav.classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", String(open));
  });

  window.addEventListener("hashchange", router);
  router();
})();
