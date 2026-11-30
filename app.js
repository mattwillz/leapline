// ---------------- LeapLine app shell ----------------
const screen = document.getElementById('screen');
const sheetHost = document.getElementById('sheet-host');

document.getElementById('brandTitle').textContent = BRAND.name;
document.title = BRAND.name;

// Preserve browser data saved by the previous release.
for (const field of ['passes', 'points', 'claimed']) {
  const previousKey = 'velvet_' + field;
  const currentKey = 'leapline_' + field;
  const previousValue = localStorage.getItem(previousKey);

  if (previousValue !== null && localStorage.getItem(currentKey) === null) {
    localStorage.setItem(currentKey, previousValue);
  }
}

const store = {
  get passes(){ return JSON.parse(localStorage.getItem('leapline_passes') || '[]'); },
  set passes(v){ localStorage.setItem('leapline_passes', JSON.stringify(v)); },
  get points(){ const p = localStorage.getItem('leapline_points'); return p === null ? 120 : +p; },
  set points(v){ localStorage.setItem('leapline_points', Math.max(0, v)); refreshBadge(); },
  get claimed(){ return JSON.parse(localStorage.getItem('leapline_claimed') || '[]'); },
  set claimed(v){ localStorage.setItem('leapline_claimed', JSON.stringify(v)); },
};

let route = 'venues';

function setRoute(r){
  route = r;
  document.querySelectorAll('.tab').forEach(t =>
    t.classList.toggle('active', t.dataset.route === r));
  render();
}
document.querySelectorAll('.tab').forEach(t =>
  t.addEventListener('click', () => setRoute(t.dataset.route)));

function refreshBadge(){
  const b = document.getElementById('ptsBadge');
  if (b) b.textContent = store.points;
}

// ---------------- Screens ----------------
function render(){
  document.getElementById("app-topbar").hidden = route === "venues";
  const views = { venues:Venues, passes:Passes, points:Points, drops:Drops, account:Account };
  screen.innerHTML = (views[route] || Venues)();
  wire();
  refreshBadge();
  window.scrollTo(0,0);
}

function Venues(){
  return `
    <header class="newark-heading">
      <details class="city-picker">
        <summary><h1>Newark, DE</h1></summary>
        <p>Newark, DE is the only available city.</p>
      </details>
    </header>
    <img class="newark-ad" src="images/ad-placeholder.png" width="760" height="100" alt="Advertisement placeholder">
    <section class="newark-directory" aria-labelledby="events-heading">
      <div class="section-h"><h2 id="events-heading">Events</h2></div>
      <article class="card directory-card event-card">
        <div>
          <h3>Newark, DE: Hot Dog Hop Presented by Smirnoff Ice</h3>
          <time datetime="2027-02-27T22:00:00-05:00">Sat, Feb 27, 2027 at 10:00 PM EST</time>
        </div>
        <span class="artwork directory-art event-art" aria-hidden="true">🌭</span>
      </article>
    </section>
    <section class="newark-directory" aria-labelledby="venues-heading">
      <div class="section-h"><h2 id="venues-heading">Venues</h2></div>
      ${VENUES.map(venueCard).join('')}
    </section>`;
}

function venueCard(venue){
  const name = venue.directoryName || venue.name;
  return `
    <button class="card directory-card venue-card" data-more="${venue.id}" aria-label="View ${name}">
      <span class="artwork directory-art" style="background:${venue.gradient}" aria-hidden="true">${venue.artworkLabel}</span>
      <span><strong>${name}</strong><small>${venue.area}</small></span>
    </button>`;
}

function Passes(){
  const p = store.passes;
  if (!p.length){
    return `<section class="empty passes-empty">
      <div class="ticket-stack" aria-hidden="true"><span>✦</span><span>↗</span><span>◇</span></div>
      <h1>No passes yet</h1>
      <p>Browse Newark venues to see available demo passes.</p>
      <button class="btn" data-route-link="venues">Browse venues</button>
    </section>`;
  }
  return `<div class="section-h"><h2>My Passes</h2></div>` + p.map(ticket).join('');
}

function ticket(t){
  return `
  <div class="ticket">
    <span class="status ${t.used ? 'used':'valid'}">${t.used ? 'DEMO · USED':'DEMO ONLY'}</span>
    <h3>${t.label}</h3>
    <div class="sub">${t.venue} · ${t.date}</div>
    <div class="qr"><img alt="pass code" src="${qr(t.code)}"></div>
    <div class="code">${t.code}</div>
  </div>`;
}

// ---------------- Points ----------------
const EARN = [
  { id:"checkin", label:"Check in at a venue", sub:"Once per venue, per night", pts:10, icon:"📍" },
  { id:"photo",   label:"Post a photo tonight", sub:"Tag the venue", pts:15, icon:"📸" },
  { id:"invite",  label:"Invite a friend",      sub:"They install LeapLine", pts:50, icon:"✦" },
];
const REWARDS = [
  { id:"r-skip", label:"Free LineSkip", sub:"Any venue, one night", cost:150 },
  { id:"r-cover",label:"Cover waived",  sub:"Up to $10",            cost:90  },
  { id:"r-vip",  label:"VIP upgrade",   sub:"Front of line + no cover", cost:260 },
];

function Points(){
  return `
    <div class="hero" style="text-align:center">
      <p style="margin-bottom:6px">Your demo balance</p>
      <h1 style="font-size:46px">${store.points}<span style="font-size:18px;color:var(--muted)"> pts</span></h1>
      <span class="pill">Earn at every venue</span>
    </div>
    <div class="artwork rewards-art" aria-hidden="true">✧　✦　✧</div>
    <div class="section-h"><h2>Earn points</h2></div>
    ${EARN.map(e => `
      <div class="card"><div class="body" style="display:flex;align-items:center;gap:12px">
        <div class="avatar">${e.icon}</div>
        <div style="flex:1"><b>${e.label}</b><div class="where">${e.sub}</div></div>
        <button class="btn" style="flex:0 0 auto;padding:10px 14px" data-earn="${e.id}:${e.pts}">+${e.pts}</button>
      </div></div>`).join('')}
    <div class="section-h"><h2>Redeem</h2></div>
    ${REWARDS.map(r => `
      <div class="card"><div class="body" style="display:flex;align-items:center;gap:12px">
        <div style="flex:1"><b>${r.label}</b><div class="where">${r.sub}</div></div>
        <button class="btn ${store.points < r.cost ? 'secondary':''}" style="flex:0 0 auto;padding:10px 14px"
          data-redeem="${r.id}:${r.cost}" ${store.points < r.cost ? 'disabled':''}>${r.cost} pts</button>
      </div></div>`).join('')}`;
}

// ---------------- Drops ----------------
function Drops(){
  const claimed = store.claimed;
  if (!DROPS.length) return `<div class="empty"><div class="big">▦</div><p>No drops right now.</p></div>`;
  return `<header class="page-heading"><h1>Drops</h1></header>
    <p style="color:var(--muted);font-size:13px;margin:0 2px 8px">Limited releases — gone when the timer hits zero.</p>
    ${DROPS.map(d => {
      const got = claimed.includes(d.id);
      return `
      <div class="card">
        <div class="cover" style="background:${d.gradient};height:150px">
          <span class="drop-art" aria-hidden="true">✷</span>
          <span class="tag">${d.left} left</span>
          <h3>${d.title}</h3>
        </div>
        <div class="body">
          <div class="meta"><span>${d.venue}</span><span>⏳ ends ${d.ends}</span></div>
          <button class="btn ${got ? 'secondary':''}" data-drop="${d.id}" ${got ? 'disabled':''}>
            ${got ? 'Claimed ✓' : `Claim · $${d.price}`}</button>
        </div>
      </div>`;
    }).join('')}`;
}

// ---------------- Account ----------------
function Account(){
  const rows = [
    ["Payment methods","Add a card to check out faster"],
    ["Notifications","Drops, friends, and venue alerts"],
    ["Age verification","Required for 21+ venues"],
    ["Help & support","FAQs and contact"],
    ["Privacy & terms",""],
  ];
  return `
    <header class="page-heading"><h1>Account</h1></header>
    <div class="card"><div class="body" style="display:flex;align-items:center;gap:14px">
      <div class="avatar" style="width:54px;height:54px;font-size:20px">YOU</div>
      <div><b style="font-size:17px">Demo profile</b><div class="where">${store.points} points · ${store.passes.length} passes</div></div>
    </div></div>
    <div class="card"><div class="body" style="padding:0">
    ${rows.map(([t,s]) => `
      <div class="friend" style="cursor:pointer">
        <div><b>${t}</b>${s ? `<div class="where">${s}</div>`:''}</div>
        <span style="margin-left:auto;color:var(--muted)">›</span>
      </div>`).join('')}
    </div></div>
    <p style="text-align:center;color:var(--muted);font-size:12px;margin-top:18px">LeapLine · prototype build</p>`;
}

// ---------------- Interactions ----------------
function wire(){
  screen.querySelectorAll('[data-route-link]').forEach(button =>
    button.addEventListener('click', () => setRoute(button.dataset.routeLink)));
  screen.querySelectorAll('[data-more]').forEach(b =>
    b.addEventListener('click', () => openVenueSheet(b.dataset.more)));
  screen.querySelectorAll('[data-earn]').forEach(b =>
    b.addEventListener('click', () => {
      const pts = +b.dataset.earn.split(':')[1];
      store.points = store.points + pts; toast(`+${pts} points ✓`); render();
    }));
  screen.querySelectorAll('[data-redeem]').forEach(b =>
    b.addEventListener('click', () => {
      const cost = +b.dataset.redeem.split(':')[1];
      if (store.points < cost) return;
      store.points = store.points - cost; toast('Reward redeemed ✓'); render();
    }));
  screen.querySelectorAll('[data-drop]').forEach(b =>
    b.addEventListener('click', () => {
      const d = DROPS.find(x => x.id === b.dataset.drop);
      openCheckout(null, null, d);
    }));
}

function openVenueSheet(vid){
  const v = VENUES.find(x => x.id === vid);
  sheet(`
    <h3>${v.name}</h3>
    <div class="sub" style="color:var(--muted);font-size:13px;margin-bottom:10px">${v.tonight}</div>
    ${v.passes.map(p => `
      <div class="opt" data-pick="${v.id}:${p.id}">
        <div><b>${p.label}</b><small>${p.desc}</small></div>
        <div style="font-weight:800">$${p.price}</div>
      </div>`).join('')}
  `);
  sheetHost.querySelectorAll('[data-pick]').forEach(o =>
    o.addEventListener('click', () => { const [a,b]=o.dataset.pick.split(':'); closeSheet(); openCheckout(a,b); }));
}

function openCheckout(vid, pid, drop){
  let name, label, desc, price, onDone;
  if (drop){
    name = drop.venue; label = drop.title; desc = 'Limited drop'; price = drop.price;
    onDone = () => {
      issuePass({name:drop.venue}, {label:drop.title, price:drop.price});
      store.claimed = [...store.claimed, drop.id];
    };
  } else {
    const v = VENUES.find(x => x.id === vid);
    const p = v.passes.find(x => x.id === pid);
    name = v.name; label = p.label; desc = p.desc; price = p.price;
    onDone = () => issuePass(v, p);
  }
  const fee = +(price * 0.15).toFixed(2);
  const total = (price + fee).toFixed(2);
  sheet(`
    <h3>${label}</h3>
    <div class="sub" style="color:var(--muted);font-size:13px">${name} · ${desc}</div>
    <div class="price">$${total}</div>
    <div style="color:var(--muted);font-size:12px">$${price} + $${fee} service fee</div>
    <button class="btn" id="payBtn" style="margin-top:18px;width:100%">Pay $${total}</button>
    <p class="fine">
      Prototype build — this is where a real payment provider (Stripe, etc.) plugs in.
      No card is charged. In production a pass is only issued after a confirmed charge,
      and is redeemable only at venues you have a live partnership with.
    </p>
  `);
  sheetHost.querySelector('#payBtn').addEventListener('click', () => {
    onDone(); closeSheet(); setRoute('passes'); toast('Pass added ✓');
  });
}

function issuePass(v, p){
  const code = 'VLT-' + Math.random().toString(36).slice(2,6).toUpperCase()
             + '-' + Math.random().toString(36).slice(2,6).toUpperCase();
  const passes = store.passes;
  passes.unshift({
    label:p.label, venue:v.name, price:p.price, used:false, code,
    date:new Date().toLocaleDateString(undefined,{month:'short',day:'numeric'}),
  });
  store.passes = passes;
}

// ---------------- UI helpers ----------------
function sheet(html){
  sheetHost.innerHTML = `<div class="sheet-backdrop"><div class="sheet"><div class="grip"></div>${html}</div></div>`;
  sheetHost.querySelector('.sheet-backdrop')
    .addEventListener('click', e => { if (e.target.classList.contains('sheet-backdrop')) closeSheet(); });
}
function closeSheet(){ sheetHost.innerHTML = ''; }

function toast(msg){
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1600);
}

function qr(seed){
  const n = 21, cell = 6, pad = 9, size = n*cell + pad*2;
  let h = 0; for (const c of seed) h = (h*31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => (h = (h*1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  let rects = '';
  for (let y=0;y<n;y++) for (let x=0;x<n;x++){
    const finder = (x<7&&y<7)||(x>=n-7&&y<7)||(x<7&&y>=n-7);
    const on = finder ? ((x===0||x===6||y===0||y===6)||(x>=2&&x<=4&&y>=2&&y<=4)) : rnd() > .5;
    if (on) rects += `<rect x="${pad+x*cell}" y="${pad+y*cell}" width="${cell}" height="${cell}"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" fill="#fff"/><g fill="#111">${rects}</g></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

render();
