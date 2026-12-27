// Linhas que saem do notebook e chegam aos cards de projeto
(() => {
  const main = document.querySelector('.stack');
  const stage = document.querySelector('.laptop-stage');
  const carousel = document.querySelector('.deck');
  if (!main || !stage || !carousel) return;

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  // .trails agrupa o SVG (parado, desenhado uma vez) e o canvas (só o que se move)
  const box = document.createElement('div');
  box.className = 'trails';
  box.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d'); // pulsos de luz
  const letters = document.createElement('canvas'); // letras, redesenhadas bem menos vezes
  const lctx = letters.getContext('2d');
  box.append(svg, letters, canvas);
  const root = document.documentElement;
  const LEVE = root.classList.contains('leve');
  const touch = matchMedia('(pointer: coarse)').matches;
  // cada letra é desenhada uma vez e depois só copiada
  const glyphs = new Map();
  const glyph = (ch, dpr) => {
    let g = glyphs.get(ch + dpr);
    if (!g) {
      g = document.createElement('canvas');
      g.width = g.height = Math.ceil(16 * dpr);
      const c = g.getContext('2d');
      c.scale(dpr, dpr); c.font = '8px monospace'; c.fillStyle = 'rgba(194,182,234,.5)';
      c.fillText(ch, 4, 11);
      glyphs.set(ch + dpr, g);
    }
    return g;
  };
  // não desenha enquanto a página rola (telas de toque) nem com o Contato por cima
  let busy = 0, lastText = 0, drawnTop = -1;
  if (touch || LEVE) addEventListener('scroll', () => { busy = performance.now() + 150; }, { passive: true });
  const covered = () => main.closest('.contato-aberto') || document.querySelector('.contact-sheet.open');
  main.appendChild(box);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pulses = [], texts = [], height = 0;

  // pontos prontos a cada 6px, para não consultar o SVG durante a animação
  const sample = (path) => {
    const len = path.getTotalLength(), n = Math.ceil(len / 6), pts = [];
    for (let i = 0; i <= n; i++) pts.push(path.getPointAtLength(len * i / n));
    return { len, at: (s) => {
      const f = Math.max(0, Math.min(n - 0.001, s / len * n)), i = f | 0, a = pts[i], b = pts[i + 1], t = f - i;
      return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, b.x - a.x, b.y - a.y];
    } };
  };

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
    pulses = []; texts = [];
    const b = pos(carousel), a = pos(stage);
    const card = carousel.querySelector('.deck-card.active');
    if (!card) return;
    const W = main.offsetWidth;
    const mobile = innerWidth < 768;
    const total = 20; // mesma densidade no celular e no computador
    const top = b.y + card.offsetTop;
    const left = b.x + card.offsetLeft;
    height = top + card.offsetHeight;
    box.style.height = svg.style.height = `${height}px`;
    // a entrada escala a partir do notebook, não do meio da página
    box.style.transformOrigin = `${a.x + a.w / 2}px ${a.y + a.h / 2}px`;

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
      const path = add('path', {
        d, class: 'base',
        stroke: i % 3 ? '#9b84e9' : '#657da9',
        'stroke-width': [0.6, 1, 1.8][i % 3],
        'stroke-opacity': [0.55, 0.35, 0.22][(i * 2) % 3],
      });
      const hasPulse = i % 3 === 0, hasText = i % 2 === 1;
      if (!hasPulse && !hasText) continue;
      const line = sample(path);
      if (hasPulse) pulses.push({ line, delay: i * 0.37 });
      if (hasText) texts.push({ line, start: (8 + (i * 13) % 45) / 100, text: `${words[i % 6]}      ${words[(i + 3) % 6]}` });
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

  // anima só o trecho visível na tela, em vez da página inteira
  let last = 0, size = '', raf = 0, tall = 0;
  const onScreen = new Set();
  const play = () => { if (!raf && onScreen.size) raf = requestAnimationFrame(frame); };
  function frame(now) {
    raf = 0;
    if (!still) play();
    if (!still && (now < busy || covered())) return;
    if (!still && now - last < (LEVE ? 50 : 32)) return; // pulsos: 30 quadros por segundo (20 no modo leve)
    last = now;
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.25 : 1.5);
    // a barra do navegador muda innerHeight; o canvas só cresce, não é recriado a cada vez
    tall = Math.max(tall, innerHeight);
    const W = main.offsetWidth, H = Math.min(height, tall + 300);
    const seen = -main.getBoundingClientRect().top;
    if (!height || seen > height) return;
    const top = Math.max(0, Math.min(seen - 150, height - H));
    const key = `${W}x${H}x${dpr}`;
    if (key !== size) {
      size = key;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
      letters.width = canvas.width; letters.height = canvas.height;
      letters.style.width = `${W}px`; letters.style.height = `${H}px`;
      drawnTop = -1;
    }
    canvas.style.top = `${top}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, -top * dpr);
    ctx.clearRect(0, top, W, H);
    const visible = (y) => y > top - 20 && y < top + H + 20;
    const t = still ? 0 : now / 1000;

    // pulsos de luz
    ctx.lineCap = ctx.lineJoin = 'round';
    if (!still) pulses.forEach(({ line, delay }) => {
      const from = (((t + delay) / 3) % 1) * line.len;
      const pts = [];
      for (let k = 0; k <= 8; k++) pts.push(line.at(from + line.len * 0.045 * k / 8));
      if (!visible(pts[0][1]) && !visible(pts[8][1])) return;
      ctx.beginPath();
      pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.strokeStyle = 'rgba(155,132,233,.28)'; ctx.lineWidth = 9; ctx.stroke();
      ctx.strokeStyle = '#f3f3f6'; ctx.lineWidth = 2; ctx.stroke();
    });

    // letras passando: ~12 quadros por segundo (8 no modo leve), ou na hora se a área mudou
    if (top === drawnTop && now - lastText < (LEVE ? 125 : 80)) return;
    lastText = now; drawnTop = top;
    letters.style.top = `${top}px`;
    lctx.setTransform(1, 0, 0, 1, 0, 0);
    lctx.clearRect(0, 0, letters.width, letters.height);
    lctx.font = '8px monospace';
    const step = lctx.measureText('a').width;
    texts.forEach(({ line, start, text }) => {
      const from = (start + ((t / 14) % 1) * 0.3) * line.len;
      for (let c = 0; c < text.length; c++) {
        const s = from + c * step;
        if (s > line.len) break;
        const [x, y, dx, dy] = line.at(s);
        if (text[c] === ' ' || !visible(y)) continue;
        const a = Math.atan2(dy, dx), cos = Math.cos(a), sin = Math.sin(a);
        lctx.setTransform(cos, sin, -sin, cos, x * dpr, (y - top) * dpr);
        lctx.drawImage(glyph(text[c], dpr), -4 * dpr, -14 * dpr);
      }
    });
  }

  // no celular a barra do navegador dispara "resize" ao rolar: só redesenha se o layout mudou
  let timer, layout = '';
  const redraw = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const card = carousel.querySelector('.deck-card.active');
      const key = `${main.offsetWidth}x${main.offsetHeight}x${card?.offsetHeight}`;
      if (key === layout || !card) return;
      layout = key;
      draw();
      play();
    }, 150);
  };
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target)));
    play();
  });
  main.querySelectorAll('.about, .projects').forEach((s) => watcher.observe(s));
  // com movimento reduzido não há animação contínua: redesenha ao rolar
  if (still) addEventListener('scroll', play, { passive: true });
  addEventListener('load', redraw);
  addEventListener('resize', redraw);
  new ResizeObserver(redraw).observe(main);
})();
