// Linhas que saem do notebook e chegam aos cards de projeto
(() => {
  const main = document.querySelector('main');
  const stage = document.querySelector('.laptop-stage');
  const carousel = document.querySelector('.deck');
  if (!main || !stage || !carousel) return;

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'trails');
  svg.setAttribute('aria-hidden', 'true');
  main.appendChild(svg);

  const add = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return svg.appendChild(el);
  };

  // posição sem contar as transformações das animações
  const pos = (el) => {
    let x = 0, y = 0;
    for (let n = el; n && n !== main; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };

  function draw() {
    svg.replaceChildren();
    const b = pos(carousel), a = pos(stage);
    const card = carousel.querySelector('.deck-card.active');
    if (!card) return;
    const W = main.offsetWidth;
    const mobile = innerWidth < 768;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const total = 20; // mesma densidade no celular e no computador
    const top = b.y + card.offsetTop;
    const left = b.x + card.offsetLeft;
    svg.style.height = `${top + card.offsetHeight}px`;
    // a entrada escala a partir do notebook, não do meio da página
    svg.style.transformOrigin = `${a.x + a.w / 2}px ${a.y + a.h / 2}px`;

    // pontos do trajeto [x, y, abertura em x, abertura em y]
    // o primeiro ponto fica escondido atrás do notebook e o último atrás dos cards
    const y1 = a.y + a.h * (mobile ? 1.05 : 0.98);
    const pts = mobile ? [
      [a.x + a.w * 0.72, a.y + a.h * 0.34, 0, 80],
      [a.x + a.w * 1.0, a.y + a.h * 0.46, 12, 90],
      [W * 0.86, y1, 80, 0],
      [W * 0.58, y1 + (top - y1) * 0.57, 80, 0],
      [W * 0.84, top - 85, 90, 0],
      [W * 0.68, top + 70, 80, 20],
    ] : [
      [a.x + a.w * 0.72, a.y + a.h * 0.34, 0, 140],
      [a.x + a.w * 1.03, a.y + a.h * 0.43, 20, 160],
      [W * 0.945, y1, 100, 30],
      [W * 0.76, y1 + (top - y1) * 0.62, 60, 0],
      [W * 0.93, top - 70, 70, 0],
      [left + card.offsetWidth * 0.8, top + 130, 20, 130],
    ];

    // curva suave passando por todos os pontos; k vai de -0.5 a 0.5
    const curve = (k) => {
      const p = pts.map(([x, y, ox, oy], n) => [
        Math.min(W - 6, x + k * ox + Math.sin(k * 19 + n * 2) * (n ? 7 : 0)),
        y + k * oy,
      ]);
      let d = `M${p[0]}`;
      for (let n = 0; n < p.length - 1; n++) {
        const p0 = p[n - 1] || p[n], p1 = p[n], p2 = p[n + 1], p3 = p[n + 2] || p2;
        d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6}`
          + ` ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2}`;
      }
      return d;
    };

    // volume: halos largos e quase transparentes no centro do feixe
    [[110, 0.025], [60, 0.04], [26, 0.06], [8, 0.1]].forEach(([w, o]) => {
      add('path', { d: curve(0), class: 'halo', 'stroke-width': w, 'stroke-opacity': o });
    });

    const words = ['const site = ideia();', '<section>', 'gsap.to(card)', 'display: grid;', 'await deploy()', '{ design }'];

    for (let i = 0; i < total; i++) {
      const d = curve(i / (total - 1) - 0.5);
      add('path', {
        d, id: `fio${i}`, class: 'base',
        stroke: i % 3 ? '#9b84e9' : '#657da9',
        'stroke-width': [0.6, 1, 1.8][i % 3],
        'stroke-opacity': [0.55, 0.35, 0.22][(i * 2) % 3],
      });

      if (i % 3 === 0) {
        ['glow', 'core'].forEach((c) => {
          add('path', { d, class: c, pathLength: 1000 }).style.animationDelay = `${-i * 0.37}s`;
        });
      }

      if (i % 2 === 1) {
        const text = add('text', { dy: -3 });
        const tp = document.createElementNS(NS, 'textPath');
        const start = 8 + (i * 13) % 45;
        tp.setAttribute('href', `#fio${i}`);
        tp.setAttribute('startOffset', `${start}%`);
        tp.textContent = `${words[i % 6]}      ${words[(i + 3) % 6]}`;
        text.appendChild(tp);
        if (!still) {
          const move = document.createElementNS(NS, 'animate');
          Object.entries({ attributeName: 'startOffset', values: `${start}%;${start + 30}%`, dur: '14s', repeatCount: 'indefinite' })
            .forEach(([k, v]) => move.setAttribute(k, v));
          tp.appendChild(move);
        }
      }
    }

    // partículas espalhadas em volta do feixe
    const spine = svg.querySelector('.halo');
    const len = spine.getTotalLength();
    for (let i = 0; i < 70; i++) {
      const p = spine.getPointAtLength(len * ((i * 0.618) % 1));
      add('circle', {
        cx: p.x + Math.sin(i * 12.9) * 80, cy: p.y + Math.cos(i * 7.3) * 40,
        r: 0.6 + (i % 4) * 0.4, fill: '#c2b6ea', 'fill-opacity': 0.2 + (i % 3) * 0.15,
      });
    }
  }

  let timer;
  const redraw = () => { clearTimeout(timer); timer = setTimeout(draw, 150); };
  addEventListener('load', redraw);
  addEventListener('resize', redraw);
  new ResizeObserver(redraw).observe(main);
})();
