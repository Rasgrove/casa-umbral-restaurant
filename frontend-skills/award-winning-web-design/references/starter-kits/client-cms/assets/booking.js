/* CLIENT SITE — booking form (shared by all prototypes).
   Save-first, WhatsApp-second: POST /api/bookings, then success card with a
   prefilled wa.me anchor (real user gesture — never popup-blocked) + tel fallback. */
(function () {
  "use strict";
  var API = "/api/bookings";
  var SALON_WA = "40700000000"; // TODO: set the client's WhatsApp number (country code + number, no +)
  var f = document.getElementById("f");
  if (!f) return;
  var st = document.getElementById("st");
  var token = null;

  // constrain the date field to the server's accepted window [today, +60d]
  (function () {
    var di = f.querySelector('input[name="data"]');
    if (!di) return;
    var t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
    var min = t.toISOString().slice(0, 10);
    var mx = new Date(t.getTime() + 60 * 864e5).toISOString().slice(0, 10);
    di.min = min; di.max = mx;
  })();

  // honeypot (JS-injected, visually hidden — not type=hidden)
  var hp = document.createElement("input");
  hp.name = "adresa2"; hp.autocomplete = "off"; hp.tabIndex = -1;
  hp.setAttribute("aria-hidden", "true");
  hp.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;opacity:0";
  f.appendChild(hp);

  // anti-bot token, fetched lazily on first interaction
  function getToken() {
    if (token) return;
    fetch(API).then(function (r) { return r.json(); }).then(function (d) { token = d; }).catch(function () {});
  }
  f.addEventListener("focusin", getToken, { once: true });

  function roDate(iso) {
    try {
      var d = new Date(iso + "T12:00:00");
      var s = d.toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long" });
      return s.charAt(0).toUpperCase() + s.slice(1);
    } catch (e) { return iso; }
  }

  function waLink(d) {
    var lines = [
      "Bună ziua! Doresc o programare la CLIENT SITE 💇",
      "📅 Data: " + roDate(d.data),
      "🕐 Interval: " + (d.interval || "oricând"),
      "✂️ Serviciu: " + d.serviciu,
      "👤 Nume: " + d.nume,
      "📞 Telefon: " + d.telefon,
    ];
    return "https://wa.me/" + SALON_WA + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  var TONES = {
    ok:   "rgba(120,200,120,.12);border:2px solid rgba(90,160,90,.55)",
    info: "rgba(120,170,220,.12);border:2px solid rgba(80,130,190,.55)",
    warn: "rgba(230,180,90,.14);border:2px solid rgba(190,140,50,.6)",
  };
  function card(html, tone) {
    var c = document.createElement("div");
    c.setAttribute("role", "status");
    c.style.cssText = "padding:22px;border-radius:16px;background:" + (TONES[tone] || TONES.ok) +
      ";font:600 .95rem/1.55 system-ui,sans-serif";
    c.innerHTML = html;
    f.style.display = "none";
    f.parentNode.insertBefore(c, f);
  }
  var BTN = "display:inline-block;margin:12px 8px 0 0;padding:14px 22px;border-radius:999px;background:#25D366;color:#fff;text-decoration:none;font:800 .95rem system-ui,sans-serif";
  var BTN2 = "display:inline-block;margin:12px 0 0;padding:14px 22px;border-radius:999px;background:#1c1428;color:#fff;text-decoration:none;font:800 .95rem system-ui,sans-serif";

  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (!f.reportValidity()) return;
    var d = Object.fromEntries(new FormData(f).entries());
    var btn = f.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = "Se trimite…"; }
    if (st) st.textContent = "";

    fetch(API, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ token: token }, d)),
    }).then(function (r) {
      if (r.ok) {
        card(
          "✅ <b>Cererea de programare a fost înregistrată!</b><br>" +
          "Vă confirmăm pe WhatsApp sau telefonic în cel mai scurt timp." +
          '<br><a style="' + BTN + '" href="' + waLink(d) + '" target="_blank" rel="noopener">💬 Trimite și pe WhatsApp</a>' +
          '<a style="' + BTN2 + '" href="tel:+' + SALON_WA + '">☎ Sau sună direct</a>',
          "ok"
        );
        return;
      }
      // The server refused for a reason the client can act on — show it verbatim instead of
      // pretending the request was saved. Anything else falls through to the rescue card.
      if (r.status !== 409 && r.status !== 503) throw new Error(r.status);
      return r.json().then(function (e) {
        var dup = e && e.error === "duplicate";
        card(
          (dup ? "📋 <b>Cererea ta e deja la noi.</b><br>" : "⚠️ <b>Cererea nu a fost înregistrată.</b><br>") +
          ((e && e.message) || "Te rugăm scrie-ne pe WhatsApp sau sună.") +
          '<br><a style="' + BTN + '" href="' + waLink(d) + '" target="_blank" rel="noopener">💬 Scrie pe WhatsApp</a>' +
          '<a style="' + BTN2 + '" href="tel:+' + SALON_WA + '">☎ Sună acum</a>',
          dup ? "info" : "warn"
        );
      });
    }).catch(function () {
      // rescue card — no client left stranded
      try { var k = "cms_programari", a = JSON.parse(localStorage.getItem(k) || "[]"); a.push(d); localStorage.setItem(k, JSON.stringify(a)); } catch (e) {}
      card(
        "⚠️ <b>Nu am putut salva cererea online.</b><br>" +
        "Trimite-o direct pe WhatsApp sau sună — durează 10 secunde:" +
        '<br><a style="' + BTN + '" href="' + waLink(d) + '" target="_blank" rel="noopener">💬 Trimite pe WhatsApp</a>' +
        '<a style="' + BTN2 + '" href="tel:+' + SALON_WA + '">☎ Sună acum</a>'
      );
    });
  });
})();
