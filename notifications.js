/* إشعارات تطبيق ولي الأمر: قناة خاصة + تذكير بحصص الأبناء (محلي، يعمل والتطبيق مغلق) + تسميعات وشهادات ونتائج اختبارات الأبناء + الرسائل + Push (FCM) */
(function () {
  const C = window.TILAWA_CONFIG || {};
  const Cap = () => window.Capacitor || null;
  const LocalN = () => Cap()?.Plugins?.LocalNotifications || null;
  const PushN = () => Cap()?.Plugins?.PushNotifications || null;
  const CHANNEL_ID = "tilawa_parent", SMALL = "ic_stat_parent", LARGE = "ic_parent_large";

  const storeKey = uid => "tl_pnotif_state_" + uid;
  const loadState = uid => { try { return JSON.parse(localStorage.getItem(storeKey(uid))) || { seen: {}, items: [] }; } catch (_) { return { seen: {}, items: [] }; } };
  const saveState = (uid, st) => { try { st.items = (st.items || []).slice(0, 40); localStorage.setItem(storeKey(uid), JSON.stringify(st)); } catch (_) {} };
  const clean = t => String(t ?? "").replace(/[!！❗❕‼⚠]/g, "").replace(/\s{2,}/g, " ").trim();
  const escapeHtml = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const soft = async p => { try { const r = await p; return r.error ? [] : (r.data || []); } catch (_) { return []; } };

  let pushActive = false, curSb = null, channelReady = null;
  const TOKEN_KEY = "tl_pfcm_token";
  async function saveToken(token) { try { localStorage.setItem(TOKEN_KEY, token); } catch (_) {} if (!curSb) return; try { await curSb.rpc("tl_register_push_token", { p_token: token, p_platform: "android" }); } catch (_) {} }
  async function unregisterToken() {
    let t = ""; try { t = localStorage.getItem(TOKEN_KEY) || ""; } catch (_) {}
    if (!t || !curSb) return;
    await Promise.race([curSb.rpc("tl_unregister_push_token", { p_token: t }).then(() => {}, () => {}), new Promise(r => setTimeout(r, 3000))]);
  }
  document.addEventListener("click", async e => {
    const b = e.target && e.target.closest ? e.target.closest("#out") : null;
    if (!b || b._tlGo) return;
    e.stopImmediatePropagation(); e.preventDefault();
    try { await unregisterToken(); } catch (_) {}
    b._tlGo = true; b.click();
  }, true);

  function ensureChannel(ln) {
    if (!channelReady) {
      const mk = (id, name) => ln.createChannel ? ln.createChannel({ id, name, description: "تسميعات الأبناء والحصص والاختبارات والشهادات والرسائل", importance: 4, visibility: 1, vibration: true, lights: true, lightColor: "#204287" }) : Promise.resolve();
      channelReady = Promise.all([mk(CHANNEL_ID, "إشعارات ولي الأمر"), mk("tilawa_main", "إشعارات تلاوة")]).catch(() => {});
    }
    return channelReady;
  }

  // ===== تذكير بالحصص: إشعارات محلية مجدولة تعمل حتى والتطبيق مغلق =====
  const REM_KEY = "tl_prem_ids";
  const hash = str => { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return 1000000000 + (Math.abs(h) % 900000000); };
  const kidIds = async c => (await soft(c.sb.from("tl_parent_links").select("student_id").eq("parent_id", c.uid))).map(x => x.student_id);
  const kidNames = async (c, ids) => ids.length ? Object.fromEntries((await soft(c.sb.from("tl_students").select("user_id,full_name").in("user_id", ids))).map(s => [s.user_id, (s.full_name || "").split(" ")[0]])) : {};
  async function syncReminders(c) {
    const ln = LocalN(); if (!ln || !ln.schedule) return;
    try {
      const from = new Date(Date.now() - 36e5).toISOString(), now = Date.now(), list = [];
      const ids = await kidIds(c), nmk = await kidNames(c, ids);
      const ls = ids.length ? await soft(c.sb.from("tl_lessons").select("id,starts_at,subject,student_id").in("student_id", ids).gte("starts_at", from).order("starts_at").limit(40)) : [];
      const add = (key, at, title, body) => { if (at > now + 5000) list.push({ id: hash(key), title: clean(title), body: clean(body), schedule: { at: new Date(at), allowWhileIdle: true }, channelId: CHANNEL_ID, smallIcon: SMALL, largeIcon: LARGE, iconColor: "#204287" }); };
      ls.forEach(l => { const t = new Date(l.starts_at).getTime(), nm = (nmk[l.student_id] || "ابنك") + " — " + (l.subject || "حصة تلاوة"); add("PL1" + l.id, t - 30 * 6e4, "حصة بعد نصف ساعة", nm); add("PL2" + l.id, t - 5 * 6e4, "الحصة تبدأ بعد 5 دقائق", nm); add("PL3" + l.id, t, "حان موعد الحصة", nm); });
      let old = []; try { old = JSON.parse(localStorage.getItem(REM_KEY) || "[]"); } catch (_) {}
      if (old.length) await ln.cancel({ notifications: old.map(id => ({ id })) }).catch(() => {});
      const next = list.slice(0, 60);
      if (next.length) { await ensureChannel(ln); await ln.schedule({ notifications: next }); }
      try { localStorage.setItem(REM_KEY, JSON.stringify(next.map(n => n.id))); } catch (_) {}
    } catch (_) {}
  }

  async function ensurePermission() {
    try {
      const ln = LocalN();
      if (ln) {
        await ensureChannel(ln);
        const perm = await ln.requestPermissions();
        const pn = PushN();
        if (pn) { const pp = await pn.requestPermissions(); if (pp?.receive === "granted" && C.ENABLE_PUSH) await pn.register().catch(() => {}); }
        return perm?.display === "granted";
      }
      if ("Notification" in window) {
        if (Notification.permission === "granted") return true;
        if (Notification.permission !== "denied") return (await Notification.requestPermission()) === "granted";
      }
    } catch (_) {}
    return false;
  }

  async function fireNative(item) {
    const title = clean(item.title) || "تلاوة ولي الأمر", body = clean(item.body);
    try {
      const ln = LocalN();
      if (ln) { await ensureChannel(ln); await ln.schedule({ notifications: [{ id: Math.floor(Date.now() % 2000000000), title, body, channelId: CHANNEL_ID, smallIcon: SMALL, largeIcon: LARGE, iconColor: "#204287" }] }); return; }
      if ("serviceWorker" in navigator && "Notification" in window && Notification.permission === "granted") {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) { await reg.showNotification(title, { body, icon: "assets/icon-192.png", badge: "assets/icon-192.png", dir: "rtl", lang: "ar" }); return; }
      }
      if ("Notification" in window && Notification.permission === "granted") new Notification(title, { body, icon: "assets/icon-192.png", dir: "rtl", lang: "ar" });
    } catch (_) {}
  }

  function showToast(item) {
    let box = document.getElementById("tlToast");
    if (!box) { box = document.createElement("div"); box.id = "tlToast"; box.className = "tl-toast"; document.body.appendChild(box); }
    box.innerHTML = `<strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.body)}</span>`;
    box.classList.add("show"); clearTimeout(box._tm); box._tm = setTimeout(() => box.classList.remove("show"), 5000);
  }

  function startMonitor(c, onChange) {
    curSb = c.sb;
    const st = loadState(c.uid), firstBoot = Object.keys(st.seen).length === 0;
    const permP = LocalN() ? ensurePermission() : null, pn = PushN();
    if (pn && pn.addListener) {
      pn.addListener("registration", t => { if (t && t.value) { pushActive = true; saveToken(t.value); } });
      pn.addListener("registrationError", () => { pushActive = false; });
      pn.addListener("pushNotificationReceived", n => {
        const k = n.data && n.data.key; if (k) { if (st.seen[k]) return; st.seen[k] = 1; }
        const item = { id: k || "push-" + Date.now(), title: clean(n.title) || "إشعار جديد", body: clean(n.body), at: new Date().toISOString(), read: false };
        st.items.unshift(item); saveState(c.uid, st); showToast(item); onChange(st.items);
      });
    }
    const pushItem = (key, title, body, at) => {
      if (st.seen[key]) return false; st.seen[key] = 1;
      const item = { id: key, title: clean(title), body: clean(body), at: at || new Date().toISOString(), read: firstBoot };
      st.items.unshift(item);
      if (!firstBoot) { showToast(item); if (!pushActive) fireNative(item); }
      return true;
    };
    const check = async () => {
      let changed = false;
      try {
        const ids = await kidIds(c), nmk = await kidNames(c, ids), who = id => nmk[id] || "ابنك";
        const [reps, certs, exr, msgs, lnk, exev, gh] = await Promise.all([
          ids.length ? soft(c.sb.from("tl_reports").select("id,student_id,task,level,report_date,created_at").in("student_id", ids).order("created_at", { ascending: false }).limit(8)) : [],
          ids.length ? soft(c.sb.from("tl_certificates").select("id,student_id,title,created_at").in("student_id", ids).order("created_at", { ascending: false }).limit(5)) : [],
          ids.length ? soft(c.sb.from("tl_exam_results").select("*").in("student_id", ids).order("created_at", { ascending: false }).limit(5)) : [],
          soft(c.sb.from("tl_messages").select("id,body,created_at").eq("receiver_id", c.uid).order("created_at", { ascending: false }).limit(5)),
          ids.length ? soft(c.sb.from("tl_links").select("teacher_id,student_id,status,created_at").in("student_id", ids).neq("status", "pending").order("created_at", { ascending: false }).limit(5)) : [],
          ids.length ? soft(c.sb.from("tl_exam_events").select("*").in("student_id", ids).eq("kind", "leave").order("created_at", { ascending: false }).limit(10)) : [],
          fetch((C.GITHUB_NOTIFICATIONS_URL || "./notifications.json") + "?t=" + Math.floor(Date.now() / 60000), { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => Array.isArray(j?.items) ? j.items : []).catch(() => [])
        ]);
        exev.forEach(x => { if (pushItem("exv-" + x.id, x.terminated ? "🚫 أُغلق اختبار " + who(x.student_id) : "⚠️ " + who(x.student_id) + " خرج من الاختبار", x.terminated ? "خرج من التطبيق 3 مرات أثناء الاختبار فأُغلق تلقائيًا" : "خرج من تطبيق الاختبار (المرة " + x.n + " من 3)", x.created_at)) changed = true; });
        reps.forEach(x => { if (pushItem("rep-" + x.id, "📓 تسميعة جديدة لـ" + who(x.student_id), (x.task || "") + (x.level ? " — التقييم: " + x.level : ""), x.created_at || x.report_date)) changed = true; });
        certs.forEach(x => { if (pushItem("cert-" + x.id, "🏅 شهادة تقدير لـ" + who(x.student_id), x.title || "شهادة جديدة", x.created_at)) changed = true; });
        exr.forEach(x => { if (pushItem("exr-" + (x.id || x.exam_id + "-" + x.student_id), "🧪 نتيجة اختبار لـ" + who(x.student_id), (x.score ?? "") + " / " + (x.total ?? ""), x.created_at)) changed = true; });
        lnk.forEach(x => { if (pushItem("lnk-" + x.teacher_id + "-" + x.student_id + "-" + x.status, x.status === "active" ? "✅ قُبل طلب انضمام " + who(x.student_id) : "ℹ️ تحديث على طلب انضمام " + who(x.student_id), x.status === "active" ? "أصبح لابنك معلم الآن" : "لم يُقبل الطلب", x.created_at)) changed = true; });
        msgs.forEach(x => { if (pushItem("msg-" + x.id, "💬 رسالة جديدة", String(x.body || "").slice(0, 80), x.created_at)) changed = true; });
        gh.forEach(g => { if (g && g.id && pushItem("gh-" + g.id, g.title || "إشعار تلاوة", g.body || "", g.date)) changed = true; });
      } catch (_) {}
      if (changed || firstBoot) { saveState(c.uid, st); onChange(st.items); }
    };
    check();
    const timer = setInterval(check, 10000);
    const remTimer = LocalN() ? (permP.then(() => syncReminders(c)), setInterval(() => syncReminders(c), 15 * 60 * 1000)) : null;
    return {
      getItems: () => st.items,
      remove: id => { st.items = st.items.filter(i => i.id !== id); saveState(c.uid, st); onChange(st.items); },
      clearAll: () => { st.items = []; saveState(c.uid, st); onChange(st.items); },
      markAllRead: () => { st.items.forEach(i => i.read = true); saveState(c.uid, st); onChange(st.items); },
      enableNative: async () => { const ok = await ensurePermission(); if (ok) syncReminders(c); return ok; },
      refreshReminders: () => syncReminders(c),
      stop: () => { clearInterval(timer); if (remTimer) clearInterval(remTimer); }
    };
  }
  window.TLNotif = { startMonitor, ensurePermission, isCapacitor: () => !!Cap() };
})();
