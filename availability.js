/* Room availability from a published Google Sheet (columns: Date, Rooms free).
   Anything missing or unreadable is shown as "ask", never as available. */
(function () {
  "use strict";
  var url = window.AVAILABILITY_CSV, total = window.HOTEL.totalRooms, free = {};
  var $ = function (id) { return document.getElementById(id); };
  var months = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function toDate(s) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }

  /* Accepts 2026-12-31, 31-12-2026 or 31-Dec-2026. Slashes are rejected: day and month can be confused. */
  function readDate(t) {
    var m, y, mo, d;
    if ((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = t.match(/^(\d{1,2})[- ](\d{1,2}|[A-Za-z]{3,})[- ](\d{4})$/))) {
      d = +m[1]; y = +m[3];
      mo = /^\d/.test(m[2]) ? +m[2] : months.indexOf(m[2].slice(0, 3).toLowerCase()) + 1;
    } else return null;
    var x = new Date(y, mo - 1, d);
    return x.getMonth() === mo - 1 && x.getDate() === d ? iso(x) : null;
  }
  function parseCSV(text) {
    var out = {};
    text.split(/\r?\n/).forEach(function (line) {
      var c = line.split(",").map(function (v) { return v.replace(/^\s*"|"\s*$/g, "").trim(); });
      var date = readDate(c[0] || ""), n = c[1];
      if (!date || !/^\d+$/.test(n || "") || +n > total) return;
      out[date] = date in out ? Math.min(out[date], +n) : +n;
    });
    return out;
  }

  function strip() {
    var html = "", d = new Date();
    for (var i = 0; i < 14; i++) {
      var k = iso(d), n = free[k];
      var cls = n === undefined ? "ask" : n === 0 ? "full" : n <= 2 ? "few" : "open";
      var label = n === undefined ? "Ask" : n === 0 ? "Full" : n + " left";
      html += '<button type="button" class="day av-' + cls + '" data-date="' + k + '"><small>' +
        d.toLocaleDateString("en-IN", { weekday: "short" }) + "</small><b>" + d.getDate() + " " +
        d.toLocaleDateString("en-IN", { month: "short" }) + "</b><span>" + label + "</span></button>";
      d.setDate(d.getDate() + 1);
    }
    $("days").innerHTML = html;
  }

  /* Lowest free count across the nights of the chosen stay */
  function check() {
    var box = $("avail"), label = $("book-label"), from = $("checkin").value;
    var dayUse = $("staytype").value === "dayuse", to = $("checkout").value;
    label.textContent = "Book via WhatsApp";
    if (!from || from < iso(new Date()) || (!dayUse && to <= from)) { box.hidden = true; return; }
    var d = toDate(from), min = total, missing = false, guard = 0;
    do {
      var n = free[iso(d)];
      if (n === undefined) missing = true; else min = Math.min(min, n);
      d.setDate(d.getDate() + 1);
    } while (!dayUse && iso(d) < to && ++guard < 366);
    var want = +$("rooms").value, cls, text;
    if (min === 0) { cls = "full"; text = "Sorry, we're full on " + (dayUse ? "this date." : "at least one of these nights."); label.textContent = "Ask about other dates"; }
    else if (min < want) { cls = "few"; text = "Only " + min + (min === 1 ? " room" : " rooms") + " free for your dates."; label.textContent = "Ask on WhatsApp"; }
    else if (missing) { cls = "ask"; text = "Availability not listed yet. Please ask on WhatsApp."; label.textContent = "Ask on WhatsApp"; }
    else { cls = min <= 2 ? "few" : "open"; text = min + (min === 1 ? " room" : " rooms") + " free for your dates."; }
    box.className = "avail av-" + cls; box.textContent = text; box.hidden = false;
  }
  function render() { strip(); check(); }

  function load() {
    if (!url) return;
    fetch(url, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { free = parseCSV(t); render(); })
      .catch(function () { free = {}; render(); });
  }

  $("booking").addEventListener("input", check);
  $("booking").addEventListener("change", check);
  $("days").addEventListener("click", function (e) {
    var b = e.target.closest("[data-date]");
    if (!b) return;
    $("checkin").value = b.getAttribute("data-date");
    var next = toDate($("checkin").value); next.setDate(next.getDate() + 1); $("checkout").value = iso(next);
    $("checkin").dispatchEvent(new Event("change", { bubbles: true }));
  });
  render(); load(); setInterval(load, 300000);
})();
