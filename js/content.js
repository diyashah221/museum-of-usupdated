// Reads data/exhibits.js and builds the HTML for the exhibit panel.
// Only filled-in fields are shown; empty fields are skipped.

export const DATA = window.MUSEUM_DATA || null;

export function isBlank(v) {
  return v === undefined || v === null || String(v).trim() === '';
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Keep paths relative so the site works under a GitHub Pages repository name.
export function asset(path) {
  if (isBlank(path)) return '';
  const p = String(path).trim();
  if (/^(https?:)?\/\//i.test(p) || /^(data|blob):/i.test(p)) return p;
  return p.replace(/^(\.\/)+/, '').replace(/^\/+/, '');
}

function safeUrl(url) {
  if (isBlank(url)) return '';
  const u = String(url).trim();
  return /^https?:\/\//i.test(u) ? u : '';
}

// *italics* and clickable links; everything else escaped.
export function inline(text) {
  let html = escapeHtml(text);
  html = html.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  html = html.replace(/(^|[\s(])(https?:\/\/[^\s<]+[^\s<.,;:!?)\]])/g,
    (m, pre, url) => `${pre}<a href="${url}" target="_blank" rel="noopener">${url}</a>`);
  return html;
}

export function paragraphs(text) {
  return String(text ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    .map((p) => `<p>${inline(p)}</p>`).join('');
}

export function plainText(text) {
  return String(text ?? '').replace(/\*([^*\n]+)\*/g, '$1').replace(/\s+/g, ' ').trim();
}

export function listJoin(items) {
  const a = (items || []).filter((x) => !isBlank(x));
  if (a.length <= 1) return a.join('');
  if (a.length === 2) return `${a[0]} and ${a[1]}`;
  return `${a.slice(0, -1).join(', ')}, and ${a[a.length - 1]}`;
}

export const site = () => (DATA && DATA.site) || {};
export const sections = () => (DATA && Array.isArray(DATA.sections) ? DATA.sections : []);
export const sectionById = (id) => sections().find((s) => s.id === id) || null;
export const exhibits = () => (DATA && Array.isArray(DATA.exhibits) ? DATA.exhibits.filter(Boolean) : []);
export const exhibitsIn = (id) => exhibits().filter((e) => e.section === id);
export const exhibitTitle = (ex) => (ex && !isBlank(ex.title) ? ex.title : '');

// HTML for one exhibit (used in the pop-up panel).
export function exhibitHTML(ex) {
  const sec = sectionById(ex.section);
  const media = [];
  if (!isBlank(ex.image)) {
    media.push(`<figure class="ed-figure"><img src="${escapeHtml(asset(ex.image))}" alt="${escapeHtml(ex.imageAlt || ex.title || '')}"></figure>`);
  }
  if (!isBlank(ex.video)) {
    media.push(`<div class="ed-player"><video controls playsinline preload="metadata" src="${escapeHtml(asset(ex.video))}"></video></div>`);
  }

  const text = [];
  if (sec) text.push(`<p class="ed-eyebrow">${escapeHtml(sec.title)}</p>`);
  if (!isBlank(ex.title)) text.push(`<h2 class="ed-title">${inline(ex.title)}</h2>`);
  if (!isBlank(ex.contributor)) text.push(`<p class="ed-contributor">${escapeHtml(ex.contributor)}</p>`);
  if (!isBlank(ex.week)) text.push(`<p class="ed-week">Syllabus week: ${inline(ex.week)}</p>`);
  if (!isBlank(ex.caption)) text.push(`<div class="ed-caption">${paragraphs(ex.caption)}</div>`);
  if (!isBlank(ex.music)) {
    const link = safeUrl(ex.musicLink);
    text.push(`<div class="ed-music"><p class="ed-music-title">Music: ${inline(ex.music)}</p>
      ${isBlank(ex.musicNote) ? '' : paragraphs(ex.musicNote)}
      ${link ? `<p><a href="${escapeHtml(link)}" target="_blank" rel="noopener">Listen on YouTube ↗</a></p>` : ''}</div>`);
  }
  if (!isBlank(ex.source)) {
    const link = safeUrl(ex.sourceLink);
    const extra = link && !String(ex.source).includes(link) ? ` <a href="${escapeHtml(link)}" target="_blank" rel="noopener">Link ↗</a>` : '';
    text.push(`<p class="ed-source">Source: ${inline(ex.source)}${extra}</p>`);
  }

  return `<article class="exhibit-detail" data-exhibit="${escapeHtml(ex.id)}">
    ${media.length ? `<div class="ed-media">${media.join('')}</div>` : ''}
    <div class="ed-text">${text.join('')}</div>
  </article>`;
}

// If a photo or video file can't be loaded, remove it quietly.
export function wireMedia(root) {
  root.querySelectorAll('.ed-figure img').forEach((img) => {
    img.addEventListener('error', () => img.closest('.ed-figure').remove(), { once: true });
  });
  root.querySelectorAll('.ed-player video').forEach((v) => {
    v.addEventListener('error', () => v.closest('.ed-player').remove(), { once: true });
  });
}
