/* بطاقة عضوية تلاوة PVC (SVG بمقاس 856×540) */
(function () {
  const ROLES = {
    teacher: { label: "معلم", c1: "#0a6b52", c2: "#03302a" },
    student: { label: "طالب", c1: "#3961b5", c2: "#13264d" },
    parent:  { label: "ولي أمر", c1: "#0d4fae", c2: "#04194a" }
  };
  const e = s => window.TLA.esc(s == null ? "" : String(s));
  const t = (x, y, size, fill, s, max, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" direction="rtl" font-family="Cairo,Tajawal,sans-serif" font-weight="800" ${max && String(s).length * size * .52 > max ? `textLength="${max}" lengthAdjust="spacingAndGlyphs"` : ""} ${extra}>${e(s)}</text>`;
  const skyline = () => {
    let s = "";
    [[190, 34, 405], [285, 24, 425], [385, 52, 390], [490, 28, 420], [575, 38, 408]].forEach(([x, r, y]) => s += `<path d="M${x - r} 480V${y + r}C${x - r * 1.3} ${y} ${x} ${y} ${x} ${y - r * .6}C${x} ${y} ${x + r * 1.3} ${y} ${x + r} ${y + r}V480Z"/>`);
    [150, 240, 325, 445, 535, 625].forEach((x, i) => s += `<path d="M${x - 5} 480V${400 - i % 2 * 18}H${x - 8}L${x} ${372 - i % 2 * 18}L${x + 8} ${400 - i % 2 * 18}H${x + 5}V480Z"/>`);
    return s;
  };

  window.PvcCard = ({ id, role, name, photo, phone, email, code }) => {
    const r = ROLES[role] || ROLES.student, k = "pv" + String(id).replace(/\W/g, "").slice(0, 8), gold = `url(#${k}g)`;
    return `<svg viewBox="0 0 856 540" role="img" aria-label="بطاقة ${e(r.label)} ${e(name)}">
    <defs>
      <clipPath id="${k}c"><rect width="856" height="540" rx="34"/></clipPath>
      <clipPath id="${k}p"><rect x="654" y="208" width="168" height="190" rx="18"/></clipPath>
      <linearGradient id="${k}b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${r.c1}"/><stop offset="1" stop-color="${r.c2}"/></linearGradient>
      <linearGradient id="${k}g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0b0"/><stop offset=".5" stop-color="#d4a33a"/><stop offset="1" stop-color="#f6d676"/></linearGradient>
      <pattern id="${k}s" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23 3L29 17L43 23L29 29L23 43L17 29L3 23L17 17ZM9 9H37V37H9Z" fill="none" stroke="#fff" stroke-opacity=".09"/></pattern>
    </defs>
    <g clip-path="url(#${k}c)">
      <rect width="856" height="540" fill="url(#${k}b)"/><rect width="856" height="540" fill="url(#${k}s)"/>
      <g fill="#000" opacity=".25">${skyline()}</g>
      <path d="M0 0H856V180C720 176 590 214 440 218C280 224 130 190 0 146Z" fill="#fbf9f3"/>
      <path d="M0 146C130 190 280 224 440 218C590 214 720 176 856 180" fill="none" stroke="${gold}" stroke-width="9"/>
      ${t(365, 92, 70, "#0b2a6b", "تلاوة")}
      ${t(365, 146, 27, "#0b2a6b", "تعليم .. تربية .. بناء مستقبل أفضل")}
      <path d="M70 137H150M580 137H640" stroke="${gold}" stroke-width="4"/>
      <image href="assets/logo.png" x="668" y="20" width="148" height="148"/>
      <rect x="44" y="238" width="112" height="88" rx="16" fill="${gold}" stroke="#7a5a14" stroke-width="2"/>
      <path d="M44 267H83V298H44M156 267H117V298H156M83 238V326M117 238V326M83 282H117" fill="none" stroke="#7a5a14" stroke-width="2.5"/>
      <rect x="654" y="208" width="168" height="190" rx="18" fill="#06215a"/>
      ${photo ? `<image href="${e(photo)}" x="654" y="208" width="168" height="190" preserveAspectRatio="xMidYMid slice" clip-path="url(#${k}p)"/>` : t(738, 328, 80, "#fff", String(name || "ت").trim()[0])}
      <rect x="654" y="208" width="168" height="190" rx="18" fill="none" stroke="${gold}" stroke-width="6"/>
      ${t(405, 285, 50, "#fff", name, 440)}
      <path d="M200 312H610" stroke="${gold}" stroke-width="3"/><path d="M405 300l12 12-12 12-12-12Z" fill="${gold}"/>
      ${phone ? `<text x="278" y="362" font-size="23" fill="#fff" text-anchor="middle" direction="ltr" font-family="Cairo,sans-serif" font-weight="600">✆ ${e(phone)}</text>` : ""}
      ${phone && email ? `<path d="M400 340V372" stroke="${gold}" stroke-width="3"/>` : ""}
      ${email ? `<text x="${phone ? 522 : 405}" y="362" font-size="23" fill="#fff" text-anchor="middle" direction="ltr" font-family="Cairo,sans-serif" font-weight="600" ${email.length > 18 ? 'textLength="218" lengthAdjust="spacingAndGlyphs"' : ""}>✉ ${e(email)}</text>` : ""}
      <path d="M0 352C110 372 200 452 320 540H0Z" fill="${r.c2}"/><path d="M0 352C110 372 200 452 320 540H0Z" fill="url(#${k}s)"/>
      <path d="M0 352C110 372 200 452 320 540" fill="none" stroke="${gold}" stroke-width="9"/>
      <path d="M36 478C62 466 84 474 92 490C100 474 122 466 148 478L136 446C118 438 100 444 92 460C84 444 66 438 48 446ZM36 488C62 478 82 486 92 500C102 486 122 478 148 488" fill="none" stroke="${gold}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M92 436V414M70 440L56 424M114 440L128 424" stroke="${gold}" stroke-width="4"/>
      <rect x="310" y="442" width="200" height="62" rx="31" fill="#fbf9f3" stroke="${gold}" stroke-width="5"/>
      ${t(410, 484, 30, r.c1, "● " + r.label)}
      ${t(695, 447, 25, "#ffd978", "رقم العضوية")}
      <path d="M548 439H612M778 439H830" stroke="${gold}" stroke-width="3"/>
      <text x="692" y="505" font-size="46" fill="#fff" text-anchor="middle" direction="ltr" font-family="Cairo,sans-serif" font-weight="800" letter-spacing="4">${e(code)}</text>
    </g>
    <rect x="1.5" y="1.5" width="853" height="537" rx="33" fill="none" stroke="#ffffff66" stroke-width="3"/>
  </svg>`;
  };
})();

/* بطاقة التسميعة — التصميم الجديد (خلفية مرسومة assets/tasmee-bg.jpg + نصوص حيّة SVG)
   + لوحة سفلية ملتصقة بالبطاقة: شريط تقدّم المستوى بلون لكل مستوى + ملاحظات المعلم (الخط يصغر تلقائيًا ليناسب المربع) */
(function () {
  const e = s => window.TLA.esc(s == null ? "" : String(s));
  const NAVY = "#0b2a5e", BADGE = "تسميعة";
  /* المستويات: النسبة + ألوان التدرّج للشريط + لون الكتابة */
  const LEVELS = [
    { n: "مبتدئ", p: 25,  c1: "#ef4444", c2: "#fb923c", ink: "#b91c1c" },
    { n: "متوسط", p: 50,  c1: "#f59e0b", c2: "#fcd34d", ink: "#a16207" },
    { n: "متقدم", p: 75,  c1: "#2563eb", c2: "#38bdf8", ink: "#1d4ed8" },
    { n: "ممتاز", p: 100, c1: "#16a34a", c2: "#4ade80", ink: "#15803d" }
  ];
  const t = (x, y, size, s, max) => `<text x="${x}" y="${y}" font-size="${size}" fill="${NAVY}" text-anchor="middle" direction="rtl" font-family="Cairo,Tajawal,sans-serif" font-weight="800" ${String(s).length * size * .52 > max ? `textLength="${max}" lengthAdjust="spacingAndGlyphs"` : ""}>${e(s)}</text>`;

  const levelHtml = lv => {
    const name = String(lv || "").trim();
    if (!name) return "";
    const L = LEVELS.find(v => v.n === name);
    const st = L ? `--c1:${L.c1};--c2:${L.c2};--ink:${L.ink};--p:${L.p}%` : `--c1:#64748b;--c2:#94a3b8;--ink:#475569;--p:0%`;
    return `<div class="tsm-lv" style="${st}">
      <div class="tsm-lv-h"><span class="tsm-lv-t">⭐ المستوى</span><b>${e(name)}</b>${L ? `<em>${L.p}%</em>` : ""}</div>
      <div class="tsm-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${L ? L.p : 0}" aria-label="المستوى: ${e(name)}"><i></i></div>
      <div class="tsm-steps">${LEVELS.map(v => `<span${v.n === name ? ' class="on"' : ""}>${v.n}</span>`).join("")}</div>
    </div>`;
  };
  const notesHtml = n => {
    const s = String(n || "").trim();
    return s ? `<div class="tsm-nt"><div class="tsm-nt-h">📝 ملاحظات المعلم</div><div class="tsm-nt-in"><div class="tsm-nt-tx">${e(s)}</div></div></div>` : "";
  };

  window.TasmeeCard = (x, student) => {
    const date = String(x.report_date || "").split("-").reverse().join("-");
    const panel = levelHtml(x.level) + notesHtml(x.notes);
    return `<article class="tsm${panel ? " tsm-p" : ""}"><svg viewBox="0 0 1497 966" role="img" aria-label="تسميعة ${e(student)}">
      <image href="assets/tasmee-bg.jpg" x="0" y="0" width="1497" height="966" preserveAspectRatio="xMidYMid slice"/>
      ${t(1209, 164, 48, BADGE, 165)}
      ${t(1068, 414, 66, student, 660)}
      ${t(1005, 545, 52, `${x.day || ""} • ${date}`, 600)}
      ${t(1005, 659, 52, x.task || "—", 600)}
      ${t(1005, 777, 50, `المعلم: ${x.signature || ""}`, 600)}
    </svg>${panel ? `<div class="tsm-panel">${panel}</div>` : ""}</article>`;
  };

  /* ملاءمة خط الملاحظات: أكبر حجم (حتى 16px) لا يتجاوز ارتفاع المربع، وأدناه 10px ثم يظهر تمرير داخلي كاحتياط */
  const MAXF = 16, MINF = 10;
  const fit = box => {
    const tx = box.firstElementChild, h = parseFloat(getComputedStyle(box).maxHeight);
    if (!tx || !h || !box.clientWidth) return false;
    box.classList.remove("scroll");
    let lo = MINF, hi = MAXF;
    tx.style.fontSize = MAXF + "px";
    if (tx.offsetHeight <= h) { box.dataset.fw = box.clientWidth; return true; }
    tx.style.fontSize = MINF + "px";
    if (tx.offsetHeight > h) { box.classList.add("scroll"); box.dataset.fw = box.clientWidth; return true; }
    while (hi - lo > .25) {
      const mid = (lo + hi) / 2;
      tx.style.fontSize = mid + "px";
      if (tx.offsetHeight <= h) lo = mid; else hi = mid;
    }
    tx.style.fontSize = lo + "px";
    box.dataset.fw = box.clientWidth;
    return true;
  };
  let raf = 0;
  const fitAll = force => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => document.querySelectorAll(".tsm-nt-in").forEach(b => {
      if (b.clientWidth && (force || b.dataset.fw !== String(b.clientWidth))) fit(b);
    }));
  };
  const hasCard = n => n.nodeType === 1 && (n.matches(".tsm,.tsm-nt-in") || n.querySelector(".tsm-nt-in"));
  try {
    new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(hasCard))) fitAll(); }).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener("resize", () => fitAll());
    window.addEventListener("load", () => fitAll(true));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitAll(true));
  } catch (_) {}
})();

/* بطاقة التسميعة — شكل نظيف: عمود التاريخ + شارة المستوى + المهمة + ملاحظات المعلم */
(function () {
  const e = s => window.TLA.esc(s == null ? "" : String(s));
  const MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  const LV = { "مبتدئ": ["#ef4444","#fb923c"], "متوسط": ["#f59e0b","#fcd34d"], "متقدم": ["#2563eb","#38bdf8"], "ممتاز": ["#16a34a","#4ade80"] };
  window.TasmeeCard = (x, student) => {
    const m = String(x.report_date || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
    const day = x.day || (d ? d.toLocaleDateString("ar-EG", { weekday: "long" }) : "");
    const lv = String(x.level || "").trim(), c = LV[lv] || ["#64748b", "#94a3b8"];
    const notes = String(x.notes || "").trim() || "لا يوجد";
    return `<article class="rc">
      <div class="rc-date">${m ? `<b>${+m[3]}</b><span>${MONTHS[+m[2] - 1]}</span><small>${m[1]}</small>` : "<b>—</b>"}</div>
      <div class="rc-body">
        <div class="rc-top"><span class="rc-day">${e(day)}</span>${lv ? `<span class="rc-lv" style="--c1:${c[0]};--c2:${c[1]}">${e(lv)}</span>` : ""}</div>
        <div class="rc-k">المهمة</div><div class="rc-v">${e(x.task || "—")}</div>
        <div class="rc-k">ملاحظات المعلم</div><div class="rc-v last">${e(notes)}</div>
        ${x.signature ? `<div class="rc-by">✍️ ${e(x.signature)}</div>` : ""}
      </div></article>`;
  };
})();
