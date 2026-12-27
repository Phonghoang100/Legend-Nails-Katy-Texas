/* Google Analytics 4: loads only on the live domain and only after consent. Counts booking and phone taps. */
(function () {
  "use strict";
  var D = document.body.dataset, ID = D.ga, host = location.hostname, live = [D.hosts, "www." + D.hosts].indexOf(host) !== -1 || window.__TEST_LIVE === true, on = false, loaded = false;
  window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  function allowed() { if (navigator.globalPrivacyControl === true) return false; try { var c = JSON.parse(localStorage.getItem(D.key + "-consent")); return !!c && c.analytics === true && Date.now() - c.at < 365 * 864e5; } catch (err) { return false; } }
  function start() {
    on = true; window["ga-disable-" + ID] = false; if (loaded || !live) return; loaded = true;
    var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID; document.head.appendChild(s);
    window.gtag("js", new Date()); window.gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  }
  function stop() {
    on = false; window["ga-disable-" + ID] = true;
    document.cookie.split(";").forEach(function (c) { var n = c.split("=")[0].trim(); if (n.indexOf("_ga") === 0) ["", "; domain=" + host, "; domain=." + D.hosts].forEach(function (x) { document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + x; }); });
  }
  document.addEventListener("site:consent", function (e) { if (e.detail.analytics) start(); else stop(); });
  if (allowed()) start(); else stop();
  var book = document.querySelector(".menu .btn");
  document.addEventListener("click", function (e) {
    var a = on && e.target.closest("a[href]"); if (!a) return; var phone = a.href.indexOf("tel:") === 0; if (!phone && !(book && a.href === book.href)) return;
    window.gtag("event", phone ? "phone_click" : "cta_click", { cta_id: a.closest("header") ? "header" : a.closest("footer") ? "footer" : "body", page_path: location.pathname, transport_type: "beacon" });
  });
})();
