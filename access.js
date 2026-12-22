/* تلاوة — شروط فتح التطبيق: تاريخ الميلاد، ربط ولي الأمر، المعلم، واشتراك العائلة */
(function () {
  if (window.TLAccess) return;
  const T = window.TLA, C = window.TILAWA_CONFIG || {}, esc = T.esc;
  const PLANS = [["sub_1m", "شهر واحد", 20], ["sub_2m", "شهران", 30], ["sub_3m", "٣ شهور", 45]];
  const NOTIF = { warn: 880001, end: 880002, now: 880003 };
  const date = d => new Date(d).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
  const missing = e => /PGRST202|42883|schema cache|Could not find the function/i.test((e.code || "") + " " + (e.message || ""));

  async function status(c) {
    const r = await c.sb.rpc("tl_access_status");
    if (r.error) { if (missing(r.error)) return null; throw r.error; } // قبل تشغيل ملف SQL لا يتغير شيء
    return r.data;
  }

  /* ---------- الإشعارات (محلية: تعمل والتطبيق مغلق بعد جدولتها) ---------- */
  async function notify(st) {
    if (!st || !st.require_payment) return;
    try {
      const ln = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
      const end = st.paid_until ? new Date(st.paid_until).getTime() : 0, now = Date.now();
      const locked = end <= now;
      const text = st.role === "parent" ? "انتهى الاشتراك. جدّد الاشتراك لفتح تطبيق ولي الأمر وتطبيق ابنك."
        : st.minor ? "انتهى الاشتراك. اطلب من ولي أمرك تجديده لفتح التطبيق." : "انتهى الاشتراك. يمكنك أنت أو ولي أمرك تجديده.";
      const day = "tl_lock_notified_" + new Date().toDateString();
      if (ln) {
        if ((await ln.checkPermissions()).display !== "granted" && (await ln.requestPermissions()).display !== "granted") return;
        await ln.cancel({ notifications: Object.values(NOTIF).map(id => ({ id })) }).catch(() => { });
        const list = [], add = (id, at, body) => list.push({ id, title: "اشتراك تلاوة", body, schedule: { at: new Date(at), allowWhileIdle: true } });
        if (locked) { if (!localStorage.getItem(day)) { add(NOTIF.now, now + 1500, text); localStorage.setItem(day, "1"); } }
        else {
          if (end - 864e5 > now) add(NOTIF.warn, end - 864e5, "ينتهي اشتراك تلاوة غدًا. جدّده حتى لا يتوقف التطبيق.");
          add(NOTIF.end, end, text);
        }
        if (list.length) await ln.schedule({ notifications: list });
      } else if (locked && window.Notification && Notification.permission === "granted" && !localStorage.getItem(day)) {
        new Notification("اشتراك تلاوة", { body: text }); localStorage.setItem(day, "1");
      }
    } catch (_) { }
  }

  async function pay(c, kind, out) {
    try {
      const { data: { session } } = await c.sb.auth.getSession();
      const r = await fetch(C.SUPABASE_URL + "/functions/v1/portal-checkout", {
        method: "POST", headers: { "Content-Type": "application/json", apikey: C.SUPABASE_ANON_KEY, Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ kind })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.error || !j.url) throw new Error(j.error || "تعذّر فتح بوابة الدفع كاشير");
      const br = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
      if (br && br.open) br.open({ url: j.url }); else window.open(j.url, "_blank", "noopener");
      out.textContent = "فُتحت بوابة كاشير. بعد إتمام الدفع ارجع إلى التطبيق.";
    } catch (e) { out.textContent = "⚠ " + e.message; }
  }
  const plans = () => `<div class="ax-plans">${PLANS.map(([k, n, p]) => `<button type="button" data-plan="${k}"><b>${n}</b><span>${p} <small>ج.م</small></span></button>`).join("")}</div><p class="ax-msg" role="status"></p>`;
  const bindPlans = (root, c) => root.querySelectorAll("[data-plan]").forEach(b => b.onclick = () => pay(c, b.dataset.plan, root.querySelector(".ax-msg")));

  /* إعادة الفحص عند العودة للتطبيق (وكل 15 ثانية على شاشة القفل): إن تغيرت الحالة يُعاد التحميل */
  function watch(c, st, every) {
    const key = s => s ? [s.reason, s.require_payment && (!s.paid_until || new Date(s.paid_until) <= new Date())].join() : "";
    const first = key(st);
    const check = async () => { if (document.hidden) return; try { const s = await status(c); if (key(s) !== first) location.reload(); } catch (_) { } };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    setInterval(check, every);
  }

  function screen(root, c, html) {
    root.innerHTML = `<div class="ax"><div class="ax-box"><img class="ax-logo" src="assets/logo.png" alt="تلاوة">${html}<button type="button" class="ax-out">تسجيل الخروج</button></div></div>`;
    root.querySelector(".ax-out").onclick = async () => { await c.sb.auth.signOut(); location.replace("account.html"); };
  }

  function birthScreen(root, c, st) {
    const y = n => { const d = new Date(); d.setFullYear(d.getFullYear() - n); return d.toISOString().slice(0, 10); };
    screen(root, c, `<h1>حدّد تاريخ ميلادك</h1><p>مطلوب قبل استخدام التطبيق، ولا يمكن تغييره بعد الحفظ.</p><input type="date" id="axDate" min="${y(100)}" max="${y(4)}"><p class="ax-msg" role="status"></p><button type="button" class="ax-main" id="axSave">حفظ</button>`);
    root.querySelector("#axSave").onclick = async e => {
      const v = root.querySelector("#axDate").value, m = root.querySelector(".ax-msg");
      if (!v) return m.textContent = "اختر تاريخ ميلادك";
      if (window.TLUI && !(await TLUI.confirm({ title: "تأكيد تاريخ الميلاد", text: "تاريخ ميلادك " + date(v) + ". هل هو صحيح؟", ok: "نعم، صحيح", cancel: "تعديل" }))) return;
      e.target.disabled = true;
      const r = await c.sb.rpc("tl_set_birth_date", { p_date: v });
      if (r.error) { m.textContent = "⚠ تعذّر الحفظ. تأكد من التاريخ."; e.target.disabled = false; } else location.reload();
    };
  }

  /* يعيد: "open" أو "teacher" (صفحة المعلم فقط) أو "locked" */
  async function student(root, c) {
    let st;
    try {
      st = await status(c);
      // تاريخ الميلاد المكتوب أثناء إنشاء الحساب يُحفظ تلقائيًا
      if (st && st.reason === "birth") {
        const { data } = await c.sb.auth.getUser(), b = data && data.user && data.user.user_metadata && data.user.user_metadata.birth_date;
        if (b && !(await c.sb.rpc("tl_set_birth_date", { p_date: b })).error) st = await status(c);
      }
    } catch (e) {
      screen(root, c, `<h1>تعذّر التحقق من الحساب</h1><p>تأكد من اتصالك بالإنترنت.</p><button type="button" class="ax-main" onclick="location.reload()">إعادة المحاولة</button>`);
      return { mode: "locked" };
    }
    if (!st || st.role !== "student") return { mode: "open", st };
    notify(st);
    watch(c, st, st.reason ? 15000 : 120000);
    if (st.reason === "birth") birthScreen(root, c, st);
    else if (st.reason === "parent") screen(root, c, `<h1>اربط حسابك بولي أمرك</h1><p>عمرك أقل من 18 سنة، لذلك لا يُفتح التطبيق قبل ربطك بولي الأمر.</p><ol><li>يفتح ولي أمرك <b>تطبيق ولي الأمر</b> (أو ينشئ حسابًا).</li><li>يضغط «ربط ابن».</li><li>يكتب بريدك وكلمة مرورك.</li></ol><button type="button" class="ax-main" onclick="location.reload()">تم الربط؟ تحقّق الآن</button>`);
    else if (st.reason === "pay") {
      screen(root, c, st.minor
        ? `<h1>انتهى الاشتراك</h1><p>اطلب من ولي أمرك تجديد الاشتراك من تطبيق ولي الأمر، وسيُفتح تطبيقك تلقائيًا.</p>`
        : `<h1>انتهى الاشتراك</h1><p>جدّد اشتراكك${st.has_parent ? "، أو يجدده ولي أمرك من تطبيقه" : ""}.</p>${plans()}`);
      bindPlans(root, c);
    }
    else if (st.reason === "teacher") return { mode: "teacher", st };
    else return { mode: "open", st };
    return { mode: "locked", st };
  }

  /* شريط أعلى تطبيق الطالب: انتظار المعلم أو حالة الاشتراك */
  function banner(root, c, a) {
    const st = a.st, ph = root.querySelector(".ph"); if (!st || !ph) return;
    let html = "";
    if (a.mode === "teacher") html = `<div class="ax-bar">👨‍🏫 اختر معلمًا وأرسل طلب الانضمام. يُفتح باقي التطبيق بعد قبول المعلم.</div>`;
    else if (st.require_payment && st.paid_until) {
      const left = Math.ceil((new Date(st.paid_until) - Date.now()) / 864e5);
      if (!st.minor) html = `<details class="ax-bar"><summary>💎 اشتراكك سارٍ حتى ${esc(date(st.paid_until))} — تجديد</summary>${plans()}</details>`;
      else if (left <= 3) html = `<div class="ax-bar">⏳ ينتهي الاشتراك في ${esc(date(st.paid_until))}. ذكّر ولي أمرك بالتجديد.</div>`;
    }
    if (html) { ph.insertAdjacentHTML("afterend", html); bindPlans(ph.nextElementSibling, c); }
  }

  /* ولي الأمر: اشتراك ابن (18+) يغطي العائلة أيضًا */
  async function parent(c) {
    let st = null;
    try { st = await status(c); } catch (_) { return null; }
    if (st && st.paid_until && (!c.me.subscription_ends_at || new Date(st.paid_until) > new Date(c.me.subscription_ends_at))) c.me.subscription_ends_at = st.paid_until;
    if (st) notify({ ...st, require_payment: true, paid_until: c.me.subscription_ends_at }); // اشتراك ولي الأمر إلزامي من قبل
    return st;
  }

  window.TLAccess = { student, parent, banner, status };
})();
