/* Ambient motion with a button that hides it. Nothing here runs under "reduce motion".
   Legend Nails: words rise, two rows drift, clips play while visible. The rest is in motion.css. */
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var root = document.documentElement, KEY = document.body.dataset.key + "-motion", off = false;
  try { off = localStorage.getItem(KEY) === "off"; } catch (err) { /* storage blocked */ }
  var h = document.querySelector("h1[data-words]");
  if (h && !h.children.length) { /* spaces stay between the words, so screen readers read a normal sentence */
    var words = h.textContent.trim().split(/\s+/); h.textContent = "";
    words.forEach(function (w, i) { var s = document.createElement("span"); s.className = "word"; s.style.setProperty("--i", i); s.textContent = w; h.append(s, " "); });
  }
  /* second copy of the moving rows, so they loop without a gap; hidden from screen readers */
  document.querySelectorAll(".ticker ul, .reel__row").forEach(function (r) { [].slice.call(r.children).forEach(function (c) { var d = c.cloneNode(true); d.classList.add("copy"); d.setAttribute("aria-hidden", "true"); if (d.alt) d.alt = ""; r.appendChild(d); }); });
  /* short silent clips play only while on screen and only if motion is wanted */
  var clips = [].slice.call(document.querySelectorAll("video[data-play]")), seen = new Set();
  function clip() { clips.forEach(function (v) { if (!off && seen.has(v)) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }); }
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) seen.add(x.target); else seen.delete(x.target); }); clip(); }, { threshold: .2 }); clips.forEach(function (v) { io.observe(v); }); }
  var b = document.createElement("button"); b.type = "button"; b.className = "motion-btn";
  b.innerHTML = '<svg class="pause" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg><svg class="play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>';
  function apply() { root.classList.toggle("motion-off", off); b.setAttribute("aria-label", off ? "Show animations" : "Hide animations"); clip(); }
  b.addEventListener("click", function () { off = !off; try { localStorage.setItem(KEY, off ? "off" : "on"); } catch (err) { /* storage blocked */ } apply(); });
  document.body.appendChild(b); apply();
})();
