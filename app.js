// ---------------- LeapLine app shell ----------------
const screen = document.getElementById('screen');
const sheetHost = document.getElementById('sheet-host');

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
      <button type="button" class="city-location" data-city-toggle aria-label="Show current city"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M20 4 3.8 10.5a1 1 0 0 0 .1 1.9l6.1 1.7 1.7 6.1a1 1 0 0 0 1.9.1L20 4z"/></svg></button>
    </header>
    <img class="newark-ad" src="images/sun-cruiser-ad.webp" width="1058" height="145" alt="Sun Cruiser ad: 25% off merchandise with code GAMEDAYSC">
    <section class="newark-directory" aria-labelledby="events-heading">
      <div class="section-h"><h2 id="events-heading">Events</h2></div>
      <article class="card directory-card event-card">
        <div>
          <h3>Newark, DE: Hot Dog Hop Presented by Smirnoff Ice</h3>
          <time datetime="2027-02-27T22:00:00-05:00">Sat, Feb 27, 2027 at 10:00 PM EST</time>
        </div>
        <img class="directory-art directory-photo" src="images/hot-dog-hop.webp" alt="">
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
      <img class="directory-art directory-photo" src="images/${venue.id}.webp" alt="">
      <span><strong>${name}</strong><small>${venue.area}</small></span>
    </button>`;
}

function Passes(){
  const p = store.passes;
  if (!p.length){
    return `<section class="empty passes-empty">
      <img class="passes-art" src="images/pass-illustration.webp" width="731" height="193" alt="">
      <h1>You have no passes... yet!</h1>
      <button class="btn passes-browse" data-route-link="venues">
        Buy Another Pass
        <span>Get to the fun, faster.</span>
      </button>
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

function PointsVenueCards(){
  return VENUES.map(venue => `
    <button type="button" class="card points-venue" data-more="${venue.id}">
      <img src="images/${venue.id}.webp" width="72" height="72" alt="">
      <strong>${venue.directoryName || venue.name}</strong>
      <span aria-hidden="true">›</span>
    </button>`).join('');
}

function SamplePointsActivity(){
  const mark = '<svg viewBox="0 0 352 356"><use href="#ll-mark"/></svg>';
  const entries = [
    ['blue',mark,'Points Earned on Purchase',25],
    ['silver',mark,'Points Spent',-5440],
    ['blue','🎯','Game Milestone Hit!',122],
    ['gold','🏆','New Game Bonus',5000],
    ['blue','🎯','Game Milestone Hit!',324]
  ];
  return entries.map(([tone,icon,label,delta]) => `
    <article class="card points-activity">
      <span class="activity-icon activity-icon--${tone}" aria-hidden="true">${icon}</span>
      <div><h3>${label}</h3><p>1 mo ago</p>
        <strong class="${delta > 0 ? 'points-earned' : ''}">${delta > 0 ? '+' : ''}${delta.toLocaleString()}</strong>
      </div>
    </article>`).join('');
}

const POINTS_OFFERS = [
  [
    "doordash",
    "DoorDash",
    "Earn % 6,000 when you sign up for 1 year of FREE DashPass",
    "+6,000"
  ],
  [
    "lyft",
    "Lyft",
    "Earn % 250 for every ride with Lyft!",
    "+250",
    "per ride"
  ],
  [
    "sofi-student",
    "SoFi",
    "Earn % 65,000: Open a SoFi Student Account",
    "+65,000"
  ],
  [
    "sofi-crypto",
    "SoFi Crypto",
    "Earn % 22,500: Trade with SoFi Crypto",
    "+22,500"
  ],
  [
    "uber-eats",
    "Uber Eats",
    "Download the app and place your first order, earn % 8,000",
    "+8,000"
  ]
];

function PointsOfferCards(){
  const coin = '<svg class="offer-coin" viewBox="0 0 352 356" aria-hidden="true" focusable="false"><use href="#ll-mark"/></svg>';
  return POINTS_OFFERS.map(([id,brand,copy,value,suffix]) => `
    <article class="card points-offer partner-offer">
      <img class="partner-art" src="images/offer-${id}.webp" alt="${brand}">
      <div class="body">
        <p>${copy.replace('%',coin)}</p>
        <div class="partner-value">${value} ${coin}${suffix ? ` <span>${suffix}</span>` : ''}</div>
      </div>
    </article>`).join('');
}

function Points(){
  return `
    <div class="points-switch" aria-label="Points information">
      <button type="button" data-points-view="overview" aria-pressed="true">Points</button>
      <button type="button" data-points-view="faq" aria-pressed="false">FAQ</button>
    </div>
    <div data-points-panel="overview">
      <div class="points-balance">
        <span class="points-coin" aria-hidden="true"><svg viewBox="0 0 352 356" aria-hidden="true" focusable="false"><use href="#ll-mark"/></svg></span>
        <h1 aria-label="Demo points balance: ${store.points.toLocaleString()}">${store.points.toLocaleString()}</h1>
      </div>
      <section class="points-feature">
        <video class="points-video" autoplay muted playsinline preload="metadata" aria-label="LineLeap Points reference video">
          <source src="images/points-preview.mp4" type="video/mp4">
        </video>
        <div class="points-video-overlay">
          <div class="points-video-controls">
            <button type="button" data-video-play aria-label="Play video"><svg data-video-icon="play" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 5 12 7-12 7z"/></svg><svg data-video-icon="pause" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="5" height="18" rx="1"/><rect x="14" y="3" width="5" height="18" rx="1"/></svg></button>
            <button type="button" data-video-mute aria-label="Unmute video"><svg data-video-icon="muted" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/></svg><svg data-video-icon="sound" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m2-11a10 10 0 0 1 0 14"/></svg></button>
          </div>
          <h2>Play games. Earn points.<br>Get <em>FREE</em> LineSkips &amp; Cover.</h2>
        </div>
      </section>
      <a class="btn points-action" href="#earn-points">Play Now
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></a>
      <div class="section-h"><h2 id="earn-points">Earn more points 🤑</h2></div>
      <p class="points-sample-label">Sample partner offers · preview only</p>
      <div class="points-offers">${PointsOfferCards()}</div>
      <details class="points-demo-rewards">
        <summary>Try demo earning</summary>
        <div class="points-offers">
        ${EARN.map(offer => `
          <article class="card points-offer">
            <div class="offer-art"><span aria-hidden="true">${offer.icon}</span><small>Demo offer</small></div>
            <div class="body">
              <h3>${offer.label}</h3><p>${offer.sub}</p>
              <button type="button" class="btn" data-earn="${offer.id}:${offer.pts}">+${offer.pts} demo points</button>
            </div>
          </article>`).join('')}
      </div>
      </details>
      <div class="section-h"><h2>Use your points 🔥</h2></div>
      <p class="points-location"><svg class="points-pin" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M12 1.5a7 7 0 0 0-7 7c0 4.5 7 14 7 14s7-9.5 7-14a7 7 0 0 0-7-7Zm0 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z"/></svg> Newark, DE</p>
      ${PointsVenueCards()}
      <details class="points-demo-rewards">
        <summary>Explore demo rewards</summary>
      ${REWARDS.map(reward => `
        <div class="card"><div class="body reward-row">
          <div><h3>${reward.label}</h3><div class="where">${reward.sub}</div></div>
          <button type="button" class="btn secondary" data-redeem="${reward.id}:${reward.cost}"
            ${store.points < reward.cost ? 'disabled' : ''}>${reward.cost} pts</button>
        </div></div>`).join('')}
      </details>
      <div class="section-h"><h2>Your recent activity 🚀</h2></div>
      <p class="points-sample-label">Sample activity</p>
      ${SamplePointsActivity()}
    </div>
    <section class="card points-faq" data-points-panel="faq" hidden>
      <h1>Points FAQ</h1>
      <details><summary>How do I earn points?</summary><p>Use the earn buttons to try out the demo balance.</p></details>
      <details><summary>Where can I use points?</summary><p>Demo rewards can be explored on the Points screen.</p></details>
    </section>`;
}

function FeaturedDrop(){
  const release = new Date('2026-12-09T14:00:00-05:00');
  const days = Math.ceil((release.getTime() - Date.now()) / 86400000);
  const countdown = days > 0 ? `In ${days} ${days === 1 ? 'day' : 'days'}` : 'Release date reached';
  return `
    <article class="card featured-drop">
      <div class="featured-poster">
        <img src="images/hot-dog-hop.webp" width="360" height="360" alt="">
        <span>${countdown}</span>
      </div>
      <div class="body">
        <h2>Newark, DE: Hot Dog Hop Presented by Smirnoff Ice</h2>
        <p>University of Delaware Hot Dog Hop · Sat, Feb 27, 2027</p>
        <p>Tickets drop <time datetime="2026-12-09T14:00:00-05:00">Wed, Dec 9 at 2:00 PM EST</time></p>
      </div>
    </article>`;
}

// ---------------- Drops ----------------
function Drops(){
  const claimed = store.claimed;
  if (!DROPS.length) return `<div class="empty"><div class="big">▦</div><p>No drops right now.</p></div>`;
  return `<header class="drops-heading"><h1><svg class="drops-logo" viewBox="0 0 352 356" aria-hidden="true" focusable="false"><use href="#ll-mark"/></svg>Drops</h1><span>in Newark</span></header>
    ${FeaturedDrop()}
    <div class="section-h"><h2>Demo offers</h2></div>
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
    ['▤','LeapLine Credit','$0.00 demo credit'],
    ['▱','Payment Methods','Sample settings'],
    ['▣','Order History',`${store.passes.length} demo passes`],
    ['◇','Notifications','Demo alerts'],
    ['✓','Age verification','Required for 21+ venues'],
    ['?','Help & support','Demo account information'],
    ['§','Privacy & terms','']
  ];
  return `
    <header class="page-heading account-heading"><h1>Account</h1></header>
    <article class="card account-profile">
      <div class="avatar" aria-hidden="true">YOU</div>
      <div><h2>Demo profile</h2><p>${store.points.toLocaleString()} points · ${store.passes.length} passes</p></div>
    </article>
    <article class="card account-status">
      <span class="account-status-label">Sample status</span>
      <h2>Student status</h2><p>Student verification preview</p>
    </article>
    <section class="account-promo">
      <h2>Explore Newark nightlife</h2><p>Find events and venues near the University of Delaware.</p>
      <button type="button" class="btn" data-route-link="venues">Browse venues</button>
    </section>
    <button type="button" class="card account-share" data-share>Share LeapLine with friends <span aria-hidden="true">↑</span></button>
    <ul class="account-rows">
      ${rows.map(([icon,label,detail]) => `<li><span aria-hidden="true">${icon}</span><div>${label}${detail ? `<small>${detail}</small>` : ''}</div></li>`).join('')}
    </ul>
    <p class="account-footer">LeapLine · prototype build</p>`;
}

function wirePointsVideo(){
  const video = screen.querySelector('.points-video');
  if (!video) return;
  const playback = screen.querySelector('[data-video-play]');
  const audio = screen.querySelector('[data-video-mute]');
  const sync = () => {
    const playing = !video.paused && !video.ended;
    playback.dataset.playing = String(playing);
    playback.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    audio.dataset.muted = String(video.muted);
    audio.setAttribute('aria-label', video.muted ? 'Unmute video' : 'Mute video');
  };
  playback.addEventListener('click', () => {
    if (video.paused || video.ended) video.play().catch(() => toast('Video could not play'));
    else video.pause();
  });
  audio.addEventListener('click', () => { video.muted = !video.muted; sync(); });
  for (const event of ['play','pause','ended','volumechange']) video.addEventListener(event, sync);
  sync();
}

function wireOverview(){
  wirePointsVideo();
  screen.querySelectorAll('[data-points-view]').forEach(button =>
    button.addEventListener('click', () => {
      const panel = button.dataset.pointsView;
      if (panel === 'faq') screen.querySelector('.points-video')?.pause();
      screen.querySelectorAll('[data-points-view]').forEach(option =>
        option.setAttribute('aria-pressed', String(option === button)));
      screen.querySelectorAll('[data-points-panel]').forEach(section =>
        section.hidden = section.dataset.pointsPanel !== panel);
    }));
  screen.querySelector('[data-city-toggle]')?.addEventListener('click', () =>
    screen.querySelector('.city-picker summary').click());
  screen.querySelector('[data-share]')?.addEventListener('click', async () => {
    const url = new URL(location.pathname, location.origin).href;
    try {
      if (navigator.share) await navigator.share({title:'LeapLine',url});
      else {
        await navigator.clipboard.writeText(url);
        toast('Link copied');
      }
    } catch (error) {
      if (error.name !== 'AbortError') toast('Could not share the link');
    }
  });
}

// ---------------- Interactions ----------------
function wire(){
  wireOverview();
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
