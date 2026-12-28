/* «Il mio mondo» → sezione Progressi: invio automatico e cifrato dei progressi.
   - Si attiva solo dopo il collegamento fatto da un genitore (📊 Progressi → 🔗 Per i genitori).
   - Invia i contatori dello studio e il diario (emozioni, presenze e testi); nello stesso spazio, se attiva, va anche la copia completa
     dell'app (nome, compleanno, classe e tutto il resto, per ripristinare un iPad nuovo). Tutto è
     cifrato sull'iPad con una chiave casuale lunga (256 bit) che passa solo nel QR del genitore: chi non ha il QR vede solo dati illeggibili.
   - Sicurezza (versione 2, 24/10/2026): lo spazio su GitHub è PRIVATO (gist segreto), la descrizione non contiene niente che dipenda
     dalla chiave; i collegamenti vecchi (spazio pubblico, chiave ricavata da un codice corto) vengono cancellati da soli e si rifà il QR.
   - Invio: all'apertura, quando l'app va in secondo piano, ogni minuto se è cambiato qualcosa (app aperta) e almeno una volta ogni 12 ore.
   - Versione 3 (3/11/2026): dati compressi (deflate-raw) prima della cifratura, così anche l'invio alla chiusura sta sotto i 64 KB;
     se lo spazio su GitHub non c'è più (404) se ne crea uno nuovo con la STESSA chiave: Pianificazione lo ritrova da sola;
     il collegamento è salvato anche in IndexedDB, così non si perde se localStorage viene svuotato. */
(function () {
  "use strict";
  if (window.__mondoSyncLoaded) return; window.__mondoSyncLoaded = true;
  var CFG = "msync-cfg", API = "https://api.github.com", FILE = "mondo.json";
  var KEEP = ["days", "prog", "prog-days", "math-done", "sci-done", "games-done", "tab-best", "simon-best", "clock-level", "oro-passi", "oro-esame20", "cuoca-level", "moves-done", "dragon", "diary", "m-steps", "m-open", "m-frasi", "path-day", "gems", "piggy", "diff-level", "vid-log", "misure", "looks", "col-fav", "trucchi", "trucco-check", "scopi-visti", "corpo-letto", "corpo-kit", "corpo-scena", "storie", "disegno-quad"];
  var KEEP_PREFIX = ["deck-", "mis-"];

  function cfg() { try { return JSON.parse(localStorage.getItem(CFG) || "null"); } catch (e) { return null; } }
  function setCfg(c) { try { if (c) localStorage.setItem(CFG, JSON.stringify(c)); else localStorage.removeItem(CFG); } catch (e) {} idb(c ? JSON.stringify(c) : null); }
  /* copia del collegamento in IndexedDB (seconda copia, se localStorage si svuota) */
  function idb(val) {
    return new Promise(function (res) {
      try {
        var q = indexedDB.open("mondo-sync", 1);
        q.onupgradeneeded = function () { q.result.createObjectStore("kv"); };
        q.onsuccess = function () {
          try {
            var t = q.result.transaction("kv", val === undefined ? "readonly" : "readwrite"), st = t.objectStore("kv");
            var r = val === undefined ? st.get("cfg") : val === null ? st.delete("cfg") : st.put(val, "cfg");
            r.onsuccess = function () { res(val === undefined ? r.result : true); }; r.onerror = function () { res(null); };
          } catch (e) { res(null); }
        };
        q.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  async function restoreCfg() { try { if (!localStorage.getItem(CFG)) { var v = await idb(); if (v) localStorage.setItem(CFG, v); } else idb(localStorage.getItem(CFG)); } catch (e) {} }
  function b64(buf) { var s = "", a = new Uint8Array(buf); for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }

  function collect() {
    var P = "mm2-", data = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i); if (!k || k.indexOf(P) !== 0) continue;
        var n = k.slice(P.length);
        if (KEEP.indexOf(n) < 0 && !KEEP_PREFIX.some(function (p) { return n.indexOf(p) === 0; })) continue;
        try { data[n] = JSON.parse(localStorage.getItem(k)); } catch (e) {}
      }
    } catch (e) {}
    // storie della sera: solo quali storie ha aperto e in che modo (il nome scelto per la protagonista e le domande restano sull'iPad)
    if (data.storie && typeof data.storie === "object") data.storie = { visti: data.storie.visti && typeof data.storie.visti === "object" ? data.storie.visti : {}, modo: data.storie.modo === "leggo" ? "leggo" : "ascolta" };
    // diario: per ogni giorno emozione, intensità, presenza e testo (ultimi 400 giorni); liste del metodo → quante voci
    if (data.diary && typeof data.diary === "object") {
      var dd = {}, lim = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
      Object.keys(data.diary).forEach(function (d) {
        if (d < lim) return; var v = data.diary[d];
        if (!v || typeof v !== "object") { dd[d] = 1; return; }
        var o = {}; if (v.m) o.m = String(v.m); if (v.f) o.f = +v.f || 3; if (v.p === "P" || v.p === "A") o.p = v.p; if (typeof v.w === "string" && v.w.trim()) o.w = v.w.trim().slice(0, 600);
        dd[d] = Object.keys(o).length ? o : 1;
      });
      data.diary = dd;
    }
    ["m-steps", "m-open", "m-frasi"].forEach(function (k) { if (Array.isArray(data[k])) data[k] = data[k].map(function () { return 1; }); });
    // percorso: solo il riepilogo per materia (nozioni imparate, consolidate, da ripassare), non le domande
    try {
      var PA = JSON.parse(localStorage.getItem(P + "path") || "null");
      if (PA && PA.srs) {
        var today = new Date(), td = today.getFullYear() + "-" + ("0" + (today.getMonth() + 1)).slice(-2) + "-" + ("0" + today.getDate()).slice(-2), sum = {};
        Object.keys(PA.srs).forEach(function (k) { var r = PA.srs[k] || {}, b = +r.b || 0; if (b <= 0) return; var u = r.u || "?", e = sum[u] || (sum[u] = { l: 0, s: 0, d: 0 }); e.l++; if (b >= 4) e.s++; if (r.d && r.d <= td) e.d++; });
        var U = PA.u || {}, tappe = 0; Object.keys(U).forEach(function (k) { tappe += Object.keys((U[k] && U[k].done) || {}).length; });
        data.path = { sum: sum, tappe: tappe, units: Object.keys(U).length, ref: td };
      }
      var C = JSON.parse(localStorage.getItem(P + "coll") || "null");
      if (C && C.f) { var n = 0; Object.keys(C.f).forEach(function (k) { n += (C.f[k] || []).length; }); data.coll = { figs: n }; }
    } catch (e) {}
    if (data.dragon && typeof data.dragon === "object") data.dragon = { name: data.dragon.name || "", energy: data.dragon.energy || 0 };
    return data;
  }
  /* chiave casuale (256 bit) ed etichetta casuale: niente si ricava da un codice */
  function randKey() { return b64(crypto.getRandomValues(new Uint8Array(32))); }
  function randTag() { return Array.from(crypto.getRandomValues(new Uint8Array(10))).map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  var DESC2 = "mie-app-mondo2 ", OLD_DESC = "mie-app-mondo ";
  /* collegamento vecchio = spazio pubblico o chiave ricavata da un codice corto */
  function isOld(c) { return !!(c && c.gist && c.v !== 2); }
  /* cancella dal GitHub del genitore gli spazi vecchi pubblici di «Il mio mondo» (e lo spazio indicato) */
  async function wipeOld(token, gist) {
    var n = 0, H = headers(token); wipeOld.okGist = !gist;
    if (gist) { try { var d = await fetch(API + "/gists/" + gist, { method: "DELETE", headers: H }); if (d.ok || d.status === 204 || d.status === 404) { n++; wipeOld.okGist = true; } } catch (e) {} }
    try {
      for (var page = 1; page <= 5; page++) {
        var l = await fetch(API + "/gists?per_page=100&page=" + page, { headers: H, cache: "no-store" }); if (!l.ok) break;
        var arr = await l.json();
        for (var i = 0; i < arr.length; i++) { var g = arr[i]; if (g.id !== gist && g.public && String(g.description || "").indexOf(OLD_DESC) === 0) { try { var r = await fetch(API + "/gists/" + g.id, { method: "DELETE", headers: H }); if (r.ok || r.status === 204) n++; } catch (e) {} } }
        if (arr.length < 100) break;
      }
    } catch (e) {}
    return n;
  }
  var migrating = false;
  async function migrate() {
    var c = cfg(); if (!isOld(c) || migrating) return;
    migrating = true;
    try {
      var ok = false; if (c.token) { await wipeOld(c.token, c.gist); ok = !!wipeOld.okGist; }
      /* se la cancellazione non è riuscita (chiave scaduta, niente rete) l'id resta in «oldGist» e si riprova al QR nuovo */
      setCfg({ token: c.token || "", v: 2, need: 1, wiped: ok, oldGist: ok ? "" : c.gist, err: "per sicurezza il collegamento va rinnovato: serve un QR nuovo dal genitore" });
      paint(); if (window.onMondoSync) try { window.onMondoSync(); } catch (e) {}
    } finally { migrating = false; }
  }
  window.__mondoWipeOld = wipeOld;
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); }

  async function encrypt(keyStr, obj) {
    var key = await crypto.subtle.importKey("raw", unb64(keyStr), "AES-GCM", false, ["encrypt"]);
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var raw = new TextEncoder().encode(JSON.stringify(obj)), z = null;
    /* compressione: il pacchetto diventa molto più piccolo (Pianificazione la riconosce da «z») */
    if (window.CompressionStream) { try { z = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); } catch (e) { z = null; } }
    var ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, z || raw);
    return JSON.stringify(z ? { app: "mondo-sync", v: 3, z: "deflate-raw", n: raw.length, iv: b64(iv), ct: b64(ct) } : { app: "mondo-sync", v: 1, iv: b64(iv), ct: b64(ct) });
  }
  function headers(token) { return { "Authorization": "Bearer " + token, "Accept": "application/vnd.github+json", "Content-Type": "application/json" }; }

  var busy = false;
  async function push(force) {
    var c = cfg(); if (!c || busy) return false;
    if (navigator.onLine === false) return false;
    if (isOld(c)) { await migrate(); return false; }
    if (c.need || !c.gist || !c.key) return false;
    var data = collect(), js = JSON.stringify(data), h = hash(js), now = Date.now();
    if (!force && c.h === h && now - (c.last || 0) < 12 * 3600e3) return true;   // nessuna novità: almeno un invio ogni 12 ore
    if (!force && now - (c.last || 0) < 60e3) return true;
    busy = true;
    try {
      var body = JSON.stringify({ files: (function () { var f = {}; f[FILE] = { content: "" }; return f; })() });
      var content = await encrypt(c.key, { app: "il-mio-mondo", saved: new Date().toISOString(), state: { data: data } });
      var f = {}; f[FILE] = { content: content }; body = JSON.stringify({ files: f });
      var r = await fetch(API + "/gists/" + c.gist, { method: "PATCH", headers: headers(c.token), body: body, keepalive: body.length < 60000, cache: "no-store" });
      c = cfg() || c;
      if (r.ok) { c.last = Date.now(); c.h = h; c.err = ""; setCfg(c); paint(); if (window.onMondoSync) try { window.onMondoSync(); } catch (e) {} return true; }
      /* lo spazio non c'è più (per esempio cancellato da un collegamento rifatto): se ne crea uno nuovo con la stessa chiave */
      if (r.status === 404 && c.token) {
        var n = await fetch(API + "/gists", { method: "POST", headers: headers(c.token), body: JSON.stringify({ description: DESC2 + randTag(), public: false, files: f }), cache: "no-store" });
        if (n.ok) { var g = await n.json(); c = cfg() || c; c.gist = g.id; c.healed = Date.now(); c.last = Date.now(); c.h = h; c.err = ""; setCfg(c); paint(); if (window.onMondoSync) try { window.onMondoSync(); } catch (e) {} return true; }
        r = n;
      }
      c.err = r.status === 401 ? "chiave GitHub non valida o scaduta" : r.status === 404 ? "spazio di collegamento non trovato" : "errore " + r.status;
      setCfg(c); paint(); return false;
    } catch (e) { return false; } finally { busy = false; }
  }

  async function connect(token) {
    var keyStr = randKey(), desc = DESC2 + randTag();
    var content = await encrypt(keyStr, { app: "il-mio-mondo", saved: new Date().toISOString(), state: { data: collect() } });
    var f = {}; f[FILE] = { content: content };
    var id = null;
    try { var l = await fetch(API + "/user", { headers: headers(token), cache: "no-store" }); if (l.status === 401) throw new Error("la chiave GitHub non è valida"); } catch (e) { if (/chiave/.test(e.message)) throw e; }
    var r = id ? await fetch(API + "/gists/" + id, { method: "PATCH", headers: headers(token), body: JSON.stringify({ files: f }) })
               : await fetch(API + "/gists", { method: "POST", headers: headers(token), body: JSON.stringify({ description: desc, public: false, files: f }) });
    if (!r.ok) throw new Error(r.status === 401 ? "la chiave GitHub non è valida" : r.status === 403 || r.status === 404 ? "la chiave non ha il permesso «gist»" : "errore " + r.status);
    var g = await r.json();
    var old = cfg(); if (old) await wipeOld(token, old.gist && old.gist !== g.id ? old.gist : (old.oldGist || ""));
    setCfg({ token: token, gist: g.id, key: keyStr, v: 2, owner: (g.owner && g.owner.login) || "", last: Date.now(), h: "", err: "" });
    return code();
  }
  function code() { var c = cfg(); return !c || !c.gist || !c.key ? "" : "MM2-" + c.gist + "-" + c.key; }

  /* ---------- pannello per i genitori (dentro 📊 Progressi) ---------- */
  var box = null;
  function when(t) { if (!t) return "mai"; var d = new Date(t), o = new Date(); return (d.toDateString() === o.toDateString() ? "oggi" : d.toLocaleDateString("it-IT", { day: "numeric", month: "short" })) + " alle " + d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }); }
  function paint() {
    if (!box) return;
    var c = cfg(), el = box.querySelector(".ms-body");
    if (!c || c.need || !c.gist) {
      el.innerHTML = '<p>Collega questi progressi alla sezione <b>📊 Progressi</b> del genitore: si aggiornerà da sola, almeno una volta al giorno.</p>' +
        '<p style="font-size:14px">Serve una chiave GitHub con il solo permesso <b>gist</b> (istruzioni nella sezione Progressi). Si inserisce una volta sola.</p>' +
        '<input type="password" class="ms-tok" placeholder="Incolla la chiave GitHub" autocomplete="off" style="width:100%;font:inherit;padding:10px;border-radius:12px;border:2px solid #ccc;box-sizing:border-box">' +
        '<div class="ms-row"><button type="button" class="btn ms-go">🔗 Collega</button></div><p class="ms-msg" style="font-size:14px"></p>';
      el.querySelector(".ms-go").onclick = async function () {
        var t = el.querySelector(".ms-tok").value.trim(), m = el.querySelector(".ms-msg");
        if (!t) { m.textContent = "Incolla prima la chiave."; return; }
        m.textContent = "Collegamento in corso…";
        try { await connect(t); paint(); } catch (e) { m.textContent = "Non riuscito: " + e.message + "."; }
      };
      return;
    }
    el.innerHTML = '<p><b>' + (c.err ? "⚠️ Ultimo invio non riuscito: " + c.err : "✅ Collegato") + '</b><br>Ultimo invio: ' + when(c.last) + '</p>' +
      '<p style="font-size:14px">Codice di collegamento da inserire nella sezione Progressi (una volta sola):</p>' +
      '<textarea readonly class="ms-code" onclick="this.setSelectionRange(0,this.value.length)" style="width:100%;height:84px;font:15px ui-monospace,monospace;border-radius:12px;padding:8px;box-sizing:border-box;-webkit-user-select:text;user-select:text">' + code() + '</textarea>' +
      '<div class="ms-row"><button type="button" class="btn ms-copy">📋 Copia</button><button type="button" class="btn ms-share">📤 Invia</button><button type="button" class="btn ms-now">🔄 Invia ora</button></div>' +
      '<div class="ms-row"><button type="button" class="btn ghost ms-off">Scollega</button></div><p class="ms-msg" style="font-size:14px"></p>';
    var m = el.querySelector(".ms-msg");
    el.querySelector(".ms-copy").onclick = function () {
      /* iPad: prima la copia «classica» (sincrona, dentro il tocco), poi l'API moderna */
      var txt = code(), ok = false;
      try {
        var tmp = document.createElement("textarea"); tmp.value = txt; tmp.setAttribute("readonly", "");
        tmp.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px"; document.body.appendChild(tmp);
        tmp.contentEditable = "true"; tmp.readOnly = false;
        var r = document.createRange(); r.selectNodeContents(tmp); var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        tmp.setSelectionRange(0, txt.length); ok = document.execCommand("copy"); tmp.remove();
      } catch (e) {}
      var okMsg = "✅ Codice copiato: ora incollalo nella sezione Progressi.", koMsg = "Non riesco a copiare: usa «📤 Invia» (AirDrop o Messaggi) oppure tieni premuto sul codice.";
      if (ok) m.textContent = okMsg;
      try { navigator.clipboard.writeText(txt).then(function () { m.textContent = okMsg; }, function () { if (!ok) m.textContent = koMsg; }); }
      catch (e) { if (!ok) m.textContent = koMsg; }
      var t = el.querySelector(".ms-code"); try { t.focus(); t.setSelectionRange(0, txt.length); } catch (e) {}
    };
    el.querySelector(".ms-share").onclick = function () { if (navigator.share) navigator.share({ title: "Codice di collegamento", text: code() }).catch(function () {}); else m.textContent = "Usa «Copia»."; };
    el.querySelector(".ms-now").onclick = async function () { m.textContent = "Invio…"; var ok = await push(true); m.textContent = ok ? "Inviato " + when(Date.now()) + "." : "Invio non riuscito: controlla internet."; };
    el.querySelector(".ms-off").onclick = async function () { if (el.dataset.sure) { await off(); delete el.dataset.sure; paint(); } else { el.dataset.sure = 1; m.textContent = "Tocca di nuovo «Scollega» per confermare."; } };
  }
  function openPanel() {
    if (!box) {
      box = document.createElement("div");
      box.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px";
      box.innerHTML = '<div style="background:#fff;color:#33304a;border-radius:22px;max-width:520px;width:100%;padding:18px 20px;font:17px/1.45 -apple-system,system-ui,sans-serif;max-height:90vh;overflow:auto">' +
        '<h2 style="margin:0 0 8px">🔗 Per i genitori</h2><div class="ms-body"></div><div class="ms-row"><button type="button" class="btn ghost ms-close">Chiudi</button></div></div>';
      var st = document.createElement("style"); st.textContent = ".ms-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}"; box.appendChild(st);
      box.querySelector(".ms-close").onclick = function () { box.remove(); };
      box.addEventListener("click", function (e) { if (e.target === box) box.remove(); });
    }
    document.body.appendChild(box); paint();
  }
  function addButton() {
    if (window.MONDO_INLINE_LINK) return; // «Il mio mondo» mostra il collegamento in Casa
    var s = document.getElementById("pg-share");
    if (!s || document.getElementById("pg-link")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "btn ghost"; b.id = "pg-link";
    b.textContent = cfg() ? "🔗 Collegato" : "🔗 Per i genitori"; b.onclick = openPanel;
    s.parentNode.insertBefore(b, s.nextSibling);
  }

  function start() {
    try { new MutationObserver(addButton).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    addButton();
    restoreCfg().then(function () { paint(); });
    setTimeout(function () { push(false); }, 4000);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") push(false); else setTimeout(function () { push(false); }, 2000); });
    window.addEventListener("pagehide", function () { push(false); });
    window.addEventListener("online", function () { push(false); });
    /* ogni minuto, se l'app è aperta: parte solo se è cambiato qualcosa (o sono passate 12 ore) */
    setInterval(function () { if (document.visibilityState === "visible") push(false); }, 60e3);
  }
  window.__mondoSyncPush = push;
  window.__mondoSyncOpen = openPanel;
  /* «Scollega»: lo spazio su GitHub si cancella, poi si dimentica il collegamento */
  async function off() { var c = cfg(); if (c && c.token) await wipeOld(c.token, c.gist || c.oldGist || ""); setCfg(null); }
  window.__mondoSyncApi = { cfg: cfg, connect: connect, push: push, code: code, wipeOld: wipeOld, isOld: isOld, off: off };
  window.__mondoSyncLinked = function () { var c = cfg(); return !!(c && c.gist && c.v === 2 && !c.need); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
