// The 19 portfolio routes are static so every case has its own shareable URL.
// Run npm run portfolio after editing this file or portfolio-projects.json.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import projects from './portfolio-projects.json' with { type: 'json' };
import studies from './portfolio-studies.json' with { type: 'json' };
const root = fileURLToPath(new URL('../', import.meta.url));
const publish = (file, text) => fs.writeFileSync(path.join(root, file), text.trim() + '\n');
const pages = [];
const origin = 'https://debotaro.github.io';
const mail = 'mail.deborajsarkar@gmail.com';
const resume = '/downloads/Deboraj-Sarkar-Resume.pdf';
const phone = '+917099869194';
const whatsapp = 'https://wa.me/917099869194';
const social = [
  ['GitHub', 'https://github.com/Debotaro'],
  ['LinkedIn', 'https://www.linkedin.com/in/deborajsarkar/'],
  ['Instagram', 'https://www.instagram.com/deborajsarkar_/'],
  ['Dribbble', 'https://dribbble.com/Debotaro'],
];
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const two = (n) => String(n).padStart(2, '0');
const arrow = (angle = 0) =>
  `<svg class="arr" width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="none"><path transform="rotate(${angle} 12 12)" d="M4 12h16m-7-7 7 7-7 7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const globe = `<svg viewBox="0 0 48 48" width="48" height="48" class="globe" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="24" cy="24" r="21"/><g transform="rotate(-24 24 24)"><ellipse cx="24" cy="24" rx="11" ry="21"/><path d="M3 24h42M6.5 12.5q17.5 9 35 0m-35 23q17.5-9 35 0M24 3v42"/></g></svg>`;
const resumeLink = `<a class="under" href="${resume}" download="Deboraj-Sarkar-Resume.pdf">Download résumé (PDF) ${arrow(90)}</a>`;
const networks = `<ul class="networks">${social.map(([label, url]) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${label} ${arrow(-45)}</a></li>`).join('')}</ul>`;
const time = `<span class="clock">IST · UTC+5:30</span>`;
const address = `<div class="address"><a href="mailto:${mail}">${mail}</a><button class="copy email-copy" type="button" data-copy="email" aria-label="Copy email address" title="Copy email address" hidden><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1"/></svg></button><span class="feedback" role="status"></span></div>`;
const tel = `<a href="tel:${phone}">+91 70998 69194</a>`;
const navLinks = [
  ['/work.html', 'Work'],
  ['/about.html', 'About'],
  ['/archive.html', 'Archive'],
  ['/contact.html', 'Contact'],
];
function header(route) {
  const links = navLinks
    .map(
      ([href, label]) =>
        `<a href="${href}"${route === href ? ' aria-current="page"' : route.startsWith('/work/') && label === 'Work' ? ' class="section-current"' : ''}>${label}${label === 'Contact' ? arrow(-45) : ''}</a>`,
    )
    .join('');
  return `<header class="site-head wrap">
<a class="brand" href="/" aria-label="Deboraj Sarkar · Home"><img src="/assets/img/mark.webp" width="48" height="48" alt="">Deboraj Sarkar</a>
<nav class="nav-bar" aria-label="Main">${links}</nav>
<button class="open-menu" type="button" aria-haspopup="dialog" aria-controls="menu" aria-expanded="false" hidden>Menu <span></span></button>
<dialog id="menu" aria-label="Menu"><div class="menu-bar"><span>Navigation</span><button type="button" class="close-menu" autofocus>Close ×</button></div><nav aria-label="Mobile">${links}</nav><div class="menu-end">${networks}</div></dialog>
</header>`;
}
function footer(contact) {
  return `<footer class="foot"><div class="wrap">
${
  contact
    ? ''
    : `<div class="outro"><div><p class="eyebrow"><img src="/assets/img/avatar.webp" width="52" height="52" alt="" loading="lazy"> Deboraj Sarkar · Assam, India</p>
<h2>Let’s work <em>together.</em></h2></div><a class="disc" href="/contact.html">Get in touch ${arrow(-45)}</a></div>
<div class="reach">${address}${tel}${resumeLink}</div>`
}
<div class="colophon"><a class="logo" href="/" aria-label="Debotaro home"><img loading="lazy" width="144" height="36" src="/assets/img/wordmark.webp" alt="Debotaro"></a>${networks}<a href="#top" class="to-top">Back to top ${arrow(-90)}</a></div>
</div></footer>`;
}
function page(route, title, desc, body, kind = 'plain', poster = '/assets/img/profile.jpg') {
  const home = route === '/',
    fullTitle = home ? title : title + ' — Debotaro · Deboraj Sarkar';
  const url = origin + route;
  const metadata = home
    ? {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: 'Deboraj Sarkar',
        alternateName: 'Debotaro',
        url,
        description:
          'Computer Science student, web designer and software developer based in Bongaigaon, Assam, India.',
        image: origin + poster,
        sameAs: social.map((s) => s[1]),
      }
    : {
        '@context': 'https://schema.org',
        '@type':
          kind === 'case'
            ? 'CreativeWork'
            : kind === 'contact'
              ? 'ContactPage'
              : kind === 'about'
                ? 'AboutPage'
                : 'WebPage',
        name: title,
        description: desc,
        url,
        image: origin + poster,
        author: { '@type': 'Person', name: 'Deboraj Sarkar', url: origin + '/' },
      };
  const missing = kind === 'missing';
  if (!missing) pages.push(url);
  publish(
    home ? 'index.html' : route.slice(1),
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="Deboraj Sarkar">
<meta name="theme-color" content="${home ? '#303e4b' : kind === 'contact' ? '#171c25' : '#f8f7f3'}">
${missing ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:site_name" content="Debotaro">
<meta property="og:type" content="${kind === 'case' ? 'article' : 'website'}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${origin + poster}">
<meta property="og:image:alt" content="${poster.endsWith('profile.jpg') ? 'Deboraj Sarkar' : esc(title) + ' project preview'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/icon.png" type="image/png">
<link rel="preload" as="font" href="/assets/fonts/dm-sans-713ca32c.woff2" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/portfolio.css">
${home ? '<script src="/assets/js/bookmarks.js" defer></script>' : ''}
<script type="application/ld+json">${JSON.stringify(metadata).replaceAll('<', '\\u003c')}</script>
<script src="/assets/js/portfolio.js" defer></script>
</head>
<body id="top" class="${kind}">
<a class="skip" href="#portfolio-main">Skip to content</a>
${header(route)}
<main id="portfolio-main" tabindex="-1">
${body}
</main>
${footer(kind === 'contact')}
</body>
</html>`,
  );
}
const image = (p, priority = false) =>
  `<img width="1440" height="900" src="/assets/work/${p.id}.webp" srcset="/assets/work/${p.id}-sm.webp 740w, /assets/work/${p.id}.webp 1440w" sizes="(max-width: 760px) 90vw, 45vw" alt="" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const link = (p) => '/work/' + p.id + '.html';
const pitch = [
  'Design a support inbox and export a working app.',
  'Search local news and save selected briefs offline.',
  'Trace a support answer to the policy behind it.',
  'Find agency services that match a business goal.',
  'Track approvals and recover interrupted tasks.',
  'Pin feedback to a specific artwork revision.',
  'Keep tasks, notes and focus sessions together.',
  'Find the teams that need attention.',
  'Explore a resort and plan a stay.',
  'Choose a size, save a bag and try checkout.',
  'Build a travel plan using a globe or a quiz.',
  'Study for three exams without a connection.',
];
function grid(items, work = false) {
  return `<ul class="work-items">${items
    .map(
      (p, i) => `
<li class="visible ${p.type === 'Client' ? 'client' : ''} ${p.design ? 'design' : ''} ${p.development ? 'development' : ''}" style="--tint:${p.color}">
<a href="${link(p)}"><div class="art">${image(p, work && i === 0)}</div>
<div class="caption"><div><span class="eyebrow">${p.type} <span aria-hidden="true">/</span> ${esc(p.service)}</span><h3>${p.name}</h3><p>${pitch[i]}</p></div><span class="round">${arrow(-45)}</span></div></a>
</li>`,
    )
    .join('')}</ul>`;
}
const introPhoto = `<picture class="personal-image"><source media="(max-width:700px)" srcset="/assets/img/hero-mobile.webp"><img src="/assets/img/hero.webp" fetchpriority="high" width="930" height="1162" alt="Deboraj Sarkar"></picture>`;
page(
  '/',
  'Debotaro — Deboraj Sarkar · Web Design & Software',
  'Explore Deboraj Sarkar’s client websites and AI-assisted software projects, from a local news archive in Assam to tools for search and automation.',
  `
<section class="hero" aria-label="Introduction">
${introPhoto}
<div class="where">${globe}<div>Assam, India<span>${time}</span></div></div>
<div class="role"><p>Web designer<br>&amp; software<br class="tight"> developer</p>
<a class="to-work" href="#selected">View work ${arrow(90)}</a></div>
<h1>Debotaro<span>.</span></h1>
</section>
<section class="wrap home-intro">
<div><h2>I’m Deboraj, a designer who <em>builds software.</em></h2></div>
<div><p>In Bongaigaon, Assam, I design websites for local businesses and build tools for search and automation. I use AI to write and test code, then review the results against real tasks.</p>
<a class="under" href="/about.html">About me ${arrow(-45)}</a></div>
</section>
<section id="selected" class="wrap section-pad"><div class="section-head"><h2>Selected work</h2><a href="/work.html" class="under">All 12 projects ${arrow(0)}</a></div>
${grid(projects.slice(0, 4))}
<div class="center"><a class="pill dark" href="/work.html">Explore all work ${arrow(0)}</a></div></section>`,
  'home',
);
const filters = [
  ['all', 'All work'],
  ['design', 'Design'],
  ['development', 'Development'],
  ['client', 'Client work'],
];
page(
  '/work.html',
  'Work',
  'Browse 12 projects by Deboraj Sarkar. See client websites, personal software and design experiments with demos and implementation notes.',
  `
<div class="wrap section-pad listing">
<p class="eyebrow kicker">Portfolio / ${two(projects.length)} projects</p><h1>My <em>work.</em></h1>
<div class="toolbar" hidden><div class="filters" role="group" aria-label="Filter projects">
${filters.map(([key, label]) => `<div class="${key}-btn"><button class="btn-click" type="button" data-filter="${key}" aria-pressed="${key === 'all'}">${label} <sup>${projects.filter((p) => key === 'all' || p[key] || (key === 'client' && p.type === 'Client')).length}</sup></button></div>`).join('')}</div>
<div class="views" role="group" aria-label="Project layout"><button aria-label="Grid view" title="Grid view" data-view="grid" aria-pressed="true"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 2h6v6H2z M12 2h6v6h-6z M2 12h6v6H2z M12 12h6v6h-6z"/></svg></button><button aria-label="List view" title="List view" data-view="list" aria-pressed="false"><svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 4h18M1 10h18M1 16h18"/></svg></button></div></div>
<h2 class="sr" aria-live="polite" id="count">12 projects</h2>
${grid(projects, true)}
<div class="center"><a class="under" href="/archive.html">Project archive ${arrow(-45)}</a></div></div>`,
  'work',
);

const archive = [
  ...projects.map((p, i) => [p.name, p.type, p.type === 'Client' ? link(p) : p.url, pitch[i]]),
  ['Debotaro Rail', 'Study tool', origin + '/rrb-ntpc/', 'Practice for railway recruitment exams.'],
  ['Debotaro Assam', 'Study tool', origin + '/adre-hs/', 'Revise for Assam recruitment exams.'],
  ['Debotaro Portfolio', 'Personal', '/', 'Explore this site from the beginning.'],
];
page(
  '/archive.html',
  'Archive',
  'Open demos, case studies and offline study tools from Deboraj Sarkar’s collection.',
  `<section class="wrap section-pad listing">
<p class="eyebrow kicker">Direct links / ${archive.length} entries</p><h1>Archive<em>.</em></h1>
<div class="search-bar" hidden><label for="search">Search archive</label><input type="search" id="search" placeholder="Project name, type or keyword"><span role="status" id="matches">15 entries</span></div>
<ol class="archive-list">${archive.map(([name, type, url, task], i) => `<li><a href="${url}"${url.startsWith('https') ? ' target="_blank" rel="noopener noreferrer"' : ''}><span class="index">${two(i + 1)}</span><span class="item-name">${name}</span><span class="task">${esc(task)}</span><span class="kind">${type}</span>${arrow(url.startsWith('https') ? -45 : 0)}</a></li>`).join('')}</ol>
<p id="empty" hidden>No projects match that search. <button type="button" class="under">Clear search</button></p></section>`,
  'archive',
);
page(
  '/about.html',
  'About',
  'Meet Deboraj Sarkar, a Computer Science student and former graphic designer building websites, search tools and workflow software in Assam, India.',
  `
<div class="wrap"><section class="bio">
<div><p class="eyebrow kicker">About me</p>
<h1>Deboraj <br><em>Sarkar.</em></h1><p class="lead">You can call me Debotaro.</p>
<p>I live in Bongaigaon, Assam. I started in graphic design in 2022, making banners and social graphics. Today I study Computer Science at the University of the People and build websites and software.</p>
<p>Bengali is my first language. I also speak English, Hindi and Assamese.</p>${resumeLink}</div>
<picture class="bio-image"><source media="(max-width: 600px)" srcset="/assets/img/studio-mobile.webp" type="image/webp"><source srcset="/assets/img/studio.webp" type="image/webp"><img fetchpriority="high" width="1122" height="1402" src="/assets/img/studio.png" alt="Deboraj working at his laptop"></picture></section>
<section class="section-pad services"><h2>What I <em>do.</em></h2><div class="trio">
${[
  [
    'Web design',
    'I start with the decision a visitor needs to make. At Nova World, a business goal leads directly to the services that fit it.',
    'nova-world',
    'Nova World',
  ],
  [
    'Development',
    'I build responsive websites that still make sense on a weak connection. A news reader can tell which saved articles will open offline.',
    'bongaigaon-times',
    'Bongaigaon Times',
  ],
  [
    'AI & automation',
    'I want people to see why a tool gave them an answer. EvidenceDesk puts the supporting passage and its version beside the result.',
    'evidence-desk',
    'EvidenceDesk',
  ],
]
  .map(
    ([label, text, slug, name], i) =>
      `<div><p class="eyebrow">0${i + 1}</p><h3>${esc(label)}</h3><p>${text}</p><a class="under" href="/work/${slug}.html">${name} ${arrow(-45)}</a></div>`,
  )
  .join('')}</div></section></div>
<section class="process wrap"><picture><source srcset="/assets/img/outdoors.webp" type="image/webp"><img loading="lazy" width="1024" height="1536" src="/assets/img/outdoors.png" alt="Deboraj Sarkar in a blue overshirt"></picture><div><h2>How I work <em>with AI.</em></h2><p>I use Codex to explore designs, write code and test it. My part is setting the goal, reviewing the result and deciding what needs another pass.</p><p>For FlowLedger, the question was simple. What happens if a worker stops just after creating a case? I tested recovery by interrupting the process and checking for duplicates.</p><a class="under" href="/engineering/flow-ledger.html">See the recovery tests ${arrow(-45)}</a></div></section>
<p class="wrap disclosure">The homepage and About portraits were created with AI from my photograph.</p>`,
  'about',
);
page(
  '/contact.html',
  'Contact',
  'Contact Deboraj Sarkar about a website, software project or job opportunity. Email, call or start a WhatsApp conversation from this page.',
  `
<section class="wrap contact-layout">
<div class="person"><p class="eyebrow kicker"><img src="/assets/img/avatar.webp" alt="" width="46" height="46">Deboraj Sarkar</p>
<h1>Let’s <em>talk.</em></h1><p>Have a project or a role in mind? Tell me what you’re working on and where I can help.</p>
<div class="contact-methods">${address}${tel}<a href="${whatsapp}" class="under" target="_blank" rel="noopener noreferrer">Chat on WhatsApp ${arrow(-45)}</a>${resumeLink}</div>
<p class="local">Bongaigaon, Assam, India · ${time}</p></div>
<div><form data-inquiry hidden>
<h2>Draft an email</h2><p class="explain">Review your draft here, then send it from your email app.</p>
${[
  ['name', 'Your name', 'text', 'name', '80'],
  ['email', 'Your email', 'email', 'email', '160'],
  ['company', 'Organization', 'text', 'organization', '100'],
  ['service', 'Subject', 'text', 'off', '110'],
]
  .map(
    ([key, label, type, complete, size]) =>
      `<label for="form-${key}">${label}${key === 'company' ? ' <span>(optional)</span>' : ''}</label><input name="${key}" id="form-${key}" type="${type}" autocomplete="${complete}" maxlength="${size}" ${key === 'company' ? '' : 'required'}>`,
  )
  .join('')}
<label for="form-message">Your message</label><textarea name="message" id="form-message" rows="4" required maxlength="2400"></textarea>
<button type="submit" class="pill peach">Review draft ${arrow(90)}</button>
<div class="draft-help" hidden><h3 tabindex="-1">Your draft is ready</h3><textarea aria-label="Email draft" rows="6" readonly></textarea><p>Addressed to ${mail}. If your email app doesn’t open, copy the draft instead.</p><div class="draft-actions"><a class="pill peach" href="mailto:${mail}">Open email app ${arrow(-45)}</a><button type="button" class="under" data-copy="draft">Copy draft</button></div><p class="feedback" role="status"></p></div></form>
<noscript><p>Use the email, phone or WhatsApp links to get in touch. The draft editor needs JavaScript.</p></noscript></div></section>`,
  'contact',
);
const more = {
  studio: [
    [
      'Technical case study',
      'https://github.com/Debotaro/debotaro-studio/blob/main/docs/CASE_STUDY.md',
    ],
    ['Source code', 'https://github.com/Debotaro/debotaro-studio'],
  ],
  'evidence-desk': [
    ['Retrieval evaluation', '/engineering/evidence-desk.html'],
    ['Source code', 'https://github.com/Debotaro/evidence-desk'],
  ],
  'flow-ledger': [
    ['Recovery tests', '/engineering/flow-ledger.html'],
    ['Source code', 'https://github.com/Debotaro/flow-ledger'],
  ],
  learning: [
    ['Rail practice', origin + '/rrb-ntpc/'],
    ['Assam practice', origin + '/adre-hs/'],
  ],
};
const decisions = [
  [
    'Exporting an interface',
    'The editor limits the canvas to components it can export as React code. To check an export, I follow a ticket from the search results to its assignment history.',
  ],
  [
    'Designing for patchy connections',
    'A bookmark keeps the headline. An offline filter shows the 19 briefs bundled in the client preview, so readers know what will open without data.',
  ],
  [
    'Knowing when to stop',
    'On a small synthetic holdout, hybrid search found a relevant passage in the first three results for 14 of 18 queries. Keyword search found one for 11 of 18. These are local tests on sample records.',
  ],
  [
    'Starting with a goal',
    'Four starting points replace a long service list on mobile. Someone choosing online sales can explore checkout improvements and then prepare an enquiry.',
  ],
  [
    'Recovering from a crash',
    'The local SQLite version passed nine recovery experiments. One stopped the worker after writing a case, then restarted it and checked for duplicates.',
  ],
  [
    'Keeping comments in context',
    'A pin belongs to one revision. Changing the artwork preserves the discussion on the version that prompted it. The demo uses sample records.',
  ],
  [
    'Reducing context switches',
    'Opening focus mode from a task keeps the task in view. Notebook links and imported public milestones stay in the browser.',
  ],
  [
    'Making the next action clear',
    'I grouped charts by operational question and kept the task board one step away. Sample data makes it possible to try moving and filtering work.',
  ],
  [
    'Keeping a booking legible',
    'The gallery can be explored from the keyboard. Visitors can then check their dates and review a sample reservation without contacting a property.',
  ],
  [
    'Keeping size and quantity visible',
    'A shopper can change a size, return to the saved bag and check quantities before trying the simulated checkout. No payments are taken.',
  ],
  [
    'Giving people a second route',
    'Someone with a destination in mind can use the globe. Someone who needs a suggestion can start with the quiz. Both end with a downloadable plan.',
  ],
  [
    'Studying in short sessions',
    'Students can leave a question bookmarked and return to it later. Practice progress stays local to the device and browser.',
  ],
];
projects.forEach((p, i) => {
  const next = projects[(i + 1) % projects.length];
  const [decision, detail] = decisions[i];
  const client = p.type === 'Client';
  const label = client
    ? 'Full case study'
    : p.id === 'learning'
      ? 'Open CHSL practice'
      : 'Live demo';
  const summary = more[p.id] || [];
  const visit = `<a class="pill dark" href="${p.url}"${client ? '' : ' target="_blank" rel="noopener noreferrer"'}>${label} ${arrow(client ? 0 : -45)}</a>`;
  const extras = summary
    .map(
      ([text, url], n) =>
        `<p class="${n ? 'source-more' : 'study-more'}"><a class="under" href="${url}">${text} ${arrow(-45)}</a></p>`,
    )
    .join('');
  const paired = client
    ? `<div class="mobile-shots">${studies[p.id].match(/<div class="phones">.*?<\/div>/s)[0]}</div>`
    : p.id === 'flow-ledger'
      ? '<img class="wide-detail" src="/assets/work/flow-detail.webp" loading="lazy" alt="FlowLedger case history showing the sequence of workflow events">'
      : '';
  page(
    link(p),
    p.name,
    pitch[i] + ' ' + p.headline,
    `
<article class="wrap project" style="--tint:${p.color}">
<header><a class="under back" href="/work.html">${arrow(180)} All work</a><div class="project-title"><h1>${p.name}</h1>${visit}</div>
<p class="lead">${esc(p.headline)}</p></header>
<dl><div><dt>Project type</dt><dd>${p.type === 'Design lab' ? 'Independent concept' : p.type === 'Client' ? 'Client project' : 'Personal project'}</dd></div><div><dt>My role</dt><dd>${esc(p.service)}</dd></div><div><dt>Tools</dt><dd>${esc(p.tools)}</dd></div></dl>
<figure class="showcase"><video src="/assets/work/${p.id}.mp4" poster="/assets/work/${p.id}.webp" width="1280" height="800" controls playsinline muted preload="none" aria-label="${p.name} silent interface preview" aria-describedby="demo-note"><a href="/assets/work/${p.id}.mp4">Download the video preview</a></video>
<figcaption id="demo-note">${p.name} · Silent walkthrough</figcaption></figure>
<section class="case-notes"><div><p class="eyebrow">Design decision</p><h2>${decision}</h2></div><div><p>${esc(p.body)}</p><p>${esc(detail)}</p>
${p.type === 'Personal' ? '<p class="disclosure">Personal project developed with Codex assistance. The demo uses sample data.</p>' : ''}
<div class="evidence">${extras}</div></div></section>${paired}
<nav class="case-nav" aria-label="More projects"><a class="next-case-btn" href="${link(next)}"><span class="eyebrow">Next project / ${two(((i + 1) % projects.length) + 1)}</span><span>${next.name} ${arrow(0)}</span></a></nav>
</article>`,
    'case',
    '/assets/work/' + p.id + '.webp',
  );
  if (client)
    page(
      p.url,
      p.name + ' case study',
      pitch[i] + ' Read about the responsive design decisions behind this client website.',
      `<article class="wrap story"><a href="${link(p)}" class="under back">${arrow(180)} Project overview</a>${studies[p.id]}<a class="under" href="/work.html">All work ${arrow(0)}</a></article>`,
      'study',
      '/assets/work/' + p.id + '.webp',
    );
});
page(
  '/404.html',
  'Page not found',
  'Find Deboraj Sarkar’s projects, portfolio or contact information.',
  `<section class="wrap listing section-pad"><p class="eyebrow kicker">404</p><h1>Page not found.</h1><p>This link may have changed. You can still browse the full project collection.</p><a href="/work.html" class="pill dark">View work ${arrow(0)}</a></section>`,
  'missing',
);
publish(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map((url) => '  <url><loc>' + url + '</loc></url>').join('\n') +
    '\n</urlset>',
);
publish('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml');
