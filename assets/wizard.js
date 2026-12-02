/* فرم مرحله‌به‌مرحله اظهارنامه */
{
  const DRAFT_KEY = "arizeh.ezharnameh.draft";
  const fa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const en = (s) => String(s).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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
    { k: "nid", label: "شماره ملی", ph: "۱۰ رقم", req: true, nid: true },
  ];
  const ADDRESS = [
    { k: "city", label: "شهر", ph: "مثلاً تهران", req: true },
    { k: "street", label: "خیابان", ph: "مثلاً خیابان آزادی", req: true, wide: true },
    { k: "alley", label: "کوچه", ph: "اگر ندارد خالی بگذارید" },
    { k: "plate", label: "شماره / پلاک", ph: "مثلاً ۱۲، واحد ۳", req: true },
  ];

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

  const STEPS = [
    { key: "d-id", who: "d", title: "مشخصات اظهارکننده", sub: "کسی که اظهارنامه را می‌فرستد", short: "اظهارکننده", icon: "person", fields: PERSON },
    { key: "d-addr", who: "d", title: "محل اقامت اظهارکننده", sub: "نشانی کامل اظهارکننده", short: "نشانی اظهارکننده", icon: "pin", fields: ADDRESS },
    { key: "a-id", who: "a", title: "مشخصات مخاطب", sub: "کسی که اظهارنامه به او ابلاغ می‌شود", short: "مخاطب", icon: "person2", fields: PERSON },
    { key: "a-addr", who: "a", title: "محل اقامت مخاطب", sub: "نشانی کامل برای ابلاغ", short: "نشانی مخاطب", icon: "pin", fields: ADDRESS },
    { key: "subject", title: "موضوع اظهارنامه", sub: "در یک جمله کوتاه بنویسید", short: "موضوع", icon: "pen" },
    { key: "body", title: "متن اظهارنامه", sub: "مقدمه رسمی آماده است؛ ادامه متن را بنویسید", short: "متن", icon: "doc" },
    { key: "review", title: "بازبینی و چاپ", sub: "همه‌چیز را یک بار دیگر ببینید", short: "بازبینی", icon: "seal" },
  ];
  const SUBJECTS = ["مطالبه وجه", "تخلیه ملک استیجاری", "فسخ قرارداد", "الزام به انجام تعهد", "تحویل مبیع", "پرداخت اجاره‌بها"];

  const blank = () => ({
    d: { first: "", last: "", father: "", nid: "", city: "", street: "", alley: "", plate: "" },
    a: { first: "", last: "", father: "", nid: "", city: "", street: "", alley: "", plate: "" },
    subject: "", body: "",
  });

  let data, step, root, hooks;

  const fullName = (p) => [p.first, p.last].filter(Boolean).join(" ").trim();
  const address = (p) => [p.city, p.street, p.alley && `کوچه ${p.alley}`, p.plate && `پلاک ${p.plate}`].filter(Boolean).join(" – ");
  const opener = () =>
    `با سلام و تقدیم احترام، ${fullName(data.a) || "مخاطب"} محترم\nمطابق ماده ۱۵۶ قانون آیین دادرسی مدنی، موارد ذیل رسماً و قانوناً به شما ابلاغ می‌شود :`;
  const fullText = () => `${opener()}\n${data.body.trim()}`;

  function save() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ data, step })); } catch (e) {}
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (s && s.data) return s;
    } catch (e) {}
    return null;
  }

  /* ---------- ساخت صفحه ---------- */
  function stepper() {
    const pct = Math.round((step / (STEPS.length - 1)) * 100);
    return `<ol class="wz-steps">${STEPS.map(
      (s, i) => `<li class="${i < step ? "done" : i === step ? "now" : ""}"><button type="button" data-jump="${i}" ${i > maxReached ? "disabled" : ""}>
        <span class="n">${i < step ? "✓" : fa(i + 1)}</span><span class="t">${s.short}</span></button></li>`
    ).join("")}</ol>
    <div class="wz-meter" aria-hidden="true"><i style="width:${pct}%"></i></div>`;
  }

  function fieldHtml(who, f) {
    const v = data[who][f.k];
    return `<label class="wz-field ${f.wide ? "wide" : ""}">
      <span>${f.label}${f.req ? ' <b aria-hidden="true">*</b>' : ""}</span>
      <input name="${who}.${f.k}" value="${esc(f.nid ? fa(v) : v)}" placeholder="${f.ph}" autocomplete="off"
        ${f.nid ? 'inputmode="numeric" maxlength="10" dir="ltr" class="num"' : ""} ${f.req ? "required" : ""}>
      <em class="err"></em>
    </label>`;
  }

  function paneHtml() {
    const s = STEPS[step];
    let body = "";
    if (s.fields) {
      const tag = s.who === "d" ? "اظهارکننده" : "مخاطب";
      body = `<div class="wz-grid">${s.fields.map((f) => fieldHtml(s.who, f)).join("")}</div>
        ${s.key === "a-addr" ? `<button type="button" class="wz-link" data-copy-addr>همان نشانی اظهارکننده</button>` : ""}
        <p class="wz-hint">${tag} · فیلدهای ستاره‌دار لازم‌اند</p>`;
    } else if (s.key === "subject") {
      body = `<label class="wz-field wide"><span>موضوع <b>*</b></span>
          <input name="subject" value="${esc(data.subject)}" placeholder="مثلاً مطالبه وجه یک فقره چک" required><em class="err"></em></label>
        <div class="wz-sugg">${SUBJECTS.map((t) => `<button type="button" class="chip" data-sugg="${t}">${t}</button>`).join("")}</div>`;
    } else if (s.key === "body") {
      body = `<div class="wz-letter">
          <div class="wz-opener">${esc(opener()).replace("\n", "<br>")}</div>
          <textarea name="body" placeholder="ادامه متن اظهارنامه را اینجا بنویسید…" required>${esc(data.body)}</textarea>
          <em class="err"></em>
          <div class="wz-count"><span id="wz-count">${fa(data.body.trim().split(/\s+/).filter(Boolean).length)}</span> کلمه</div>
        </div>`;
    } else {
      body = reviewHtml();
    }
    return `<div class="wz-pane">
      <div class="wz-head">
        <div class="wz-icon">${ICONS[s.icon]}</div>
        <div><small>مرحله ${fa(step + 1)} از ${fa(STEPS.length)}</small><h2>${s.title}</h2><p>${s.sub}</p></div>
      </div>
      <form class="wz-form" novalidate>${body}</form>
    </div>`;
  }

  function reviewHtml() {
    const row = (label, p) => `<tr><th>${label}</th><td>${esc(p.first)}</td><td>${esc(p.last)}</td><td>${esc(p.father)}</td><td class="num">${fa(p.nid)}</td><td>${esc(address(p))}</td></tr>`;
    return `<article class="ez-paper" id="ez-print">
        <h1>اظهارنامه</h1>
        <div class="ez-scroll"><table class="ez-table">
          <thead><tr><th>مشخصات طرفین</th><th>نام</th><th>نام خانوادگی</th><th>نام پدر</th><th>شماره ملی</th><th>محل اقامت<small>شهر – خیابان – کوچه – شماره – پلاک</small></th></tr></thead>
          <tbody>${row("اظهارکننده", data.d)}${row("مخاطب", data.a)}</tbody>
        </table></div>
        <div class="ez-subject"><b>موضوع اظهارنامه:</b> ${esc(data.subject)}</div>
        <div class="ez-body">${esc(fullText()).replace(/\n/g, "<br>")}</div>
        <div class="ez-sign"><span>نام و امضای اظهارکننده</span><b>${esc(fullName(data.d))}</b></div>
      </article>
      <div class="wz-edit">
        ${STEPS.slice(0, -1).map((s, i) => `<button type="button" class="chip" data-jump="${i}">ویرایش ${s.short}</button>`).join("")}
      </div>`;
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

  let maxReached = 0;

  function render(dir) {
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

    const first = pane.querySelector("input, textarea");
    if (first && window.matchMedia("(min-width: 900px)").matches) setTimeout(() => first.focus({ preventScroll: true }), 120);
    root.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
    save();
  }

  function bindPane(pane) {
    pane.querySelectorAll("input, textarea").forEach((el) => {
      el.addEventListener("input", () => {
        const [who, k] = el.name.includes(".") ? el.name.split(".") : [null, el.name];
        let v = el.value;
        if (k === "nid") { v = en(v).replace(/\D/g, "").slice(0, 10); el.value = fa(v); }
        if (who) data[who][k] = v; else data[k] = v;
        el.closest(".wz-field, .wz-letter")?.classList.remove("bad");
        if (k === "body") pane.querySelector("#wz-count").textContent = fa(v.trim().split(/\s+/).filter(Boolean).length);
        flashSaved();
      });
    });
    pane.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); go(1); });
    pane.querySelectorAll("input").forEach((el) => el.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const list = [...pane.querySelectorAll("input")];
      const i = list.indexOf(el);
      if (i < list.length - 1) list[i + 1].focus(); else go(1);
    }));
  }

  let saveTimer;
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
      const box = el.closest(".wz-field, .wz-letter");
      box.classList.add("bad");
      box.querySelector(".err").textContent = msg;
      if (ok && !reduced()) box.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 260 });
      if (ok) el.focus();
      ok = false;
    };
    if (s.fields) {
      s.fields.forEach((f) => {
        const el = pane.querySelector(`[name="${s.who}.${f.k}"]`);
        const v = data[s.who][f.k].trim();
        if (f.req && !v) fail(el, `${f.label} را وارد کنید`);
        else if (f.nid && !validNid(v)) fail(el, "شماره ملی معتبر نیست");
      });
    } else if (s.key === "subject" && !data.subject.trim()) fail(pane.querySelector("[name=subject]"), "موضوع را بنویسید");
    else if (s.key === "body" && data.body.trim().length < 10) fail(pane.querySelector("[name=body]"), "متن اظهارنامه را کامل‌تر بنویسید");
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
    const c = hooks.addCase({
      type: "ezharnameh",
      client: fullName(data.d),
      subject: data.subject.trim(),
      court: "دفتر خدمات الکترونیک قضایی",
      status: "review",
      text: fullText(),
      parties: { d: { ...data.d }, a: { ...data.a } },
    });
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
    root.querySelector(".wz-stage").innerHTML = `<div class="wz-pane wz-done">
        <div class="wz-icon big">${ICONS.seal}</div>
        <h2>اظهارنامه ثبت شد</h2>
        <p>پرونده شماره ${fa(c.id)} برای «${esc(c.subject)}» ساخته شد و در فهرست پرونده‌ها منتظر بازبینی است.</p>
        <div class="row"><a class="btn primary" href="#cases">مشاهده پرونده‌ها</a><button class="btn" data-restart>اظهارنامه جدید</button></div>
      </div>`;
    root.querySelector(".wz-nav").innerHTML = "";
    root.querySelector(".wz-rail").innerHTML = "";
  }

  async function copyText() {
    const parts = [
      "اظهارنامه",
      `اظهارکننده: ${fullName(data.d)} فرزند ${data.d.father}، شماره ملی ${data.d.nid}، نشانی: ${address(data.d)}`,
      `مخاطب: ${fullName(data.a)} فرزند ${data.a.father}، شماره ملی ${data.a.nid}، نشانی: ${address(data.a)}`,
      `موضوع اظهارنامه: ${data.subject}`,
      "",
      fullText(),
    ].join("\n");
    try { await navigator.clipboard.writeText(parts); hooks.toast("متن کپی شد"); }
    catch (e) { hooks.toast("کپی انجام نشد؛ متن را دستی انتخاب کنید"); }
  }

  function mount(el, h) {
    root = el;
    hooks = h;
    const saved = load();
    data = saved ? { ...blank(), ...saved.data, d: { ...blank().d, ...saved.data.d }, a: { ...blank().a, ...saved.data.a } } : blank();
    step = saved ? Math.min(saved.step || 0, STEPS.length - 1) : 0;
    maxReached = step;
    root.innerHTML = `<div class="wz">
        <aside class="wz-rail"></aside>
        <section class="wz-main">
          ${saved ? `<div class="wz-resume">پیش‌نویس قبلی شما بازیابی شد. <button type="button" class="wz-link" data-restart>شروع از اول</button></div>` : ""}
          <div class="wz-stage"></div>
          <footer class="wz-nav"></footer>
        </section>
      </div>`;
    render(0);
    if (root.dataset.bound) return;
    root.dataset.bound = "1";

    root.addEventListener("click", (e) => {
      const t = e.target.closest("button, [data-jump]");
      if (!t) return;
      if (t.matches("[data-next]")) go(1);
      else if (t.matches("[data-prev]")) go(-1);
      else if (t.matches("[data-jump]")) jump(Number(t.dataset.jump));
      else if (t.matches("[data-sugg]")) {
        const inp = root.querySelector("[name=subject]");
        inp.value = data.subject = t.dataset.sugg;
        inp.closest(".wz-field").classList.remove("bad");
        inp.focus();
        flashSaved();
      } else if (t.matches("[data-copy-addr]")) {
        ADDRESS.forEach((f) => (data.a[f.k] = data.d[f.k]));
        root.querySelector(".wz-pane:last-child").remove();
        render(0);
        hooks.toast("نشانی اظهارکننده کپی شد");
      } else if (t.matches("[data-print]")) window.print();
      else if (t.matches("[data-copy]")) copyText();
      else if (t.matches("[data-finish]")) finish();
      else if (t.matches("[data-restart]")) {
        try { localStorage.removeItem(DRAFT_KEY); } catch (err) {}
        mount(root, hooks);
      }
    });
  }

  window.Ezharnameh = { mount };
}
