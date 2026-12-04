/* =========================================================
   GLOBIRA: SITE CONFIG
   Edit this file to update contact details, globe routes
   and the availability calendar. No other code changes needed.
   ========================================================= */
window.GLOBIRA_CONFIG = {

  /* ---- Contact details (replace the placeholders) ---- */
  contact: {
    email: "info@globira.co.in",
    phone: "+91 63539 79374",
    whatsapp: "916353979374",           // country code + number, digits only
    address: "Office No. 624, Hawarh Business Park, Sector 24, Navi Mumbai, Maharashtra",
    director: "Dhrupalsinh D. Sarvaiya"           // Managing Director, shown in Contact and the footer
  },

  /* ---- Globe: India hub ---- */
  hub: { name: "India", lat: 20.6, lon: 78.9 },

  /* ---- Globe: import origins (arcs fly INTO India) ----
     Add a new origin by copying one line.            */
  imports: [
    { name: "Egypt",        product: "Valencia Orange & Citrus", lat: 26.8, lon: 30.8, color: "#ff8a1c" },
    { name: "Iran",         product: "Apple & Kiwi",    lat: 32.4,  lon: 53.7,  color: "#ff4d5e" },
    { name: "Vietnam",      product: "Dragon Fruit",    lat: 14.1,  lon: 108.3, color: "#ff3d8b" },
    { name: "South Africa", product: "Citrus & Apple",  lat: -30.6, lon: 22.9,  color: "#ffd23f" },
    { name: "Tanzania",     product: "Pulses",          lat: -6.4,  lon: 34.9,  color: "#e8c07a" },
    { name: "Ethiopia",     product: "Pulses",          lat: 9.1,   lon: 40.5,  color: "#d9a35b" },
    { name: "Myanmar",      product: "Dry Pulses",      lat: 21.9,  lon: 96.0,  color: "#c9b37e" }
  ],

  /* ---- Globe: cocopeat export lanes (arcs fly OUT of India) ----
     Set these to your real export markets.            */
  exports: [
    { name: "Europe",        lat: 52.1,  lon: 5.3 },
    { name: "Spain",         lat: 40.0,  lon: -3.7 },
    { name: "North America", lat: 37.0,  lon: -95.7 },
    { name: "East Asia",     lat: 36.0,  lon: 127.8 },
    { name: "Middle East",   lat: 24.4,  lon: 54.4 },
    { name: "Australia",     lat: -27.0, lon: 133.0 }
  ],

  /* ---- Certificates & registrations ----
     number: registration number shown on the card (empty = "On request")
     valid:  expiry date shown as "Valid until" (empty = hidden)
     file:   certificate PDF/image for the "View certificate" link (empty = hidden)
     logo:   authority logo PNG in place of the short-name seal (empty = seal).
             Use logos only as each authority allows.                          */
  certificates: {
    firm:  { number: "ABBFG5594R",                 valid: "",            file: "",                                    logo: "" },
    iec:   { number: "ABBFG5594R",                 valid: "",            file: "",                                    logo: "" },
    msme:  { number: "UDYAM-GJ-05-0056101",        valid: "",            file: "",                                    logo: "" },
    fssai: { number: "10726998000200",             valid: "21 Feb 2027", file: "assets/certs/fssai-licence.pdf",       logo: "" },
    apeda: { number: "RCMC/APEDA/11007/2024-2025", valid: "19 Sep 2029", file: "assets/certs/apeda-rcmc.pdf",          logo: "" },
    fieo:  { number: "RCMC/FIEO/13014/2025-2026",  valid: "",            file: "",                                    logo: "" },
    cdb:   { number: "RCMC/CDB/02124/2024-2025",   valid: "31 Mar 2029", file: "assets/certs/coconut-board-rcmc.pdf",  logo: "" },
    coir:  { number: "",                           valid: "",            file: "",                                    logo: "" }
  },

  /* ---- Gallery ----
     Photos live in assets/gallery/ as  name.jpg  (large, about 1400 px)  and  name-thumb.jpg  (about 560 px wide).
     cat: one or more of  citrus apples kiwi dragon pulses garlic cocopeat logistics  (space separated)
     w/h: thumbnail size in pixels (optional; keeps the grid steady while photos load)
     Video: { type: "video", src: "clip.mp4", poster: "clip-poster.jpg", cat: "cocopeat", caption: "…" }
            put the .mp4 (H.264, under ~15 MB) and a poster image in assets/gallery/                       */
  gallery: [
    { src: "citrus-egypt-cartons.jpg", cat: "citrus", caption: "Egyptian oranges, export packed", w: 560, h: 747 },
    { src: "cocopeat-container-stuffed.jpg", cat: "cocopeat logistics", caption: "Cocopeat blocks stuffed in a 40 ft container", w: 560, h: 747 },
    { src: "dragon-fruit-vietnam.jpg", cat: "dragon", caption: "Vietnamese dragon fruit", w: 560, h: 254 },
    { src: "apples-red-tissue.jpg", cat: "apples", caption: "Red apples, tissue-packed for export", w: 560, h: 420 },
    { src: "kiwi-in-hand.jpg", cat: "kiwi", caption: "Kiwi quality check", w: 560, h: 533 },
    { src: "citrus-container-loading.jpg", cat: "citrus logistics", caption: "Egyptian citrus cartons stowed in a reefer", w: 560, h: 747 },
    { src: "cocopeat-blocks.jpg", cat: "cocopeat", caption: "Shrink-wrapped cocopeat blocks", w: 560, h: 420 },
    { src: "pulses-warehouse.jpg", cat: "pulses", caption: "Pulses stacked at the origin warehouse", w: 560, h: 747 },
    { src: "garlic-crates.jpg", cat: "garlic", caption: "Garlic in field crates", w: 560, h: 420 },
    { src: "citrus-wrapped-oranges.jpg", cat: "citrus", caption: "Oranges with individually wrapped fruit", w: 560, h: 541 },
    { src: "reefer-maersk-arrival.jpg", cat: "logistics", caption: "Reefer container arriving at the cold store", w: 560, h: 784 },
    { src: "dragon-fruit-reefer-dl.jpg", cat: "dragon logistics", caption: "Dragon fruit cartons in a reefer", w: 560, h: 747 },
    { src: "citrus-mandarin-tray.jpg", cat: "citrus", caption: "Mandarins, tray-packed with liners", w: 560, h: 747 },
    { src: "cocopeat-tds-test.jpg", cat: "cocopeat", caption: "TDS check of cocopeat water", w: 560, h: 747 },
    { src: "apples-red-check.jpg", cat: "apples", caption: "Red apples, carton check", w: 560, h: 784 },
    { src: "pulses-closeup.jpg", cat: "pulses", caption: "Whole pulses, close-up", w: 560, h: 783 },
    { src: "citrus-reefer-loading-origin.jpg", cat: "citrus logistics", caption: "Citrus cartons loaded into a reefer at origin", w: 560, h: 223 },
    { src: "kiwi-crates.jpg", cat: "kiwi", caption: "Kiwi in ventilated crates", w: 560, h: 783 },
    { src: "cocopeat-bags-container.jpg", cat: "cocopeat logistics", caption: "Cocopeat in branded bags, container stuffing", w: 560, h: 783 },
    { src: "oranges-in-hand.jpg", cat: "citrus", caption: "Orange quality check", w: 560, h: 784 },
    { src: "garlic-mesh-bags.jpg", cat: "garlic", caption: "Garlic in mesh bags", w: 560, h: 784 },
    { src: "unloading-reefer-crates.jpg", cat: "kiwi logistics", caption: "Unloading crates from a reefer", w: 560, h: 784 },
    { src: "citrus-quality-check.jpg", cat: "citrus", caption: "Oranges, quality check on arrival", w: 560, h: 747 },
    { src: "dragon-fruit-reefer-cartons.jpg", cat: "dragon logistics", caption: "Dragon fruit cartons in a reefer", w: 560, h: 747 },
    { src: "mandarin-reefer-stow.jpg", cat: "citrus logistics", caption: "Mandarin cartons stowed in a reefer", w: 560, h: 747 },
    { src: "pulses-sample-hand.jpg", cat: "pulses", caption: "Sample check from the stack", w: 560, h: 747 },
    { src: "cocopeat-container-night.jpg", cat: "cocopeat logistics", caption: "Cocopeat loading, night shift", w: 560, h: 784 },
    { src: "apples-red-carton.jpg", cat: "apples", caption: "Red apples, carton check", w: 560, h: 744 },
    { src: "oranges-carton-top.jpg", cat: "citrus", caption: "Oranges, carton check", w: 560, h: 749 },
    { src: "container-cmau-blue.jpg", cat: "logistics", caption: "40 ft high-cube container at the yard", w: 560, h: 744 },
    { src: "kiwi-crate-top.jpg", cat: "kiwi", caption: "Kiwi in a ventilated crate", w: 560, h: 784 },
    { src: "citrus-reefer-arrival.jpg", cat: "citrus logistics", caption: "Citrus pallets, reefer doors open on arrival", w: 560, h: 784 },
    { src: "dragon-fruit-vietnam-2.jpg", cat: "dragon", caption: "Vietnamese dragon fruit", w: 560, h: 254 },
    { src: "cocopeat-ec-test.jpg", cat: "cocopeat", caption: "EC check of hydrated cocopeat", w: 560, h: 747 },
    { src: "citrus-pallets-truck.jpg", cat: "citrus logistics", caption: "Citrus pallets on arrival", w: 560, h: 784 },
    { src: "garlic-mesh-bags-2.jpg", cat: "garlic", caption: "Garlic in mesh bags", w: 560, h: 784 },
    { src: "unloading-cold-store-dock.jpg", cat: "logistics", caption: "Unloading at the cold-store dock", w: 560, h: 784 },
    { src: "oranges-carton-check.jpg", cat: "citrus", caption: "Oranges, carton check", w: 560, h: 747 },
    { src: "citrus-mandarin-cartons.jpg", cat: "citrus", caption: "Mandarin cartons, graded by count", w: 560, h: 747 },
    { src: "container-triton-red.jpg", cat: "logistics", caption: "40 ft high-cube container at the yard", w: 560, h: 744 },
    { src: "reefer-warehouse-dock.jpg", cat: "logistics", caption: "Reefer container at the warehouse dock", w: 560, h: 784 },
    { src: "container-cmau-night.jpg", cat: "logistics", caption: "40 ft container, night loading", w: 560, h: 784 },
    { src: "reefer-night-road.jpg", cat: "logistics", caption: "Reefer container on the road", w: 560, h: 783 },
    { src: "reefer-door-closeup.jpg", cat: "logistics", caption: "40 ft reefer container", w: 560, h: 784 },
    { src: "reefer-arku-closeup.jpg", cat: "logistics", caption: "40 ft reefer container", w: 560, h: 784 }
  ],

  /* ---- Availability calendar ----
     12 characters = Jan..Dec.  0 = none, 1 = available, 2 = peak  */
  seasons: [
    { product: "Valencia Orange", origin: "Egypt",     months: "011222100000", color: "#ff8a1c" },  // late Feb – Jul
    { product: "Navel & Mandarin", origin: "Egypt",    months: "221100000012", color: "#ffb547" },
    { product: "Apple",        origin: "Iran",         months: "111110000222", color: "#ff4d5e" },
    { product: "Kiwi",         origin: "Iran",         months: "211110000022", color: "#9bd35a" },
    { product: "Dragon Fruit", origin: "Vietnam",      months: "111122221111", color: "#ff3d8b" },
    { product: "Citrus",       origin: "South Africa", months: "000112221100", color: "#ffd23f" },
    { product: "Apple",        origin: "South Africa", months: "012221111100", color: "#ff6b6b" },
    { product: "Pulses",       origin: "Tanzania",     months: "110000122221", color: "#e8c07a" },
    { product: "Pulses",       origin: "Ethiopia",     months: "221111111122", color: "#d9a35b" },
    { product: "Dry Pulses",   origin: "Myanmar",      months: "122211111111", color: "#c9b37e" }
  ]
};
