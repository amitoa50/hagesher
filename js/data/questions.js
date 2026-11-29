/* השאלון. type: single | rating | text
   בשאלת rating – כל כלי משפיע על מדריכים:
   primary – "שולט" מוציא אותם מהמסלול; "לא מכיר" מוסיף 1; "בסיסי" מוריד 1
   secondary – "שולט" מוריד 1 */
window.QUESTIONS = [
  {
    id: "role", type: "single",
    title: "באיזה תחום אתם מחפשים עבודה?",
    help: "בחרו את התחום הקרוב ביותר. אפשר לשנות אחר כך.",
    options: window.ROLES.map(r => ({ value: r.id, label: r.title, icon: r.icon }))
  },
  {
    id: "years", type: "single",
    title: "כמה שנות ניסיון מקצועי יש לכם?",
    help: "הניסיון שלכם הוא נכס. נשתמש בזה כדי לנסח לכם המלצות.",
    options: [
      { value: "0-10", label: "עד 10 שנים", icon: "🌱" },
      { value: "10-20", label: "10–20 שנים", icon: "🌿" },
      { value: "20-30", label: "20–30 שנים", icon: "🌳" },
      { value: "30+", label: "יותר מ-30 שנים", icon: "🏔️" }
    ]
  },
  {
    id: "skills", type: "rating",
    title: "עד כמה אתם מכירים את הכלים האלה?",
    help: "תשובה כנה עוזרת לבנות מסלול שלא יבזבז לכם זמן על מה שאתם כבר יודעים.",
    levels: [
      { value: "none", label: "לא מכיר/ה" },
      { value: "basic", label: "בסיסי" },
      { value: "master", label: "שולט/ת" }
    ],
    tools: [
      { id: "ai", label: "🤖 צ'אט בינה מלאכותית – Claude / ChatGPT", primary: ["ai-start", "prompts"], secondary: ["claude"] },
      { id: "excel", label: "📗 אקסל", primary: ["excel-basics"], secondary: ["excel-ai"] },
      { id: "cloud", label: "☁️ Google Drive / Sheets – עבודה בענן", primary: ["sheets-drive"], secondary: [] },
      { id: "word", label: "📝 Word ומסמכים", primary: ["word-docs"], secondary: [] },
      { id: "email", label: "📧 מייל ויומן – Outlook / Gmail", primary: ["email-calendar"], secondary: [] },
      { id: "zoom", label: "🎙️ זום / Teams", primary: ["meetings"], secondary: [] },
      { id: "design", label: "🎨 Canva ועיצוב", primary: ["canva"], secondary: ["presentations"] },
      { id: "video", label: "🎬 עריכת וידאו", primary: ["video-edit"], secondary: ["ai-video"] },
      { id: "linkedin", label: "🔗 לינקדאין", primary: ["linkedin"], secondary: [] }
    ]
  },
  {
    id: "hours", type: "single",
    title: "כמה שעות בשבוע תוכלו להקדיש ללמידה?",
    help: "גם שעתיים בשבוע זה מצוין. העיקר להתמיד.",
    options: [
      { value: "2", label: "עד שעתיים", icon: "☕" },
      { value: "4", label: "3–5 שעות", icon: "📅" },
      { value: "8", label: "6–10 שעות", icon: "💪" },
      { value: "12", label: "יותר מ-10 שעות", icon: "🚀" }
    ]
  },
  {
    id: "format", type: "single",
    title: "איך הכי נוח לכם ללמוד?",
    help: "נקדם בכל מדריך את הקישורים שמתאימים לכם.",
    options: [
      { value: "video", label: "סרטונים – לראות איך עושים", icon: "🎥" },
      { value: "reading", label: "קריאה – מדריכים כתובים וקורסים", icon: "📖" },
      { value: "both", label: "גם וגם", icon: "✨" }
    ]
  },
  {
    id: "lang", type: "single",
    title: "באיזו שפה?",
    help: "רוב המקורות שבחרנו בעברית. חלק מהמקורות הרשמיים באנגלית.",
    options: [
      { value: "he", label: "עברית בלבד, בבקשה", icon: "🇮🇱" },
      { value: "any", label: "גם אנגלית זה בסדר", icon: "🌍" }
    ]
  },
  {
    id: "ad", type: "text",
    title: "יש לכם מודעת דרושים שמעניינת אתכם?",
    help: "הדביקו כאן את הטקסט של המודעה (מאתר דרושים, לינקדאין או וואטסאפ). המערכת תזהה אילו כלים דורשים בה. זה לא חובה – אפשר לדלג.",
    placeholder: "לדוגמה: דרושה מנהלת משרד לחברה בתל אביב. דרישות: שליטה מלאה באקסל כולל טבלאות ציר, היכרות עם כלי AI, ניסיון בניהול יומנים..."
  }
];
