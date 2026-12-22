/* دردشة تلاوة — وحدة مشتركة لكل التطبيقات (على طريقة واتساب)
   متصل الآن / آخر ظهور / يكتب… — ✓ أُرسلت، ✓✓ وصلت، ✓✓ زرقاء قُرئت — رد، نسخ، تعديل، حذف لدي، حذف للجميع
   تحتاج تشغيل ملف supabase-chat.sql مرة واحدة من لوحة Supabase. */
(function () {
  if (window.TLChat) return;
  const T = window.TLA, esc = T.esc, $ = (s, r = document) => r.querySelector(s);
  const ROLE = { teacher: "معلم", student: "طالب", parent: "ولي أمر" };
  const EDIT_MS = 15 * 60 * 1000;          // مهلة التعديل (مثل واتساب)
  const DEL_ALL_MS = 60 * 60 * 60 * 1000;  // مهلة الحذف للجميع: يومان ونصف
  const q = async p => { const r = await p; if (r.error) throw r.error; return r.data; };
  const time = d => new Date(d).toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" });
  const dayLabel = d => {
    const x = new Date(d), n = new Date(); const k = v => new Date(v.getFullYear(), v.getMonth(), v.getDate()).getTime();
    const diff = Math.round((k(n) - k(x)) / 864e5);
    if (diff === 0) return "اليوم";
    if (diff === 1) return "أمس";
    return x.toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
  };
  const lastSeen = d => {
    if (!d) return "";
    const l = dayLabel(d);
    return "آخر ظهور " + (l === "اليوم" || l === "أمس" ? l : "في " + l) + " الساعة " + time(d);
  };
  const isMissing = e => /PGRST20[245]|42703|42883|schema cache|does not exist|Could not find/i.test(((e && e.code) || "") + " " + ((e && e.message) || ""));

  const svg = (d, extra = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra}>${d}</svg>`;
  const line = d => svg(d, 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"');
  const I = {
    tick1: '<svg class="tk" viewBox="0 0 18 12" aria-label="أُرسلت"><path d="M3 6.4 6.6 10 14 2"/></svg>',
    tick2: (read) => `<svg class="tk${read ? " read" : ""}" viewBox="0 0 18 12" aria-label="${read ? "قُرئت" : "وصلت"}"><path d="M1 6.4 4.6 10 12 2"/><path d="M8.4 9.2 9.2 10 16.6 2"/></svg>`,
    clock: '<svg class="tk" viewBox="0 0 18 12" aria-label="جارٍ الإرسال"><circle cx="9" cy="6" r="5"/><path d="M9 3.5V6l2 1.3"/></svg>',
    back: line('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    send: svg('<path d="M3 20.5 21.5 12 3 3.500 3 10l12 2-12 2z" fill="currentColor"/>', 'style="transform:scaleX(-1)"'),
    check: line('<path d="M5 12.5 10 17 19 7"/>'),
    x: line('<path d="M7 7l10 10M17 7 7 17"/>'),
    down: line('<path d="M6 9l6 6 6-6"/>'),
    emoji: line('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.500 0 0 0 7 0M9 9.500h.01M15 9.500h.01"/>'),
    search: line('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>'),
    reply: line('<path d="M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6"/>'),
    copy: line('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    edit: line('<path d="M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4"/>'),
    trash: line('<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>'),
    cap: svg('<path fill="currentColor" d="M12 4 1.5 9 12 14l8.5-4v5h2V9zM6 13.2v3.3c3.5 3 8.5 3 12 0v-3.3L12 16z"/>'),
    head: svg('<path fill="currentColor" d="M12 12a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zm-8 9c0-4 3.6-6.500 8-6.500s8 2.500 8 6.500z"/>'),
    teacher: svg('<path fill="currentColor" d="M12 11.500a4.200 4.200 0 1 0 0-8.400 4.200 4.200 0 0 0 0 8.400zM4 21c0-4.200 3-7.200 6.400-7.600L12 15l1.600-1.6C17 13.800 20 16.800 20 21z"/><path d="m12 15-1.100 1.6.6 3.400.5.700.5-.7.6-3.400z" fill="var(--rc)"/>'),
    reader: svg('<path fill="currentColor" d="M12 10a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM3 12.500c3.500-.4 6.400.4 8.500 2.3V22c-2.300-1.700-5.100-2.400-8.5-2.100zm18 0c-3.500-.4-6.400.4-8.500 2.3V22c2.3-1.700 5.100-2.400 8.500-2.100z"/>')
  };
  const sideIcon = r => r === "teacher" ? I.teacher : r === "student" ? I.reader : I.head;

  /* ===================== الحضور (متصل الآن) — يعمل في كل صفحات التطبيق ===================== */
  let P = null;
  function boot(c) {
    if (P) return P;
    P = { c, typingTo: null, ready: true };
    const ping = async online => {
      if (!P.ready) return;
      const r = await c.sb.rpc("tl_ping", { p_online: online, p_typing_to: online ? P.typingTo : null });
      if (r.error && isMissing(r.error)) P.ready = false;
    };
    P.ping = () => ping(!document.hidden && navigator.onLine !== false).catch(() => { });
    let timer = null;
    const beat = () => { clearInterval(timer); P.ping(); if (!document.hidden) timer = setInterval(P.ping, 20000); };
    document.addEventListener("visibilitychange", beat);
    window.addEventListener("online", beat);
    window.addEventListener("pagehide", () => { ping(false).catch(() => { }); });
    window.addEventListener("pageshow", beat);
    const app = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (app && app.addListener) app.addListener("appStateChange", s => { if (s && !s.isActive) { clearInterval(timer); ping(false).catch(() => { }); } else beat(); });
    beat();
    return P;
  }

  /* ===================== شاشة الدردشة ===================== */
  async function render(el, c, extra) {
    boot(c);
    const ps = await q(c.sb.rpc("tl_chat_partners"));
    /* الشارات للمعلمين فقط: نجلب حالة التوثيق والعضوية لشركاء المحادثة من نوع معلم، وأي فشل يعني عرض الاسم بلا شارة */
    try {
      const tid = ps.filter(p => p.role === "teacher").map(p => p.id);
      if (tid.length) { const r = await c.sb.from("tl_teachers").select("user_id,id_status,badge_tier").in("user_id", tid); (r.data || []).forEach(t => { const p = ps.find(x => x.id === t.user_id); if (p) p.bt = t; }); }
    } catch (_) {}
    /* الصورة الشخصية لمن رفعها، وإلا تظهر الحروف الأولى */
    await Promise.all(["teacher", "student", "parent"].map(async role => {
      try {
        const ids = ps.filter(p => p.role === role).map(p => p.id); if (!ids.length) return;
        const r = await c.sb.from(`tl_${role}s`).select("user_id,photo").in("user_id", ids);
        (r.data || []).forEach(x => { const p = ps.find(k => k.id === x.user_id); if (p && x.photo) p.photo = x.photo; });
      } catch (_) {}
    }));
    const face = p => p.photo ? `<img src="${esc(p.photo)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover">` : esc(T.initials(p.name));
    const nm = p => p.role === "teacher" && p.bt ? T.nameBadge(p.name, p.bt, "sm") : esc(p.name);
    const state = {};   // لكل طرف: online / last_seen / typing / last / unread
    let cur = null, msgs = [], temp = [], lastSig = "", editing = null, replying = null, needSql = false, busy = false, firstUnread = null, typedAt = 0, typeTimer = null;
    if (c.chatTarget && ps.some(p => p.id === c.chatTarget)) { cur = c.chatTarget; c.chatTarget = null; }

    const card = p => `<button type="button" class="wa-card r-${esc(p.role)}" data-pid="${esc(p.id)}">
        <span class="wa-av">${face(p)}<i class="wa-dot" hidden></i></span>
        <span class="wa-info"><b>${nm(p)}</b><span class="wa-row"><span class="wa-role">${I.cap}${esc(ROLE[p.role] || "")}</span><span class="wa-badge" hidden></span></span><small class="wa-last" hidden></small></span>
        <span class="wa-side">${sideIcon(p.role)}</span>
      </button>`;

    el.innerHTML = (extra || "") + `
      <div class="chat-shell wa">
        <div class="wa-home">
          <h3 class="wa-banner"><img src="assets/chat-head.jpg" alt="الدردشة المباشرة"></h3>
          <div class="wa-list">${ps.length ? ps.map(card).join("") : '<p class="wa-empty">لا توجد محادثات بعد. ستظهر هنا فور ربط المعلم بالطالب أو ولي الأمر.</p>'}</div>
          <img class="wa-foot" src="assets/chat-foot.jpg" alt="">
        </div>
        <div class="wa-conv" hidden>
          <div class="wa-head"></div>
          <div class="wa-search" hidden><input type="search" placeholder="ابحث في المحادثة…" aria-label="بحث في المحادثة"><button type="button" data-h="sx" aria-label="إغلاق البحث">${I.x}</button></div>
          <div class="wa-thread"><div class="wa-msgs" aria-live="polite"></div></div>
          <button type="button" class="wa-down" hidden aria-label="آخر الرسائل">${I.down}<b hidden></b></button>
          <div class="wa-context" hidden></div>
          <div class="wa-emojis" hidden>${"😀 😂 🥰 😍 😊 😉 😢 😭 😅 🤲 🙏 👍 👏 👌 ✅ ❤️ 💚 💙 🌹 🌸 ⭐ 🌟 🎉 🎁 🏅 📖 🕌 🌙 ☀️ 🔥".split(" ").map(e => `<button type="button">${e}</button>`).join("")}</div>
          <div class="wa-compose">
            <div class="wa-input"><button type="button" class="wa-emo" aria-label="إيموجي">${I.emoji}</button><textarea rows="1" maxlength="2000" placeholder="اكتب رسالتك هنا…"></textarea></div>
            <button type="button" class="wa-send" aria-label="إرسال">${I.send}</button>
          </div>
        </div>
      </div>`;

    const shell = $(".chat-shell.wa", el), conv = $(".wa-conv", shell), head = $(".wa-head", shell), thread = $(".wa-thread", shell), box = $(".wa-msgs", shell),
      ta = $("textarea", shell), sendBtn = $(".wa-send", shell), ctx = $(".wa-context", shell), emojis = $(".wa-emojis", shell),
      down = $(".wa-down", shell), sBar = $(".wa-search", shell), sInput = $("input", sBar);
    const alive = () => shell.isConnected;
    const partner = () => ps.find(p => p.id === cur);

    /* ---------- الحالة: متصل / يكتب / آخر رسالة ---------- */
    const statusText = p => {
      const s = state[p.id] || {};
      if (s.typing) return "يكتب الآن…";
      if (s.online) return "متصل الآن";
      return lastSeen(s.last_seen) || ROLE[p.role] || "";
    };
    const paintList = () => {
      ps.forEach(p => {
        const b = shell.querySelector(`.wa-card[data-pid="${CSS.escape(p.id)}"]`); if (!b) return;
        const s = state[p.id] || {};
        $(".wa-dot", b).hidden = !s.online;
        const badge = $(".wa-badge", b); badge.hidden = !s.unread; badge.textContent = s.unread ? Number(s.unread).toLocaleString("ar-EG") : "";
        const l = $(".wa-last", b);
        if (s.typing) { l.hidden = false; l.className = "wa-last typing"; l.textContent = "يكتب الآن…"; }
        else if (s.last_at) {
          l.hidden = false; l.className = "wa-last" + (s.unread ? " new" : "");
          l.innerHTML = `${s.mine && !s.last_deleted ? (s.read_at ? I.tick2(true) : s.delivered_at ? I.tick2(false) : I.tick1) : ""}<span>${esc(s.last_deleted ? "🚫 رسالة محذوفة" : s.last_body)}</span><time>${esc(dayLabel(s.last_at) === "اليوم" ? time(s.last_at) : dayLabel(s.last_at))}</time>`;
        } else l.hidden = true;
      });
      const list = $(".wa-list", shell), order = [...ps].sort((a, b) => new Date((state[b.id] || {}).last_at || 0) - new Date((state[a.id] || {}).last_at || 0));
      order.forEach((p, i) => { const b = list.querySelector(`[data-pid="${CSS.escape(p.id)}"]`); if (b && list.children[i] !== b) list.insertBefore(b, list.children[i] || null); });
    };
    const paintHead = () => {
      const p = partner(); if (!p) return;
      const s = state[p.id] || {};
      if (head.dataset.pid !== p.id) {
        head.dataset.pid = p.id;
        head.innerHTML = `<button type="button" data-h="back" aria-label="رجوع">${I.back}</button><span class="wa-av sm r-${esc(p.role)}">${face(p)}<i class="wa-dot" hidden></i></span><span class="wa-who"><b>${nm(p)}</b><small></small></span><button type="button" data-h="find" aria-label="بحث">${I.search}</button>`;
      }
      $(".wa-dot", head).hidden = !s.online;
      $("small", head).textContent = statusText(p);
    };

    const refreshState = async () => {
      if (!ps.length || !boot(c).ready) return;
      const r = await c.sb.rpc("tl_chat_summary");
      if (r.error) { if (isMissing(r.error)) needSql = true; return; }
      (r.data || []).forEach(x => { state[x.partner_id] = x; });
      if (alive()) { paintList(); if (cur) paintHead(); }
    };

    /* ---------- الرسائل ---------- */
    const linkify = t => esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
    const who = x => x.sender_id === c.uid ? "أنت" : (partner() || {}).name || "";
    const ticks = x => x.pending ? I.clock : x.read_at ? I.tick2(true) : x.delivered_at ? I.tick2(false) : I.tick1;
    const bubble = (x, tail) => {
      const mine = x.sender_id === c.uid, cls = `wa-m ${mine ? "me" : "them"}${tail ? " tail" : ""}`;
      if (x.deleted_for_all) return `<div class="${cls} gone" data-mid="${esc(x.id)}"><span class="wa-txt">🚫 ${mine ? "لقد حذفت هذه الرسالة" : "تم حذف هذه الرسالة"}</span><span class="wa-meta">${time(x.created_at)}</span></div>`;
      let quote = "";
      if (x.reply_to) {
        const o = msgs.find(k => String(k.id) === String(x.reply_to));
        const text = !o ? "رسالة سابقة" : o.deleted_for_all ? "🚫 رسالة محذوفة" : o.body;
        quote = `<span class="wa-quote" data-go="${esc(x.reply_to)}"><b>${esc(o ? who(o) : "")}</b><span>${esc(text.slice(0, 120))}</span></span>`;
      }
      return `<div class="${cls}" data-mid="${esc(x.id)}">${x.pending ? "" : `<button type="button" class="wa-dd" aria-label="خيارات الرسالة">${I.down}</button>`}${quote}<span class="wa-txt">${linkify(x.body)}</span><span class="wa-meta">${x.edited_at ? "<em>تم التعديل</em>" : ""}${time(x.created_at)}${mine ? ticks(x) : ""}</span></div>`;
    };
    const atBottom = () => thread.scrollHeight - thread.scrollTop - thread.clientHeight < 90;
    const toBottom = () => { thread.scrollTop = thread.scrollHeight; down.hidden = true; };
    const draw = stick => {
      const keep = atBottom(), find = sBar.hidden ? "" : sInput.value.trim().toLowerCase();
      let day = "", prev = null;
      const list = msgs.concat(temp.filter(t => t.receiver_id === cur)).filter(x => !find || (!x.deleted_for_all && x.body.toLowerCase().includes(find)));
      box.innerHTML = list.map(x => {
        const k = dayLabel(x.created_at); let sep = "";
        if (k !== day) { sep = `<div class="wa-day">${esc(k)}</div>`; day = k; prev = null; }
        if (String(x.id) === firstUnread) { sep += '<div class="wa-new">رسائل غير مقروءة</div>'; prev = null; }
        const tail = prev !== x.sender_id; prev = x.sender_id;
        return sep + bubble(x, tail);
      }).join("") || `<div class="wa-day">${find ? "لا توجد نتائج" : "ابدأ المحادثة بكتابة أول رسالة"}</div>`;
      if (stick || keep) toBottom();
    };

    const load = async force => {
      const pid = cur; if (!pid || !alive()) return;
      const data = await q(c.sb.from("tl_messages").select("*").or(`and(sender_id.eq.${c.uid},receiver_id.eq.${pid}),and(sender_id.eq.${pid},receiver_id.eq.${c.uid})`).order("created_at", { ascending: false }).limit(300));
      if (pid !== cur) return;
      const vis = data.slice().reverse().filter(x => !(Array.isArray(x.deleted_for) && x.deleted_for.includes(c.uid)));
      const unread = vis.filter(x => x.sender_id === pid && x.read_at === null);
      if (force === "open") firstUnread = unread.length ? String(unread[0].id) : null;
      const sig = vis.map(x => [x.id, x.edited_at, x.deleted_for_all, x.delivered_at, x.read_at].join()).join("|");
      if (force || sig !== lastSig) {
        const fresh = !force && !atBottom() && vis.filter(x => x.sender_id === pid && !msgs.some(m => m.id === x.id)).length;
        lastSig = sig; msgs = vis; draw(!!force);
        if (force === "open" && firstUnread) { const n = $(".wa-new", box); if (n) n.scrollIntoView({ block: "center" }); }
        if (fresh) { const b = $("b", down); b.hidden = false; b.textContent = fresh.toLocaleString("ar-EG"); down.hidden = false; }
      }
      // القراءة: فقط والمحادثة مفتوحة أمام المستخدم
      if (unread.length && !document.hidden) { const r = await c.sb.rpc("tl_mark_read", { p_partner: pid }); if (r.error && isMissing(r.error)) needSql = true; }
    };

    /* ---------- الكتابة والرد والتعديل ---------- */
    const grow = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 120) + "px"; };
    const setTyping = on => { if (!P.ready) return; const v = on ? cur : null; const changed = P.typingTo !== v; P.typingTo = v; if (changed || (on && Date.now() - typedAt > 4000)) { typedAt = Date.now(); P.ping(); } };
    const stopTyping = () => { clearTimeout(typeTimer); setTyping(false); };
    const paintContext = () => {
      const x = editing || replying;
      ctx.hidden = !x; sendBtn.innerHTML = editing ? I.check : I.send;
      if (x) ctx.innerHTML = `<span class="wa-quote"><b>${editing ? "تعديل الرسالة" : "الرد على " + esc(who(x))}</b><span>${esc(x.body.slice(0, 140))}</span></span><button type="button" aria-label="إلغاء">${I.x}</button>`;
    };
    const clearContext = () => { if (editing) { ta.value = ""; grow(); } editing = replying = null; paintContext(); };

    const fail = e => {
      const text = isMissing(e) ? "هذه الميزة تحتاج تشغيل ملف supabase-chat.sql من لوحة Supabase (SQL Editor)." : /edit window|delete window/i.test(e.message || "") ? "انتهت المهلة المسموحة لهذا الإجراء." : T.authErr(e.message);
      if (window.TLUI) TLUI.alert({ tone: "warn", title: "تعذّر تنفيذ الإجراء", text }); else alert(text);
    };

    const send = async () => {
      const body = ta.value.trim(); if (!body || !cur || busy) return;
      const ed = editing, rp = replying, to = cur;
      stopTyping(); emojis.hidden = true;
      ta.value = ""; grow(); editing = replying = null; paintContext();
      busy = true;
      let t = null;
      try {
        if (ed) await q(c.sb.rpc("tl_edit_message", { p_id: String(ed.id), p_body: body }));
        else {
          const row = { sender_id: c.uid, receiver_id: to, body };
          if (rp) row.reply_to = String(rp.id);
          t = { ...row, id: "tmp" + Date.now(), created_at: new Date().toISOString(), pending: true };
          temp.push(t); firstUnread = null; draw(true);
          let r = await c.sb.from("tl_messages").insert(row);
          if (r.error && rp && isMissing(r.error)) { delete row.reply_to; r = await c.sb.from("tl_messages").insert(row); }
          if (r.error) throw r.error;
        }
        await load(!ed);
      } catch (e) {
        if (!ta.value) { ta.value = body; grow(); editing = ed; replying = rp; paintContext(); }
        fail(e);
      } finally {
        busy = false;
        if (t) { temp = temp.filter(x => x !== t); if (alive() && cur === to) draw(false); }
      }
    };

    /* ---------- قائمة خيارات الرسالة ---------- */
    const closeSheet = () => { const s = $(".msg-sheet", shell); if (s) s.remove(); };
    const startReply = x => { if (editing) ta.value = ""; editing = null; replying = x; paintContext(); ta.focus(); };
    const copy = async text => {
      try { await navigator.clipboard.writeText(text); }
      catch (_) { const a = document.createElement("textarea"); a.value = text; shell.appendChild(a); a.select(); document.execCommand("copy"); a.remove(); }
    };
    const openSheet = id => {
      const x = msgs.find(k => String(k.id) === String(id)); if (!x) return;
      closeSheet();
      const mine = x.sender_id === c.uid, age = Date.now() - new Date(x.created_at).getTime(), live = !x.deleted_for_all;
      const item = (act, icon, label, cls = "") => `<button type="button" data-act="${act}" class="${cls}">${icon}<span>${label}</span></button>`;
      const info = mine && live && x.read_at ? `<div class="ms-info">${I.tick2(true)} قُرئت ${esc(dayLabel(x.read_at))} ${time(x.read_at)}</div>` : mine && live && x.delivered_at ? `<div class="ms-info">${I.tick2(false)} وصلت ${esc(dayLabel(x.delivered_at))} ${time(x.delivered_at)}</div>` : "";
      const sh = document.createElement("div"); sh.className = "msg-sheet";
      sh.innerHTML = `<div class="ms-box" role="dialog" aria-label="خيارات الرسالة">${live ? `<div class="ms-prev">${esc(x.body.length > 90 ? x.body.slice(0, 90) + "…" : x.body)}</div>` : ""}${info}
        ${live ? item("reply", I.reply, "رد") + item("copy", I.copy, "نسخ") : ""}
        ${live && mine && age < EDIT_MS ? item("edit", I.edit, "تعديل") : ""}
        ${item("me", I.trash, "حذف لدي", "dng")}
        ${live && mine && age < DEL_ALL_MS ? item("all", I.trash, "حذف للجميع", "dng") : ""}
        ${item("x", I.x, "إلغاء", "cnl")}</div>`;
      shell.appendChild(sh);
      sh.onclick = async ev => {
        if (ev.target === sh) return closeSheet();
        const a = ev.target.closest("[data-act]"); if (!a) return;
        const act = a.dataset.act; closeSheet();
        try {
          if (act === "reply") startReply(x);
          else if (act === "copy") await copy(x.body);
          else if (act === "edit") { replying = null; editing = x; ta.value = x.body; paintContext(); grow(); ta.focus(); }
          else if (act === "me" || act === "all") {
            if (window.TLUI && !(await TLUI.confirm({ tone: "danger", title: act === "all" ? "حذف الرسالة للجميع" : "حذف الرسالة لديك", text: act === "all" ? "ستُحذف من محادثتك ومن محادثة الطرف الآخر، ولا يمكن التراجع." : "ستختفي من محادثتك فقط، وتبقى عند الطرف الآخر.", ok: "حذف", cancel: "تراجع" }))) return;
            await q(c.sb.rpc("tl_delete_message", { p_id: String(x.id), p_scope: act }));
            if (editing && editing.id === x.id) clearContext();
            await load(true); refreshState();
          }
        } catch (e) { fail(e); }
      };
    };

    /* ---------- فتح / إغلاق المحادثة ---------- */
    const pick = async pid => {
      stopTyping(); closeSheet(); clearContext();
      cur = pid || null; lastSig = ""; msgs = []; firstUnread = null; box.innerHTML = ""; ta.value = ""; grow();
      sBar.hidden = true; sInput.value = ""; emojis.hidden = true; down.hidden = true;
      shell.classList.toggle("open", !!cur); conv.hidden = !cur; $(".wa-home", shell).hidden = !!cur;
      if (!cur) { refreshState(); return; }
      paintHead();
      try { await load("open"); } catch (e) { box.innerHTML = `<div class="wa-day">${esc(T.authErr(e.message))}</div>`; }
      await refreshState();
      if (needSql) console.warn("TLChat: شغّل ملف supabase-chat.sql لتفعيل الحضور وعلامات القراءة");
    };

    $(".wa-list", shell).onclick = e => { const b = e.target.closest("[data-pid]"); if (b) pick(b.dataset.pid); };
    head.onclick = e => {
      const b = e.target.closest("[data-h]"); if (!b) return;
      if (b.dataset.h === "back") pick(null);
      else { sBar.hidden = !sBar.hidden; if (!sBar.hidden) sInput.focus(); else { sInput.value = ""; draw(true); } }
    };
    $("button", sBar).onclick = () => { sBar.hidden = true; sInput.value = ""; draw(true); };
    sInput.oninput = () => draw(false);
    ta.oninput = () => {
      grow();
      if (!ta.value.trim() || editing) return stopTyping();
      setTyping(true); clearTimeout(typeTimer); typeTimer = setTimeout(stopTyping, 5000);
    };
    // على الجوال زر Enter يبدأ سطرًا جديدًا كما في واتساب، وعلى الحاسوب يرسل
    ta.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer:fine)").matches) { e.preventDefault(); send(); } };
    sendBtn.onpointerdown = e => e.preventDefault(); // تبقى لوحة المفاتيح مفتوحة
    sendBtn.onclick = send;
    ctx.onclick = e => { if (e.target.closest("button")) clearContext(); };
    $(".wa-emo", shell).onclick = () => { emojis.hidden = !emojis.hidden; };
    emojis.onclick = e => { const b = e.target.closest("button"); if (!b) return; ta.setRangeText(b.textContent, ta.selectionStart, ta.selectionEnd, "end"); ta.oninput(); };
    down.onclick = () => { $("b", down).hidden = true; toBottom(); };
    thread.onscroll = () => { if (atBottom()) { down.hidden = true; $("b", down).hidden = true; } else down.hidden = false; };

    /* ضغطة مطوّلة أو السهم ⌄ للخيارات، وسحب الرسالة للرد */
    let press = null, start = null, drag = null, swiped = false;
    const endPress = () => { clearTimeout(press); press = null; };
    box.addEventListener("click", e => {
      const dd = e.target.closest(".wa-dd"); if (dd) return openSheet(dd.parentElement.dataset.mid);
      const go = e.target.closest("[data-go]");
      if (go) { const t = box.querySelector(`[data-mid="${CSS.escape(go.dataset.go)}"]`); if (t) { t.scrollIntoView({ block: "center", behavior: "smooth" }); t.classList.add("flash"); setTimeout(() => t.classList.remove("flash"), 1200); } }
    });
    box.addEventListener("contextmenu", e => { const m = e.target.closest("[data-mid]"); if (m) { e.preventDefault(); endPress(); openSheet(m.dataset.mid); } });
    box.addEventListener("touchstart", e => {
      const m = e.target.closest("[data-mid]"); if (!m) return;
      start = [e.touches[0].clientX, e.touches[0].clientY]; drag = m; swiped = false;
      press = setTimeout(() => { press = null; drag = null; if (navigator.vibrate) navigator.vibrate(15); openSheet(m.dataset.mid); }, 480);
    }, { passive: true });
    box.addEventListener("touchmove", e => {
      if (!start) return;
      const dx = e.touches[0].clientX - start[0], dy = e.touches[0].clientY - start[1];
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) endPress();
      if (!drag || Math.abs(dy) > Math.abs(dx) || drag.classList.contains("gone")) return;
      const move = Math.max(-70, Math.min(0, dx)); // السحب نحو اليسار في الواجهة العربية
      drag.style.transform = `translateX(${move}px)`; swiped = move <= -55;
    }, { passive: true });
    ["touchend", "touchcancel"].forEach(n => box.addEventListener(n, () => {
      endPress();
      if (drag) { drag.style.transform = ""; if (swiped && n === "touchend") { const x = msgs.find(k => String(k.id) === drag.dataset.mid); if (x) startReply(x); } }
      drag = start = null; swiped = false;
    }));

    paintList();
    refreshState().catch(() => { });
    if (cur) pick(cur);

    /* تحديث دوري: يتوقف تلقائيًا عند مغادرة صفحة الدردشة */
    let n = 0, running = false;
    clearInterval(c.tm);
    c.tm = setInterval(async () => {
      if (!alive()) { clearInterval(c.tm); stopTyping(); return; }
      if (document.hidden || running) return;
      running = true; n++;
      try { if (cur && !busy) await load(false); await refreshState(); } catch (_) { } finally { running = false; }
    }, 3000);
  }

  window.TLChat = { boot, render };
})();
