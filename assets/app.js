{
  const TYPES = window.DOC_TYPES;
  const STATUS = window.STATUS;
  const CASES = window.CASES;
  const TASKS = window.TASKS;
  const WEEK = window.WEEK;
  const CASES_KEY = "arizeh.cases";
  try {
    const mine = JSON.parse(localStorage.getItem(CASES_KEY) || "[]");
    if (Array.isArray(mine)) CASES.unshift(...mine.filter((m) => m && m.id && typeOf0(m.type)));
  } catch (e) {}
  function typeOf0(k) { return window.DOC_TYPES.some((t) => t.key === k); }

  const $ = (id) => document.getElementById(id);
  const fa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (id, cls = "") => `<svg class="${cls}"><use href="#${id}"/></svg>`;
  const typeOf = (k) => TYPES.find((t) => t.key === k);

  let today = "";
  try {
    const parts = {};
    new Intl.DateTimeFormat("fa-IR-u-ca-persian", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
      .formatToParts(new Date()).forEach((p) => (parts[p.type] = p.value));
    today = `${parts.weekday}، ${parts.day} ${parts.month} ${parts.year}`;
  } catch (e) { today = ""; }
  const hour = new Date().getHours();
  const greet = hour < 12 ? "صبح بخیر" : hour < 17 ? "ظهر بخیر" : "عصر بخیر";

  const openCount = () => CASES.filter((c) => c.status !== "done").length;
  const NAV = [
    { label: "میز کار" },
    { hash: "home", label: "خانه", icon: "i-home" },
    { hash: "cases", label: "پرونده‌ها", icon: "i-folder", count: openCount },
    { hash: "clients", label: "مراجعین", icon: "i-users" },
    { label: "مدیریت" },
    { hash: "templates", label: "قالب‌ها", icon: "i-book" },
    { hash: "reports", label: "گزارش‌ها", icon: "i-chart" },
    { hash: "settings", label: "تنظیمات", icon: "i-gear" },
  ];
  const TITLES = { home: "خانه", cases: "پرونده‌ها", clients: "مراجعین", templates: "قالب‌ها", reports: "گزارش‌ها", settings: "تنظیمات", more: "بیشتر" };

  let filter = "";
  let query = "";

  /* ---------- ناوبری ---------- */
  function renderNav(current) {
    $("side-nav").innerHTML = NAV.map((n) =>
      !n.hash
        ? `<div class="label">${n.label}</div>`
        : `<a href="#${n.hash}" class="${current === n.hash ? "on" : ""}">${icon(n.icon)}<span>${n.label}</span>${
            n.count ? `<span class="count">${fa(n.count())}</span>` : ""
          }</a>`
    ).join("");

    const tab = (h, label, ic) => `<a href="#${h}" class="${current === h ? "on" : ""}">${icon(ic)}<span>${label}</span></a>`;
    $("tabbar").innerHTML =
      tab("home", "خانه", "i-home") +
      tab("cases", "پرونده‌ها", "i-folder") +
      `<span><button class="fab" data-new aria-label="سند جدید">${icon("i-plus")}</button></span>` +
      tab("clients", "مراجعین", "i-users") +
      tab("more", "بیشتر", "i-more");
  }

  function setChrome(navKey, crumb, mTitle) {
    renderNav(navKey);
    $("crumb").innerHTML = crumb;
    const bar = document.querySelector(".m-bar");
    bar.classList.toggle("inner", !!mTitle);
    $("m-title").textContent = mTitle || "";
    $("m-back").hidden = !mTitle;
  }

  /* ---------- اجزا ---------- */
  const seal = (t) => `<span class="seal">${icon(t.icon)}</span>`;

  function docCards() {
    return `<section class="docs" aria-label="شروع سند جدید">${TYPES.map(
      (t, i) => `<a class="doc" href="#doc-${t.key}" style="--d:${120 + i * 80}ms">
        ${icon(t.icon, "wm")}
        ${seal(t)}
        <h2>${t.title}</h2>
        <p>${t.desc}</p>
        <div class="foot"><span class="meta"><b>${fa(t.open)}</b> پرونده باز</span><span class="go">${icon("i-arrow")}</span></div>
      </a>`
    ).join("")}</section>`;
  }

  function caseRow(c) {
    const t = typeOf(c.type);
    const s = STATUS[c.status];
    return `<li class="case" data-id="${c.id}" tabindex="0">
      <span class="ic">${icon(t.icon)}</span>
      <span><b>${esc(c.subject)}</b><small>${t.title} · ${esc(c.client)}</small></span>
      <span class="court">${esc(c.court)}</span>
      <span class="end"><span class="badge ${s.tone}">${s.label}</span><small>${esc(c.date)}</small></span>
    </li>`;
  }

  function caseList(limit) {
    const rows = CASES.filter(
      (c) => (!filter || c.type === filter) && (!query || [c.client, c.subject, c.court, String(c.id), fa(c.id)].some((f) => f.includes(query)))
    ).slice(0, limit || 99);
    return rows.length ? `<ul class="cases">${rows.map(caseRow).join("")}</ul>` : `<div class="empty">پرونده‌ای با این مشخصات پیدا نشد</div>`;
  }

  function chips() {
    return `<div class="chips">${[{ key: "", title: "همه" }, ...TYPES]
      .map((t) => `<button class="chip ${filter === t.key ? "on" : ""}" data-f="${t.key}">${t.title}</button>`)
      .join("")}</div>`;
  }

  function weekChart() {
    const max = Math.max(...WEEK.map((w) => w.n), 1);
    const total = WEEK.reduce((a, w) => a + w.n, 0);
    const days = WEEK.filter((w) => w.n).length || 1;
    return `<section class="panel">
      <div class="panel-h"><h3>عملکرد این هفته<small>اسناد تحویل‌شده در هر روز</small></h3></div>
      <div class="week">${WEEK.map(
        (w) => `<div class="bar ${w.today ? "today" : ""}"><i style="height:${Math.max((w.n / max) * 100, 4)}%">${w.n ? `<span>${fa(w.n)}</span>` : ""}</i><small>${w.d}</small></div>`
      ).join("")}</div>
      <div class="week-sum"><span>مجموع هفته <b>${fa(total)}</b></span><span>میانگین روزانه <b>${fa((total / days).toFixed(1)).replace(".", "٫")}</b></span></div>
    </section>`;
  }

  function tasksPanel() {
    const left = TASKS.filter((t) => !t.done).length;
    return `<section class="panel">
      <div class="panel-h"><h3>کارهای امروز<small id="left">${fa(left)} کار باقی مانده</small></h3></div>
      <ul class="tasks">${TASKS.map(
        (t, i) => `<li class="task ${t.done ? "done" : ""}"><time>${t.time}</time><span>${esc(t.text)}</span>
          <input type="checkbox" data-t="${i}" ${t.done ? "checked" : ""} aria-label="انجام شد"></li>`
      ).join("")}</ul>
    </section>`;
  }

  /* ---------- صفحه‌ها ---------- */
  const views = {
    home() {
      const review = CASES.filter((c) => c.status === "review").length;
      const done = WEEK.reduce((a, w) => a + w.n, 0);
      return `<section class="masthead">
          <div class="mh-row">
            <div>
              ${today ? `<span class="date-chip">${today}</span>` : ""}
              <h1>مریم جان، ${greet}</h1>
              <p>امروز چه سندی می‌نویسیم؟ یکی از چهار نوع سند زیر را انتخاب کنید تا پرونده تازه باز شود.</p>
              <label class="search m-only">${icon("i-search")}<input class="q" type="search" placeholder="جستجوی نام، موضوع یا شماره پرونده"></label>
            </div>
            <div class="mh-stats">
              <div class="mh-stat"><span>پرونده‌های باز</span><strong>${fa(openCount())}</strong><em>+۲</em></div>
              <div class="mh-stat"><span>منتظر بازبینی</span><strong>${fa(review)}</strong></div>
              <div class="mh-stat"><span>تحویل این هفته</span><strong>${fa(done)}</strong><em>+۱۲٪</em></div>
            </div>
          </div>
        </section>
        ${docCards()}
        <div class="m-stats">
          <div><span>پرونده باز</span><strong>${fa(openCount())}</strong></div>
          <div><span>منتظر بازبینی</span><strong>${fa(review)}</strong></div>
          <div><span>تحویل هفته</span><strong>${fa(done)}</strong></div>
        </div>
        <div class="grid2">
          <section class="panel">
            <div class="panel-h"><h3>پرونده‌های اخیر<small>آخرین درخواست‌های ثبت‌شده</small></h3><a href="#cases">همه ${icon("i-arrow")}</a></div>
            ${chips()}
            <div id="list">${caseList(5)}</div>
          </section>
          <div class="col">${weekChart()}${tasksPanel()}</div>
        </div>
        <p class="note">داده‌های این صفحه نمونه هستند.</p>`;
    },
    cases() {
      return `<section class="panel">
        <div class="panel-h"><h3>همه پرونده‌ها<small>${fa(CASES.length)} پرونده</small></h3></div>
        ${chips()}<div id="list">${caseList()}</div></section>`;
    },
    doc(t) {
      const list = CASES.filter((c) => c.type === t.key);
      return `<section class="masthead hero">
          ${seal(t)}
          <div>
            <span class="date-chip">سند جدید</span>
            <h1>${t.title}</h1>
            <p>${t.desc}</p>
            <div class="row">
              <button class="btn gold" id="start">${icon("i-plus")}شروع ${t.title} جدید</button>
              <a class="btn ghost" href="#templates">نمونه‌های ${t.title}</a>
            </div>
          </div>
        </section>
        <div class="steps">
          <div class="step"><b>مشخصات مراجع</b><small>نام، کد ملی و راه تماس</small></div>
          <div class="step"><b>طرف مقابل</b><small>خوانده یا مشتکی‌عنه</small></div>
          <div class="step"><b>شرح ماجرا</b><small>خواسته و دلایل</small></div>
          <div class="step"><b>بازبینی و چاپ</b><small>پیش‌نویس نهایی</small></div>
        </div>
        <p class="callout">مراحل فرم ${t.title} را طبق توضیحات بعدی شما می‌سازیم. این صفحه فعلاً فقط ظاهر است.</p>
        <section class="panel" style="margin-top:20px">
          <div class="panel-h"><h3>پرونده‌های ${t.title}<small>${fa(list.length)} پرونده</small></h3></div>
          ${list.length ? `<ul class="cases">${list.map(caseRow).join("")}</ul>` : `<div class="empty">هنوز پرونده‌ای ثبت نشده</div>`}
        </section>`;
    },
    placeholder(title) {
      return `<section class="panel empty"><h3 style="color:var(--ink);margin:0 0 6px">${title}</h3>این بخش در مراحل بعد طراحی می‌شود.</section>`;
    },
    more() {
      return `<section class="panel"><ul class="cases">${NAV.filter((n) => n.hash && !["home", "cases", "clients"].includes(n.hash))
        .map((n) => `<li class="case" data-href="${n.hash}"><span class="ic">${icon(n.icon)}</span><span><b>${n.label}</b></span><span></span><span>${icon("i-arrow")}</span></li>`)
        .join("")}</ul></section>`;
    },
  };

  function route() {
    const h = location.hash.slice(1) || "home";
    let html, navKey = h, crumb, mTitle = "";
    const wk = h.startsWith("new-") ? h.slice(4) : "";
    const isWiz = !!wk && window.DocWizard.has(wk);
    document.body.classList.toggle("wizard-on", isWiz);
    if (isWiz) {
      const title = window.DocWizard.title(wk);
      $("view").innerHTML = `<div id="wiz"></div>`;
      setChrome("home", `<a href="#home">خانه</a> / <a href="#doc-${wk}">${title}</a> / <b>${title} جدید</b>`, `${title} جدید`);
      window.DocWizard.mount($("wiz"), { addCase, toast }, wk);
      window.scrollTo(0, 0);
      onScroll();
      return;
    }
    if (h.startsWith("doc-") && typeOf(h.slice(4))) {
      const t = typeOf(h.slice(4));
      html = views.doc(t);
      navKey = "home";
      crumb = `<a href="#home">خانه</a> / <b>${t.title}</b>`;
      mTitle = t.title;
    } else if (h === "cases") html = views.cases();
    else if (h === "more") html = views.more();
    else if (TITLES[h] && h !== "home") html = views.placeholder(TITLES[h]);
    else { html = views.home(); navKey = "home"; }

    if (!crumb) crumb = navKey === "home" ? `<b>میز کار</b>` : `<a href="#home">خانه</a> / <b>${TITLES[navKey]}</b>`;
    if (!mTitle && navKey !== "home") mTitle = TITLES[navKey] || "";

    $("view").innerHTML = html;
    setChrome(navKey, crumb, mTitle);
    bindView();
    window.scrollTo(0, 0);
    onScroll();
  }

  function refreshList() {
    const list = $("list");
    if (list) list.innerHTML = caseList(location.hash.slice(1) === "cases" ? 0 : 5);
    document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c.dataset.f === filter));
  }

  function bindView() {
    document.querySelectorAll(".q").forEach((q) => {
      q.value = query;
      q.oninput = () => {
        query = q.value.trim();
        if (!$("list")) { location.hash = "cases"; return; }
        refreshList();
      };
    });
    const st = $("start");
    if (st) st.addEventListener("click", () => {
      const k = location.hash.slice(5);
      if (window.DocWizard.has(k)) location.hash = "new-" + k;
      else toast("فرم این بخش در مرحله بعد ساخته می‌شود");
    });
    document.querySelectorAll("[data-t]").forEach((cb) =>
      cb.addEventListener("change", () => {
        TASKS[cb.dataset.t].done = cb.checked;
        cb.closest(".task").classList.toggle("done", cb.checked);
        $("left").textContent = `${fa(TASKS.filter((t) => !t.done).length)} کار باقی مانده`;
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
    openSheet(`<h3>چه سندی می‌نویسید؟</h3><p class="sub">نوع سند را انتخاب کنید</p>
      <div class="pick">${TYPES.map((t) => `<a href="#${window.DocWizard.has(t.key) ? "new-" : "doc-"}${t.key}" data-close>${seal(t)}<b>${t.title}</b><small>${t.desc}</small></a>`).join("")}</div>`);
  }

  function addCase(c) {
    const id = Math.max(...CASES.map((x) => x.id)) + 1;
    const rec = { id, date: "همین الان", ...c };
    CASES.unshift(rec);
    const t = typeOf(c.type);
    if (t) t.open += 1;
    try {
      const mine = JSON.parse(localStorage.getItem(CASES_KEY) || "[]");
      mine.unshift(rec);
      localStorage.setItem(CASES_KEY, JSON.stringify(mine.slice(0, 200)));
    } catch (e) {}
    return rec;
  }

  function draft(c, t) {
    if (c.text) return c.text;
    return `بسمه تعالی\n\nریاست محترم ${c.court}\n\nموضوع: ${t.title} — ${c.subject}\n\nبا سلام و احترام،\nاینجانب ${c.client} به استحضار می‌رساند ...\n\nبا تشکر\n${c.client}`;
  }

  function openCase(id) {
    const c = CASES.find((x) => x.id === id);
    if (!c) return;
    const t = typeOf(c.type);
    const s = STATUS[c.status];
    openSheet(`<span class="badge ${s.tone}">${s.label}</span>
      <h3>${esc(c.subject)}</h3>
      <p class="sub">${t.title} · پرونده ${fa(c.id)}</p>
      <dl><dt>مراجع</dt><dd>${esc(c.client)}</dd><dt>مرجع رسیدگی</dt><dd>${esc(c.court)}</dd><dt>تاریخ ثبت</dt><dd>${esc(c.date)}</dd></dl>
      <textarea class="paper" aria-label="پیش‌نویس">${esc(draft(c, t))}</textarea>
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

  function onScroll() {
    document.querySelector(".m-bar").classList.toggle("solid", window.scrollY > 40);
  }

  /* ---------- رویدادها ---------- */
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-new]")) { openPicker(); return; }
    if (e.target.closest("[data-close]")) { closeSheet(); return; }
    const chip = e.target.closest(".chip");
    if (chip) { filter = chip.dataset.f; refreshList(); return; }
    const link = e.target.closest("[data-href]");
    if (link) { location.hash = link.dataset.href; return; }
    const row = e.target.closest(".case[data-id]");
    if (row) openCase(Number(row.dataset.id));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSheet();
    if (e.key === "Enter" && e.target.matches(".case[data-id]")) openCase(Number(e.target.dataset.id));
    if (e.key === "/" && !e.target.matches("input, textarea")) {
      const q = document.querySelector(".d-top .q");
      if (q && q.offsetParent) { e.preventDefault(); q.focus(); }
    }
  });
  $("sheet-close").addEventListener("click", closeSheet);
  $("sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") closeSheet(); });
  $("m-back").addEventListener("click", () => (history.length > 1 ? history.back() : (location.hash = "home")));
  window.addEventListener("hashchange", route);
  window.addEventListener("scroll", onScroll, { passive: true });
  route();

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
