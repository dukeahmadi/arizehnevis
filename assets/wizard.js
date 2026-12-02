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
            sugg: ["مطالبه وجه", "تخلیه ملک استیجاری", "فسخ قرارداد", "الزام به انجام تعهد", "تحویل مبیع", "پرداخت اجاره‌بها"] }] },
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
              sugg: ["مطالبه وجه چک", "مطالبه وجه سفته", "الزام به تنظیم سند رسمی", "تخلیه ملک استیجاری", "مطالبه مهریه", "مطالبه خسارت تأخیر تأدیه", "فسخ قرارداد"] },
            { k: "value", label: "بهای خواسته (ریال)", ph: "مثلاً ۵۰۰٬۰۰۰٬۰۰۰", type: "money", wide: true, hint: "برای خواسته غیرمالی خالی بگذارید" },
          ] },
        { kind: "list", k: "evidence", title: "دلایل و منضمات دادخواست", sub: "مدارکی که پیوست دادخواست می‌شود", short: "دلایل", icon: "clip",
          ph: "مثلاً تصویر مصدق چک شماره …",
          sugg: ["تصویر مصدق چک", "گواهی عدم پرداخت بانک", "تصویر مصدق قرارداد", "استشهادیه", "شهادت شهود", "کارشناسی", "تصویر مصدق سند مالکیت", "رسید پرداخت"] },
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

  /* ======================= موتور فرم ======================= */
  function mount(root, hooks, key) {
    const def = DEFS[key];
    const DRAFT_KEY = `arizeh.${key}.draft`;
    const STEPS = def.steps;
    const blank = () => ({ d: emptyParty(), a: emptyParty(), ...JSON.parse(JSON.stringify(def.extra)) });
    let data, step, maxReached, saveTimer;

    const fullText = () => `${def.opener(data)}\n${(data.body || "").trim()}`;
    const save = () => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ data, step })); } catch (e) {} };
    const get = (name) => { const [a, b] = name.split("."); return b ? data[a][b] : data[a]; };
    const put = (name, v) => { const [a, b] = name.split("."); if (b) data[a][b] = v; else data[a] = v; };
    const moneyHint = (v, h) => (v && v.length > 1 ? `معادل ${money(String(Math.floor(Number(v) / 10)))} تومان` : h || "");

    function fieldHtml(name, f) {
      const v = get(name);
      const shown = f.type === "nid" ? fa(v) : f.type === "money" ? money(v) : v;
      const attrs = f.type === "nid" ? 'inputmode="numeric" maxlength="10" dir="ltr" class="num" data-kind="nid"' : f.type === "money" ? 'inputmode="numeric" dir="ltr" class="num" data-kind="money"' : "";
      return `<label class="wz-field ${f.wide ? "wide" : ""}">
        <span>${f.label}${f.req ? ' <b aria-hidden="true">*</b>' : ""}</span>
        <input name="${name}" value="${esc(shown)}" placeholder="${f.ph}" autocomplete="off" ${attrs} ${f.req ? "required" : ""}>
        ${f.type === "money" ? `<small class="wz-sub" data-money-hint>${moneyHint(v, f.hint)}</small>` : f.hint ? `<small class="wz-sub">${f.hint}</small>` : ""}
        <em class="err"></em>
        ${f.sugg ? `<div class="wz-sugg">${f.sugg.map((t) => `<button type="button" class="chip" data-sugg="${name}" data-v="${t}">${t}</button>`).join("")}</div>` : ""}
      </label>`;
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
        const fields = s.kind === "person" ? PERSON : ADDRESS;
        body = `<div class="wz-grid">${fields.map((f) => fieldHtml(`${s.who}.${f.k}`, f)).join("")}</div>
          ${s.kind === "address" && s.who === "a" ? `<button type="button" class="wz-link" data-copy-addr>همان نشانی ${def.roles.d}</button>` : ""}
          <p class="wz-hint">${def.roles[s.who]} · فیلدهای ستاره‌دار لازم‌اند</p>`;
      } else if (s.kind === "fields") {
        body = `<div class="wz-grid">${s.fields.map((f) => fieldHtml(f.k, f)).join("")}</div>`;
      } else if (s.kind === "list") {
        body = listHtml(s);
      } else if (s.kind === "body") {
        body = `${s.pre ? `<div class="wz-grid wz-pre">${s.pre.map((f) => fieldHtml(f.k, f)).join("")}</div>` : ""}
          <div class="wz-letter">
            <div class="wz-opener" id="wz-opener">${esc(def.opener(data)).replace(/\n/g, "<br>")}</div>
            <textarea name="body" placeholder="ادامه متن را اینجا بنویسید…" required>${esc(data.body)}</textarea>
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
      pane.querySelectorAll("input:not([name=__add]), textarea").forEach((el) => {
        el.addEventListener("input", () => {
          let v = el.value;
          const kind = el.dataset.kind;
          if (kind) {
            v = en(v).replace(/\D/g, "");
            if (kind === "nid") { v = v.slice(0, 10); el.value = fa(v); }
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
        const list = [...pane.querySelectorAll("input:not([name=__add]), textarea")];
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
        if (f.req && !v) fail(el, `${f.label} را وارد کنید`);
        else if (f.type === "nid" && !validNid(v)) fail(el, "شماره ملی معتبر نیست");
      };
      if (s.kind === "person") PERSON.forEach((f) => check(`${s.who}.${f.k}`, f));
      else if (s.kind === "address") ADDRESS.forEach((f) => check(`${s.who}.${f.k}`, f));
      else if (s.kind === "fields") s.fields.forEach((f) => check(f.k, f));
      else if (s.kind === "list" && !data[s.k].length) fail(pane.querySelector("[name=__add]"), "دست‌کم یک مورد اضافه کنید");
      else if (s.kind === "body") {
        (s.pre || []).forEach((f) => check(f.k, f));
        if (ok && (data.body || "").trim().length < 10) fail(pane.querySelector("[name=body]"), "متن را کامل‌تر بنویسید");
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
      const c = hooks.addCase({ type: key, status: "review", text: fullText(), ...def.toCase(data), form: JSON.parse(JSON.stringify(data)) });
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
      else if (t.matches("[data-pick]")) addItem(t.dataset.pick);
      else if (t.matches("[data-del]")) { data[STEPS[step].k].splice(Number(t.dataset.del), 1); flashSaved(); rerender(); }
      else if (t.matches("[data-up]")) {
        const arr = data[STEPS[step].k], i = Number(t.dataset.up);
        [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
        flashSaved(); rerender();
      } else if (t.matches("[data-copy-addr]")) {
        ADDRESS.forEach((f) => (data.a[f.k] = data.d[f.k]));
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
