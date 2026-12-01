// داده‌های نمونه برای نسخه آزمایشی. بعداً با پایگاه داده (مثلاً Supabase) جایگزین می‌شود.
window.SAMPLE_REQUESTS = [
  { id: 1001, client: "مراجع نمونه ۱", subject: "درخواست تقسیط بدهی", authority: "اداره امور مالیاتی", date: "۱۴۰۵/۰۹/۱۰", status: "new",
    description: "مراجع درخواست تقسیط بدهی مالیاتی سال گذشته را دارد." },
  { id: 1002, client: "مراجع نمونه ۲", subject: "اعتراض به رأی کمیسیون ماده ۱۰۰", authority: "شهرداری", date: "۱۴۰۵/۰۹/۰۹", status: "in_progress",
    description: "اعتراض به جریمه تعیین‌شده برای اضافه‌بنا." },
  { id: 1003, client: "مراجع نمونه ۳", subject: "درخواست اعاده دادرسی", authority: "دادگستری", date: "۱۴۰۵/۰۹/۰۸", status: "review",
    description: "تهیه لایحه اعاده دادرسی با استناد به مدرک جدید." },
  { id: 1004, client: "مراجع نمونه ۴", subject: "درخواست انتقال محل خدمت", authority: "آموزش و پرورش", date: "۱۴۰۵/۰۹/۰۵", status: "done",
    description: "درخواست انتقال به دلیل شرایط خانوادگی." },
  { id: 1005, client: "مراجع نمونه ۵", subject: "شکایت از تأخیر در پاسخگویی", authority: "سامانه ۱۱۱", date: "۱۴۰۵/۰۹/۰۴", status: "new",
    description: "پیگیری درخواست بی‌پاسخ مانده پس از سه ماه." },
];

window.STATUS_LABELS = {
  new: "جدید",
  in_progress: "در حال نگارش",
  review: "در انتظار بازبینی",
  done: "تحویل شده",
};
