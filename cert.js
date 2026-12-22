/* شهادات تلاوة: رسم عالي الدقة على Canvas (نفس التصميم للمعاينة والعرض والتحميل) */
(function () {
  const F = document.createElement("link"); F.rel = "stylesheet";
  F.href = "https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@600;800&display=swap"; document.head.appendChild(F);
  const THEMES = {
    royal:   { name: "ذهبي ملكي",    kind: "frame", bg: ["#fffdf6", "#f6e8c6"], ink: "#3b2a06", a: "#9a7012", b: "#d4a733" },
    emerald: { name: "زمردي",        kind: "frame", bg: ["#fbfffc", "#e2f1e7"], ink: "#0c3326", a: "#0b6a4a", b: "#c99b35" },
    blue:    { name: "أكاديمي أزرق", kind: "notch",  bg: ["#ffffff", "#eef4ff"], ink: "#0b2150", a: "#0b2a66", b: "#e0a200" },
    plum:    { name: "أرجواني أنيق", kind: "notch",  bg: ["#fffafc", "#f5e4ee"], ink: "#3d1032", a: "#7a2a60", b: "#cf9a33" },
    night:   { name: "ليلي ذهبي",    kind: "band",  bg: ["#0a1533", "#14285f"], ink: "#ffffff", a: "#ffcb3d", b: "#ffb300" },
    modern:  { name: "عصري",         kind: "band", side: ["#1f66e0", "#0b2a66"],  bg: ["#ffffff", "#f3f6fc"], ink: "#101c38", a: "#1a5fd6", b: "#ffb300" }
  };
  const load = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const fonts = () => Promise.race([Promise.all(["700 80px Amiri", "700 80px 'Aref Ruqaa'", "800 40px Cairo", "600 30px Cairo"].map(f => document.fonts.load(f, "شهادة"))), new Promise(r => setTimeout(r, 2500))]);

  async function draw(d, locked) {
    const t = THEMES[d.template] || THEMES.royal, W = 1600, H = 1131;
    const [ph, logo] = await Promise.all([load(d.photo), load("assets/logo.png"), fonts()]);
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.className = "cert-canvas";
    const x = cv.getContext("2d"); x.direction = "rtl"; x.textAlign = "center";
    const grad = (c1, c2) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, c1); g.addColorStop(1, c2); return g; };
    const circle = (cx, cy, r, fill, stroke, lw) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); } };
    x.fillStyle = grad(...t.bg); x.fillRect(0, 0, W, H);
    for (let r = 160; r < 900; r += 46) { circle(0, 0, r, null, t.b + "14", 2); circle(W, H, r, null, t.b + "14", 2); }

    let cx = W / 2;
    const line = (c, lw, pts) => { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); pts(); x.stroke(); };
    const diamond = (px, py, r, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(px, py - r); x.lineTo(px + r, py); x.lineTo(px, py + r); x.lineTo(px - r, py); x.fill(); };
    if (t.kind === "frame") {
      [[40, 12, t.a], [62, 2.5, t.b], [74, 1.5, t.a]].forEach(([m, lw, c]) => { x.strokeStyle = c; x.lineWidth = lw; x.strokeRect(m, m, W - 2 * m, H - 2 * m); });
      [[54, 54], [W - 54, 54], [54, H - 54], [W - 54, H - 54]].forEach(([px, py]) => { x.fillStyle = "#fff"; x.fillRect(px - 34, py - 34, 68, 68); x.strokeStyle = t.a; x.lineWidth = 6; x.strokeRect(px - 34, py - 34, 68, 68); diamond(px, py, 24, t.b); diamond(px, py, 10, t.a); });
      diamond(W / 2, 62, 16, t.b); diamond(W / 2, H - 62, 16, t.b);
    } else if (t.kind === "notch") {
      const notch = (m, r, c, lw) => line(c, lw, () => { x.moveTo(m + r, m); x.lineTo(W - m - r, m); x.arc(W - m, m, r, Math.PI, Math.PI / 2, true); x.lineTo(W - m, H - m - r); x.arc(W - m, H - m, r, -Math.PI / 2, Math.PI, true); x.lineTo(m + r, H - m); x.arc(m, H - m, r, 0, -Math.PI / 2, true); x.lineTo(m, m + r); x.arc(m, m, r, Math.PI / 2, 0, true); });
      notch(44, 46, t.a, 7); notch(64, 40, t.b, 2.5);
      [[44, 44], [W - 44, 44], [44, H - 44], [W - 44, H - 44]].forEach(([px, py]) => diamond(px, py, 14, t.b));
    } else {
      const bw = 220, g = x.createLinearGradient(0, 0, 0, H), side = t.side || [t.b, "#d98f00"]; g.addColorStop(0, side[0]); g.addColorStop(1, side[1]);
      x.fillStyle = g; x.fillRect(W - bw, 0, bw, H); x.fillStyle = t.b; x.fillRect(W - bw - 10, 0, 10, H);
      [[W - 40, 620, 110], [W - 150, 780, 130], [W - 40, 930, 140]].forEach(c => circle(...c, "#ffffff18"));
      circle(W - bw / 2, 170, 80, "#fff", t.b, 6); if (logo) x.drawImage(logo, W - bw / 2 - 58, 112, 116, 116);
      text("تلاوة", 310, 44, "#fff", "Cairo", 800, 190, W - bw / 2);
      x.fillStyle = t.b + "22"; x.beginPath(); x.moveTo(0, 0); x.lineTo(230, 0); x.lineTo(0, 230); x.fill();
      cx = (W - bw) / 2;
    }

    function text(s, y, size, color, font = "Cairo", weight = 800, max = 1100, px = cx) { x.fillStyle = color; x.font = `${weight} ${size}px "${font}", serif`; x.fillText(s, px, y, max); }
    const para = (s, y, size, color, max, lines) => { x.font = `600 ${size}px Cairo, serif`; const out = []; let l = ""; String(s).split(/\s+/).forEach(w => { const n = l ? l + " " + w : w; if (x.measureText(n).width > max && l) { out.push(l); l = w; } else l = n; }); out.push(l); out.slice(0, lines).forEach((v, i) => text(v + (i === lines - 1 && out.length > lines ? "…" : ""), y + i * 44, size, color, "Cairo", 600, max)); };

    /* الشعار أعلى الشهادة: صورة المعلم، وإلا شعار تلاوة */
    const py = 190, pr = 74;
    circle(cx, py, pr + 18, null, t.a, 2); circle(cx, py, pr + 9, "#fff", t.b, 7);
    x.save(); x.beginPath(); x.arc(cx, py, pr, 0, 7); x.clip();
    if (ph) { const k = Math.max(2 * pr / ph.width, 2 * pr / ph.height); x.drawImage(ph, cx - ph.width * k / 2, py - ph.height * k / 2, ph.width * k, ph.height * k); }
    else if (logo) x.drawImage(logo, cx - 60, py - 60, 120, 120);
    x.restore();

    const tg = x.createLinearGradient(cx - 280, 0, cx + 280, 0); tg.addColorStop(0, t.a); tg.addColorStop(.5, t.b); tg.addColorStop(1, t.a);
    text("شهادة تقدير", 385, 108, tg, "Cairo", 800);
    text("تُمنح هذه الشهادة إلى", 450, 30, t.ink, "Cairo", 600);
    text(d.student_name || "اسم الطالب", 565, 98, t.ink, "Aref Ruqaa", 700);
    x.fillStyle = t.b; x.fillRect(cx - 330, 608, 660, 3); diamond(cx, 609, 13, t.b); circle(cx - 36, 609, 5, t.a); circle(cx + 36, 609, 5, t.a);
    text("سبب منح الشهادة", 658, 28, t.b);
    text(d.title || "عنوان الشهادة", 715, 42, t.ink);
    para(d.reason || "", 765, 28, t.ink, 960, 2);

    /* الوسام فوق رقم الشهادة بمسافة واضحة */
    const sx = cx, sy = 893;
    x.fillStyle = t.a; [-1, 1].forEach(k => { x.beginPath(); x.moveTo(sx + k * 10, sy + 30); x.lineTo(sx + k * 48, sy + 92); x.lineTo(sx + k * 24, sy + 86); x.lineTo(sx + k * 8, sy + 102); x.fill(); });
    x.fillStyle = t.b; x.beginPath(); for (let i = 0; i < 48; i++) { const q = i * Math.PI / 24, r = i % 2 ? 54 : 63; x.lineTo(sx + Math.cos(q) * r, sy + Math.sin(q) * r); } x.fill();
    circle(sx, sy, 43, null, "#fff", 4); text("★", sy + 18, 52, "#fff");

    const sign = (px, big, small, font, color) => { text(big, 925, 40, color, font, 700, 320, px); x.fillStyle = t.b; x.fillRect(px - 165, 945, 330, 2); text(small, 982, 24, t.ink, "Cairo", 600, 330, px); };
    sign(cx - 390, d.teacher_name || "المعلم", "توقيع المعلم", "Aref Ruqaa", t.kind === "band" ? t.ink : t.a);
    sign(cx + 390, new Date(d.created_at || Date.now()).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }), "تاريخ التسليم", "Cairo", t.ink);
    text(`رقم الشهادة: ${locked ? "CERT-••••••" : d.cert_code || "—"}  •  صادرة عبر تلاوة`, 1038, 21, t.ink, "Cairo", 600);

    if (locked) { x.save(); x.translate(W / 2, H / 2); x.rotate(-0.45); x.globalAlpha = .2; x.fillStyle = "#d0102a"; x.font = "800 50px Cairo, sans-serif"; for (let i = -900; i <= 900; i += 190) for (let j = -1100; j <= 1100; j += 520) x.fillText("معاينة غير مدفوعة", j + (i % 380 ? 260 : 0), i); x.restore(); }
    return cv;
  }

  async function save(cv, name) {
    const blob = await new Promise(r => cv.toBlob(r, "image/png")), file = new File([blob], name + ".png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  }

  /* يستبدل بطاقات الشهادات النصية بالتصميم الكامل مع زر تحميل */
  function hydrate(root, list) {
    root.querySelectorAll(".cert-card").forEach(async (el, i) => {
      const d = list[i]; if (!d) return;
      const cv = await draw(d), b = document.createElement("button");
      b.type = "button"; b.className = "btn gold"; b.textContent = "⬇ حفظ / مشاركة الشهادة"; b.onclick = () => save(cv, d.cert_code || "certificate");
      el.className = "cert-view"; el.replaceChildren(cv, b);
    });
  }
  /* بطاقة رسالة المحبة والفخر والشكر */
  function msg(d, locked) {
    const e = window.TLA.esc, b = String(d.badge || ""), kind = b.includes("شكر") ? "thanks" : b.includes("محبة") ? "love" : "pride";
    const when = new Date(d.created_at || Date.now()).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
    return `<div class="lm ${kind}"><div class="lm-top"><img src="assets/logo.png" alt=""><div><b>تلاوة <i>✓</i></b><small>حساب رسمي • ${e(b.replace(/^\S+\s/, ""))}</small></div><span class="lm-heart">${kind === "thanks" ? "🌷" : kind === "love" ? "♥" : "★"}</span></div>
      <p>${e(d.message || "ستظهر رسالتك هنا أثناء الكتابة…")}</p>
      <div class="lm-sign">— ${e(["أبوك", "أمك"].includes(d.title) ? d.title : d.parent_name || "ولي أمرك")}</div><small>${when}</small>${locked ? `<div class="pv-wm">${"<span>🔒 معاينة غير مدفوعة</span>".repeat(30)}</div>` : ""}</div>`;
  }
  const hydrateMsgs = (root, list) => root.querySelectorAll(".pride-card").forEach((el, i) => { if (list[i]) el.outerHTML = msg(list[i]); });
  fonts();
  window.Cert = { THEMES, draw, hydrate, msg, hydrateMsgs };
})();
