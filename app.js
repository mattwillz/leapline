// ---------------- Velvet app shell ----------------
const screen = document.getElementById('screen');
const sheetHost = document.getElementById('sheet-host');
const backBtn = document.getElementById('backBtn');

document.getElementById('brandTitle').textContent = BRAND.name;
document.title = BRAND.name;

const store = {
  get passes(){ return JSON.parse(localStorage.getItem('velvet_passes') || '[]'); },
  set passes(v){ localStorage.setItem('velvet_passes', JSON.stringify(v)); },
};

let route = 'home';

function setRoute(r){
  route = r;
  document.querySelectorAll('.tab').forEach(t =>
    t.classList.toggle('active', t.dataset.route === r));
  render();
}
document.querySelectorAll('.tab').forEach(t =>
  t.addEventListener('click', () => setRoute(t.dataset.route)));

// ---------------- Screens ----------------
function render(){
  if (route === 'home')    screen.innerHTML = Home();
  if (route === 'venues')  screen.innerHTML = Venues();
  if (route === 'passes')  screen.innerHTML = Passes();
  if (route === 'friends') screen.innerHTML = Friends();
  wire();
  window.scrollTo(0,0);
}

function Home(){
  const cards = VENUES.map(venueCard).join('');
  return `
    <div class="hero">
      <h1>${BRAND.name}</h1>
      <p>${BRAND.tagline} Tonight in Newark.</p>
      <span class="pill">${VENUES.length} venues live now</span>
    </div>
    <div class="section-h"><h2>Tonight near you</h2></div>
    ${cards}`;
}

function Venues(){
  return `<div class="section-h"><h2>All venues</h2></div>` +
    VENUES.map(venueCard).join('');
}

function venueCard(v){
  const primary = v.passes[0];
  return `
  <div class="card">
    <div class="cover" style="background:${v.gradient}">
      <span class="tag">~${v.wait} wait</span>
      <h3>${v.name}</h3>
    </div>
    <div class="body">
      <div class="meta"><span>📍 ${v.area}</span><span>★ ${v.tonight}</span></div>
      <div class="row">
        <button class="btn" data-buy="${v.id}:${primary.id}">${primary.label} · $${primary.price}</button>
        <button class="btn secondary" data-more="${v.id}">More</button>
      </div>
    </div>
  </div>`;
}

function Passes(){
  const p = store.passes;
  if (!p.length){
    return `<div class="empty"><div class="big">◈</div>
      <p>No passes yet.<br>Grab one from a venue and it'll show here.</p></div>`;
  }
  return `<div class="section-h"><h2>Your passes</h2></div>` + p.map(ticket).join('');
}

function ticket(t){
  return `
  <div class="ticket">
    <span class="status ${t.used ? 'used':'valid'}">${t.used ? 'USED':'VALID'}</span>
    <h3>${t.label}</h3>
    <div class="sub">${t.venue} · ${t.date}</div>
    <div class="qr"><img alt="pass code" src="${qr(t.code)}"></div>
    <div class="code">${t.code}</div>
  </div>`;
}

function Friends(){
  return `<div class="section-h"><h2>Friends out tonight</h2></div>
    <div class="card"><div class="body" style="padding:0">
    ${FRIENDS.map(f => `
      <div class="friend">
        <div class="avatar">${f.initials}</div>
        <div>
          <div><b>${f.name}</b></div>
          <div class="where">${f.live ? 'at ' : ''}${f.at}</div>
        </div>
        ${f.live ? '<span class="dot"></span>' : ''}
      </div>`).join('')}
    </div></div>`;
}

// ---------------- Buy flow (checkout stub) ----------------
function wire(){
  screen.querySelectorAll('[data-buy]').forEach(b =>
    b.addEventListener('click', () => {
      const [vid, pid] = b.dataset.buy.split(':');
      openCheckout(vid, pid);
    }));
  screen.querySelectorAll('[data-more]').forEach(b =>
    b.addEventListener('click', () => openVenueSheet(b.dataset.more)));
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
    o.addEventListener('click', () => {
      const [a,b] = o.dataset.pick.split(':');
      closeSheet(); openCheckout(a,b);
    }));
}

function openCheckout(vid, pid){
  const v = VENUES.find(x => x.id === vid);
  const p = v.passes.find(x => x.id === pid);
  const fee = +(p.price * 0.15).toFixed(2);
  const total = (p.price + fee).toFixed(2);
  sheet(`
    <h3>${p.label}</h3>
    <div class="sub" style="color:var(--muted);font-size:13px">${v.name} · ${p.desc}</div>
    <div class="price">$${total}</div>
    <div style="color:var(--muted);font-size:12px">$${p.price} pass + $${fee} service fee</div>

    <button class="btn" id="payBtn" style="margin-top:18px;width:100%">Pay $${total}</button>
    <p class="fine">
      Prototype build — this is where a real payment provider (Stripe, etc.) plugs in.
      No card is charged. In production a pass is only issued after a confirmed charge,
      and is redeemable only at venues you have a live partnership with.
    </p>
  `);
  sheetHost.querySelector('#payBtn').addEventListener('click', () => {
    issuePass(v, p); closeSheet(); setRoute('passes');
    toast('Pass added ✓');
  });
}

function issuePass(v, p){
  const code = 'VLT-' + Math.random().toString(36).slice(2,6).toUpperCase()
             + '-' + Math.random().toString(36).slice(2,6).toUpperCase();
  const passes = store.passes;
  passes.unshift({
    label: p.label, venue: v.name, price: p.price, used:false, code,
    date: new Date().toLocaleDateString(undefined,{month:'short',day:'numeric'}),
  });
  store.passes = passes;
}

// ---------------- UI helpers ----------------
function sheet(html){
  sheetHost.innerHTML = `<div class="sheet-backdrop"><div class="sheet">
    <div class="grip"></div>${html}</div></div>`;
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

// Tiny deterministic QR-ish code image (placeholder visual, encodes nothing real).
function qr(seed){
  const n = 21, cell = 6, pad = 9, size = n*cell + pad*2;
  let h = 0; for (const c of seed) h = (h*31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => (h = (h*1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  let rects = '';
  for (let y=0;y<n;y++) for (let x=0;x<n;x++){
    const finder = (x<7&&y<7)||(x>=n-7&&y<7)||(x<7&&y>=n-7);
    const on = finder
      ? !((x===0||x===6||y===0||y===6) ? false : (x>=2&&x<=4&&y>=2&&y<=4) ? false : true)
      : rnd() > .5;
    if (on) rects += `<rect x="${pad+x*cell}" y="${pad+y*cell}" width="${cell}" height="${cell}"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" fill="#fff"/><g fill="#111">${rects}</g></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

render();
