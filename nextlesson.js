/* بطاقة «حصصي القادمة» الموحّدة — الطالب والمعلم وولي الأمر
   TilawaNext.head(title) · .card(lesson, opts) · .mini(lesson, opts) · .empty(title, sub) · .fillWho(root, map) */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ar = s => String(s).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
  const sv = (p, a) => `<svg class="nli" viewBox="0 0 24 24" aria-hidden="true"${a || ""}>${p}</svg>`;
  const IC = {
    cal: sv('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="8.5" cy="14.5" r=".9"/><circle cx="12" cy="14.5" r=".9"/><circle cx="15.5" cy="14.5" r=".9"/>'),
    clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    play: sv('<path d="M7 4.5v15l12-7.5z"/>'),
    user: sv('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>'),
    users: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14a5.5 5.5 0 0 1 5.5 5.5"/>'),
    globe: sv('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
    book: sv('<path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/>'),
    link: sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>')
  };
  const EARLY = 15 * 6e4;
  const span = l => { const s = new Date(l.starts_at).getTime(); return { s, e: s + (+l.duration_min || 30) * 6e4, n: Date.now() }; };
  const short = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)); if (m < 60) return "بعد " + ar(m) + " د"; const h = Math.floor(m / 60); return h < 24 ? "بعد " + ar(h) + " س" : "بعد " + ar(Math.round(h / 24)) + " يوم"; };
  const left = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)); if (m < 60) return "بعد " + ar(m) + " دقيقة"; const h = Math.floor(m / 60); if (h < 24) return "بعد " + ar(h) + " ساعة"; return "بعد " + ar(Math.round(h / 24)) + " يوم"; };
  /* cd = true: يُضاف العدّ التنازلي في الشارة (ولي الأمر لا يملك زر دخول) */
  function chip(l, cd) {
    const { s, e, n } = span(l);
    if (n > e) return { k: "done", t: "انتهى وقت الحصة" };
    if (n >= s) return { k: "live", t: "الحصة جارية الآن" };
    if (n >= s - EARLY) return { k: "open", t: "الفصل مفتوح الآن" + (cd ? " • تبدأ " + left(s - n) : "") };
    return { k: "", t: "الحصة القادمة" + (cd ? " • " + left(s - n) : "") };
  }
  const chipHtml = (l, cd) => { const c = chip(l, cd); return `<span class="nl-chip ${c.k}" data-nl-chip>${IC.clock}<b>${esc(c.t)}</b></span>`; };

  /* يفصل نص الموعد إلى: اليوم + الوقت + (وقت الطرف الآخر وبلده) ليُعرض في صفوف مرتبة بدل سطر طويل */
  const TM = /([\d٠-٩]{1,2}[:٫.][\d٠-٩]{2}\s*[صم]?)\s*$/;
  const clean = s => String(s || "").replace(/[\u200e\u200f\u061c\u202a-\u202e]/g, "").replace(/\s+/g, " ").trim();
  function parseWhen(w) {
    w = clean(w); if (!w) return null;
    const parts = w.split(/\s*[•·|]\s*/), main = parts[0], alt = parts.slice(1).join(" ");
    const m = main.match(TM), r = { day: m ? main.slice(0, m.index).replace(/[،,\s]+$/, "") : main, time: m ? m[1] : "", alt: "", altTz: "" };
    if (alt) { const a = alt.match(/^(.*?)\s*بتوقيت\s+(.+)$/); if (a) { r.alt = a[1].trim(); r.altTz = a[2].trim(); } else r.alt = alt; }
    return r;
  }
  function rows(o) {
    const out = [];
    if (o.who != null || o.whoKey != null) out.push(`<div class="nl-r nl-who">${IC.user}<span class="nl-tx">${who(o)}</span></div>`);
    const p = parseWhen(o.when);
    if (p) {
      out.push(`<div class="nl-r nl-wh">${IC.cal}<span class="nl-tx">${esc(p.day)}</span>${p.time ? `<span class="nl-time">${IC.clock}<bdi>${esc(p.time)}</bdi></span>` : ""}</div>`);
      if (p.alt) out.push(`<div class="nl-r nl-tz">${IC.globe}<span class="nl-tx"><bdi>${esc(p.alt)}</bdi>${p.altTz ? " بتوقيت " + esc(p.altTz) : ""}</span></div>`);
    }
    return out.join("");
  }

  function head(title) {
    return `<div class="nl-head"><i class="nl-ln"></i><h3 class="nl-pill"><span>${esc(title || "حصصي القادمة")}</span><em>${IC.cal}</em></h3><i class="nl-ln"></i></div>`;
  }
  function who(o) { return `<span${o.whoKey != null ? ` data-nl-who="${esc(o.whoKey)}"` : ""}>${esc(o.who || "")}</span>`; }
  function joinHtml(l) {
    const C = window.TilawaClass; if (!C) return "";
    const w = C.windowState(l.starts_at, l.duration_min);
    if (w.s === "over") return `<span class="nl-over">انتهت الحصة</span>`;
    const open = w.s === "open", m = +l.duration_min || 30;
    return `<button type="button" class="tc-join nl-go${open ? " live" : ""}" data-tcj="${esc(l.id)}" data-s="${esc(l.starts_at)}" data-m="${m}"><i>${IC.play}</i><span>${open ? "ادخل فصل تلاوة الذكي" : "الفصل يفتح " + short(w.wait)}</span></button>`;
  }
  /* o: { who, whoKey, when, subject, join:true|false, note } */
  function card(l, o) {
    o = o || {};
    const c = chip(l), m = +l.duration_min || 30;
    const act = o.join === false ? (o.note ? `<div class="nl-note">${o.note}</div>` : "") : joinHtml(l);
    return `<article class="nl-card${o.cls ? " " + o.cls : ""}" data-nl data-s="${esc(l.starts_at)}" data-m="${m}"${o.join === false ? ' data-cd="1"' : ""}>
      <div class="nl-body">
        ${chipHtml(l, o.join === false)}
        <h4 class="nl-t" title="${esc(o.subject || l.subject || "حصة تلاوة")}">${esc(o.subject || l.subject || "حصة تلاوة")}</h4>
        <div class="nl-rows">${rows(o)}</div>
        ${act}
      </div>
      <div class="nl-art" role="img" aria-label="مصحف على رحل أمام مسجد"></div>${o.extra || ""}
    </article>`;
  }
  function mini(l, o) {
    o = o || {};
    const act = o.join === false ? "" : `<div class="tc-row">${window.TilawaClass ? window.TilawaClass.joinBtn(l) : ""}</div>`;
    return `<div class="nl-mini"><div class="nl-mi">${IC.book}</div><div class="nl-mt"><b>${esc(o.subject || l.subject || "حصة تلاوة")}</b><small>${o.who != null || o.whoKey != null ? who(o) + " • " : ""}${esc(o.when || "")}</small></div>${act}</div>`;
  }
  function empty(title, sub) {
    return `<article class="nl-card nl-empty"><div class="nl-body"><span class="nl-chip done">${IC.clock}<b>لا يوجد موعد</b></span><h4 class="nl-t">${esc(title || "لا حصص قادمة")}</h4>${sub ? `<p>${esc(sub)}</p>` : ""}</div><div class="nl-art"></div></article>`;
  }
  function fillWho(root, map) {
    if (!root) return;
    root.querySelectorAll("[data-nl-who]").forEach(e => { const v = map && map[e.dataset.nlWho]; if (v) e.textContent = v; });
  }
  /* تحديث حالة الشارة كل نصف دقيقة */
  setInterval(() => {
    document.querySelectorAll(".nl-card[data-s]").forEach(el => {
      const c = chip({ starts_at: el.dataset.s, duration_min: +el.dataset.m }, !!el.dataset.cd), ch = el.querySelector("[data-nl-chip]");
      if (!ch) return; ch.className = "nl-chip " + c.k; const b = ch.querySelector("b"); if (b) b.textContent = c.t;
    });
  }, 30000);

  window.TilawaNext = { head, card, mini, empty, fillWho, ic: IC };
})();
