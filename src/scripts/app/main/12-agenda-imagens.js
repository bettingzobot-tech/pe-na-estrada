/* ===== Agenda: imagens, modelos infinitos ===== */
const AG_CLAROS = new Set(['claro', 'rosaclaro', 'cimento']);
Object.assign(AG_TEMAS, {
  vermelho: ['#1a0510', '#8a0f2e', '#ffffff', '#ff3b3b', '#ffffff'],
  neon: ['#0a0a0a', '#1c1208', '#ffffff', '#ff6a00', '#111111'],
  ciano: ['#04201f', '#0a5a54', '#ffffff', '#2ee6c8', '#04201f'],
  rosaclaro: ['#fff0f6', '#ffd6e8', '#2a0a1a', '#e0227a', '#ffffff'],
  dourado: ['#0b0804', '#2a1c05', '#ffffff', '#f2c14e', '#1a1200'],
  roxo: ['#1a0b3d', '#5b21b6', '#ffffff', '#ffd166', '#1a0b3d'],
  cimento: ['#ececec', '#d4d4d4', '#141414', '#ff5a1f', '#ffffff'],
});
const AG_FONTES = {
  cond: [
    "'Avenir Next Condensed','DIN Condensed','Arial Narrow','Oswald',Impact,sans-serif",
    '800',
  ],
  impacto: ["Impact,Haettenschweiler,'Arial Black',sans-serif", '400'],
  moderna: ['Inter,system-ui,sans-serif', '800'],
  serifa: ["Georgia,'Times New Roman',serif", '800'],
  script: [
    "'Snell Roundhand','Brush Script MT','Segoe Script','Lucida Handwriting','Apple Chancery',cursive",
    '700',
  ],
};
const AG_SCRIPT = AG_FONTES.script[0];
const AG_LAYS = [
  ['calendario', 'Calendário do mês'],
  ['cartoes', 'Cartões da semana'],
  ['lista', 'Lista simples'],
  ['faixas', 'Faixas com fotos'],
  ['fotolista', 'Lista com foto grande'],
  ['neon', 'Neon'],
  ['pontilhado', 'Tabela pontilhada'],
  ['lateral', 'Título lateral'],
  ['pilulas', 'Pílulas'],
  ['quadrados', 'Quadrados de dia'],
  ['tipografico', 'Tipográfico'],
  ['xerox', 'Xerox punk'],
  ['bloco', 'Bloco gigante'],
  ['caderno', 'Caderno'],
  ['editorial', 'Editorial'],
];
const AG_NEW = [
  'faixas',
  'fotolista',
  'neon',
  'pontilhado',
  'lateral',
  'pilulas',
  'quadrados',
  'tipografico',
  'xerox',
  'bloco',
  'caderno',
  'editorial',
];
let AG_PAG = 0,
  AG_PAGES = 1;
const agCap = (l, H) =>
  Math.max(
    1,
    {
      faixas: Math.floor((H - 56) / 118),
      fotolista: 2 * Math.floor((H * 0.68 - 370) / 52),
      neon: Math.floor((H - 470) / 56),
      pontilhado: Math.floor((H * 0.52) / 40),
      lateral: Math.floor((H - 360) / 120),
      pilulas: Math.floor((H * 0.5 - 120) / 72),
      quadrados: Math.floor((H - 510) / 90),
      tipografico: Math.floor((H * 0.46) / 90),
      xerox: Math.floor((H - 600) / 100),
      bloco: Math.floor((H - 330) / 112),
      caderno: Math.floor((H - 560) / 80),
      editorial: Math.floor((H - 430) / 84),
    }[l] || 12
  );
let AG_CFG = {
  lay: 'duochips',
  v: 0,
  cores: 'azul',
  fonte: 'cond',
  foto: 'duo',
  fmt: 'feed',
  seed: 7,
  rod: '',
  tit: '',
};
let AG_IMG = { logoArt: null, logoProd: null, logoGrav: null, fotos: [] };
const agRng = (s) => {
  let a = s >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
/* --- armazenamento das imagens no aparelho (IndexedDB) --- */
function agDb() {
  return new Promise((ok, no) => {
    try {
      const q = indexedDB.open('pne_ag', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('k');
      q.onsuccess = () => ok(q.result);
      q.onerror = () => no(q.error);
    } catch (e) {
      no(e);
    }
  });
}
async function agSalva() {
  try {
    const d = await agDb(),
      t = d.transaction('k', 'readwrite');
    t.objectStore('k').put(
      {
        logoArt: AG_IMG.logoArt && AG_IMG.logoArt.src,
        logoProd: AG_IMG.logoProd && AG_IMG.logoProd.src,
        logoGrav: AG_IMG.logoGrav && AG_IMG.logoGrav.src,
        fotos: AG_IMG.fotos.map((i) => i.src),
        arte: AG_IMG.arte && AG_IMG.arte.src,
        ref: AG_IMG.ref && AG_IMG.ref.src,
      },
      'img'
    );
  } catch (e) {}
}
const agImg = (src) =>
  new Promise((ok) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => ok(null);
    i.src = src;
  });
async function agCarrega() {
  try {
    const d = await agDb(),
      r = await new Promise((ok) => {
        const q = d.transaction('k').objectStore('k').get('img');
        q.onsuccess = () => ok(q.result);
        q.onerror = () => ok(null);
      });
    if (!r) return;
    for (const k of ['logoArt', 'logoProd', 'logoGrav'])
      if (r[k]) {
        AG_IMG[k] = await agImg(r[k]);
        if (AG_IMG[k]) AG_IMG[k] = await agTiraFundo(AG_IMG[k]);
      }
    AG_IMG.fotos = (await Promise.all((r.fotos || []).map(agImg))).filter(Boolean);
    if (r.arte) AG_IMG.arte = await agImg(r.arte);
    if (r.ref) AG_IMG.ref = await agImg(r.ref);
  } catch (e) {}
}
async function agLerArquivo(f, max, png) {
  return new Promise((ok) => {
    const u = URL.createObjectURL(f),
      i = new Image();
    i.onload = () => {
      try {
        const k = Math.min(1, max / Math.max(i.width, i.height)),
          c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(i.width * k));
        c.height = Math.max(1, Math.round(i.height * k));
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        const src = c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.88);
        URL.revokeObjectURL(u);
        agImg(src).then(ok);
      } catch (e) {
        ok(null);
      }
    };
    i.onerror = () => {
      URL.revokeObjectURL(u);
      ok(null);
    };
    i.src = u;
  });
}
function agMiniaturas() {
  const box = $('#ag-thumbs');
  if (!box) return;
  const it = [
    ['logoArt', 'Logo do artista', AG_IMG.logoArt],
    ['logoProd', 'Logo da produtora', AG_IMG.logoProd],
    ['logoGrav', 'Logo da gravadora', AG_IMG.logoGrav],
    ['arte', 'Arte de IA', AG_IMG.arte],
    ['ref', 'Referência', AG_IMG.ref],
  ];
  let h = '';
  it.forEach(([k, n, im]) => {
    if (im)
      h +=
        '<span class="agt"><img alt="' +
        n +
        '" src="' +
        im.src +
        '"><button data-agrm="' +
        k +
        '" aria-label="Remover ' +
        n +
        '">✕</button></span>';
  });
  AG_IMG.fotos.forEach(
    (im, i) =>
      (h +=
        '<span class="agt"><img alt="Foto ' +
        (i + 1) +
        '" src="' +
        im.src +
        '"><button data-agrm="f' +
        i +
        '" aria-label="Remover foto ' +
        (i + 1) +
        '">✕</button></span>')
  );
  box.innerHTML =
    h ||
    '<span style="font-size:13px;color:var(--mut)">Nenhuma imagem ainda. As imagens ficam só neste aparelho.</span>';
}
/* --- imagens tratadas (duotom, preto e branco) --- */
function agTrata(img, modo, P, max) {
  if (!img) return null;
  max = max || 1000;
  const key = modo + '|' + P.join() + '|' + max;
  img._c = img._c || {};
  if (img._c[key]) return img._c[key];
  const k = Math.min(1, max / Math.max(img.width, img.height)),
    c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * k));
  c.height = Math.max(1, Math.round(img.height * k));
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0, c.width, c.height);
  if (modo == 'pb' || modo == 'duo') {
    try {
      const d = x.getImageData(0, 0, c.width, c.height),
        a = d.data,
        hx = (h) => [
          parseInt(h.slice(1, 3), 16),
          parseInt(h.slice(3, 5), 16),
          parseInt(h.slice(5, 7), 16),
        ],
        A = hx(P[0]),
        B = hx(P[1]),
        Cc = hx(P[3]);
      for (let i = 0; i < a.length; i += 4) {
        let l = (a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114) / 255;
        if (modo == 'pb') {
          const v = Math.min(255, Math.max(0, (l - 0.5) * 1.15 * 255 + 128));
          a[i] = a[i + 1] = a[i + 2] = v;
        } else {
          l = Math.min(1, Math.max(0, (l - 0.08) * 1.12));
          let r, g, b;
          if (l < 0.5) {
            const t = l * 2;
            r = A[0] + (B[0] - A[0]) * t;
            g = A[1] + (B[1] - A[1]) * t;
            b = A[2] + (B[2] - A[2]) * t;
          } else {
            const t = (l - 0.5) * 2;
            r = B[0] + (Cc[0] - B[0]) * t;
            g = B[1] + (Cc[1] - B[1]) * t;
            b = B[2] + (Cc[2] - B[2]) * t;
          }
          a[i] = r;
          a[i + 1] = g;
          a[i + 2] = b;
        }
      }
      x.putImageData(d, 0, 0);
    } catch (e) {}
  }
  img._c[key] = c;
  return c;
}
function agCobre(c, im, x, y, w, h, fx, fy) {
  const iw = im.width,
    ih = im.height,
    k = Math.max(w / iw, h / ih),
    sw = w / k,
    sh = h / k,
    sx = (iw - sw) * (fx == null ? 0.5 : fx),
    sy = (ih - sh) * (fy == null ? 0.25 : fy);
  c.drawImage(im, sx, sy, sw, sh, x, y, w, h);
}
function agContem(c, im, x, y, w, h, al) {
  const k = Math.min(w / im.width, h / im.height),
    dw = im.width * k,
    dh = im.height * k;
  let dx = x + (w - dw) / 2;
  if (al == 'l') dx = x;
  if (al == 'r') dx = x + w - dw;
  c.drawImage(im, dx, y + (h - dh) / 2, dw, dh);
}
function agFoto(c, im, x, y, w, h, fade, modo, P, fx, fy) {
  if (!im) return false;
  const src = modo == 'orig' || !modo ? im : agTrata(im, modo, P),
    o = document.createElement('canvas');
  o.width = Math.round(w);
  o.height = Math.round(h);
  const q = o.getContext('2d');
  agCobre(q, src, 0, 0, o.width, o.height, fx, fy);
  if (fade) {
    q.globalCompositeOperation = 'destination-in';
    const f = fade;
    const g = q.createLinearGradient(
      f == 'r' ? o.width : 0,
      f == 'b' || f == 'tb' ? o.height : 0,
      f == 'l' ? o.width : 0,
      f == 't' ? o.height : 0
    );
    if (f == 'b') {
      g.addColorStop(0, '#000');
      g.addColorStop(0.6, '#000');
      g.addColorStop(1, 'transparent');
    } else if (f == 't') {
      g.addColorStop(0, 'transparent');
      g.addColorStop(0.4, '#000');
      g.addColorStop(1, '#000');
    } else if (f == 'tb') {
      const g2 = q.createLinearGradient(0, 0, 0, o.height);
      g2.addColorStop(0, 'transparent');
      g2.addColorStop(0.25, '#000');
      g2.addColorStop(0.7, '#000');
      g2.addColorStop(1, 'transparent');
      q.fillStyle = g2;
      q.fillRect(0, 0, o.width, o.height);
      q.globalCompositeOperation = 'source-over';
      c.drawImage(o, x, y);
      return true;
    } else {
      g.addColorStop(0, '#000');
      g.addColorStop(0.55, '#000');
      g.addColorStop(1, 'transparent');
    }
    q.fillStyle = g;
    q.fillRect(0, 0, o.width, o.height);
    q.globalCompositeOperation = 'source-over';
  }
  c.drawImage(o, x, y);
  return true;
}
const agRR = (c, x, y, w, h, r) => {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};
/* --- lista de entradas do período --- */
function agLista() {
  const o = agOpt(),
    out = [],
    push = (dt, e) =>
      e.forEach((q) =>
        out.push({
          dt,
          d: dt.getDate(),
          mes: dt.getMonth(),
          wd: dt.getDay(),
          cidade: q.cidade,
          uf: q.uf,
          nota: q.nota,
          tipo: q.tipo,
        })
      );
  if (AG.vis == 'semanal') {
    const ws = agSemanas(AG.ano, AG.mes),
      sm = ws[Math.min(AG.sem, ws.length - 1)] || ws[0];
    for (let i = 0; i < 7; i++) {
      const dt = new Date(sm.ini.getFullYear(), sm.ini.getMonth(), sm.ini.getDate() + i),
        e = agEntradas(dt);
      if (e.length) push(dt, e);
      else if (o.livres)
        out.push({
          dt,
          d: dt.getDate(),
          mes: dt.getMonth(),
          wd: dt.getDay(),
          cidade: 'Livre',
          uf: '',
          nota: '',
          tipo: 'outro',
        });
    }
  } else
    for (let d = 1; d <= agDiasNoMes(AG.ano, AG.mes); d++) {
      const dt = new Date(AG.ano, AG.mes, d),
        e = AG.dias[d] || [];
      if (e.length) push(dt, e);
      else if (o.livres)
        out.push({
          dt,
          d,
          mes: AG.mes,
          wd: dt.getDay(),
          cidade: 'Livre',
          uf: '',
          nota: '',
          tipo: 'outro',
        });
    }
  return out;
}
/* --- motor de modelos --- */
/* --- controles --- */
const agFavs = () => {
  try {
    return JSON.parse(localStorage.getItem('pne_ag_fav') || '[]');
  } catch (e) {
    return [];
  }
};
function agCfgLimpa(c) {
  agTemaGera(c.cores);
  const ok = (v, l, d) => (l.includes(v) ? v : d),
    o = {};
  o.lay = ok(
    c.lay,
    AG_LAYS.map((x) => x[0]),
    'duochips'
  );
  o.v = 0;
  o.cores = ok(c.cores, Object.keys(AG_TEMAS), 'azul');
  o.fonte = ok(c.fonte, Object.keys(AG_FONTES), 'cond');
  o.foto = ok(c.foto, ['duo', 'pb', 'orig', 'none'], 'duo');
  o.fmt = ok(c.fmt, ['feed', 'story', 'quad'], 'feed');
  o.seed = Number.isFinite(+c.seed) ? +c.seed | 0 : 7;
  o.rod = String(c.rod || '').slice(0, 80);
  o.tit = String(c.tit || '').slice(0, 60);
  o.iaz = c.iaz == 'topo' ? 'topo' : 'baixo';
  return o;
}
function agCfgSalva() {
  try {
    localStorage.setItem('pne_ag_cfg', JSON.stringify(AG_CFG));
  } catch (e) {}
}
function agCfgCarrega() {
  try {
    const s = JSON.parse(localStorage.getItem('pne_ag_cfg') || 'null');
    if (s && typeof s == 'object') Object.assign(AG_CFG, agCfgLimpa(s));
  } catch (e) {}
}
function agCfgUi() {
  agOpcCor();
  const m = {
    'ag-lay': 'lay',
    'ag-tema': 'cores',
    'ag-fonte': 'fonte',
    'ag-foto': 'foto',
    'ag-fmt2': 'fmt',
    'ag-rod': 'rod',
    'ag-ia-zona': 'iaz',
  };
  for (const id in m) {
    const el = $('#' + id);
    if (el && el.value != (AG_CFG[m[id]] || (id == 'ag-ia-zona' ? 'baixo' : '')))
      el.value = AG_CFG[m[id]] || (id == 'ag-ia-zona' ? 'baixo' : '');
  }
  const fb = $('#ag-favs');
  if (fb) {
    const f = agFavs();
    fb.innerHTML = f
      .map(
        (x, i) =>
          '<button data-agfav="' +
          i +
          '" style="font-size:12px;padding:6px 10px">★ ' +
          esc((AG_LAYS.find((l) => l[0] == x.lay) || [0, x.lay])[1]) +
          ' · ' +
          esc(x.cores) +
          '</button>'
      )
      .join('');
  }
  const dica = $('#ag-dica');
  if (dica) dica.hidden = AG_IMG.fotos.length > 0 || !AG_NEW.includes(AG_CFG.lay);
}
function agCfgSet(t) {
  const m = {
    'ag-lay': 'lay',
    'ag-tema': 'cores',
    'ag-fonte': 'fonte',
    'ag-foto': 'foto',
    'ag-fmt2': 'fmt',
    'ag-rod': 'rod',
    'ag-ia-zona': 'iaz',
  };
  if (t.id && m[t.id]) {
    if (t.id == 'ag-lay' && AG_PRE[t.value]) {
      AG_CFG.cores = AG_PRE[t.value][1].cores;
      AG_CFG.v = 0;
    }
    AG_CFG[m[t.id]] = t.value;
    agCfgSalva();
    agCfgUi();
    agAtualiza();
    return true;
  }
  const up = {
    'ag-up-logoArt': ['logoArt', 900, true],
    'ag-up-logoProd': ['logoProd', 700, true],
    'ag-up-logoGrav': ['logoGrav', 700, true],
    'ag-up-fotos': ['fotos', 1600, false],
    'ag-up-arte': ['arte', 1600, false],
    'ag-up-ref': ['ref', 1200, false],
  }[t.id];
  if (up) {
    (async () => {
      const fs = [...(t.files || [])]
        .filter((f) => /^image\//.test(f.type) || /\.(png|jpe?g|webp|gif|heic)$/i.test(f.name))
        .slice(0, 6);
      let falhou = 0;
      for (const f of fs) {
        if (f.size > 40 * 1024 * 1024) {
          falhou++;
          continue;
        }
        const im = await agLerArquivo(f, up[1], up[2]);
        if (!im) {
          falhou++;
          continue;
        }
        if (up[0] == 'fotos') {
          AG_IMG.fotos.push(im);
          if (AG_IMG.fotos.length > 6) AG_IMG.fotos.shift();
        } else AG_IMG[up[0]] = up[0] == 'arte' || up[0] == 'ref' ? im : await agTiraFundo(im);
      }
      t.value = '';
      await agSalva();
      if (up[0] == 'ref') agRefResumo();
      agMiniaturas();
      agCfgUi();
      agAtualiza();
      if (falhou)
        say(falhou + ' arquivo(s) não puderam ser lidos como imagem (use JPG, PNG ou WebP).');
    })();
    return true;
  }
  return false;
}
function agRemove(k) {
  if (k[0] == 'f' && /^f\d+$/.test(k)) AG_IMG.fotos.splice(+k.slice(1), 1);
  else if (AG_IMG[k] !== undefined && k != 'fotos') AG_IMG[k] = null;
  agSalva();
  agMiniaturas();
  agCfgUi();
  agAtualiza();
}
function agFav(i) {
  const f = agFavs()[i];
  if (!f) return;
  Object.assign(AG_CFG, agCfgLimpa(Object.assign({}, f, { rod: AG_CFG.rod })));
  agCfgSalva();
  agCfgUi();
  agAtualiza();
}
function agFavSalva() {
  const f = agFavs(),
    x = Object.assign({}, AG_CFG);
  delete x.rod;
  f.unshift(x);
  try {
    localStorage.setItem('pne_ag_fav', JSON.stringify(f.slice(0, 12)));
  } catch (e) {}
  agCfgUi();
  say('Modelo salvo nos favoritos.');
}

/* ===== Modelos infinitos: cores geradas, sugestoes, historico ===== */
const AG_MODOS = { e: 'Escuro', v: 'Vibrante', c: 'Claro', p: 'Pastel' };
function agHsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12,
    a = s * Math.min(l, 1 - l),
    f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return (
    '#' +
    [f(0), f(8), f(4)]
      .map((x) =>
        Math.round(x * 255)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  );
}
function agTemaGera(key) {
  const m = /^h(\d{1,3})([evcp])$/.exec(String(key || ''));
  if (!m) return false;
  if (AG_TEMAS[key]) return true;
  const h = +m[1] % 360,
    k = m[2],
    H = agHsl;
  let T;
  if (k == 'e') T = [H(h, 60, 9), H(h, 55, 21), '#ffffff', H(h + 150, 95, 62), H(h, 60, 9)];
  else if (k == 'v') T = [H(h, 78, 21), H(h, 88, 46), '#ffffff', H(h + 165, 100, 64), H(h, 80, 14)];
  else if (k == 'c') T = [H(h, 45, 96), H(h, 50, 88), H(h, 60, 12), H(h, 85, 42), '#ffffff'];
  else T = [H(h, 75, 94), H(h, 70, 84), H(h, 60, 15), H(h + 180, 80, 42), '#ffffff'];
  AG_TEMAS[key] = T;
  if (k == 'c' || k == 'p') AG_CLAROS.add(key);
  return true;
}
function agNomeCor(k) {
  const m = /^h(\d{1,3})([evcp])$/.exec(k);
  return m ? 'Gerada · ' + AG_MODOS[m[2]] + ' ' + m[1] + '°' : k;
}
function agOpcCor() {
  agOpcSel();
  const el = $('#ag-tema');
  if (!el) return;
  const k = AG_CFG.cores;
  if (/^h\d/.test(k) && ![...el.options].some((o) => o.value == k)) {
    let og = el.querySelector('option[data-g]');
    if (!og) {
      og = document.createElement('option');
      og.dataset.g = 1;
      el.appendChild(og);
    }
    og.value = k;
    og.textContent = agNomeCor(k);
  }
  const m = /^h(\d{1,3})([evcp])$/.exec(k),
    hu = $('#ag-hue'),
    hm = $('#ag-hmodo');
  if (m) {
    if (hu) hu.value = m[1];
    if (hm) hm.value = m[2];
  }
}
function agMatiz(im) {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 40;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0, 40, 40);
    const d = x.getImageData(0, 0, 40, 40).data,
      b = new Array(36).fill(0);
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i] / 255,
        g = d[i + 1] / 255,
        bl = d[i + 2] / 255,
        mx = Math.max(r, g, bl),
        mn = Math.min(r, g, bl),
        dl = mx - mn;
      if (dl < 0.12 || mx < 0.15 || mx > 0.97) continue;
      let h = mx == r ? ((g - bl) / dl) % 6 : mx == g ? (bl - r) / dl + 2 : (r - g) / dl + 4;
      h = Math.round(((h * 60 + 360) % 360) / 10) % 36;
      b[h] += dl * mx;
    }
    let bi = -1,
      bv = 0;
    b.forEach((v, i) => {
      if (v > bv) {
        bv = v;
        bi = i;
      }
    });
    return bi < 0 ? null : bi * 10;
  } catch (e) {
    return null;
  }
}
const agPick = (a) => a[Math.floor(Math.random() * a.length)];
let AG_HIST = [];
function agAplica(c, hist) {
  if (hist !== false) {
    AG_HIST.push(JSON.stringify(AG_CFG));
    if (AG_HIST.length > 30) AG_HIST.shift();
  }
  const rod = AG_CFG.rod,
    tit = AG_CFG.tit;
  Object.assign(AG_CFG, agCfgLimpa(Object.assign({}, c, { rod: rod, tit: tit })));
  agCfgSalva();
  agCfgUi();
  agAtualiza();
}
function agSurpreende() {
  agAplica(agSorteia());
}
function agVolta() {
  const p = AG_HIST.pop();
  if (!p) {
    say('Não há modelo anterior.');
    return;
  }
  try {
    agAplica(JSON.parse(p), false);
  } catch (e) {}
}
function agRoleta(w) {
  const c = Object.assign({}, AG_CFG),
    n = agSorteia();
  if (w == 'cores') c.cores = n.cores;
  else if (w == 'fonte') c.fonte = n.fonte;
  else if (w == 'lay') c.lay = n.lay;
  else if (w == 'seed') {
    c.seed = n.seed;
    c.v = 1;
  }
  agAplica(c);
}
function agCoresDaFoto() {
  const im = AG_IMG.fotos[0] || AG_IMG.logoArt || AG_IMG.logoProd;
  if (!im) {
    say('Envie uma foto ou o logo do artista primeiro.');
    return;
  }
  const h = agMatiz(im);
  if (h == null) {
    say('A imagem tem pouca cor (preto e branco). Use o botão Cor própria.');
    return;
  }
  agAplica(Object.assign({}, AG_CFG, { cores: 'h' + h + 'e' }));
  say('Cores geradas a partir da imagem (matiz ' + h + '°). Ajuste em Cor própria.');
}
function agCorPropria() {
  const hu = $('#ag-hue'),
    hm = $('#ag-hmodo');
  if (!hu || !hm) return;
  const h = Math.max(0, Math.min(359, +hu.value | 0)),
    m = AG_MODOS[hm.value] ? hm.value : 'e';
  AG_CFG.cores = 'h' + h + m;
  agTemaGera(AG_CFG.cores);
  agCfgSalva();
  agCfgUi();
  agAtualiza();
}
let AG_GALT = 0;
function agGaleria() {
  const box = $('#ag-gal');
  if (!box) return;
  if (!Object.keys(AG.dias || {}).length) {
    say('Cole a agenda (ou toque em Ver exemplo) para ver as sugestões com os seus shows.');
    return;
  }
  const t = ++AG_GALT;
  box.innerHTML = '';
  const keep = Object.assign({}, AG_CFG),
    pg = AG_PAG,
    N = 12;
  let i = 0;
  const um = () => {
    if (t != AG_GALT) return;
    if (i >= N) {
      Object.assign(AG_CFG, keep);
      AG_PAG = pg;
      return;
    }
    const c = agSorteia(keep);
    c.fmt = keep.fmt;
    const off = document.createElement('canvas');
    try {
      Object.assign(AG_CFG, c);
      AG_PAG = 0;
      agDesenha2(off);
    } catch (e) {
    } finally {
      Object.assign(AG_CFG, keep);
      AG_PAG = pg;
    }
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'aggal';
    b.dataset.agcfg = JSON.stringify(c);
    b.setAttribute('aria-label', 'Usar este modelo');
    const th = document.createElement('canvas');
    th.width = 160;
    th.height = Math.round((160 * off.height) / off.width);
    try {
      th.getContext('2d').drawImage(off, 0, 0, th.width, th.height);
    } catch (e) {}
    b.appendChild(th);
    box.appendChild(b);
    i++;
    setTimeout(um, 15);
  };
  um();
}
function agAcao2(a, b) {
  if (a == 'ia-pedido' || a == 'ia-gerar' || a == 'ia-variar') {
    agIaAcao(a);
    return true;
  }
  if (a == 'iaprompt') {
    agIA();
    return true;
  }
  if (a == 'surpreender' || a == 'proximo') {
    agSurpreende();
    return true;
  }
  if (a == 'anterior') {
    agVolta();
    return true;
  }
  if (a == 'galeria') {
    agGaleria();
    return true;
  }
  if (a == 'corfoto') {
    agCoresDaFoto();
    return true;
  }
  if (a && a.slice(0, 2) == 'r-') {
    agRoleta(a.slice(2));
    return true;
  }
  return false;
}
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-agcfg]');
  if (!g) return;
  try {
    agAplica(JSON.parse(g.dataset.agcfg));
  } catch (x) {}
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t && (t.id == 'ag-hue' || t.id == 'ag-hmodo')) agCorPropria();
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t && t.id == 'ag-hmodo') agCorPropria();
});

document.addEventListener('paste', async (e) => {
  try {
    const bx = $('#ag-ref-box');
    if (!bx || (!bx.contains(document.activeElement) && !bx.contains(e.target))) return;
    const f = [...((e.clipboardData && e.clipboardData.files) || [])].find((f) =>
      /^image\//.test(f.type)
    );
    if (!f) return;
    e.preventDefault();
    const im = await agLerArquivo(f, 1200, false);
    if (im) {
      AG_IMG.ref = im;
      await agSalva();
      agRefResumo();
      agMiniaturas();
    }
  } catch (x) {}
});
