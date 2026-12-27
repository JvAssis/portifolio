/* =====================================================================
   PORTFÓLIO JOÃO VITOR — ANIMAÇÕES DA INTRO & SCROLL STORYTELLING
   Organização modular por responsabilidade:
     1. SceneConfig      — Parâmetros fáceis de ajustar por camada
     2. SceneSetup       — Referências do DOM e estado inicial alinhado
     3. IntroEntrance    — Sequência progressiva de abertura
     4. AmbientMotion    — Loops suaves e independentes (página parada)
     5. ScrollParallax   — Profundidade e câmera virtual + transição pro Sobre
     6. AboutAndProjects — Notebook, cachoeira de código e carrossel
   ===================================================================== */

const LEVE = document.documentElement.classList.contains('leve');
// celular em pé ou deitado
const CELULAR = '(max-width: 767px), (max-height: 500px) and (pointer: coarse) and (max-width: 1023px)';

const SCENE_CONFIG = {
  // Escala inicial de segurança (> 1) para evitar bordas vazias durante o parallax
  baseScale: {
    background: 1.08,
    person: 1.08,
    computer: 1.08,
    elements: 1.04,
  },

  // Movimento ambiente sutil (executado em wrappers internos para não conflitar com scroll)
  ambient: {
    background: { scale: 1.012, x: 4, duration: 11 },
    person: { y: -5, duration: 5.4 },
    computer: { y: -1.6, duration: 7.2 },
    elements: { y: -9, x: 5, opacity: 0.93, duration: 4.4 },
    light: { opacity: 1, duration: 6.5 },
  },

  // Intensidade do parallax e dispersão por breakpoint
  scroll: {
    desktop: {
      pinEnd: '+=78%',
      scrub: 0.85,
      bg: { yPercent: 4, scale: 1.13 },
      person: { xPercent: -1.8, yPercent: -2.6, scale: 1.1, exitX: -4.5, exitY: 5 },
      computer: { xPercent: 2.0, yPercent: -3.4, scale: 1.11, exitX: 5.5, exitY: 4 },
      elements: { xPercent: 5.5, yPercent: -9.5, scale: 1.14, exitX: 11, exitY: -19, exitScale: 0.9 },
    },
    tablet: {
      pinEnd: '+=58%',
      scrub: 0.75,
      bg: { yPercent: 3, scale: 1.11 },
      person: { xPercent: -1.2, yPercent: -2.0, scale: 1.09, exitX: -3, exitY: 4 },
      computer: { xPercent: 1.4, yPercent: -2.5, scale: 1.095, exitX: 3.5, exitY: 3 },
      elements: { xPercent: 3.8, yPercent: -6.5, scale: 1.11, exitX: 7.5, exitY: -13, exitScale: 0.92 },
    },
    mobile: {
      pinEnd: '+=60%', // intro fica fixa enquanto a animação acontece
      scrub: 0.6,
      bg: { yPercent: 3, scale: 1.1 },
      person: { xPercent: -0.8, yPercent: -1.5, scale: 1.08, exitX: -2, exitY: 3 },
      computer: { xPercent: 0.8, yPercent: -1.8, scale: 1.08, exitX: 2, exitY: 2.5 },
      elements: { xPercent: 2.5, yPercent: -4.5, scale: 1.09, exitX: 5, exitY: -9, exitScale: 0.94 },
    },
  },
};

/* =====================================================================
   2. SCENE SETUP
   ===================================================================== */
const SceneSetup = {
  getRefs() {
    return {
      topbar: document.querySelector('.topbar'),
      intro: document.querySelector('.intro'),
      bg: document.querySelector('[data-layer="background"]'),
      person: document.querySelector('[data-layer="person"]'),
      computer: document.querySelector('[data-layer="computer"]'),
      elements: document.querySelector('[data-layer="elements"]'),
      light: document.querySelector('.scene-light'),
      fadeOut: document.querySelector('.scene-fade-out'),
      copy: document.querySelector('.intro-copy'),
      copyItems: document.querySelectorAll('.intro-copy > *'),
      scrollBar: document.querySelector('.intro-scroll-bar'),
      scrollHint: document.querySelector('.intro-scroll-hint'),
      aboutCopyItems: document.querySelectorAll('.about-copy > *'),
      laptopRig: document.querySelector('.laptop-rig'),
    };
  },

  bindHeaderScroll(topbar) {
    if (!topbar) return;
    const update = () => {
      topbar.classList.toggle('is-scrolled', window.scrollY > 36);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
  },

  applyBaseScale(refs) {
    if (!refs.bg) return;
    gsap.set(refs.bg, { scale: SCENE_CONFIG.baseScale.background });
    gsap.set(refs.person, { scale: SCENE_CONFIG.baseScale.person });
    gsap.set(refs.computer, { scale: SCENE_CONFIG.baseScale.computer });
    gsap.set(refs.elements, { scale: SCENE_CONFIG.baseScale.elements });
  },
};

/* =====================================================================
   3. INTRO ENTRANCE — Animação curta e progressiva ao abrir a página
   ===================================================================== */
const IntroEntrance = {
  play(refs) {
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
    });

    // Etapa 1 — Fundo aparece primeiro com zoom-out sutil
    tl.from(refs.bg.querySelector('img'), { opacity: 0, duration: 0.9, clearProps: 'opacity' }, 0);
    tl.from(refs.bg, {
      scale: SCENE_CONFIG.baseScale.background + 0.05,
      duration: 0.9,
    }, 0);

    // Etapa 2 — Desenvolvedor entra suavemente pela esquerda
    tl.from(refs.person.querySelector('img'), { opacity: 0, duration: 0.85, clearProps: 'opacity' }, 0.16);
    tl.from(refs.person, {
      x: -18,
      y: 10,
      duration: 0.85,
    }, 0.16);

    // Etapa 3 — Computador entra suavemente pela direita
    tl.from(refs.computer.querySelector('img'), { opacity: 0, duration: 0.85, clearProps: 'opacity' }, 0.28);
    tl.from(refs.computer, {
      x: 20,
      y: 8,
      duration: 0.85,
    }, 0.28);

    // Etapa 4 — Elementos gráficos flutuantes surgem com leve elevação
    tl.from(refs.elements.querySelector('img'), { opacity: 0, duration: 0.8, clearProps: 'opacity' }, 0.44);
    tl.from(refs.elements, {
      y: 16,
      scale: SCENE_CONFIG.baseScale.elements - 0.04,
      duration: 0.8,
    }, 0.44);

    // Etapa 5 — Título, descrição e CTA aparecem em seguida
    tl.from(refs.copyItems, {
      opacity: 0,
      y: 22,
      duration: 0.7,
      stagger: 0.09,
      clearProps: 'opacity',
    }, 0.52);

    return tl;
  },
};

/* =====================================================================
   4. AMBIENT MOTION — Movimento discreto em loop quando parado
   (Usa apenas .scene-layer-ambient para jamais competir com o scroll)
   ===================================================================== */
const AmbientMotion = {
  start(refs) {
    if (LEVE) return () => {};
    const tweens = [];
    const bgInner = refs.bg?.querySelector('.scene-layer-ambient');
    const personInner = refs.person?.querySelector('.scene-layer-ambient');
    const computerInner = refs.computer?.querySelector('.scene-layer-ambient');
    const elementsInner = refs.elements?.querySelector('.scene-layer-ambient');

    const phone = matchMedia(CELULAR).matches;

    if (bgInner && !phone) {
      tweens.push(
        gsap.to(bgInner, {
          scale: SCENE_CONFIG.ambient.background.scale,
          x: SCENE_CONFIG.ambient.background.x,
          duration: SCENE_CONFIG.ambient.background.duration,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })
      );
    }

    if (personInner) {
      tweens.push(
        gsap.to(personInner, {
          y: SCENE_CONFIG.ambient.person.y,
          duration: SCENE_CONFIG.ambient.person.duration,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })
      );
    }

    if (computerInner) {
      tweens.push(
        gsap.to(computerInner, {
          y: SCENE_CONFIG.ambient.computer.y,
          duration: SCENE_CONFIG.ambient.computer.duration,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })
      );
    }

    if (elementsInner) {
      tweens.push(
        gsap.to(elementsInner, {
          y: SCENE_CONFIG.ambient.elements.y,
          x: SCENE_CONFIG.ambient.elements.x,
          opacity: SCENE_CONFIG.ambient.elements.opacity,
          duration: SCENE_CONFIG.ambient.elements.duration,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })
      );
    }

    if (refs.light && !phone) {
      tweens.push(
        gsap.to(refs.light, {
          opacity: SCENE_CONFIG.ambient.light.opacity,
          duration: SCENE_CONFIG.ambient.light.duration,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })
      );
    }

    const watcher = new IntersectionObserver(([entry]) => {
      tweens.forEach((t) => t.paused(!entry.isIntersecting));
    });
    watcher.observe(refs.intro);

    return () => { watcher.disconnect(); tweens.forEach((t) => t.kill()); };
  },
};

/* =====================================================================
   5. SCROLL PARALLAX & INTRO TRANSITION — Câmera virtual + saída pro Sobre
   ===================================================================== */
/* Na ida e na volta, depois de um trecho rolado, a página completa o caminho sozinha */
const AutoAdvance = {
  trigger: null,
  init() {
    let tween = null, way = 0, dir = 0, last = window.scrollY, byUser = false, touching = false;
    let start = window.scrollY, lastInput = 0; // onde o gesto atual começou
    const stop = () => { tween?.kill(); tween = null; };

    const go = () => {
      const st = this.trigger;
      if (!st || tween || !byUser || touching || !dir) return;
      const y = window.scrollY;
      const about = document.querySelector('.about').getBoundingClientRect().top + y;
      const step = st.end * 0.65; // quanto rolar antes de assumir
      if (start > about + 40) return; // o gesto veio de outra seção
      let target = null;
      if (dir > 0 && y >= step && y < about - 2) target = about;
      if (dir < 0 && y <= about - step && y > 2) target = 0;
      if (target === null) return;

      way = dir;
      byUser = false;
      const pos = { y };
      tween = gsap.to(pos, {
        y: target,
        duration: 1,
        ease: 'sine.inOut',
        onUpdate: () => window.scrollTo({ top: pos.y, behavior: 'instant' }),
        onComplete: () => { tween = null; },
      });
    };

    addEventListener('scroll', () => {
      const y = window.scrollY;
      if (!tween && y !== last) dir = Math.sign(y - last);
      last = y;
      go();
    }, { passive: true });

    // rolar no sentido contrário ou tocar na tela devolve o controle
    addEventListener('wheel', (e) => {
      if (tween && Math.sign(e.deltaY) !== way) stop();
      const now = performance.now();
      if (now - lastInput > 250) start = last; // posição antes deste gesto
      lastInput = now;
      byUser = true;
    }, { passive: true });
    addEventListener('touchstart', () => { stop(); touching = true; byUser = true; start = last; }, { passive: true });
    addEventListener('touchend', () => { touching = false; go(); }, { passive: true });
    addEventListener('touchcancel', () => { touching = false; }, { passive: true });
    addEventListener('keydown', (e) => { stop(); byUser = true; if (!e.repeat) start = last; });
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') byUser = false; });
    addEventListener('click', (e) => { if (e.target.closest('a')) { stop(); byUser = false; } });
  },
};

const ScrollParallax = {
  create(refs, preset) {
    if (window.matchMedia('(max-aspect-ratio: 5/4)').matches) {
      const { yPercent, scale } = preset.bg;
      const onDesk = { xPercent: 0, yPercent, scale, exitX: 0, exitY: yPercent };
      preset = { ...preset, person: onDesk, computer: onDesk };
    }
    const usePin = Boolean(preset.pinEnd);

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: refs.intro,
        start: 0, // a intro é o topo da página; evita medida errada ao recarregar no meio
        end: usePin ? preset.pinEnd : 'bottom top',
        scrub: preset.scrub,
        pin: usePin,
        anticipatePin: usePin ? 1 : 0,
        invalidateOnRefresh: true,
      },
    });

    // Barra de progresso discreta na base da intro
    if (refs.scrollBar) {
      tl.to(refs.scrollBar, { scaleX: 1, duration: 1 }, 0);
    }

    // FASE 1 (0 → 0.50): Aprofundamento — velocidades independentes
    tl.fromTo(refs.copy, { opacity: 1 }, {
      y: -48,
      opacity: 0,
      immediateRender: false,
      duration: 0.34,
      ease: 'power1.in',
    }, 0);

    if (refs.scrollHint) {
      tl.fromTo(refs.scrollHint, { opacity: 1 }, { opacity: 0,
      immediateRender: false, duration: 0.18 }, 0);
    }

    tl.to(refs.bg, {
      yPercent: preset.bg.yPercent,
      scale: preset.bg.scale,
      duration: 1,
    }, 0);

    tl.to(refs.person, {
      xPercent: preset.person.xPercent,
      yPercent: preset.person.yPercent,
      scale: preset.person.scale,
      duration: 0.55,
    }, 0);

    tl.to(refs.computer, {
      xPercent: preset.computer.xPercent,
      yPercent: preset.computer.yPercent,
      scale: preset.computer.scale,
      duration: 0.55,
    }, 0);

    tl.to(refs.elements, {
      xPercent: preset.elements.xPercent,
      yPercent: preset.elements.yPercent,
      scale: preset.elements.scale,
      duration: 0.48,
    }, 0);

    // FASE 2 (0.46 → 0.90): Dispersão suave dos elementos gráficos
    tl.fromTo(refs.elements, { opacity: 1 }, {
      xPercent: preset.elements.exitX,
      yPercent: preset.elements.exitY,
      scale: preset.elements.exitScale,
      opacity: 0,
      immediateRender: false,
      duration: 0.44,
      ease: 'power1.in',
    }, 0.46);

    // FASE 3 (0.55 → 1.0): Saída coordenada e continuidade escura para o Sobre
    tl.fromTo(refs.person, { opacity: 1 }, {
      xPercent: preset.person.exitX,
      yPercent: preset.person.exitY,
      opacity: 0,
      immediateRender: false,
      duration: 0.45,
      ease: 'power1.in',
    }, 0.55);

    tl.fromTo(refs.computer, { opacity: 1 }, {
      xPercent: preset.computer.exitX,
      yPercent: preset.computer.exitY,
      opacity: 0,
      immediateRender: false,
      duration: 0.45,
      ease: 'power1.in',
    }, 0.55);

    if (refs.fadeOut) {
      tl.to(refs.fadeOut, {
        opacity: 0.94,
        duration: 0.42,
        ease: 'power1.inOut',
      }, 0.58);
    }

    AutoAdvance.trigger = tl.scrollTrigger;
    return tl;
  },
};

/* =====================================================================
   6. ABOUT, CODE WATERFALL & PROJECTS CAROUSEL
   ===================================================================== */
const AboutAndProjects = {
  initCarousel() {
    const deck = document.querySelector('.deck');
    const cards = [...document.querySelectorAll('.deck-card')];
    const items = [...document.querySelectorAll('.work-item')];
    const counter = document.querySelector('.counter');
    const progressBar = document.querySelector('.progress i');
    if (!deck || !cards.length) return;
    let active = 0;

    const still = matchMedia('(prefers-reduced-motion: reduce)');

    // step: 1 avança, -1 volta, 0 só desenha
    function render(step) {
      const n = cards.length;
      cards.forEach((card, i) => {
        const d = (i - active + n) % n;

        // guarda onde o card está agora, mesmo no meio de um movimento
        const cs = getComputedStyle(card);
        const from = { transform: cs.transform, opacity: cs.opacity, zIndex: cs.zIndex };
        card.getAnimations().forEach((anim) => anim.cancel());

        card.classList.remove('active', 'next-card', 'last-card');
        card.classList.add(d === 0 ? 'active' : d === 1 ? 'next-card' : 'last-card');
        if (!step || still.matches) return;

        const end = getComputedStyle(card);
        const to = { transform: end.transform, opacity: end.opacity, zIndex: end.zIndex };
        const out = { transform: 'translateX(-65%) scale(.94)', opacity: 0, zIndex: 4 };
        // mesma posição do último card definida no CSS (muda conforme a tela)
        const hidden = { transform: getComputedStyle(deck).getPropertyValue('--p2').trim(), opacity: 0, zIndex: 1 };
        from.zIndex = Number(from.zIndex);
        to.zIndex = Number(to.zIndex);

        let frames = [from, to];
        if (step === 1 && d === n - 1) {
          // sai pela esquerda e reaparece no fim do baralho
          frames = [{ ...from, zIndex: 4 }, { ...out, offset: 0.5 }, { ...hidden, offset: 0.51 }, to];
        } else if (step === -1 && d === 0) {
          // some no fim do baralho e volta pela esquerda
          frames = [{ ...from, zIndex: 1 }, { ...hidden, offset: 0.4 }, { ...out, offset: 0.41 }, { ...to, zIndex: 4 }];
        }
        card.animate(frames, { duration: 800, easing: 'cubic-bezier(.3,.7,.2,1)' });
      });
      items.forEach((item, i) => item.classList.toggle('active', i === active));
      if (counter) counter.innerHTML = `0${active + 1} <i>/ 0${n}</i>`;
      if (progressBar) progressBar.style.width = `${((active + 1) / n) * 100}%`;
    }

    const move = (step) => {
      active = (active + step + cards.length) % cards.length;
      render(step);
    };

    document.querySelector('.next')?.addEventListener('click', () => move(1));
    document.querySelector('.prev')?.addEventListener('click', () => move(-1));
    deck.addEventListener('click', (e) => { if (e.target.closest('.next-card')) move(1); });

    let startX = 0, startY = 0;
    deck.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    deck.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
    }, { passive: true });

    render(0);

    // mede as imagens para o card ter a mesma proporção delas (e só busca a de computador no celular se faltar a vertical)
    const phone = matchMedia('(max-width: 767px)').matches;
    const desktop = matchMedia('(min-width: 1024px)').matches;
    if (!phone && !desktop) return; // no tablet o card continua 3:4
    const work = document.querySelector('.work');
    cards.forEach((card) => {
      const url = card.style.getPropertyValue(phone ? '--foto-mobile' : '--foto').match(/'(.+)'/)?.[1];
      if (!url) return;
      const img = new Image();
      img.onload = () => work.style.setProperty(phone ? '--r-cel' : '--r-pc', (img.naturalHeight / img.naturalWidth).toFixed(4));
      if (phone) img.onerror = () => card.classList.add('sem-mobile');
      img.src = url;
    });
  },

  initScrollReveals(refs) {
    if (refs.aboutCopyItems.length) {
      gsap.from(refs.aboutCopyItems, {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about',
          start: 'top 76%',
          once: true,
        },
      });
    }

    if (refs.laptopRig) {
      // notebook e linhas (.trails, criado em trails.js) surgem juntos
      const reveal = () => ({ trigger: '.about-visual', start: 'top 84%', end: 'top 32%', scrub: 0.9 });
      const phone = matchMedia(CELULAR).matches;
      gsap.from(refs.laptopRig, { y: 70, opacity: 0, scale: 0.94, scrollTrigger: reveal() });
      gsap.from('.trails', { opacity: 0, ...(phone ? {} : { y: 70, scale: 0.94 }), scrollTrigger: reveal() });
    }

  },
};

/* =====================================================================
   INICIALIZAÇÃO
   ===================================================================== */
function initPortfolio() {
  const refs = SceneSetup.getRefs();
  SceneSetup.bindHeaderScroll(refs.topbar);
  AboutAndProjects.initCarousel();

  // Fallback seguro caso GSAP não carregue
  if (!window.gsap || !window.ScrollTrigger) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.clearScrollMemory('manual'); // o ScrollTrigger também guarda a posição
  if (!LEVE) AutoAdvance.init();

  const mm = gsap.matchMedia();

  // Acessibilidade: respeita preferência de movimento reduzido
  mm.add('(prefers-reduced-motion: reduce)', () => {
    SceneSetup.applyBaseScale(refs);
    gsap.set([refs.bg, refs.person, refs.computer, refs.elements, refs.copy], {
      opacity: 1,
      clearProps: 'x,y,xPercent,yPercent',
    });
  });

  // Desktop (>= 1024px)
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    SceneSetup.applyBaseScale(refs);
    const entrance = IntroEntrance.play(refs);
    const stopAmbient = AmbientMotion.start(refs);
    const scrollTl = ScrollParallax.create(refs, SCENE_CONFIG.scroll.desktop);
    AboutAndProjects.initScrollReveals(refs);

    return () => {
      entrance.kill();
      stopAmbient();
      scrollTl.kill();
    };
  });

  // Tablet (768px – 1023px)
  mm.add('(min-width: 768px) and (max-width: 1023px) and (min-height: 501px) and (prefers-reduced-motion: no-preference), (min-width: 768px) and (max-width: 1023px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    SceneSetup.applyBaseScale(refs);
    const entrance = IntroEntrance.play(refs);
    const stopAmbient = AmbientMotion.start(refs);
    const scrollTl = ScrollParallax.create(refs, SCENE_CONFIG.scroll.tablet);
    AboutAndProjects.initScrollReveals(refs);

    return () => {
      entrance.kill();
      stopAmbient();
      scrollTl.kill();
    };
  });

  // Celular (<= 767px) — parallax reduzido e sem pin prolongado
  mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference), (max-height: 500px) and (pointer: coarse) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
    SceneSetup.applyBaseScale(refs);
    const entrance = IntroEntrance.play(refs);
    const stopAmbient = AmbientMotion.start(refs);
    const scrollTl = ScrollParallax.create(refs, SCENE_CONFIG.scroll.mobile);
    AboutAndProjects.initScrollReveals(refs);

    return () => {
      entrance.kill();
      stopAmbient();
      scrollTl.kill();
    };
  });
}

window.ScrollTrigger?.config({ ignoreMobileResize: true });

document.addEventListener('DOMContentLoaded', initPortfolio);

/* Contato por cima dos Projetos: o navegador fixa o bloco (sticky), sem mover nada a cada quadro.
   Ele para quando o conteúdo acaba; o respiro (margin-top do Contato) passa antes de o Contato aparecer. */
(() => {
  const stack = document.querySelector('.stack');
  const projects = document.querySelector('.projects');
  if (!stack || !projects) return;

  const place = () => {
    // o fim do bloco para no fim da tela (lvh não muda com a barra do navegador)
    stack.style.top = `calc(100lvh - ${stack.offsetHeight}px)`;
    stack.style.position = 'sticky';
  };
  new ResizeObserver(place).observe(stack);
  addEventListener('resize', place);

  // com o bloco fixado, o link nativo erraria o destino: calcula a posição original
  addEventListener('click', (e) => {
    const link = e.target.closest('a[href="#inicio"], a[href="#sobre"], a[href="#projetos"]');
    if (!link) return;
    e.preventDefault();
    const start = stack.previousElementSibling.getBoundingClientRect().bottom + scrollY;
    // a intro fica fixada pela animação: o destino dela é sempre o topo da página
    const top = link.hash === '#inicio' ? 0 : start + document.querySelector(link.hash).offsetTop;
    scrollTo({ top, behavior: 'smooth' });
  });
})();

/* liga o desfoque quando o Contato já subiu um pouco (sem cálculo a cada quadro) */
(() => {
  const main = document.querySelector('main');
  const contact = document.querySelector('.contact');
  if (!main || !contact) return;
  new IntersectionObserver(([entry]) => {
    main.classList.toggle('contato-aberto', entry.intersectionRatio >= 0.2);
  }, { threshold: [0, 0.2] }).observe(contact);
})();

/* "Contato" em qualquer ponto da página: uma cópia da seção sobe por cima, sem rolar */
(() => {
  const contact = document.querySelector('.contact');
  if (!contact) return;

  const shade = document.createElement('div');
  shade.className = 'sheet-shade';
  const sheet = contact.cloneNode(true);
  sheet.removeAttribute('id');
  sheet.classList.add('contact-sheet');
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-label', 'Contato');
  const x = document.createElement('button');
  x.type = 'button';
  x.className = 'sheet-close';
  x.setAttribute('aria-label', 'Fechar contato');
  x.textContent = '×';
  sheet.prepend(x);
  document.body.append(shade, sheet);

  const isOpen = () => sheet.classList.contains('open');
  const set = (v) => {
    sheet.classList.toggle('open', v);
    shade.classList.toggle('open', v);
  };

  addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    if (link.hash !== '#contato') return set(false);
    e.preventDefault();
    // se a seção real já está aparecendo, só termina de rolar até ela
    if (contact.getBoundingClientRect().top < innerHeight) {
      scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    } else set(true);
  });
  x.addEventListener('click', () => set(false));
  shade.addEventListener('click', () => set(false));

  // rolar a página (fora do painel) ou apertar Esc e setas fecha
  const away = (e) => { if (isOpen() && !sheet.contains(e.target)) set(false); };
  addEventListener('wheel', away, { passive: true });
  addEventListener('touchmove', away, { passive: true });
  addEventListener('keydown', (e) => {
    if (isOpen() && /^(Escape|Arrow|Page|Home|End)/.test(e.key)) set(false);
  });
  // deslizar o painel para baixo também fecha
  let y0 = 0;
  sheet.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  sheet.addEventListener('touchend', (e) => {
    if (sheet.scrollTop <= 0 && e.changedTouches[0].clientY - y0 > 60) set(false);
  }, { passive: true });
})();
