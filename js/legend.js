/* Polish picker, open-now line, gallery viewer. */
(function () {
  "use strict";
  var root = document.documentElement, row = document.querySelector(".picker__row"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  var polishes = [["fuchsia", "#C4104E"], ["tangerine", "#C23C06"], ["cherry", "#A80D1C"], ["violet", "#6C2BB8"], ["cobalt", "#1D4FC9"], ["emerald", "#08704F"]];
  if (row) {
    var now = root.dataset.polish || "fuchsia", buttons = [];
    var wear = function (name) { root.dataset.polish = name; buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.name === name)); }); try { localStorage.setItem("legend-polish", name); } catch (err) { /* storage blocked */ } };
    polishes.forEach(function (p) {
      var b = document.createElement("button"), i = document.createElement("i"); b.type = "button"; b.dataset.name = p[0]; b.title = p[0]; i.style.setProperty("--c", p[1]);
      b.setAttribute("aria-label", p[0].charAt(0).toUpperCase() + p[0].slice(1)); b.setAttribute("aria-pressed", String(p[0] === now)); b.appendChild(i); row.appendChild(b); buttons.push(b);
      b.addEventListener("click", function () {
        if (calm.matches || root.classList.contains("motion-off") || !Element.prototype.animate) return wear(p[0]);
        document.querySelectorAll(".wash").forEach(function (w) { w.remove(); });
        var w = document.createElement("div"); w.className = "wash"; w.setAttribute("aria-hidden", "true"); w.style.setProperty("--next", p[1]); document.body.appendChild(w);
        w.animate([{ transform: "translateX(-105%) skewX(-8deg)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = function () { wear(p[0]); w.animate([{ transform: "none" }, { transform: "translateX(105%) skewX(-8deg)" }], { duration: 480, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = function () { w.remove(); }; };
      });
    });
  }

  var spots = document.querySelectorAll("[data-open]");
  if (spots.length) {
    try {
      var hours = JSON.parse(document.body.dataset.hours).open, t = {};
      new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (p) { t[p.type] = p.value; });
      var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(t.weekday), min = +t.hour * 60 + +t.minute, h = hours[day];
      var say = function (m) { var x = Math.floor(m / 60), y = m % 60; return (x % 12 || 12) + (y ? ":" + String(y).padStart(2, "0") : "") + (x < 12 ? " am" : " pm"); };
      var line = min < h[0] ? "Usually opens today at " + say(h[0]) : min < h[1] ? "Usually open now until " + say(h[1]) : "Usually opens tomorrow at " + say(hours[(day + 1) % 7][0]);
      spots.forEach(function (s) { s.textContent = line; });
    } catch (err) { /* the full hours are on the page */ }
  }

  var dlg = document.querySelector(".viewer"), pics = [].slice.call(document.querySelectorAll(".gallery button")), at = 0;
  if (dlg && pics.length) {
    var show = function (i) { at = (i + pics.length) % pics.length; var im = pics[at].querySelector("img"), big = dlg.querySelector("img"); big.src = im.src; big.alt = im.alt; dlg.querySelector("p").textContent = pics[at].dataset.cap + ", photo " + (at + 1) + " of " + pics.length; };
    pics.forEach(function (b, i) { b.addEventListener("click", function () { show(i); dlg.showModal(); }); });
    dlg.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-close")) dlg.close(); else show(at + +b.dataset.go); });
    dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });
    dlg.addEventListener("close", function () { pics[at].focus(); });
    var x0 = null; dlg.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true }); dlg.addEventListener("touchend", function (e) { var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1)); });
  }
})();
