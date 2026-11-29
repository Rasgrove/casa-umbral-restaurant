/* CLIENT SITE — content + admin layer v4 (shared by all prototypes)
   Manifest: { content:{}, photos:{}, hidden:[], hiddenSecs:[], order:[],
               blocks:[{id,type,anchor,fields:{},images:{slot:{key,alt}},hidden}],
               pageOrder:{ <pathname>: ['sec:id'|'blk:id', ...] } }
   Visitors: pre-paint apply from localStorage cache (no layout jump), then fresh fetch.
   ?admin: Editează (text+photos) / Aranjează (add/hide/move/delete) + Coș tray. */
(function () {
  "use strict";
  var API = "/api/content";
  var LS_STAGE = "cms_stage4", LS_PUB = "cms_pub4";
  var SS_PW = "cms_pw";
  var DEFAULT_MAP = ""; // TODO: set the client's address for the map, e.g. "Str. Example 1, City"
  // The ?admin URL must NOT reveal the editing chrome on its own. It stays off until the
  // password is verified against the (rate-limited, constant-time) server via op:"auth".
  // Publishing was always gated server-side, but rendering the admin UI to anyone who typed
  // ?admin leaked the whole editing surface and read as "the site is hackable". isAdmin flips
  // true only inside authThenEnableAdmin(), after a 200.
  var wantsAdmin = /[?&]admin\b/.test(location.search);
  var isAdmin = false;
  var PATH = location.pathname;
  var mapDone = false, addedExtras = {}, originals = {}, mode = "edit";
  var PLAIN = /^(phone|kick-|h2-|h3-|cap-|p[1-6]$|pnote)/;

  /* ---------------- sanitize ---------------- */
  var OK_TAGS = { BR:1, EM:1, STRONG:1, B:1, I:1, SMALL:1, SPAN:1, P:1 };
  function sanitize(html) {
    var t = document.createElement("template");
    t.innerHTML = String(html);
    (function walk(node) {
      [].slice.call(node.children || []).forEach(function (el) {
        if (!OK_TAGS[el.tagName]) { el.replaceWith(document.createTextNode(el.textContent)); return; }
        [].slice.call(el.attributes).forEach(function (a) {
          var n = a.name.toLowerCase(), v = String(a.value);
          if (n.indexOf("on") === 0 || (n !== "class" && n !== "style") || /expression|javascript:|url\s*\(/i.test(v)) el.removeAttribute(a.name);
        });
        walk(el);
      });
    })(t.content);
    return t.innerHTML;
  }

  /* ---------------- stage / live / view ---------------- */
  function stage() { try { return JSON.parse(localStorage.getItem(LS_STAGE) || "{}"); } catch (e) { return {}; } }
  function setStage(s) { localStorage.setItem(LS_STAGE, JSON.stringify(s)); }
  var live = { content:{}, photos:{}, hidden:[], hiddenSecs:[], order:[], blocks:[], pageOrder:{}, services:[], hiddenServices:[] };
  function view() {
    var s = stage();
    return {
      content: Object.assign({}, live.content, s.content || {}),
      photos: Object.assign({}, live.photos, s.photos || {}),
      hidden: s.hidden != null ? s.hidden : live.hidden,
      hiddenSecs: s.hiddenSecs != null ? s.hiddenSecs : live.hiddenSecs,
      order: s.order != null ? s.order : live.order,
      blocks: s.blocks != null ? s.blocks : live.blocks,
      pageOrder: Object.assign({}, live.pageOrder, s.pageOrder || {}),
      services: s.services != null ? s.services : live.services,
      hiddenServices: s.hiddenServices != null ? s.hiddenServices : live.hiddenServices,
      unset: s.unset || [], del: s.del || []
    };
  }
  function hasChanges() {
    var s = stage();
    return !!(Object.keys(s.content || {}).length || Object.keys(s.photos || {}).length ||
      (s.del || []).length || (s.unset || []).length ||
      s.hidden != null || s.hiddenSecs != null || s.order != null || s.blocks != null ||
      s.pageOrder != null || s.services != null || s.hiddenServices != null);
  }
  function markDirty() {
    var d = hasChanges();
    var stEl = document.querySelector(".cms-st");
    if (stEl) stEl.innerHTML = d ? "<b>●</b> nepublicat" : "<b>✔</b> publicat";
    var pb = document.querySelector(".pub"); if (pb) pb.disabled = !d;
    refreshTrashBadge();
  }

  /* ---------------- toast (undo) ---------------- */
  var toastEl = null, toastTimer = null;
  function toast(msg, undoFn) {
    if (toastEl) toastEl.remove();
    toastEl = document.createElement("div");
    toastEl.className = "cms-toast";
    toastEl.innerHTML = "<span>" + msg + "</span>" + (undoFn ? '<button type="button">Anulează</button>' : "");
    if (undoFn) toastEl.querySelector("button").addEventListener("click", function () { undoFn(); toastEl.remove(); clearTimeout(toastTimer); });
    document.body.appendChild(toastEl);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (toastEl) toastEl.remove(); }, 6000);
  }

  /* ---------------- gallery helpers ---------------- */
  // Photo identity. Derived from the filename ONLY as a fallback: when two slots share
  // one file (hero + gallery reused work-2.jpg), a filename-derived key made them the same
  // photo, so replacing one replaced the other. An explicit data-base in the HTML wins.
  document.querySelectorAll(".phimg").forEach(function (img) {
    if (!img.dataset.base) img.dataset.base = (img.getAttribute("src") || "").split("/").pop();
  });
  function galleryFigs(includeHidden) {
    var v = view();
    return [].slice.call(document.querySelectorAll("figure")).filter(function (f) {
      var img = f.querySelector(".phimg");
      if (!img) return false;
      if (!includeHidden && v.hidden.indexOf(img.dataset.base) >= 0) return false;
      return true;
    });
  }
  function galleryContainer() {
    var f = galleryFigs(true); if (!f.length) return null;
    return { fig: f[f.length - 1], parent: f[f.length - 1].parentElement };
  }
  function figByBase(base) {
    var img = document.querySelector('.phimg[data-base="' + CSS.escape(base) + '"]');
    return img ? img.closest("figure") : null;
  }
  function appendExtra(src, base) {
    if (addedExtras[base]) { var ex = document.querySelector('.phimg[data-base="' + CSS.escape(base) + '"]'); if (ex) ex.src = src; return; }
    var g = galleryContainer(); if (!g) return;
    var clone = g.fig.cloneNode(true);
    clone.querySelectorAll("[data-e]").forEach(function (el) { el.removeAttribute("data-e"); el.removeAttribute("contenteditable"); });
    clone.querySelectorAll(".cms-ptools").forEach(function (el) { el.remove(); });
    clone.style.display = "";
    var img = clone.querySelector(".phimg"); if (!img) return;
    img.src = src; img.dataset.base = base; img.alt = "Lucrare din salon"; img.removeAttribute("loading");
    var cap = clone.querySelector("figcaption"); if (cap) cap.textContent = "Lucrare nouă";
    unreveal(clone);
    g.parent.appendChild(clone);
    addedExtras[base] = true;
    if (isAdmin) { armFigure(clone); img.addEventListener("click", function (ev) { if (mode !== "arrange") { ev.preventDefault(); pickPhoto(img); } }); }
  }

  /* ---------------- blocks ---------------- */
  function tplFor(type) { return document.querySelector('template[data-block-type="' + type + '"]'); }
  function allTemplates() { return [].slice.call(document.querySelectorAll("template[data-block-type]")); }
  function renderBlock(b, v) {
    var old = document.querySelector('[data-bid="' + b.id + '"]'); if (old) old.remove();
    if (b.hidden && !isAdmin) return null;
    if (b.hidden && isAdmin) return null; // hidden blocks live only in the Coș tray
    var tpl = tplFor(b.type); if (!tpl) return null;
    var node = tpl.content.firstElementChild.cloneNode(true);
    node.classList.add("cms-block"); node.setAttribute("data-bid", b.id);
    Object.keys(b.fields || {}).forEach(function (f) {
      var slot = node.querySelector('[data-bf="' + f + '"]');
      if (slot) slot.innerHTML = sanitize(b.fields[f]);
    });
    // image slots
    node.querySelectorAll("[data-bi]").forEach(function (imgEl) {
      var slot = imgEl.getAttribute("data-bi");
      var entry = (b.images || {})[slot];
      var url = entry && v.photos[entry.key];
      if (url) { imgEl.src = url; imgEl.alt = entry.alt || ""; imgEl.classList.remove("cms-empty"); }
      else if (isAdmin) { imgEl.removeAttribute("src"); imgEl.classList.add("cms-empty"); }
      else { imgEl.style.display = "none"; }
    });
    var anchor = b.anchor && b.anchor !== "end" ? document.getElementById(b.anchor) : null;
    var mainEl = document.querySelector("main") || document.body;
    unreveal(node);
    if (anchor) anchor.insertAdjacentElement("afterend", node);
    else mainEl.appendChild(node);
    return node;
  }
  function renderBlocks(v) {
    document.querySelectorAll("[data-bid]").forEach(function (n) { n.remove(); });
    (v.blocks || []).forEach(function (b) {
      var n = renderBlock(b, v);
      if (n && isAdmin) armBlock(n, b);
    });
  }

  /* ---------------- services (dynamic list + dropdown sync) ---------------- */
  function svcNameEls() {
    return [].slice.call(document.querySelectorAll("[data-e]")).filter(function (el) {
      return /^n[1-9]$/.test(el.getAttribute("data-e"));
    });
  }
  function svcRow(el) {
    var r = el.closest("tr") || el.closest(".row, .scard, .it, .mcard") || el.parentElement;
    // in list-based layouts the real sibling unit is the <li> wrapper
    if (r && r.parentElement && r.parentElement.tagName === "LI") r = r.parentElement;
    return r;
  }
  function unreveal(node) {
    // dynamically-inserted clones inherit .reveal (opacity:0, armed only at page load) — force them visible
    if (node.classList && node.classList.contains("reveal")) node.classList.add("in");
    node.querySelectorAll && node.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    return node;
  }
  function svcName(el) {
    var c = el.cloneNode(true);
    [].slice.call(c.querySelectorAll("small, button")).forEach(function (x) { x.remove(); });
    return c.textContent.trim();
  }
  function renderServices(v) {
    document.querySelectorAll("[data-sid]").forEach(function (n) { n.remove(); });
    var names = svcNameEls(); if (!names.length) { syncServiceOptions(v); return; }
    var lastRow = svcRow(names[names.length - 1]);
    var parent = lastRow.parentElement;
    (v.services || []).forEach(function (sv) {
      if (sv.hidden) return;
      var clone = lastRow.cloneNode(true);
      clone.setAttribute("data-sid", sv.id);
      clone.style.display = "";
      clone.querySelectorAll(".cms-sdel").forEach(function (x) { x.remove(); });
      var nEl = clone.querySelector('[data-e]') && clone.querySelector('[data-e^="n"]');
      var pEl = clone.querySelector('[data-e^="p"]');
      var dEl = clone.querySelector('[data-e^="d"]');
      clone.querySelectorAll("[data-e]").forEach(function (x) { x.removeAttribute("data-e"); x.removeAttribute("contenteditable"); });
      if (nEl) {
        var sm = nEl.querySelector("small");
        if (sm) { nEl.childNodes[0] && (nEl.childNodes[0].textContent = sv.nume); sm.textContent = sv.desc || ""; }
        else nEl.textContent = sv.nume;
        nEl.setAttribute("data-sf", "nume");
      }
      if (pEl) { pEl.textContent = sv.pret || ""; pEl.setAttribute("data-sf", "pret"); }
      if (dEl) { dEl.textContent = sv.desc || ""; dEl.setAttribute("data-sf", "desc"); }
      var cod = clone.querySelector(".cod, .no"); if (cod) cod.textContent = "+";
      unreveal(clone);
      parent.appendChild(clone);
      if (isAdmin) armServiceRow(clone, sv);
    });
    // hidden default services
    names.forEach(function (el) {
      var row = svcRow(el);
      row.style.display = v.hiddenServices.indexOf(el.getAttribute("data-e")) >= 0 ? "none" : "";
    });
    syncServiceOptions(v);
  }
  function syncServiceOptions(v) {
    var names = [];
    svcNameEls().forEach(function (el) {
      if (v.hiddenServices.indexOf(el.getAttribute("data-e")) < 0) {
        var n = svcName(el); if (n) names.push(n);
      }
    });
    (v.services || []).forEach(function (sv) { if (!sv.hidden && sv.nume) names.push(sv.nume); });
    document.querySelectorAll('select[name="serviciu"]').forEach(function (sel) {
      var cur = sel.value;
      var first = sel.querySelector("option");
      sel.innerHTML = "";
      if (first && !first.value) sel.appendChild(first);
      names.forEach(function (n) {
        var o = document.createElement("option"); o.textContent = n; sel.appendChild(o);
      });
      if (cur) sel.value = cur;
    });
  }
  function mutateService(id, fn) {
    var s = stage(), v = view();
    var arr = (s.services != null ? s.services : v.services).slice().map(function (x) { return JSON.parse(JSON.stringify(x)); });
    var mine = arr.filter(function (x) { return x.id === id; })[0];
    if (!mine) return;
    fn(mine);
    s.services = arr.filter(function (x) { return !x._rm; });
    setStage(s); markDirty();
  }
  function armServiceRow(row, sv) {
    row.querySelectorAll("[data-sf]").forEach(function (el) {
      el.setAttribute("contenteditable", "plaintext-only"); el.setAttribute("spellcheck", "false");
      el.addEventListener("input", function () {
        var f = el.getAttribute("data-sf");
        mutateService(sv.id, function (m) {
          if (f === "nume") { var c = el.cloneNode(true); [].slice.call(c.querySelectorAll("small")).forEach(function (x) { x.remove(); }); m.nume = c.textContent.trim(); var sm2 = el.querySelector("small"); if (sm2) m.desc = sm2.textContent; }
          else m[f] = el.textContent;
        });
        syncServiceOptions(view());
      });
    });
    var del = document.createElement("button");
    del.type = "button"; del.className = "cms-sdel"; del.textContent = "🗑";
    del.setAttribute("aria-label", "Șterge serviciul");
    del.addEventListener("click", function (ev) {
      ev.stopPropagation();
      mutateService(sv.id, function (m) { m._rm = true; });
      row.remove(); syncServiceOptions(view());
      toast("Serviciul a fost șters.");
    });
    (row.tagName === "TR" ? row.lastElementChild : row).appendChild(del);
  }
  function armDefaultServices() {
    svcNameEls().forEach(function (el) {
      var key = el.getAttribute("data-e"), row = svcRow(el);
      if (row.querySelector(".cms-sdel")) return;
      var del = document.createElement("button");
      del.type = "button"; del.className = "cms-sdel"; del.textContent = "🗑";
      del.setAttribute("aria-label", "Șterge serviciul");
      del.addEventListener("click", function (ev) {
        ev.stopPropagation();
        setHiddenService(key, true);
        toast("Serviciul a fost șters. Îl găsești în Coș.", function () { setHiddenService(key, false); });
      });
      (row.tagName === "TR" ? row.lastElementChild : row).appendChild(del);
    });
    // "+ add service" button after the list
    var names = svcNameEls(); if (!names.length) return;
    var lastRow = svcRow(names[names.length - 1]);
    var host = lastRow.closest("table") || lastRow.parentElement;
    var wrap = document.createElement("div");
    wrap.className = "cms-btools";
    wrap.innerHTML = '<button type="button" style="background:#7A5BC7">➕ Adaugă serviciu</button>';
    wrap.querySelector("button").addEventListener("click", function () {
      var s = stage(), v = view();
      var arr = (s.services != null ? s.services : v.services).slice();
      arr.push({ id: "s" + Date.now(), nume: "Serviciu nou", pret: "de la — lei*", desc: "Apasă și scrie descrierea" });
      s.services = arr; setStage(s); markDirty();
      render();
      var el = document.querySelector("[data-sid]:last-of-type");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    host.parentNode.insertBefore(wrap, host.nextSibling);
  }
  function setHiddenService(key, hide) {
    var s = stage(), v = view();
    var arr = (s.hiddenServices != null ? s.hiddenServices : v.hiddenServices).slice();
    var i = arr.indexOf(key);
    if (hide && i < 0) arr.push(key);
    if (!hide && i >= 0) arr.splice(i, 1);
    s.hiddenServices = arr; setStage(s);
    render(); markDirty();
  }

  /* ---------------- page order ---------------- */
  function orderables() {
    var mainEl = document.querySelector("main") || document.body;
    return [].slice.call(mainEl.querySelectorAll("section[id], [data-bid]")).filter(function (n) { return n.parentElement === mainEl || n.closest("main") === mainEl; });
  }
  function applyPageOrder(v) {
    var arr = (v.pageOrder || {})[PATH];
    if (!arr || !arr.length) return;
    var mainEl = document.querySelector("main") || document.body;
    arr.forEach(function (id) {
      var node = id.indexOf("sec:") === 0 ? document.getElementById(id.slice(4)) :
                 id.indexOf("blk:") === 0 ? document.querySelector('[data-bid="' + id.slice(4) + '"]') : null;
      if (node) mainEl.appendChild(node);
    });
  }
  function saveDomOrder() {
    var s = stage(); s.pageOrder = s.pageOrder || {};
    s.pageOrder[PATH] = orderables().map(function (n) {
      return n.hasAttribute("data-bid") ? "blk:" + n.getAttribute("data-bid") : "sec:" + n.id;
    });
    setStage(s); markDirty();
  }

  /* ---------------- master render ---------------- */
  function render() {
    var v = view();
    document.querySelectorAll("[data-e]").forEach(function (el) {
      var k = el.getAttribute("data-e");
      if (originals[k] == null) originals[k] = el.innerHTML;
      if (v.content[k] != null) {
        if (PLAIN.test(k)) el.textContent = String(v.content[k]).replace(/<[^>]*>/g, "");
        else el.innerHTML = sanitize(v.content[k]);
      } else if (el.innerHTML !== originals[k]) el.innerHTML = originals[k];
    });
    document.querySelectorAll(".phimg").forEach(function (img) {
      var b = img.dataset.base;
      if (v.photos[b]) img.src = v.photos[b];
    });
    Object.keys(v.photos).filter(function (k) { return k.indexOf("extra-") === 0 && v.del.indexOf(k) < 0; })
      .sort().forEach(function (k) { appendExtra(v.photos[k], k); });
    if (v.order && v.order.length) {
      var g = galleryContainer();
      if (g) v.order.forEach(function (base) { var f = figByBase(base); if (f) g.parent.appendChild(f); });
    }
    galleryFigs(true).forEach(function (f) {
      var img = f.querySelector(".phimg");
      f.style.display = v.hidden.indexOf(img.dataset.base) >= 0 ? "none" : "";
    });
    document.querySelectorAll("main section[id]").forEach(function (sec) {
      var hid = v.hiddenSecs.indexOf(sec.id) >= 0;
      if (isAdmin) sec.classList.toggle("cms-hid", hid);
      else sec.style.display = hid ? "none" : "";
    });
    renderBlocks(v);
    renderServices(v);
    applyPageOrder(v);
    syncPhone();
    refreshTrashBadge();
  }

  /* ---------------- map + phone ---------------- */
  function renderMap() {
    if (mapDone) return; mapDone = true;
    var addrEl = document.querySelector('[data-e="addr"]');
    if (!addrEl || document.querySelector(".cms-map")) return;
    var q = addrEl.getAttribute("data-map") || DEFAULT_MAP;
    var host = addrEl.closest(".card,.icard,li") || addrEl;
    var wrap = document.createElement("div");
    wrap.className = "cms-map";
    wrap.innerHTML =
      '<iframe title="Harta locatiei" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=' +
      encodeURIComponent(q) + '&z=15&output=embed"></iframe>' +
      '<div class="cms-map-btns">' +
      '<a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) + '" target="_blank" rel="noopener">📍 Google Maps</a>' +
      '<a href="https://waze.com/ul?q=' + encodeURIComponent(q) + '&navigate=yes" target="_blank" rel="noopener">🚗 Waze</a></div>';
    host.parentNode.insertBefore(wrap, host.nextSibling);
  }
  function syncPhone() {
    var el = document.querySelector('[data-e="phone"]'); if (!el) return;
    var d = el.textContent.replace(/\D/g, "");
    if (d.indexOf("40") === 0 && d.length === 12) d = d.slice(2);
    else if (d[0] === "4" && d.length === 11) d = d.slice(1);
    if (d.length !== 10 || d[0] !== "0") return;
    document.querySelectorAll('a[href^="tel:"]').forEach(function (a) { a.setAttribute("href", "tel:+4" + d); });
    document.querySelectorAll('a[href*="wa.me/"]').forEach(function (a) {
      a.setAttribute("href", a.getAttribute("href").replace(/wa\.me\/\d+/, "wa.me/4" + d));
    });
  }

  /* ---------------- styles ---------------- */
  (function () {
    var st = document.createElement("style");
    st.textContent =
      ".cms-map{margin-top:16px;border-radius:14px;overflow:hidden;border:1px solid rgba(120,110,95,.28);max-width:520px}" +
      ".cms-map iframe{width:100%;height:230px;border:0;display:block}" +
      ".cms-map-btns{display:flex;gap:8px;padding:8px;background:rgba(120,110,95,.08)}" +
      ".cms-map-btns a{flex:1;text-align:center;padding:11px 8px;border-radius:9px;font:700 .82rem/1.1 system-ui,sans-serif;text-decoration:none;background:rgba(120,110,95,.16);color:inherit}" +
      "[data-admin] [data-e],[data-admin] [data-bf]{outline:1.5px dashed rgba(217,80,143,.6);outline-offset:3px;cursor:text;border-radius:3px;min-height:1em}" +
      "[data-admin] [data-e]:hover,[data-admin] [data-bf]:hover{background:rgba(255,214,224,.35)}" +
      "[data-admin='arrange'] [data-e],[data-admin='arrange'] [data-bf]{outline:none;cursor:default}" +
      "[data-admin] .phimg{cursor:pointer!important}" +
      "[data-admin='1'] .phimg{outline:2px dashed rgba(217,80,143,.5);outline-offset:-2px}" +
      ".cms-loose{position:absolute;top:10px;right:10px;z-index:7;display:none;cursor:pointer;background:#7A5BC7;color:#fff;border:2px solid #fff;border-radius:999px;padding:9px 14px;font:800 .74rem system-ui,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.35)}" +
      "[data-admin='arrange'] .cms-loose{display:block}" +
      ".cms-sdel{display:none;cursor:pointer;background:#C0264B;color:#fff;border:2px solid #fff;border-radius:999px;padding:6px 10px;font:800 .7rem system-ui,sans-serif;margin-left:8px;vertical-align:middle;box-shadow:0 2px 8px rgba(0,0,0,.3)}" +
      "[data-admin='arrange'] .cms-sdel{display:inline-block}" +
      ".cms-hid{opacity:.3;filter:grayscale(.7)}" +
      "[data-admin] [data-bi].cms-empty{display:block;min-height:180px;background:rgba(217,80,143,.07);outline:2px dashed rgba(217,80,143,.7);outline-offset:-2px;cursor:pointer}" +
      ".cms-ptools{position:absolute;top:8px;left:8px;right:8px;z-index:7;display:none;flex-wrap:wrap;justify-content:space-between;gap:5px}" +
      "[data-admin='arrange'] .cms-ptools{display:flex}" +
      ".cms-ptools button{cursor:pointer;background:#1c1428;color:#fff;border:2px solid #fff;border-radius:999px;padding:8px 11px;font:800 .7rem system-ui,sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.35)}" +
      ".cms-ptools button.del{background:#C0264B}.cms-ptools button.chg{background:#7A5BC7}" +
      ".cms-sectools{position:sticky;top:60px;z-index:40;display:none;justify-content:center;gap:8px;margin:0 0 -40px}" +
      "[data-admin='arrange'] .cms-sectools{display:flex}" +
      ".cms-sectools button{cursor:pointer;background:#1c1428;color:#fff;border:2px solid #fff;border-radius:999px;padding:9px 14px;font:800 .74rem system-ui,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.35)}" +
      ".cms-divider{display:none;justify-content:center;padding:10px 0;border-block:2px dashed rgba(217,80,143,.5);margin:6px 0;background:rgba(255,214,224,.12)}" +
      "[data-admin='arrange'] .cms-divider{display:flex}" +
      ".cms-divider button{cursor:pointer;background:#fff;color:#1c1428;border:2px dashed #D9508F;border-radius:999px;padding:11px 22px;font:800 .84rem system-ui,sans-serif}" +
      ".cms-btools{display:none;justify-content:center;gap:8px;padding:8px 0}" +
      "[data-admin='arrange'] .cms-btools{display:flex}" +
      ".cms-btools button{cursor:pointer;background:#C0264B;color:#fff;border:2px solid #fff;border-radius:999px;padding:8px 14px;font:800 .74rem system-ui,sans-serif}" +
      ".cms-bar{position:fixed;left:0;right:0;bottom:0;z-index:99999;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;padding:8px;background:#1c1428;color:#fff;font:600 .8rem system-ui,sans-serif;box-shadow:0 -6px 20px rgba(0,0,0,.25)}" +
      ".cms-bar b{color:#ffd6e0}" +
      ".cms-bar button,.cms-bar a{cursor:pointer;border:0;border-radius:999px;padding:10px 13px;font:700 .78rem system-ui,sans-serif;text-decoration:none;position:relative}" +
      ".cms-bar .pub{background:#d8ef6e;color:#1c1428}.cms-bar .pub[disabled]{opacity:.5;cursor:default}" +
      ".cms-bar .modebtn{background:#7A5BC7;color:#fff}.cms-bar .modebtn.on{background:#D9508F}" +
      ".cms-bar .undo{background:#3a2f4d;color:#fff}.cms-bar .exit{background:#fff;color:#1c1428}" +
      ".cms-bar .trash{background:#3a2f4d;color:#fff}.cms-bar .bkg{background:#25D366;color:#0b3d1f}" +
      ".cms-badge{position:absolute;top:-6px;right:-4px;background:#C0264B;color:#fff;border-radius:999px;min-width:19px;height:19px;display:flex;align-items:center;justify-content:center;font:800 .66rem system-ui,sans-serif;padding:0 4px}" +
      ".cms-banner{position:fixed;top:0;left:0;right:0;z-index:99999;background:#d8ef6e;color:#1c1428;text-align:center;padding:8px 12px;font:700 .76rem system-ui,sans-serif}" +
      "[data-admin] body{padding-top:38px;padding-bottom:74px}" +
      ".cms-sheet{position:fixed;inset:auto 0 0 0;z-index:999999;background:#fff;color:#1c1428;border-radius:22px 22px 0 0;padding:20px;box-shadow:0 -12px 40px rgba(0,0,0,.35);max-height:72svh;overflow:auto}" +
      ".cms-sheet h4{font:800 1.05rem system-ui,sans-serif;margin-bottom:14px}" +
      ".cms-sheet .opt{display:block;width:100%;text-align:left;cursor:pointer;background:#FFFDF6;border:2px solid #1c1428;border-radius:14px;padding:15px;margin-bottom:10px;font:700 .92rem system-ui,sans-serif}" +
      ".cms-sheet .opt small{display:block;font-weight:500;color:#584C77;margin-top:3px}" +
      ".cms-sheet .close{background:#eee;border:0;border-radius:999px;padding:11px;width:100%;font:700 .88rem system-ui,sans-serif;cursor:pointer}" +
      ".cms-sheet .titem{display:flex;align-items:center;gap:12px;border:1px solid #ddd;border-radius:12px;padding:10px;margin-bottom:8px}" +
      ".cms-sheet .titem img{width:52px;height:52px;object-fit:cover;border-radius:8px}" +
      ".cms-sheet .titem b{flex:1;font:700 .85rem system-ui,sans-serif}" +
      ".cms-sheet .titem button{cursor:pointer;background:#d8ef6e;border:2px solid #1c1428;border-radius:999px;padding:8px 13px;font:800 .74rem system-ui,sans-serif}" +
      ".cms-toast{position:fixed;bottom:84px;left:50%;transform:translateX(-50%);z-index:999999;background:#1c1428;color:#fff;border-radius:999px;padding:11px 16px;display:flex;gap:12px;align-items:center;font:700 .82rem system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.4);max-width:92vw}" +
      ".cms-toast button{cursor:pointer;background:#d8ef6e;color:#1c1428;border:0;border-radius:999px;padding:7px 13px;font:800 .76rem system-ui,sans-serif}" +
      ".cms-restore{position:absolute;z-index:99998;background:#1c1428;color:#ffd6e0;border:2px solid #fff;border-radius:999px;padding:7px 13px;font:800 .72rem system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.3)}";
    (document.head || document.documentElement).appendChild(st);
  })();

  /* ---------------- load: pre-paint cache, then fresh fetch ---------------- */
  var cachedJSON = null;
  try { cachedJSON = localStorage.getItem(LS_PUB); } catch (e) {}
  if (cachedJSON && !isAdmin) {
    try { live = Object.assign(live, JSON.parse(cachedJSON)); render(); } catch (e) {}
  }
  fetch(API, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
    var fresh = JSON.stringify(d);
    live = {
      content: d.content || {}, photos: d.photos || {},
      hidden: d.hidden || [], hiddenSecs: d.hiddenSecs || [],
      order: d.order || [], blocks: d.blocks || [], pageOrder: d.pageOrder || {},
      services: d.services || [], hiddenServices: d.hiddenServices || [],
    };
    try { localStorage.setItem(LS_PUB, fresh); } catch (e) {}
    if (fresh !== cachedJSON || isAdmin) render();
  }).catch(function () { if (!cachedJSON) render(); }).then(function () {
    renderMap();
    if (wantsAdmin) authThenEnableAdmin();
  });

  /* =================== ADMIN =================== */
  // Server-verified gate for the whole admin surface. The password is checked at op:"auth"
  // (rate-limited + constant-time), so a wrong password never reveals the editing UI and a
  // brute-force attempt gets locked out. Only on success do we flip isAdmin and re-render —
  // the re-render is what wires the editing controls (armFigure/armServiceRow/armBlock all
  // gate on isAdmin), so nothing admin exists in the DOM before this point.
  function authThenEnableAdmin() {
    function verify(pw) {
      return post({ password: pw, op: "auth" }).then(function () { return true; }, function () { return false; });
    }
    function go() { isAdmin = true; render(); enableAdmin(); }
    function ask() {
      var pw = prompt("Parola de administrare:");
      if (!pw) return; // no password → the page stays a normal, read-only visitor view
      verify(pw).then(function (ok) {
        if (ok) { try { sessionStorage.setItem(SS_PW, pw); } catch (e) {} go(); }
        else { try { sessionStorage.removeItem(SS_PW); } catch (e) {} alert("Parolă greșită."); }
      });
    }
    var saved = null;
    try { saved = sessionStorage.getItem(SS_PW); } catch (e) {}
    if (saved) verify(saved).then(function (ok) { if (ok) go(); else { try { sessionStorage.removeItem(SS_PW); } catch (e) {} ask(); } });
    else ask();
  }

  function setMode(m) {
    mode = m;
    document.documentElement.setAttribute("data-admin", m === "arrange" ? "arrange" : "1");
    var mb = document.querySelector(".modebtn");
    if (mb) { mb.classList.toggle("on", m === "arrange"); mb.textContent = m === "arrange" ? "🧩 Aranjare: ACTIV" : "🧩 Aranjează"; }
  }

  function enableAdmin() {
    setMode("edit");

    document.querySelectorAll("[data-e]").forEach(function (el) {
      var k = el.getAttribute("data-e");
      el.setAttribute("contenteditable", PLAIN.test(k) ? "plaintext-only" : "true");
      el.setAttribute("spellcheck", "false");
      el.addEventListener("input", function () {
        var s = stage(); s.content = s.content || {};
        s.content[k] = PLAIN.test(k) ? el.textContent : el.innerHTML;
        setStage(s); markDirty();
        if (k === "phone") syncPhone();
        showRestore(el, k);
      });
      el.addEventListener("focus", function () { showRestore(el, k); });
      el.addEventListener("keydown", function (e) { if (e.key === "Enter" && PLAIN.test(k)) { e.preventDefault(); el.blur(); } });
    });

    document.querySelectorAll(".phimg").forEach(function (img) {
      img.addEventListener("click", function (ev) {
        if (mode === "arrange") return;
        ev.preventDefault(); pickPhoto(img);
      });
    });
    galleryFigs(true).forEach(armFigure);
    // loose photos (hero, despre — not inside a <figure>): visible "Schimbă" chip in arrange mode
    document.querySelectorAll(".phimg").forEach(function (img) {
      if (img.closest("figure")) return;
      var host = img.parentElement;
      if (getComputedStyle(host).position === "static") host.style.position = "relative";
      var chip = document.createElement("button");
      chip.type = "button"; chip.className = "cms-loose";
      chip.textContent = "🔄 Schimbă poza";
      chip.addEventListener("click", function (ev) { ev.stopPropagation(); pickPhoto(img); });
      host.appendChild(chip);
    });
    armDefaultServices();

    var g0 = galleryContainer();
    if (g0) {
      var addBtn = document.createElement("div");
      addBtn.className = "cms-btools";
      addBtn.innerHTML = '<button type="button" style="background:#7A5BC7">➕ Adaugă poză în galerie</button>';
      addBtn.querySelector("button").addEventListener("click", function () {
        pickFile(function (data) {
          var base = "extra-" + Date.now();
          if (!stagePhoto(base, data)) return;
          appendExtra(data, base);
        });
      });
      g0.parent.parentNode.insertBefore(addBtn, g0.parent.nextSibling);
    }

    document.querySelectorAll("main section[id]").forEach(function (sec) {
      armSection(sec);
      addDivider(sec);
    });
    addDivider(null);
    document.querySelectorAll("[data-bid]").forEach(function (n) {
      var v = view(), b = (v.blocks || []).filter(function (x) { return x.id === n.getAttribute("data-bid"); })[0];
      if (b) armBlock(n, b);
    });

    var banner = document.createElement("div");
    banner.className = "cms-banner";
    banner.textContent = "MOD EDITARE — text & poze. „Aranjează” = secțiuni, ordine, Coș.";
    document.body.appendChild(banner);

    var bar = document.createElement("div");
    bar.className = "cms-bar";
    bar.innerHTML =
      '<span class="cms-st"><b>✔</b> publicat</span>' +
      '<button class="modebtn" type="button">🧩 Aranjează</button>' +
      '<button class="trash" type="button">🗂 Coș<span class="cms-badge" style="display:none">0</span></button>' +
      '<a class="bkg" href="../admin/rezervari.html">📅 Programări</a>' +
      '<button class="pub" type="button" disabled>🚀 Publică</button>' +
      '<button class="undo" type="button">↺</button>' +
      '<a class="exit" href="' + location.pathname + '">👁</a>';
    document.body.appendChild(bar);
    bar.querySelector(".modebtn").addEventListener("click", function () { setMode(mode === "arrange" ? "edit" : "arrange"); });
    bar.querySelector(".trash").addEventListener("click", openTrash);
    bar.querySelector(".pub").addEventListener("click", publish);
    bar.querySelector(".undo").addEventListener("click", function () {
      if (!confirm("Ștergi toate modificările nepublicate?")) return;
      localStorage.removeItem(LS_STAGE); location.reload();
    });
    markDirty();
  }

  /* --- restore-to-original chip --- */
  var restoreChip = null;
  function showRestore(el, k) {
    var v = view();
    if (restoreChip) { restoreChip.remove(); restoreChip = null; }
    if (v.content[k] == null) return;
    restoreChip = document.createElement("button");
    restoreChip.type = "button"; restoreChip.className = "cms-restore";
    restoreChip.textContent = "↺ varianta originală";
    var r = el.getBoundingClientRect();
    restoreChip.style.top = (window.scrollY + r.top - 34) + "px";
    restoreChip.style.left = (window.scrollX + Math.max(8, r.left)) + "px";
    restoreChip.addEventListener("mousedown", function (ev) {
      ev.preventDefault();
      var s = stage();
      if (s.content && s.content[k] != null) delete s.content[k];
      if (live.content[k] != null) { s.unset = s.unset || []; if (s.unset.indexOf(k) < 0) s.unset.push(k); }
      setStage(s);
      el.innerHTML = originals[k];
      if (k === "phone") syncPhone();
      markDirty();
      restoreChip.remove(); restoreChip = null;
    });
    document.body.appendChild(restoreChip);
    setTimeout(function () { if (restoreChip) { restoreChip.remove(); restoreChip = null; } }, 4000);
  }

  /* --- figures: Schimbă / Șterge / ◀ ▶ --- */
  function armFigure(fig) {
    if (fig.querySelector(".cms-ptools")) return;
    var img = fig.querySelector(".phimg"); if (!img) return;
    if (getComputedStyle(fig).position === "static") fig.style.position = "relative";
    var base = img.dataset.base, isExtra = base.indexOf("extra-") === 0;
    var t = document.createElement("div");
    t.className = "cms-ptools";
    t.innerHTML =
      '<span><button type="button" class="mv" data-d="-1" aria-label="Mută înapoi">◀</button> ' +
      '<button type="button" class="mv" data-d="1" aria-label="Mută înainte">▶</button></span>' +
      '<span><button type="button" class="chg">🔄 Schimbă</button> ' +
      '<button type="button" class="del">🗑 Șterge</button></span>';
    t.querySelectorAll(".mv").forEach(function (b) {
      b.addEventListener("click", function (ev) { ev.stopPropagation(); moveFig(fig, +b.dataset.d); });
    });
    t.querySelector(".chg").addEventListener("click", function (ev) { ev.stopPropagation(); pickPhoto(img); });
    t.querySelector(".del").addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (isExtra) {
        var s = stage();
        if (s.photos && s.photos[base]) delete s.photos[base];
        else { s.del = s.del || []; if (s.del.indexOf(base) < 0) s.del.push(base); }
        setStage(s); fig.remove(); delete addedExtras[base]; markDirty();
        toast("Poza a fost ștearsă.");
      } else {
        setHiddenPhoto(base, true);
        toast("Poza a fost ștearsă. O găsești în Coș.", function () { setHiddenPhoto(base, false); });
      }
    });
    fig.appendChild(t);
  }
  function setHiddenPhoto(base, hide) {
    var s = stage(), v = view();
    var arr = (s.hidden != null ? s.hidden : v.hidden).slice();
    var i = arr.indexOf(base);
    if (hide && i < 0) arr.push(base);
    if (!hide && i >= 0) arr.splice(i, 1);
    s.hidden = arr; setStage(s);
    var f = figByBase(base); if (f) f.style.display = hide ? "none" : "";
    markDirty();
  }
  function moveFig(fig, dir) {
    var sib = dir < 0 ? fig.previousElementSibling : fig.nextElementSibling;
    while (sib && !(sib.tagName === "FIGURE" && sib.querySelector(".phimg") && sib.style.display !== "none")) sib = dir < 0 ? sib.previousElementSibling : sib.nextElementSibling;
    if (!sib) return;
    if (dir < 0) sib.before(fig); else sib.after(fig);
    var s = stage();
    s.order = galleryFigs(true).map(function (f) { return f.querySelector(".phimg").dataset.base; });
    setStage(s); markDirty();
  }

  /* --- sections: ↑ ↓ + Ascunde --- */
  function armSection(sec) {
    var t = document.createElement("div");
    t.className = "cms-sectools";
    t.innerHTML =
      '<button type="button" class="up">↑</button><button type="button" class="dn">↓</button>' +
      '<button type="button" class="hd">👁 Ascunde („' + sec.id + '”)</button>';
    t.querySelector(".up").addEventListener("click", function () { moveNode(sec, -1); });
    t.querySelector(".dn").addEventListener("click", function () { moveNode(sec, 1); });
    t.querySelector(".hd").addEventListener("click", function () {
      var v = view(), hid = v.hiddenSecs.indexOf(sec.id) >= 0;
      setHiddenSec(sec.id, !hid);
      if (!hid) toast("Secțiunea a fost ascunsă. O găsești în Coș.", function () { setHiddenSec(sec.id, false); });
    });
    sec.insertBefore(t, sec.firstChild);
    refreshSecTool(sec);
  }
  function refreshSecTool(sec) {
    var v = view(), hid = v.hiddenSecs.indexOf(sec.id) >= 0;
    sec.classList.toggle("cms-hid", hid);
    var b = sec.querySelector(".cms-sectools .hd");
    if (b) b.textContent = (hid ? "👁 Arată" : "👁 Ascunde") + " („" + sec.id + "”)";
  }
  function setHiddenSec(id, hide) {
    var s = stage(), v = view();
    var arr = (s.hiddenSecs != null ? s.hiddenSecs : v.hiddenSecs).slice();
    var i = arr.indexOf(id);
    if (hide && i < 0) arr.push(id);
    if (!hide && i >= 0) arr.splice(i, 1);
    s.hiddenSecs = arr; setStage(s);
    var sec = document.getElementById(id); if (sec) refreshSecTool(sec);
    markDirty();
  }
  function moveNode(node, dir) {
    var list = orderables().filter(function (n) { return n !== node; });
    var mainEl = document.querySelector("main") || document.body;
    var all = orderables();
    var idx = all.indexOf(node), tgt = idx + dir;
    if (tgt < 0 || tgt >= all.length) return;
    if (dir < 0) all[tgt].before(node); else all[tgt].after(node);
    node.scrollIntoView({ behavior: "smooth", block: "center" });
    saveDomOrder();
  }

  /* --- add-section dividers + sheet --- */
  function addDivider(afterSec) {
    var tpls = allTemplates(); if (!tpls.length) return;
    var d = document.createElement("div");
    d.className = "cms-divider";
    d.innerHTML = '<button type="button">➕ Adaugă secțiune aici</button>';
    d.querySelector("button").addEventListener("click", function () { openSheet(afterSec ? afterSec.id : "end"); });
    if (afterSec) afterSec.insertAdjacentElement("afterend", d);
    else (document.querySelector("main") || document.body).appendChild(d);
  }
  function openSheet(anchor) {
    closeSheet();
    var sh = document.createElement("div");
    sh.className = "cms-sheet"; sh.id = "ihsSheet";
    var opts = allTemplates().map(function (t) {
      return '<button type="button" class="opt" data-t="' + t.getAttribute("data-block-type") + '">' +
        t.getAttribute("data-block-label") + "<small>" + (t.getAttribute("data-block-desc") || "") + " · poți adăuga și o poză</small></button>";
    }).join("");
    sh.innerHTML = "<h4>Ce fel de secțiune adaugi?</h4>" + opts + '<button type="button" class="close">Închide</button>';
    sh.querySelectorAll(".opt").forEach(function (b) {
      b.addEventListener("click", function () { addBlock(b.dataset.t, anchor); closeSheet(); });
    });
    sh.querySelector(".close").addEventListener("click", closeSheet);
    document.body.appendChild(sh);
  }
  function closeSheet() { var s = document.getElementById("ihsSheet"); if (s) s.remove(); }

  function addBlock(type, anchor) {
    var tpl = tplFor(type); if (!tpl) return;
    var fields = {};
    tpl.content.querySelectorAll("[data-bf]").forEach(function (el) { fields[el.getAttribute("data-bf")] = el.innerHTML; });
    var b = { id: "b" + Date.now(), type: type, anchor: anchor, fields: fields, images: {} };
    var s = stage(), v = view();
    var blocks = (s.blocks != null ? s.blocks : v.blocks).slice();
    blocks.push(b); s.blocks = blocks; setStage(s);
    var n = renderBlock(b, view());
    if (n) { armBlock(n, b); n.scrollIntoView({ behavior: "smooth", block: "center" }); }
    markDirty();
  }
  function mutateBlock(id, fn) {
    var s = stage(), v = view();
    var blocks = (s.blocks != null ? s.blocks : v.blocks).slice().map(function (x) { return JSON.parse(JSON.stringify(x)); });
    var mine = blocks.filter(function (x) { return x.id === id; })[0];
    if (!mine) return null;
    fn(mine);
    s.blocks = blocks; setStage(s); markDirty();
    return mine;
  }
  function armBlock(node, b) {
    node.querySelectorAll("[data-bf]").forEach(function (el) {
      el.setAttribute("contenteditable", "true"); el.setAttribute("spellcheck", "false");
      el.addEventListener("input", function () {
        mutateBlock(b.id, function (m) { m.fields[el.getAttribute("data-bf")] = el.innerHTML; });
      });
    });
    node.querySelectorAll("[data-bi]").forEach(function (imgEl) {
      imgEl.addEventListener("click", function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        var slot = imgEl.getAttribute("data-bi");
        pickFile(function (data) {
          var key = "blk-" + b.id + "-" + slot;
          if (!stagePhoto(key, data)) return;
          mutateBlock(b.id, function (m) { m.images = m.images || {}; m.images[slot] = { key: key, alt: "" }; });
          imgEl.src = data; imgEl.classList.remove("cms-empty");
        });
      });
    });
    var t = document.createElement("div");
    t.className = "cms-btools";
    t.innerHTML =
      '<button type="button" class="up" style="background:#1c1428">↑</button>' +
      '<button type="button" class="dn" style="background:#1c1428">↓</button>' +
      '<button type="button" class="rm">🗑 Șterge secțiunea</button>';
    t.querySelector(".up").addEventListener("click", function () { moveNode(node, -1); });
    t.querySelector(".dn").addEventListener("click", function () { moveNode(node, 1); });
    t.querySelector(".rm").addEventListener("click", function () {
      mutateBlock(b.id, function (m) { m.hidden = true; });
      node.remove();
      toast("Secțiunea a fost ștearsă. O găsești în Coș.", function () {
        mutateBlock(b.id, function (m) { m.hidden = false; });
        render();
      });
    });
    node.appendChild(t);
  }

  /* --- Coș (trash tray) --- */
  function trashItems() {
    var v = view(), items = [];
    v.hidden.forEach(function (base) {
      items.push({ kind: "photo", key: base, label: "Poză din galerie", thumb: v.photos[base] || ("../assets/photos/" + base) });
    });
    v.hiddenSecs.forEach(function (id) {
      if (document.getElementById(id)) items.push({ kind: "sec", key: id, label: "Secțiunea „" + id + "”" });
    });
    (v.blocks || []).forEach(function (b) {
      if (b.hidden) items.push({ kind: "blk", key: b.id, label: "Secțiune adăugată: " + (String(b.fields && (b.fields.title || "")).replace(/<[^>]*>/g, "").slice(0, 40) || b.type) });
    });
    v.hiddenServices.forEach(function (key) {
      var el = document.querySelector('[data-e="' + key + '"]');
      items.push({ kind: "svc", key: key, label: "Serviciu: " + (el ? svcName(el) : key) });
    });
    return items;
  }
  function refreshTrashBadge() {
    var el = document.querySelector(".cms-bar .trash .cms-badge");
    if (!el) return;
    var n = trashItems().length;
    el.textContent = n; el.style.display = n ? "flex" : "none";
  }
  function openTrash() {
    closeSheet();
    var sh = document.createElement("div");
    sh.className = "cms-sheet"; sh.id = "ihsSheet";
    var items = trashItems();
    sh.innerHTML = "<h4>🗂 Coș — totul se poate pune înapoi</h4>" +
      (items.length ? "" : '<p style="font:600 .9rem system-ui;color:#584C77;margin-bottom:14px">Coșul e gol. Tot ce ștergi (poze, secțiuni) ajunge aici și poate fi restaurat oricând.</p>') +
      items.map(function (it, i) {
        return '<div class="titem" data-i="' + i + '">' +
          (it.thumb ? '<img src="' + it.thumb + '" alt="">' : "<span style='font-size:1.6rem'>" + (it.kind === "sec" ? "📄" : "🧩") + "</span>") +
          "<b>" + it.label + '</b><button type="button">Pune înapoi</button></div>';
      }).join("") +
      '<button type="button" class="close">Închide</button>';
    sh.querySelectorAll(".titem button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var it = items[+btn.parentElement.getAttribute("data-i")];
        if (it.kind === "photo") setHiddenPhoto(it.key, false);
        if (it.kind === "sec") setHiddenSec(it.key, false);
        if (it.kind === "blk") { mutateBlock(it.key, function (m) { m.hidden = false; }); render(); }
        if (it.kind === "svc") setHiddenService(it.key, false);
        btn.parentElement.remove(); refreshTrashBadge();
        toast("Pus înapoi pe site. ✔");
      });
    });
    sh.querySelector(".close").addEventListener("click", closeSheet);
    document.body.appendChild(sh);
  }

  /* --- photo picking --- */
  function pickFile(cb) {
    var inp = document.createElement("input");
    inp.type = "file"; inp.accept = "image/jpeg,image/png,image/webp";
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var im = new Image();
        im.onerror = function () { alert("Formatul pozei nu e acceptat — trimite-o ca JPEG."); };
        im.onload = function () {
          var max = 1600, sc = Math.min(1, max / Math.max(im.width, im.height));
          var cv = document.createElement("canvas");
          cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc);
          cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
          cb(cv.toDataURL("image/jpeg", 0.82));
        };
        im.src = r.result;
      };
      r.readAsDataURL(f);
    });
    inp.click();
  }
  function stagePhoto(base, data) {
    var s = stage(); s.photos = s.photos || {}; s.photos[base] = data;
    try { setStage(s); } catch (e) { alert("Poza e prea mare. Încearcă alta."); return false; }
    markDirty(); return true;
  }
  function pickPhoto(img) {
    pickFile(function (data) {
      if (!stagePhoto(img.dataset.base, data)) return;
      document.querySelectorAll(".phimg").forEach(function (o) { if (o.dataset.base === img.dataset.base) o.src = data; });
    });
  }

  /* --- publish --- */
  function getPw() {
    var pw = sessionStorage.getItem(SS_PW);
    if (!pw) { pw = prompt("Parola de administrare:"); if (pw) sessionStorage.setItem(SS_PW, pw); }
    return pw;
  }
  function post(body) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function publish() {
    var s = stage(), pw = getPw(); if (!pw) return;
    var btn = document.querySelector(".pub"), stEl = document.querySelector(".cms-st");
    btn.disabled = true; stEl.innerHTML = "<b>…</b> se publică";
    var chain = Promise.resolve();
    Object.keys(s.photos || {}).forEach(function (base) {
      chain = chain.then(function () { return post({ password: pw, photo: { base: base, dataURL: s.photos[base] } }); });
    });
    chain = chain.then(function () {
      var body = { password: pw };
      if (Object.keys(s.content || {}).length) body.content = s.content;
      if ((s.del || []).length) body.deleteExtras = s.del;
      if ((s.unset || []).length) body.unset = s.unset;
      if (s.hidden != null) body.hidden = s.hidden;
      if (s.hiddenSecs != null) body.hiddenSecs = s.hiddenSecs;
      if (s.order != null) body.order = s.order;
      if (s.blocks != null) body.blocks = s.blocks;
      if (s.pageOrder != null) body.pageOrder = Object.assign({}, live.pageOrder, s.pageOrder);
      if (s.services != null) body.services = s.services;
      if (s.hiddenServices != null) body.hiddenServices = s.hiddenServices;
      return Object.keys(body).length > 1 ? post(body) : { ok: true };
    });
    chain.then(function () {
      localStorage.removeItem(LS_STAGE);
      try { localStorage.removeItem(LS_PUB); } catch (e) {}
      stEl.innerHTML = "<b>✔</b> publicat!";
      sessionStorage.setItem(SS_PW, pw);
      setTimeout(function () { location.href = location.pathname + "?admin"; }, 700);
    }).catch(function (err) {
      if (String(err).indexOf("401") >= 0) { sessionStorage.removeItem(SS_PW); alert("Parolă greșită. Reîncearcă."); }
      else alert("Nu s-a putut publica: " + err);
      markDirty(); btn.disabled = false;
    });
  }
})();
