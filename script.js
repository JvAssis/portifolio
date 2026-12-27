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
      projectActive: document.querySelector('.deck-card.active'),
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
    const tweens = [];
    const bgInner = refs.bg?.querySelector('.scene-layer-ambient');
    const personInner = refs.person?.querySelector('.scene-layer-ambient');
    const computerInner = refs.computer?.querySelector('.scene-layer-ambient');
    const elementsInner = refs.elements?.querySelector('.scene-layer-ambient');

    if (bgInner) {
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

    if (refs.light) {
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

    return () => tweens.forEach((t) => t.kill());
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
  buildCodeWaterfall() {
    const waterfall = document.querySelector('.code-waterfall');
    if (!waterfall) return;

    const snippets = [
      '<section>',
      'display: grid;',
      'const site =',
      '<article>',
      'transform:',
      'opacity: 1;',
      '</section>',
      'gap: 24px;',
      '<main>',
      'return ui;',
      'overflow:',
      '<span>',
      '</main>',
      'flex: 1;',
    ];

    waterfall.innerHTML = '';
    const columns = window.innerWidth < 768 ? 14 : 22;

    for (let i = 0; i < columns; i++) {
      const col = document.createElement('span');
      col.className = 'code-column';
      col.textContent = Array.from(
        { length: 10 },
        (_, j) => snippets[(i + j * 3) % snippets.length]
      ).join('   ');
      col.style.animationDuration = `${4.8 + (i % 6) * 0.6}s`;
      col.style.animationDelay = `${-Math.random() * 6}s`;
      col.style.opacity = `${0.32 + (i % 5) * 0.14}`;
      waterfall.appendChild(col);
    }
  },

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
        const from = { transform: cs.transform, opacity: cs.opacity, filter: cs.filter, zIndex: cs.zIndex };
        card.getAnimations().forEach((anim) => anim.cancel());

        card.classList.remove('active', 'next-card', 'last-card');
        card.classList.add(d === 0 ? 'active' : d === 1 ? 'next-card' : 'last-card');
        if (!step || still.matches) return;

        const end = getComputedStyle(card);
        const to = { transform: end.transform, opacity: end.opacity, filter: end.filter, zIndex: end.zIndex };
        const out = { transform: 'translateX(-65%) scale(.94)', opacity: 0, filter: 'none', zIndex: 4 };
        // mesma posição do último card definida no CSS (muda conforme a tela)
        const hidden = { transform: getComputedStyle(deck).getPropertyValue('--p2').trim(), opacity: 0, filter: 'brightness(.35)', zIndex: 1 };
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

    let startX = 0;
    deck.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    deck.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1);
    }, { passive: true });

    render(0);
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
      gsap.from([refs.laptopRig, '.trails'], {
        y: 70,
        opacity: 0,
        scale: 0.94,
        scrollTrigger: {
          trigger: '.about-visual',
          start: 'top 84%',
          end: 'top 32%',
          scrub: 0.9,
        },
      });
    }

    if (refs.projectActive) {
      gsap.from('.deck-wrap', {
        y: 45,
        opacity: 0,
        scrollTrigger: {
          trigger: '.deck',
          start: 'top 84%',
          end: 'top 42%',
          scrub: 0.85,
        },
      });
    }

  },
};

/* =====================================================================
   INICIALIZAÇÃO
   ===================================================================== */
function initPortfolio() {
  const refs = SceneSetup.getRefs();
  SceneSetup.bindHeaderScroll(refs.topbar);
  AboutAndProjects.buildCodeWaterfall();
  AboutAndProjects.initCarousel();

  // Fallback seguro caso GSAP não carregue
  if (!window.gsap || !window.ScrollTrigger) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.clearScrollMemory('manual'); // o ScrollTrigger também guarda a posição
  AutoAdvance.init();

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
  mm.add('(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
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
  mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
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

/* Contato como painel: a rolagem termina nos Projetos e um NOVO gesto chama o Contato.
   Nada é reposicionado durante a rolagem, por isso não treme no celular. */
(() => {
  const main = document.querySelector('main');
  const contact = document.querySelector('.contact');
  const projects = document.querySelector('.projects');
  if (!main || !contact || !projects) return;

  const call = document.createElement('button');
  call.type = 'button';
  call.className = 'call-contact';
  call.textContent = 'Contato ↑';
  projects.appendChild(call);
  main.classList.add('painel');

  const atEnd = () => scrollY + innerHeight >= document.documentElement.scrollHeight - 8;
  const isOpen = () => main.classList.contains('contato-aberto');
  const open = (v) => main.classList.toggle('contato-aberto', v);
  let wanted = false; // clicou num link de contato e ainda está rolando até o fim

  const goContact = () => {
    if (atEnd()) return open(true);
    wanted = true;
    scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
  };
  call.addEventListener('click', goContact);
  addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    if (link.hash === '#contato') { e.preventDefault(); goContact(); }
    else { wanted = false; open(false); }
  });
  addEventListener('load', () => { if (location.hash === '#contato') goContact(); });

  addEventListener('scroll', () => {
    if (wanted && atEnd()) { wanted = false; open(true); }
    else if (isOpen() && !atEnd()) open(false);
  }, { passive: true });

  // toque: só vale se o dedo encostou quando a página JÁ estava no fim
  let y0 = 0, readyTouch = false;
  addEventListener('touchstart', (e) => { wanted = false; y0 = e.touches[0].clientY; readyTouch = atEnd(); }, { passive: true });
  addEventListener('touchend', (e) => {
    const dy = e.changedTouches[0].clientY - y0;
    if (dy < -40 && readyTouch) open(true);
    if (dy > 40) open(false);
  }, { passive: true });

  // mouse/trackpad: a inércia do mesmo gesto não conta, precisa de uma pausa
  let last = 0, readyWheel = false, sum = 0;
  addEventListener('wheel', (e) => {
    const now = performance.now();
    if (now - last > 220) { readyWheel = atEnd(); sum = 0; }
    last = now;
    wanted = false;
    sum += e.deltaY;
    if (sum > 40 && readyWheel) open(true);
    if (e.deltaY < 0) open(false);
  }, { passive: true });

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'ArrowUp' || e.key === 'PageUp') open(false);
    else if (!e.repeat && atEnd() && (e.key === 'ArrowDown' || e.key === 'PageDown')) open(true);
  });
})();
