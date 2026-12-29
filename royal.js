/* Motion effects. The site works fully without this file. */
(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* Mandala behind the arch */
  var m = "";
  for (var i = 0; i < 24; i++) m += '<g transform="rotate(' + i * 15 + ')"><path d="M0-40C14-58 10-76 0-92-10-76-14-58 0-40Z"/><circle cy="-96" r="2"/></g>';
  document.querySelector(".mandala").innerHTML = m + '<circle r="40"/><circle r="30"/><circle r="72"/>';

  /* Line art on sightseeing cards */
  var art = {
    temples: "M10 56h60M18 56V36h44v20M24 36c4-18 12-22 16-30 4 8 12 12 16 30M34 56V46a6 6 0 0 1 12 0v10M40 6V1l10 3-10 3",
    water: "M8 34q8-8 16 0t16 0 16 0 16 0M8 46q8-8 16 0t16 0 16 0 16 0M28 20a12 12 0 0 1 24 0",
    nature: "M24 56V42M24 6 10 30h8L8 46h32L30 30h8ZM56 56V44M56 18 44 36h7l-9 12h28l-9-12h7Z",
    forts: "M8 56V20h6v6h6v-6h6v12h28V20h6v6h6v-6h6v36ZM33 56V46a7 7 0 0 1 14 0v10M40 32V8l14 5-14 5"
  };
  function dress() {
    $$(".place").forEach(function (c) {
      if (c.querySelector(".art")) return;
      var type = ["temples", "water", "nature", "forts"].filter(function (t) { return c.classList.contains(t); })[0];
      c.insertAdjacentHTML("afterbegin", '<div class="art" aria-hidden="true"><svg viewBox="0 0 80 60"><path d="' + art[type] + '"/></svg></div>');
    });
  }
  dress();
  new MutationObserver(dress).observe(document.getElementById("place-grid"), { childList: true });

  /* Scroll progress and active menu link */
  var bar = document.getElementById("progress"), sections = $$("main section[id]");
  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max ? scrollY / max : 0) + ")";
    var current = "";
    sections.forEach(function (s) { if (s.getBoundingClientRect().top < 140) current = "#" + s.id; });
    $$("#nav a").forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === current); });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  if (still) return;

  var embers = document.querySelector(".embers");
  for (var e = 0; e < 22; e++) {
    var d = document.createElement("i");
    d.style.cssText = "left:" + Math.random() * 100 + "%;animation-duration:" + (7 + Math.random() * 8) + "s;animation-delay:-" + Math.random() * 12 + "s";
    embers.appendChild(d);
  }

  if (!("IntersectionObserver" in window)) return;
  var seen = new IntersectionObserver(function (list) {
    list.forEach(function (x) {
      if (!x.isIntersecting) return;
      seen.unobserve(x.target); x.target.classList.add("seen");
      var n = x.target.querySelector("[data-count]");
      if (!n) return;
      var end = +n.dataset.count, pre = n.dataset.prefix || "", t0 = performance.now();
      (function tick(t) {
        var k = Math.min(Math.max((t - t0) / 1200, 0), 1);
        n.textContent = pre + Math.round(end * k).toLocaleString("en-IN");
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: 0.12 });
  $$("#room-grid .card, .stats p, .amenities li, .gallery .photo").forEach(function (el) { el.classList.add("reveal"); seen.observe(el); });

  /* Gentle 3D tilt for mouse users */
  if (matchMedia("(hover: hover)").matches) {
    document.addEventListener("pointermove", function (ev) {
      var c = ev.target.closest(".card");
      $$(".card").forEach(function (o) { if (o !== c) o.style.transform = ""; });
      if (!c) return;
      var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
      c.style.transform = "perspective(900px) rotateX(" + -y * 5 + "deg) rotateY(" + x * 5 + "deg) translateY(-6px)";
    });
  }
})();
