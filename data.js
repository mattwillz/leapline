// ------- LeapLine demo data -------
// Edit BRAND to rename the whole app.
window.BRAND = {
  name: "LeapLine",
  tagline: "Skip the rope.",
};

// Demo venues (University of Delaware / Newark, DE).
// These are placeholders for a prototype — a real launch needs a signed
// partnership with each venue before any pass can be honored at the door.
window.VENUES = [
  {
    id: "deer-park",
    artworkLabel: "DP",
    name: "Deer Park Tavern",
    area: "108 W Main St, Newark",
    gradient: "linear-gradient(135deg,#163953,#305978)",
    tonight: "Live band · 10pm",
    wait: "25 min",
    passes: [
      { id:"skip", label:"LineSkip", desc:"Walk past the line, all night", price:12 },
      { id:"cover", label:"Cover", desc:"Prepaid entry", price:8 },
    ],
  },
  {
    id: "klondike",
    artworkLabel: "KK",
    name: "Klondike Kate's",
    directoryName: "Klondike Kate's Restaurant &amp; Saloon",
    area: "158 E Main St, Newark",
    gradient: "linear-gradient(135deg,#123847,#25616c)",
    tonight: "DJ set · 11pm",
    wait: "40 min",
    passes: [
      { id:"skip", label:"LineSkip", desc:"Skip the wait", price:15 },
      { id:"vip", label:"VIP entry", desc:"LineSkip + no cover", price:25 },
    ],
  },
  {
    id: "grotto",
    artworkLabel: "GP",
    name: "Grotto Pizza",
    area: "45 E Main St, Newark",
    gradient: "linear-gradient(135deg,#172c52,#344b7a)",
    tonight: "Trivia night · 9pm",
    wait: "10 min",
    passes: [
      { id:"skip", label:"LineSkip", desc:"Front of the line", price:10 },
      { id:"table", label:"Reserved booth", desc:"Seats up to 6", price:40 },
    ],
  },
];

// Limited-time "Drops" — scarce passes/offers with a countdown.
window.DROPS = [
  { id:"d1", title:"$5 LineSkip", venue:"Klondike Kate's", price:5, left:14, ends:"11:00pm",
    gradient:"linear-gradient(135deg,#123847,#25616c)" },
  { id:"d2", title:"Free booth (early)", venue:"Grotto Pizza", price:0, left:3, ends:"10:00pm",
    gradient:"linear-gradient(135deg,#172c52,#344b7a)" },
  { id:"d3", title:"VIP 2-for-1", venue:"Deer Park Tavern", price:20, left:8, ends:"midnight",
    gradient:"linear-gradient(135deg,#163953,#305978)" },
];

window.FRIENDS = [
  { name:"Maya R.", at:"Klondike Kate's", initials:"MR", live:true },
  { name:"Jordan P.", at:"Deer Park Tavern", initials:"JP", live:true },
  { name:"Sam L.", at:"heading out soon", initials:"SL", live:false },
  { name:"Priya N.", at:"Grotto Pizza", initials:"PN", live:true },
];
