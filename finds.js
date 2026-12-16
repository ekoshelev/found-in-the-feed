(() => {
  const search = document.getElementById('q');
  const grid = document.getElementById('grid');
  const cards = Array.from(grid.querySelectorAll('.card'));
  const persona = location.pathname.split('/').filter(Boolean).at(-1);
  const params = new URLSearchParams(location.search);
  const platform = params.get('src');
  const valid = ['celia','sloane'].includes(persona);
  const source = valid && ['pin','ig','yt','snap'].includes(platform) ? platform : 'feed';
  const spot = params.get('post');
  const placement = source === 'feed' ? 'direct' : ['bio','boots-01'].includes(spot) ? spot : 'other';
  function count(event, product) {
    if(!valid || !document.querySelector('meta[name="feed-counts"]') || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
    const body = JSON.stringify({persona, source, placement, product, event});
    fetch('/count', {method:'POST', headers:{'Content-Type':'application/json'}, body, credentials:'omit', referrerPolicy:'no-referrer', keepalive:true}).catch(()=>{});
  }
  for (const card of cards) {
    const link = card.querySelector('a.shop');
    if(!link || !valid) continue;
    const url = new URL(link.href);
    if(url.origin !== 'https://www.amazon.com' || !/^\/dp\/[A-Z0-9]{10}$/.test(url.pathname)) continue;
    const ids = {celia:{ig:'celia-ig-20',pin:'celia-pin-20',snap:'celia-snap-20',yt:'celia-yt-20',feed:'celia-feed-20'},sloane:{ig:'sloane-ig-20',pin:'sloane-pin-20',snap:'sloane-snap-20',yt:'sloane-yt-20',feed:'sloane-feed-20'}};
    url.search = '';
    url.searchParams.set('tag', ids[persona][source]);
    link.href = url.href;
    link.addEventListener('click',e=>{if(e.isTrusted)count('tap',card.id)});
    link.addEventListener('auxclick',e=>{if(e.isTrusted && e.button===1)count('tap',card.id)});
  }
  function arrive() {
    if(document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange',arrive);
    const item=cards.find(c=>c.id===location.hash.slice(1));
    count('arrival',item ? item.id : 'profile');
  }
  if(document.visibilityState==='visible') arrive();
  else document.addEventListener('visibilitychange',arrive);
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
