// ---------- Interactive background: floating code symbols that connect and follow the mouse ----------
const cv = document.getElementById('bg'), cx = cv.getContext('2d');
const glyphs = ['{ }', ';', '#', '</>', '++', '()', '[]', '0', '1', 'int', 'def', '=>', '&&'];
const mouse = { x: -999, y: -999 };
let W, H, parts = [];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function resize() {
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  const n = Math.min(70, Math.floor(W * H / 20000));
  parts = Array.from({ length: n }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4,
    g: glyphs[Math.floor(Math.random() * glyphs.length)],
    s: 12 + Math.random() * 10, c: Math.random() < .5 ? 'a' : 'b'
  }));
}
function draw() {
  const css = getComputedStyle(document.documentElement);
  const col = { a: css.getPropertyValue('--a').trim(), b: css.getPropertyValue('--b').trim() };
  cx.clearRect(0, 0, W, H);
  for (const p of parts) {
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < 140) { p.x += dx / d * 1.6; p.y += dy / d * 1.6; }   // glyphs drift away from the cursor
    if (!reduce) { p.x += p.vx; p.y += p.vy; }
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;
  }
  for (let i = 0; i < parts.length; i++) {
    for (let j = i + 1; j < parts.length; j++) {
      const a = parts[i], b = parts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) {
        cx.globalAlpha = (1 - d / 130) * .35; cx.strokeStyle = col.a;
        cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
      }
    }
  }
  for (const p of parts) {
    cx.globalAlpha = .7; cx.fillStyle = col[p.c];
    cx.font = `${p.s}px "Courier New", monospace`; cx.fillText(p.g, p.x, p.y);
  }
  requestAnimationFrame(draw);
}
addEventListener('resize', resize);
addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
addEventListener('touchmove', e => { mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY; }, { passive: true });
resize(); draw();

// ---------- Typing effect ----------
const roles = ['Computer Engineering student', 'C and C++ programmer', 'Python and Java learner', 'future full stack developer'];
const typed = document.getElementById('typed');
let ri = 0, ci = 0, del = false;
(function type() {
  const word = roles[ri];
  typed.textContent = word.slice(0, ci);
  if (!del && ci === word.length) { del = true; return setTimeout(type, 1400); }
  if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; }
  ci += del ? -1 : 1;
  setTimeout(type, del ? 40 : 80);
})();

// ---------- Theme toggle (remembers choice) ----------
const root = document.documentElement;
try { const t = localStorage.getItem('theme'); if (t) root.dataset.theme = t; } catch (e) {}
document.getElementById('themeBtn').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
};

// ---------- Mobile menu ----------
const links = document.getElementById('links'), mb = document.getElementById('menuBtn');
mb.onclick = () => mb.setAttribute('aria-expanded', links.classList.toggle('open'));
links.addEventListener('click', e => { if (e.target.tagName === 'A') links.classList.remove('open'); });

// ---------- Skill tabs + animated bars ----------
function fillBars(panel) {
  panel.querySelectorAll('.skill').forEach(s => s.querySelector('i').style.width = s.dataset.level + '%');
}
document.querySelectorAll('.tab').forEach(t => t.onclick = () => {
  document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(x => { x.classList.remove('active'); x.querySelectorAll('i').forEach(i => i.style.width = 0); });
  t.classList.add('active');
  const p = document.getElementById(t.dataset.tab); p.classList.add('active');
  requestAnimationFrame(() => requestAnimationFrame(() => fillBars(p)));
});

// ---------- Counters + bars start when scrolled into view ----------
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  io.unobserve(en.target);
  if (en.target.id === 'skills') fillBars(document.querySelector('.panel.active'));
  en.target.querySelectorAll('[data-to]').forEach(el => {
    const to = +el.dataset.to; let n = 0;
    const id = setInterval(() => { el.textContent = ++n; if (n >= to) clearInterval(id); }, 300);
  });
}), { threshold: .3 });
document.querySelectorAll('#about, #skills').forEach(s => io.observe(s));

// ---------- Project filter ----------
document.querySelectorAll('.chip').forEach(c => c.onclick = () => {
  document.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
  c.classList.add('active');
  document.querySelectorAll('.card').forEach(card =>
    card.classList.toggle('hide', c.dataset.f !== 'all' && card.dataset.cat !== c.dataset.f));
});

// ---------- Contact form (Formspree sends the email notification) ----------
const form = document.getElementById('form'), status = document.getElementById('status');
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!form.checkValidity()) { status.textContent = 'Please fill in your name, a valid email and a message.'; return; }
  status.textContent = 'Sending...';
  try {
    const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (r.ok) { status.textContent = 'Message sent. Thank you, I will reply soon.'; form.reset(); }
    else throw new Error();
  } catch { status.textContent = 'Could not send. Please email me directly instead.'; }
});

document.getElementById('yr').textContent = new Date().getFullYear();