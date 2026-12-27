/* Menu, quick contact bar, reveals, and keeping keyboard focus visible. */
(function () {
  "use strict";
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); };
  root.classList.add("js");
  var top = $(".top"), btn = $(".menu-btn"), menu = $("#menu"), foot = $(".foot"), first = $(".lead");
  function setMenu(open) {
    if (open) root.classList.add("menu-used"); /* the fade starts with the first tap, so the closed menu is never reachable while the page loads */
    menu.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); root.classList.toggle("menu-open", open);
    document.querySelectorAll("main, .foot").forEach(function (el) { el.inert = open; }); /* focus stays in the open menu */
  }
  btn.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); btn.focus(); } });
  window.matchMedia("(min-width: 60.01em)").addEventListener("change", function () { setMenu(false); });
  new ResizeObserver(function () { root.style.setProperty("--head-h", top.offsetHeight + "px"); }).observe(top);

  /* Phone-size quick bar: after the first screen, away again at the footer */
  var call = $('.foot a[href^="tel:"]'), book = $(".menu .btn");
  if (call && book && first) {
    var bar = document.createElement("div"); bar.className = "quickbar"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Quick contact");
    [[call, "Call"], [book, book.textContent]].forEach(function (x) { var a = document.createElement("a"); a.className = "btn"; a.href = x[0].href; a.textContent = x[1]; bar.appendChild(a); });
    document.body.appendChild(bar);
    var draw = function () { bar.classList.toggle("on", first.getBoundingClientRect().bottom < 80 && foot.getBoundingClientRect().top > innerHeight - 40); };
    addEventListener("scroll", function () { requestAnimationFrame(draw); }, { passive: true }); addEventListener("resize", draw); draw();
  }

  /* A tabbed-to item must not sit under the header or a bottom bar */
  document.addEventListener("focusin", function (e) {
    var el = e.target; if (!el.matches(":focus-visible") || el.closest(".top, .cc, .quickbar, .motion-btn, .skip, dialog")) return;
    requestAnimationFrame(function () {
      var b = el.getBoundingClientRect(), high = top.getBoundingClientRect().bottom, low = innerHeight, spot = $(".motion-btn"), t = spot && spot.getBoundingClientRect();
      document.querySelectorAll(".cc, .quickbar").forEach(function (x) { if (x.offsetHeight) low = Math.min(low, innerHeight - x.offsetHeight); });
      if ($(".quickbar") && matchMedia("(max-width: 60em)").matches) low = Math.min(low, innerHeight - 90); /* the bar may slide in a moment after focus lands */
      if (t && t.height && b.right > t.left) low = Math.min(low, t.top, low < innerHeight ? low - 60 : low);
      var move = b.bottom > low - 12 ? Math.min(b.bottom - low + 24, b.top - high - 12) : b.top < high + 6 ? b.top - high - 24 : 0;
      if (move) scrollBy({ top: move, behavior: "instant" });
    });
  });

  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add("in"); });
})();
