/* Header, open-now line, gallery viewer. */
(function () {
  "use strict";
  /* header: tightens on scroll, a gold line shows how far down the page you are, a soft pill follows the pointer */
  var root = document.documentElement, bar = document.querySelector(".top"), menu = document.getElementById("menu"), due = false;
  function read() { due = false; var max = root.scrollHeight - innerHeight; bar.classList.toggle("scrolled", scrollY > 8); bar.style.setProperty("--read", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0); }
  function queue() { if (!due) { due = true; requestAnimationFrame(read); } }
  addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue); read();
  var pill = document.createElement("span"); pill.className = "nav-pill"; pill.setAttribute("aria-hidden", "true"); menu.insertBefore(pill, menu.firstChild);
  menu.querySelectorAll("a:not(.btn)").forEach(function (a) {
    function on() { var m = menu.getBoundingClientRect(), r = a.getBoundingClientRect(); pill.style.width = r.width + "px"; pill.style.height = r.height + "px"; pill.style.transform = "translate(" + (r.left - m.left) + "px," + (r.top - m.top) + "px)"; pill.classList.add("on"); }
    a.addEventListener("pointerenter", on); a.addEventListener("focus", on); a.addEventListener("blur", function () { pill.classList.remove("on"); });
  });
  menu.addEventListener("pointerleave", function () { pill.classList.remove("on"); });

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
