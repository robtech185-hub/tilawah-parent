/* أيقونات خطية احترافية (SVG) تحل تلقائيًا محل رموز الإيموجي في كل الصفحات، حتى ما يُنشأ ديناميكيًا */
(function () {
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    book: '<path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/>',
    edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l3 3"/>',
    exam: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M9 14l2 2 4-4"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4a4 4 0 0 0 4 4M16 6h4a4 4 0 0 1-4 4"/><path d="M12 13v4M8 21h8M9.5 17h5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    chat: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z"/><path d="M8.5 9h7M8.5 12h4"/>',
    teacher: '<rect x="3" y="4" width="18" height="11" rx="2"/><path d="M12 15v5M8 20h8M7.5 9h5"/>',
    grad: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    cert: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 9h10M7 12.5h6"/><circle cx="16.5" cy="17.5" r="2.5"/><path d="M15.3 19.7 14.5 23l2-1 2 1-.8-3.3"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    medal: '<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5 7 21l5-2.5 5 2.5-1.5-7.5"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    coins: '<circle cx="9" cy="9" r="5.5"/><path d="M14.5 9.5A5.5 5.5 0 1 1 9.5 15"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14a5.5 5.5 0 0 1 5.5 5.5"/>',
    pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    gem: '<path d="M6 4h12l4 5-10 12L2 9z"/><path d="M2 9h20M9 4l3 5 3-5M12 21V9"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    alert: '<path d="M12 3.5l10 17H2z"/><path d="M12 10v4.5M12 17.5v.01"/>',
    send: '<path d="M3 12 21 4l-5 17-4-7z"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.6-2.5H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    print: '<path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    school: '<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M10 21v-5h4v5"/>',
    list: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
    video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
    article: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
    playlist: '<path d="M3 6h13M3 11h13M3 16h8"/><path d="M17 14l4 2.5-4 2.5z"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5"/>',
    megaphone: '<path d="M3 10v4l11 4V6z"/><path d="M14 8c3 .5 5 2 5 4s-2 3.5-5 4M6 14l1.5 5"/>',
    hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 5 5 5 9s-5 4-5 9M17 3c0 5-5 5-5 9s5 4 5 9"/>'
  };
  const M = { "🏠": "home", "📓": "book", "📖": "book", "📝": "edit", "✍": "edit", "🧪": "exam", "🏆": "trophy", "🔍": "search", "💬": "chat", "👨\u200d🏫": "teacher", "👨": "teacher", "🎓": "grad", "🌍": "globe", "📜": "cert", "💌": "heart", "❤": "heart", "🏅": "medal", "⭐": "star", "🌟": "star", "✅": "check", "💳": "card", "📅": "cal", "🕒": "clock", "💰": "coins", "📧": "mail", "👥": "users", "👪": "users", "📌": "pin", "📥": "inbox", "🔗": "link", "🔒": "lock", "➕": "plus", "✕": "x", "📊": "chart", "👑": "crown", "💎": "gem", "✨": "spark", "🎉": "spark", "⚠": "alert", "➤": "send", "🎨": "palette", "📷": "camera", "🔔": "bell", "🖨": "print", "📱": "phone", "🏫": "school", "📋": "list", "⏳": "hourglass", "🎬": "video", "📰": "article", "📺": "playlist", "🎞": "film", "📚": "book", "📣": "megaphone", "✉": "mail" };
  const keys = Object.keys(M).sort((a, b) => b.length - a.length);
  const RE = new RegExp("(" + keys.join("|") + ")\\ufe0f?", "g");
  const svg = n => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + P[n] + "</svg>";
  /* يقسّم النص إلى أجزاء: نص عادي أو اسم أيقونة */
  function tokenize(s) {
    const out = []; let last = 0, m; RE.lastIndex = 0;
    while ((m = RE.exec(s))) { if (m.index > last) out.push({ t: s.slice(last, m.index) }); out.push({ i: M[m[1]] }); last = RE.lastIndex; }
    if (last < s.length) out.push({ t: s.slice(last) }); return out;
  }
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE|INPUT|SVG)$/i;
  function scan(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => !SKIP.test(n.parentNode.nodeName) && (RE.lastIndex = 0, RE.test(n.nodeValue)) ? 1 : 2 }), hits = [];
    while (w.nextNode()) hits.push(w.currentNode);
    hits.forEach(n => {
      const f = document.createDocumentFragment();
      tokenize(n.nodeValue).forEach(p => { if (p.i) { const s = document.createElement("span"); s.className = "icw"; s.innerHTML = svg(p.i); f.appendChild(s); } else f.appendChild(document.createTextNode(p.t)); });
      n.parentNode.replaceChild(f, n);
    });
  }
  const st = document.createElement("style");
  st.textContent = ".icw{display:inline-flex;vertical-align:-.22em;line-height:1}.ic{width:1.15em;height:1.15em;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.pn em .ic{width:1.55rem;height:1.55rem;stroke-width:1.7}.lock-ic .ic{width:3.2rem;height:3.2rem}.ph-av .ic,.av .ic{width:1.6em;height:1.6em}";
  document.head.appendChild(st);
  window.TLIcons = { svg, tokenize, scan };
  function run() { scan(document.body); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 3 ? n.parentNode && !SKIP.test(n.parentNode.nodeName) : n.nodeType === 1 && !SKIP.test(n.nodeName)) scan(n.nodeType === 3 ? n.parentNode : n); }))).observe(document.body, { childList: true, subtree: true }); }
  document.body ? run() : document.addEventListener("DOMContentLoaded", run);
})();
