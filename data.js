// All site content. Every page reads this file, so adding a cube here is enough.
// Adding content:
//   - new cube: push into the appropriate stack's `cubes` array (newest first)
//   - new column: add a new stack object (must keep plane partition rules: heights weakly decreasing in both i and j)
window.STACKS = [
  {
    i: 0, j: 0, label: 'Projects', color: '#c97c5d',
    archiveHref: 'archive.html?stack=projects',
    sub: "Side projects, newest first.",
    cubes: [
      { id: 'tv', title: 'TV OS', subtitle: 'phones as controllers for my TV', body: 'Turns the TV in my living room into a game console. You scan a QR code and your phone becomes the remote and the controller. There is a demo you can play in the browser.', href: 'https://share.djiang.xyz/tv/demo.html', date: '2026-10' },
      { id: 'fantasy', title: 'Draft Advisor', subtitle: 'fantasy football draft assistant', body: 'Recommends my next pick during a live Sleeper draft. It simulates the rest of the draft and picks for expected head-to-head wins, not projected points.', href: 'https://github.com/xpoes123/fantasy-football', date: '2026-08' },
      { id: 'vigil', title: 'Vigil', subtitle: 'trading terminal for basketball markets', body: 'Compares my fair prices for basketball games against the Kalshi order book and logs every bet I make.', date: '2026-07' },
      { id: 'lebot', title: 'LeBot', subtitle: 'a bot that plays Science Bowl', body: 'Predicts the answer to a Science Bowl question while it is still being read, then buzzes early.', href: 'https://github.com/xpoes123/LeBot', date: '2026-07' },
      { id: 'nsba', title: 'NSBA Markets', subtitle: 'prediction market for an academic competition', body: 'Paper-money prediction market for an academic competition. 75 people have placed over 15,000 trades on it.', href: 'https://nsba.djiang.xyz', date: '2026-06' },
      { id: 'scibowl', title: 'SciBowl.Live', subtitle: 'runs Science Bowl tournaments', body: 'Tournament hub, packet archive and moderating app for Science Bowl. Stanford, Johns Hopkins and Davidson Academy have used it to run invitationals.', href: 'https://scibowl.live', date: '2026-06' },
      { id: 'sage', title: 'Sage', subtitle: 'my personal assistant bot', body: 'A Discord bot that handles my calendar, email and reminders.', date: '2026-04' },
      { id: 'sharplab', title: 'SharpLab', subtitle: 'sports odds tracker', body: 'Polls sportsbooks and Kalshi every 10 minutes and records the closing line for each game, so I can check whether a bet beat the market.', href: 'https://sharplab.djiang.xyz/hq', date: '2025-11' }
    ]
  },
  {
    i: 1, j: 0, label: 'Research', color: '#6d83a5',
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
    i: 2, j: 0, label: 'Social', color: '#7d8da8',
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
    i: 3, j: 0, label: 'Life', color: '#87a878',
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
    i: 0, j: 1, label: 'Reading', color: '#b54c4c',
    archiveHref: 'reading.html',
    sub: 'Books I have finished. I add reviews when I write them.',
    cubes: [
      { id: 'thinking-in-bets',     title: 'Thinking in Bets',           subtitle: 'Annie Duke',                  body: 'About making decisions when you do not know the outcome.', href: 'book.html?slug=thinking-in-bets',     date: '2026-11' },
      { id: 'logic-sports-betting', title: 'Logic of Sports Betting',    subtitle: 'Ed Miller & Matthew Davidow', body: 'How sportsbooks set lines. I read it while building SharpLab.', href: 'book.html?slug=logic-sports-betting', date: '2026-01' },
      { id: 'pragmatic-programmer', title: 'Pragmatic Programmer',        subtitle: 'Hunt & Thomas',               body: 'Second time reading it.', href: 'book.html?slug=pragmatic-programmer', date: '2025-11' }
    ]
  },
  {
    i: 1, j: 1, label: 'Writing', color: '#d4a955',
    archiveHref: 'writing.html',
    sub: 'Blog posts, newest first.',
    cubes: [
      { id: 'albums',     title: 'Top 5 Albums',  subtitle: 'and the moments behind them',                 href: 'post.html?slug=albums',     date: '2025-12' },
      { id: 'graduating', title: 'Graduating',     subtitle: "why I didn't do a math PhD",     href: 'post.html?slug=graduating', date: '2025-05' }
    ]
  },
  {
    i: 2, j: 1, label: 'Fun', color: '#9b7bb5',
    archiveHref: 'archive.html?stack=fun',
    sub: 'Games and hobby projects.',
    cubes: [
      { id: 'games', title: 'Games', subtitle: 'online card games', body: 'Multiplayer card games in the browser, starting with a bridge variant.', href: 'https://games.djiang.xyz', date: '2026-07' },
      { id: 'pokemon', title: 'Pokémon Ledger', subtitle: 'card collection tracker', body: 'Tracks which cards I still need for my master sets and roughly what they are worth.', href: 'https://pokemon.djiang.xyz', date: '2026-07' }
    ]
  }
];
