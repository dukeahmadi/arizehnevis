{
  const TYPES = window.DOC_TYPES;
  const STATUS = window.STATUS;
  const CASES = window.CASES;
  const TASKS = window.TASKS;

  const $ = (id) => document.getElementById(id);
  const fa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (id, cls = "") => `<svg class="${cls}"><use href="#${id}"/></svg>`;
  const typeOf = (k) => TYPES.find((t) => t.key === k);

  const NAV = [
    { hash: "home", label: "خانه", icon: "i-home" },
    { hash: "cases", label: "پرونده‌ها", icon: "i-folder", count: CASES.filter((c) => c.status !== "done").length },
    { hash: "clients", label: "مراجعین", icon: "i-users" },
    { hash: "templates", label: "قالب‌ها", icon: "i-book" },
    { hash: "reports", label: "گزارش‌ها", icon: "i-chart" },
    { hash: "settings", label: "تنظیمات", icon: "i-gear" },
  ];

  let filter = "";
  let query = "";

  /* ---------- ناوبری ---------- */
  function renderNav(current) {
    $("side-nav").innerHTML = NAV.map(
      (n) => `<a href="#${n.hash}" class="${current === n.hash ? "on" : ""}">${icon(n.icon)}<span>${n.label}</span>${
        n.count ? `<span class="count">${fa(n.count)}</span>` : ""
      }</a>`
    ).join("");

    const tab = (h, label, ic) => `<a href="#${h}" class="${current === h ? "on" : ""}">${icon(ic)}<span>${label}</span></a>`;
    $("tabbar").innerHTML =
      tab("home", "خانه", "i-home") +
      tab("cases", "پرونده‌ها", "i-folder") +
      `<span><button class="fab" id="fab" aria-label="سند جدید">${icon("i-plus")}</button></span>` +
      tab("clients", "مراجعین", "i-users") +
      tab("more", "بیشتر", "i-more");
    $("fab").addEventListener("click", openPicker);
  }

  function setMobileTitle(title) {
    const bar = document.querySelector(".m-bar");
    bar.classList.toggle("inner", !!title);
    $("m-title").textContent = title || "";
    $("m-back").hidden = !title;
  }

  /* ---------- اجزای مشترک ---------- */
  function docCards() {
    return `<section class="docs" aria-label="شروع سند جدید">${TYPES.map(
      (t, i) => `<a class="doc ${i === 0 ? "feature" : ""}" href="#doc-${t.key}">
        ${icon(t.icon, "big")}
        <h2>${t.title}</h2>
        <p>${t.desc}</p>
        <div class="foot"><span class="pill">${fa(t.open)} پرونده باز</span><span class="go">${icon("i-arrow")}</span></div>
      </a>`
    ).join("")}</section>`;
  }

  function caseRow(c) {
    const t = typeOf(c.type);
    const s = STATUS[c.status];
    return `<li class="case" data-id="${c.id}" tabindex="0">
      <span class="ic">${icon(t.icon)}</span>
      <span><b>${esc(c.subject)}</b><small>${t.title} · ${esc(c.client)}</small></span>
      <span class="end"><span class="badge ${s.tone}">${s.label}</span><small>${esc(c.date)}</small></span>
    </li>`;
  }

  function caseList(limit) {
    const rows = CASES.filter(
      (c) =>
        (!filter || c.type === filter) &&
        (!query || [c.client, c.subject, c.court, String(c.id)].some((f) => f.includes(query)))
    ).slice(0, limit || 99);
    return rows.length ? `<ul class="cases">${rows.map(caseRow).join("")}</ul>` : `<div class="empty">پرونده‌ای با این مشخصات پیدا نشد</div>`;
  }

  function chips() {
    const all = [{ key: "", title: "همه" }, ...TYPES];
    return `<div class="chips">${all
      .map((t) => `<button class="chip ${filter === t.key ? "on" : ""}" data-f="${t.key}">${t.title}</button>`)
      .join("")}</div>`;
  }

  function topBar(title, sub) {
    return `<header class="top">
      <div class="hello"><small>${sub}</small><h1>${title}</h1></div>
      <label class="search">${icon("i-search")}<input id="q" type="search" placeholder="جستجوی نام، موضوع یا شماره پرونده" value="${esc(query)}"></label>
      <button class="btn primary" id="new-btn">${icon("i-plus")}سند جدید</button>
    </header>`;
  }

  /* ---------- صفحه‌ها ---------- */
  const views = {
    home() {
      const open = CASES.filter((c) => c.status !== "done").length;
      const review = CASES.filter((c) => c.status === "review").length;
      return `${topBar("امروز چه سندی می‌نویسیم؟", "سلام مریم، صبح بخیر")}
        ${docCards()}
        <section class="stats">
          <div class="stat"><span>پرونده‌های باز</span><strong>${fa(open)}</strong><em>+۲ نسبت به دیروز</em></div>
          <div class="stat"><span>منتظر بازبینی</span><strong>${fa(review)}</strong></div>
          <div class="stat"><span>تحویل این هفته</span><strong>${fa(18)}</strong><em>+۱۲٪</em></div>
          <div class="stat"><span>مراجعین امروز</span><strong>${fa(6)}</strong></div>
        </section>
        <div class="grid2">
          <section class="panel">
            <div class="panel-h"><h3>پرونده‌های اخیر</h3><a href="#cases">همه پرونده‌ها</a></div>
            ${chips()}
            <div id="list">${caseList(5)}</div>
          </section>
          <section class="panel">
            <div class="panel-h"><h3>کارهای امروز</h3></div>
            <ul class="tasks">${TASKS.map(
              (t, i) => `<li class="task ${t.done ? "done" : ""}"><time>${t.time}</time><span>${esc(t.text)}</span>
                <input type="checkbox" data-t="${i}" ${t.done ? "checked" : ""} aria-label="انجام شد"></li>`
            ).join("")}</ul>
          </section>
        </div>
        <p class="note">داده‌های این صفحه نمونه هستند.</p>`;
    },
    cases() {
      return `${topBar("پرونده‌ها", `${fa(CASES.length)} پرونده`)}
        <section class="panel">${chips()}<div id="list">${caseList()}</div></section>`;
    },
    doc(key) {
      const t = typeOf(key);
      if (!t) return views.home();
      return `<section class="hero">${icon(t.icon, "big")}
          <div><h1>${t.title} جدید</h1><p>${t.desc}</p>
          <button class="btn gold" id="start">${icon("i-plus")}شروع ${t.title}</button></div>
        </section>
        <div class="steps">
          <div class="step"><b>مشخصات مراجع</b><small>نام، کد ملی و تماس</small></div>
          <div class="step"><b>طرف مقابل</b><small>خوانده یا مشتکی‌عنه</small></div>
          <div class="step"><b>شرح ماجرا</b><small>خواسته و دلایل</small></div>
          <div class="step"><b>بازبینی و چاپ</b><small>پیش‌نویس نهایی</small></div>
        </div>
        <p class="note">فرم مراحل ${t.title} را طبق توضیحات بعدی شما می‌سازیم. این صفحه فعلاً فقط ظاهر است.</p>
        <section class="panel" style="margin-top:22px">
          <div class="panel-h"><h3>پرونده‌های ${t.title}</h3></div>
          <ul class="cases">${CASES.filter((c) => c.type === key).map(caseRow).join("") || ""}</ul>
        </section>`;
    },
    placeholder(title) {
      return `${topBar(title, "به‌زودی")}<section class="panel empty">این بخش در مراحل بعد طراحی می‌شود.</section>`;
    },
    more() {
      return `<section class="panel"><ul class="cases">${NAV.slice(3)
        .map((n) => `<li class="case" onclick="location.hash='${n.hash}'"><span class="ic">${icon(n.icon)}</span><span><b>${n.label}</b></span><span></span></li>`)
        .join("")}</ul></section>`;
    },
  };

  const TITLES = { cases: "پرونده‌ها", clients: "مراجعین", templates: "قالب‌ها", reports: "گزارش‌ها", settings: "تنظیمات", more: "بیشتر" };

  function route() {
    const h = location.hash.slice(1) || "home";
    let html, navKey = h, mTitle = "";
    if (h.startsWith("doc-")) {
      const t = typeOf(h.slice(4));
      html = views.doc(h.slice(4));
      navKey = "home";
      mTitle = t ? t.title : "";
    } else if (h === "home") html = views.home();
    else if (h === "cases") html = views.cases();
    else if (h === "more") html = views.more();
    else if (TITLES[h]) html = views.placeholder(TITLES[h]);
    else html = views.home();
    if (h !== "home" && !h.startsWith("doc-")) mTitle = TITLES[h] || "";

    $("view").innerHTML = html;
    renderNav(navKey);
    setMobileTitle(mTitle);
    bindView();
    window.scrollTo(0, 0);
  }

  function refreshList() {
    const list = $("list");
    if (list) list.innerHTML = caseList(location.hash.slice(1) === "cases" ? 0 : 5);
    document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c.dataset.f === filter));
  }

  function bindView() {
    const q = $("q");
    if (q) q.addEventListener("input", () => { query = q.value.trim(); refreshList(); });
    const nb = $("new-btn");
    if (nb) nb.addEventListener("click", openPicker);
    const st = $("start");
    if (st) st.addEventListener("click", () => toast("فرم این بخش در مرحله بعد ساخته می‌شود"));
    document.querySelectorAll("[data-t]").forEach((cb) =>
      cb.addEventListener("change", () => {
        TASKS[cb.dataset.t].done = cb.checked;
        cb.closest(".task").classList.toggle("done", cb.checked);
      })
    );
  }

  /* ---------- برگه‌ها ---------- */
  function openSheet(html) {
    $("sheet-body").innerHTML = html;
    $("sheet").hidden = false;
  }
  function closeSheet() { $("sheet").hidden = true; }

  function openPicker() {
    openSheet(`<h3>چه سندی می‌نویسید؟</h3><p style="color:var(--muted);margin:0 0 16px">نوع سند را انتخاب کنید</p>
      <ul class="cases">${TYPES.map(
        (t) => `<li class="case" data-go="${t.key}"><span class="ic">${icon(t.icon)}</span><span><b>${t.title}</b><small>${t.desc}</small></span><span>${icon("i-arrow")}</span></li>`
      ).join("")}</ul>`);
  }

  function draft(c, t) {
    return `بسمه تعالی\n\nریاست محترم ${c.court}\n\nموضوع: ${t.title} — ${c.subject}\n\nبا سلام و احترام،\nاینجانب ${c.client} به استحضار می‌رساند ...\n\nبا تشکر\n${c.client}`;
  }

  function openCase(id) {
    const c = CASES.find((x) => x.id === id);
    if (!c) return;
    const t = typeOf(c.type);
    const s = STATUS[c.status];
    openSheet(`<span class="badge ${s.tone}">${s.label}</span>
      <h3 style="margin-top:8px">${esc(c.subject)}</h3>
      <small style="color:var(--muted)">${t.title} · پرونده ${fa(c.id)}</small>
      <dl><dt>مراجع</dt><dd>${esc(c.client)}</dd><dt>مرجع رسیدگی</dt><dd>${esc(c.court)}</dd><dt>تاریخ ثبت</dt><dd>${esc(c.date)}</dd></dl>
      <textarea aria-label="پیش‌نویس">${esc(draft(c, t))}</textarea>
      <div class="row">
        <button class="btn primary" data-set="review">ارسال برای بازبینی</button>
        <button class="btn" data-set="done">تحویل شد</button>
      </div>`);
    document.querySelectorAll("[data-set]").forEach((b) =>
      b.addEventListener("click", () => {
        c.status = b.dataset.set;
        closeSheet();
        refreshList();
        toast("وضعیت پرونده به‌روز شد");
      })
    );
  }

  let toastTimer;
  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* ---------- رویدادهای سراسری ---------- */
  document.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (chip) { filter = chip.dataset.f; refreshList(); return; }
    const go = e.target.closest("[data-go]");
    if (go) { closeSheet(); location.hash = "doc-" + go.dataset.go; return; }
    const row = e.target.closest(".case[data-id]");
    if (row) openCase(Number(row.dataset.id));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSheet();
    if (e.key === "Enter" && e.target.matches(".case[data-id]")) openCase(Number(e.target.dataset.id));
  });
  $("sheet-close").addEventListener("click", closeSheet);
  $("sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") closeSheet(); });
  $("m-back").addEventListener("click", () => (history.length > 1 ? history.back() : (location.hash = "home")));
  window.addEventListener("hashchange", route);
  route();

  /* ---------- نصب وب‌اپ ---------- */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
