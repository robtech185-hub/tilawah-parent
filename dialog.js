/* تلاوة — نوافذ الرسائل الرسمية (بديل رسائل المتصفح المنبثقة alert/confirm)
   الاستخدام:
     await TLUI.confirm({ title, text, ok, cancel, tone })   → true / false
     await TLUI.alert({ title, text, ok, tone })             → يُغلق عند الضغط
     TLUI.confirm("نص مختصر") و TLUI.alert("نص مختصر") مدعومة أيضًا
   tone: info | success | warn | danger
   وأي استدعاء قديم لـ alert("...") يُعرض تلقائيًا بنفس الشكل. */
(function () {
  if (window.TLUI) return;
  var cs = document.currentScript, base = cs && cs.src ? cs.src : location.href, logo = "assets/logo.png";
  try { logo = new URL("assets/logo.png", base).href; } catch (_) { }

  var ICONS = {
    info: '<path d="M12 8h.01M11 12h1v5h1" />',
    success: '<path d="M8 12.5l2.7 2.7L16.5 9.4" />',
    warn: '<path d="M12 8v5M12 16.5h.01" />',
    danger: '<path d="M9 9l6 6M15 9l-6 6" />',
    delete: '<path d="M7.5 8.5h9M10 8.5V7h4v1.5M9 8.5l.6 8h4.8l.6-8" />'
  };
  var TONES = {
    info: { a: "#0a418b", b: "#1860c4", soft: "#e8f0fc" },
    success: { a: "#067647", b: "#12a05f", soft: "#e3f8ec" },
    warn: { a: "#b7791f", b: "#d9a02a", soft: "#fff4d6" },
    danger: { a: "#b42318", b: "#e0483b", soft: "#fdeceb" }
  };

  var css = [
    ".tlu-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,28,66,.55);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);opacity:0;transition:opacity .22s ease;direction:rtl;font-family:Tajawal,Cairo,'Segoe UI',Tahoma,sans-serif}",
    ".tlu-ov.on{opacity:1}",
    ".tlu-box{position:relative;width:100%;max-width:400px;background:#fff;border-radius:26px;overflow:hidden;box-shadow:0 30px 80px rgba(6,28,66,.45),0 0 0 1px rgba(217,160,42,.28);transform:translateY(22px) scale(.94);opacity:0;transition:transform .32s cubic-bezier(.2,.9,.3,1.25),opacity .22s ease;color:#13233f}",
    ".tlu-ov.on .tlu-box{transform:none;opacity:1}",
    ".tlu-head{display:flex;align-items:center;gap:10px;padding:13px 18px;background:linear-gradient(135deg,#061c42,#0a418b 70%,#1860c4);color:#fff;position:relative}",
    ".tlu-head:after{content:'';position:absolute;inset-inline:0;bottom:0;height:3px;background:linear-gradient(90deg,#d9a02a,#ffd873,#d9a02a)}",
    ".tlu-logo{width:38px;height:38px;border-radius:12px;background:#fff;display:grid;place-items:center;flex:none;box-shadow:0 4px 12px rgba(0,0,0,.25)}",
    ".tlu-logo img{width:28px;height:28px;object-fit:contain}",
    ".tlu-brand{line-height:1.25}.tlu-brand b{display:block;font-family:Cairo,Tajawal,sans-serif;font-size:1.05rem;font-weight:800}.tlu-brand small{display:block;font-size:.74rem;color:#ffd873;opacity:.95}",
    ".tlu-body{padding:26px 24px 8px;text-align:center}",
    ".tlu-ic{width:72px;height:72px;margin:-2px auto 14px;border-radius:50%;display:grid;place-items:center;position:relative;background:var(--soft);animation:tluPop .5s cubic-bezier(.2,.9,.3,1.4) both .08s}",
    ".tlu-ic:before{content:'';position:absolute;inset:-7px;border-radius:50%;border:2px dashed var(--a);opacity:.28}",
    ".tlu-ic svg{width:36px;height:36px;fill:none;stroke:var(--a);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".tlu-ic svg circle{stroke:var(--a)}",
    ".tlu-t{font-family:Cairo,Tajawal,sans-serif;font-weight:800;font-size:1.28rem;color:#0a418b;margin:0 0 6px;line-height:1.5}",
    ".tlu-p{color:#4a5873;font-size:1rem;line-height:1.9;margin:0 0 6px;word-break:break-word}",
    ".tlu-ft{display:flex;gap:10px;padding:16px 22px 22px}",
    ".tlu-b{flex:1;min-height:48px;border:0;border-radius:14px;font:inherit;font-weight:800;font-size:1rem;cursor:pointer;transition:transform .15s,box-shadow .2s,filter .2s;padding:0 14px}",
    ".tlu-b:active{transform:scale(.97)}",
    ".tlu-b:focus-visible{outline:3px solid rgba(217,160,42,.55);outline-offset:2px}",
    ".tlu-ok{color:#fff;background:linear-gradient(135deg,var(--b),var(--a));box-shadow:0 8px 20px rgba(6,28,66,.22)}",
    ".tlu-ok:hover{filter:brightness(1.06);box-shadow:0 12px 26px rgba(6,28,66,.3)}",
    ".tlu-no{background:#f1f4fa;color:#34425e;border:1.5px solid #dbe2ef}",
    ".tlu-no:hover{background:#e7ecf6}",
    ".tlu-ft .tlu-ok{flex:1.35}",
    "@keyframes tluPop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}",
    "@media(max-width:480px){.tlu-ov{align-items:flex-end;padding:0}.tlu-box{max-width:none;border-radius:26px 26px 0 0;transform:translateY(100%)}.tlu-ov.on .tlu-box{transform:none}.tlu-ft{padding-bottom:calc(22px + env(safe-area-inset-bottom,0px))}}",
    "@media(prefers-reduced-motion:reduce){.tlu-ov,.tlu-box,.tlu-ic{transition:none;animation:none}}"
  ].join("\n");

  function inject() {
    if (document.getElementById("tlu-css")) return;
    var s = document.createElement("style"); s.id = "tlu-css"; s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(o, kind) {
    if (typeof o === "string" || typeof o === "number") o = { text: String(o) };
    o = o || {};
    var tone = o.tone || (kind === "confirm" ? "warn" : "info");
    return {
      kind: kind, tone: TONES[tone] ? tone : "info", icon: o.icon || (tone === "danger" && kind === "confirm" ? "delete" : tone),
      title: o.title || (kind === "confirm" ? "تأكيد الإجراء" : "رسالة من تلاوة"),
      text: o.text || "", ok: o.ok || (kind === "confirm" ? "تأكيد" : "حسنًا"), cancel: o.cancel || "إلغاء"
    };
  }

  var queue = [], busy = false;
  function open(o) { return new Promise(function (res) { queue.push({ o: o, res: res }); pump(); }); }
  function pump() {
    if (busy || !queue.length) return;
    busy = true; var it = queue.shift();
    show(it.o, function (v) { busy = false; it.res(v); pump(); });
  }

  function show(o, done) {
    inject();
    var T = TONES[o.tone], prev = document.activeElement, ov = document.createElement("div"), closed = false;
    ov.className = "tlu-ov"; ov.setAttribute("role", "presentation");
    ov.innerHTML =
      '<div class="tlu-box" role="alertdialog" aria-modal="true" aria-labelledby="tluT" aria-describedby="tluP" style="--a:' + T.a + ';--b:' + T.b + ';--soft:' + T.soft + '">' +
      '<div class="tlu-head"><span class="tlu-logo"><img src="' + esc(logo) + '" alt="" onerror="this.style.display=\'none\'"></span>' +
      '<span class="tlu-brand"><b>تلاوة</b><small>رسالة رسمية من منصة تلاوة</small></span></div>' +
      '<div class="tlu-body"><div class="tlu-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/>' + (ICONS[o.icon] || ICONS.info) + '</svg></div>' +
      '<h2 class="tlu-t" id="tluT">' + esc(o.title) + '</h2>' +
      (o.text ? '<p class="tlu-p" id="tluP">' + esc(o.text).replace(/\n/g, "<br>") + '</p>' : '<p class="tlu-p" id="tluP" hidden></p>') + '</div>' +
      '<div class="tlu-ft">' + (o.kind === "confirm" ? '<button type="button" class="tlu-b tlu-no" data-v="0">' + esc(o.cancel) + '</button>' : '') +
      '<button type="button" class="tlu-b tlu-ok" data-v="1">' + esc(o.ok) + '</button></div></div>';
    document.body.appendChild(ov);
    var okBtn = ov.querySelector(".tlu-ok"), noBtn = ov.querySelector(".tlu-no");
    requestAnimationFrame(function () { ov.classList.add("on"); });
    setTimeout(function () { (o.kind === "confirm" && o.tone === "danger" && noBtn ? noBtn : okBtn).focus(); }, 60);

    function close(v) {
      if (closed) return; closed = true;
      document.removeEventListener("keydown", key, true);
      ov.classList.remove("on");
      setTimeout(function () { ov.remove(); try { prev && prev.focus && prev.focus(); } catch (_) { } done(v); }, 200);
    }
    function key(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(false); }
      else if (e.key === "Tab") {
        var f = [noBtn, okBtn].filter(Boolean), i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    }
    document.addEventListener("keydown", key, true);
    ov.addEventListener("click", function (e) {
      if (e.target === ov) return close(false);
      var b = e.target.closest("[data-v]"); if (b) close(b.dataset.v === "1");
    });
  }

  window.TLUI = {
    confirm: function (o) { return open(norm(o, "confirm")); },
    alert: function (o) { return open(norm(o, "alert")).then(function () { return true; }); },
    error: function (e) { return window.TLUI.alert({ tone: "danger", title: "تعذّر إكمال العملية", text: (e && e.message) || e || "حدث خطأ غير متوقع، حاول مرة أخرى." }); }
  };
  /* أي alert() قديمة تُعرض بالشكل الجديد بدل نافذة المتصفح */
  window.alert = function (m) { window.TLUI.alert({ tone: "warn", title: "تنبيه من تلاوة", text: m }); };
})();
