/* تقييم المعلمين — بطاقة مستقلة لكل معلم مرتبط بأبنائك (التحقق النهائي في قاعدة البيانات tl_rate_teacher) */
(function () {
  const T = window.TLA, esc = T.esc;
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6 6.2 20.7l1.1-6.5L2.6 9.6l6.5-.9z"/></svg>';
  const LABEL = ["", "ضعيف", "مقبول", "جيد", "جيد جدًا", "ممتاز"];

  const card = (t, my) => `<article class="rv-card" data-t="${esc(t.user_id)}" data-v="${my ? my.rating : 0}">
    <div class="rv-head"><div class="rv-av">${t.photo ? `<img src="${esc(t.photo)}" alt="">` : esc(T.initials(t.full_name))}</div>
      <div class="rv-who"><b>${T.nameBadge(t.full_name, t, "md")}</b><span class="rv-avg">${STAR}${Number(t.rating || 0).toFixed(1)}<small>متوسط التقييم</small></span></div>
      <span class="rv-st${my ? " done" : ""}">${my ? "قيّمته" : "جديد"}</span></div>
    <div class="rv-stars" role="radiogroup" aria-label="التقييم">${[1, 2, 3, 4, 5].map(v => `<button type="button" data-s="${v}" aria-label="${v} من 5" class="${my && v <= my.rating ? "on" : ""}">${STAR}</button>`).join("")}</div>
    <div class="rv-lbl">${my ? LABEL[my.rating] : "اضغط على النجوم"}</div>
    <textarea rows="2" maxlength="300" placeholder="رأيك في المعلم (اختياري)">${my && my.comment ? esc(my.comment) : ""}</textarea>
    <button type="button" class="rv-go">${my ? "تحديث تقييمي" : "إرسال التقييم"}</button>
    <div class="rv-msg" role="status"></div></article>`;

  async function mount(el, c, teachers) {
    if (!el) return;
    if (!teachers || !teachers.length) { el.innerHTML = '<div class="hs-empty"><em>⭐</em><b>لا معلمين لتقييمهم</b><small>يظهر المعلم هنا بعد قبول طلب ابنك</small></div>'; return; }
    const mine = {};
    try { const r = await c.sb.from("tl_teacher_ratings").select("teacher_id,rating,comment").eq("rater_id", c.uid); (r.data || []).forEach(x => mine[x.teacher_id] = x); } catch (e) {}
    el.innerHTML = teachers.map(t => card(t, mine[t.user_id])).join("");
    el.querySelectorAll(".rv-card").forEach(cd => {
      const stars = [...cd.querySelectorAll(".rv-stars button")], msg = cd.querySelector(".rv-msg"), lbl = cd.querySelector(".rv-lbl");
      const paint = v => { stars.forEach((b, i) => b.classList.toggle("on", i < v)); lbl.textContent = v ? LABEL[v] : "اضغط على النجوم"; };
      stars.forEach(b => b.onclick = () => { cd.dataset.v = b.dataset.s; paint(+b.dataset.s); msg.textContent = ""; msg.className = "rv-msg"; });
      cd.querySelector(".rv-go").onclick = async e => {
        const v = +cd.dataset.v, btn = e.currentTarget;
        if (!v) { msg.className = "rv-msg bad"; msg.textContent = "اختر عدد النجوم أولًا"; return; }
        btn.disabled = true; msg.className = "rv-msg"; msg.textContent = "جارٍ الحفظ…";
        try {
          const r = await c.sb.rpc("tl_rate_teacher", { p_teacher: cd.dataset.t, p_rating: v, p_comment: cd.querySelector("textarea").value.trim() });
          if (r.error) throw r.error;
          msg.className = "rv-msg ok"; msg.textContent = "شكرًا لك، تم حفظ تقييمك ✅"; btn.textContent = "تحديث تقييمي";
          const st = cd.querySelector(".rv-st"); st.textContent = "قيّمته"; st.classList.add("done");
        } catch (x) {
          msg.className = "rv-msg bad";
          const em = String((x && x.message) || ""), code = String((x && x.code) || "");
          msg.textContent = /not linked/i.test(em) ? "يمكنك تقييم المعلمين المرتبطين بحسابك فقط"
            : (code === "PGRST202" || code === "42883" || /could not find the function|schema cache/i.test(em)) ? "ميزة التقييم غير مفعّلة في قاعدة البيانات بعد"
            : /permission denied|row-level security|42501/i.test(em + code) ? "لا تملك صلاحية حفظ التقييم" : T.authErr(em);
        }
        btn.disabled = false;
      };
    });
  }
  window.TeacherRating = { mount };
})();
