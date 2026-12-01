(function () {
  const requests = window.SAMPLE_REQUESTS;
  const labels = window.STATUS_LABELS;
  const toFa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

  const $ = (id) => document.getElementById(id);
  const body = $("requests-body");
  const search = $("search");
  const filter = $("status-filter");

  function renderStats() {
    const count = (s) => requests.filter((r) => r.status === s).length;
    const items = [
      ["کل درخواست‌ها", requests.length],
      [labels.new, count("new")],
      [labels.in_progress, count("in_progress")],
      [labels.review, count("review")],
      [labels.done, count("done")],
    ];
    $("stats").innerHTML = items
      .map(([t, v]) => `<div class="stat"><span>${t}</span><strong>${toFa(v)}</strong></div>`)
      .join("");
  }

  function renderTable() {
    const q = search.value.trim();
    const s = filter.value;
    const rows = requests.filter(
      (r) => (!s || r.status === s) && (!q || [r.client, r.subject, r.authority].some((f) => f.includes(q)))
    );
    body.innerHTML = rows.length
      ? rows
          .map(
            (r) => `<tr data-id="${r.id}">
              <td>${toFa(r.id)}</td><td>${r.client}</td><td>${r.subject}</td>
              <td>${r.authority}</td><td>${r.date}</td>
              <td><span class="badge ${r.status}">${labels[r.status]}</span></td></tr>`
          )
          .join("")
      : `<tr><td colspan="6" style="text-align:center;color:var(--muted)">موردی یافت نشد</td></tr>`;
  }

  function draftFor(r) {
    return `بسمه تعالی\n\nریاست محترم ${r.authority}\n\nبا سلام و احترام،\nاینجانب ${r.client} در خصوص «${r.subject}» به استحضار می‌رساند:\n${r.description}\n\nلذا خواهشمند است دستور فرمایید اقدام لازم معمول گردد.\n\nبا تشکر\n${r.client}`;
  }

  function openDrawer(id) {
    const r = requests.find((x) => x.id === id);
    if (!r) return;
    $("drawer-content").innerHTML = `
      <h3>درخواست شماره ${toFa(r.id)}</h3>
      <dl>
        <dt>مراجع</dt><dd>${r.client}</dd>
        <dt>موضوع</dt><dd>${r.subject}</dd>
        <dt>مرجع رسیدگی</dt><dd>${r.authority}</dd>
        <dt>وضعیت</dt><dd><span class="badge ${r.status}">${labels[r.status]}</span></dd>
      </dl>
      <h4>پیش‌نویس عریضه</h4>
      <textarea>${draftFor(r)}</textarea>
      <div class="actions">
        <button class="btn primary" data-set="review">ارسال برای بازبینی</button>
        <button class="btn" data-set="done">علامت تحویل شده</button>
        <button class="btn" onclick="window.print()">چاپ</button>
      </div>`;
    $("drawer-content").querySelectorAll("[data-set]").forEach((b) =>
      b.addEventListener("click", () => {
        r.status = b.dataset.set;
        renderStats();
        renderTable();
        openDrawer(id);
      })
    );
    $("drawer").hidden = false;
  }

  body.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-id]");
    if (tr) openDrawer(Number(tr.dataset.id));
  });
  $("drawer-close").addEventListener("click", () => ($("drawer").hidden = true));
  $("drawer").addEventListener("click", (e) => {
    if (e.target.id === "drawer") $("drawer").hidden = true;
  });
  search.addEventListener("input", renderTable);
  filter.addEventListener("change", renderTable);

  document.querySelectorAll("nav a").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelectorAll("nav a").forEach((x) => x.classList.remove("active"));
      a.classList.add("active");
      $("view-title").textContent = a.textContent;
    })
  );

  renderStats();
  renderTable();
})();
