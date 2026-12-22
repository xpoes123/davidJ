// All site content. Every page reads this file, so adding a cube here is enough.
// To add something, put a cube in the right stack. Order and height don't matter; the layout below sorts itself out.
window.STACKS = [
  {
    label: 'Projects', color: '#1f5fd0',
    archiveHref: 'archive.html?stack=projects',
    sub: "Side projects, newest first.",
    cubes: [
      { id: 'nightlynet', title: 'Nightly Net', subtitle: 'a Hex bot that retrains every night', body: 'Play Hex against a small neural net. Every night it retrains on the games people played that day, so a line that beat it yesterday might not work today.', href: 'https://nightlynet.87-99-136-82.sslip.io', img: 'nightlynet', date: '2026-12' },
      { id: 'think-aloud', title: 'Think-Aloud', subtitle: 'a chess coach that listens', body: 'You talk through a position out loud and it checks what you said against the engine. The public demo lets you type instead.', href: 'https://think.87-99-136-82.sslip.io/demo/drill', img: 'think-aloud', date: '2026-12' },
      { id: 'living-manhattan', title: 'Living Manhattan', subtitle: 'a live night map of the city', body: 'Subway trains, planes and Citi Bike docks on a 3D map of New York, updated live. It is the screensaver on my TV.', href: 'https://share.djiang.xyz/tv/2026-12-03-living-manhattan-screensaver.html', img: 'living-manhattan', date: '2026-12' },
      { id: 'tv', title: 'TV OS', subtitle: 'phones as controllers for my TV', body: 'Turns the TV in my living room into a game console. You scan a QR code and your phone becomes the remote and the controller. There is a demo you can play in the browser.', href: 'https://share.djiang.xyz/tv/demo.html', img: 'tv', date: '2026-10' },
      { id: 'fantasy', title: 'Draft Advisor', subtitle: 'fantasy football draft assistant', body: 'Recommends my next pick during a live Sleeper draft. It simulates the rest of the draft and picks for expected head-to-head wins, not projected points.', href: 'https://github.com/xpoes123/fantasy-football', img: 'fantasy', date: '2026-08' },
      { id: 'lebot', title: 'LeBot', subtitle: 'a bot that plays Science Bowl', body: 'Predicts the answer to a Science Bowl question while it is still being read, then buzzes early.', href: 'https://github.com/xpoes123/LeBot', date: '2026-07' },
      { id: 'nsba', title: 'NSBA Markets', subtitle: 'prediction market for an academic competition', body: 'Paper-money prediction market for an academic competition. 75 people have placed over 15,000 trades on it.', href: 'https://nsba.djiang.xyz', date: '2026-06' },
      { id: 'scibowl', title: 'SciBowl.Live', subtitle: 'runs Science Bowl tournaments', body: 'Tournament hub, packet archive and moderating app for Science Bowl. Stanford, Johns Hopkins and Davidson Academy have used it to run invitationals.', href: 'https://scibowl.live', img: 'scibowl', date: '2026-06' },
      { id: 'sharplab', title: 'SharpLab', subtitle: 'sports odds tracker', body: 'Polls sportsbooks and Kalshi every 10 minutes and records the closing line for each game, so I can check whether a bet beat the market.', href: 'https://sharplab.djiang.xyz/hq', img: 'sharplab', date: '2025-11' }
    ]
  },
  {
    label: 'Research', color: '#d3262f',
    archiveHref: 'archive.html?stack=research',
    sub: 'Papers from college, mostly combinatorics.',
    cubes: [
      { id: 'latent', title: 'Latent', subtitle: 'network regression, 2024 REU', href: 'papers/latent.pdf', date: '2024-08' },
      { id: 'orgi', title: 'Origami', subtitle: 'flat-foldability', href: 'papers/orgi.pdf', date: '2023-12' },
      { id: 'poker', title: 'Poker', subtitle: 'combinatorics, Indiana REU', href: 'papers/poker.pdf', date: '2023-08' },
      { id: 'pp', title: 'Plane Partitions', subtitle: 'asymptotics and bijections', href: 'papers/plane_partition.pdf', date: '2023-05' },
      { id: 'tiling-ferrers', title: 'Tiling Ferrers Diagrams', subtitle: 'exposition, arXiv 2312.06698', body: 'Works out exactly when a Ferrers diagram can be tiled with dominoes. Written while I was studying plane partitions, with the background and failed attempts left in.', href: 'https://arxiv.org/abs/2312.06698', date: '2023-04' },
      { id: 'chaos', title: 'Chaos Game', subtitle: 'dynamical systems', href: 'papers/chaos.pdf', date: '2023-03' }
    ]
  },
  {
    label: 'Social', color: '#f4f5f6',
    archiveHref: 'archive.html?stack=social',
    sub: 'My other accounts.',
    cubes: [
      { id: 'linkedin',  title: 'LinkedIn',  subtitle: '/in/xpoes',           href: 'https://www.linkedin.com/in/xpoes/' },
      { id: 'instagram', title: 'Instagram', subtitle: '@david.jiang1729',    href: 'https://www.instagram.com/david.jiang1729/' },
      { id: 'discord',   title: 'Discord',   subtitle: 'xpoes' },
      { id: 'github',    title: 'GitHub',    subtitle: '@xpoes123',           href: 'https://github.com/xpoes123' }
    ]
  },
  {
    label: 'Life', color: '#12a150',
    archiveHref: 'archive.html?stack=life',
    sub: 'Jobs and school, newest first.',
    cubes: [
      { id: 'ramp', title: 'Ramp', subtitle: 'software engineer, 2026 to now', body: 'I build demo environments and the tooling behind them.', href: 'https://ramp.com', date: '2026-01' },
      { id: 'uncountable', title: 'Uncountable', subtitle: 'forward deployed software engineer, 2025 to 2026', body: 'Built API integrations and data pipelines for R&D teams at materials companies.', href: 'https://uncountable.com', date: '2025-01' },
      { id: 'uw', title: 'UW–Madison', subtitle: 'BS in computer science and math, 2021 to 2025', date: '2025-05' },
      { id: 'indiana-reu', title: 'Indiana REU', subtitle: 'summer research program, 2023', body: 'Combinatorics research.', date: '2023-06' }
    ]
  },
  {
    label: 'Reading', color: '#ff7a1a',
    archiveHref: 'reading.html',
    sub: 'Books I have finished. I add reviews when I write them.',
    cubes: [
      { id: 'thinking-in-bets',     title: 'Thinking in Bets',           subtitle: 'Annie Duke',                  body: 'About making decisions when you do not know the outcome.', href: 'book.html?slug=thinking-in-bets',     date: '2026-11' },
      { id: 'logic-sports-betting', title: 'Logic of Sports Betting',    subtitle: 'Ed Miller & Matthew Davidow', body: 'How sportsbooks set lines. Background for SharpLab.', href: 'book.html?slug=logic-sports-betting', date: '2026-01' },
      { id: 'pragmatic-programmer', title: 'Pragmatic Programmer',        subtitle: 'Hunt & Thomas',               body: 'Second time reading it.', href: 'book.html?slug=pragmatic-programmer', date: '2025-11' }
    ]
  },
  {
    label: 'Writing', color: '#ffd21f',
    archiveHref: 'writing.html',
    sub: 'Blog posts, newest first.',
    cubes: [
      { id: 'albums',     title: 'Top 5 Albums',  subtitle: 'and the moments behind them',                 href: 'post.html?slug=albums',     date: '2025-12' },
      { id: 'graduating', title: 'Graduating',     subtitle: "why I didn't do a math PhD",     href: 'post.html?slug=graduating', date: '2025-05' }
    ]
  }
];

// Tallest stack goes in the back corner, then along the back row, then the front.
// Heights then never increase toward the viewer, so it is always a valid plane partition.
[...window.STACKS].sort((a, b) => b.cubes.length - a.cubes.length)
  .forEach((s, n) => { s.i = n % 4; s.j = Math.floor(n / 4); });
