/* توقيت تلاوة — تحويل المواعيد بين دول المعلم والطالب وولي الأمر (يعتمد على قاعدة المناطق الزمنية IANA فيراعي التوقيت الصيفي)
   TZ.of(country) · TZ.fmtTime(d,tz) · TZ.fmtDay(d,tz) · TZ.toUtc("YYYY-MM-DDTHH:mm", tz) · TZ.nowInput(tz, addMs)
   TZ.shift("HH:MM", fromTz, toTz) → {hm, day}  (day = -1 / 0 / +1)   · TZ.city(country) · TZ.same(a,b) · TZ.both(d, myTz, otherTz, otherCountry) */
(function () {
  const MAP = { "مصر": "Africa/Cairo", "السعودية": "Asia/Riyadh", "الإمارات": "Asia/Dubai", "الكويت": "Asia/Kuwait", "قطر": "Asia/Qatar", "البحرين": "Asia/Bahrain", "عُمان": "Asia/Muscat", "الأردن": "Asia/Amman", "فلسطين": "Asia/Hebron", "لبنان": "Asia/Beirut", "سوريا": "Asia/Damascus", "العراق": "Asia/Baghdad", "اليمن": "Asia/Aden", "ليبيا": "Africa/Tripoli", "تونس": "Africa/Tunis", "الجزائر": "Africa/Algiers", "المغرب": "Africa/Casablanca", "السودان": "Africa/Khartoum", "موريتانيا": "Africa/Nouakchott", "تركيا": "Europe/Istanbul", "بريطانيا": "Europe/London", "ألمانيا": "Europe/Berlin", "فرنسا": "Europe/Paris", "كندا": "America/Toronto", "أمريكا": "America/New_York" };
  const device = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Cairo"; } catch (_) { return "Africa/Cairo"; } };
  const ok = tz => { try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch (_) { return false; } };
  const of = country => { const z = MAP[String(country || "").trim()]; return z && ok(z) ? z : device(); };
  const parts = (ms, tz) => Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  const offset = (ms, tz) => { const p = parts(ms, tz); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000; };
  /* "2026-12-20T20:00" بتوقيت منطقة ما → لحظة UTC بالمللي ثانية */
  const toUtc = (s, tz) => { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(s || "")); if (!m) return NaN; const g = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]); let r = g - offset(g, tz); r = g - offset(r, tz); return r; };
  const pad = n => String(n).padStart(2, "0");
  const nowInput = (tz, add) => { const p = parts(Date.now() + (add || 0), tz); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; };
  const fmtTime = (d, tz) => new Date(d).toLocaleTimeString("ar-EG", { timeZone: tz, hour: "numeric", minute: "2-digit" });
  const dayKey = (d, tz) => { const p = parts(new Date(d).getTime(), tz); return p.year + "-" + p.month + "-" + p.day; };
  const fmtDay = (d, tz) => { const k = dayKey(d, tz); if (k === dayKey(Date.now(), tz)) return "اليوم"; if (k === dayKey(Date.now() + 864e5, tz)) return "غدًا"; return new Date(d).toLocaleDateString("ar-EG", { timeZone: tz, weekday: "long", day: "numeric", month: "long" }); };
  /* تحويل ساعة من يوم عادي بين منطقتين: shift("20:00","Africa/Algiers","Africa/Cairo") → {hm:"21:00", day:0} */
  const shift = (hm, from, to) => {
    const t = String(hm || "").slice(0, 5); if (!/^\d{1,2}:\d{2}$/.test(t) || from === to) return { hm: t, day: 0 };
    const p = parts(Date.now(), from), s = `${p.year}-${p.month}-${p.day}T${pad(+t.split(":")[0])}:${t.split(":")[1]}`, u = toUtc(s, from);
    if (isNaN(u)) return { hm: t, day: 0 };
    const a = parts(u, to), d0 = Date.UTC(+p.year, +p.month - 1, +p.day), d1 = Date.UTC(+a.year, +a.month - 1, +a.day);
    return { hm: a.hour + ":" + a.minute, day: Math.round((d1 - d0) / 864e5) };
  };
  const city = country => ({ "مصر": "مصر", "الجزائر": "الجزائر" }[country] || country || "");
  const same = (a, b) => offset(Date.now(), a) === offset(Date.now(), b);
  /* "٨:٠٠ م بتوقيتك • ٩:٠٠ م بتوقيت مصر" */
  const both = (d, myTz, otherTz, otherCountry, otherWho) => same(myTz, otherTz) ? "" : `${fmtTime(d, otherTz)} بتوقيت ${otherWho || city(otherCountry)}`;
  window.TZ = { MAP, of, device, toUtc, nowInput, fmtTime, fmtDay, dayKey, shift, city, same, both, offset };
})();
