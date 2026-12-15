// PanelKit website: small interactions. The page is complete without this file.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero: type a headline in the "editor" and watch the "website" update with it.
  const typed = document.getElementById('typed');
  const site = document.getElementById('site-headline');
  const lines = ['Admissions open for 2027', 'Sports day is on 14 February', 'Fees for 2026–27 are now online', 'Welcome to Greenfield School'];
  if (typed && site && !reduce) {
    let i = 0;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const show = (text) => { typed.textContent = text; site.textContent = text; };
    const loop = async () => {
      await sleep(2200);
      for (;;) {
        const current = lines[i];
        for (let n = current.length; n >= 0; n--) { show(current.slice(0, n)); await sleep(22); }
        i = (i + 1) % lines.length;
        const next = lines[i];
        await sleep(250);
        for (let n = 1; n <= next.length; n++) { show(next.slice(0, n)); await sleep(55 + Math.random() * 45); }
        site.classList.remove('flash'); void site.offsetWidth; site.classList.add('flash');
        await sleep(2600);
      }
    };
    loop();
  }

  // Tabs: each tab list switches only its own panels.
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('.tab')];
    tabs.forEach((tab) => tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    }));
  });

  // Copy the agent prompt.
  const copyBtn = document.getElementById('copy-prompt');
  const prompt = document.getElementById('agent-prompt');
  if (copyBtn && prompt) {
    const label = copyBtn.querySelector('span');
    copyBtn.addEventListener('click', async () => {
      const text = prompt.textContent;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const r = document.createRange(); r.selectNodeContents(prompt);
        const s = getSelection(); s.removeAllRanges(); s.addRange(r);
        document.execCommand('copy');
      }
      copyBtn.classList.add('done'); label.textContent = 'Copied';
      setTimeout(() => { copyBtn.classList.remove('done'); label.textContent = 'Copy prompt'; }, 2000);
    });
  }

  // White-label preview.
  const name = document.getElementById('brand-name');
  const mini = document.getElementById('mini-dash');
  const miniName = document.getElementById('mini-name');
  if (name && mini) {
    name.addEventListener('input', () => { miniName.textContent = name.value.trim() || 'Your studio'; });
    document.querySelectorAll('.swatch').forEach((s) => s.addEventListener('click', () => {
      document.querySelectorAll('.swatch').forEach((x) => x.setAttribute('aria-pressed', String(x === s)));
      mini.style.setProperty('--accent', s.dataset.c);
    }));
  }

  // Reveal sections as they scroll in.
  const els = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
})();
