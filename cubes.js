// The homepage cubes: an isometric plane partition, one cube per item in data.js.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const S = 50, COS = Math.cos(Math.PI / 6), SIN = 0.5;
  const stacks = window.STACKS;
  const height = {};
  stacks.forEach(s => { height[`${s.i},${s.j}`] = s.cubes.length; });
  const CX = (Math.max(...stacks.map(s => s.i)) + 1) / 2;
  const CY = (Math.max(...stacks.map(s => s.j)) + 1) / 2;
  const maxH = Math.max(...stacks.map(s => s.cubes.length));

  // Oldest at the bottom, newest on top.
  const cubes = stacks.flatMap(stack => stack.cubes.map((cube, n) => ({ cube, stack, i: stack.i, j: stack.j, k: stack.cubes.length - 1 - n })));
  const byDate = cubes.filter(c => c.cube.date).sort((a, b) => a.cube.date.localeCompare(b.cube.date));

  const FACES = [
    { n: [1, 0, 0],  shade: 0.82, v: [[1,0,0],[1,1,0],[1,1,1],[1,0,1]] },
    { n: [-1, 0, 0], shade: 0.82, v: [[0,0,0],[0,1,0],[0,1,1],[0,0,1]] },
    { n: [0, 1, 0],  shade: 0.64, v: [[0,1,0],[1,1,0],[1,1,1],[0,1,1]] },
    { n: [0, -1, 0], shade: 0.64, v: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]] },
    { n: [0, 0, 1],  shade: 1,    v: [[0,0,1],[1,0,1],[1,1,1],[0,1,1]] },
  ];

  const svg = document.getElementById('cubes');
  const caption = document.getElementById('caption');
  const legend = document.getElementById('legend');
  let theta = 0, current = null, pinned = false, litStack = null;

  const turn = ([x, y, z]) => {
    const c = Math.cos(theta), s = Math.sin(theta);
    return [x * c - y * s, x * s + y * c, z];
  };
  const place = ([x, y, z]) => turn([x - CX, y - CY, z]);
  const project = p => { const [x, y, z] = place(p); return `${(x - y) * S * COS},${(x + y) * S * SIN - z * S}`; };
  const shade = (hex, f) => `rgb(${[1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * f)).join(',')})`;
  const facing = f => { const [x, y, z] = turn(f.n); return x + y + z > 0.01; };
  const covered = (c, f) => { const k = c.k + f.n[2]; return k < (height[`${c.i + f.n[0]},${c.j + f.n[1]}`] || 0); };
  const el = (name, attrs, parent) => {
    const e = document.createElementNS(NS, name);
    for (const a in attrs) e.setAttribute(a, attrs[a]);
    return parent.appendChild(e);
  };
  const face = (c, f, parent, attrs) => el('polygon', { points: f.v.map(v => project([c.i + v[0], c.j + v[1], c.k + v[2]])).join(' '), ...attrs }, parent);

  // Fixed frame big enough for any rotation, so nothing shifts while turning.
  const r = Math.hypot(CX, CY) * Math.SQRT2;
  const w = r * S * COS, d = r * S * SIN, pad = 8;
  svg.setAttribute('viewBox', [-w - pad, -d - maxH * S - pad, 2 * (w + pad), 2 * (d + pad) + maxH * S].join(' '));

  function render() {
    svg.replaceChildren();
    const depth = c => { const [x, y] = place([c.i + 0.5, c.j + 0.5, 0]); return x + y; };
    [...cubes].sort((a, b) => depth(a) - depth(b) || a.k - b.k).forEach(c => {
      const faces = FACES.filter(f => facing(f) && !covered(c, f));
      if (!faces.length) return;
      const g = el('g', { class: 'cube' + (litStack && litStack !== c.stack ? ' off' : ''), 'data-id': c.cube.id, style: `--k:${c.k}` }, svg);
      faces.forEach(f => face(c, f, g, { fill: shade(c.stack.color, f.shade) }));
    });
    drawOutline();
  }

  // Drawn on top of everything, so a buried cube still shows where it is.
  function drawOutline() {
    svg.querySelector('.outline')?.remove();
    if (!current) return;
    const g = el('g', { class: 'outline' }, svg);
    FACES.filter(facing).forEach(f => face(current, f, g));
  }

  function select(id, pin = false) {
    if (pin) pinned = true;
    if (current?.cube.id === id) return;
    current = cubes.find(c => c.cube.id === id);
    const { title, href, subtitle, body, date } = current.cube;
    caption.innerHTML = `<strong>${href ? `<a href="${href}">${title}</a>` : title}</strong> <span class="soft">${current.stack.label}${date ? ', ' + formatDate(date) : ''}</span>${body || subtitle ? `<p>${body || subtitle}</p>` : ''}`;
    drawOutline();
  }

  // Hover previews a cube. Clicking opens it, or pins it if it has no link; clicking empty space unpins.
  svg.addEventListener('pointerover', e => {
    const g = e.target.closest('.cube');
    if (g && !pinned && !drag && e.pointerType === 'mouse') select(g.dataset.id);
  });
  svg.addEventListener('click', e => {
    if (justDragged) return;
    const g = e.target.closest('.cube');
    if (!g) { pinned = false; return; }
    // A mouse has already previewed the cube by hovering, so its click opens it. A finger has not: first tap shows it, second opens it.
    const seen = current?.cube.id === g.dataset.id && (touch ? pinned : true);
    select(g.dataset.id, true);
    window.track?.('cube_click', { cube: current.cube.id, stack: current.stack.label });
    if (seen && current.cube.href) location.href = current.cube.href;
  });

  let drag = null, justDragged = false, touch = false;
  svg.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; drag = { x: e.clientX, theta, moved: false }; justDragged = false; });
  svg.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    if (!drag.moved) { drag.moved = justDragged = true; svg.setPointerCapture(e.pointerId); svg.classList.add('dragging'); }
    theta = drag.theta - dx * 0.01;
    render();
  });
  const endDrag = () => { drag = null; svg.classList.remove('dragging'); };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  svg.addEventListener('keydown', e => {
    if (e.key === 'Enter' && current?.cube.href) location.href = current.cube.href;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const at = byDate.indexOf(current);
    const next = at < 0 ? byDate.length - 1 : (at + step + byDate.length) % byDate.length;
    select(byDate[next].cube.id, true);
  });

  // The legend is also the way into each section.
  legend.innerHTML = stacks.map((s, n) => `<li><a href="${s.archiveHref}" data-n="${n}"><i style="background:${s.color}"></i>${s.label}</a></li>`).join('');
  const light = s => { litStack = s; svg.querySelectorAll('.cube').forEach(g => g.classList.toggle('off', !!s && !s.cubes.some(c => c.id === g.dataset.id))); };
  legend.querySelectorAll('a').forEach(a => {
    const s = stacks[a.dataset.n];
    a.addEventListener('pointerenter', () => light(s));
    a.addEventListener('pointerleave', () => light(null));
    a.addEventListener('focus', () => light(s));
    a.addEventListener('blur', () => light(null));
    a.addEventListener('click', () => window.track?.('label_click', { stack: s.label, href: s.archiveHref }));
  });

  // Hovering a project or post in the text points at its cube.
  document.querySelector('.more').addEventListener('pointerover', e => {
    const li = e.target.closest('[data-cube]');
    if (li) { pinned = false; select(li.dataset.cube); }
  });

  svg.classList.add('stacking');
  render();
  setTimeout(() => svg.classList.remove('stacking'), 1200);
})();
