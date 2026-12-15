// PanelKit live demo: a working miniature of the editor. Content is kept in this browser only.
(() => {
  const { PHOTOS, FONTS, page } = window.DemoSite;
  const STORE = 'panelkit-demo-v1';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const uid = () => Math.random().toString(36).slice(2, 8);

  const DEFAULTS = {
    name: 'Greenfield School',
    headline: 'A place to grow curious minds',
    intro: 'Greenfield is a friendly day school for ages 4 to 16, with small classes, a big library and a sports field that never sits empty.',
    cta: 'Book a visit',
    photo: 'campus',
    noticeOn: true,
    notice: 'Admissions for 2027 are open. Apply before 31 January.',
    accent: '#c2412d',
    font: 'modern',
    radius: 14,
    news: [
      { id: 'n1', title: 'Sports day is on 14 February', date: '2027-02-14', tag: 'Event' },
      { id: 'n2', title: 'Year 9 win the city science fair', date: '2027-01-20', tag: 'Achievement' },
      { id: 'n3', title: 'New library opens after the holidays', date: '2027-01-08', tag: 'Notice' },
    ],
  };
  const COLORS = ['#c2412d', '#2f7d5b', '#2557d6', '#d97706', '#111827'];
  const TAGS = ['Event', 'Notice', 'Achievement', 'Admissions'];

  // ------------------------------------------------------------ state
  let st = load();
  let view = 'draft';
  function fresh() {
    return { draft: clone(DEFAULTS), published: clone(DEFAULTS), versions: [{ n: 1, at: Date.now(), data: clone(DEFAULTS) }], hint: true };
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE));
      if (s && s.draft && s.published && Array.isArray(s.versions)) return s;
    } catch { /* start fresh */ }
    return fresh();
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(st)); } catch { /* private mode: keep it in memory */ }
  }

  // Which parts of the page differ between two versions (used to count changes and to flash them).
  function diff(a, b) {
    const keys = [];
    for (const k of ['name', 'headline', 'intro', 'cta', 'photo', 'accent', 'font', 'radius']) if (a[k] !== b[k]) keys.push(k);
    if (a.noticeOn !== b.noticeOn || a.notice !== b.notice) keys.push('notice');
    const bi = new Map(b.news.map((n) => [n.id, n]));
    let listChanged = a.news.length !== b.news.length;
    a.news.forEach((n, i) => {
      const o = bi.get(n.id);
      if (!o || o.title !== n.title || o.date !== n.date || o.tag !== n.tag) keys.push(`news.${n.id}`);
      if (b.news[i]?.id !== n.id) listChanged = true;
    });
    if (listChanged && !keys.some((k) => k.startsWith('news.'))) keys.push('news');
    return keys;
  }

  // ------------------------------------------------------------ preview frame
  const frame = $('#site');
  let ready = false;
  frame.srcdoc = page();
  window.addEventListener('message', (e) => {
    if (e.source !== frame.contentWindow || !e.data) return;
    if (e.data.type === 'ready') { ready = true; paint([]); }
    if (e.data.type === 'pick') pick(e.data.key);
  });
  function paint(changed) {
    if (!ready) return;
    const flashable = changed.flatMap((k) => (k === 'accent' || k === 'font' || k === 'radius' || k === 'news' ? [] : [k === 'name' ? 'name' : k]));
    frame.contentWindow.postMessage({ type: 'render', state: view === 'draft' ? st.draft : st.published, changed: flashable, editing: view === 'draft' }, '*');
  }

  // ------------------------------------------------------------ editor: home page fields
  function fillFields() {
    $$('[data-bind]').forEach((el) => {
      const v = st.draft[el.dataset.bind];
      if (el.type === 'checkbox') el.checked = !!v; else el.value = v;
    });
    $('[data-bind="notice"]').disabled = !st.draft.noticeOn;
    $('#radius-val').textContent = `${st.draft.radius}px`;
    renderPhotos(); renderColors(); renderFonts(); renderStories();
  }
  $$('[data-bind]').forEach((el) => el.addEventListener('input', () => {
    const key = el.dataset.bind;
    st.draft[key] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.value;
    if (key === 'noticeOn') $('[data-bind="notice"]').disabled = !el.checked;
    if (key === 'radius') $('#radius-val').textContent = `${el.value}px`;
    changed([key === 'noticeOn' ? 'notice' : key]);
  }));

  function renderPhotos() {
    $('#photos').innerHTML = Object.entries(PHOTOS).map(([k, p]) =>
      `<button role="radio" aria-checked="${st.draft.photo === k}" data-photo="${k}">${p.svg}<span>${p.label}</span></button>`).join('');
  }
  $('#photos').addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo]'); if (!b) return;
    st.draft.photo = b.dataset.photo; renderPhotos(); changed(['photo']);
  });

  // ------------------------------------------------------------ editor: news
  function renderStories() {
    const list = st.draft.news;
    $('#stories').innerHTML = list.map((n, i) => `
      <li class="story" data-id="${n.id}">
        <div class="s-head"><span>Story ${i + 1}</span>
          <button data-act="up" ${i === 0 ? 'disabled' : ''} aria-label="Move up"><svg><use href="#i-up"/></svg></button>
          <button data-act="down" ${i === list.length - 1 ? 'disabled' : ''} aria-label="Move down"><svg><use href="#i-down"/></svg></button>
          <button data-act="del" aria-label="Delete story"><svg><use href="#i-x"/></svg></button>
        </div>
        <input data-f="title" aria-label="Title" maxlength="80" value="${n.title.replace(/"/g, '&quot;')}">
        <div class="s-meta">
          <input type="date" data-f="date" aria-label="Date" value="${n.date}">
          <select data-f="tag" aria-label="Label">${TAGS.map((t) => `<option ${t === n.tag ? 'selected' : ''}>${t}</option>`).join('')}</select>
        </div>
      </li>`).join('');
  }
  $('#stories').addEventListener('input', (e) => {
    const li = e.target.closest('.story'); const f = e.target.dataset.f; if (!li || !f) return;
    const n = st.draft.news.find((x) => x.id === li.dataset.id); n[f] = e.target.value;
    changed([`news.${n.id}`]);
  });
  $('#stories').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const list = st.draft.news; const i = list.findIndex((x) => x.id === b.closest('.story').dataset.id);
    if (b.dataset.act === 'del') list.splice(i, 1);
    if (b.dataset.act === 'up' && i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
    if (b.dataset.act === 'down' && i < list.length - 1) [list[i + 1], list[i]] = [list[i], list[i + 1]];
    renderStories(); changed(['news']);
  });
  $('#add-story').addEventListener('click', () => {
    const n = { id: uid(), title: 'New story', date: new Date().toISOString().slice(0, 10), tag: 'Notice' };
    st.draft.news.unshift(n); renderStories(); changed([`news.${n.id}`]);
    const input = $(`.story[data-id="${n.id}"] [data-f="title"]`); input.focus(); input.select();
  });

  // ------------------------------------------------------------ editor: look
  function renderColors() {
    const preset = COLORS.includes(st.draft.accent);
    $('#colors').innerHTML = COLORS.map((c) => `<button role="radio" aria-checked="${st.draft.accent === c}" data-color="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join('') +
      `<label title="Pick any colour" style="${preset ? '' : `background:${st.draft.accent};border-style:solid;border-color:#fff`}"><input type="color" value="${st.draft.accent}" aria-label="Pick any colour"></label>`;
  }
  $('#colors').addEventListener('click', (e) => {
    const b = e.target.closest('[data-color]'); if (!b) return;
    st.draft.accent = b.dataset.color; renderColors(); changed(['accent']);
  });
  $('#colors').addEventListener('input', (e) => {
    if (e.target.type !== 'color') return;
    st.draft.accent = e.target.value; e.target.parentElement.style.cssText = `background:${e.target.value};border-style:solid;border-color:#fff`;
    $$('#colors [data-color]').forEach((b) => b.setAttribute('aria-checked', 'false'));
    changed(['accent']);
  });
  function renderFonts() {
    $('#fonts').innerHTML = Object.entries(FONTS).map(([k, f]) =>
      `<button role="radio" aria-checked="${st.draft.font === k}" data-font="${k}"><b style="font-family:${f.css}">Aa</b><small>${f.label}</small></button>`).join('');
  }
  $('#fonts').addEventListener('click', (e) => {
    const b = e.target.closest('[data-font]'); if (!b) return;
    st.draft.font = b.dataset.font; renderFonts(); changed(['font']);
  });

  // ------------------------------------------------------------ changes, publish, versions
  const pubBtn = $('#publish');
  function changed(keys) {
    save(); updatePublish();
    if (view === 'live') setView('draft'); // editing always shows the draft
    else paint(keys);
  }
  function updatePublish() {
    const n = diff(st.draft, st.published).length;
    pubBtn.disabled = n === 0;
    pubBtn.classList.toggle('ready', n > 0);
    $('#publish-label').innerHTML = n ? `Publish <span class="count">${n}</span>` : 'Published';
    pubBtn.title = n ? `${n} unpublished change${n === 1 ? '' : 's'}  (Ctrl/⌘ + Enter)` : 'Everything is live';
  }
  function publish() {
    const keys = diff(st.draft, st.published);
    if (!keys.length) return;
    st.published = clone(st.draft);
    const n = (st.versions[0]?.n ?? 0) + 1;
    st.versions.unshift({ n, at: Date.now(), data: clone(st.draft) });
    st.versions = st.versions.slice(0, 8);
    save(); updatePublish(); renderVersions();
    setView('live', keys);
    toast(`<span class="dot"></span><span><b>Version ${n} is live</b> on greenfield-school.in</span>`);
  }
  pubBtn.addEventListener('click', publish);

  function ago(t) {
    const s = Math.round((Date.now() - t) / 1000);
    if (s < 45) return 'just now';
    const m = Math.round(s / 60); if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60); if (h < 24) return `${h} h ago`;
    return new Date(t).toLocaleDateString();
  }
  function renderVersions() {
    $('#versions').innerHTML = st.versions.map((v, i) => `
      <li><b>v${v.n}</b><span class="when">${ago(v.at)}</span>${i === 0 ? '<span class="live">Live</span>' : `<button data-v="${v.n}">Restore</button>`}</li>`).join('');
  }
  $('#versions').addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    const v = st.versions.find((x) => String(x.n) === b.dataset.v);
    const keys = diff(v.data, st.draft);
    st.draft = clone(v.data); fillFields(); save(); updatePublish();
    setView('draft', keys);
    toast(`<span><b>Version ${v.n} restored</b> into your draft. Publish to make it live.</span>`);
  });
  setInterval(renderVersions, 30_000);

  // ------------------------------------------------------------ view, device, tabs
  function setView(v, flash = []) {
    view = v;
    $$('.seg [data-view]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === v)));
    const tag = $('#mode-tag');
    tag.textContent = v === 'draft' ? 'Draft preview' : 'Live site';
    tag.classList.toggle('live', v === 'live');
    paint(flash);
  }
  $$('.seg [data-view]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.view === view) return;
    setView(b.dataset.view, diff(st.draft, st.published));
  }));
  $$('[data-device]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-device]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $('#stage').classList.toggle('phone', b.dataset.device === 'phone');
  }));
  function showTab(name) {
    $$('.d-tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== name; });
  }
  $$('.d-tabs [data-tab]').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));

  // Click on the website → jump to the field that controls it.
  function pick(key) {
    let box; let input;
    if (key.startsWith('news.')) {
      showTab('news');
      box = $(`.story[data-id="${key.slice(5)}"]`); input = box && $('[data-f="title"]', box);
    } else {
      showTab('home');
      box = $(`.f[data-key="${key}"]`); input = box && $('input:not([type=checkbox]), textarea, button', box);
    }
    if (!box) return;
    box.scrollIntoView({ block: 'center', behavior: 'smooth' });
    box.classList.add('spot'); setTimeout(() => box.classList.remove('spot'), 1600);
    if (input) { input.focus({ preventScroll: true }); if (input.select && input.tagName !== 'BUTTON') input.select(); }
    hideHint();
  }

  // ------------------------------------------------------------ misc
  let toastTimer;
  function toast(html) {
    const t = $('#toast'); t.innerHTML = html; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
  }
  function hideHint() { if (st.hint) { st.hint = false; save(); } $('#hint').hidden = true; }
  $('.hint-x').addEventListener('click', hideHint);
  if (!st.hint) $('#hint').hidden = true;

  $('#reset').addEventListener('click', () => {
    const hint = st.hint; st = fresh(); st.hint = hint; save();
    fillFields(); updatePublish(); renderVersions(); setView('draft');
    toast('<span><b>Demo reset.</b> Everything is back to the start.</span>');
  });

  document.addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey)) return;
    if (e.key.toLowerCase() === 's') { e.preventDefault(); toast('<span><b>Draft saved.</b> Drafts also save as you type.</span>'); }
    if (e.key === 'Enter') { e.preventDefault(); publish(); }
  });

  fillFields(); updatePublish(); renderVersions(); setView('draft');
})();
