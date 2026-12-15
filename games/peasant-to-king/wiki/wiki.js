(() => {
  const search = document.querySelector('search');
  const query = document.querySelector('#query');
  const clear = document.querySelector('#clear');
  const results = document.querySelector('#results');
  const contents = document.querySelector('.contents');
  const sections = [...document.querySelectorAll('#articles section')];

  function words(text) {
    return text.toLowerCase().replace(/[,‘’']/g, '').match(/[a-z0-9]+/g) || [];
  }

  const answers = [...document.querySelectorAll('details')].map(element => {
    const title = element.querySelector('summary').textContent;
    const section = element.closest('section').querySelector('h2').textContent;
    const tokens = words([section, element.textContent, element.dataset.keywords].join(' '));
    const link = document.createElement('a');
    link.className = 'permalink';
    link.href = '#' + element.id;
    link.textContent = 'Link to this answer';
    link.setAttribute('aria-label', 'Link to answer for ' + title);
    element.append(link);
    return {element, tokens};
  });

  // Search local text and editorial aliases only. Keep queries out of URLs and analytics.
  const ignored = new Set(words('a an the i my do does did have how is can cant cannot why where to what are for get on of from in at it you me your with when'));
  function filterAnswers() {
    const terms = words(query.value).filter(term => !ignored.has(term));
    let count = 0;
    for (const {element, tokens} of answers) {
      element.hidden = !terms.every(term => tokens.some(token => token.startsWith(term)));
      if (!element.hidden) count++;
    }
    for (const section of sections) {
      const visible = section.querySelectorAll('details:not([hidden])');
      section.hidden = !visible.length;
      section.querySelector('.first')?.classList.remove('first');
      section.querySelector('.last')?.classList.remove('last');
      if (visible.length) {
        visible[0].classList.add('first');
        visible[visible.length - 1].classList.add('last');
      }
    }
    clear.hidden = !query.value;
    contents.hidden = !!terms.length;
    results.textContent = !terms.length ? '' : count === 0
      ? 'No matches. Try fewer words or contact support below.'
      : count + (count === 1 ? ' answer found' : ' answers found');
  }

  function showTarget(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target || !target.matches('section, details')) return;
    query.value = '';
    filterAnswers();
    if (target.matches('details')) {
      target.open = true;
      target.querySelector('summary').focus({preventScroll: true});
    }
    target.scrollIntoView();
  }

  query.addEventListener('input', filterAnswers);
  clear.addEventListener('click', () => {
    query.value = '';
    filterAnswers();
    query.focus();
  });
  window.addEventListener('hashchange', () => showTarget(location.hash));
  document.addEventListener('click', event => {
    // Following the same link twice doesn't trigger hashchange.
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) showTarget(link.hash);
  });

  const links = [...contents.querySelectorAll('a:not(.back)')];
  let active;
  function markSection() {
    if (contents.hidden) return;
    const current = sections.filter(section => section.getBoundingClientRect().top <= 120).pop() || sections[0];
    if (current === active) return;
    active = current;
    for (const link of links) {
      if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  search.hidden = false;
  filterAnswers();
  showTarget(location.hash);
  markSection();
  window.addEventListener('scroll', markSection, {passive: true});
})();
