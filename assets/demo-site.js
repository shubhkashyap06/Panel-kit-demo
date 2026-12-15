// The sample client website shown in the demo's preview frame. It renders whatever content the
// editor sends it (like PanelKit's embed renders published content), and in draft view it lets you
// click any editable part to jump to its field.
window.DemoSite = (() => {
  const PHOTOS = {
    campus: { label: 'Campus', svg: `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2b8"/><stop offset="1" stop-color="#ffb48f"/></linearGradient></defs><rect width="400" height="260" fill="url(#sk)"/><circle cx="318" cy="64" r="30" fill="#fff4dc"/><rect y="214" width="400" height="46" fill="#7fb07a"/><path d="M80 120 200 62l120 58Z" fill="#9b3b2a"/><rect x="92" y="118" width="216" height="104" fill="#c8563c"/><g fill="#ffe8c4">${[0, 1, 2, 3, 4].map((c) => [0, 1].map((r) => `<rect x="${108 + c * 40}" y="${134 + r * 34}" width="20" height="22" rx="2"/>`).join('')).join('')}</g><rect x="186" y="182" width="28" height="40" rx="3" fill="#5b2318"/><circle cx="46" cy="196" r="30" fill="#4f8a5b"/><circle cx="350" cy="190" r="34" fill="#4f8a5b"/><rect x="43" y="204" width="6" height="22" fill="#5b3b25"/><rect x="347" y="200" width="6" height="26" fill="#5b3b25"/></svg>` },
    library: { label: 'Library', svg: `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="260" fill="#f3e6d3"/>${[40, 115, 190].map((y) => `<rect x="30" y="${y + 58}" width="340" height="8" fill="#8a5a3b"/>` + Array.from({ length: 17 }, (_, i) => { const h = 38 + ((i * 7) % 18); const c = ['#c8563c', '#2f6f5e', '#e0a43a', '#3c5a99', '#7a3b5e', '#d9774f'][(i + y) % 6]; return `<rect x="${36 + i * 19.5}" y="${y + 58 - h}" width="16" height="${h}" rx="2" fill="${c}"/>`; }).join('')).join('')}<rect x="0" y="250" width="400" height="10" fill="#8a5a3b"/></svg>` },
    sports: { label: 'Sports', svg: `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="260" fill="#cfe8f5"/><rect y="96" width="400" height="164" fill="#4d9a5c"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${i * 80}" y="96" width="40" height="164" fill="#5aa868"/>`).join('')}<ellipse cx="200" cy="200" rx="230" ry="80" fill="none" stroke="#e07a52" stroke-width="22"/><ellipse cx="200" cy="200" rx="230" ry="80" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 8"/><circle cx="262" cy="150" r="17" fill="#fff"/><path d="M252 140l20 20M272 140l-20 20" stroke="#222" stroke-width="2.5"/><rect x="58" y="60" width="6" height="40" fill="#fff"/><rect x="58" y="60" width="34" height="20" fill="#e0a43a"/></svg>` },
    art: { label: 'Art room', svg: `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="260" fill="#fdf1e2"/><circle cx="96" cy="92" r="58" fill="#ff8a5c" opacity=".9"/><circle cx="196" cy="150" r="70" fill="#ffc94a" opacity=".85"/><circle cx="300" cy="86" r="52" fill="#3c8f7c" opacity=".85"/><circle cx="318" cy="196" r="44" fill="#c8563c" opacity=".85"/><path d="M30 220c60-40 120 20 180-10s110-40 160 0" fill="none" stroke="#3c5a99" stroke-width="14" stroke-linecap="round"/><path d="M40 40c40 10 70-10 100 6" fill="none" stroke="#7a3b5e" stroke-width="9" stroke-linecap="round"/></svg>` },
  };

  const FONTS = {
    modern: { label: 'Modern', css: "'Inter', system-ui, sans-serif" },
    classic: { label: 'Classic', css: "'Fraunces', Georgia, serif" },
    friendly: { label: 'Friendly', css: "'Nunito', system-ui, sans-serif" },
  };

  const page = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,500;9..144,650&family=Nunito:wght@500;700;800&display=swap" rel="stylesheet">
<style>
:root{--accent:#c2412d;--font:'Inter',system-ui,sans-serif;--r:14px}
*{box-sizing:border-box}html,body{margin:0}
body{font-family:'Inter',system-ui,sans-serif;color:#1d1b18;background:#fbf8f3;-webkit-font-smoothing:antialiased}
h1,h2,h3,.logo b{font-family:var(--font)}
a{color:inherit;text-decoration:none}
.top{display:flex;align-items:center;gap:22px;padding:16px clamp(18px,5vw,56px);background:#fff;border-bottom:1px solid #eee6da;position:sticky;top:0;z-index:3}
.logo{display:flex;align-items:center;gap:10px;margin-right:auto}
.logo .mk{width:34px;height:34px;border-radius:calc(var(--r)*.6);display:grid;place-items:center;background:var(--accent);color:#fff;font:700 17px var(--font);transition:background .4s,border-radius .3s}
.logo b{font-size:18px;font-weight:650;letter-spacing:-.01em}
.top nav{display:flex;gap:20px;font-size:14px;color:#5b5750}
.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:var(--r);background:var(--accent);color:#fff;font-weight:600;font-size:15px;transition:background .4s,border-radius .3s;box-shadow:0 6px 18px -6px var(--accent)}
.btn.small{padding:8px 14px;font-size:13px;box-shadow:none}
.notice{display:flex;justify-content:center;align-items:center;gap:10px;padding:10px 18px;font-size:14px;font-weight:500;color:#fff;background:var(--accent);text-align:center;transition:background .4s}
.notice::before{content:'';width:7px;height:7px;border-radius:50%;background:#fff;opacity:.9;flex:none}
.notice[hidden]{display:none}
.hero{display:grid;grid-template-columns:1.05fr 1fr;gap:clamp(24px,4vw,56px);align-items:center;padding:clamp(28px,6vw,72px) clamp(18px,5vw,56px)}
.kick{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);transition:color .4s}
h1{margin:12px 0 0;font-size:clamp(32px,4.4vw,54px);line-height:1.05;letter-spacing:-.025em;font-weight:650}
.hero p{margin:18px 0 26px;font-size:17px;line-height:1.6;color:#4d4943;max-width:520px}
.pic{aspect-ratio:4/3;border-radius:calc(var(--r)*1.4);overflow:hidden;box-shadow:0 30px 60px -28px rgba(60,30,10,.45);transition:border-radius .3s}
.pic svg{width:100%;height:100%;display:block}
.facts{display:flex;gap:28px;margin-top:28px;font-size:13px;color:#6b665e}
.facts b{display:block;font:650 22px var(--font);color:#1d1b18}
.news{padding:10px clamp(18px,5vw,56px) 56px}
.news-head{display:flex;align-items:baseline;justify-content:space-between}
h2{margin:0;font-size:28px;letter-spacing:-.02em;font-weight:650}
.news-head a{font-size:14px;font-weight:600;color:var(--accent)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;margin-top:20px}
.card{padding:20px;border-radius:var(--r);background:#fff;border:1px solid #eee6da;display:flex;flex-direction:column;gap:10px;min-height:150px;transition:border-radius .3s}
.tag{align-self:flex-start;font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:4px 9px;border-radius:999px;color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,#fff);transition:color .4s,background .4s}
.card h3{margin:0;font-size:18px;line-height:1.3;font-weight:650}
.card time{margin-top:auto;font-size:13px;color:#7a756c}
.empty{padding:26px;border-radius:var(--r);border:1px dashed #d9d0c2;color:#7a756c;font-size:14px;text-align:center}
footer{padding:26px clamp(18px,5vw,56px);border-top:1px solid #eee6da;font-size:13px;color:#7a756c;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
footer .pk{opacity:.8}
/* editing affordances (draft view only) */
body.editing [data-k]{position:relative;cursor:pointer;outline:2px dashed transparent;outline-offset:4px;border-radius:4px;transition:outline-color .15s}
body.editing [data-k]:hover{outline-color:color-mix(in srgb,var(--accent) 70%,#fff)}
body.editing [data-k]:hover::after{content:attr(data-label);position:absolute;left:-2px;top:-30px;z-index:5;font:600 11px 'Inter',sans-serif;letter-spacing:0;text-transform:none;white-space:nowrap;color:#fff;background:#16171a;padding:4px 8px;border-radius:6px;pointer-events:none}
.flash{animation:flash 1.1s ease-out}
@keyframes flash{0%{background-color:rgba(255,107,74,.38);box-shadow:0 0 0 6px rgba(255,107,74,.38)}100%{background-color:transparent;box-shadow:0 0 0 6px transparent}}
@media (max-width:700px){.top nav{display:none}.hero{grid-template-columns:1fr}.pic{order:-1}.btn.small{display:none}}
</style></head><body class="editing">
<header class="top">
  <a class="logo" href="#" data-k="name" data-label="School name"><span class="mk" id="mk">G</span><b id="name"></b></a>
  <nav><a href="#">About</a><a href="#">Admissions</a><a href="#">News</a><a href="#">Contact</a></nav>
  <a class="btn small" href="#">Apply</a>
</header>
<div class="notice" id="notice" data-k="notice" data-label="Notice banner"></div>
<section class="hero">
  <div>
    <span class="kick">Welcome</span>
    <h1 id="headline" data-k="headline" data-label="Headline"></h1>
    <p id="intro" data-k="intro" data-label="Introduction"></p>
    <a class="btn" id="cta" href="#" data-k="cta" data-label="Button text"></a>
    <div class="facts"><div><b>1,200</b>students</div><div><b>18:1</b>student-teacher ratio</div><div><b>Since 1987</b>in the city</div></div>
  </div>
  <div class="pic" id="pic" data-k="photo" data-label="Hero picture"></div>
</section>
<section class="news">
  <div class="news-head"><h2>Latest news</h2><a href="#">All news →</a></div>
  <div class="grid" id="grid"></div>
</section>
<footer><span>© 2026 <span id="foot-name"></span></span><span class="pk">Content managed with PanelKit</span></footer>
<script>
const PHOTOS = ${JSON.stringify(Object.fromEntries(Object.entries(PHOTOS).map(([k, v]) => [k, v.svg])))};
const FONTS = ${JSON.stringify(Object.fromEntries(Object.entries(FONTS).map(([k, v]) => [k, v.css])))};
const $ = (id) => document.getElementById(id);
const fmt = (d) => { const t = new Date(d + 'T12:00:00'); return isNaN(t) ? '' : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let lastPhoto;
function render(s, changed, editing) {
  document.body.classList.toggle('editing', !!editing);
  const root = document.documentElement.style;
  root.setProperty('--accent', s.accent); root.setProperty('--font', FONTS[s.font] || FONTS.modern); root.setProperty('--r', s.radius + 'px');
  $('name').textContent = s.name; $('foot-name').textContent = s.name; $('mk').textContent = (s.name.trim()[0] || 'S').toUpperCase();
  $('headline').textContent = s.headline; $('intro').textContent = s.intro; $('cta').textContent = s.cta;
  $('notice').textContent = s.notice; $('notice').hidden = !s.noticeOn || !s.notice.trim();
  if (lastPhoto !== s.photo) { $('pic').innerHTML = PHOTOS[s.photo] || PHOTOS.campus; lastPhoto = s.photo; }
  $('grid').innerHTML = s.news.length ? s.news.map((n) => '<article class="card" data-k="news.' + n.id + '" data-label="News story"><span class="tag">' + esc(n.tag) + '</span><h3>' + esc(n.title) + '</h3><time>' + esc(fmt(n.date)) + '</time></article>').join('') : '<div class="empty">No news yet.</div>';
  document.title = s.name;
  for (const key of changed || []) {
    for (const el of document.querySelectorAll('[data-k="' + key + '"]')) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
  }
}
window.addEventListener('message', (e) => { if (e.source === parent && e.data && e.data.type === 'render') render(e.data.state, e.data.changed, e.data.editing); });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a'); if (a) e.preventDefault();
  if (!document.body.classList.contains('editing')) return;
  const el = e.target.closest('[data-k]'); if (el) parent.postMessage({ type: 'pick', key: el.dataset.k }, '*');
});
parent.postMessage({ type: 'ready' }, '*');
<\/script></body></html>`;

  return { PHOTOS, FONTS, page };
})();
