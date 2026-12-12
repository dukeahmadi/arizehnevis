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
  { id: 2417, expert: null, type: "dadkhast",   client: "حسین کاظمی",  subject: "مطالبه وجه چک",                 court: "شورای حل اختلاف",         date: "امروز، ۱۰:۲۰", status: "new" },
  { id: 2416, expert: 1, type: "shekvaeeh",  client: "زهرا محمدی",  subject: "کلاهبرداری اینترنتی",           court: "دادسرای جرائم رایانه‌ای", date: "امروز، ۰۹:۴۵", status: "draft" },
  { id: 2415, expert: 2, type: "layeheh",    client: "علی نوروزی",  subject: "لایحه دفاعیه تجدیدنظر",         court: "دادگاه تجدیدنظر استان",    date: "دیروز",        status: "review" },
  { id: 2414, expert: 1, type: "ezharnameh", client: "فاطمه احمدی", subject: "تخلیه ملک استیجاری",            court: "دفتر خدمات قضایی",         date: "دیروز",        status: "draft" },
  { id: 2413, expert: 3, type: "dadkhast",   client: "رضا صادقی",   subject: "الزام به تنظیم سند رسمی",      court: "دادگاه حقوقی",              date: "۸ آذر",        status: "done" },
  { id: 2412, expert: 2, type: "shekvaeeh",  client: "مینا جعفری",  subject: "توهین و تهدید",                 court: "دادسرای عمومی و انقلاب",   date: "۷ آذر",        status: "done" },
];

// کارشناسان شعبه (برای پنل رئیس). کارشناس اول همان کاربر فعلی پنل کارشناسی است.
window.EXPERTS = [
  { id: 1, name: "مریم رضایی",  role: "کارشناس ارشد", branch: "شعبه مرکزی", status: "online" },
  { id: 2, name: "حمید نادری",  role: "کارشناس",      branch: "شعبه مرکزی", status: "busy" },
  { id: 3, name: "سارا کریمی",  role: "کارشناس",      branch: "شعبه شمال",  status: "online" },
  { id: 4, name: "مهدی فرهادی", role: "کارشناس",      branch: "شعبه شمال",  status: "off" },
];
window.EXPERT_STATUS = {
  online: { label: "آنلاین",   tone: "ok" },
  busy:   { label: "مشغول",    tone: "warn" },
  off:    { label: "خارج از دسترس", tone: "info" },
};

window.TASKS = [
  { time: "۱۱:۰۰", text: "تماس با حسین کاظمی برای مدارک چک", done: false },
  { time: "۱۲:۳۰", text: "بازبینی لایحه پرونده ۲۴۱۵",         done: false },
  { time: "۱۵:۰۰", text: "ارسال اظهارنامه فاطمه احمدی",       done: true },
];

window.WEEK = [
  { d: "ش", n: 5 }, { d: "ی", n: 8 }, { d: "د", n: 6 }, { d: "س", n: 11, today: true },
  { d: "چ", n: 0 }, { d: "پ", n: 0 }, { d: "ج", n: 0 },
];
