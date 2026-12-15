(() => {
  const search = document.getElementById('q');
  const grid = document.getElementById('grid');
  const cards = Array.from(grid.querySelectorAll('.card'));
  const none = document.getElementById('none');
  document.getElementById('soon').hidden = cards.length > 0;
  const filter = () => {
    const terms = search.value.trim().toLowerCase().split(/\s+/);
    for (const card of cards) {
      const words = (card.textContent + ' ' + card.querySelector('img').alt).toLowerCase();
      card.hidden = !terms.every(term => words.includes(term));
    }
    none.hidden = !cards.length || cards.some(card => !card.hidden);
  };
  search.addEventListener('input', filter);
  const jump = () => {
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { return; }
    const card = cards.find(c => c.id === id);
    if (!card) return;
    search.value = '';
    filter();
    search.classList.remove('on');
    document.getElementById('menu').classList.remove('on');
    document.querySelectorAll('header [aria-expanded]').forEach(b => b.setAttribute('aria-expanded','false'));
    requestAnimationFrame(() => {
      const top = document.querySelector('header').getBoundingClientRect().height + 16;
      const y = card.getBoundingClientRect().top + window.scrollY - top;
      window.scrollTo({top: Math.max(0,y), behavior:'instant'});
      card.focus({preventScroll:true});
    });
  };
  window.addEventListener('hashchange',jump);
  jump();
  grid.addEventListener('click', async e => {
    const btn = e.target.closest('button[data-copy]');
    if (!btn) return;
    const url = new URL(location.pathname, location.origin);
    url.hash = btn.closest('.card').id;
    try {
      await navigator.clipboard.writeText(url.href);
      const note = document.getElementById('toast');
      note.textContent = 'Product link copied';
      clearTimeout(note.timer);
      note.timer = setTimeout(() => note.textContent = '', 2200);
    } catch { window.prompt('Copy product link',url.href); }
  });
})();
