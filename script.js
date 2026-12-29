(function () {
  "use strict";
  var H = window.HOTEL, P = window.PHOTOS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var inr = function (n) { return "₹" + n.toLocaleString("en-IN"); };
  var wa = function (msg) { return "https://wa.me/" + H.whatsapp + "?text=" + encodeURIComponent(msg); };
  function icon(n) {
    return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (window.ICONS[n] || "") + "</svg>";
  }

  /* Rooms */
  $("#room-grid").innerHTML = H.rooms.map(function (r) {
    var price = r.rate === null ? "<strong>Ask for rate</strong>" :
      (r.from ? "<small>from</small> " : "") + "<strong>" + inr(r.rate) + "</strong> <small>/ night</small>";
    return '<article class="card"><div class="photo r43" data-photo="' + r.photo + '" data-alt="' + r.name + ' at Hotel Kolhapur Tourism"></div>' +
      '<div class="card-body"><h3>' + r.name + "</h3><p>" + r.text + '</p><p class="price">' + price + "</p>" +
      '<button type="button" class="btn line" data-room="' + r.id + '">Choose this room</button></div></article>';
  }).join("");

  /* Photos */
  $$(".photo").forEach(function (box) {
    var key = box.getAttribute("data-photo"), alt = box.getAttribute("data-alt");
    function placeholder() {
      box.innerHTML = "<span>[" + key + "]</span>";
      box.setAttribute("role", "img"); box.setAttribute("aria-label", alt);
    }
    if (!P[key]) return placeholder();
    var img = new Image();
    img.alt = alt; img.onerror = placeholder;
    if (key !== "HERO_BANNER_PHOTO") img.loading = "lazy";
    img.src = P[key]; box.appendChild(img);
  });

  /* Booking calculator */
  var form = $("#booking"), inDate = $("#checkin"), outDate = $("#checkout");
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function parse(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function pretty(s) { return parse(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }

  $("#roomtype").innerHTML = H.rooms.map(function (r) { return '<option value="' + r.id + '">' + r.name + "</option>"; }).join("");
  $("#staytype").innerHTML = H.stayTypes.map(function (s) { return '<option value="' + s.id + '">' + s.name + "</option>"; }).join("");
  var nRooms = "";
  for (var i = 1; i <= H.totalRooms; i++) nRooms += "<option>" + i + "</option>";
  $("#rooms").innerHTML = nRooms;
  $("#addon-list").innerHTML = H.addons.map(function (a) {
    return '<label class="addon"><input type="checkbox" name="addon" value="' + a.id + '"><span><b>' + a.name + "</b><small>" + a.text +
      "</small><em>" + (a.price === null ? "Quoted on WhatsApp" : inr(a.price)) + "</em></span></label>";
  }).join("");

  var today = iso(new Date());
  inDate.min = today; inDate.value = today; outDate.value = addDays(today, 1);

  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }

  function state() {
    var room = find(H.rooms, $("#roomtype").value), stay = find(H.stayTypes, $("#staytype").value);
    var dayUse = stay.id === "dayuse";
    var s = {
      room: room, stay: stay, dayUse: dayUse,
      rooms: +$("#rooms").value, guests: Math.floor(+$("#guests").value),
      addons: $$('input[name="addon"]:checked').map(function (c) { return find(H.addons, c.value); }),
      error: "", nights: 0, roomTotal: null, addonTotal: 0, quote: false
    };
    if (!inDate.value) s.error = "Please choose a check-in date.";
    else if (inDate.value < today) s.error = "Check-in cannot be in the past.";
    else if (!dayUse && !outDate.value) s.error = "Please choose a check-out date.";
    else if (!dayUse && outDate.value <= inDate.value) s.error = "Check-out must be after check-in.";
    else if (!(s.guests >= 1)) s.error = "Please enter the number of guests.";
    if (s.error) return s;
    s.nights = dayUse ? 0 : Math.round((parse(outDate.value) - parse(inDate.value)) / 864e5);
    if (room.rate !== null && stay.multiplier !== null) s.roomTotal = room.rate * stay.multiplier * (dayUse ? 1 : s.nights) * s.rooms;
    s.addons.forEach(function (a) { if (a.price === null) s.quote = true; else s.addonTotal += a.price; });
    return s;
  }

  function monsoon(s) {
    if (!s.addons.some(function (a) { return a.id === "dajipur"; })) return false;
    var m = parse(inDate.value).getMonth();
    return m >= 5 && m <= 9;
  }

  function message(s) {
    var lines = ["Hello Hotel Kolhapur Tourism, I would like to check availability.", "",
      "Room: " + s.room.name, "Stay type: " + s.stay.name,
      (s.dayUse ? "Date: " : "Check-in: ") + pretty(inDate.value)];
    if (!s.dayUse) lines.push("Check-out: " + pretty(outDate.value), "Nights: " + s.nights);
    lines.push("Rooms: " + s.rooms, "Guests: " + s.guests);
    if (s.addons.length) lines.push("Add-ons: " + s.addons.map(function (a) { return a.name; }).join(", "));
    lines.push("", s.roomTotal === null ? "Room total: please quote" :
      "Estimated room total: " + inr(s.roomTotal) + (s.room.from ? " (starting rate)" : ""));
    if (s.addonTotal) lines.push("Listed add-ons: " + inr(s.addonTotal));
    if (s.quote) lines.push("Please quote the add-on charges.");
    lines.push("Please confirm availability and the final amount.");
    return lines.join("\n");
  }

  function update() {
    var dayUse = $("#staytype").value === "dayuse";
    $("#checkout-wrap").hidden = dayUse;
    if (inDate.value) {
      outDate.min = addDays(inDate.value, 1);
      if (!outDate.value || outDate.value <= inDate.value) outDate.value = outDate.min;
    }
    var s = state(), total = $("#total"), detail = $("#detail"), book = $("#book");
    if (s.error) {
      total.textContent = "—"; detail.textContent = s.error;
      book.removeAttribute("href"); book.setAttribute("aria-disabled", "true");
      return;
    }
    var sum = (s.roomTotal || 0) + s.addonTotal;
    total.textContent = s.roomTotal === null ? "Rate on request" : inr(sum);
    var bits = [];
    if (s.roomTotal !== null) bits.push(inr(s.room.rate) + " × " + s.nights + (s.nights === 1 ? " night" : " nights") + " × " + s.rooms + (s.rooms === 1 ? " room" : " rooms"));
    else bits.push("We will confirm the " + s.room.name + " " + s.stay.name + " rate on WhatsApp.");
    if (s.quote) bits.push("Add-ons are quoted separately.");
    if (monsoon(s)) bits.push("Note: Dajipur is usually closed June to October.");
    detail.textContent = bits.join(" ");
    book.href = wa(message(s)); book.removeAttribute("aria-disabled");
  }
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-room]");
    if (!b) return;
    $("#roomtype").value = b.getAttribute("data-room"); update();
    $("#book-section").scrollIntoView({ behavior: "smooth" });
  });
  var toggle = $("#addon-toggle");
  toggle.addEventListener("click", function () {
    var open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    $("#addon-list").hidden = !open;
  });
  update();

  /* Sightseeing: [category, name, km, time, description, note, package id] */
  var places = [
    ["temples", "Shri Mahalaxmi (Ambabai) Temple", 3, "10–20 min", "Kolhapur's best-known shrine and one of the revered Shakti Peethas.", "VIP darshan assistance subject to temple rules on the day.", "darshan"],
    ["temples", "Jyotiba Temple", 20, "40–50 min", "Hilltop temple with wide views, easily paired with Panhala.", "", "panhala"],
    ["temples", "Narsobawadi", 48, "1¼–1½ hr", "Dattatreya pilgrimage town at the meeting of the Krishna and Panchganga rivers.", "Riverside areas can flood in the monsoon.", "cabac"],
    ["temples", "Kopeshwar Temple, Khidrapur", 60, "1½–2 hr", "Ancient Shiva temple famous for its stone carving.", "", "cabac"],
    ["water", "Rankala Lake", 4, "15–20 min", "Lakeside promenade, lovely in the evening with local snacks.", "", "darshan"],
    ["water", "Radhanagari Dam", 50, "1¼–1½ hr", "Historic dam on the Bhogawati, begun under Shahu Maharaj.", "", "cabac"],
    ["nature", "Dajipur Wildlife Sanctuary", 80, "2–2½ hr", "Western Ghats forest known for the gaur, or Indian bison. Sightings are not guaranteed.", "Usually closed June to October. Check the day's entry rules.", "dajipur"],
    ["nature", "Amba Ghat", 65, "1½–2 hr", "Sahyadri mountain pass with valley viewpoints.", "", "cabac"],
    ["nature", "Siddhagiri Museum (Kaneri Math)", 14, "30–40 min", "Life-size sculptures showing traditional village life.", "", "cabac"],
    ["forts", "Panhala Fort", 22, "45 min–1 hr", "Great Maratha hill fort, part of a UNESCO World Heritage listing.", "", "panhala"],
    ["forts", "Vishalgad Fort", 80, "2–2½ hr", "Forest-ringed fort linked to Shivaji Maharaj's escape from Panhala.", "Access restrictions have applied since 2024. Confirm before you plan.", "cabac"],
    ["forts", "Bhavani Mandap", 3, "10–20 min", "Royal-era courtyard hall close to Ambabai Temple.", "", "darshan"],
    ["forts", "New Palace Museum", 3, "10–20 min", "Palace museum of the Chhatrapati family's collections.", "", "darshan"]
  ];
  var labels = { temples: "Temple", water: "Dam or lake", nature: "Nature", forts: "Fort or heritage" };
  function showPlaces(f) {
    $("#place-grid").innerHTML = places.filter(function (p) { return f === "all" || p[0] === f; }).map(function (p) {
      var pkg = find(H.addons, p[6]);
      return '<article class="card place ' + p[0] + '"><div class="card-body"><p class="tag">' + labels[p[0]] + "</p><h3>" + p[1] + "</h3>" +
        '<p class="dist">' + icon("navigation") + " About " + p[2] + " km · " + p[3] + "</p><p>" + p[4] + "</p>" +
        (p[5] ? '<p class="note">' + p[5] + "</p>" : "") +
        '<button type="button" class="btn line" data-addon="' + pkg.id + '">' + icon("plus") + " Add " + pkg.name + "</button></div></article>";
    }).join("");
  }
  $$(".tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".tabs button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      showPlaces(b.getAttribute("data-filter"));
    });
  });
  showPlaces("all");
  $("#place-grid").addEventListener("click", function (e) {
    var b = e.target.closest("[data-addon]");
    if (!b) return;
    $('input[value="' + b.getAttribute("data-addon") + '"]').checked = true;
    toggle.setAttribute("aria-expanded", "true"); $("#addon-list").hidden = false; update();
    $("#addons").scrollIntoView({ behavior: "smooth" });
  });

  /* Icons, WhatsApp links, mobile menu */
  $$("[data-icon]").forEach(function (el) { el.insertAdjacentHTML("afterbegin", icon(el.getAttribute("data-icon"))); });
  $$("[data-wa]").forEach(function (a) { a.href = wa(a.getAttribute("data-wa")); });
  var menu = $("#menu"), nav = $("#nav");
  function setMenu(o) { nav.classList.toggle("open", o); menu.setAttribute("aria-expanded", String(o)); }
  menu.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  $("#year").textContent = new Date().getFullYear();
})();
