// داده‌های نمونه برای نسخه آزمایشی. بعداً با پایگاه داده جایگزین می‌شود.
window.DOC_TYPES = [
  { key: "dadkhast",  title: "دادخواست",  desc: "طرح دعوای حقوقی در دادگاه",        icon: "d-dadkhast",  open: 12 },
  { key: "shekvaeeh", title: "شکوائیه",   desc: "شکایت کیفری به دادسرا",            icon: "d-shekvaeeh", open: 7 },
  { key: "layeheh",   title: "لایحه",     desc: "دفاعیه، اعتراض و توضیحات تکمیلی", icon: "d-layeheh",   open: 9 },
  { key: "ezharnameh",title: "اظهارنامه", desc: "اخطار رسمی پیش از اقدام قانونی",  icon: "d-ezharnameh",open: 4 },
];

window.STATUS = {
  new:      { label: "جدید",            tone: "info" },
  draft:    { label: "در حال نگارش",    tone: "warn" },
  review:   { label: "منتظر بازبینی",   tone: "accent" },
  done:     { label: "تحویل شده",       tone: "ok" },
};

window.CASES = [
  { id: 2417, type: "dadkhast",   client: "حسین کاظمی",  subject: "مطالبه وجه چک",                 court: "شورای حل اختلاف",         date: "امروز، ۱۰:۲۰", status: "new" },
  { id: 2416, type: "shekvaeeh",  client: "زهرا محمدی",  subject: "کلاهبرداری اینترنتی",           court: "دادسرای جرائم رایانه‌ای", date: "امروز، ۰۹:۴۵", status: "draft" },
  { id: 2415, type: "layeheh",    client: "علی نوروزی",  subject: "لایحه دفاعیه تجدیدنظر",         court: "دادگاه تجدیدنظر استان",    date: "دیروز",        status: "review" },
  { id: 2414, type: "ezharnameh", client: "فاطمه احمدی", subject: "تخلیه ملک استیجاری",            court: "دفتر خدمات قضایی",         date: "دیروز",        status: "draft" },
  { id: 2413, type: "dadkhast",   client: "رضا صادقی",   subject: "الزام به تنظیم سند رسمی",      court: "دادگاه حقوقی",              date: "۸ آذر",        status: "done" },
  { id: 2412, type: "shekvaeeh",  client: "مینا جعفری",  subject: "توهین و تهدید",                 court: "دادسرای عمومی و انقلاب",   date: "۷ آذر",        status: "done" },
];

window.TASKS = [
  { time: "۱۱:۰۰", text: "تماس با حسین کاظمی برای مدارک چک", done: false },
  { time: "۱۲:۳۰", text: "بازبینی لایحه پرونده ۲۴۱۵",         done: false },
  { time: "۱۵:۰۰", text: "ارسال اظهارنامه فاطمه احمدی",       done: true },
];

window.WEEK = [
  { d: "ش", n: 5 }, { d: "ی", n: 8 }, { d: "د", n: 6 }, { d: "س", n: 11, today: true },
  { d: "چ", n: 0 }, { d: "پ", n: 0 }, { d: "ج", n: 0 },
];
