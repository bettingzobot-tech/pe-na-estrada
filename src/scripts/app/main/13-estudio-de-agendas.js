/* ===== Estudio de agendas v2: receitas (preset + variacao) ===== */
Object.assign(AG_TEMAS, {
  laranjaesc: ['#07070a', '#1a1008', '#ffffff', '#ff7a00', '#1a0a00', '#ffd23d'],
  racha: ['#e5251d', '#ffd400', '#111111', '#e5251d', '#ffffff', '#111111'],
  ouro: ['#0a0a0c', '#1c1c22', '#ffffff', '#f6b800', '#111111', '#e8d9a0'],
  jonas: ['#121214', '#1f1f26', '#ffffff', '#e5251d', '#ffffff', '#ffd400'],
  sangue: ['#150304', '#7d0a12', '#ffffff', '#e0141e', '#ffffff', '#ffffff'],
  laranjaneg: ['#0b0b0b', '#171717', '#ffffff', '#ff7a1a', '#111111', '#ffb347'],
  azulglow: ['#061a54', '#1347d6', '#ffffff', '#7fd0ff', '#04123a', '#ffffff'],
  sepia: ['#1a0f0a', '#4a2d1d', '#f3e6d8', '#e9b98a', '#1a0f0a', '#ffffff'],
  vermrad: ['#2a0306', '#c4121c', '#ffffff', '#e0141e', '#ffffff', '#ffffff'],
  amareloclaro: ['#fff1c9', '#ffd36a', '#1b1b1b', '#e8362a', '#ffffff', '#111111'],
  noirred: ['#050505', '#150506', '#ffffff', '#e01515', '#ffffff', '#ff5a5a'],
  graffiti: ['#f2ee2b', '#00d1e0', '#111111', '#ff3fa4', '#ffffff', '#111111'],
  azulbloco: ['#0a2a66', '#1457c9', '#ffffff', '#ffffff', '#0a2a66', '#9fc4ff'],
  solaranj: ['#e86a12', '#7a1d05', '#ffffff', '#ffe08a', '#3a1200', '#ff5a1f'],
  elegante: ['#0d0d0e', '#232325', '#f0d9d0', '#e9c3b5', '#111111', '#ffffff'],
  roxo2: ['#1b0a42', '#4a1fa8', '#ffffff', '#ff9a3d', '#1b0a42', '#ffffff'],
  rosaamar: ['#e3173f', '#ff3d71', '#ffffff', '#ffd400', '#111111', '#ffd400'],
  xisto: ['#0b0b0c', '#1c1c1f', '#ffffff', '#f2b705', '#111111', '#f2b705'],
  salga: ['#d8141c', '#a10b12', '#ffffff', '#ffd21a', '#111111', '#ffffff'],
});
AG_CLAROS.add('amareloclaro');
AG_CLAROS.add('graffiti');
const AG_COR_NOMES = {
  xisto: 'Ouro escuro',
  salga: 'Vermelho painel',
  azul: 'Azul',
  noturno: 'Noturno',
  pop: 'Pop',
  sunset: 'Sunset',
  verde: 'Verde',
  claro: 'Claro',
  vermelho: 'Vermelho',
  neon: 'Laranja neon',
  ciano: 'Ciano',
  rosaclaro: 'Rosa claro',
  dourado: 'Dourado',
  roxo: 'Roxo',
  cimento: 'Cimento',
  laranjaesc: 'Laranja escuro',
  racha: 'Vermelho e amarelo',
  ouro: 'Ouro',
  jonas: 'Preto, vermelho e amarelo',
  sangue: 'Sangue',
  laranjaneg: 'Preto e laranja',
  azulglow: 'Azul brilho',
  sepia: 'Sépia',
  vermrad: 'Vermelho radial',
  amareloclaro: 'Amarelo claro',
  noirred: 'Preto e vermelho',
  graffiti: 'Grafite',
  azulbloco: 'Azul royal',
  solaranj: 'Pôr do sol',
  elegante: 'Elegante rosé',
  roxo2: 'Roxo e laranja',
  rosaamar: 'Rosa e amarelo',
};
const agHexH = (h) => {
  const r = parseInt(h.slice(1, 3), 16) / 255,
    g = parseInt(h.slice(3, 5), 16) / 255,
    b = parseInt(h.slice(5, 7), 16) / 255,
    mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    d = mx - mn;
  if (!d) return 0;
  let x = mx == r ? ((g - b) / d) % 6 : mx == g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (x * 60 + 360) % 360;
};
const agAc2 = (T) => T[5] || agHsl(agHexH(T[3]) + 35, 92, 62);
const AG_PRE = {
  arteia: [
    'Arte de IA (sua imagem)',
    {
      bg: 'arte',
      comp: 'K',
      title: 'stack',
      sub: 'tipo',
      list: 'bar',
      cols: 1,
      deco: [],
      cores: 'noturno',
    },
  ],
  xisto: [
    'Contorno dourado',
    {
      bg: 'dark',
      comp: 'H',
      title: 'duo',
      sub: 'tipo',
      list: 'contorno',
      cols: 1,
      deco: ['vig'],
      cores: 'xisto',
    },
  ],
  painel: [
    'Painel vermelho',
    {
      bg: 'solid',
      comp: 'I',
      title: 'stack',
      sub: 'mes',
      list: 'duas',
      cols: 1,
      box: 1,
      deco: [],
      cores: 'salga',
    },
  ],
  duochips: [
    'Chips da dupla',
    {
      bg: 'dark',
      comp: 'B',
      title: 'stack',
      sub: 'tipo',
      list: 'chip',
      cols: 2,
      deco: ['vig'],
      cores: 'laranjaesc',
    },
  ],
  racha: [
    'Racha vermelho e amarelo',
    {
      bg: 'split',
      comp: 'D',
      title: 'tape',
      sub: 'tipo',
      list: 'bar',
      cols: 1,
      deco: ['badge2'],
      cut: { pos: 'c' },
      cores: 'racha',
    },
  ],
  cartaz: [
    'Cartão amarelo',
    {
      bg: 'grid',
      comp: 'F',
      title: 'badge',
      sub: 'tipo',
      list: 'plain',
      cols: 1,
      deco: [],
      cores: 'jonas',
    },
  ],
  grunge: [
    'Grunge vermelho',
    {
      bg: 'grunge',
      comp: 'A',
      title: 'script',
      sub: 'tipo',
      list: 'tag',
      cols: 1,
      deco: ['torn', 'halftone'],
      cut: { pos: 'c', ol: 1 },
      cores: 'sangue',
    },
  ],
  aberta: [
    'Agenda aberta',
    {
      bg: 'dark',
      comp: 'A',
      title: 'tape',
      sub: 'tipo',
      list: 'box',
      cols: 2,
      deco: ['caixa'],
      cut: { pos: 'c', z: 'front' },
      cores: 'laranjaneg',
    },
  ],
  glossy: [
    'Azul 3D',
    {
      bg: 'rays',
      comp: 'A',
      title: 'extrude',
      sub: 'mes',
      list: 'rows',
      cols: 1,
      deco: ['stars'],
      cores: 'azulglow',
    },
  ],
  longa: [
    'Lista longa sépia',
    {
      bg: 'dark',
      comp: 'A',
      title: 'spaced',
      sub: 'mes',
      list: 'dense',
      cols: 2,
      deco: ['vig'],
      cores: 'sepia',
    },
  ],
  linhas: [
    'Linhas vermelhas',
    {
      bg: 'radial',
      comp: 'D',
      title: 'stack',
      sub: 'tipo',
      list: 'rows',
      cols: 1,
      deco: [],
      cut: { pos: 'c' },
      cores: 'vermrad',
    },
  ],
  graffiti: [
    'Grafite neon',
    {
      bg: 'solid',
      comp: 'A',
      title: 'mix',
      sub: 'mes',
      list: 'dense',
      cols: 2,
      box: 1,
      deco: ['marq', 'halftone'],
      cores: 'graffiti',
    },
  ],
  blocos: [
    'Blocos azuis',
    {
      bg: 'grad',
      comp: 'G',
      title: 'bigbg',
      sub: 'mes',
      list: 'blocks',
      cols: 2,
      deco: ['stars'],
      cores: 'azulbloco',
    },
  ],
  moldura: [
    'Moldura laranja',
    {
      bg: 'sunset',
      comp: 'F',
      title: 'badge',
      sub: 'tipo',
      list: 'pill',
      cols: 1,
      deco: [],
      cores: 'solaranj',
    },
  ],
  porsol: [
    'Pôr do sol em colunas',
    {
      bg: 'sunset',
      comp: 'B',
      title: 'mini',
      sub: 'tipo',
      list: 'plain',
      cols: 2,
      deco: ['prox'],
      cores: 'solaranj',
    },
  ],
  elegante: [
    'Elegante pontilhado',
    {
      bg: 'plastic',
      comp: 'A',
      title: 'serif',
      sub: 'mes',
      list: 'dots',
      cols: 1,
      deco: [],
      cores: 'elegante',
    },
  ],
  roxo: [
    'Roxo neon',
    {
      bg: 'rays',
      comp: 'E',
      title: 'mix',
      sub: 'tipo',
      list: 'bar',
      cols: 1,
      deco: ['frame'],
      cores: 'roxo2',
    },
  ],
  listras: [
    'Listras rosa e amarelo',
    {
      bg: 'stripes',
      comp: 'C',
      title: 'mini',
      sub: 'tipo',
      list: 'plain',
      cols: 1,
      deco: ['frame'],
      cut: { pos: 'c' },
      cores: 'rosaamar',
    },
  ],
};
const AG_TIT = [
    'duo',
    'stack',
    'mix',
    'badge',
    'tape',
    'serif',
    'outline',
    'bigbg',
    'spaced',
    'extrude',
    'script',
    'mini',
  ],
  AG_LISTS = [
    'contorno',
    'duas',
    'chip',
    'bar',
    'card',
    'rows',
    'dots',
    'blocks',
    'plain',
    'dense',
    'box',
    'pill',
    'tag',
  ],
  AG_BGS = [
    'arte',
    'dark',
    'split',
    'grad',
    'radial',
    'grid',
    'sunset',
    'plastic',
    'rays',
    'stripes',
    'grunge',
    'solid',
  ],
  AG_DECO = ['vig', 'halftone', 'stars', 'frame', 'marq', 'prox', 'badge2', 'torn'];
const AG_TH = {
  duo: 150,
  painelt: 230,
  stack: 270,
  mix: 270,
  badge: 290,
  tape: 290,
  serif: 250,
  outline: 260,
  bigbg: 290,
  spaced: 190,
  extrude: 290,
  script: 270,
  mini: 110,
};
const AG_LR = {
    contorno: [88, 150],
    duas: [64, 130],
    chip: [56, 96],
    bar: [54, 84],
    card: [92, 128],
    rows: [64, 96],
    dots: [44, 62],
    blocks: [58, 86],
    plain: [48, 76],
    dense: [36, 56],
    box: [78, 110],
    pill: [54, 80],
    tag: [66, 100],
  },
  AG_LW = {
    contorno: 560,
    duas: 420,
    chip: 340,
    bar: 340,
    card: 560,
    rows: 380,
    dots: 380,
    blocks: 340,
    plain: 300,
    dense: 300,
    box: 440,
    pill: 380,
    tag: 420,
  };
function agReceita(lay, v, seed) {
  const b = Object.assign({}, (AG_PRE[lay] || AG_PRE.duochips)[1]);
  if (!v) return b;
  const r = agRng((seed | 0) * 7 + 3),
    pk = (a) => a[Math.floor(r() * a.length)];
  b.title = pk(AG_TIT);
  b.list = pk(AG_LISTS);
  b.comp = pk(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
  b.bg = pk(AG_BGS);
  b.cols = r() < 0.5 ? 2 : 1;
  b.box = r() < 0.2 ? 1 : 0;
  const d = [pk(AG_DECO)];
  if (r() < 0.5) d.push(pk(AG_DECO));
  b.deco = [...new Set(d)];
  b.sub = r() < 0.5 ? 'mes' : 'tipo';
  return b;
}
function agLayout(rec, W, H, n, ts) {
  ts = ts || 1;
  const hdr = 150,
    fb = H - 160,
    th = Math.round((AG_TH[rec.title] || 260) * ts),
    pf = Math.max(ts < 1 ? 0.2 : 0.27, Math.min(0.44, 0.5 - 0.017 * n)) * (ts < 1 ? 0.8 : 1);
  let T,
    L,
    P = null;
  const cm = rec.comp;
  if (cm == 'B') {
    const py = Math.round(H * (1 - pf));
    P = { x: 0, y: py, w: W, h: H - py, fade: 't' };
    T = { x: 60, y: hdr, w: W - 120, h: th, al: 'c' };
    L = { x: 60, y: hdr + th + 10, w: W - 120, h: py - (hdr + th + 10) - 6 };
  } else if (cm == 'A') {
    const ph = Math.round(H * Math.min(0.5, pf + 0.08));
    P = { x: 0, y: 0, w: W, h: ph, fade: 'b' };
    const ty = Math.max(hdr - 20, ph - Math.round(th * 0.45));
    T = { x: 60, y: ty, w: W - 120, h: th, al: 'c' };
    L = { x: 60, y: ty + th + 10, w: W - 120, h: fb - (ty + th + 10) };
  } else if (cm == 'C') {
    P = { x: Math.round(W * 0.46), y: 0, w: Math.round(W * 0.54), h: H, fade: 'l' };
    T = { x: 50, y: hdr, w: Math.round(W * 0.42), h: th, al: 'l' };
    L = { x: 50, y: hdr + th + 10, w: Math.round(W * 0.54), h: fb - (hdr + th + 10) };
  } else if (cm == 'D') {
    P = { x: 0, y: 0, w: Math.round(W * 0.56), h: H, fade: 'r' };
    T = { x: Math.round(W * 0.58), y: hdr, w: Math.round(W * 0.38), h: th, al: 'l' };
    L = {
      x: Math.round(W * 0.44),
      y: hdr + th + 10,
      w: Math.round(W * 0.52),
      h: fb - (hdr + th + 10),
    };
  } else if (cm == 'E') {
    P = { x: 0, y: 0, w: W, h: H, fade: null, dim: 1 };
    T = { x: 60, y: hdr, w: W - 120, h: th, al: 'c' };
    const ly = Math.max(hdr + th + 10, Math.round(H * 0.4));
    L = { x: 60, y: ly, w: W - 120, h: fb - ly };
  } else if (cm == 'K') {
    if (AG_CFG.iaz == 'topo') {
      const th2 = Math.round(th * 0.8),
        ly = hdr - 10 + th2 + 10;
      T = { x: 60, y: hdr - 10, w: W - 120, h: th2, al: 'c' };
      L = { x: 60, y: ly, w: W - 120, h: Math.max(200, Math.round(H * 0.58) - ly) };
    } else {
      const ly = Math.round(H * 0.6);
      T = { x: 60, y: Math.round(H * 0.45), w: W - 120, h: Math.round(th * 0.8), al: 'c' };
      L = { x: 60, y: ly, w: W - 120, h: fb - ly };
    }
  } else if (cm == 'H') {
    const ty = hdr;
    T = { x: 50, y: ty, w: W - 100, h: th, al: 'c' };
    P = {
      x: Math.round(W * 0.4),
      y: ty + Math.round(th * 0.4),
      w: Math.round(W * 0.6),
      h: H - (ty + Math.round(th * 0.4)),
      fade: 'l',
    };
    L = { x: 50, y: ty + th + 20, w: Math.round(W * 0.56), h: fb - (ty + th + 20) };
  } else if (cm == 'I') {
    const tt = Math.round(AG_TH.painelt * ts);
    P = { x: Math.round(W * 0.42), y: 0, w: Math.round(W * 0.58), h: H, fade: 'l' };
    L = { x: 60, y: hdr + 10, w: Math.round(W * 0.58), h: fb - tt - hdr - 20 };
    T = { x: 44, y: fb - tt, w: Math.round(W * 0.62), h: tt, al: 'l' };
  } else if (cm == 'F') {
    const cy = hdr + 30,
      ch = fb - cy;
    P = {
      x: 90,
      y: cy + 24,
      w: W - 180,
      h: Math.round(ch * 0.5),
      fade: 'b',
      round: 26,
      card: { x: 70, y: cy, w: W - 140, h: ch },
    };
    T = { x: 70, y: cy - 30, w: W - 140, h: Math.min(th, 200), al: 'l' };
    const ly = P.y + P.h + 12;
    L = { x: 110, y: ly, w: W - 220, h: cy + ch - 26 - ly };
  } else {
    T = { x: 60, y: hdr, w: W - 120, h: th, al: 'c' };
    L = { x: 60, y: hdr + th + 10, w: W - 120, h: fb - (hdr + th + 10) };
  }
  return { T, L, P };
}
/* --- fundos --- */
const AG_BG_F = {
  arte: (K) => {
    const c = K.c,
      im = AG_IMG.arte,
      tp = AG_CFG.iaz == 'topo';
    if (im) {
      const k = Math.max(K.W / im.width, K.H / im.height),
        dw = im.width * k,
        dh = im.height * k;
      c.drawImage(im, (K.W - dw) / 2, ((K.H - dh) / 2) * (tp ? 1.4 : 0.6), dw, dh);
    } else {
      c.fillStyle = K.b1;
      c.fillRect(0, 0, K.W, K.H);
    }
    const g = tp
      ? c.createLinearGradient(0, 0, 0, K.H * 0.62)
      : c.createLinearGradient(0, K.H * 0.42, 0, K.H);
    if (tp) {
      g.addColorStop(0, 'rgba(0,0,0,.88)');
      g.addColorStop(0.6, 'rgba(0,0,0,.72)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.6, 'rgba(0,0,0,.72)');
      g.addColorStop(1, 'rgba(0,0,0,.88)');
    }
    c.fillStyle = g;
    c.fillRect(0, 0, K.W, K.H);
    const g2 = tp
      ? c.createLinearGradient(0, K.H * 0.82, 0, K.H)
      : c.createLinearGradient(0, 0, 0, K.H * 0.22);
    if (tp) {
      g2.addColorStop(0, 'rgba(0,0,0,0)');
      g2.addColorStop(1, 'rgba(0,0,0,.6)');
    } else {
      g2.addColorStop(0, 'rgba(0,0,0,.55)');
      g2.addColorStop(1, 'rgba(0,0,0,0)');
    }
    c.fillStyle = g2;
    c.fillRect(0, 0, K.W, K.H);
  },
  dark: (K) => {
    const g = K.c.createLinearGradient(0, 0, K.W * 0.5, K.H);
    g.addColorStop(0, K.b1);
    g.addColorStop(1, K.b2);
    K.c.fillStyle = g;
    K.c.fillRect(0, 0, K.W, K.H);
  },
  solid: (K) => {
    K.c.fillStyle = K.b1;
    K.c.fillRect(0, 0, K.W, K.H);
  },
  grad: (K) => {
    const g = K.c.createLinearGradient(0, 0, 0, K.H);
    g.addColorStop(0, K.b2);
    g.addColorStop(1, K.b1);
    K.c.fillStyle = g;
    K.c.fillRect(0, 0, K.W, K.H);
  },
  radial: (K) => {
    const g = K.c.createRadialGradient(K.W * 0.4, K.H * 0.3, 40, K.W * 0.5, K.H * 0.5, K.H * 0.8);
    g.addColorStop(0, K.b2);
    g.addColorStop(1, K.b1);
    K.c.fillStyle = g;
    K.c.fillRect(0, 0, K.W, K.H);
  },
  split: (K) => {
    const c = K.c;
    c.fillStyle = K.b1;
    c.fillRect(0, 0, K.W, K.H);
    c.fillStyle = K.b2;
    c.beginPath();
    c.moveTo(K.W * 0.5, 0);
    c.lineTo(K.W, 0);
    c.lineTo(K.W, K.H);
    c.lineTo(K.W * 0.38, K.H);
    c.closePath();
    c.fill();
  },
  grid: (K) => {
    const c = K.c;
    c.fillStyle = K.b1;
    c.fillRect(0, 0, K.W, K.H);
    c.strokeStyle = 'rgba(255,255,255,.07)';
    c.lineWidth = 2;
    for (let x = 0; x < K.W; x += 54) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, K.H);
      c.stroke();
    }
    for (let y = 0; y < K.H; y += 54) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(K.W, y);
      c.stroke();
    }
    c.strokeStyle = 'rgba(255,255,255,.18)';
    c.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.ellipse(
        K.W * (0.2 + K.R() * 0.6),
        K.H * (0.7 + K.R() * 0.25),
        150 + K.R() * 220,
        60 + K.R() * 120,
        K.R() * 3,
        0,
        7
      );
      c.stroke();
    }
    c.fillStyle = K.ac;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(K.W * 0.22, 0);
    c.lineTo(0, K.H * 0.12);
    c.fill();
    c.beginPath();
    c.moveTo(K.W, K.H);
    c.lineTo(K.W * 0.8, K.H);
    c.lineTo(K.W, K.H * 0.88);
    c.fillStyle = K.ac2;
    c.fill();
  },
  sunset: (K) => {
    const c = K.c,
      g = c.createLinearGradient(0, 0, 0, K.H);
    g.addColorStop(0, K.b1);
    g.addColorStop(0.6, K.ac);
    g.addColorStop(1, K.b2);
    c.fillStyle = g;
    c.fillRect(0, 0, K.W, K.H);
    const r = c.createRadialGradient(K.W * 0.5, K.H * 0.3, 10, K.W * 0.5, K.H * 0.3, K.W * 0.7);
    r.addColorStop(0, 'rgba(255,255,255,.35)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = r;
    c.fillRect(0, 0, K.W, K.H);
  },
  plastic: (K) => {
    const c = K.c;
    c.fillStyle = K.b1;
    c.fillRect(0, 0, K.W, K.H);
    c.lineWidth = 1.5;
    for (let i = 0; i < 170; i++) {
      c.strokeStyle = 'rgba(255,255,255,' + (0.03 + K.R() * 0.07) + ')';
      c.beginPath();
      let x = K.R() * K.W,
        y = K.R() * K.H;
      c.moveTo(x, y);
      for (let j = 0; j < 4; j++) {
        x += (K.R() - 0.5) * 260;
        y += (K.R() - 0.5) * 260;
        c.lineTo(x, y);
      }
      c.stroke();
    }
  },
  rays: (K) => {
    const c = K.c,
      g = c.createLinearGradient(0, 0, 0, K.H);
    g.addColorStop(0, K.b2);
    g.addColorStop(1, K.b1);
    c.fillStyle = g;
    c.fillRect(0, 0, K.W, K.H);
    for (let i = 0; i < 9; i++) {
      const a = -0.9 + i * 0.22 + K.R() * 0.05,
        gg = c.createLinearGradient(K.W / 2, 0, K.W / 2 + Math.sin(a) * K.H, Math.cos(a) * K.H);
      gg.addColorStop(0, 'rgba(255,255,255,.28)');
      gg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gg;
      c.beginPath();
      c.moveTo(K.W / 2 - 18, -10);
      c.lineTo(K.W / 2 + 18, -10);
      c.lineTo(K.W / 2 + Math.sin(a + 0.05) * K.H * 1.2, K.H * 1.2);
      c.lineTo(K.W / 2 + Math.sin(a - 0.05) * K.H * 1.2, K.H * 1.2);
      c.fill();
    }
  },
  stripes: (K) => {
    const c = K.c;
    for (let x = 0, i = 0; x < K.W; x += 100, i++) {
      c.fillStyle = i % 2 ? K.b2 : K.b1;
      c.fillRect(x, 0, 100, K.H);
    }
  },
  grunge: (K) => {
    const c = K.c,
      g = c.createRadialGradient(K.W * 0.5, K.H * 0.35, 40, K.W * 0.5, K.H * 0.5, K.H * 0.8);
    g.addColorStop(0, K.b2);
    g.addColorStop(1, K.b1);
    c.fillStyle = g;
    c.fillRect(0, 0, K.W, K.H);
    c.fillStyle = 'rgba(255,255,255,.06)';
    for (let y = 0; y < K.H; y += 22)
      for (let x = ((y / 22) % 2) * 11; x < K.W; x += 22) {
        c.beginPath();
        c.arc(x, y, 2.4, 0, 7);
        c.fill();
      }
    c.strokeStyle = 'rgba(255,255,255,.12)';
    c.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      c.beginPath();
      const x = K.R() * K.W,
        y = K.R() * K.H;
      c.moveTo(x, y);
      c.lineTo(x + (K.R() - 0.5) * 220, y + (K.R() - 0.5) * 60);
      c.stroke();
    }
  },
};
/* --- enfeites --- */
const agEstrela = (c, x, y, r) => {
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fill();
};
const AG_DEC_F = {
  vig: (K) => {
    const g = K.c.createRadialGradient(K.W / 2, K.H / 2, K.H * 0.3, K.W / 2, K.H / 2, K.H * 0.78);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,.55)');
    K.c.fillStyle = g;
    K.c.fillRect(0, 0, K.W, K.H);
  },
  halftone: (K) => {
    const c = K.c;
    c.fillStyle = K.ac;
    for (let y = 0; y < K.H; y += 26)
      for (let x = ((y / 26) % 2) * 13; x < K.W; x += 26) {
        const d = Math.hypot(x - 0, y - K.H) / Math.hypot(K.W, K.H),
          r = Math.max(0, 3.4 * (1 - d * 1.35));
        if (r > 0.4) {
          c.globalAlpha = 0.55;
          c.beginPath();
          c.arc(x, y, r, 0, 7);
          c.fill();
        }
      }
    c.globalAlpha = 1;
  },
  stars: (K) => {
    const c = K.c;
    c.fillStyle = K.ac2;
    c.globalAlpha = 0.9;
    [
      [0.08, 0.2, 26],
      [0.93, 0.14, 34],
      [0.88, 0.52, 18],
      [0.06, 0.62, 22],
      [0.5, 0.06, 16],
    ].forEach((p) => agEstrela(c, K.W * p[0], K.H * p[1], p[2]));
    c.globalAlpha = 1;
  },
  frame: (K) => {
    const c = K.c;
    c.strokeStyle = K.ac;
    c.lineWidth = 5;
    c.strokeRect(26, 26, K.W - 52, K.H - 52);
    c.fillStyle = K.ac;
    [
      [26, 26],
      [K.W - 26, 26],
      [26, K.H - 26],
      [K.W - 26, K.H - 26],
    ].forEach((p) => {
      c.fillRect(p[0] - 12, p[1] - 12, 24, 24);
    });
  },
  marq: (K) => {
    const c = K.c,
      t = K.t1 + ' ' + K.t2 + '  •  ';
    c.fillStyle = K.ac;
    c.fillRect(0, 0, K.W, 58);
    c.font = K.F(30, '800');
    c.fillStyle = K.on;
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    let x = -20;
    while (x < K.W) {
      c.fillText(t, x, 40);
      x += c.measureText(t).width;
    }
  },
  prox: (K) => {
    const c = K.c,
      y = K.H - 205;
    c.save();
    c.translate(K.W / 2, y);
    c.rotate(-0.025);
    c.fillStyle = K.ac;
    c.fillRect(-K.W * 0.4, -38, K.W * 0.8, 76);
    c.fillStyle = K.on;
    c.font = K.F(52, '800');
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('PRÓXIMOS SHOWS', 0, 3);
    c.restore();
    c.textBaseline = 'alphabetic';
  },
  badge2: (K) => {
    const c = K.c,
      x = K.W - 96,
      y = 88;
    c.fillStyle = K.ac;
    c.beginPath();
    c.arc(x, y, 56, 0, 7);
    c.fill();
    c.strokeStyle = K.on;
    c.lineWidth = 5;
    agRR(c, x - 24, y - 20, 48, 44, 7);
    c.stroke();
    c.beginPath();
    c.moveTo(x - 24, y - 6);
    c.lineTo(x + 24, y - 6);
    c.stroke();
    c.beginPath();
    c.moveTo(x - 11, y - 28);
    c.lineTo(x - 11, y - 14);
    c.moveTo(x + 11, y - 28);
    c.lineTo(x + 11, y - 14);
    c.stroke();
    c.fillStyle = K.on;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) c.fillRect(x - 17 + i * 13, y + j * 11, 8, 7);
  },
  torn: (K) => {
    const c = K.c;
    c.fillStyle = K.claro ? '#111' : '#efe9df';
    [0, 1].forEach((s) => {
      c.beginPath();
      const y0 = s ? K.H : 0;
      c.moveTo(0, y0);
      let x = 0;
      while (x <= K.W) {
        const yy = y0 + (s ? -1 : 1) * (16 + K.R() * 26);
        c.lineTo(x, yy);
        x += 14 + K.R() * 20;
      }
      c.lineTo(K.W, y0);
      c.closePath();
      c.fill();
    });
  },
};
/* --- titulos --- */
const agEsp = (K, t, x, y, gap, font, col, al) => {
  const c = K.c;
  c.font = font;
  c.fillStyle = col;
  c.textBaseline = 'alphabetic';
  const ws = [...t].map((ch) => c.measureText(ch).width),
    tot = ws.reduce((a, b) => a + b, 0) + gap * (t.length - 1);
  let cx = al == 'c' ? x - tot / 2 : al == 'r' ? x - tot : x;
  c.textAlign = 'left';
  [...t].forEach((ch, i) => {
    c.fillText(ch, cx, y);
    cx += ws[i] + gap;
  });
};
const AG_TIT_F = {
  stack: (K, r) => {
    const s = Math.min(
        K.fit(K.t1, r.w, r.h * 0.55, 60, '800'),
        K.fit(K.t2, r.w, r.h * 0.5, 50, '800')
      ),
      x = r.al == 'l' ? r.x : r.x + r.w / 2,
      y1 = r.y + s * 0.92,
      y2 = y1 + s * 0.92,
      g = K.c.createLinearGradient(0, r.y, 0, y2);
    g.addColorStop(0, K.ac2);
    g.addColorStop(1, K.ac);
    const al = r.al == 'l' ? 'left' : 'center';
    K.T(K.t1, x, y1, K.F(s, '800'), g, al, 'rgba(0,0,0,.35)');
    K.T(K.t2, x, y2, K.F(s, '800'), g, al, 'rgba(0,0,0,.35)');
  },
  mix: (K, r) => {
    const s1 = K.fit(K.t1, r.w, r.h * 0.56, 60, '800'),
      s2 = K.fit(K.t2, r.w, r.h * 0.46, 50, '800'),
      x = r.al == 'l' ? r.x : r.x + r.w / 2,
      al = r.al == 'l' ? 'left' : 'center';
    K.T(K.t1, x, r.y + s1 * 0.92, K.F(s1, '800'), K.ink, al);
    K.T(K.t2, x, r.y + s1 * 0.92 + s2 * 0.95, K.F(s2, '800'), K.ac, al);
  },
  badge: (K, r) => {
    const c = K.c,
      d = Math.min(r.h, r.w * 0.5, 300),
      cx = r.al == 'l' ? r.x + d / 2 : r.x + r.w / 2,
      cy = r.y + d / 2 + 6,
      R0 = d / 2;
    c.fillStyle = K.ac;
    c.beginPath();
    c.arc(cx, cy, R0, 0, 7);
    c.fill();
    c.fillStyle = K.b1;
    c.beginPath();
    c.arc(cx, cy, R0 * 0.76, 0, 7);
    c.fill();
    const t = (K.t2 + ' • ').repeat(5),
      n = t.length;
    c.font = K.F(R0 * 0.17, '800');
    c.fillStyle = K.on;
    c.textAlign = 'center';
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2;
      c.save();
      c.translate(cx, cy);
      c.rotate(a + Math.PI / 2);
      c.fillText(t[i], 0, -R0 * 0.86);
      c.restore();
    }
    K.T(K.t1, cx, cy + R0 * 0.05, K.F(R0 * 0.36, '800'), K.ink, 'center');
    K.T(K.t2, cx, cy + R0 * 0.4, K.F(R0 * 0.2, '800'), K.ac2, 'center');
  },
  tape: (K, r) => {
    const c = K.c,
      s = K.fit(K.t1, r.w, r.h * 0.62, 70, '800'),
      x = r.al == 'l' ? r.x : r.x + r.w / 2,
      al = r.al == 'l' ? 'left' : 'center';
    K.T(K.t1, x, r.y + s * 0.9, K.F(s, '800'), K.ink, al);
    const th = r.h * 0.3,
      tw = Math.min(r.w * 0.72, K.fit(K.t2, r.w, th * 0.8, 30, '800') * K.t2.length * 0.82 + 90);
    c.save();
    c.translate(r.al == 'l' ? r.x + tw / 2 : r.x + r.w / 2, r.y + s * 0.9 + th * 0.55);
    c.rotate(-0.025);
    c.fillStyle = K.ac;
    c.fillRect(-tw / 2, -th / 2, tw, th);
    K.T(K.t2, 0, th * 0.26, K.F(th * 0.72, '800'), K.on, 'center');
    c.restore();
  },
  serif: (K, r) => {
    const x = r.al == 'l' ? r.x : r.x + r.w / 2,
      SE = "Georgia,'Times New Roman',serif";
    agEsp(K, K.t1, x, r.y + 34, 16, '400 30px ' + SE, K.mut, r.al == 'l' ? 'l' : 'c');
    let s = Math.round(r.h * 0.62);
    do {
      K.c.font = '300 ' + s + 'px ' + SE;
      s -= 4;
    } while (K.c.measureText(K.mes).width > r.w * 0.9 && s > 40);
    K.T(
      K.mes,
      x,
      r.y + 34 + s * 0.95,
      '300 ' + s + 'px ' + SE,
      K.ac,
      r.al == 'l' ? 'left' : 'center'
    );
    K.c.fillStyle = K.ac;
    agEstrela(K.c, r.x + 30, r.y + r.h * 0.55, 22);
    agEstrela(K.c, r.x + r.w - 30, r.y + r.h * 0.55, 22);
  },
  outline: (K, r) => {
    const c = K.c,
      x = r.al == 'l' ? r.x : r.x + r.w / 2,
      al = r.al == 'l' ? 'left' : 'center',
      s1 = K.fit(K.t1, r.w, r.h * 0.55, 60, '800');
    K.T(K.t1, x, r.y + s1 * 0.92, K.F(s1, '800'), K.ac, al);
    const s2 = Math.min(r.h * 0.3, s1 * 0.6);
    c.font = K.F(s2, '800');
    c.lineWidth = 2.5;
    c.strokeStyle = K.ink;
    c.textAlign = al;
    c.strokeText(K.t2.split('').join(' '), x, r.y + s1 * 0.92 + s2 * 1.25);
  },
  bigbg: (K, r) => {
    const c = K.c,
      s = K.fit(K.t1, r.w + 40, r.h * 0.78, 80, '800'),
      x = r.al == 'l' ? r.x : r.x + r.w / 2,
      al = r.al == 'l' ? 'left' : 'center',
      yb = r.y + s * 0.86;
    K.T(K.t1, x, yb, K.F(s, '800'), K.ac, al);
    c.save();
    c.globalAlpha = 0.28;
    c.translate(0, yb * 2 + s * 0.04);
    c.scale(1, -1);
    K.T(K.t1, x, yb, K.F(s, '800'), K.ac, al);
    c.restore();
    agEsp(
      K,
      K.t2,
      x,
      yb + s * 0.22,
      12,
      K.F(Math.max(26, s * 0.17), '800'),
      K.ink,
      r.al == 'l' ? 'l' : 'c'
    );
  },
  spaced: (K, r) => {
    const x = r.al == 'l' ? r.x : r.x + r.w / 2;
    agEsp(K, String(AG.ano), x, r.y + 36, 18, K.F(34, '700'), K.mut, r.al == 'l' ? 'l' : 'c');
    const t = K.t1 + ' ' + K.t2,
      s = K.fit(t, r.w, r.h * 0.55, 50, '800');
    K.T(t, x, r.y + 60 + s * 0.95, K.F(s, '800'), K.ink, r.al == 'l' ? 'left' : 'center');
  },
  extrude: (K, r) => {
    const c = K.c,
      x = r.al == 'l' ? r.x : r.x + r.w / 2,
      al = r.al == 'l' ? 'left' : 'center',
      s1 = K.fit(K.t1, r.w - 30, r.h * 0.52, 60, '800'),
      s2 = Math.min(K.fit(K.t2, r.w - 30, r.h * 0.36, 40, '800'), s1);
    [
      [K.t1, r.y + s1 * 0.9, s1],
      [K.t2, r.y + s1 * 0.9 + s2 * 0.98, s2],
    ].forEach((a) => {
      const dp = Math.round(a[2] * 0.09);
      for (let i = dp; i > 0; i--)
        K.T(a[0], x + i, a[1] + i * 1.1, K.F(a[2], '800'), i % 2 ? K.b2 : K.b1, al);
      const g = c.createLinearGradient(0, a[1] - a[2] * 0.8, 0, a[1]);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, K.ac2);
      K.T(a[0], x, a[1], K.F(a[2], '800'), g, al, 'rgba(0,0,0,.4)');
    });
  },
  script: (K, r) => {
    const c = K.c,
      x = r.al == 'l' ? r.x : r.x + r.w / 2,
      al = r.al == 'l' ? 'left' : 'center',
      s = K.fit(K.t1, r.w, r.h * 0.66, 70, '800');
    K.T(K.t1, x, r.y + s * 0.9, K.F(s, '800'), K.ac, al, 'rgba(0,0,0,.4)');
    const w = K.SCRF(K.sc, r.al == 'l' ? r.w * 0.92 : r.w * 0.6, r.h * 0.5);
    K.T(
      K.sc,
      r.al == 'l' ? r.x + 6 : r.x + r.w * 0.55,
      r.y + s * 0.9 + w * 0.45,
      K.SCR(w),
      K.ink,
      r.al == 'l' ? 'left' : 'center',
      'rgba(0,0,0,.5)'
    );
  },
  duo: (K, r) => {
    const c = K.c,
      t1 = K.t1,
      t2 = K.t2,
      s = Math.min(r.h * 0.5, 70);
    let sz = s;
    do {
      c.font = K.F(sz, '800');
      const w1 = c.measureText(t1 + ' ').width;
      c.font = K.F(sz, '300');
      const w2 = c.measureText(t2).width;
      if (w1 + w2 <= r.w * 0.96) break;
      sz -= 3;
    } while (sz > 24);
    c.font = K.F(sz, '800');
    const w1 = c.measureText(t1 + ' ').width;
    c.font = K.F(sz, '300');
    const w2 = c.measureText(t2).width,
      x0 = r.x + (r.w - w1 - w2) / 2,
      yy = r.y + sz * 1.05;
    K.T(t1 + ' ', x0, yy, K.F(sz, '800'), K.ac, 'left');
    K.T(t2, x0 + w1, yy, K.F(sz, '300'), K.ink, 'left');
  },
  mini: (K, r) => {
    const x = r.al == 'l' ? r.x : r.x + r.w / 2,
      al = r.al == 'l' ? 'left' : 'center',
      t = K.t1 + ' ' + K.t2,
      s = K.fit(t, r.w, r.h * 0.5, 26, '800');
    K.T(t, x, r.y + s + 10, K.F(s, '800'), K.ink, al);
    K.c.fillStyle = K.ac;
    K.c.fillRect(r.al == 'l' ? r.x : r.x + r.w / 2 - 60, r.y + s + 26, 120, 8);
  },
};
/* --- listas --- */
const AG_LIST_F = {
  chip: (K, e, x, y, w, h) => {
    const c = K.c,
      s = h - 8;
    c.fillStyle = K.ac;
    agRR(c, x, y + 4, s, s, 6);
    c.fill();
    K.T(K.dd(e.d), x + s / 2, y + 4 + s * 0.6, K.F(s * 0.5, '800'), K.on, 'center');
    K.T(K.mo(e), x + s / 2, y + 4 + s * 0.88, K.F(Math.max(11, s * 0.2), '800'), K.on, 'center');
    const tw = w - s - 16,
      sz = K.fit(K.cu(e), tw, h * 0.44, 13, '800');
    K.T(K.cu(e), x + s + 14, y + h * 0.47, K.F(sz, '800'), K.li, 'left');
    K.T(
      e.nota ? K.UP(e.nota) : K.wd(e),
      x + s + 14,
      y + h * 0.8,
      K.F(Math.max(11, h * 0.24), '600'),
      K.lm,
      'left',
      null,
      tw
    );
  },
  bar: (K, e, x, y, w, h) => {
    const c = K.c;
    c.fillStyle = K.bf;
    agRR(c, x, y + 3, w, h - 6, 6);
    c.fill();
    c.fillStyle = K.ac;
    c.fillRect(x, y + 3, 6, h - 6);
    const ds = h * 0.5;
    K.T(K.dd(e.d), x + 20, y + h * 0.66, K.F(ds, '800'), K.ac, 'left');
    const lx = x + 20 + ds * 1.4 + 10,
      lw = w - (lx - x) - 14,
      sz = K.fit(K.cu(e), lw * (e.nota ? 0.55 : 1), h * 0.4, 13, '800');
    K.T(K.cu(e), lx, y + h * 0.64, K.F(sz, '800'), K.bt, 'left');
    if (e.nota)
      K.T(
        K.UP(e.nota),
        x + w - 14,
        y + h * 0.64,
        K.F(Math.max(11, h * 0.24), '600'),
        K.bm,
        'right',
        null,
        lw * 0.42
      );
  },
  card: (K, e, x, y, w, h) => {
    const c = K.c;
    c.fillStyle = K.claro ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.5)';
    c.strokeStyle = K.ac2;
    c.lineWidth = 3;
    agRR(c, x, y + 4, w, h - 8, h * 0.28);
    c.fill();
    c.stroke();
    c.save();
    c.translate(x + 24, y + h / 2);
    c.rotate(-Math.PI / 2);
    K.T(K.wd(e), 0, 6, K.F(h * 0.16, '800'), K.ac2, 'center');
    c.restore();
    c.save();
    c.translate(x + 50, y + h * 0.68);
    c.transform(1, 0, -0.16, 1, 0, 0);
    K.T(K.dd(e.d) + '/' + K.dd(e.mes + 1), 0, 0, K.F(h * 0.46, '800'), K.li, 'left');
    c.restore();
    const nm = e.nota ? K.UP(e.nota) : K.cu(e),
      sz = K.fit(nm, w * 0.42, h * 0.3, 13, '800');
    K.T(nm, x + w - 24, y + h * (e.nota ? 0.46 : 0.58), K.F(sz, '800'), K.li, 'right');
    if (e.nota)
      K.T(K.cu(e), x + w - 24, y + h * 0.74, K.F(h * 0.2, '700'), K.ac2, 'right', null, w * 0.42);
  },
  rows: (K, e, x, y, w, h) => {
    const c = K.c;
    K.T(K.dd(e.d), x + 4, y + h * 0.7, K.F(h * 0.7, '800'), K.li, 'left');
    c.font = K.F(h * 0.7, '800');
    const dw = c.measureText('00').width;
    K.T(K.mo(e), x + 6, y + h * 0.95, K.F(Math.max(10, h * 0.17), '800'), K.ac, 'left');
    const lx = x + dw + 22,
      sz = K.fit(K.cu(e), w - (lx - x) - 8, h * 0.36, 13, '800');
    K.T(K.cu(e), lx, y + h * 0.7, K.F(sz, '800'), K.li, 'left');
    if (e.nota)
      K.T(
        K.UP(e.nota),
        lx,
        y + h * 0.9,
        K.F(Math.max(11, h * 0.2), '600'),
        K.lm,
        'left',
        null,
        w - (lx - x)
      );
    c.fillStyle = K.ac;
    c.globalAlpha = 0.45;
    c.fillRect(x, y + h - 2, w, 2);
    c.globalAlpha = 1;
  },
  dots: (K, e, x, y, w, h) => {
    const c = K.c,
      b = y + h * 0.72;
    K.T(K.dd(e.d), x, b, K.F(h * 0.62, '800'), K.ac, 'left');
    c.font = K.F(h * 0.62, '800');
    const dw = c.measureText('00').width,
      lab = K.cu(e),
      sz = K.fit(lab, w * 0.6, h * 0.56, 12, '700');
    c.font = K.F(sz, '700');
    const lw = c.measureText(lab).width;
    c.fillStyle = K.lm;
    for (let px = x + dw + 16; px < x + w - lw - 18; px += 9) {
      c.beginPath();
      c.arc(px, b - 4, 1.7, 0, 7);
      c.fill();
    }
    K.T(lab, x + w, b, K.F(sz, '700'), K.li, 'right');
  },
  blocks: (K, e, x, y, w, h) => {
    const c = K.c,
      s = h - 6;
    c.fillStyle = K.li;
    agRR(c, x, y + 3, s, s, 4);
    c.fill();
    K.T(K.dd(e.d), x + s / 2, y + 3 + s * 0.68, K.F(s * 0.6, '800'), K.b1, 'center');
    c.fillStyle = K.b2;
    agRR(c, x + s + 6, y + 3, w - s - 6, s, 4);
    c.fill();
    const nm = e.nota ? K.UP(e.nota) : K.cu(e),
      tw = w - s - 30,
      sz = K.fit(nm, tw, h * 0.36, 12, '800');
    K.T(nm, x + s + 20, y + h * (e.nota ? 0.45 : 0.62), K.F(sz, '800'), '#fff', 'left');
    if (e.nota)
      K.T(
        K.cu(e),
        x + s + 20,
        y + h * 0.8,
        K.F(Math.max(11, h * 0.2), '600'),
        K.ac2,
        'left',
        null,
        tw
      );
  },
  plain: (K, e, x, y, w, h) => {
    const c = K.c,
      nw = h * 1.05;
    K.T(K.dd(e.d), x + nw, y + h * 0.7, K.F(h * 0.7, '800'), K.ac, 'right');
    c.fillStyle = K.ac2;
    c.fillRect(x + nw + 12, y + h * 0.12, 4, h * 0.76);
    const lx = x + nw + 28,
      sz = K.fit(K.cu(e), w - nw - 30, h * 0.5, 13, '800');
    K.T(K.cu(e), lx, y + h * (e.nota ? 0.5 : 0.66), K.F(sz, '800'), K.li, 'left');
    if (e.nota)
      K.T(
        K.UP(e.nota),
        lx,
        y + h * 0.86,
        K.F(Math.max(11, h * 0.22), '600'),
        K.lm,
        'left',
        null,
        w - nw - 30
      );
  },
  dense: (K, e, x, y, w, h) => {
    const c = K.c,
      b = y + h * 0.72,
      d = K.dd(e.d) + '.' + K.dd(e.mes + 1);
    K.T(d, x, b, K.F(h * 0.56, '800'), K.ac, 'left');
    c.font = K.F(h * 0.56, '800');
    const dw = c.measureText('00.00').width + 12,
      t = K.cu(e) + (e.nota ? ' · ' + K.UP(e.nota) : ''),
      sz = K.fit(t, w - dw, h * 0.56, 10, '700');
    K.T(t, x + dw, b, K.F(sz, '700'), K.li, 'left');
  },
  box: (K, e, x, y, w, h) => {
    const c = K.c;
    c.strokeStyle = K.li;
    c.globalAlpha = 0.85;
    c.lineWidth = 2;
    agRR(c, x, y + 3, w, h - 6, 5);
    c.stroke();
    c.globalAlpha = 1;
    const ds = h * 0.46;
    K.T(K.dd(e.d), x + 16, y + h * 0.58, K.F(ds, '800'), K.li, 'left');
    c.font = K.F(ds, '800');
    const dw = c.measureText('00').width;
    K.T('.' + K.dd(e.mes + 1), x + 16 + dw, y + h * 0.58, K.F(ds * 0.55, '800'), K.ac, 'left');
    K.T(K.wd(e), x + 18, y + h * 0.84, K.F(Math.max(11, h * 0.16), '700'), K.lm, 'left');
    const lx = x + 16 + dw + ds * 1.25 + 14,
      tw = w - (lx - x) - 14,
      sz = K.fit(K.cu(e), tw, h * 0.3, 11, '800');
    K.T(K.cu(e), lx, y + h * 0.5, K.F(sz, '800'), K.li, 'left');
    if (e.nota)
      K.T(
        K.UP(e.nota),
        lx,
        y + h * 0.78,
        K.F(Math.max(10, h * 0.18), '600'),
        K.lm,
        'left',
        null,
        tw
      );
  },
  pill: (K, e, x, y, w, h) => {
    const c = K.c;
    c.fillStyle = K.bf;
    c.strokeStyle = K.ac;
    c.lineWidth = 3;
    agRR(c, x, y + 3, w, h - 6, (h - 6) / 2);
    c.fill();
    c.stroke();
    K.T(K.dd(e.d), x + h * 0.55, y + h * 0.66, K.F(h * 0.5, '800'), K.ac, 'center');
    const lx = x + h * 1.05,
      sz = K.fit(K.cu(e), w - h * 1.2, h * 0.42, 12, '800');
    K.T(K.cu(e), lx, y + h * 0.64, K.F(sz, '800'), K.bt, 'left');
  },
  contorno: (K, e, x, y, w, h) => {
    const c = K.c;
    c.fillStyle = 'rgba(0,0,0,.62)';
    agRR(c, x, y + 5, w, h - 10, h * 0.2);
    c.fill();
    c.strokeStyle = K.ac;
    c.lineWidth = 4;
    agRR(c, x, y + 5, w, h - 10, h * 0.2);
    c.stroke();
    c.lineWidth = 1.5;
    agRR(c, x + 7, y + 12, w - 14, h - 24, h * 0.15);
    c.stroke();
    const ds = h * 0.46,
      d = K.dd(e.d) + '/' + K.dd(e.mes + 1);
    c.save();
    c.translate(x + 26, y + h / 2);
    c.rotate(-Math.PI / 2);
    K.T(K.wd(e), 0, 6, K.F(h * 0.15, '800'), K.ac, 'center');
    c.restore();
    K.T(d, x + 46, y + h * 0.64, K.F(ds, '800'), '#ffffff', 'left');
    c.font = K.F(ds, '800');
    const dw = c.measureText(d).width,
      rx = x + w - 24,
      mw = w - dw - 96,
      nm = e.nota ? K.UP(e.nota) : K.UP(e.cidade),
      sub = e.nota ? K.cu(e) : e.uf || '';
    K.T(nm, rx, y + h * 0.46, K.F(K.fit(nm, mw, h * 0.3, 12, '800'), '800'), '#ffffff', 'right');
    K.T(sub, rx, y + h * 0.74, K.F(K.fit(sub, mw, h * 0.2, 10, '700'), '700'), K.ac, 'right');
  },
  duas: (K, e, x, y, w, h) => {
    const c = K.c,
      d = K.dd(e.d);
    K.T(d, x + 4, y + h * 0.72, K.F(h * 0.6, '800'), K.li, 'left');
    c.font = K.F(h * 0.6, '800');
    const dw = c.measureText('00').width,
      lx = x + dw + 22,
      nm = e.nota ? K.UP(e.nota) : K.UP(e.cidade),
      sub = e.nota ? K.cu(e) : e.uf || '';
    c.fillStyle = K.ac;
    c.fillRect(lx - 12, y + h * 0.14, 4, h * 0.7);
    K.T(
      nm,
      lx,
      y + h * 0.46,
      K.F(K.fit(nm, w - (lx - x) - 6, h * 0.36, 12, '800'), '800'),
      K.li,
      'left'
    );
    K.T(
      sub,
      lx,
      y + h * 0.76,
      K.F(K.fit(sub, w - (lx - x) - 6, h * 0.24, 10, '700'), '700'),
      K.ac,
      'left'
    );
  },
  tag: (K, e, x, y, w, h) => {
    const c = K.c,
      s = h - 10;
    c.fillStyle = K.ac;
    agRR(c, x, y + 5, s, s, 4);
    c.fill();
    K.T(K.dd(e.d), x + s / 2, y + 5 + s * 0.58, K.F(s * 0.5, '800'), K.on, 'center');
    K.T(K.mo(e), x + s / 2, y + 5 + s * 0.88, K.F(Math.max(10, s * 0.19), '800'), K.on, 'center');
    const tw = s * 0.95;
    c.fillStyle = K.ac2;
    c.fillRect(x + s + 8, y + 5, tw, s * 0.42);
    K.T(K.wd(e), x + s + 8 + tw / 2, y + 5 + s * 0.31, K.F(s * 0.24, '800'), K.b1, 'center');
    const lx = x + s + tw + 22,
      sz = K.fit(K.cu(e), w - (lx - x) - 8, h * 0.42, 12, '800');
    K.T(K.cu(e), lx, y + h * 0.5, K.F(sz, '800'), K.li, 'left');
    if (e.nota)
      K.T(
        K.UP(e.nota),
        lx,
        y + h * 0.82,
        K.F(Math.max(11, h * 0.22), '700'),
        K.ac,
        'left',
        null,
        w - (lx - x) - 8
      );
  },
};

/* --- rosto, enquadramento e logos --- */
function agRostoSkin(im) {
  const W = 48,
    Hh = Math.max(8, Math.min(120, Math.round((48 * im.height) / im.width))),
    c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(im, 0, 0, W, Hh);
  const a = x.getImageData(0, 0, W, Hh).data,
    m = new Uint8Array(W * Hh);
  for (let i = 0; i < W * Hh; i++) {
    const r = a[i * 4],
      g = a[i * 4 + 1],
      b = a[i * 4 + 2],
      y = 0.299 * r + 0.587 * g + 0.114 * b,
      cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b,
      cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
    if (y > 45 && cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173 && r > g && r > b) m[i] = 1;
  }
  const lab = new Int32Array(W * Hh);
  let best = null,
    id = 0;
  for (let i = 0; i < W * Hh; i++) {
    if (!m[i] || lab[i]) continue;
    id++;
    const st = [i];
    lab[i] = id;
    let ar = 0,
      x0 = W,
      x1 = 0,
      y0 = Hh,
      y1 = 0;
    while (st.length) {
      const p = st.pop(),
        px = p % W,
        py = (p / W) | 0;
      ar++;
      if (px < x0) x0 = px;
      if (px > x1) x1 = px;
      if (py < y0) y0 = py;
      if (py > y1) y1 = py;
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].forEach((d) => {
        const nx = px + d[0],
          ny = py + d[1];
        if (nx < 0 || ny < 0 || nx >= W || ny >= Hh) return;
        const q = ny * W + nx;
        if (m[q] && !lab[q]) {
          lab[q] = id;
          st.push(q);
        }
      });
    }
    const cy = (y0 + y1) / 2 / Hh,
      sc = ar * Math.pow(1 - cy * 0.9, 2);
    if (ar >= Math.max(6, 0.004 * W * Hh) && y0 < Hh * 0.65 && (!best || sc > best.sc))
      best = { sc, x0, x1, y0, y1 };
  }
  if (!best) return null;
  const w = (best.x1 - best.x0 + 1) / W;
  let h = (best.y1 - best.y0 + 1) / Hh;
  h = Math.min(h, w * 1.4 * (im.width / im.height));
  return {
    cx: (best.x0 + best.x1 + 1) / 2 / W,
    cy: best.y0 / Hh + h / 2,
    w: Math.min(0.7, w),
    h: Math.min(0.5, h),
    d: 1,
  };
}
function agRosto(im) {
  if (im._fc) return im._fc;
  let r = null;
  try {
    r = agRostoSkin(im);
  } catch (e) {}
  im._fc = r || { cx: 0.5, cy: 0.27, w: 0.3, h: 0.2, d: 1 };
  return im._fc;
}
let AG_FA = null;
function agFaceLoad() {
  if (AG_FA) return AG_FA;
  AG_FA = new Promise((ok) => {
    try {
      if (window.faceapi) return ok(window.faceapi);
      const sc = document.createElement('script');
      sc.src = 'fa/face-api.js';
      sc.onload = async () => {
        try {
          await faceapi.nets.tinyFaceDetector.loadFromUri('fa');
          ok(faceapi);
        } catch (e) {
          ok(null);
        }
      };
      sc.onerror = () => ok(null);
      document.head.appendChild(sc);
    } catch (e) {
      ok(null);
    }
  });
  return AG_FA;
}
function agRostoAsync(im) {
  if (!im || im._fa) return;
  im._fa = 1;
  (async () => {
    try {
      const fa = await agFaceLoad();
      if (!fa) return;
      const k = Math.min(1, 640 / Math.max(im.width, im.height)),
        cv = document.createElement('canvas');
      cv.width = Math.round(im.width * k);
      cv.height = Math.round(im.height * k);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      let fs = [],
        bs = 0;
      for (const sz of [224, 320, 160, 416, 128, 512]) {
        const r = await fa.detectAllFaces(
          cv,
          new fa.TinyFaceDetectorOptions({ inputSize: sz, scoreThreshold: 0.3 })
        );
        if (r.length) {
          const m = Math.max(...r.map((f) => f.score));
          if (m > bs) {
            bs = m;
            fs = r;
          }
          if (bs >= 0.7) break;
        }
      }
      if (!fs.length) return;
      const mx = Math.max(...fs.map((f) => f.box.width * f.box.height));
      fs = fs.filter((f) => f.box.width * f.box.height >= mx * 0.35 && f.score >= bs * 0.8);
      let x0 = 1e9,
        y0 = 1e9,
        x1 = -1,
        y1 = -1;
      fs.forEach((f) => {
        const b = f.box;
        x0 = Math.min(x0, b.x - b.width * 0.15);
        x1 = Math.max(x1, b.x + b.width * 1.15);
        y0 = Math.min(y0, b.y - b.height * 0.5);
        y1 = Math.max(y1, b.y + b.height * 1.05);
      });
      const W = cv.width,
        H = cv.height;
      x0 = Math.max(0, x0);
      y0 = Math.max(0, y0);
      x1 = Math.min(W, x1);
      y1 = Math.min(H, y1);
      {
        const hh = Math.min((y1 - y0) / H, 0.4);
        im._fc = {
          cx: (x0 + x1) / 2 / W,
          cy: y0 / H + hh / 2,
          w: Math.min((x1 - x0) / W, 0.6),
          h: hh,
          d: 0,
        };
      }
      try {
        agAtualiza();
      } catch (e) {}
    } catch (e) {}
  })();
}
function agEnq(im, P, t) {
  const iw = im.width,
    ih = im.height,
    f = agRosto(im),
    pr = P.w / P.h;
  let o;
  if (iw / ih < pr * 0.9) {
    const k = P.h / ih,
      z = Math.min(1.45, Math.max(1, (P.w * 0.46) / (iw * k))),
      k2 = k * z,
      dw = iw * k2,
      shh = P.h / k2;
    let sy = f.cy * ih - t * shh;
    sy = Math.max(0, Math.min(ih - shh, sy));
    o = { sx: 0, sy: sy, sw: iw, sh: shh, dx: (P.w - dw) / 2, dy: 0, dw: dw, dh: P.h, ct: 1 };
  } else {
    const k = Math.max(P.w / iw, P.h / ih),
      sw = P.w / k,
      sh = P.h / k;
    let sx = f.cx * iw - sw / 2,
      sy = f.cy * ih - t * sh;
    sx = Math.max(0, Math.min(iw - sw, sx));
    sy = Math.max(0, Math.min(ih - sh, sy));
    o = { sx, sy, sw, sh, dx: 0, dy: 0, dw: P.w, dh: P.h };
  }
  const kx = o.dw / o.sw,
    ky = o.dh / o.sh;
  o.head = {
    x: o.dx + ((f.cx - f.w / 2) * iw - o.sx) * kx,
    y: o.dy + ((f.cy - f.h / 2) * ih - o.sy) * ky,
    w: f.w * iw * kx,
    h: f.h * ih * ky,
  };
  return o;
}
function agFotoDraw(c, im, P, t, modo, TP) {
  const o = agEnq(im, P, t),
    src = modo == 'orig' || !modo ? im : agTrata(im, modo, TP),
    fs = src.width / im.width,
    q = document.createElement('canvas');
  q.width = Math.max(1, Math.round(P.w));
  q.height = Math.max(1, Math.round(P.h));
  const x = q.getContext('2d');
  x.drawImage(src, o.sx * fs, o.sy * fs, o.sw * fs, o.sh * fs, o.dx, o.dy, o.dw, o.dh);
  const m = (x0, y0, x1, y1, a, b) => {
    x.globalCompositeOperation = 'destination-in';
    const g = x.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(0,0,0,' + a + ')');
    g.addColorStop(1, 'rgba(0,0,0,' + b + ')');
    x.fillStyle = g;
    x.fillRect(0, 0, q.width, q.height);
    x.globalCompositeOperation = 'source-over';
  };
  const e = P.fade || '',
    w = q.width,
    h = q.height,
    tw = (f) => {
      x.globalCompositeOperation = 'destination-in';
      const g = x.createLinearGradient(...f.v);
      f.s.forEach((s) => g.addColorStop(s[0], s[1]));
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'source-over';
    };
  if (e.includes('b'))
    tw({
      v: [0, 0, 0, h],
      s: [
        [0, '#000'],
        [0.62, '#000'],
        [1, 'rgba(0,0,0,0)'],
      ],
    });
  if (e.includes('t'))
    tw({
      v: [0, 0, 0, h],
      s: [
        [0, 'rgba(0,0,0,0)'],
        [0.38, '#000'],
        [1, '#000'],
      ],
    });
  if (e.includes('l'))
    tw({
      v: [0, 0, w, 0],
      s: [
        [0, 'rgba(0,0,0,0)'],
        [0.45, '#000'],
        [1, '#000'],
      ],
    });
  if (e.includes('r'))
    tw({
      v: [0, 0, w, 0],
      s: [
        [0, '#000'],
        [0.55, '#000'],
        [1, 'rgba(0,0,0,0)'],
      ],
    });
  {
    const CW = c.canvas.width,
      CH = c.canvas.height,
      fx = Math.min(0.12, 70 / w),
      fy = Math.min(0.12, 70 / h);
    if (P.x > 2 && !e.includes('l'))
      tw({
        v: [0, 0, w, 0],
        s: [
          [0, 'rgba(0,0,0,0)'],
          [fx, '#000'],
          [1, '#000'],
        ],
      });
    if (P.x + P.w < CW - 2 && !e.includes('r'))
      tw({
        v: [0, 0, w, 0],
        s: [
          [0, '#000'],
          [1 - fx, '#000'],
          [1, 'rgba(0,0,0,0)'],
        ],
      });
    if (P.y > 2 && !e.includes('t'))
      tw({
        v: [0, 0, 0, h],
        s: [
          [0, 'rgba(0,0,0,0)'],
          [fy, '#000'],
          [1, '#000'],
        ],
      });
    if (P.y + P.h < CH - 2 && !e.includes('b'))
      tw({
        v: [0, 0, 0, h],
        s: [
          [0, '#000'],
          [1 - fy, '#000'],
          [1, 'rgba(0,0,0,0)'],
        ],
      });
  }
  if (o.ct) {
    const a = o.dx / w,
      b = (o.dx + o.dw) / w,
      k = Math.min(0.16, (b - a) * 0.2);
    tw({
      v: [0, 0, w, 0],
      s: [
        [Math.max(0, a), 'rgba(0,0,0,0)'],
        [Math.min(1, a + k), '#000'],
        [Math.max(0, b - k), '#000'],
        [Math.min(1, b), 'rgba(0,0,0,0)'],
      ],
    });
  }
  c.drawImage(q, P.x, P.y);
  return o;
}
function agAjusteRosto(LY, rec, f0, f1, H) {
  const P = LY.P;
  if (!P || !f0 || rec.comp == 'G') return;
  P.t = 0.3;
  if ((rec.comp == 'A' || rec.comp == 'E' || rec.comp == 'B') && P.y < 140 && AG_IMG.logoArt) {
    const d = 140 - P.y;
    P.y = 140;
    P.h -= d;
  }
  const cabeca = (im, R, t) => {
    const o = agEnq(im, R, t);
    return { top: R.y + o.head.y, bot: R.y + o.head.y + o.head.h };
  };
  if (rec.comp == 'A') {
    const rs = f1
      ? [
          { x: P.x, y: P.y, w: P.w * 0.58, h: P.h },
          { x: P.x + P.w * 0.42, y: P.y, w: P.w * 0.58, h: P.h },
        ]
      : [P];
    let hb = 0;
    [f0, f1].filter(Boolean).forEach((im, i) => {
      hb = Math.max(hb, cabeca(im, rs[i], P.t).bot);
    });
    if (hb + 12 > LY.T.y) {
      const d = Math.min(hb + 12 - LY.T.y, 260);
      LY.T.y += d;
      LY.L.y += d;
      LY.L.h -= d;
    }
  } else if (rec.comp == 'E') {
    let t = 0.5,
      hh = cabeca(f0, P, t);
    const lim = LY.T.y + LY.T.h + 8;
    if (hh.top < lim) {
      t = Math.min(0.64, t + (lim - hh.top) / P.h);
      hh = cabeca(f0, P, t);
    }
    if (hh.top < lim) {
      const d = Math.min(lim - hh.top, 300);
      P.y += d;
      P.h -= d;
      P.fade = 't';
      hh = cabeca(f0, P, t);
    }
    P.t = t;
    const ny = Math.max(LY.L.y, hh.bot + 12);
    LY.L.h -= ny - LY.L.y;
    LY.L.y = ny;
  }
}
function agLum(im) {
  if (im._lum != null) return im._lum;
  try {
    const k = Math.min(1, 48 / Math.max(im.width, im.height)),
      w = Math.max(1, Math.round(im.width * k)),
      h = Math.max(1, Math.round(im.height * k)),
      q = document.createElement('canvas');
    q.width = w;
    q.height = h;
    const x = q.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0, w, h);
    const a = x.getImageData(0, 0, w, h).data;
    let s = 0,
      n = 0;
    for (let i = 0; i < a.length; i += 4)
      if (a[i + 3] > 128) {
        s += (0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]) / 255;
        n++;
      }
    im._lum = n ? s / n : 0.5;
  } catch (e) {
    im._lum = 0.5;
  }
  return im._lum;
}
function agInv(im) {
  if (im._inv) return im._inv;
  const q = document.createElement('canvas');
  q.width = im.width;
  q.height = im.height;
  const x = q.getContext('2d', { willReadFrequently: true });
  x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, q.width, q.height),
    a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    a[i] = 255 - a[i];
    a[i + 1] = 255 - a[i + 1];
    a[i + 2] = 255 - a[i + 2];
  }
  x.putImageData(d, 0, 0);
  im._inv = q;
  return q;
}
function agLogo(c, im, x, y, w, h, al) {
  if (!im) return;
  const k = Math.min(w / im.width, h / im.height),
    dw = im.width * k,
    dh = im.height * k;
  let dx = x + (w - dw) / 2;
  if (al == 'l') dx = x;
  if (al == 'r') dx = x + w - dw;
  const dy = y + (h - dh) / 2;
  let src = im;
  try {
    const p = c.getImageData(
      Math.max(0, Math.round(dx)),
      Math.max(0, Math.round(dy)),
      Math.max(1, Math.round(dw)),
      Math.max(1, Math.round(dh))
    ).data;
    let s = 0,
      n = 0;
    for (let i = 0; i < p.length; i += 64) {
      s += (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]) / 255;
      n++;
    }
    const bl = n ? s / n : 0.5,
      ll = agLum(im);
    if (
      (ll < 0.4 && bl < 0.5) ||
      (ll > 0.7 && bl > 0.6) ||
      (Math.abs(ll - bl) < 0.25 && (ll < 0.3 || ll > 0.75))
    )
      src = agInv(im);
  } catch (e) {}
  c.drawImage(src, dx, dy, dw, dh);
}
async function agTiraFundo(im) {
  try {
    if (!im || im._tf) return im;
    const k = Math.min(1, 900 / Math.max(im.width, im.height)),
      w = Math.max(1, Math.round(im.width * k)),
      h = Math.max(1, Math.round(im.height * k)),
      c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h),
      a = d.data;
    let tr = 0,
      tot = 0;
    for (let i = 3; i < a.length; i += 4 * 7) {
      tot++;
      if (a[i] < 200) tr++;
    }
    if (tr / tot < 0.02) {
      const bd = [];
      for (let i = 0; i < w; i++) {
        bd.push(i, (h - 1) * w + i);
      }
      for (let j = 0; j < h; j++) {
        bd.push(j * w, j * w + w - 1);
      }
      const med = (ch) => {
          const v = bd.map((p) => a[p * 4 + ch]).sort((p, q) => p - q);
          return v[v.length >> 1];
        },
        R0 = med(0),
        G0 = med(1),
        B0 = med(2),
        dist = (p) => Math.hypot(a[p * 4] - R0, a[p * 4 + 1] - G0, a[p * 4 + 2] - B0),
        tol = 44;
      let ok = 0;
      bd.forEach((p) => {
        if (dist(p) < tol) ok++;
      });
      if (ok / bd.length > 0.85) {
        const vis = new Uint8Array(w * h),
          st = [];
        bd.forEach((p) => {
          if (dist(p) < tol && !vis[p]) {
            vis[p] = 1;
            st.push(p);
          }
        });
        while (st.length) {
          const p = st.pop(),
            px = p % w,
            py = (p / w) | 0;
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].forEach((dd) => {
            const nx = px + dd[0],
              ny = py + dd[1];
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) return;
            const q = ny * w + nx;
            if (!vis[q] && dist(q) < tol) {
              vis[q] = 1;
              st.push(q);
            }
          });
        }
        for (let p = 0; p < w * h; p++) {
          if (vis[p]) a[p * 4 + 3] = 0;
          else {
            const px = p % w,
              py = (p / w) | 0;
            let nb = false;
            [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ].forEach((dd) => {
              const nx = px + dd[0],
                ny = py + dd[1];
              if (nx >= 0 && ny >= 0 && nx < w && ny < h && vis[ny * w + nx]) nb = true;
            });
            if (nb) {
              const dv = dist(p);
              if (dv < tol * 1.8)
                a[p * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, (dv - tol) / (tol * 0.8))));
            }
          }
        }
        x.putImageData(d, 0, 0);
      }
    }
    let x0 = w,
      y0 = h,
      x1 = -1,
      y1 = -1;
    for (let p = 0; p < w * h; p++) {
      if (a[p * 4 + 3] > 24) {
        const px = p % w,
          py = (p / w) | 0;
        if (px < x0) x0 = px;
        if (px > x1) x1 = px;
        if (py < y0) y0 = py;
        if (py > y1) y1 = py;
      }
    }
    if (x1 < 0) return im;
    const pd = Math.round(Math.max(w, h) * 0.01);
    x0 = Math.max(0, x0 - pd);
    y0 = Math.max(0, y0 - pd);
    x1 = Math.min(w - 1, x1 + pd);
    y1 = Math.min(h - 1, y1 + pd);
    const o = document.createElement('canvas');
    o.width = x1 - x0 + 1;
    o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
    const r = await agImg(o.toDataURL('image/png'));
    if (r) {
      r._tf = 1;
      return r;
    }
    return im;
  } catch (e) {
    return im;
  }
}

/* --- recorte automatico do artista (MediaPipe, local) --- */
let AG_SEG = null,
  AG_SEGQ = Promise.resolve();
function agSegLoad() {
  if (AG_SEG) return AG_SEG;
  AG_SEG = new Promise((ok) => {
    try {
      const sc = document.createElement('script');
      sc.src = 'mp/selfie_segmentation.js';
      sc.onload = async () => {
        try {
          const s = new SelfieSegmentation({ locateFile: (f) => 'mp/' + f });
          s.setOptions({ modelSelection: 0 });
          s._res = null;
          s.onResults((r) => {
            s._res = r;
          });
          await s.initialize();
          ok(s);
        } catch (e) {
          ok(null);
        }
      };
      sc.onerror = () => ok(null);
      document.head.appendChild(sc);
    } catch (e) {
      ok(null);
    }
  });
  return AG_SEG;
}
function agCutAsync(im) {
  if (!im || im._cs) return;
  im._cs = 1;
  AG_SEGQ = AG_SEGQ.then(async () => {
    try {
      const sg = await agSegLoad();
      if (!sg) return;
      const k = Math.min(1, 1100 / Math.max(im.width, im.height)),
        w = Math.max(1, Math.round(im.width * k)),
        h = Math.max(1, Math.round(im.height * k)),
        src = document.createElement('canvas');
      src.width = w;
      src.height = h;
      const sx = src.getContext('2d', { willReadFrequently: true });
      sx.drawImage(im, 0, 0, w, h);
      sg._res = null;
      await sg.send({ image: src });
      const r = sg._res;
      if (!r || !r.segmentationMask) return;
      const mc = document.createElement('canvas');
      mc.width = w;
      mc.height = h;
      const mx = mc.getContext('2d', { willReadFrequently: true });
      mx.drawImage(r.segmentationMask, 0, 0, w, h);
      const md = mx.getImageData(0, 0, w, h).data;
      let a = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const v = md[i * 4] / 255;
        a[i] = Math.max(0, Math.min(1, (v - 0.4) / 0.25));
      }
      const b = new Float32Array(w * h);
      for (let y = 1; y < h - 1; y++)
        for (let x = 1; x < w - 1; x++) {
          let t = 0;
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) t += a[(y + dy) * w + x + dx];
          b[y * w + x] = t / 9;
        }
      const d = sx.getImageData(0, 0, w, h),
        p = d.data;
      let x0 = w,
        y0 = h,
        x1 = -1,
        y1 = -1,
        cnt = 0;
      for (let i = 0; i < w * h; i++) {
        const v = b[i];
        p[i * 4 + 3] = Math.round(v * 255);
        if (v > 0.5) {
          cnt++;
          const px = i % w,
            py = (i / w) | 0;
          if (px < x0) x0 = px;
          if (px > x1) x1 = px;
          if (py < y0) y0 = py;
          if (py > y1) y1 = py;
        }
      }
      if (cnt < w * h * 0.03 || x1 < 0) return;
      sx.putImageData(d, 0, 0);
      const o = document.createElement('canvas');
      o.width = x1 - x0 + 1;
      o.height = y1 - y0 + 1;
      o.getContext('2d').drawImage(src, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
      im._cut = o;
      try {
        agAtualiza();
      } catch (e) {}
    } catch (e) {}
  });
}
function agCutDraw(c, im, P, pos, opt) {
  const cc = im._cut;
  if (!cc) return false;
  let k = P.h / cc.height;
  const mw = pos == 'c' ? P.w * 0.96 : P.w * 0.9;
  if (cc.width * k > mw) k = mw / cc.width;
  const dw = cc.width * k,
    dh = cc.height * k;
  let dx = P.x + (P.w - dw) / 2;
  if (pos == 'l') dx = P.x + P.w * 0.04;
  if (pos == 'r') dx = P.x + P.w - dw - P.w * 0.04;
  const dy = P.y + P.h - dh;
  let src = cc;
  if (opt.modo == 'pb' || opt.modo == 'duo') {
    const q = document.createElement('canvas');
    q.width = cc.width;
    q.height = cc.height;
    const x = q.getContext('2d', { willReadFrequently: true });
    x.drawImage(cc, 0, 0);
    const d = x.getImageData(0, 0, q.width, q.height),
      a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      const l = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2];
      a[i] = a[i + 1] = a[i + 2] = l;
    }
    x.putImageData(d, 0, 0);
    src = q;
  }
  if (opt.ol) {
    const r = Math.max(6, Math.round(dw * 0.018)),
      q = document.createElement('canvas');
    q.width = Math.round(dw + r * 4);
    q.height = Math.round(dh + r * 4);
    const x = q.getContext('2d');
    for (let i = 0; i < 24; i++) {
      const an = (i / 24) * Math.PI * 2;
      x.drawImage(cc, r * 2 + Math.cos(an) * r, r * 2 + Math.sin(an) * r, dw, dh);
    }
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = opt.olc || '#ffffff';
    x.fillRect(0, 0, q.width, q.height);
    c.save();
    c.shadowColor = 'rgba(0,0,0,.45)';
    c.shadowBlur = 22;
    c.shadowOffsetY = 6;
    c.drawImage(q, dx - r * 2, dy - r * 2);
    c.restore();
  } else {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.4)';
    c.shadowBlur = 26;
    c.shadowOffsetY = 8;
    c.drawImage(src, dx, dy, dw, dh);
    c.restore();
  }
  c.drawImage(src, dx, dy, dw, dh);
  return true;
}

/* --- arte com IA: pedido, referencias e geracao opcional --- */
let AG_IAV = 0;
function agIaHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const m = Math.max(r, g, b),
    n = Math.min(r, g, b),
    d = m - n;
  let h = 0;
  if (d) {
    h = m == r ? ((g - b) / d) % 6 : m == g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const l = (m + n) / 2,
    s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return [h, s, l];
}
function agIaHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s,
    x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
    m = l - c / 2,
    v =
      h < 60
        ? [c, x, 0]
        : h < 120
          ? [x, c, 0]
          : h < 180
            ? [0, c, x]
            : h < 240
              ? [0, x, c]
              : h < 300
                ? [x, 0, c]
                : [c, 0, x];
  return (
    '#' +
    v
      .map((q) =>
        Math.round((q + m) * 255)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  );
}
function agRefAnalisa(im) {
  try {
    if (!im) return null;
    const N = 48,
      cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const c = cv.getContext('2d');
    c.drawImage(im, 0, 0, N, N);
    const d = c.getImageData(0, 0, N, N).data,
      bk = {},
      lum = [],
      L = (i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    let tl = 0;
    for (let y = 0; y < N; y++) {
      lum[y] = [];
      for (let x = 0; x < N; x++) {
        const i = (y * N + x) * 4,
          l = L(i);
        lum[y][x] = l;
        tl += l;
        const k = (d[i] >> 5) + '-' + (d[i + 1] >> 5) + '-' + (d[i + 2] >> 5);
        const o = bk[k] || (bk[k] = { n: 0, r: 0, g: 0, b: 0 });
        o.n++;
        o.r += d[i];
        o.g += d[i + 1];
        o.b += d[i + 2];
      }
    }
    const pal = [];
    Object.values(bk)
      .sort((a, b) => b.n - a.n)
      .forEach((o) => {
        if (pal.length >= 4) return;
        const r = o.r / o.n,
          g = o.g / o.n,
          b = o.b / o.n;
        if (pal.some((p) => Math.abs(p[0] - r) + Math.abs(p[1] - g) + Math.abs(p[2] - b) < 90))
          return;
        pal.push([r, g, b]);
      });
    const en = (x0, x1, y0, y1) => {
      let e = 0;
      for (let y = Math.max(1, y0); y < y1; y++)
        for (let x = Math.max(1, x0); x < x1; x++)
          e += Math.abs(lum[y][x] - lum[y][x - 1]) + Math.abs(lum[y][x] - lum[y - 1][x]);
      return e / ((x1 - x0) * (y1 - y0));
    };
    const cols = [en(0, 16, 0, N), en(16, 32, 0, N), en(32, N, 0, N)],
      rows = [en(0, N, 0, 16), en(0, N, 16, 32), en(0, N, 32, N)];
    const lado = cols.indexOf(Math.max(...cols)),
      vaz = rows.indexOf(Math.min(...rows));
    return {
      pal,
      lum: tl / (N * N),
      lado: ['esquerda', 'centro', 'direita'][lado],
      vazio: ['em cima', 'no meio', 'embaixo'][vaz],
      vz: vaz,
    };
  } catch (e) {
    return null;
  }
}
function agRefResumo() {
  const el = $('#ag-ref-info');
  const a = agRefAnalisa(AG_IMG.ref);
  if (!el) return;
  if (!a) {
    el.textContent = '';
    return;
  }
  el.textContent =
    'Lida no seu aparelho: clima ' +
    (a.lum < 90 ? 'escuro' : a.lum > 160 ? 'claro' : 'médio') +
    ', peso visual ' +
    (a.lado == 'centro' ? 'no centro' : 'à ' + a.lado) +
    ', parte mais limpa ' +
    a.vazio +
    ', cores ' +
    a.pal.map((p) => agIaHex(...agIaHsl(...p))).join(' ') +
    '.';
  if (a.vz != 1) {
    AG_CFG.iaz = a.vz == 0 ? 'topo' : 'baixo';
    const z = $('#ag-ia-zona');
    if (z) z.value = AG_CFG.iaz;
    agCfgSalva();
  }
}
function agIaVar(a) {
  const R = agRng(7 + AG_IAV * 13 + (AG.artista || '').length),
    out = [];
  const p =
    a && a.pal && a.pal.length
      ? a.pal.slice(0, 3).map((q) => {
          const [h, s, l] = agIaHsl(...q);
          return agIaHex(
            h + [60, 120, 180, 240, 300][Math.floor(R() * 5)],
            Math.min(1, s + 0.05),
            l
          );
        })
      : null;
  if (p)
    out.push(
      'Troque a paleta: use tons próximos de ' +
        p.join(', ') +
        ' (é a paleta da referência com a cor girada); não repita as cores originais.'
    );
  const pool = [
    'Espelhe a composição: se o peso visual está de um lado, passe para o lado oposto.',
    'Troque os objetos, símbolos e ornamentos por outros diferentes, mantendo só o tipo de luz e o clima.',
    'Mude a textura geral (por exemplo: grão de filme, papel rasgado, vidro, fumaça ou neon) para uma diferente da referência.',
    'Mude o enquadramento: mais fechado ou mais aberto do que o da referência.',
    'Troque o cenário por um local diferente, mantendo a atmosfera.',
  ];
  const n = p ? 2 : 3;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(R() * pool.length);
    out.push(pool.splice(k, 1)[0]);
  }
  return out;
}
function agIaPedido() {
  const art = AG_CFG.tit || AG.artista || 'o artista',
    est = (($('#ag-ia-est') && $('#ag-ia-est').value) || '').trim().slice(0, 300),
    f =
      AG_CFG.fmt == 'story'
        ? 'vertical 9:16 (1080x1920)'
        : AG_CFG.fmt == 'quad'
          ? 'quadrada 1:1 (1080x1080)'
          : 'vertical 4:5 (1080x1350)',
    tp = AG_CFG.iaz == 'topo',
    a = agRefAnalisa(AG_IMG.ref);
  let t =
    'Crie uma arte de fundo ' +
    f +
    ' para a agenda de shows de ' +
    art +
    '.' +
    (est ? ' Estilo: ' + est + '.' : '');
  if (AG_IMG.ref || true) {
    t +=
      '\n\nREFERÊNCIA (imagem anexada): use só como inspiração de clima, tipo de luz, textura e organização geral.' +
      (a
        ? ' Ela tem: clima ' +
          (a.lum < 90 ? 'escuro' : a.lum > 160 ? 'claro' : 'médio') +
          ', peso visual ' +
          (a.lado == 'centro' ? 'no centro' : 'à ' + a.lado) +
          ', parte mais vazia ' +
          a.vazio +
          '.'
        : '') +
      '\nPara NÃO ficar cópia, mude obrigatoriamente:\n' +
      agIaVar(a)
        .map((x, i) => i + 1 + ') ' + x)
        .join('\n') +
      '\nNunca reproduza personagens, rostos, textos, logos nem elementos reconhecíveis da referência.';
  }
  t +=
    '\n\nREGRAS: 1) NÃO escreva nenhum texto, número, letra, logo ou marca d’água na imagem. 2) Use a foto anexada do artista, com o rosto inteiro e o corpo sem cortes, ' +
    (tp
      ? 'nos 45% de baixo (a cabeça perto de 60% da altura). 3) Deixe os 55% de cima escuros, limpos e sem desenhos, para eu colocar o título e a lista de datas depois.'
      : 'nos 45% de cima (o corpo termina no peito, na altura de 45%). 3) Deixe os 55% de baixo escuros, limpos e sem desenhos, para eu colocar o título e a lista de datas depois.') +
    ' 4) Não copie o rosto nem a obra de outra pessoa.';
  return t;
}
function agIaLinks() {
  const q = encodeURIComponent(
      'agenda de shows arte ' + (AG.vis == 'semanal' ? 'semanal' : 'mensal') + ' cantor flyer'
    ),
    set = (i, u) => {
      const a = $('#' + i);
      if (a) a.href = u;
    };
  set('ag-ref-pin', 'https://br.pinterest.com/search/pins/?q=' + q);
  set('ag-ref-beh', 'https://www.behance.net/search/projects?search=' + q);
  set('ag-ref-goo', 'https://www.google.com/search?tbm=isch&q=' + q);
}
let AG_IACFG = null;
async function agIaCfg() {
  if (AG_IACFG !== null) return AG_IACFG;
  AG_IACFG = false;
  try {
    const r = await fetch('ia-config.json', { cache: 'no-cache' });
    if (r.ok) {
      const j = await r.json();
      if (j && typeof j.url == 'string' && /^https:\/\//.test(j.url)) AG_IACFG = j;
    }
  } catch (e) {}
  const b = $('#ag-ia-gerar');
  if (b) b.hidden = !AG_IACFG;
  return AG_IACFG;
}
function agRefB64() {
  try {
    const im = AG_IMG.ref;
    if (!im) return null;
    const k = Math.min(1, 1024 / Math.max(im.width, im.height)),
      cv = document.createElement('canvas');
    cv.width = Math.round(im.width * k);
    cv.height = Math.round(im.height * k);
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/jpeg', 0.85);
  } catch (e) {
    return null;
  }
}
async function agIaAcao(a) {
  const msg = $('#ag-ia-msg'),
    say = (t) => {
      if (msg) msg.textContent = t;
    };
  if (a == 'ia-variar') {
    AG_IAV++;
    a = 'ia-pedido';
  }
  if (a == 'ia-pedido') {
    const t = agIaPedido(),
      ta = $('#ag-ia');
    if (ta) {
      ta.hidden = false;
      ta.value = t;
    }
    agIaLinks();
    try {
      await navigator.clipboard.writeText(t);
      say(
        'Pedido copiado. Cole na IA, anexe a foto do artista e a referência, e depois envie a arte aqui.'
      );
    } catch (e) {
      say('Copie o texto acima, cole na IA e anexe a foto do artista e a referência.');
      if (ta) ta.select();
    }
    return true;
  }
  if (a == 'ia-gerar') {
    const cf = await agIaCfg();
    if (!cf) {
      say('A geração dentro do app ainda não está ligada neste site.');
      return true;
    }
    say('Gerando... pode levar cerca de 1 minuto.');
    try {
      let tk = '';
      try {
        const cl = typeof sbcli == 'function' && sbcli(),
          s = cl && (await cl.auth.getSession());
        tk = (s && s.data && s.data.session && s.data.session.access_token) || '';
      } catch (e) {}
      const r = await fetch(cf.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
        body: JSON.stringify({ prompt: agIaPedido(), formato: AG_CFG.fmt, referencia: agRefB64() }),
      });
      if (!r.ok) throw new Error('http ' + r.status);
      const j = await r.json();
      if (
        !j ||
        typeof j.imagem != 'string' ||
        !/^data:image\/(png|jpeg|webp);base64,/.test(j.imagem)
      )
        throw new Error('resposta invalida');
      const im = await agImg(j.imagem);
      if (!im) throw new Error('imagem invalida');
      AG_IMG.arte = im;
      await agSalva();
      agMiniaturas();
      AG_CFG.lay = 'arteia';
      agCfgSalva();
      agCfgUi();
      agAtualiza();
      say('Arte criada. O texto da agenda foi escrito pelo app.');
    } catch (e) {
      say('Não consegui gerar agora. Use o pedido copiado em outra IA e envie a arte aqui.');
    }
    return true;
  }
  return false;
}
/* --- desenho principal --- */
function agDesenha2(cv) {
  const C = AG_CFG,
    TP = AG_TEMAS[C.cores] || AG_TEMAS.azul,
    [b1, b2, ink, ac, on] = TP,
    ac2 = agAc2(TP),
    claro = AG_CLAROS.has(C.cores),
    W = 1080,
    H = C.fmt == 'story' ? 1920 : C.fmt == 'quad' ? 1080 : 1350,
    o = agOpt();
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d'),
    R = agRng(C.seed),
    ALL = agLista(),
    n = ALL.length,
    rec = agReceita(C.lay, C.v, C.seed),
    [FF, FW] = AG_FONTES[C.fonte] || AG_FONTES.cond;
  const UP = (s) => String(s).toUpperCase(),
    F = (px, w, fam) => (w || FW) + ' ' + Math.max(6, Math.round(px)) + 'px ' + (fam || FF),
    SCR = (px) => '700 ' + Math.round(px) + 'px ' + AG_SCRIPT,
    mesN = AG_MES[AG.mes];
  const fit = (t, mw, px, min, w, fam) => {
    let s = Math.round(px);
    do {
      c.font = F(s, w, fam);
      if (c.measureText(t).width <= mw) return s;
      s--;
    } while (s > min);
    return min;
  };
  const SCRF = (t, mw, px) => {
    let s = px;
    do {
      c.font = SCR(s);
      if (c.measureText(t).width <= mw) return s;
      s -= 4;
    } while (s > 30);
    return s;
  };
  const T = (t, x, y, font, col, al, sh, mw) => {
    c.font = font;
    if (mw) {
      const px = +/(\d+)px/.exec(font)[1];
      let s = t;
      while (s.length > 3 && c.measureText(s).width > mw) s = s.slice(0, -2);
      if (s !== t) t = s.replace(/\s+$/, '') + '…';
    }
    if (K.auto) col = K.ctr(col, x, y, al, font);
    c.fillStyle = col;
    c.textAlign = al || 'left';
    c.textBaseline = 'alphabetic';
    if (sh) {
      c.shadowColor = sh;
      c.shadowBlur = 14;
      c.shadowOffsetY = 3;
    }
    c.fillText(t, x, y);
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
  };
  const art = UP(C.tit || AG.artista || ''),
    vis = AG.vis == 'semanal';
  const K = {
    c,
    W,
    H,
    R,
    b1,
    b2,
    ink,
    ac,
    ac2,
    on,
    claro,
    F,
    T,
    fit,
    SCR,
    SCRF,
    UP,
    dd: (d) => String(d).padStart(2, '0'),
    mo: (e) => AG_MES[e.mes].slice(0, 3).toUpperCase(),
    wd: (e) => AG_SEMC[e.wd].toUpperCase(),
    cu: (e) => (e.tipo == 'outro' ? UP(e.cidade) : UP(e.cidade) + (e.uf ? ' - ' + e.uf : '')),
    mut: claro ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.75)',
    bf: claro ? 'rgba(255,255,255,.78)' : 'rgba(0,0,0,.62)',
    bt: claro ? ink : '#ffffff',
    bm: claro ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.7)',
    li: ink,
    lm: claro ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.75)',
    t1: 'AGENDA',
    t2: rec.sub == 'mes' ? UP(mesN) : vis ? 'SEMANAL' : 'MENSAL',
    mes: UP(mesN),
    sc: vis ? 'da semana' : rec.sub == 'mes' ? mesN.toLowerCase() : 'do mês',
  };
  K.ctr = (col, x, y, al, font) => {
    try {
      const px = +/(\d+)px/.exec(font)[1],
        sx = al == 'right' ? x - px * 0.3 : al == 'center' ? x : x + px * 0.3,
        p = c.getImageData(
          Math.max(0, Math.round(sx)),
          Math.max(0, Math.round(y - px * 0.3)),
          1,
          1
        ).data,
        L = (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]) / 255,
        t = document.createElement('canvas').getContext('2d');
      t.fillStyle = '#000';
      t.fillStyle = col;
      const m = /^#([0-9a-f]{6})$/i.exec(t.fillStyle);
      let r, g, b;
      if (m) {
        r = parseInt(m[1].slice(0, 2), 16);
        g = parseInt(m[1].slice(2, 4), 16);
        b = parseInt(m[1].slice(4, 6), 16);
      } else {
        const q = /[\d.]+/g,
          v = t.fillStyle.match(q);
        r = +v[0];
        g = +v[1];
        b = +v[2];
      }
      const Lc = (0.299 * r + 0.587 * g + 0.114 * b) / 255,
        hi = Math.max(L, Lc) + 0.05,
        lo = Math.min(L, Lc) + 0.05;
      if (hi / lo < 2.2) return L > 0.5 ? '#111111' : '#ffffff';
    } catch (e) {}
    return col;
  };
  const fotos = C.foto == 'none' ? [] : AG_IMG.fotos,
    modo = C.foto == 'none' ? 'orig' : C.foto,
    f0 = fotos.length ? fotos[C.seed % fotos.length] : null,
    f1 = fotos.length > 1 ? fotos[(C.seed + 1) % fotos.length] : null;
  fotos.forEach(agRostoAsync);
  let lk = AG_LR[rec.list] ? rec.list : 'chip',
    rmin0,
    rmax,
    LY,
    cols = 1,
    rmin = 26,
    achou = false;
  const MC = { card: 2, box: 2, tag: 2, rows: 2, contorno: 1, duas: 1 };
  for (const lkc of [lk, 'bar', 'dense']) {
    const [a0, b0] = AG_LR[lkc];
    for (const ts of [1, 0.72, 0.5]) {
      const LYt = agLayout(rec, W, H, n, ts);
      if (rec.deco.includes('prox')) LYt.L.h -= 95;
      agAjusteRosto(LYt, rec, f0, f1, H);
      const L0 = LYt.L;
      for (let cl = lkc == lk ? rec.cols : 1; cl <= (MC[lkc] || 3) && !achou; cl++)
        for (const sc of [1, 0.8, 0.65]) {
          const mn = Math.max(26, a0 * sc),
            wmin = AG_LW[lkc] * Math.min(1, sc + 0.25);
          if (Math.floor((L0.w + 24) / (wmin + 24)) < cl) continue;
          if (cl * Math.floor(L0.h / mn) >= n) {
            cols = cl;
            rmin = mn;
            achou = true;
            lk = lkc;
            rmin0 = a0;
            rmax = b0;
            LY = LYt;
            break;
          }
        }
      if (achou) break;
    }
    if (achou) break;
  }
  if (!achou) {
    lk = 'dense';
    [rmin0, rmax] = AG_LR.dense;
    LY = agLayout(rec, W, H, n, 0.5);
    if (rec.deco.includes('prox')) LY.L.h -= 95;
    agAjusteRosto(LY, rec, f0, f1, H);
    cols = 3;
    rmin = 26;
  }
  if (rec.box) {
    K.li = '#ffffff';
    K.lm = 'rgba(255,255,255,.7)';
  }
  if (rec.comp == 'F') {
    const h = ac2.replace('#', ''),
      lu =
        (parseInt(h.slice(0, 2), 16) * 0.299 +
          parseInt(h.slice(2, 4), 16) * 0.587 +
          parseInt(h.slice(4, 6), 16) * 0.114) /
        255;
    if (lu > 0.6) {
      K.li = '#111111';
      K.lm = 'rgba(0,0,0,.62)';
    } else {
      K.li = '#ffffff';
      K.lm = 'rgba(255,255,255,.78)';
    }
    K.bf = 'rgba(0,0,0,.18)';
    K.bt = K.li;
    K.bm = K.lm;
  }
  AG_BG_F[rec.bg] ? AG_BG_F[rec.bg](K) : AG_BG_F.dark(K);
  const P = LY.P,
    T0 = LY.T,
    hx = T0.al == 'l' ? T0.x : T0.x + T0.w / 2,
    fsC = rec.cut ? [f0, f1].filter(Boolean) : [],
    useCut = rec.cut && fsC.length && fsC.every((x) => x._cut),
    TITLE = () => (AG_TIT_F[rec.title] || AG_TIT_F.stack)(K, T0);
  if (rec.cut) fsC.forEach(agCutAsync);
  if (P && rec.deco.includes('caixa')) {
    c.fillStyle = ac;
    c.fillRect(P.x + P.w * 0.06, P.y + P.h * 0.18, P.w * 0.88, P.h * 0.82);
  }
  if (useCut && rec.cut.z == 'back') TITLE();
  if (P) {
    c.save();
    if (P.card) {
      c.fillStyle = ac2;
      agRR(c, P.card.x, P.card.y, P.card.w, P.card.h, 34);
      c.fill();
    }
    if (P.round) {
      agRR(c, P.x, P.y, P.w, P.h, P.round);
      c.clip();
    }
    if (useCut) {
      const two = fsC.length > 1;
      fsC.forEach((im, i) =>
        agCutDraw(
          c,
          im,
          two ? { x: P.x + (i ? P.w * 0.42 : 0), y: P.y, w: P.w * 0.58, h: P.h } : P,
          two ? (i ? 'r' : 'l') : rec.cut.pos,
          { ol: rec.cut.ol, modo: C.foto == 'pb' ? 'pb' : null, olc: rec.cut.olc }
        )
      );
    } else if (f0) {
      const tt = P.t || 0.32;
      if (f1 && (rec.comp == 'A' || rec.comp == 'B')) {
        agFotoDraw(c, f0, { x: P.x, y: P.y, w: P.w * 0.58, h: P.h, fade: P.fade }, tt, modo, TP);
        agFotoDraw(
          c,
          f1,
          { x: P.x + P.w * 0.42, y: P.y, w: P.w * 0.58, h: P.h, fade: P.fade },
          tt,
          modo,
          TP
        );
      } else agFotoDraw(c, f0, P, tt, modo, TP);
    } else {
      const sx = P.x + P.w / 2,
        sy = P.y + P.h;
      c.globalAlpha = 0.1;
      c.fillStyle = ac2;
      for (let i = 0; i < 14; i++) {
        const a = Math.PI + ((i + 0.5) / 14) * Math.PI,
          a2 = a + 0.07;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(sx + Math.cos(a) * P.h * 1.3, sy + Math.sin(a) * P.h * 1.3);
        c.lineTo(sx + Math.cos(a2) * P.h * 1.3, sy + Math.sin(a2) * P.h * 1.3);
        c.fill();
      }
      c.globalAlpha = 0.16;
      const ini = (art || 'SHOW').slice(0, 2);
      c.font = F(Math.min(P.w, P.h) * 0.9, '800');
      c.fillStyle = ac;
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      c.fillText(ini, sx, P.y + P.h * 0.82);
      c.globalAlpha = 1;
    }
    if (P.dim) {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, claro ? 'rgba(255,255,255,.15)' : 'rgba(0,0,0,.25)');
      g.addColorStop(0.45, claro ? 'rgba(255,255,255,.4)' : 'rgba(0,0,0,.45)');
      g.addColorStop(1, claro ? 'rgba(255,255,255,.75)' : 'rgba(0,0,0,.82)');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
    c.restore();
  } else if (f0 && rec.comp == 'G') {
    c.globalAlpha = 0.16;
    agFoto(c, f0, 0, 0, W, H, null, 'pb', TP, 0.5, 0.2);
    c.globalAlpha = 1;
  }
  rec.deco.forEach((d) => {
    if (d != 'marq' && d != 'prox' && AG_DEC_F[d]) AG_DEC_F[d](K);
  });
  // artista

  if (AG_IMG.logoArt)
    agLogo(c, AG_IMG.logoArt, T0.x, 18, Math.min(T0.w, W * 0.62), 128, T0.al == 'l' ? 'l' : 'c');
  else if (art)
    T(
      art,
      hx,
      96,
      F(fit(art, T0.w, 58, 22, '800'), '800'),
      ink,
      T0.al == 'l' ? 'left' : 'center',
      'rgba(0,0,0,.35)'
    );
  if (!(useCut && rec.cut.z == 'back')) TITLE();
  // lista
  const L = LY.L,
    cap = Math.max(n, 1),
    PG = 1,
    PI = 0,
    E = ALL.slice(0, Math.max(n, 0));
  if (rec.box && E.length) {
    c.fillStyle = 'rgba(0,0,0,.8)';
    agRR(c, L.x - 16, L.y - 12, L.w + 32, L.h + 24, 18);
    c.fill();
  }
  if (!E.length) {
    T(
      'Cole a agenda para ver os shows aqui.',
      L.x + L.w / 2,
      L.y + 80,
      F(34, '700'),
      K.mut,
      'center'
    );
  } else {
    K.auto = 1;
    const gap = 26,
      cw = (L.w - gap * (cols - 1)) / cols,
      per = Math.ceil(E.length / cols),
      rh = Math.min(rmax, L.h / per),
      draw = AG_LIST_F[lk];
    E.forEach((e, i) => {
      const col = Math.floor(i / per),
        row = i % per;
      draw(K, e, L.x + col * (cw + gap), L.y + row * rh, cw, rh);
    });
    K.auto = 0;
  }
  rec.deco.forEach((d) => {
    if ((d == 'marq' || d == 'prox') && AG_DEC_F[d]) AG_DEC_F[d](K);
  });
  // rodape
  const y = H - 146,
    lw = AG_IMG.logoProd && AG_IMG.logoGrav ? 330 : 420;
  if (AG_IMG.logoProd) agLogo(c, AG_IMG.logoProd, 40, y, lw, 112, 'l');
  if (AG_IMG.logoGrav) agLogo(c, AG_IMG.logoGrav, W - 40 - lw, y, lw, 112, 'r');
  const tx = C.rod || AG.aviso || '';
  if (tx)
    T(
      tx,
      W / 2,
      AG_IMG.logoProd || AG_IMG.logoGrav ? y + 120 : y + 70,
      F(26, '700'),
      claro || rec.bg == 'sunset' ? 'rgba(0,0,0,.65)' : 'rgba(255,255,255,.78)',
      'center'
    );
  AG_PAGES = PG;
  const pw = $('#ag-pgw');
  if (pw) {
    pw.hidden = PG < 2;
    const p = $('#ag-pg');
    if (p) p.textContent = 'Parte ' + (PI + 1) + ' de ' + PG + ' (' + cap + ' datas por arte)';
  }
}
/* --- ligacao com a interface --- */
(() => {
  const ids = Object.keys(AG_PRE),
    leg = AG_LAYS.filter((x) => ['calendario', 'cartoes', 'lista'].includes(x[0]));
  AG_LAYS.splice(0, AG_LAYS.length, ...ids.map((k) => [k, AG_PRE[k][0]]), ...leg);
  AG_NEW.splice(0, AG_NEW.length, ...ids);
})();
function agSorteia(base) {
  const tem = AG_IMG.fotos.length > 0,
    c = Object.assign({}, AG_CFG, base || {});
  c.lay = agPick(AG_NEW);
  const r = Math.random();
  c.cores =
    r < 0.5
      ? AG_PRE[c.lay][1].cores
      : r < 0.8
        ? 'h' + Math.floor(Math.random() * 360) + agPick(['e', 'e', 'v', 'v', 'c', 'p'])
        : agPick(Object.keys(AG_COR_NOMES));
  c.v = Math.random() < 0.45 ? 1 : 0;
  c.fonte = agPick(Object.keys(AG_FONTES).filter((x) => x != 'script'));
  c.foto = tem ? agPick(['duo', 'duo', 'pb', 'orig']) : 'duo';
  c.seed = Math.floor(Math.random() * 1e6);
  return agCfgLimpa(c);
}
function agOpcSel() {
  const L = $('#ag-lay'),
    Co = $('#ag-tema');
  if (L && !L.dataset.n) {
    L.dataset.n = 1;
    L.innerHTML =
      '<optgroup label="Modelos">' +
      AG_LAYS.filter((x) => AG_PRE[x[0]])
        .map((x) => '<option value="' + x[0] + '">' + esc(x[1]) + '</option>')
        .join('') +
      '</optgroup><optgroup label="Calendários">' +
      AG_LAYS.filter((x) => !AG_PRE[x[0]])
        .map((x) => '<option value="' + x[0] + '">' + esc(x[1]) + '</option>')
        .join('') +
      '</optgroup>';
  }
  if (Co && !Co.dataset.n) {
    Co.dataset.n = 1;
    Co.innerHTML = Object.keys(AG_COR_NOMES)
      .map((k) => '<option value="' + k + '">' + esc(AG_COR_NOMES[k]) + '</option>')
      .join('');
  }
}
/* --- pedido para IA de imagem (o app nao gera foto por IA; monta o texto para colar em ChatGPT, Gemini etc.) --- */
const AG_DT = {
  stack: 'título AGENDA e MENSAL/SEMANAL em duas linhas, letras grossas com degradê',
  mix: 'título grande em duas linhas, uma branca e outra na cor de destaque',
  badge: 'selo circular com o texto AGENDA no centro e o tipo da agenda girando na borda',
  tape: 'título grande com uma fita colada na diagonal escrito MENSAL/SEMANAL',
  serif: 'nome do mês em letra serifada fina e elegante com pequenas estrelas',
  outline: 'AGENDA sólido e a palavra seguinte só com contorno e letras espaçadas',
  bigbg: 'AGENDA gigante com reflexo espelhado embaixo',
  spaced: 'ano em letras espaçadas e AGENDA grande abaixo',
  extrude: 'título em 3D com profundidade e brilho',
  script: 'AGENDA em caixa alta com uma palavra manuscrita sobreposta',
  mini: 'título pequeno e discreto no canto',
};
const AG_DL = {
  chip: 'cada show numa linha com quadradinho colorido do dia e mês, cidade em negrito e local pequeno',
  bar: 'barras escuras horizontais com o dia em destaque, cidade e local',
  card: 'cartões com borda arredondada, dia/mês inclinado e dia da semana na vertical',
  rows: 'linhas grandes com o dia gigante, cidade e local, separadas por filete',
  dots: 'lista com pontinhos ligando o dia à cidade',
  blocks: 'blocos brancos com o dia e caixas coloridas com o nome do show',
  plain: 'dia grande colorido, barra vertical fina e cidade em negrito',
  dense: 'lista compacta de uma linha por show',
  box: 'caixas com contorno, dia.mês grande e cidade ao lado',
  pill: 'pílulas arredondadas com o dia e a cidade',
  tag: 'quadrado do dia, etiqueta do dia da semana e cidade em negrito',
};
const AG_DB = {
  dark: 'fundo escuro degradê',
  solid: 'fundo liso',
  grad: 'fundo em degradê vertical',
  radial: 'fundo com foco de luz radial',
  split: 'fundo dividido em duas cores na diagonal',
  grid: 'fundo escuro quadriculado com linhas curvas e cantos coloridos',
  sunset: 'fundo de pôr do sol em degradê',
  plastic: 'fundo escuro com textura de plástico amassado',
  rays: 'fundo com feixes de luz saindo do topo',
  stripes: 'fundo em listras verticais',
  grunge: 'fundo sujo com pontos de retícula e riscos',
};
function agIAtxt() {
  const C = AG_CFG,
    rec = agReceita(C.lay, C.v, C.seed),
    TP = AG_TEMAS[C.cores] || AG_TEMAS.azul,
    fm = C.fmt == 'story' ? '9:16 (story)' : C.fmt == 'quad' ? '1:1 (quadrado)' : '4:5 (feed)',
    L = agLista(),
    mes = AG_MES[AG.mes];
  const l = L.map(
    (e) =>
      String(e.d).padStart(2, '0') +
      '/' +
      String(e.mes + 1).padStart(2, '0') +
      ' - ' +
      (e.tipo == 'outro' ? e.cidade : e.cidade + (e.uf ? ' - ' + e.uf : '')) +
      (e.nota ? ' (' + e.nota + ')' : '')
  ).join('\n');
  return (
    'Crie uma arte de agenda de shows para Instagram, formato ' +
    fm +
    ', pronta para postar.\n\nArtista: ' +
    (C.tit || AG.artista || '(coloque o nome)') +
    '\nTítulo: AGENDA ' +
    (AG.vis == 'semanal' ? 'SEMANAL' : 'MENSAL') +
    (rec.sub == 'mes' ? ' — ' + mes.toUpperCase() : '') +
    '\n\nEstilo: ' +
    (AG_DB[rec.bg] || '') +
    '; ' +
    (AG_DT[rec.title] || '') +
    '; ' +
    (AG_DL[rec.list] || '') +
    (rec.cols == 2 ? ', em duas colunas' : '') +
    '.\nCores (hex): fundo ' +
    TP[0] +
    ' e ' +
    TP[1] +
    ', texto ' +
    TP[2] +
    ', destaque ' +
    TP[3] +
    ' e ' +
    agAc2(TP) +
    '.\nUse a foto do artista que eu anexar (ou deixe um espaço para ela), com tratamento combinando com as cores.\n\nTEXTO EXATO (não invente, não troque nem omita nenhuma data, cidade ou local; confira a ortografia):\n' +
    l +
    '\n\nRodapé: ' +
    (C.rod || AG.aviso || 'Sujeito a alterações.') +
    '\nNão use logos de terceiros nem copie nenhuma arte existente.'
  );
}
function agIA() {
  const t = agIAtxt(),
    box = $('#ag-ia');
  if (box) {
    box.hidden = false;
    box.value = t;
    box.focus();
    box.select();
  }
  try {
    navigator.clipboard.writeText(t).then(
      () =>
        say(
          'Pedido copiado. Cole no ChatGPT, Gemini ou outra IA de imagem e anexe a foto do artista.'
        ),
      () => say('Copie o texto da caixa abaixo.')
    );
  } catch (e) {
    say('Copie o texto da caixa abaixo.');
  }
}
