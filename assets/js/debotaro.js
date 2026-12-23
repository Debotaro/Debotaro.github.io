// Form values stay on the visitor's device until they choose to send the draft.
document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!form.matches('form[data-inquiry]')) return;
  event.preventDefault();
  const fields = new FormData(form);
  if (fields.get('tel')) return;
  const get = (key) => String(fields.get(key) || '').trim();
  const message = [
    get('message'),
    '',
    [get('name'), get('company')].filter(Boolean).join(' · '),
    get('email'),
  ].join('\n');
  const subject = get('service') + ' — ' + get('name');
  const note = form.querySelector('.draft-help');
  note.hidden = false;
  note.querySelector('textarea').value = subject + '\n\n' + message;
  note.querySelector('button').textContent = 'Copy draft';
  window.dispatchEvent(new Event('resize'));
  const draft = note.querySelector('a[href^="mailto:"]');
  draft.href =
    'mailto:mail.deborajsarkar@gmail.com?subject=' +
    encodeURIComponent(subject) +
    '&body=' +
    encodeURIComponent(message);
  draft.click();
});
document.addEventListener('click', async (e) => {
  if (e.target.matches('.draft-help button')) {
    const field = e.target.parentElement.querySelector('textarea');
    field.select();
    try {
      await navigator.clipboard.writeText(field.value);
      e.target.textContent = 'Copied';
    } catch {
      e.target.textContent = 'Select and copy';
    }
  }
  if (e.target.closest('.btn-menu,.btn-hamburger,.fixed-nav-back')) syncMenu();
});
function syncMenu() {
  requestAnimationFrame(() =>
    document
      .querySelectorAll('.btn-menu [role=button],.btn-hamburger [role=button]')
      .forEach((t) =>
        t.setAttribute('aria-expanded', String(Boolean(document.querySelector('main.nav-active')))),
      ),
  );
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') syncMenu();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.btn-click[role=button]')) {
    e.preventDefault();
    e.target.click();
  }
});

document.querySelector('.skip-work')?.addEventListener('click', (e) => {
  e.preventDefault();
  document.querySelector('#portfolio-main').focus({ preventScroll: true });
});
