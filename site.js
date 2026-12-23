// Shared rendering. Content comes from data.js.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function formatDate(d) {
  const [y, m] = d.split('-');
  return `${MONTHS[m - 1]} ${y}`;
}
function findStack(label) {
  return window.STACKS.find(s => s.label.toLowerCase() === label.toLowerCase());
}
function newestFirst(cubes) {
  return [...cubes].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}
// data.js is our own file, so its strings go straight into HTML.
function entry(c) {
  const title = c.href ? `<a class="title" href="${c.href}">${c.title}</a>` : `<span class="title">${c.title}</span>`;
  return `<li data-cube="${c.id}"><div class="row">${title}${c.date ? `<time datetime="${c.date}">${formatDate(c.date)}</time>` : ''}</div>`
    + `${c.body || c.subtitle ? `<p>${c.body || c.subtitle}</p>` : ''}${c.img ? `<img src="img/projects/${c.img}.webp" alt="Screenshot of ${c.title}" loading="lazy">` : ''}</li>`;
}

function mountSubscribe(el, source) {
  el.className = 'subscribe';
  el.innerHTML = `<h2>Get new posts by email</h2>
    <form><input type="email" aria-label="Email address" placeholder="you@example.com" required autocomplete="email">
    <button>Subscribe</button></form><p class="soft" role="status"></p>`;
  const form = el.querySelector('form'), msg = el.querySelector('[role=status]');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const input = form.querySelector('input'), btn = form.querySelector('button');
    btn.disabled = true;
    try {
      const local = ['localhost', '127.0.0.1'].includes(location.hostname);
      const r = await fetch((local ? 'http://localhost:8001' : '/api/analytics') + '/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: input.value.trim(), source }),
      });
      const d = await r.json();
      msg.textContent = d.msg || (d.ok ? "You're subscribed." : 'That didn’t work. Try again.');
      if (d.ok) input.value = '';
    } catch (err) {
      console.error('subscribe failed', err);
      msg.textContent = 'Could not reach the server. Try again later.';
    }
    btn.disabled = false;
  });
}
