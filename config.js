/* =====================================================================
   EDIT THIS FILE to change photos, prices and timings.
   ===================================================================== */

/* PHOTOS: put files in the images/ folder, then paste the path between the quotes.
   Example:  HERO_BANNER_PHOTO: "images/hero.jpg",
   File names are case-sensitive on Netlify. An empty "" shows a labelled placeholder. */
window.PHOTOS = {
  HERO_BANNER_PHOTO: "",
  STANDARD_AC_ROOM_1: "",
  DELUXE_AC_ROOM_1: "",
  FAMILY_AC_ROOM_1: "",
  BATHROOM_HOT_COLD_WATER: "",
  RECEPTION_LOBBY: "",
  HOTEL_EXTERIOR: ""
};

/* PRICES in rupees. null = "rate confirmed on WhatsApp".
   Only the Standard rate has been supplied. Fill in the others when ready. */
window.HOTEL = {
  whatsapp: "917447499599",
  totalRooms: 7,
  rooms: [
    { id: "standard", name: "Standard AC Room", rate: 1300, from: true, photo: "STANDARD_AC_ROOM_1",
      text: "A comfortable, well-kept AC room for short stays, pilgrims and business travellers." },
    { id: "deluxe", name: "Deluxe AC Room", rate: null, photo: "DELUXE_AC_ROOM_1",
      text: "An upgraded AC room for guests who would like a little more comfort." },
    { id: "family", name: "Family AC Room", rate: null, photo: "FAMILY_AC_ROOM_1",
      text: "An AC room suited to families visiting Ambabai, Jyotiba and Panhala." }
  ],
  /* multiplier applies to the nightly rate. null = confirmed on WhatsApp */
  stayTypes: [
    { id: "daynight", name: "Day & Night", multiplier: 1 },
    { id: "night",    name: "Full Night",  multiplier: 1 },
    { id: "dayuse",   name: "Day Use",     multiplier: null }
  ],
  /* Optional add-ons. price = whole-trip price in rupees, or null for a quote */
  addons: [
    { id: "cabac",    name: "AC Cab",                        price: null, text: "Station pick-up, local runs or outstation trips." },
    { id: "cabnon",   name: "Non-AC Cab",                    price: null, text: "A budget option for local and nearby travel." },
    { id: "darshan",  name: "Kolhapur Darshan package",      price: null, text: "Ambabai, Bhavani Mandap, New Palace and Rankala." },
    { id: "panhala",  name: "Panhala and Jyotiba package",   price: null, text: "Hill temple and fort in one outing." },
    { id: "dajipur",  name: "Dajipur safari package",        price: null, text: "Gaur (Indian bison) country. Closed in the monsoon." }
  ]
};

/* ROOM AVAILABILITY: paste your Google Sheet "Publish to web" CSV link between the quotes.
   Steps are in AVAILABILITY-SETUP.md. Empty = the site says "Ask on WhatsApp". */
window.AVAILABILITY_CSV = "";
