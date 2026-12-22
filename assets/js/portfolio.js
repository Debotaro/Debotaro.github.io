// Native page navigation and regular anchors also work without JavaScript.
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const menu = $('#menu');
const trigger = $('.open-menu');
if (menu?.showModal) {
  trigger.hidden = false;
  trigger.addEventListener('click', () => {
    menu.showModal();
    trigger.setAttribute('aria-expanded', 'true');
  });
  $('.close-menu').addEventListener('click', () => menu.close());
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a') || e.clientX < menu.getBoundingClientRect().left) menu.close();
  });
  menu.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus({ preventScroll: true });
  });
  matchMedia('(min-width:761px)').addEventListener('change', (e) => {
    if (e.matches && menu.open) menu.close();
  });
}
const clock = $('.clock');
if (clock) {
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
  });
  const tick = () => {
    clock.textContent = time.format(new Date()) + ' IST';
  };
  tick();
  setInterval(tick, 15000);
}
if ($('.toolbar')) {
  const filters = $$('[data-filter]'),
    views = $$('[data-view]'),
    items = $$('.work-items li'),
    key = 'debotaro.layout';
  const toolbar = $('.toolbar');
  toolbar.hidden = false;
  function chooseView(view) {
    $('.work-items').classList.toggle('list', view === 'list');
    views.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.view === view)));
  }
  function filter() {
    const current = new URLSearchParams(location.search).get('type');
    const type = filters.some((f) => f.dataset.filter === current) ? current : 'all';
    filters.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.filter === type)));
    let count = 0;
    for (const item of items) {
      item.hidden = type !== 'all' && !item.classList.contains(type);
      item.classList.toggle('visible', !item.hidden);
      if (!item.hidden) count++;
    }
    $('#count').textContent = count + ' projects';
  }
  filters.forEach((btn) =>
    btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-pressed') === 'true') return;
      const url = new URL(location.href);
      if (btn.dataset.filter === 'all') url.searchParams.delete('type');
      else url.searchParams.set('type', btn.dataset.filter);
      history.pushState(null, '', url);
      filter();
    }),
  );
  views.forEach((btn) =>
    btn.addEventListener('click', () => {
      chooseView(btn.dataset.view);
      try {
        localStorage.setItem(key, btn.dataset.view);
      } catch {
        /* Storage is optional. */
      }
    }),
  );
  try {
    if (localStorage.getItem(key) === 'list') chooseView('list');
  } catch {
    /* Default to grid. */
  }
  filter();
  window.addEventListener('popstate', filter);
}
const search = $('#search');
if (search) {
  $('.search-bar').hidden = false;
  const rows = $$('.archive-list li');
  function match() {
    const terms = search.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    for (const row of rows) {
      row.hidden = !terms.every((term) => row.textContent.toLowerCase().includes(term));
      if (!row.hidden) count++;
    }
    $('#matches').textContent = count + (count === 1 ? ' entry' : ' entries');
    $('#empty').hidden = Boolean(count);
  }
  search.addEventListener('input', match);
  $('#empty button').addEventListener('click', () => {
    search.value = '';
    match();
    search.focus();
  });
  window.addEventListener('pageshow', match);
}
const form = $('form[data-inquiry]');
if (form) {
  form.hidden = false;
  const note = $('.draft-help');
  const draft = $('.draft-help a');
  form.addEventListener('input', (e) => {
    e.target.setCustomValidity('');
    note.hidden = true;
    draft.href = 'mailto:mail.deborajsarkar@gmail.com';
    $('.draft-help textarea').value = '';
    $('.draft-help .feedback').textContent = '';
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    for (const el of form.querySelectorAll('[required]'))
      if (!el.value.trim()) {
        el.setCustomValidity('Please fill in this field.');
        el.reportValidity();
        return;
      }
    const fields = new FormData(form);
    const get = (key) => String(fields.get(key) || '').trim();
    const subject = get('service') + ' — ' + get('name');
    const message = [
      get('message'),
      '',
      [get('name'), get('company')].filter(Boolean).join(' · '),
      get('email'),
    ].join('\n');
    draft.href =
      'mailto:mail.deborajsarkar@gmail.com?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(message);
    $('.draft-help textarea').value = subject + '\n\n' + message;
    note.hidden = false;
    note.querySelector('h3').focus({ preventScroll: true });
    note.scrollIntoView({ block: 'nearest' });
  });
}
for (const btn of $$('[data-copy]')) {
  btn.hidden = false;
  const isDraft = btn.dataset.copy === 'draft';
  const text = isDraft ? $('.draft-help textarea') : btn.parentElement.querySelector('a');
  const status = btn.parentElement.parentElement.querySelector('.feedback');
  let timeout;
  btn.addEventListener('click', async () => {
    clearTimeout(timeout);
    try {
      await navigator.clipboard.writeText(isDraft ? text.value : text.textContent);
      status.textContent = isDraft ? 'Draft copied' : 'Email copied';
    } catch {
      if (isDraft) {
        text.focus();
        text.select();
      } else {
        const range = document.createRange();
        range.selectNodeContents(text);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      status.textContent = 'Text selected. Use Copy on your device.';
    }
    timeout = setTimeout(() => {
      status.textContent = '';
    }, 4000);
  });
}
// Native controls take over when the visitor starts a preview.
const video = $('.showcase video');
if (video && video.canPlayType('video/mp4')) {
  const frame = document.createElement('div');
  frame.className = 'preview';
  const play = document.createElement('button');
  play.className = 'play';
  play.type = 'button';
  play.innerHTML = '<span>Play preview</span>';
  video.before(frame);
  frame.append(video, play);
  video.controls = false;
  function revealControls() {
    play.remove();
    video.controls = true;
  }
  video.addEventListener('play', revealControls, { once: true });
  play.addEventListener('click', () => {
    revealControls();
    video.focus({ preventScroll: true });
    video.play().catch(() => {
      const link = document.createElement('a');
      link.className = 'under';
      link.href = video.src;
      link.textContent = 'Open the video file';
      $('#demo-note').append(' · ', link);
    });
  });
}
window.addEventListener('pagehide', () => {
  if (menu?.open) menu.close();
  for (const film of $$('video')) film.pause();
});
