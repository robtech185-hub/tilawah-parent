/* هيكل مشترك للمنصات: بطاقات مخصصة + اشتراكات كاشير + قسم التطوير + تنقل حديث + دردشة */
(function () {
  const T = window.TLA, C = window.TILAWA_CONFIG || {}, esc = T.esc, $ = (s, r = document) => r.querySelector(s);
  const LV = ["مبتدئ", "متوسط", "متقدم", "ممتاز"], DAYN = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
  const fd = d => new Date(d).toLocaleString("ar-EG", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
  const ft = d => new Date(d).toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" });
  const fdate = d => new Date(d).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
  const q = async p => { const r = await p; if (r.error) throw r.error; return r.data; };
  const opts = (a, v) => a.map(x => `<option${x === v ? " selected" : ""}>${x}</option>`).join("");
  const names = async (sb, ids) => ids.length ? Object.fromEntries((await q(sb.from("tl_students").select("user_id,full_name").in("user_id", [...new Set(ids)]))).map(s => [s.user_id, s.full_name])) : {};

  const SUB_PLANS = [
    { kind: "sub_1m", title: "شهر واحد", price: 20, period: "30 يوم", desc: "فتح كامل المزايا لمدة شهر واحد" },
    { kind: "sub_2m", title: "شهران", price: 30, period: "60 يوم", desc: "وفر 10 جنيهات مقارنة بالشهري", badge: "توفير 25%" },
    { kind: "sub_3m", title: "٣ شهور", price: 45, period: "90 يوم", desc: "أفضل باقة — 15 جنيه للشهر فقط", badge: "الأكثر توفيرًا" }
  ];

  const hasSub = me => !!(me && me.subscription_ends_at && new Date(me.subscription_ends_at).getTime() > Date.now());

  /* فتح رابط الدفع في متصفح النظام (Capacitor Browser إن وُجد وإلا نافذة خارجية) */
  function openExternal(url) {
    const cap = window.Capacitor, br = cap && cap.Plugins && cap.Plugins.Browser;
    if (br && br.open) return br.open({ url });
    window.open(url, "_blank", "noopener");
  }

  async function payKashier(c, payload, errEl) {
    try {
      const { data: { session } } = await c.sb.auth.getSession();
      if (!session) throw new Error("يرجى تسجيل الدخول أولًا");
      const r = await fetch(C.SUPABASE_URL + "/functions/v1/portal-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: C.SUPABASE_ANON_KEY,
          Authorization: "Bearer " + session.access_token
        },
        body: JSON.stringify(payload)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.error || !j.url) throw new Error(j.error || "تعذّر فتح بوابة الدفع كاشير");
      openExternal(j.url);
      if (errEl) { errEl.className = "err okm"; errEl.textContent = "فُتحت بوابة كاشير. بعد إتمام الدفع ارجع إلى التطبيق وسيتفعّل تلقائيًا."; }
    } catch (e) {
      if (errEl) errEl.textContent = "⚠ " + e.message;
      else TLUI.error(e);
      throw e;
    }
  }

  function plansHtml(btnLabel) {
    return `<div class="plans-grid">${SUB_PLANS.map(p => `
      <div class="plan-card${p.badge ? " best" : ""}">
        ${p.badge ? `<span class="pbadge">${p.badge}</span>` : ""}
        <h3>${p.title}</h3>
        <div class="plan-price">${p.price} <small>ج.م</small></div>
        <p>${p.desc} (${p.period})</p>
        <button type="button" class="btn gold" data-sub="${p.kind}">${btnLabel || "💳 اشترك عبر كاشير"}</button>
      </div>`).join("")}</div>`;
  }

  function bindPlans(root, c, errEl) {
    root.querySelectorAll("[data-sub]").forEach(b => b.onclick = async () => {
      const all = [...root.querySelectorAll("[data-sub]")];
      all.forEach(x => x.disabled = true);
      if (errEl) { errEl.className = "err okm"; errEl.textContent = "جارٍ تجهيز الدفع عبر بوابة كاشير…"; }
      try { await payKashier(c, { kind: b.dataset.sub }, errEl); }
      catch (_) { all.forEach(x => x.disabled = false); }
    });
  }

  function renderSubLock(root, c) {
    const expired = !!c.me.subscription_ends_at;
    const roleName = c.role === "teacher" ? "المعلم" : "ولي الأمر";
    root.innerHTML += `<div id="pg"><div class="sub-lock">
      <div class="lock-ic">🔒</div>
      <h1>${expired ? "انتهت صلاحية اشتراكك" : "فعّل اشتراكك للوصول إلى البوابة"}</h1>
      <p class="lead">تم إغلاق صفحات ${roleName} لحين تفعيل أو تجديد الاشتراك الشهري. اختر الباقة المناسبة وادفع بأمان عبر بوابة <b>كاشير</b>:</p>
      ${plansHtml("💳 دفع وتفعيل الآن")}
      <div class="err" id="subErr"></div>
      <p class="mut" style="margin-top:10px">تُفتح كافة الصفحات والخدمات تلقائيًا فور إتمام الدفع عبر كاشير.</p>
    </div></div>`;
    bindPlans(root, c, $("#subErr", root));
  }

  async function start(o) {
    const root = $("#app"); let sb;
    try { sb = await T.client(); } catch (e) { root.innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
    const { data: { session } } = await sb.auth.getSession(); if (!session) return location.replace("account.html");
    const uid = session.user.id, { data: me } = await sb.from(o.table).select("*").eq("user_id", uid).maybeSingle();
    if (!me) return location.replace("account.html");
    const role = o.role || "parent", rm = T.ROLE_META[role] || { label: "", icon: "✨" };
    const pal = T.userPalette(uid, role, true);
    const c = { sb, uid, me, role, tm: 0, chatTarget: null };
    if (window.TLChat) window.TLChat.boot(c); // حالة "متصل الآن"

    /* اشتراك منتهٍ: شاشة قفل بباقات الدفع، وتُفتح البوابة تلقائيًا عند عودة المستخدم بعد الدفع */
    /* اشتراك العائلة: دفع الابن (18+) يغطي ولي الأمر أيضًا */
    if (role === "parent" && window.TLAccess) await window.TLAccess.parent(c);
    if (o.requireSub && !hasSub(me)) {
      root.innerHTML = `<div class="ph"><div class="ph-user"><div class="ph-av" style="${T.cardVars(pal)}">${me.photo ? `<img src="${esc(me.photo)}" alt="">` : esc(T.initials(me.full_name))}</div><div class="ph-meta"><b>${esc(me.full_name)}</b><span class="ph-role">${rm.icon} ${esc(rm.label)}</span></div></div><div class="ph-acts"><button id="out" class="btn small line" style="width:auto">خروج</button></div></div>`;
      renderSubLock(root, c);
      $("#out").onclick = async () => { await sb.auth.signOut(); location.replace("account.html"); };
      const recheck = async () => { if (document.hidden) return; const r = await sb.from(o.table).select("*").eq("user_id", uid).maybeSingle(); if (r.data && hasSub(r.data)) return location.reload(); if (role === "parent" && window.TLAccess) { const s = await window.TLAccess.status(c).catch(() => null); if (s && s.paid_until && new Date(s.paid_until) > new Date()) location.reload(); } };
      document.addEventListener("visibilitychange", recheck);
      window.addEventListener("focus", recheck);
      const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
      if (capApp && capApp.addListener) capApp.addListener("appStateChange", st => { if (st && st.isActive) recheck(); });
      return;
    }

    root.innerHTML = `<div class="ph"><div class="ph-user"><div class="ph-av" id="phAv" style="${T.cardVars(pal)}">${me.photo ? `<img src="${esc(me.photo)}" alt="">` : esc(T.initials(me.full_name))}</div><div class="ph-meta"><b>${esc(me.full_name)}</b><span class="ph-role">${rm.icon} ${esc(rm.label)}</span></div></div><div class="ph-acts"><button type="button" class="notif-btn" id="nBtn" aria-label="الإشعارات">🔔<i class="nbadge" id="nCnt" hidden>0</i></button><button id="out" class="btn small line" style="width:auto">خروج</button></div></div><div id="pg"></div><div class="pn" role="navigation" aria-label="التنقل">${o.tabs.map((t, i) => `<button type="button" data-i="${i}"><em>${t.icon}</em><span>${t.label}</span></button>`).join("")}</div><dialog id="notifDlg"><div class="nd-head"><h3>🔔 الإشعارات</h3><button type="button" class="nd-clear" id="nClear">مسح الكل</button><button type="button" class="nx" id="nClose" aria-label="إغلاق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div><div id="nList"></div><button type="button" class="btn gold" id="nEnable" style="margin-top:8px">🔔 تفعيل الإشعارات</button></dialog>`;

    const nav = [...root.querySelectorAll(".pn button")];
    const go = async (i, extra) => {
      if (extra && extra.chatWith) c.chatTarget = extra.chatWith;
      nav.forEach((b, k) => b.classList.toggle("on", k === i));
      clearInterval(c.tm);
      const pg = $("#pg");
      pg.innerHTML = `<div class="tl-splash" style="min-height:46vh"><div class="tl-halo"><img src="assets/logo.png" alt="تلاوة"></div><small>جارٍ التحميل…</small></div>`;
      try { await o.tabs[i].render(pg, c); } catch (e) { pg.innerHTML = `<p class="err">${esc(T.authErr(e.message))}</p>`; }
    };
    nav.forEach((b, i) => b.onclick = () => go(i));
    c.go = go;
    c.openChat = partnerId => {
      const idx = o.tabs.findIndex(t => t.isChat || t.label === "الدردشة");
      if (idx >= 0) go(idx, { chatWith: partnerId });
    };
    $("#out").onclick = async () => { await sb.auth.signOut(); location.replace("account.html"); };

    if (window.TLNotif) {
      const dlg = $("#notifDlg"), nList = $("#nList"), nCnt = $("#nCnt");
      const drawNotifs = items => {
        const unread = items.filter(x => !x.read).length;
        nCnt.hidden = !unread;
        nCnt.textContent = unread;
        const cb = nav.find((_, i) => o.tabs[i].isChat), um = items.filter(x => !x.read && String(x.id).startsWith("msg-")).length;
        if (cb) { let tb = cb.querySelector(".tb"); if (!um) { if (tb) tb.remove(); } else { if (!tb) { tb = document.createElement("i"); tb.className = "tb"; cb.appendChild(tb); } tb.textContent = um; } }
        nList.innerHTML = items.length ? items.slice(0, 30).map(x => `<div class="notif-item${x.read ? "" : " unread"}" data-nid="${esc(x.id)}"><div class="ni-b"><b>${esc(x.title)}</b>${x.body ? `<p>${esc(x.body)}</p>` : ""}<small>${x.at ? fdate(x.at) : ""}</small></div><button type="button" class="nx" data-nx="${esc(x.id)}" aria-label="حذف الإشعار"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div>`).join("") : '<div class="hs-empty"><em>🔔</em><b>لا إشعارات</b></div>';
      };
      const mon = window.TLNotif.startMonitor(c, drawNotifs);
      window.__mon = mon;
      $("#nBtn").onclick = () => { drawNotifs(mon.getItems()); dlg.showModal(); mon.markAllRead(); };
      $("#nClose").onclick = () => dlg.close();
      $("#nClear").onclick = () => mon.clearAll();
      nList.onclick = e => {
        const x = e.target.closest("[data-nx]");
        if (x) { const it = x.closest(".notif-item"); it.classList.add("gone"); setTimeout(() => mon.remove(x.dataset.nx), 180); return; }
        const it = e.target.closest("[data-nid]");
        if (it && String(it.dataset.nid).startsWith("msg-")) { dlg.close(); const i = o.tabs.findIndex(t => t.isChat); if (i >= 0) go(i); }
      };
      (async () => {
        const ln = window.Capacitor?.Plugins?.LocalNotifications;
        const on = ln ? (await ln.checkPermissions()).display === "granted" : window.Notification?.permission === "granted";
        if (on) $("#nEnable").textContent = "✅ الإشعارات مفعّلة";
      })().catch(() => {});
      $("#nEnable").onclick = async () => {
        const ok = await mon.enableNative();
        $("#nEnable").textContent = ok ? "✅ الإشعارات مفعّلة بنجاح" : "⚠ فعّل الإشعارات من إعدادات المتصفح/الجهاز";
      };
    }

    c.avatarClick = null;
    const av0 = $("#phAv"); if (av0) { av0.style.cursor = "pointer"; av0.onclick = () => c.avatarClick && c.avatarClick(); }
    window.__portalCtx = c;
    go(0);
  }

  /* معاينة محمية (علامة مائية + إخفاء عند مغادرة الصفحة) قبل الدفع عبر كاشير */
  function preview(o, onPay) {
    const ov = document.createElement("div"); ov.className = "pv";
    const wm = `<div class="pv-wm">${"<span>🔒 معاينة غير مدفوعة</span>".repeat(30)}</div>`;
    const body = o.img
      ? `<div class="pv-card"><img src="${esc(o.img)}" alt="" draggable="false" style="width:100%;display:block;border-radius:8px">${wm}</div>`
      : `<div style="pointer-events:none">${o.html || ""}</div>`;
    ov.innerHTML = `<div class="pv-box">${body}
      <p class="n">هذه معاينة غير مدفوعة — تظهر النسخة النهائية بدون علامة مائية بعد إتمام الدفع عبر كاشير.</p>
      <div class="err" id="pvErr"></div>
      <button type="button" class="btn gold" id="pvPay">💳 ادفع وأرسل عبر كاشير</button>
      <button type="button" class="btn line" id="pvX">رجوع للتعديل</button></div>`;
    (document.querySelector("dialog[open]") || document.body).appendChild(ov);
    const prevOv = document.body.style.overflow; document.body.style.overflow = "hidden";
    const hide = () => ov.classList.add("hide"), show = () => ov.classList.remove("hide");
    const vis = () => document.hidden ? hide() : show();
    const block = e => e.preventDefault();
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("blur", hide); window.addEventListener("focus", show);
    ov.addEventListener("contextmenu", block); ov.addEventListener("copy", block); ov.addEventListener("dragstart", block);
    const close = () => {
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("blur", hide); window.removeEventListener("focus", show);
      document.body.style.overflow = prevOv; ov.remove();
    };
    $("#pvX", ov).onclick = close;
    const pay = $("#pvPay", ov), er = $("#pvErr", ov);
    pay.onclick = async () => {
      pay.disabled = true; er.className = "err okm"; er.textContent = "جارٍ تجهيز الدفع عبر بوابة كاشير…";
      try { await onPay(er); }
      catch (_) { pay.disabled = false; }
    };
    return { close };
  }

  function shrink(file, max = 1400, q = .86) {
    return new Promise((ok, no) => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); c.toBlob(b => b ? ok(b) : no(new Error("تعذّر معالجة الصورة")), "image/jpeg", q); }; im.onerror = () => no(new Error("ملف الصورة غير صالح")); im.src = URL.createObjectURL(file); });
  }

  function userCard({ phone, email, id, role, name, photo, cover, editableCover = false, onCover, sub, chips = [], editablePhoto = false, onPhoto, allowTheme = true }) {
    const pal = T.userPalette(id, role, allowTheme);
    const rm = T.ROLE_META[role] || { label: "مستخدم تلاوة", icon: "✨" };
    const swatches = allowTheme ? `<div class="swatches"><small>🎨 لون بطاقتك:</small>${T.PALETTES.map(p => `<button type="button" class="sw${p.id === pal.id ? " on" : ""}" data-sw="${p.id}" title="${esc(p.name)}" aria-label="لون ${esc(p.name)}" style="--sc1:${p.g1};--sc2:${p.g2}"></button>`).join("")}</div>` : "";
    const html = `<section class="pvc-wrap" data-ucard="${esc(id)}" style="${T.cardVars(pal)}">
      <div class="pvc-svg">${PvcCard({ id, role, name, photo, phone, email, code: T.userCode(id) })}${editablePhoto ? `<label class="pvc-up" title="تغيير الصورة" aria-label="تغيير الصورة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2l1-1.6A1.5 1.5 0 0 1 10 3.7h4a1.5 1.5 0 0 1 1.3.7l1 1.6h1.2A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12.5" r="3.4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><input type="file" id="ucPh" accept="image/*" hidden></label>` : ""}</div>
      ${sub && role === "teacher" ? `<p class="pvc-note">${sub}</p>` : ""}
      <div class="pvc-tools">${chips.map(ch => `<span class="pvc-tag">${ch}</span>`).join("")}${editableCover ? `<label class="btn small line pvc-cv">📷 ${cover ? "تغيير الغلاف" : "إضافة غلاف"}<input type="file" id="ucCv" accept="image/*" hidden></label>` : ""}</div>
    </section>`;
    return {
      html,
      bind(root) {
        const card = root.querySelector(`[data-ucard="${id}"]`); if (!card) return;
        if (editablePhoto && onPhoto) {
          const inp = card.querySelector("#ucPh");
          if (inp) inp.onchange = e => { if (e.target.files[0]) onPhoto(e.target.files[0]); };
        }
        const cv = card.querySelector("#ucCv"); if (cv && onCover) cv.onchange = e => { if (e.target.files[0]) onCover(e.target.files[0]); };
        card.querySelectorAll("[data-sw]").forEach(b => b.onclick = () => {
          const p = T.PALETTES.find(x => x.id === b.dataset.sw); if (!p) return;
          T.saveTheme(id, p.id);
          card.setAttribute("style", T.cardVars(p));
          const phAv = document.getElementById("phAv"); if (phAv) phAv.setAttribute("style", T.cardVars(p));
          card.querySelectorAll("[data-sw]").forEach(x => x.classList.toggle("on", x === b));
        });
      }
    };
  }

  function memberCard({ id, role, name, photo, cover, badge, pills = [], body = "", footer = "" }) {
    const pal = T.userPalette(id || name, role, false);
    const av = photo ? `<img src="${esc(photo)}" alt="">` : esc(T.initials(name));
    return `<article class="mcard${cover ? " has-cover" : ""}" style="${T.cardVars(pal)}">${cover ? `<div class="mcard-cover" style="background-image:url('${esc(cover)}')"></div>` : ""}
      <div class="mcard-head">
        <div class="mcard-av">${av}</div>
        <div class="mcard-title"><h3>${esc(name)}</h3>${badge ? `<span class="mcard-badge">${badge}</span>` : ""}</div>
      </div>
      ${pills.length ? `<div class="mcard-meta">${pills.map(p => `<span class="mpill">${p}</span>`).join("")}</div>` : ""}
      ${body}${footer}
    </article>`;
  }

  /* معالج خطوات */
  function wizard(el, steps, done) {
    let i = 0, D = {};
    const draw = () => {
      const s = steps[i], last = i === steps.length - 1;
      el.innerHTML = `<div class="card"><div class="bar"><i style="width:${(i + 1) / steps.length * 100}%"></i></div><div class="cnt">${i + 1} / ${steps.length}</div><h2 class="q">${s.q}</h2>${s.html(D)}<div class="err" id="we"></div><div class="nav2"><button class="btn line" id="wb">رجوع</button><button class="btn gold" id="wn">${last ? "إرسال" : "التالي"}</button></div></div>`;
      $("#wb").onclick = () => { if (i) { D[s.k] = $("#wi").value.trim(); i--; draw(); } };
      $("#wn").onclick = async () => {
        const v = $("#wi").value.trim(); if (!v) return $("#we").textContent = s.err; D[s.k] = v;
        if (!last) { i++; return draw(); }
        $("#wn").disabled = true; try { await done(D); } catch (e) { $("#we").textContent = e.message; $("#wn").disabled = false; }
      };
    }; draw();
  }

  /* الدردشة صارت في ملف مستقل مشترك: chat.js */
  const chat = (el, c, extra) => window.TLChat.render(el, c, extra);

  window.Portal = { openExternal, preview, shrink, start, userCard, memberCard, wizard, chat, payKashier, plansHtml, bindPlans, hasSub, q, esc, fd, ft, fdate, LV, DAYN, opts, names, $ };
})();
