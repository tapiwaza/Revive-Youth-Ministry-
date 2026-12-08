/* ============================================================
   Revive Youth Ministry: shared header, footer, links and motion.
   Change links here once and every page updates.
   ============================================================ */
export const LINKS = {
  whatsapp: 'https://chat.whatsapp.com/GvnzoMci7d8Gda2K4IwF6z',
  instagram: 'https://www.instagram.com/reviveyouthministry_za',
  instagramHandle: '@reviveyouthministry_za',
  tiktok: 'https://www.tiktok.com/@reviveyouthministries',
  tiktokHandle: '@reviveyouthministries',
  meet: 'https://meet.google.com/mye-wivb-kzo'
};

export const WA_ICON = (size = 24, color = 'currentColor') =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a5 5 0 0 1-2.7-2.7l.8-1-1-2z" fill="${color}"/></svg>`;

export const STAR_PATH = 'M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z';
export const SPARK = (size, color, style = '') =>
  `<svg class="spark tw" style="${style}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="${color}"/></svg>`;

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PAGES = [
  ['index.html', 'Home'],
  ['events.html', 'Events'],
  ['watch.html', 'Watch'],
  ['initiatives.html', 'Initiatives'],
  ['adopt-a-star.html', 'Charity'],
  ['womens-day.html', "Women's page"],
  ['connect.html', 'Connect']
];

function currentPage() {
  const f = location.pathname.split('/').pop() || 'index.html';
  return f === '' ? 'index.html' : f;
}

function header() {
  const here = currentPage();
  const el = document.getElementById('site-header');
  if (!el) return;
  el.className = 'site-header';
  el.innerHTML = `<div class="wrap">
    <a class="logo" href="index.html"><img src="logo.png" alt="Revive Youth Ministry home"></a>
    <nav class="site-nav" id="site-nav" aria-label="Main">
      ${PAGES.map(([href, label]) => `<a href="${href}"${href === here ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
    </nav>
    <div class="actions">
      <a class="btn primary give" href="adopt-a-star.html">Adopt a Star</a>
      <button class="menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="site-nav">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h10" stroke="#1D1D1F" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
    </div>
  </div>`;
  const btn = document.getElementById('menu-btn');
  const nav = document.getElementById('site-nav');
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', e => {
    if (!el.contains(e.target)) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
}

function footer() {
  const el = document.getElementById('site-footer');
  if (!el) return;
  el.className = 'site-footer';
  el.innerHTML = `<div class="wrap">
    <div>
      <div class="brand"><img src="logo.png" alt=""><b>Revive Youth Ministry</b></div>
      <p style="margin-top:10px">A space where everyone belongs.</p>
      <p style="margin-top:6px">Meetings at 8 PM (CAT).</p>
    </div>
    <div><b>Join in</b><ul>
      <li><a href="${LINKS.whatsapp}" target="_blank" rel="noopener">WhatsApp community</a></li>
      <li><a href="${LINKS.meet}" target="_blank" rel="noopener">Friday Google Meet</a></li>
      <li><a href="events.html">Events calendar</a></li>
    </ul></div>
    <div><b>Follow</b><ul>
      <li><a href="${LINKS.instagram}" target="_blank" rel="noopener">Instagram</a></li>
      <li><a href="${LINKS.tiktok}" target="_blank" rel="noopener">TikTok</a></li>
    </ul></div>
    <div><b>Explore</b><ul>
      ${PAGES.slice(1).map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}
    </ul></div>
  </div>`;
}

function floatingWhatsApp() {
  if (document.querySelector('.wa-float') || document.body.dataset.noWa !== undefined) return;
  const a = document.createElement('a');
  a.className = 'wa-float';
  a.href = LINKS.whatsapp; a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', 'Join our WhatsApp community');
  a.innerHTML = WA_ICON(28, '#FFFFFF');
  document.body.appendChild(a);
}

export function reveal(root = document) {
  const els = root.querySelectorAll('.rv:not(.in)');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
  els.forEach((el, i) => { if (!el.style.animationDelay) el.style.animationDelay = (i % 4) * .08 + 's'; io.observe(el); });
}

/* Fill any element with data-link="whatsapp|instagram|tiktok|meet". */
function wireLinks() {
  document.querySelectorAll('[data-link]').forEach(a => {
    const url = LINKS[a.dataset.link];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  });
}

header();
footer();
floatingWhatsApp();
wireLinks();
reveal();
