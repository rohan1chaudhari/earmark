// Small DOM helpers shared by the library and the reading page.

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) node.setAttribute(k, v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return node;
}

// Detailed notes as nodes: "Remember", the sections with sub-points, then terms.
export function detailsNodes(d) {
  return [
    d.takeaway ? el('p', { class: 'remember' }, el('b', {}, 'Remember'), d.takeaway) : null,
    (d.sections || []).map((s) => el('section', {},
      el('h5', {}, s.heading),
      el('ul', {}, s.points.map((pt) => el('li', {}, pt.text, pt.sub.length ? el('ul', {}, pt.sub.map((x) => el('li', {}, x))) : null))))),
    d.terms?.length ? el('section', {}, el('h5', {}, 'Terms'),
      el('dl', { class: 'terms' }, d.terms.map((x) => [el('dt', {}, x.term), el('dd', {}, x.meaning)]))) : null,
  ].flat(Infinity).filter(Boolean);
}

// The reading page for one note, opened in its own tab.
export const notePageUrl = (id) => `note.html?id=${encodeURIComponent(id)}`;
