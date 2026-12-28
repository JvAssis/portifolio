// Modal "Conhecer mais": galeria de prints + descrição, com troca de projeto
(() => {
  const items = [...document.querySelectorAll('.work-item')];
  const cards = [...document.querySelectorAll('.deck-card')];
  if (!items.length || !window.HTMLDialogElement) return;

  const modal = document.createElement('dialog');
  modal.className = 'modal';
  modal.setAttribute('aria-labelledby', 'modal-title');
  modal.innerHTML = `
    <button type="button" class="arrow modal-prev" aria-label="Projeto anterior"><img class="arrow-icon" src="assets/arrow-left.svg" alt="" aria-hidden="true" onerror="this.replaceWith('←')"></button>
    <div class="modal-panel">
      <button type="button" class="modal-close" aria-label="Fechar" autofocus>×</button>
      <div class="modal-shot">
        <img alt="">
        <button type="button" class="shot-prev" aria-label="Imagem anterior"><img class="arrow-icon" src="assets/arrow-left.svg" alt="" aria-hidden="true" onerror="this.replaceWith('‹')"></button>
        <button type="button" class="shot-next" aria-label="Próxima imagem"><img class="arrow-icon" src="assets/arrow-right.svg" alt="" aria-hidden="true" onerror="this.replaceWith('›')"></button>
        <span class="shot-count"></span>
      </div>
      <i class="modal-line"></i>
      <h3 id="modal-title"></h3>
      <p></p>
    </div>
    <button type="button" class="arrow modal-next" aria-label="Próximo projeto"><img class="arrow-icon" src="assets/arrow-right.svg" alt="" aria-hidden="true" onerror="this.replaceWith('→')"></button>`;
  document.body.appendChild(modal);
  const $ = (s) => modal.querySelector(s);
  const img = $('.modal-shot > img'); // o print, não os ícones das setas
  const found = []; // prints já encontrados de cada projeto
  let project = 0, shot = 0, shots = [];

  // procura "galeria/nome 1.png", "nome 2.png"... até faltar um número
  const load = (i) => found[i] ||= new Promise((done) => {
    const name = cards[i].style.getPropertyValue('--foto').match(/desktop (.+)\.png/)[1];
    const list = [];
    const next = () => {
      const src = `assets/projetos/galeria/${name} ${list.length + 1}.png`;
      const probe = new Image();
      probe.onload = () => { list.push(src); next(); };
      // sem galeria, mostra a capa
      probe.onerror = () => done(list.length ? list : [`assets/projetos/${innerWidth < 768 ? 'mobile' : 'desktop'} ${name}.png`]);
      probe.src = src;
    };
    next();
  });

  // mesmas curvas do Contato (subida) e do descritivo (entrada pela lateral)
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const move = (el, frames, duration = 450, delay = 0) => calm.matches ? null
    : el.animate(frames, { duration, delay, easing: 'cubic-bezier(.22,.8,.25,1)', fill: 'backwards' });
  const low = { opacity: 0, transform: 'translateY(60px) scale(.94)' };
  const rest = { opacity: 1, transform: 'none' };
  let dir = 1; // de que lado a próxima imagem entra

  const close = () => {
    if (modal.classList.contains('closing')) return;
    modal.classList.add('closing');
    const out = move(modal, [rest, low], 300);
    const end = () => { modal.close(); modal.classList.remove('closing'); out?.cancel(); };
    if (!out) return end();
    out.effect.updateTiming({ fill: 'both' });
    out.onfinish = end;
  };

  const showShot = (n) => {
    dir = n < shot ? -1 : 1;
    shot = (n + shots.length) % shots.length;
    img.hidden = false;
    img.src = shots[shot];
    img.alt = `${$('h3').textContent}, imagem ${shot + 1}`;
    const many = shots.length > 1;
    $('.shot-count').textContent = many ? `${shot + 1} / ${shots.length}` : '';
    $('.shot-prev').hidden = $('.shot-next').hidden = !many;
  };
  img.onerror = () => { img.hidden = true; };
  img.onload = () => move(img, [{ opacity: 0, transform: `translateX(${dir * 48}px) scale(.96)` }, rest]);

  const show = async (i, side = 0) => {
    shot = 0;
    project = (i + items.length) % items.length;
    const item = items[project];
    $('h3').textContent = item.querySelector('h3').textContent;
    $('p').textContent = item.querySelector('.work-more').textContent;
    img.hidden = true;
    img.removeAttribute('src');
    shots = [];
    $('.shot-count').textContent = '';
    $('.shot-prev').hidden = $('.shot-next').hidden = true;
    $('.modal-panel').scrollTop = 0;
    ['.modal-line', 'h3', 'p'].forEach((sel, n) =>
      move($(sel), [{ opacity: 0, transform: `translateX(${(side || -1) * 28}px)` }, rest], 450, (side ? 60 : 200) + n * 70));
    const wanted = project;
    const list = await load(wanted);
    if (wanted !== project) return; // já trocou de projeto
    shots = list;
    showShot(0);
    dir = side || 1;
  };

  items.forEach((item, i) => item.querySelector('.more-button').addEventListener('click', () => {
    modal.showModal();
    move(modal, [low, rest], 650);
    show(i);
  }));
  $('.modal-prev').onclick = () => show(project - 1, -1);
  $('.modal-next').onclick = () => show(project + 1, 1);
  $('.shot-prev').onclick = () => showShot(shot - 1);
  $('.shot-next').onclick = () => showShot(shot + 1);
  $('.modal-close').onclick = close;
  modal.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); // Esc
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  modal.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(project - 1, -1);
    if (e.key === 'ArrowRight') show(project + 1, 1);
  });
  let x0 = 0;
  $('.modal-shot').addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  $('.modal-shot').addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0;
    if (shots.length > 1 && Math.abs(dx) > 45) showShot(shot + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
