/* Cookie choice. Analytics stays off until accepted; Global Privacy Control counts as "decline".
   Every choice is announced as a "site:consent" event, which analytics.js listens for. */
(function () {
  "use strict";
  var d = document, KEY = d.body.dataset.key + "-consent", BASE = d.body.dataset.base, YEAR = 365 * 864e5, gpc = navigator.globalPrivacyControl === true, root = d.documentElement, box = null, opener = null;
  function read() { try { var c = JSON.parse(localStorage.getItem(KEY)); return c && typeof c.analytics === "boolean" && Date.now() - c.at < YEAR ? c : null; } catch (err) { return null; } }
  var status = d.createElement("p"); status.className = "sr"; status.setAttribute("role", "status"); d.body.appendChild(status);
  function close() { if (!box) return; box.remove(); box = null; root.classList.remove("cc-open"); root.style.removeProperty("--cc-h"); if (opener) { opener.focus(); opener = null; } }
  function choose(yes) {
    try { localStorage.setItem(KEY, JSON.stringify({ analytics: yes, at: Date.now() })); } catch (err) { /* storage blocked */ }
    d.dispatchEvent(new CustomEvent("site:consent", { detail: { analytics: yes } })); status.textContent = yes ? "Analytics cookies accepted." : "Analytics cookies declined."; close();
  }
  function open(from) {
    if (box) { box.querySelector("button").focus(); return; }
    opener = from || null; var c = read(), now = gpc ? "Your browser asks sites not to track you, so analytics is off. " : c ? "Analytics is " + (c.analytics ? "on. " : "off. ") : "";
    box = d.createElement("section"); box.className = "cc"; box.setAttribute("aria-label", "Cookie choices");
    box.innerHTML = '<div class="cc__in"><p>' + now + 'May we use Google Analytics cookies to see which pages are useful? They stay off unless you accept, and the site works the same either way. <a href="' + BASE + '/cookies">Cookie Policy</a></p><div><button type="button" data-cc="no">' + (gpc ? "Close" : "Decline") + "</button>" + (gpc ? "" : '<button type="button" data-cc="yes">Accept</button>') + "</div></div>";
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-cc]"); if (b) choose(b.dataset.cc === "yes"); });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape" && opener) close(); });
    d.querySelector(".skip").insertAdjacentElement("afterend", box); root.classList.add("cc-open");
    new ResizeObserver(function () { if (box) root.style.setProperty("--cc-h", box.offsetHeight + "px"); }).observe(box);
    root.style.setProperty("--cc-h", box.offsetHeight + "px"); if (opener) box.querySelector("button").focus();
  }
  var li = d.createElement("li"), b = d.createElement("button"); b.type = "button"; b.className = "cc-settings"; b.textContent = "Cookie Settings";
  b.addEventListener("click", function () { open(b); }); li.appendChild(b); d.querySelector(".foot__legal").appendChild(li);
  if (!read() && !gpc) open();
})();
