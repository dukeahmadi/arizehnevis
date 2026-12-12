/* موتور فرم مرحله‌به‌مرحله برای انواع سند (اظهارنامه، دادخواست، …) */
{
  const fa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const en = (s) => String(s).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (v) => (v ? fa(String(v).replace(/\B(?=(\d{3})+(?!\d))/g, "٬")) : "");
  const words = (s) => fa(String(s || "").trim().split(/\s+/).filter(Boolean).length);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const validNid = (s) => {
    if (!/^\d{10}$/.test(s) || /^(\d)\1{9}$/.test(s)) return false;
    const sum = [...s.slice(0, 9)].reduce((a, d, i) => a + Number(d) * (10 - i), 0) % 11;
    const c = Number(s[9]);
    return sum < 2 ? c === sum : c === 11 - sum;
  };

  const NUMERIC = {
    nid: { max: 10, check: validNid, msg: "شماره ملی معتبر نیست" },
    postal: { max: 10, check: (v) => /^\d{10}$/.test(v), msg: "کد پستی باید ۱۰ رقم باشد" },
    phone: { max: 11, check: (v) => /^0\d{10}$/.test(v), msg: "شماره تلفن را ۱۱ رقمی و با صفر وارد کنید" },
    idno: { max: 10 },
    money: {},
  };

  const PERSON = [
    { k: "first", label: "نام", ph: "مثلاً علی", req: true },
    { k: "last", label: "نام خانوادگی", ph: "مثلاً محمدی", req: true },
    { k: "father", label: "نام پدر", ph: "مثلاً حسن", req: true },
    { k: "nid", label: "شماره ملی", ph: "۱۰ رقم", req: true, type: "nid" },
  ];
  const ADDRESS = [
    { k: "city", label: "شهر", ph: "مثلاً تهران", req: true },
    { k: "street", label: "خیابان", ph: "مثلاً خیابان آزادی", req: true, wide: true },
    { k: "alley", label: "کوچه", ph: "اگر ندارد خالی بگذارید" },
    { k: "plate", label: "شماره / پلاک", ph: "مثلاً ۱۲، واحد ۳", req: true },
  ];
  const emptyParty = () => ({ first: "", last: "", father: "", nid: "", city: "", street: "", alley: "", plate: "" });
  const fullName = (p) => [p.first, p.last].filter(Boolean).join(" ").trim();
  const address = (p) => [p.city, p.street, p.alley && `کوچه ${p.alley}`, p.plate && `پلاک ${p.plate}`].filter(Boolean).join(" – ");

  /* ---------- آیکن‌های متحرک ---------- */
  const ICONS = {
    person: `<svg viewBox="0 0 120 120" class="anim">
      <g class="a-float"><circle cx="56" cy="44" r="17" fill="currentColor"/><path d="M24 94c3-18 16-28 32-28s29 10 32 28z" fill="currentColor"/></g>
      <g class="a-slide"><rect x="66" y="70" width="40" height="28" rx="6" fill="var(--gold)"/><circle cx="77" cy="84" r="5" fill="#fff"/><path d="M87 80h13M87 88h9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>
    </svg>`,
    pin: `<svg viewBox="0 0 120 120" class="anim">
      <ellipse class="a-ripple" cx="60" cy="94" rx="22" ry="6" fill="none" stroke="var(--gold)" stroke-width="2"/>
      <ellipse class="a-shadow" cx="60" cy="94" rx="12" ry="3.5" fill="currentColor" opacity=".22"/>
      <g class="a-drop"><path d="M60 18c-15 0-26 11-26 25 0 19 26 46 26 46s26-27 26-46c0-14-11-25-26-25z" fill="currentColor"/><circle cx="60" cy="43" r="9" fill="var(--gold)"/></g>
    </svg>`,
    person2: `<svg viewBox="0 0 120 120" class="anim">
      <g class="a-float"><circle cx="64" cy="44" r="17" fill="currentColor"/><path d="M32 94c3-18 16-28 32-28s29 10 32 28z" fill="currentColor"/></g>
      <g class="a-fly"><rect x="12" y="62" width="40" height="28" rx="5" fill="var(--gold)"/><path d="m13 64 19 14 19-14" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/></g>
    </svg>`,
    pen: `<svg viewBox="0 0 120 120" class="anim">
      <rect x="22" y="20" width="62" height="80" rx="8" fill="currentColor" opacity=".12"/>
      <rect x="22" y="20" width="62" height="80" rx="8" fill="none" stroke="currentColor" stroke-width="3"/>
      <path class="a-draw" d="M34 44h38" stroke="currentColor" stroke-width="4" stroke-linecap="round" pathLength="1"/>
      <path class="a-draw d2" d="M34 58h30" stroke="currentColor" stroke-width="4" stroke-linecap="round" pathLength="1" opacity=".5"/>
      <g class="a-write"><path d="M78 74 98 54l7 7-20 20-10 3z" fill="var(--gold)"/><path d="m95 57 7 7" stroke="#fff" stroke-width="2"/></g>
    </svg>`,
    scale: `<svg viewBox="0 0 120 120" class="anim">
      <path d="M60 22v70M40 100h40" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
      <circle cx="60" cy="22" r="5" fill="var(--gold)"/>
      <g class="a-tilt">
        <path d="M22 36h76" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
        <g><path d="M28 36 18 62M28 36l10 26" stroke="currentColor" stroke-width="2"/><path d="M14 62h28a14 8 0 0 1-28 0z" fill="currentColor"/></g>
        <g><path d="M92 36 82 62M92 36l10 26" stroke="currentColor" stroke-width="2"/><path d="M78 62h28a14 8 0 0 1-28 0z" fill="var(--gold)"/>
          <g class="a-coin"><circle cx="92" cy="54" r="6" fill="var(--gold)" stroke="#fff" stroke-width="1.5"/></g></g>
      </g>
    </svg>`,
    clip: `<svg viewBox="0 0 120 120" class="anim">
      <rect class="a-sheet s3" x="34" y="18" width="56" height="74" rx="7" fill="currentColor" opacity=".18"/>
      <rect class="a-sheet s2" x="28" y="24" width="56" height="74" rx="7" fill="currentColor" opacity=".35"/>
      <g class="a-sheet s1"><rect x="22" y="30" width="56" height="74" rx="7" fill="var(--card)" stroke="currentColor" stroke-width="3"/>
        <path d="M32 52h36M32 64h36M32 76h22" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" opacity=".6"/></g>
      <path class="a-clipper" d="M70 22v-6a8 8 0 0 1 16 0v40a12 12 0 0 1-24 0V24" fill="none" stroke="var(--gold)" stroke-width="5" stroke-linecap="round"/>
    </svg>`,
    doc: `<svg viewBox="0 0 120 120" class="anim">
      <rect class="a-pop" x="26" y="14" width="68" height="92" rx="8" fill="currentColor" opacity=".12"/>
      <rect x="26" y="14" width="68" height="92" rx="8" fill="none" stroke="currentColor" stroke-width="3"/>
      <path class="a-draw" d="M38 34h44" stroke="var(--gold)" stroke-width="4" stroke-linecap="round" pathLength="1"/>
      <path class="a-draw d2" d="M38 50h44" stroke="currentColor" stroke-width="4" stroke-linecap="round" pathLength="1"/>
      <path class="a-draw d3" d="M38 64h44" stroke="currentColor" stroke-width="4" stroke-linecap="round" pathLength="1"/>
      <path class="a-draw d4" d="M38 78h26" stroke="currentColor" stroke-width="4" stroke-linecap="round" pathLength="1"/>
      <rect class="a-caret" x="68" y="72" width="3" height="12" rx="1.5" fill="var(--gold)"/>
    </svg>`,
    people: `<svg viewBox="0 0 120 120" class="anim">
      <g class="a-sheet s3"><circle cx="30" cy="50" r="11" fill="currentColor" opacity=".45"/><path d="M10 88c2-13 10-20 20-20s18 7 20 20z" fill="currentColor" opacity=".45"/></g>
      <g class="a-sheet s2"><circle cx="90" cy="50" r="11" fill="currentColor" opacity=".45"/><path d="M70 88c2-13 10-20 20-20s18 7 20 20z" fill="currentColor" opacity=".45"/></g>
      <g class="a-sheet s1"><circle cx="60" cy="42" r="15" fill="currentColor"/><path d="M32 96c3-17 14-26 28-26s25 9 28 26z" fill="currentColor"/></g>
      <g class="a-eye"><path d="M42 22c6-7 12-10 18-10s12 3 18 10c-6 7-12 10-18 10s-12-3-18-10z" fill="var(--gold)"/><circle cx="60" cy="22" r="4.5" fill="#fff"/></g>
    </svg>`,
    alert: `<svg viewBox="0 0 120 120" class="anim">
      <circle class="a-ripple2" cx="60" cy="60" r="44" fill="none" stroke="var(--gold)" stroke-width="2"/>
      <g class="a-drop"><path d="M60 14 96 27v25c0 24-15 39-36 48C39 91 24 76 24 52V27z" fill="currentColor"/>
      <path d="M60 36v26" stroke="var(--gold)" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="76" r="4.5" fill="var(--gold)"/></g>
    </svg>`,
    clock: `<svg viewBox="0 0 120 120" class="anim">
      <circle cx="52" cy="54" r="36" fill="currentColor" opacity=".12"/>
      <circle cx="52" cy="54" r="36" fill="none" stroke="currentColor" stroke-width="4"/>
      <path class="a-hand-m" d="M52 54V30" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
      <path class="a-hand-h" d="M52 54h16" stroke="var(--gold)" stroke-width="5" stroke-linecap="round"/>
      <circle cx="52" cy="54" r="4" fill="currentColor"/>
      <g class="a-drop"><path d="M92 60c-8 0-14 6-14 13 0 10 14 25 14 25s14-15 14-25c0-7-6-13-14-13z" fill="var(--gold)"/><circle cx="92" cy="73" r="5" fill="#fff"/></g>
    </svg>`,
    seal: `<svg viewBox="0 0 120 120" class="anim">
      <rect x="24" y="16" width="62" height="84" rx="8" fill="currentColor" opacity=".12"/>
      <rect x="24" y="16" width="62" height="84" rx="8" fill="none" stroke="currentColor" stroke-width="3"/>
      <path d="M36 36h38M36 50h38M36 64h20" stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity=".55"/>
      <g class="a-imprint"><circle cx="80" cy="82" r="18" fill="none" stroke="var(--gold)" stroke-width="3"/><circle cx="80" cy="82" r="12" fill="var(--gold)" opacity=".25"/><path d="m73 82 5 5 9-10" fill="none" stroke="var(--gold)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>
      <g class="a-stamp"><rect x="70" y="24" width="20" height="26" rx="4" fill="currentColor"/><rect x="64" y="48" width="32" height="10" rx="3" fill="var(--gold)"/></g>
    </svg>`,
  };

  /* ======================= تعریف انواع سند ======================= */
  const partyRow = (label, p) =>
    `<tr class="party"><th>${label}</th><td data-l="نام">${esc(p.first)}</td><td data-l="نام خانوادگی">${esc(p.last)}</td><td data-l="نام پدر">${esc(p.father)}</td><td data-l="شماره ملی" class="num">${fa(p.nid)}</td><td data-l="محل اقامت">${esc(address(p))}</td></tr>`;
  const partyHead = (nidLabel) =>
    `<thead><tr><th>مشخصات طرفین</th><th>نام</th><th>نام خانوادگی</th><th>نام پدر</th><th>${nidLabel}</th><th>محل اقامت<small>شهر – خیابان – کوچه – شماره – پلاک</small></th></tr></thead>`;
  const partyLine = (label, p) => `${label}: ${fullName(p)} فرزند ${p.father}، شماره ملی ${p.nid}، نشانی: ${address(p)}`;

  const DEFS = {
    ezharnameh: {
      title: "اظهارنامه",
      roles: { d: "اظهارکننده", a: "مخاطب" },
      extra: { subject: "", body: "" },
      steps: [
        { kind: "person", who: "d", title: "مشخصات اظهارکننده", sub: "کسی که اظهارنامه را می‌فرستد", short: "اظهارکننده", icon: "person" },
        { kind: "address", who: "d", title: "محل اقامت اظهارکننده", sub: "نشانی کامل اظهارکننده", short: "نشانی اظهارکننده", icon: "pin" },
        { kind: "person", who: "a", title: "مشخصات مخاطب", sub: "کسی که اظهارنامه به او ابلاغ می‌شود", short: "مخاطب", icon: "person2" },
        { kind: "address", who: "a", title: "محل اقامت مخاطب", sub: "نشانی کامل برای ابلاغ", short: "نشانی مخاطب", icon: "pin" },
        { kind: "fields", title: "موضوع اظهارنامه", sub: "در یک جمله کوتاه بنویسید", short: "موضوع", icon: "pen",
          fields: [{ k: "subject", label: "موضوع", ph: "مثلاً مطالبه وجه یک فقره چک", req: true, wide: true,
            sugg: ["مطالبه وجه", "تخلیه ملک استیجاری", "فسخ قرارداد", "الزام به انجام تعهد", "تحویل مبیع", "پرداخت اجاره‌بها", "تمکین", "ثبت چک صیادی", "حضور در دفترخانه", "دعوت به جلسه داوری", "استرداد مال منقول", "عزل وکیل", "عزل در وکالت‌نامه رسمی", "رجوع از هبه"] }] },
        { kind: "body", title: "متن اظهارنامه", sub: "مقدمه رسمی آماده است؛ ادامه متن را بنویسید", short: "متن", icon: "doc" },
        { kind: "review", title: "بازبینی و چاپ", sub: "همه‌چیز را یک بار دیگر ببینید", short: "بازبینی", icon: "seal" },
      ],
      opener: (x) => `با سلام و تقدیم احترام، ${fullName(x.a) || "مخاطب"} محترم\nمطابق ماده ۱۵۶ قانون آیین دادرسی مدنی، موارد ذیل رسماً و قانوناً به شما ابلاغ می‌شود :`,
      review: (x, text) => `<article class="ez-paper" id="ez-print">
          <h1>اظهارنامه</h1>
          <div class="ez-scroll"><table class="ez-table">${partyHead("شماره ملی")}
            <tbody>${partyRow("اظهارکننده", x.d)}${partyRow("مخاطب", x.a)}</tbody></table></div>
          <div class="ez-box"><b>موضوع اظهارنامه:</b> ${esc(x.subject)}</div>
          <div class="ez-body">${esc(text).replace(/\n/g, "<br>")}</div>
          <div class="ez-sign"><span>نام و امضای اظهارکننده</span><b>${esc(fullName(x.d))}</b></div>
        </article>`,
      plain: (x, text) => ["اظهارنامه", partyLine("اظهارکننده", x.d), partyLine("مخاطب", x.a), `موضوع اظهارنامه: ${x.subject}`, "", text].join("\n"),
      toCase: (x) => ({ client: fullName(x.d), subject: x.subject.trim(), court: "دفتر خدمات الکترونیک قضایی" }),
    },

    dadkhast: {
      title: "دادخواست",
      roles: { d: "خواهان", a: "خوانده" },
      extra: { claim: "", value: "", evidence: [], court: "", body: "" },
      steps: [
        { kind: "person", who: "d", title: "مشخصات خواهان", sub: "کسی که دادخواست را طرح می‌کند", short: "خواهان", icon: "person" },
        { kind: "address", who: "d", title: "محل اقامت خواهان", sub: "نشانی کامل خواهان", short: "نشانی خواهان", icon: "pin" },
        { kind: "person", who: "a", title: "مشخصات خوانده", sub: "کسی که دعوا علیه او طرح می‌شود", short: "خوانده", icon: "person2" },
        { kind: "address", who: "a", title: "محل اقامت خوانده", sub: "نشانی کامل برای ابلاغ", short: "نشانی خوانده", icon: "pin" },
        { kind: "fields", title: "تعیین خواسته و بهای آن", sub: "خواسته دعوا و ارزش آن به ریال", short: "خواسته", icon: "scale",
          fields: [
            { k: "claim", label: "خواسته", ph: "مثلاً مطالبه وجه یک فقره چک به انضمام خسارات دادرسی", req: true, wide: true,
              sugg: ["مطالبه وجه چک", "مطالبه وجه سفته", "الزام به تنظیم سند رسمی", "تخلیه ملک استیجاری", "مطالبه مهریه", "مطالبه خسارت تأخیر تأدیه", "مطالبه نفقه دوران زوجیت", "مطالبه نفقه فرزند", "تأمین دلیل", "صدور برگ اجراییه چک صیادی", "استرداد ودیعه", "اثبات عقد شفاهی", "مطالبه اجرت‌المثل دوران زوجیت", "مطالبه وجه به استناد سند عادی", "الزام به ایفای تعهدات", "دادخواست طلاق توافقی", "دادخواست طلاق به درخواست زوج", "دادخواست طلاق به درخواست زوجه به استناد وکالت‌نامه رسمی", "دادخواست طلاق به استناد عسر و حرج", "طلاق خلع", "تمکین عام", "تمکین خاص", "استرداد مال منقول"] },
            { k: "value", label: "بهای خواسته (ریال)", ph: "مثلاً ۵۰۰٬۰۰۰٬۰۰۰", type: "money", wide: true, hint: "برای خواسته غیرمالی خالی بگذارید" },
          ] },
        { kind: "list", k: "evidence", title: "دلایل و منضمات دادخواست", sub: "مدارکی که پیوست دادخواست می‌شود", short: "دلایل", icon: "clip",
          ph: "مثلاً تصویر مصدق چک شماره …",
          sugg: ["گواهی گواهان", "استشهادیه محلی", "تحقیقات محلی", "گزارش کلانتری", "سند رسمی", "سند عادی", "بازبینی دوربین‌های مداربسته", "گواهی عدم پرداخت چک", "گواهی عدم ثبت چک", "اظهارنامه", "گواهی ابلاغ اظهارنامه", "سند نکاحیه", "اجاره‌نامه", "مبایعه‌نامه", "نظریه کارشناس", "نامه اداری", "پرینت بانکی", "مدارک شناسایی", "ارجاع به مراجع ذی‌صلاح", "اتیان به سوگند", "اقرارنامه", "وکالت‌نامه", "صلح‌نامه", "صورتجلسه"] },
        { kind: "body", title: "شرح دادخواست", sub: "مرجع رسیدگی را بنویسید و شرح ماجرا را ادامه دهید", short: "شرح", icon: "doc",
          pre: [{ k: "court", label: "دادگستری شهرستان", ph: "مثلاً تهران", req: true }] },
        { kind: "review", title: "بازبینی و چاپ", sub: "برگ دادخواست را یک بار دیگر ببینید", short: "بازبینی", icon: "seal" },
      ],
      opener: (x) => `ریاست محترم دادگستری شهرستان ${x.court || "…"}\nبا سلام، احتراماً`,
      review: (x, text) => `<article class="ez-paper" id="ez-print">
          <h1>برگ دادخواست</h1>
          <div class="ez-scroll"><table class="ez-table">${partyHead("کد ملی")}
            <tbody>${partyRow("خواهان", x.d)}${partyRow("خوانده", x.a)}
              <tr><th>تعیین خواسته و بهای آن</th><td colspan="5" class="ez-left">${esc(x.claim)}${x.value ? `<br><b>بهای خواسته:</b> ${money(x.value)} ریال` : ""}</td></tr>
              <tr><th>دلایل و منضمات دادخواست</th><td colspan="5" class="ez-left">${x.evidence.length ? x.evidence.map((e, i) => `${fa(i + 1)}. ${esc(e)}`).join("<br>") : "—"}</td></tr>
              <tr><td colspan="6" class="ez-left ez-body-cell">${esc(text).replace(/\n/g, "<br>")}
                <div class="ez-sign"><span>نام و امضای خواهان</span><b>${esc(fullName(x.d))}</b></div></td></tr>
            </tbody></table></div>
        </article>`,
      plain: (x, text) => [
        "برگ دادخواست", partyLine("خواهان", x.d), partyLine("خوانده", x.a),
        `تعیین خواسته و بهای آن: ${x.claim}${x.value ? ` — ${x.value} ریال` : ""}`,
        `دلایل و منضمات: ${x.evidence.map((e, i) => `${i + 1}. ${e}`).join("، ")}`, "", text,
      ].join("\n"),
      toCase: (x) => ({ client: fullName(x.d), subject: x.claim.trim(), court: `دادگستری شهرستان ${x.court}` }),
    },
  };

  /* ---------- شکوائیه (فرم شکایت کیفری) ---------- */
  const S_PERSON = (strict) => [
    { k: "first", label: "نام", ph: strict ? "مثلاً علی" : "اگر نمی‌دانید خالی بگذارید", req: strict },
    { k: "last", label: "نام خانوادگی", ph: "مثلاً محمدی", req: true, sugg: strict ? null : ["مجهول‌الهویه"] },
    { k: "father", label: "نام پدر", ph: strict ? "مثلاً حسن" : "اختیاری", req: strict },
    { k: "job", label: "شغل", ph: "مثلاً آزاد، کارمند" },
    { k: "idno", label: "شماره شناسنامه", ph: "مثلاً ۱۲۳۴", type: "idno", req: strict },
    { k: "idplace", label: "محل صدور", ph: "مثلاً بابل", req: strict },
  ];
  const S_ADDRESS = (strict) => [
    { k: "county", label: "شهرستان", ph: "مثلاً بابل", req: strict },
    { k: "district", label: "بخش", ph: "اختیاری" },
    { k: "village", label: "دهستان", ph: "اختیاری" },
    { k: "street", label: "خیابان", ph: "مثلاً خیابان امام", req: strict },
    { k: "alley", label: "کوچه", ph: "اختیاری" },
    { k: "no", label: "شماره / پلاک", ph: "مثلاً ۲۴" },
    { k: "postal", label: "کد پستی ده‌رقمی", ph: "۱۰ رقم", type: "postal" },
    { k: "phone", label: "شماره تلفن", ph: "مثلاً ۰۹۱۲۱۲۳۴۵۶۷", type: "phone", req: strict },
  ];
  const sAddress = (p) => [
    p.county && `شهرستان ${p.county}`, p.district && `بخش ${p.district}`, p.village && `دهستان ${p.village}`,
    p.street, p.alley && `کوچه ${p.alley}`, p.no && `پلاک ${p.no}`, p.postal && `کد پستی ${fa(p.postal)}`, p.phone && `تلفن ${fa(p.phone)}`,
  ].filter(Boolean).join(" – ");
  const W_FIELDS = [
    { k: "first", label: "نام", ph: "نام گواه", req: true },
    { k: "last", label: "نام خانوادگی", ph: "نام خانوادگی گواه", req: true },
    { k: "father", label: "نام پدر", ph: "اختیاری" },
    { k: "job", label: "شغل", ph: "اختیاری" },
    { k: "phone", label: "شماره تلفن", ph: "اختیاری", type: "phone" },
    { k: "addr", label: "نشانی", ph: "اختیاری", wide: true },
  ];
  const sRow = (label, p) =>
    `<tr class="party"><th>${label}</th><td data-l="نام">${esc(p.first)}</td><td data-l="نام خانوادگی">${esc(p.last)}</td><td data-l="نام پدر">${esc(p.father)}</td>
      <td data-l="شغل">${esc(p.job)}</td><td data-l="شناسنامه / محل صدور">${[fa(p.idno || ""), esc(p.idplace)].filter(Boolean).join(" / ")}</td>
      <td data-l="اقامت">${esc(p.addr !== undefined ? [p.addr, p.phone && `تلفن ${fa(p.phone)}`].filter(Boolean).join(" – ") : sAddress(p))}</td></tr>`;
  const sLine = (label, p) => `${label}: ${fullName(p)}${p.father ? ` فرزند ${p.father}` : ""}${p.job ? `، شغل ${p.job}` : ""}${p.idno ? `، ش.ش ${p.idno}${p.idplace ? ` صادره از ${p.idplace}` : ""}` : ""}${sAddress(p) ? `، اقامت: ${sAddress(p)}` : ""}`;

  DEFS.shekvaeeh = {
    title: "شکوائیه",
    roles: { d: "شاکی", a: "مشتکی‌عنه" },
    extra: { witnesses: [], subject: "", reasons: [], when: "", where: "", police: "", court: "", body: "" },
    steps: [
      { kind: "person", who: "d", title: "مشخصات شاکی", sub: "کسی که شکایت می‌کند", short: "شاکی", icon: "person", fields: S_PERSON(true) },
      { kind: "address", who: "d", title: "اقامت شاکی", sub: "نشانی کامل و شماره تماس شاکی", short: "اقامت شاکی", icon: "pin", fields: S_ADDRESS(true) },
      { kind: "person", who: "a", title: "مشخصات مشتکی‌عنه یا مظنون", sub: "اگر او را نمی‌شناسید «مجهول‌الهویه» را بزنید", short: "مشتکی‌عنه", icon: "person2", fields: S_PERSON(false) },
      { kind: "address", who: "a", title: "اقامت مشتکی‌عنه", sub: "هر قدر از نشانی را می‌دانید بنویسید", short: "اقامت مشتکی‌عنه", icon: "pin", fields: S_ADDRESS(false) },
      { kind: "people", k: "witnesses", title: "گواهان", sub: "اگر شاهدی ندارید این مرحله را رد کنید", short: "گواهان", icon: "people", unit: "گواه",
        fields: W_FIELDS, empty: "گواهی اضافه نشده؛ می‌توانید به مرحله بعد بروید",
        describe: (p) => [p.father && `فرزند ${p.father}`, p.job, p.phone && fa(p.phone), p.addr].filter(Boolean).join(" · ") },
      { kind: "fields", title: "موضوع شکایت", sub: "عنوان اتهام یا جرم", short: "موضوع", icon: "alert",
        fields: [{ k: "subject", label: "موضوع شکایت", ph: "مثلاً کلاهبرداری از طریق فضای مجازی", req: true, wide: true,
          sugg: ["توهین و فحاشی به اشخاص عادی", "تهدید", "ضرب و جرح عمدی", "قدرت‌نمایی با سلاح سرد", "افترا", "مزاحمت تلفنی", "مزاحمت بانوان و اطفال", "تصرف عدوانی", "ترک انفاق", "سرقت مستوجب تعزیر", "کلاهبرداری", "کلاهبرداری اینترنتی", "نقض تدابیر امنیتی (هک) و برداشت از حساب بانکی", "جعل اسناد رسمی", "جعل اسناد عادی", "قذف", "رابطه نامشروع (زنا)", "رابطه نامشروع (غیر زنا)", "جعل عنوان", "اخاذی", "رباخواری", "استفاده از سلاح گرم", "ورود به عنف", "تحصیل مال از طریق نامشروع", "نشر اکاذیب", "ایراد صدمه بدنی غیرعمدی", "قصور پزشکی", "خیانت در امانت", "فروش مال غیر", "تدلیس", "خرید مال مسروقه", "تخریب", "اخلال در نظم و آسایش عمومی"] }] },
      { kind: "list", k: "reasons", title: "دلایل شکایت", sub: "مدارک و دلایلی که شکایت را ثابت می‌کند", short: "دلایل", icon: "clip",
        ph: "مثلاً پرینت تراکنش بانکی", sugg: ["ارجاع به پلیس فتا", "رسید واریزی", "نامه پزشکی قانونی", "ارجاع به پزشکی قانونی", "استعلام از بیمارستان", "استعلام از بانک", "گواهی گواهان", "استشهادیه محلی", "تحقیقات محلی", "گزارش کلانتری", "سند رسمی", "سند عادی", "بازبینی دوربین‌های مداربسته", "گواهی عدم پرداخت چک", "گواهی عدم ثبت چک", "اظهارنامه", "گواهی ابلاغ اظهارنامه", "سند نکاحیه", "اجاره‌نامه", "مبایعه‌نامه", "نظریه کارشناس", "نامه اداری", "پرینت بانکی", "مدارک شناسایی", "ارجاع به مراجع ذی‌صلاح", "اتیان به سوگند", "اقرارنامه", "وکالت‌نامه", "صلح‌نامه", "صورتجلسه"] },
      { kind: "fields", title: "زمان و محل وقوع جرم", sub: "تا جای ممکن دقیق بنویسید", short: "زمان و محل", icon: "clock",
        fields: [
          { k: "when", label: "زمان وقوع جرم", ph: "مثلاً ۱۴۰۵/۰۸/۱۲ حدود ساعت ۱۸", req: true, wide: true },
          { k: "where", label: "محل وقوع جرم (نشانی)", ph: "مثلاً بابل، خیابان مدرس، جلوی بانک ملی", req: true, wide: true },
          { k: "police", label: "نام کلانتری", ph: "اختیاری، مثلاً کلانتری ۱۱", wide: true },
        ] },
      { kind: "body", title: "شرح شکایت", sub: "دادسرا را بنویسید و شرح ماجرا را ادامه دهید", short: "شرح", icon: "doc",
        pre: [{ k: "court", label: "دادسرای عمومی و انقلاب شهرستان", ph: "مثلاً بابل", req: true }] },
      { kind: "review", title: "بازبینی و چاپ", sub: "فرم شکایت کیفری را یک بار دیگر ببینید", short: "بازبینی", icon: "seal" },
    ],
    opener: (x) => `ریاست محترم دادسرای عمومی و انقلاب شهرستان ${x.court || "…"}\nبا سلام، احتراماً به استحضار می‌رساند :`,
    review: (x, text) => `<article class="ez-paper" id="ez-print">
        <div class="ez-top"><span>بسمه تعالی</span></div>
        <h1>فرم شکایت کیفری</h1>
        <div class="ez-scroll"><table class="ez-table ez-7">
          <thead><tr><th>مشخصات طرفین</th><th>نام</th><th>نام خانوادگی</th><th>نام پدر</th><th>شغل</th><th>شماره شناسنامه / محل صدور</th>
            <th>اقامت<small>شهرستان – بخش – دهستان – خیابان – کوچه – شماره – کد پستی – تلفن</small></th></tr></thead>
          <tbody>${sRow("شاکی", x.d)}${sRow("مشتکی‌عنه / مظنون", x.a)}
            ${x.witnesses.length ? x.witnesses.map((w, i) => sRow(x.witnesses.length > 1 ? `گواه ${fa(i + 1)}` : "گواه", w)).join("") : `<tr><th>گواهان</th><td colspan="6" class="ez-left">—</td></tr>`}
            <tr><td colspan="3" class="ez-left"><b>موضوع شکایت:</b> ${esc(x.subject)}</td>
              <td colspan="4" class="ez-left"><b>دلایل شکایت:</b><br>${x.reasons.map((r, i) => `${fa(i + 1)}. ${esc(r)}`).join("<br>")}</td></tr>
            <tr><td colspan="2" class="ez-left"><b>زمان وقوع جرم:</b> ${esc(x.when)}</td>
              <td colspan="5" class="ez-left"><b>محل وقوع جرم:</b> ${esc(x.where)}${x.police ? `<br><b>نام کلانتری:</b> ${esc(x.police)}` : ""}</td></tr>
            <tr><td colspan="7" class="ez-left ez-body-cell">${esc(text).replace(/\n/g, "<br>")}
              <div class="ez-sign"><span>نام و امضای شاکی</span><b>${esc(fullName(x.d))}</b></div></td></tr>
          </tbody></table></div>
      </article>`,
    plain: (x, text) => [
      "فرم شکایت کیفری", sLine("شاکی", x.d), sLine("مشتکی‌عنه", x.a),
      ...x.witnesses.map((w, i) => `گواه ${i + 1}: ${fullName(w)}${w.phone ? `، تلفن ${w.phone}` : ""}${w.addr ? `، نشانی: ${w.addr}` : ""}`),
      `موضوع شکایت: ${x.subject}`, `دلایل شکایت: ${x.reasons.map((r, i) => `${i + 1}. ${r}`).join("، ")}`,
      `زمان وقوع جرم: ${x.when}`, `محل وقوع جرم: ${x.where}${x.police ? ` — کلانتری: ${x.police}` : ""}`, "", text,
    ].join("\n"),
    toCase: (x) => ({ client: fullName(x.d), subject: x.subject.trim(), court: `دادسرای عمومی و انقلاب ${x.court}` }),
  };

  /* ---------- لایحه ---------- */
  DEFS.layeheh = {
    title: "لایحه",
    roles: { d: "تقدیم‌کننده", a: "طرف مقابل" },
    extra: { subject: "", caseNo: "", branch: "", court: "", body: "" },
    steps: [
      { kind: "person", who: "d", title: "مشخصات تقدیم‌کننده لایحه", sub: "کسی که لایحه را تقدیم می‌کند", short: "تقدیم‌کننده", icon: "person" },
      { kind: "address", who: "d", title: "محل اقامت تقدیم‌کننده", sub: "نشانی کامل تقدیم‌کننده", short: "نشانی تقدیم‌کننده", icon: "pin" },
      { kind: "person", who: "a", title: "مشخصات طرف مقابل", sub: "طرف دیگر پرونده (اگر هست)", short: "طرف مقابل", icon: "person2" },
      { kind: "address", who: "a", title: "محل اقامت طرف مقابل", sub: "اگر نشانی را می‌دانید بنویسید", short: "نشانی طرف مقابل", icon: "pin" },
      { kind: "fields", title: "موضوع لایحه", sub: "موضوع و مشخصات پرونده", short: "موضوع", icon: "pen",
        fields: [
          { k: "subject", label: "موضوع", ph: "مثلاً درخواست اجرای رأی", req: true, wide: true,
            sugg: ["صدور برگ اجراییه", "درخواست اجرای رأی", "تشکیل پرونده اجرایی", "استعلام چندگانه", "اسقاط حق تجدیدنظرخواهی و فرجام‌خواهی", "ارسال مدارک", "پرداخت هزینه دادرسی", "استرداد مبلغ تأمین خواسته", "رد مال مسروقه", "صدور برگ جلب", "تمدید جلب", "ردیابی", "معرفی گواه", "تقاضای تخفیف مجازات", "توبه‌نامه", "رفع نقص"] },
          { k: "caseNo", label: "شماره پرونده / کلاسه", ph: "اختیاری، مثلاً ۱۴۰۵۰۰۱۲۳" },
          { k: "branch", label: "شعبه", ph: "اختیاری، مثلاً ۱۲" },
        ] },
      { kind: "body", title: "متن لایحه", sub: "مرجع رسیدگی را بنویسید و متن لایحه را ادامه دهید", short: "متن", icon: "doc",
        pre: [{ k: "court", label: "مرجع رسیدگی", ph: "مثلاً دادگاه عمومی حقوقی بابل", req: true }] },
      { kind: "review", title: "بازبینی و چاپ", sub: "لایحه را یک بار دیگر ببینید", short: "بازبینی", icon: "seal" },
    ],
    opener: (x) => `ریاست محترم ${x.branch ? `شعبه ${fa(x.branch)} ` : ""}${x.court || "…"}\nبا سلام و احترام، ${x.caseNo ? `در خصوص پرونده کلاسه ${fa(x.caseNo)} ` : ""}به استحضار می‌رساند :`,
    review: (x, text) => `<article class="ez-paper" id="ez-print">
        <h1>لایحه</h1>
        <div class="ez-scroll"><table class="ez-table">${partyHead("شماره ملی")}
          <tbody>${partyRow("تقدیم‌کننده", x.d)}${partyRow("طرف مقابل", x.a)}</tbody></table></div>
        <div class="ez-box"><b>موضوع لایحه:</b> ${esc(x.subject)}${x.caseNo ? ` · <b>کلاسه پرونده:</b> ${fa(esc(x.caseNo))}` : ""}${x.branch ? ` · <b>شعبه:</b> ${fa(esc(x.branch))}` : ""}</div>
        <div class="ez-body">${esc(text).replace(/\n/g, "<br>")}</div>
        <div class="ez-sign"><span>نام و امضای تقدیم‌کننده</span><b>${esc(fullName(x.d))}</b></div>
      </article>`,
    plain: (x, text) => ["لایحه", partyLine("تقدیم‌کننده", x.d), partyLine("طرف مقابل", x.a), `موضوع لایحه: ${x.subject}`,
      ...(x.caseNo ? [`کلاسه پرونده: ${x.caseNo}`] : []), "", text].join("\n"),
    toCase: (x) => ({ client: fullName(x.d), subject: x.subject.trim(), court: x.court.trim() || "مرجع قضایی" }),
  };

  /* ======================= موتور فرم ======================= */
  function mount(root, hooks, key) {
    const def = DEFS[key];
    const DRAFT_KEY = `arizeh.${key}.draft`;
    const STEPS = def.steps;
    const blank = () => ({ d: emptyParty(), a: emptyParty(), ...JSON.parse(JSON.stringify(def.extra)) });
    let data, step, maxReached, saveTimer;

    const fullText = () => `${def.opener(data)}\n${(data.body || "").trim()}`;
    const save = () => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ data, step })); } catch (e) {} };
    const get = (name) => { const [a, b] = name.split("."); return (b ? data[a][b] : data[a]) ?? ""; };
    const put = (name, v) => { const [a, b] = name.split("."); if (b) data[a][b] = v; else data[a] = v; };
    const moneyHint = (v, h) => (v && v.length > 1 ? `معادل ${money(String(Math.floor(Number(v) / 10)))} تومان` : h || "");

    function fieldHtml(name, f) {
      const v = get(name);
      const shown = f.type === "money" ? money(v) : NUMERIC[f.type] ? fa(v) : v;
      const attrs = NUMERIC[f.type] ? `inputmode="numeric" dir="ltr" class="num" data-kind="${f.type}" ${NUMERIC[f.type].max ? `maxlength="${NUMERIC[f.type].max}"` : ""}` : "";
      return `<label class="wz-field ${f.wide ? "wide" : ""}">
        <span>${f.label}</span>
        <input name="${name}" value="${esc(shown)}" placeholder="${f.ph}" autocomplete="off" ${attrs}>
        ${f.type === "money" ? `<small class="wz-sub" data-money-hint>${moneyHint(v, f.hint)}</small>` : f.hint ? `<small class="wz-sub">${f.hint}</small>` : ""}
        <em class="err"></em>
        ${f.sugg ? `<div class="wz-sugg">${f.sugg.map((t) => `<button type="button" class="chip" data-sugg="${name}" data-v="${t}">${t}</button>`).join("")}</div>` : ""}
      </label>`;
    }

    const stepFields = (s) => s.fields || (s.kind === "person" ? PERSON : ADDRESS);
    const s0 = (kind, who) => STEPS.find((x) => x.kind === kind && x.who === who);

    function peopleHtml(s) {
      const items = data[s.k];
      return `<div class="wz-list wz-people">
          <div class="wz-grid wz-subform">${s.fields.map((f) => `<label class="wz-field ${f.wide ? "wide" : ""}"><span>${f.label}</span>
            <input name="__p.${f.k}" placeholder="${f.ph}" autocomplete="off" ${NUMERIC[f.type] ? 'inputmode="numeric" dir="ltr" class="num"' : ""}></label>`).join("")}
          </div>
          <button type="button" class="btn primary wz-addp" data-add-person>+ افزودن ${s.unit}</button>
          <em class="err"></em>
          <ol class="wz-items">${items.length
            ? items.map((p, i) => `<li><span class="n">${fa(i + 1)}</span><span class="t">${esc(fullName(p))}<small>${esc(s.describe(p))}</small></span>
                <button type="button" class="icon-btn" data-del-person="${i}" aria-label="حذف">×</button></li>`).join("")
            : `<li class="wz-empty">${s.empty}</li>`}</ol>
        </div>`;
    }

    function addPerson() {
      const s = STEPS[step];
      const pane = root.querySelector(".wz-pane:last-child");
      const p = {};
      let bad = null;
      s.fields.forEach((f) => {
        const el = pane.querySelector(`[name="__p.${f.k}"]`);
        let v = el.value.trim();
        if (NUMERIC[f.type]) v = en(v).replace(/\D/g, "");
        p[f.k] = v;
        if (!bad && v && NUMERIC[f.type] && NUMERIC[f.type].check && !NUMERIC[f.type].check(v)) bad = [el, NUMERIC[f.type].msg];
      });
      if (!bad && !Object.values(p).some(Boolean)) bad = [pane.querySelector("[name^='__p.']"), `دست‌کم یکی از مشخصات ${s.unit} را بنویسید`];
      if (bad) {
        const box = pane.querySelector(".wz-people");
        box.classList.add("bad");
        box.querySelector(":scope > .err").textContent = bad[1];
        bad[0].focus();
        return;
      }
      data[s.k].push(p);
      flashSaved();
      rerender("[name='__p.first']");
    }

    function listHtml(s) {
      const items = data[s.k];
      return `<div class="wz-list">
          <div class="wz-add"><input name="__add" placeholder="${s.ph}" autocomplete="off"><button type="button" class="btn primary" data-add>افزودن</button></div>
          <em class="err"></em>
          <ol class="wz-items">${items.length
            ? items.map((it, i) => `<li><span class="n">${fa(i + 1)}</span><span class="t">${esc(it)}</span>
                <button type="button" class="icon-btn" data-up="${i}" aria-label="بالا بردن" ${i === 0 ? "disabled" : ""}>↑</button>
                <button type="button" class="icon-btn" data-del="${i}" aria-label="حذف">×</button></li>`).join("")
            : `<li class="wz-empty">هنوز مدرکی اضافه نشده</li>`}</ol>
          <div class="wz-sugg">${s.sugg.filter((t) => !items.includes(t)).map((t) => `<button type="button" class="chip" data-pick="${t}">+ ${t}</button>`).join("")}</div>
        </div>`;
    }

    function paneHtml() {
      const s = STEPS[step];
      let body = "";
      if (s.kind === "person" || s.kind === "address") {
        const fields = stepFields(s);
        body = `<div class="wz-grid">${fields.map((f) => fieldHtml(`${s.who}.${f.k}`, f)).join("")}</div>
          ${s.kind === "address" && s.who === "a" ? `<button type="button" class="wz-link" data-copy-addr>همان نشانی ${def.roles.d}</button>` : ""}
          <p class="wz-hint">${def.roles[s.who]} · هر فیلدی را که می‌دانید پر کنید؛ هیچ‌کدام اجباری نیست</p>`;
      } else if (s.kind === "fields") {
        body = `<div class="wz-grid">${s.fields.map((f) => fieldHtml(f.k, f)).join("")}</div>`;
      } else if (s.kind === "list") {
        body = listHtml(s);
      } else if (s.kind === "people") {
        body = peopleHtml(s);
      } else if (s.kind === "body") {
        body = `${s.pre ? `<div class="wz-grid wz-pre">${s.pre.map((f) => fieldHtml(f.k, f)).join("")}</div>` : ""}
          <div class="wz-letter">
            <div class="wz-opener" id="wz-opener">${esc(def.opener(data)).replace(/\n/g, "<br>")}</div>
            <textarea name="body" placeholder="ادامه متن را اینجا بنویسید…">${esc(data.body)}</textarea>
            <em class="err"></em>
            <div class="wz-count"><span id="wz-count">${words(data.body)}</span> کلمه</div>
          </div>`;
      } else {
        body = def.review(data, fullText()) +
          `<div class="wz-edit">${STEPS.slice(0, -1).map((x, i) => `<button type="button" class="chip" data-jump="${i}">ویرایش ${x.short}</button>`).join("")}</div>`;
      }
      return `<div class="wz-pane">
        <div class="wz-head">
          <div class="wz-icon">${ICONS[s.icon]}</div>
          <div><small>مرحله ${fa(step + 1)} از ${fa(STEPS.length)}</small><h2>${s.title}</h2><p>${s.sub}</p></div>
        </div>
        <form class="wz-form" novalidate>${body}</form>
      </div>`;
    }

    function stepper() {
      const pct = Math.round((step / (STEPS.length - 1)) * 100);
      return `<div class="wz-kind">${def.title} جدید</div><ol class="wz-steps">${STEPS.map(
        (s, i) => `<li class="${i < step ? "done" : i === step ? "now" : ""}"><button type="button" data-jump="${i}" ${i > maxReached ? "disabled" : ""}>
          <span class="n">${i < step ? "✓" : fa(i + 1)}</span><span class="t">${s.short}</span></button></li>`
      ).join("")}</ol>
      <div class="wz-meter" aria-hidden="true"><i style="width:${pct}%"></i></div>`;
    }

    function navHtml() {
      const last = step === STEPS.length - 1;
      return `<button type="button" class="btn" data-prev ${step === 0 ? "disabled" : ""}>قبلی</button>
        <span class="wz-save" id="wz-save">پیش‌نویس ذخیره می‌شود</span>
        ${last
          ? `<button type="button" class="btn" data-copy>کپی متن</button>
             <button type="button" class="btn" data-print>چاپ</button>
             <button type="button" class="btn gold" data-finish>ثبت پرونده</button>`
          : `<button type="button" class="btn primary" data-next>${step === STEPS.length - 2 ? "بازبینی" : "مرحله بعد"}</button>`}`;
    }

    function render(dir, focusSel) {
      const stage = root.querySelector(".wz-stage");
      const old = stage.querySelector(".wz-pane");
      stage.insertAdjacentHTML("beforeend", paneHtml());
      const pane = stage.lastElementChild;
      root.querySelector(".wz-rail").innerHTML = stepper();
      root.querySelector(".wz-nav").innerHTML = navHtml();
      bindPane(pane);

      if (old && dir && !reduced()) {
        // در راست‌به‌چپ، مرحله بعد از سمت چپ وارد می‌شود
        const x = dir > 0 ? -56 : 56;
        old.style.position = "absolute";
        old.style.inset = "0";
        old.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-x}px) scale(.98)` }], { duration: 260, easing: "cubic-bezier(.4,0,.2,1)" }).onfinish = () => old.remove();
        pane.animate([{ opacity: 0, transform: `translateX(${x}px)` }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
      } else if (old) old.remove();

      if (dir) {
        const first = pane.querySelector("input, textarea");
        if (first && window.matchMedia("(min-width: 900px)").matches) setTimeout(() => first.focus({ preventScroll: true }), 120);
        root.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
      } else if (focusSel) {
        const el = pane.querySelector(focusSel);
        if (el) el.focus();
      }
      save();
    }
    const rerender = (focusSel) => { root.querySelector(".wz-stage").innerHTML = ""; render(0, focusSel); };

    function bindPane(pane) {
      pane.querySelectorAll("input:not([name^=__]), textarea").forEach((el) => {
        el.addEventListener("input", () => {
          let v = el.value;
          const kind = el.dataset.kind;
          if (kind) {
            v = en(v).replace(/\D/g, "");
            if (kind !== "money") { v = v.slice(0, NUMERIC[kind].max); el.value = fa(v); }
            else {
              v = v.replace(/^0+/, "").slice(0, 18);
              el.value = money(v);
              const h = el.closest(".wz-field").querySelector("[data-money-hint]");
              if (h) h.textContent = moneyHint(v, "برای خواسته غیرمالی خالی بگذارید");
            }
          }
          put(el.name, v);
          el.closest(".wz-field, .wz-letter")?.classList.remove("bad");
          if (el.name === "body") pane.querySelector("#wz-count").textContent = words(v);
          const op = pane.querySelector("#wz-opener");
          if (op && el.name !== "body") op.innerHTML = esc(def.opener(data)).replace(/\n/g, "<br>");
          flashSaved();
        });
      });
      pane.querySelector("form").addEventListener("submit", (e) => e.preventDefault());
      pane.querySelectorAll("input").forEach((el) => el.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        if (el.name === "__add") { addItem(); return; }
        if (el.name.startsWith("__p.")) {
          const sub = [...pane.querySelectorAll("input[name^='__p.']")];
          const j = sub.indexOf(el);
          if (j < sub.length - 1) sub[j + 1].focus(); else addPerson();
          return;
        }
        const list = [...pane.querySelectorAll("input:not([name^=__]), textarea")];
        const i = list.indexOf(el);
        if (i < list.length - 1) list[i + 1].focus(); else go(1);
      }));
    }

    function addItem(v) {
      const s = STEPS[step];
      const inp = root.querySelector("[name=__add]");
      const val = (v ?? inp.value).trim();
      if (!val) { inp.focus(); return; }
      if (!data[s.k].includes(val)) data[s.k].push(val);
      flashSaved();
      rerender("[name=__add]");
    }

    function flashSaved() {
      save();
      const el = root.querySelector("#wz-save");
      if (!el) return;
      el.textContent = "ذخیره شد ✓";
      el.classList.add("on");
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { el.textContent = "پیش‌نویس ذخیره می‌شود"; el.classList.remove("on"); }, 1400);
    }

    function validate() {
      const s = STEPS[step];
      const pane = root.querySelector(".wz-pane:last-child");
      let ok = true;
      const fail = (el, msg) => {
        const box = el.closest(".wz-field, .wz-letter, .wz-list");
        box.classList.add("bad");
        box.querySelector(".err").textContent = msg;
        if (ok && !reduced()) box.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 260 });
        if (ok) el.focus();
        ok = false;
      };
      const check = (name, f) => {
        const v = String(get(name) || "").trim();
        const el = pane.querySelector(`[name="${name}"]`);
        if (v && NUMERIC[f.type] && NUMERIC[f.type].check && !NUMERIC[f.type].check(v)) fail(el, NUMERIC[f.type].msg);
      };
      if (s.kind === "person" || s.kind === "address") stepFields(s).forEach((f) => check(`${s.who}.${f.k}`, f));
      else if (s.kind === "fields") s.fields.forEach((f) => check(f.k, f));
      else if (s.kind === "body") {
        (s.pre || []).forEach((f) => check(f.k, f));
      }
      return ok;
    }

    function go(dir) {
      if (dir > 0 && !validate()) return;
      const next = Math.min(Math.max(step + dir, 0), STEPS.length - 1);
      if (next === step) return;
      step = next;
      maxReached = Math.max(maxReached, step);
      render(dir);
    }

    function jump(i) {
      if (i === step || i > maxReached) return;
      const dir = i > step ? 1 : -1;
      if (dir > 0 && !validate()) return;
      step = i;
      render(dir);
    }

    function finish() {
      const info = def.toCase(data);
      if (!info.subject) info.subject = `${def.title} بدون موضوع`;
      if (!info.client) info.client = "مراجع بی‌نام";
      const c = hooks.addCase({ type: key, status: "review", text: fullText(), ...info, form: JSON.parse(JSON.stringify(data)) });
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      root.querySelector(".wz-stage").innerHTML = `<div class="wz-pane wz-done">
          <div class="wz-icon big">${ICONS.seal}</div>
          <h2>${def.title} ثبت شد</h2>
          <p>پرونده شماره ${fa(c.id)} برای «${esc(c.subject)}» ساخته شد و در فهرست پرونده‌ها منتظر بازبینی است.</p>
          <div class="row"><a class="btn primary" href="#cases">مشاهده پرونده‌ها</a><button class="btn" data-restart>${def.title} جدید</button></div>
        </div>`;
      root.querySelector(".wz-nav").innerHTML = "";
      root.querySelector(".wz-rail").innerHTML = "";
    }

    async function copyText() {
      try { await navigator.clipboard.writeText(def.plain(data, fullText())); hooks.toast("متن کپی شد"); }
      catch (e) { hooks.toast("کپی انجام نشد؛ متن را دستی انتخاب کنید"); }
    }

    function start() {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (e) {}
      const b = blank();
      const has = saved && saved.data;
      data = has ? { ...b, ...saved.data, d: { ...b.d, ...saved.data.d }, a: { ...b.a, ...saved.data.a } } : b;
      step = has ? Math.min(saved.step || 0, STEPS.length - 1) : 0;
      maxReached = step;
      root.innerHTML = `<div class="wz">
          <aside class="wz-rail"></aside>
          <section class="wz-main">
            ${has ? `<div class="wz-resume">پیش‌نویس قبلی شما بازیابی شد. <button type="button" class="wz-link" data-restart>شروع از اول</button></div>` : ""}
            <div class="wz-stage"></div>
            <footer class="wz-nav"></footer>
          </section>
        </div>`;
      render(0);
    }

    root.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t || t.disabled) return;
      if (t.matches("[data-next]")) go(1);
      else if (t.matches("[data-prev]")) go(-1);
      else if (t.matches("[data-jump]")) jump(Number(t.dataset.jump));
      else if (t.matches("[data-sugg]")) {
        put(t.dataset.sugg, t.dataset.v);
        const inp = root.querySelector(`[name="${t.dataset.sugg}"]`);
        inp.value = t.dataset.v;
        inp.closest(".wz-field").classList.remove("bad");
        inp.focus();
        flashSaved();
      } else if (t.matches("[data-add]")) addItem();
      else if (t.matches("[data-add-person]")) addPerson();
      else if (t.matches("[data-del-person]")) { data[STEPS[step].k].splice(Number(t.dataset.delPerson), 1); flashSaved(); rerender(); }
      else if (t.matches("[data-pick]")) addItem(t.dataset.pick);
      else if (t.matches("[data-del]")) { data[STEPS[step].k].splice(Number(t.dataset.del), 1); flashSaved(); rerender(); }
      else if (t.matches("[data-up]")) {
        const arr = data[STEPS[step].k], i = Number(t.dataset.up);
        [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
        flashSaved(); rerender();
      } else if (t.matches("[data-copy-addr]")) {
        stepFields(s0("address", "d")).forEach((f) => (data.a[f.k] = data.d[f.k]));
        rerender();
        hooks.toast(`نشانی ${def.roles.d} کپی شد`);
      } else if (t.matches("[data-print]")) window.print();
      else if (t.matches("[data-copy]")) copyText();
      else if (t.matches("[data-finish]")) finish();
      else if (t.matches("[data-restart]")) {
        try { localStorage.removeItem(DRAFT_KEY); } catch (err) {}
        start();
      }
    });

    start();
  }

  window.DocWizard = { mount, has: (k) => !!DEFS[k], title: (k) => DEFS[k] && DEFS[k].title };
}
