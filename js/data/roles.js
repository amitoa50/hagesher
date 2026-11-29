/* תפקידים ← משקל לכל מדריך (0–3). 3 = חיוני לתפקיד */
window.ROLES = [
  {
    id: "office", title: "מנהל/ת משרד ואדמיניסטרציה", icon: "🏢",
    weights: { "excel-basics": 3, "excel-ai": 3, "email-calendar": 3, "word-docs": 3, "sheets-drive": 2, "manage-ai": 2, "meetings": 2, "prompts": 2, "claude": 2, "linkedin": 2, "safety": 2, "automation": 1, "presentations": 1, "notebooklm": 1, "canva": 1 }
  },
  {
    id: "finance", title: "הנהלת חשבונות, שכר וכספים", icon: "🧾",
    weights: { "excel-basics": 3, "excel-ai": 3, "sheets-drive": 2, "automation": 2, "email-calendar": 2, "claude": 2, "prompts": 2, "safety": 2, "linkedin": 2, "notebooklm": 1, "word-docs": 1, "manage-ai": 1, "meetings": 1 }
  },
  {
    id: "sales", title: "שירות לקוחות ומכירות", icon: "🤝",
    weights: { "customer-service": 3, "linkedin": 3, "email-calendar": 2, "meetings": 2, "claude": 2, "prompts": 2, "excel-basics": 2, "presentations": 2, "canva": 1, "video-edit": 1, "manage-ai": 1, "automation": 1, "safety": 1 }
  },
  {
    id: "hr", title: "משאבי אנוש וגיוס", icon: "👥",
    weights: { "linkedin": 3, "email-calendar": 3, "meetings": 3, "word-docs": 2, "excel-basics": 2, "sheets-drive": 2, "claude": 2, "prompts": 2, "presentations": 2, "notebooklm": 2, "safety": 2, "ai-video": 1, "manage-ai": 1 }
  },
  {
    id: "marketing", title: "שיווק, תוכן ורשתות חברתיות", icon: "📣",
    weights: { "canva": 3, "video-edit": 3, "prompts": 3, "ai-video": 2, "presentations": 2, "claude": 2, "linkedin": 2, "customer-service": 1, "excel-basics": 1, "automation": 1, "manage-ai": 1 }
  },
  {
    id: "pm", title: "ניהול פרויקטים ותפעול", icon: "📋",
    weights: { "manage-ai": 3, "presentations": 3, "meetings": 3, "excel-ai": 2, "excel-basics": 2, "automation": 2, "claude": 2, "prompts": 2, "notebooklm": 2, "sheets-drive": 2, "email-calendar": 2, "linkedin": 1, "claude-code": 1 }
  },
  {
    id: "business", title: "עסק עצמאי / יזמות", icon: "🚀",
    weights: { "customer-service": 3, "canva": 3, "automation": 3, "video-edit": 2, "ai-video": 2, "claude": 2, "prompts": 2, "excel-basics": 2, "manage-ai": 2, "claude-code": 2, "presentations": 1, "safety": 1 }
  },
  {
    id: "other", title: "תחום אחר / עוד לא יודע/ת", icon: "🧭",
    weights: { "claude": 2, "prompts": 2, "excel-basics": 2, "email-calendar": 1, "meetings": 1, "sheets-drive": 1, "word-docs": 1, "linkedin": 2, "safety": 1, "notebooklm": 1, "canva": 1, "presentations": 1 }
  }
];
