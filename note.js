// One note on its own page, for reading: the short note, then the detailed
// notes, at a comfortable width. Opened from Details in the library.
import { fmtTime, playUrl, renderNote } from './lib/pipeline.js';
import { el, detailsNodes } from './lib/view.js';

const page = document.getElementById('page');
const actions = document.getElementById('actions');
const id = new URLSearchParams(location.search).get('id');
const stored = async (key) => (await chrome.storage.local.get(key))[key] || null;

function flash(button, text) {
  const was = button.textContent;
  button.textContent = text;
  setTimeout(() => { button.textContent = was; }, 1400);
}

async function load() {
  const bm = id ? await stored(`bm:${id}`) : null;
  if (!bm || !bm.note) {
    page.replaceChildren(el('p', { class: 'empty' }, 'This note is no longer saved. ', el('a', { href: 'bookmarks.html' }, 'All notes')));
    return;
  }
  const n = bm.note;
  const points = Array.isArray(n.points) ? n.points : [];
  const whole = bm.span?.source === 'full';
  const time = whole ? 'Whole video' : `${fmtTime(bm.span.start)}–${fmtTime(bm.span.end)}`;
  document.title = `${n.title} · Earmark`;

  const details = el('div', { class: 'details' });
  const show = (d) => details.replaceChildren(...detailsNodes(d));
  const ask = async () => {
    details.replaceChildren(el('p', { class: 'meta transcript-status' }, el('span', { class: 'spinner' }), ' Writing detailed notes… about 15 seconds.'));
    const res = await chrome.runtime.sendMessage({ type: 'earmark:details', id: bm.id });
    if (res?.ok) return show(res.details);
    details.replaceChildren(el('p', { class: 'meta' }, `Could not write detailed notes. ${res?.error || ''} `, el('button', { class: 'link', onclick: ask }, 'Try again')));
  };

  const copy = el('button', { onclick: async () => {
    await navigator.clipboard.writeText(renderNote(bm, await stored(`dt:${bm.id}`)));
    flash(copy, 'Copied');
  } }, 'Copy as Markdown');
  actions.replaceChildren(copy, el('button', { onclick: () => window.print() }, 'Print'));

  // replaceChildren prints null as text, so drop the parts a note does not have.
  page.replaceChildren(...[
    el('p', { class: 'kicker' },
      el('a', { href: playUrl(bm), target: '_blank', rel: 'noopener', title: 'Open this passage on YouTube' }, `▶ ${time}`),
      ' · ', [n.speaker, bm.channel].filter(Boolean).join(', '), bm.title ? ` — ${bm.title}` : ''),
    el('h2', {}, n.title),
    points.length && n.idea ? el('p', { class: 'gist' }, n.idea) : null,
    points.length
      ? el('ul', { class: 'points' }, points.map((p) => el('li', {}, p.label ? el('strong', {}, p.label) : null, p.label ? ' ' : '', p.text)))
      : el('p', { class: 'idea' }, n.idea),
    n.quote ? el('blockquote', { class: 'quote' }, `“${n.quote}”`) : null,
    details,
  ].filter(Boolean));
  const saved = await stored(`dt:${bm.id}`);
  if (saved?.sections?.length) show(saved); else ask();
}

load();
