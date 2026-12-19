const TIP = (t) => /t[ií]pic|estimativa/i.test(t || '');
const CLI = (t) => {
  t = (t || '')
    .replace(
      /\b(sem|nenhuma?|n[ãa]o h[áa]|improv[aá]vel)\s+(previs[ãa]o\s+de\s+|chance\s+de\s+|risco\s+de\s+)?(chuva|pancadas?|tempestades?|trovoadas?)/gi,
      ''
    )
    .replace(/chuva\s+(rara|isolada)/gi, '')
    .replace(/(chuva|precipita\w*|pancadas?)\D{0,25}?(\d{1,3})\s*%/gi, (m, w, q) =>
      +q < 30 ? '' : m
    );
  const R = [
    ['tempestade', /tempest|trovoad|raios?\b/i],
    ['chuva', /chuv|pancada|garoa|aguaceiro|temporal/i],
    ['parcial', /parcial|poucas nuvens|sol e nuvens|nuvens e sol|vari[áa]vel/i],
    ['nublado', /nubl|encoberto|nuvens/i],
    ['sol', /\bsol\b|ensolarad|limpo|c[ée]u claro/i],
  ];
  let b = '',
    at = 1e9;
  for (const [k, re] of R) {
    const m = re.exec(t);
    if (m && m.index < at) {
      at = m.index;
      b = k;
    }
  }
  return b;
};
const vg = (o) => (o.viagem ? o.viagem + (o.viagemEst ? ' (estimado)' : '') : '');
const kms = (s) => {
  const m = /([\d.]+)\s*km/i.exec(s.viagem || '');
  return m ? +m[1].replace(/\./g, '') : 0;
};
const dur = (m) =>
  m === null ? '—' : Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');
function metrics(s) {
  const c = info(s),
    h = mins(s.show),
    k = kms(s);
  return [
    c.sai !== null
      ? ['SAÍDA', hm(c.sai)]
      : h !== null && c.v !== null
        ? ['SAIR NO LIMITE', hm(h - c.v)]
        : ['SAÍDA', '—'],
    ['ESTRADA', dur(c.v)],
    ['DISTÂNCIA', k ? k + ' km' : '—'],
    ['CHEGADA S/ PARADAS', c.chegada || '—'],
  ];
}
const PUB = {
  todos: { n: 'Todos', h: [] },
  musicos: {
    n: 'Músicos',
    h: ['contatos', 'atracoes', 'instagram'],
    keep: /banda|som|artista|m[úu]sic|cantor|check|hotel|voo|van|[ôo]nibus/i,
    drop: /t[ée]cnic|equipe t|bololo|caminh|carga|montagem|produ[çc][ãa]o/i,
  },
  tecnica: {
    n: 'Equipe técnica',
    h: ['atracoes', 'instagram'],
    keep: /montagem|t[ée]cnic|equipe|bololo|caminh|carga|som|palco|luz|produ[çc][ãa]o/i,
    drop: /artista|banda|m[úu]sic|cantor/i,
  },
};
function linhasPub(v, pb) {
  if (!pb || !pb.drop || !v) return v;
  const ls = String(v).split('\n'),
    ok = ls.filter((l) => !pb.drop.test(l) || (pb.keep && pb.keep.test(l) && pb === PUB.tecnica));
  return ok.length ? ok.join('\n') : v;
}
function filtra(d) {
  const pb = PUB[d.publico] || PUB.todos,
    h = [...(d.ocultos || []), ...pb.h];
  if (!h.length && !pb.drop) return d;
  return {
    ...d,
    shows: d.shows.map((o) => {
      const c = { ...o };
      h.forEach((k) => {
        delete c[k];
      });
      if (pb.drop) {
        ['passagem', 'saidas'].forEach((k) => {
          if (c[k]) c[k] = linhasPub(c[k], pb);
        });
        if (c.equipe && d.publico == 'musicos') c.equipe = c.equipe;
      }
      return c;
    }),
  };
}
function draw(x) {
  const real = D;
  D = filtra(real);
  try {
    return draw0(x);
  } finally {
    D = real;
  }
}
function draw0(x) {
  const [bg, card, ink, a1, a2, sub] = T[D.tema] || T.Azul,
    W = 1080,
    dark = '#080b18',
    MX = SH ? SH.mx : 0,
    FS = ({ p: 0.82, m: 0.96, g: 1.12 }[D.fs] || 0.96) * FSM,
    FD = FONTES.find((f) => f[0] == D.fonte) || FONTES[0];
  cuts = [];
  let paint = true;
  x.textBaseline = 'top';
  let HDR = false;
  const font = (z, w = 400) =>
    (x.font = `${w} ${+Math.max(17, z * FS * (HDR ? 1 / FSM : 1)).toFixed(1)}px "Plus Jakarta Sans", sans-serif`);
  const grad = (a, b, w, h) => {
    const g = x.createLinearGradient(a, b, a + w, b + h);
    g.addColorStop(0, a1);
    g.addColorStop(1, a2);
    return g;
  };
  const box = (a, b, w, h, f, q = 28) => {
    if (!paint) return;
    x.fillStyle = f;
    x.beginPath();
    x.roundRect ? x.roundRect(a, b, w, h, q) : x.rect(a, b, w, h);
    x.fill();
  };
  const wrap = (t, w) => {
    const out = [];
    String(t)
      .split('\n')
      .forEach((p) => {
        let l = '';
        for (const q of p.split(' ')) {
          if (l && x.measureText(l + ' ' + q).width > w) {
            out.push(l);
            l = '';
          }
          l = l ? l + ' ' + q : q;
          while (x.measureText(l).width > w) {
            let lo = 1,
              hi = l.length;
            while (lo < hi) {
              const md = (lo + hi + 1) >> 1;
              if (x.measureText(l.slice(0, md)).width > w) hi = md - 1;
              else lo = md;
            }
            const n = lo;
            out.push(l.slice(0, n));
            l = l.slice(n);
          }
        }
        out.push(l);
      });
    return out;
  };
  const text = (t, a, b, w, z, wt = 400, col = ink, lh = z * 1.35 * FS) => {
    font(z, wt);
    for (const l of wrap(t, w)) {
      if (paint) {
        x.fillStyle = col;
        x.fillText(l, a, b);
      }
      b += lh;
    }
    return b;
  };
  box(-MX, 0, W + 2 * MX, 1e6, bg, 0);
  if (SH && SH.clip) {
    x.save();
    x.beginPath();
    x.rect(-MX, SH.clip[0], W + 2 * MX, SH.clip[1] - SH.clip[0]);
    x.clip();
  }
  const wm = (H) => {
    const m = fimg && marca();
    if (!m || !paint) return;
    const T0 = SH ? SH.top : 0,
      PHn = SH ? SH.ph : H,
      pos = D.fotoPos == 'centro' ? 0.5 : 0.22,
      op = Math.min(0.6, Math.max(0.05, (D.fotoOp || 30) / 100)),
      WW = W + 2 * MX,
      y0 = Math.max(hh, T0);
    x.save();
    x.beginPath();
    x.rect(-MX, y0, WW, T0 + PHn - y0);
    x.clip();
    x.globalCompositeOperation = lum(bg) < 110 ? 'screen' : 'multiply';
    x.globalAlpha = op;
    if (D.fotoEnq == 'preencher') {
      const k = Math.max(WW / m.width, PHn / m.height),
        sw = WW / k,
        sh = PHn / k;
      x.drawImage(
        m,
        (m.width - sw) / 2,
        Math.max(0, (m.height - sh) * pos),
        sw,
        sh,
        -MX,
        T0,
        WW,
        PHn
      );
    } else {
      const AH = Math.max(100, T0 + PHn * (SH ? 1 - FH() / 1527 : 1) - y0),
        k = Math.min(WW / m.width, AH / m.height),
        dw = m.width * k,
        dh = m.height * k;
      x.drawImage(
        m,
        -MX + (WW - dw) / 2,
        y0 + (AH - dh) * (D.fotoPos == 'centro' ? 0.5 : 0.3),
        dw,
        dh
      );
    }
    x.restore();
  };
  const km = D.shows.reduce((n, s) => n + kms(s), 0),
    road = D.shows.reduce((n, s) => n + (info(s).v || 0), 0),
    white = '#ffffff';
  // logo à esquerda e nome à direita, proporcionais ao cabeçalho
  const icon = (t, a, b, z, col) => {
    if (!paint || !ICO[t]) return;
    x.save();
    x.translate(a, b);
    x.scale(z / 24, z / 24);
    x.fillStyle = col;
    x.fill(new Path2D(ICO[t]), 'evenodd');
    x.restore();
  };
  const igH = (t) => {
    const out = [];
    String(t || '').replace(/(?:instagram\.com\/|@)([A-Za-z0-9._]{2,30})/gi, (m, h) => {
      if (!out.includes(h)) out.push(h);
    });
    if (!out.length) {
      const q = String(t || '').trim();
      if (/^[A-Za-z0-9._]{2,30}$/.test(q)) out.push(q);
    }
    return out;
  };
  const igRows = (t, a, b, w, z = 32) => {
    const hs = igH(t);
    if (!hs.length) {
      return t ? text(t, a, b, w, z, 800, a1) : b;
    }
    hs.forEach((h) => {
      font(z, 800);
      const tx = '@' + h,
        tw = Math.min(w, x.measureText(tx).width);
      if (paint) {
        x.fillStyle = a1;
        x.fillText(tx, a, b, w);
        x.fillRect(a, b + z * 1.12, tw, Math.max(2, z / 16));
        if (SH && (!SH.clip || (b >= SH.clip[0] && b < SH.clip[1])))
          SH.links.push({ url: 'https://instagram.com/' + h, a, b, w: tw, h: z * 1.25 });
      }
      b += z * 1.5;
    });
    return b;
  };
  const fn = (z) => (x.font = `${FD[2]} ${z}px "${FD[1]}", sans-serif`);
  const nome = img && D.ocultarNome ? '' : (D.artista || '').toUpperCase();
  HDR = true;
  const PX = 48,
    CW = 984,
    solo = img && !nome;
  let lw = 0,
    lg = 0;
  if (img) {
    const nl = D.shows.reduce(
        (s, o) => s + Object.values(o).filter((v) => String(v || '').trim()).length,
        0
      ),
      fl = nl <= 14 ? 1 : nl <= 26 ? 0.78 : nl <= 42 ? 0.62 : 0.5,
      mw = (solo ? 760 : 300) * fl,
      mh = (solo ? 200 : 150) * fl,
      k = Math.min(mw / img.width, mh / img.height, 1.6);
    lw = img.width * k;
    lg = img.height * k;
  }
  const gap = img && nome ? 44 : 0,
    livre = CW - lw - gap;
  let tam = Math.round(((img ? 58 : 66) * FS) / FSM),
    linhas = [];
  if (nome)
    for (; ; tam -= 4) {
      fn(tam);
      linhas = wrap(nome, livre);
      if (
        tam <= 32 ||
        (linhas.length <= 2 && nome.split(/\s+/).every((q) => x.measureText(q).width <= livre))
      )
        break;
    }
  const dts = D.shows.map((q) => String(q.data || '').trim()).filter(Boolean),
    per = dts.length
      ? dts.length > 1 && dts[0] != dts[dts.length - 1]
        ? dts[0].replace(/\/\d{4}$/, '') + '  →  ' + dts[dts.length - 1]
        : dts[0]
      : '',
    base = D.origem || '';
  const lt = linhas.length * tam * 1.12,
    alto = Math.max(lg, lt, 110),
    yb = 40 + 44 + 26,
    tira = per || base,
    hh = yb + alto + 26 + (tira ? 18 + 58 : 0) + 26;
  if (D.cab == 'solido') box(-MX, 0, W + 2 * MX, hh, a1, 0);
  else {
    box(-MX, 0, W + 2 * MX, hh, grad(-MX, 0, W + 2 * MX, hh), 0);
  }
  if (paint) {
    x.save();
    x.beginPath();
    x.rect(-MX, 0, W + 2 * MX, hh);
    x.clip();
    x.strokeStyle = '#fff';
    x.lineWidth = 2;
    x.globalAlpha = 0.06;
    [
      [960, 40, 170],
      [960, 40, 260],
    ].forEach(([a, b, q]) => {
      x.beginPath();
      x.arc(a, b, q, 0, 7);
      x.stroke();
    });
    x.restore();
  }
  const tit =
    { [L[2]]: 'AGENDA DE SHOWS', [L[4]]: 'DATAS DA TURNÊ', [L[5]]: 'RESUMO DA TURNÊ' }[D.layout] ||
    'CRONOGRAMA';
  const tit2 =
    D.publico && D.publico != 'todos' && PUB[D.publico]
      ? tit + '  ·  ' + PUB[D.publico].n.toUpperCase()
      : tit;
  font(20, 800);
  const pw = x.measureText(tit2).width + 52;
  if (paint) {
    x.save();
    x.fillStyle = 'rgba(255,255,255,.18)';
    x.strokeStyle = 'rgba(255,255,255,.7)';
    x.lineWidth = 2;
    x.beginPath();
    x.roundRect(PX, 40, pw, 44, 22);
    x.fill();
    x.stroke();
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    font(20, 800);
    x.fillText(tit2, PX + pw / 2, 40 + 12);
    x.restore();
    x.textAlign = 'left';
  }
  if (img && paint) {
    x.save();
    if ((D.logoCor || 'auto') != 'branco' && !img.cinza && Math.abs(img.lum - lum(a1)) < 70) {
      x.shadowColor = 'rgba(255,255,255,.9)';
      x.shadowBlur = 18;
    }
    x.drawImage(pintar(), solo ? 540 - lw / 2 : PX, yb + (alto - lg) / 2, lw, lg);
    x.restore();
  }
  if (img && nome && paint) {
    x.fillStyle = 'rgba(255,255,255,.4)';
    x.fillRect(
      PX + lw + gap / 2 - 2,
      yb + (alto - Math.min(alto, lg + 30)) / 2,
      4,
      Math.min(alto, lg + 30)
    );
  }
  fn(tam);
  if (paint) {
    x.fillStyle = '#fff';
    x.textAlign = 'left';
    linhas.forEach((l, i) =>
      x.fillText(l, PX + lw + gap, yb + (alto - lt) / 2 + i * tam * 1.12 + tam * 0.04)
    );
  }
  if (tira) {
    const ys = yb + alto + 26;
    if (paint) {
      x.save();
      x.fillStyle = '#fff';
      x.globalAlpha = 0.25;
      x.fillRect(PX, ys, CW, 2);
      x.restore();
      x.textAlign = 'left';
      x.fillStyle = '#fff';
      [
        [per, 'PERÍODO', PX],
        [base, 'SAÍDA DE', PX + (per ? 560 : 0)],
      ].forEach(([v, l, px]) => {
        if (!v) return;
        x.globalAlpha = 0.7;
        font(15, 700);
        x.fillText(l, px, ys + 18, 420);
        x.globalAlpha = 1;
        font(27, 700);
        x.fillText(v, px, ys + 18 + 22, per && base && px == PX ? 540 : CW - px);
      });
      x.globalAlpha = 1;
    }
  }
  HDR = false;
  let y = hh;
  y = hh + 34;
  {
    const cel = [
      ['musica', String(D.shows.length), D.shows.length == 1 ? 'SHOW' : 'SHOWS'],
      ['regua', km ? km + ' km' : '—', 'KM INFORMADOS'],
      ['relogio', road ? dur(road) : '—', 'HORAS DE ESTRADA'],
    ];
    box(30, y, 1020, 92, card, 28);
    cel.forEach(([ic, v, l], q) => {
      const cx = 30 + q * 340 + 26;
      if (paint) {
        icon(ic, cx, y + 30, 32, a1);
        x.textBaseline = 'top';
      }
      font(36, 800);
      if (paint) {
        x.fillStyle = ink;
        x.fillText(v, cx + 46, y + 14, 270);
      }
      font(17, 800);
      if (paint) {
        x.fillStyle = sub;
        x.fillText(l, cx + 46, y + 54, 270);
      }
      if (q && paint) box(30 + q * 340, y + 22, 2, 48, sub, 1);
    });
    y += 92 + 22;
  }
  const appChips = (o, x0, yy, sm) => {
    if (!o.endereco && !(o.local && o.cidade)) return yy;
    const it = [
        ['Waze', apW(o)],
        ['Uber', apU(o)],
        ['99', 'https://99app.com/'],
      ],
      h = sm ? 36 : 46,
      fs = sm ? 20 : 26,
      pd = sm ? 48 : 66;
    let cx = x0;
    it.forEach(([n, u]) => {
      font(fs, 700);
      const w = Math.ceil(x.measureText(n).width) + pd;
      if (paint) {
        x.save();
        x.strokeStyle = a1;
        x.lineWidth = 3;
        x.beginPath();
        x.roundRect(cx, yy, w, h, 12);
        x.stroke();
        x.fillStyle = a1;
        x.beginPath();
        x.arc(cx + (sm ? 19 : 25), yy + h / 2, sm ? 5 : 7, 0, 6.283);
        x.fill();
        font(fs, 700);
        x.fillStyle = a1;
        x.fillText(n, cx + (sm ? 34 : 45), yy + (h - fs) / 2);
        x.restore();
        if (SH && (!SH.clip || (yy >= SH.clip[0] && yy < SH.clip[1])))
          SH.links.push({ url: u, a: cx, b: yy, w, h });
      }
      cx += w + 14;
    });
    return yy + h + (sm ? 12 : 22);
  };
  const wico = (k, cx, cy, sz) => {
    if (!paint || !k) return;
    const sol = '#f5a524',
      dot = (a, b, q, c) => {
        x.fillStyle = c;
        x.beginPath();
        x.arc(a, b, q, 0, 7);
        x.fill();
      };
    x.save();
    x.translate(cx, cy);
    x.lineCap = 'round';
    const sun = (ox, oy, q) => {
      dot(ox, oy, q, sol);
      x.strokeStyle = sol;
      x.lineWidth = sz * 0.06;
      for (let i = 0; i < 8; i++) {
        const t = (i * Math.PI) / 4;
        x.beginPath();
        x.moveTo(ox + Math.cos(t) * q * 1.45, oy + Math.sin(t) * q * 1.45);
        x.lineTo(ox + Math.cos(t) * q * 1.9, oy + Math.sin(t) * q * 1.9);
        x.stroke();
      }
    };
    const cloud = (ox, oy, u) => {
      dot(ox - 0.22 * u, oy + 0.06 * u, 0.2 * u, a1);
      dot(ox + 0.02 * u, oy - 0.08 * u, 0.27 * u, a1);
      dot(ox + 0.27 * u, oy + 0.06 * u, 0.2 * u, a1);
      x.fillStyle = a1;
      x.fillRect(ox - 0.22 * u, oy + 0.06 * u, 0.49 * u, 0.2 * u);
    };
    if (k == 'sol') sun(0, 0, 0.2 * sz);
    else if (k == 'parcial') {
      sun(-0.16 * sz, -0.16 * sz, 0.15 * sz);
      cloud(0.06 * sz, 0.1 * sz, 0.85 * sz);
    } else if (k == 'nublado') cloud(0, 0, sz);
    else {
      cloud(0, -0.14 * sz, 0.9 * sz);
      if (k == 'chuva') {
        x.strokeStyle = a1;
        x.lineWidth = sz * 0.07;
        [-1, 0, 1].forEach((i) => {
          x.beginPath();
          x.moveTo(i * 0.2 * sz, 0.2 * sz);
          x.lineTo(i * 0.2 * sz - 0.06 * sz, 0.38 * sz);
          x.stroke();
        });
      } else {
        x.fillStyle = sol;
        x.beginPath();
        [
          [0.06, 0.06],
          [-0.12, 0.28],
          [-0.02, 0.28],
          [-0.08, 0.46],
          [0.14, 0.2],
          [0.03, 0.2],
          [0.12, 0.06],
        ].forEach(([a, b], i) => (i ? x.lineTo(a * sz, b * sz) : x.moveTo(a * sz, b * sz)));
        x.fill();
      }
    }
    x.restore();
  };
  const trechos = (o, z) => {
    legs(o).forEach((q) => {
      const card1 = (top) => {
        let e = text(legHead(q), 156, top + 18, 850, 26, 800, a1);
        if (q.txt) e = text(q.txt, 156, e + 2, 850, 30, 600);
        if (q.loc) {
          box(156, e + 6, 850, 54, a1, 14);
          text('LOCALIZADOR DO VOO', 176, e + 21, 360, 22, 600, white);
          text(q.loc, 580, e + 14, 400, 34, 800, white);
          e += 66;
        }
        return Math.max(e + 16, top + 88);
      };
      const p0 = paint;
      paint = false;
      const end = card1(z);
      paint = p0;
      box(54, z, 972, end - z, bg, 20);
      box(72, z + 14, 60, 60, a1, 30);
      icon(q.t || 'relogio', 83, z + 25, 38, white);
      card1(z);
      z = end + 14;
    });
    return z;
  };
  const fecha = (yy) => {
    let yf = yy + 6;
    if (D.shows.some((q) => q.viagemEst))
      yf =
        text(
          '* Tempos e distâncias estimados por rodovia. Confirme no mapa antes de sair.',
          60,
          yf,
          960,
          24,
          400,
          sub
        ) + 10;
    let fim = yf;
    if ((D.aviso || '').trim()) {
      font(30, 800);
      const ln = wrap(D.aviso, 880),
        h = 14 + 26 + ln.length * 40 + 22,
        esc = lum(bg) < 110,
        cor = esc ? '#ffc15a' : '#b45309';
      box(30, fim, 1020, h, esc ? 'rgba(255,193,90,.16)' : 'rgba(245,165,36,.20)', 26);
      if (paint) {
        x.save();
        x.strokeStyle = esc ? '#ffc15a' : '#f5a524';
        x.lineWidth = 3;
        x.beginPath();
        x.roundRect
          ? x.roundRect(31.5, fim + 1.5, 1017, h - 3, 25)
          : x.rect(31.5, fim + 1.5, 1017, h - 3);
        x.stroke();
        x.restore();
      }
      icon('alerta', 62, fim + (h - 40) / 2, 40, esc ? '#ffc15a' : '#f5a524');
      text('AVISO', 134, fim + 14, 300, 18, 800, cor);
      text(D.aviso, 134, fim + 40, 880, 30, 800, ink);
      fim += h + 14;
    }
    fim += 26;
    if (SH && SH.clip) x.restore();
    wm(fim);
    return fim;
  };
  const faixa = (o, a, y, w, fill, sem) => {
    const p0 = paint,
      c = info(o),
      d = o.duracao,
      dm = /^\d+$/.test(String(d || '')) ? +d : null,
      dv = d ? (dm ? dur(dm) + '  ·  ' + dm + ' min' : String(d)) : '';
    const T = [
      ['TEMPO DO SHOW', dv, 'relogio', ''],
      ['CHEGADA PREVISTA', sem ? '' : c.chegada || '', 'van', 'previsão calculada pelo Rotas'],
      [
        'PASSAGEM DE SOM',
        o.passagem
          ? String(o.passagem)
              .replace(/\n/g, ' · ')
              .replace(/^passagem(\s+de\s+som)?\s*:?\s*/i, '')
          : '',
        'som',
        'teste de som, luz e LED antes do show',
      ],
    ].filter((t) => t[1]);
    if (!T.length) return y;
    const g = 14,
      n = T.length,
      hor = w >= 860 && n > 1,
      tw = hor ? (w - g * (n - 1)) / n : w,
      fs = hor ? 30 : 28,
      cont = (t, X, top) => {
        const ik = t[2];
        icon(ik, X + 18, top + 16, 26, a1);
        text(t[0], X + 54, top + 19, tw - 70, 19, 800, sub);
        let e = text(t[1], X + 18, top + 56, tw - 36, fs, 800, ink);
        if (t[3]) e = text(t[3], X + 18, e + 1, tw - 36, 18, 500, sub);
        return e + 16;
      };
    let H = 0;
    paint = false;
    T.forEach((t, i) => {
      H = hor
        ? Math.max(H, cont(t, a + i * (tw + g), y) - y)
        : H + cont(t, a, y + H) - y + (i < n - 1 ? g : 0);
    });
    paint = p0;
    if (hor) {
      T.forEach((t, i) => {
        const X = a + i * (tw + g);
        box(X, y, tw, H, fill, 22);
        cont(t, X, y);
      });
    } else {
      let yy = y;
      T.forEach((t, i) => {
        paint = false;
        const h1 = cont(t, a, yy) - yy;
        paint = p0;
        box(a, yy, tw, h1, fill, 22);
        cont(t, a, yy);
        yy += h1 + g;
      });
    }
    return y + H + 14;
  };
  if (D.layout == L[4]) {
    let z = y;
    const mes = [
      'JAN',
      'FEV',
      'MAR',
      'ABR',
      'MAI',
      'JUN',
      'JUL',
      'AGO',
      'SET',
      'OUT',
      'NOV',
      'DEZ',
    ];
    let CB = 0;
    const cr = (o, top) => {
      const d = String(o.data || '').split('/'),
        dd = d[0] ? String(+d[0]).padStart(2, '0') : '--',
        mm = d[1] ? mes[(+d[1] - 1) % 12] || '' : '',
        mt = metrics(o);
      if (paint) {
        const oy = Math.max(0, Math.min(110, (CB - 24 - 215) / 2));
        x.save();
        x.textAlign = 'center';
        font(112, 800);
        x.fillStyle = '#fff';
        x.fillText(dd, 159, top + 22 + oy, 190);
        font(30, 800);
        x.globalAlpha = 0.92;
        x.fillText(mm, 159, top + 142 + oy, 190);
        font(22, 700);
        x.globalAlpha = 0.8;
        x.fillText(semana(o.data) ? semana(o.data).toUpperCase() : '', 159, top + 180 + oy, 190);
        x.restore();
        x.textAlign = 'left';
      }
      let e = text(o.cidade || 'Cidade a definir', 300, top + 26, 520, 52, 800, ink);
      if (o.local) e = text(o.local, 300, e + 2, 520, 28, 600, sub);
      if (o.endereco) e = text(o.endereco, 300, e + 2, 520, 24, 400, sub);
      e = appChips(o, 300, e + 6);
      if (o.atracoes) e = text('Atrações: ' + o.atracoes, 300, e + 4, 520, 24, 600, sub);
      if (o.instagram) e = igRows(o.instagram, 300, e + 4, 520, 24);
      {
        const ot = opTxt(o);
        if (ot) e = text(ot, 300, e + 6, 520, 22, 500, ink);
      }
      if (o.clima)
        e = text(
          TIP(o.clima)
            ? 'Clima típico: ' + o.clima.replace(/^T[ií]pico do m[eê]s:\s*/i, '')
            : 'Clima: ' + o.clima,
          300,
          e + 4,
          520,
          24,
          600,
          sub
        );
      e = faixa(o, 300, e + 8, 520, bg);
      if (o.show) {
        box(820, top + 26, 196, 72, a1, 36);
        if (paint) {
          x.textAlign = 'center';
          font(40, 800);
          x.fillStyle = white;
          x.fillText(o.show, 918, top + 44, 176);
          x.textAlign = 'left';
        }
      }
      return Math.max(top + 190, e + 26);
    };
    D.shows.forEach((o) => {
      const p0 = paint;
      paint = false;
      const end = cr(o, z);
      paint = p0;
      cuts.push([z - 12, end + 12]);
      box(30, z, 1020, end - z, card, 32);
      {
        const bh = end - z - 24;
        CB = end - z;
        box(46, z + 12, 226, bh, grad(46, z, 226, bh), 26);
        if (paint) {
          x.save();
          x.beginPath();
          x.roundRect ? x.roundRect(46, z + 12, 226, bh, 26) : x.rect(46, z + 12, 226, bh);
          x.clip();
          x.strokeStyle = '#fff';
          x.globalAlpha = 0.1;
          x.lineWidth = 2;
          [70, 120].forEach((q) => {
            x.beginPath();
            x.arc(272, z + 12 + bh, q, 0, 7);
            x.stroke();
          });
          x.restore();
        }
      }
      cr(o, z);
      z = end + 22;
    });
    return fecha(z);
  }
  if (D.layout == L[5]) {
    let z = y;
    const cols = [
      ['DATA', 64],
      ['CIDADE · LOCAL', 214],
      ['SAÍDA', 620],
      ['CHEGADA', 745],
      ['SHOW', 890],
    ];
    box(30, z, 1020, 64, grad(0, 0, W, 64), 24);
    cols.forEach(([t, a]) => text(t, a, z + 20, 200, 22, 800, white));
    z += 76;
    D.shows.forEach((o, i) => {
      const mt = metrics(o),
        rw = (top) => {
          text(
            (o.data || '').slice(0, 5) + (semana(o.data) ? '\n' + semana(o.data).slice(0, 3) : ''),
            64,
            top + 16,
            140,
            30,
            800,
            a1
          );
          let e = text(o.cidade || '—', 214, top + 16, 390, 28, 800, ink);
          if (o.local) e = text(o.local, 214, e, 390, 22, 400, sub);
          if (o.endereco) e = text(o.endereco, 214, e, 390, 20, 400, sub);
          e = appChips(o, 214, e + 2, 1);
          if (o.atracoes) e = text(o.atracoes, 214, e, 390, 20, 400, sub);
          if (o.instagram) e = igRows(o.instagram, 214, e, 390, 20);
          {
            const ot = opTxt(o);
            if (ot) e = text(ot, 214, e + 2, 390, 19, 400, ink);
          }
          if (o.clima)
            e = text(
              TIP(o.clima)
                ? 'Clima típico: ' + o.clima.replace(/^T[ií]pico do m[eê]s:\s*/i, '')
                : 'Clima: ' + o.clima,
              214,
              e + 2,
              390,
              20,
              400,
              sub
            );
          e = faixa(o, 214, e + 6, 390, i % 2 ? card : bg);
          text(
            mt[0][1] !== '—' ? (mt[0][0] == 'SAÍDA' ? '' : 'até ') + mt[0][1] : '',
            620,
            top + 16,
            115,
            28,
            800,
            a1
          );
          text(
            mt[3][1] !== '—' ? mt[3][1].replace(' (+1 dia)', '\n+1 dia') : '',
            745,
            top + 16,
            135,
            28,
            800,
            ink
          );
          if (o.show) {
            box(880, top + 12, 142, 50, a1, 25);
            if (paint) {
              x.textAlign = 'center';
              font(28, 800);
              x.fillStyle = white;
              x.fillText(o.show, 951, top + 25, 126);
              x.textAlign = 'left';
            }
          }
          return Math.max(e, top + 92) + 14;
        };
      const p0 = paint;
      paint = false;
      const end = rw(z);
      paint = p0;
      cuts.push([z - 6, end + 6]);
      box(30, z, 1020, end - z, i % 2 ? bg : card, 20);
      box(30, z + 10, 10, end - z - 20, a1, 5);
      rw(z);
      z = end + 8;
    });
    return fecha(z + 20);
  }
  D.shows.forEach((o, n) => {
    const early = mins(o.show) !== null && mins(o.show) < 360;
    const line = (b, c) => {
      if (!paint) return;
      x.strokeStyle = c;
      x.lineWidth = 3;
      x.setLineDash([10, 10]);
      x.beginPath();
      x.moveTo(64, b);
      x.lineTo(1016, b);
      x.stroke();
      x.setLineDash([]);
    };
    const right = (t, b, z, wt, col) => {
      font(z, wt);
      if (paint) {
        x.textAlign = 'right';
        x.fillStyle = col;
        x.fillText(t, 1006, b, 420);
        x.textAlign = 'left';
      }
    };
    const body = (top) => {
      const OD0 = ordemDia(o, n),
        dia = [o.data, semana(o.data)].filter(Boolean).join('  •  ') || 'Data a definir';
      const HERO = D.layout == L[2] || D.layout == L[3],
        hd = () => {
          let z = text(
            dia,
            74,
            top + (HERO ? 34 : 30),
            560,
            26,
            700,
            HERO ? 'rgba(255,255,255,.88)' : sub
          );
          if (!OD0) {
            right(
              early ? 'Show na madrugada seguinte' : 'Horário do show',
              top + (HERO ? 34 : 30),
              22,
              600,
              HERO ? 'rgba(255,255,255,.85)' : sub
            );
            right(
              o.show || 'A definir',
              top + (HERO ? 66 : 60),
              HERO ? 66 : 54,
              800,
              HERO ? white : ink
            );
          }
          return (
            Math.max(
              text(
                o.cidade || 'Cidade a definir',
                74,
                z + 8,
                580,
                HERO ? 50 : 44,
                800,
                HERO ? white : ink
              ),
              top + (HERO ? 112 : 132)
            ) + (HERO ? 10 : 18)
          );
        };
      let z;
      if (HERO) {
        const p0 = paint;
        paint = false;
        const e = hd();
        paint = p0;
        const bh = e - top - 8;
        box(50, top + 8, 980, bh, grad(50, top, 980, bh), 34);
        if (paint) {
          x.save();
          x.beginPath();
          x.roundRect ? x.roundRect(50, top + 8, 980, bh, 34) : x.rect(50, top + 8, 980, bh);
          x.clip();
          x.strokeStyle = '#fff';
          x.lineWidth = 2;
          x.globalAlpha = 0.09;
          [
            [930, top + 20, 120],
            [930, top + 20, 190],
            [930, top + 20, 260],
          ].forEach(([a, b, q]) => {
            x.beginPath();
            x.arc(a, b, q, 0, 7);
            x.stroke();
          });
          x.globalAlpha = 0.16;
          x.fillStyle = '#fff';
          x.fillRect(50, top + 8 + bh - 8, 980, 8);
          x.restore();
        }
        z = hd() + 26;
      } else z = hd();
      const ICM0 = {
        'Casa de show': 'casa',
        Hotel: 'hotel',
        'Montagem e som': 'som',
        Equipe: 'pessoas',
        Contatos: 'fone',
        Atrações: 'mic',
        Instagram: 'insta',
        Observações: 'nota',
        'Duração do show': 'relogio',
      };
      if (OD0 && OD0.length) {
        const clip0 = (z) => {
          const k = CLI(o.clima),
            est = TIP(o.clima),
            tx = (o.clima || '').replace(/^t[ií]pico do m[eê]s:\s*/i, ''),
            ix = k ? 136 : 28;
          font(30, 800);
          const ln = wrap(tx, 952 - ix - 28),
            h2 = Math.max(k ? 100 : 0, 46 + ln.length * 40.5 + 22);
          box(64, z, 952, h2, bg, 22);
          wico(k, 64 + 68, z + h2 / 2, 84);
          text(
            est
              ? 'CLIMA TÍPICO DO MÊS · ESTIMATIVA'
              : 'PREVISÃO DO TEMPO' + (o.data ? ' · ' + o.data : ''),
            64 + ix,
            z + 16,
            820,
            20,
            600,
            sub
          );
          text(tx, 64 + ix, z + 46, 952 - ix - 28, 30, 800);
          return z + h2 + 18;
        };
        if (o.clima) z = clip0(z);
        z += 4;
        const ok = OD0.length;
        OD0.forEach(([hh, tx, big], k) => {
          const p0 = paint;
          paint = false;
          const e1 = text(tx, 318, z + 4, 690, big ? 34 : 29, big ? 800 : 600, ink);
          paint = p0;
          const hgt = Math.max(e1 - z + 8, big ? 58 : 46);
          if (big) box(56, z - 4, 968, hgt + 8, a1, 20);
          if (paint && !big && k < ok - 1) box(297, z + 22, 3, hgt + 6, a1, 1);
          if (!big) box(290, z + 8, 18, 18, a1, 9);
          else box(290, z + 8, 18, 18, white, 9);
          text(
            hh,
            74,
            z + (big ? 8 : 6),
            205,
            big ? 40 : 34,
            800,
            big ? white : hh && hh[0] != '—' ? a1 : sub
          );
          text(tx, 318, z + (big ? 8 : 4), 690, big ? 34 : 29, big ? 800 : 600, big ? white : ink);
          z += hgt + 10;
        });
        z += 10;
        z = appChips(o, 318, z);
        const i3 = (t, v) => {
          if (!v) return;
          const ik = ICM0[t];
          if (ik) icon(ik, 74, z + 3, 30, a1);
          text(t, ik ? 112 : 74, z + 6, ik ? 178 : 200, 24, 600, sub);
          z = (t == 'Instagram' ? igRows(v, 300, z, 706, 32) : text(v, 300, z, 706, 30, 600)) + 20;
        };
        if (o.endereco) i3('Endereço do local', o.endereco);
        if (o.hotelEnd || o.hotelInfo)
          i3('Hotel', [o.hotelEnd, o.hotelInfo].filter(Boolean).join('\n'));
        if (o.passagem && !/\d{1,2}[:h]\d{2}/.test(o.passagem))
          i3('Montagem e som', String(o.passagem).replace(/\n/g, ' · '));
        if (o.duracao)
          i3(
            'Duração do show',
            /^\d+$/.test(String(o.duracao))
              ? dur(+o.duracao) + '  ·  ' + o.duracao + ' min'
              : o.duracao
          );
        i3('Equipe', o.equipe);
        i3('Contatos', o.contatos);
        i3('Atrações', o.atracoes);
        i3('Instagram', o.instagram);
        i3('Observações', o.obs);
        return z + 14;
      }
      if (D.layout == L[2]) {
        let e = text(
          [
            o.local,
            o.clima && 'Clima: ' + o.clima,
            o.hotel && 'Hotel: ' + o.hotel + (o.hotelEnd ? ' (' + o.hotelEnd + ')' : ''),
            !o.hotel && o.hotelEnd && 'Endereço do hotel: ' + o.hotelEnd,
            o.hotelInfo,
            vg(o),
            o.atracoes && 'Atrações: ' + o.atracoes,
            o.equipe && 'Equipe: ' + o.equipe,
            o.contatos && 'Contatos: ' + o.contatos,
            o.obs,
          ]
            .filter(Boolean)
            .join('\n'),
          74,
          z,
          930,
          28,
          400,
          sub
        );
        if (o.instagram) e = igRows(o.instagram, 74, e + 4, 930, 28);
        if (o.endereco) e = text('Endereço: ' + o.endereco, 74, e + 4, 930, 28, 400, sub);
        e = faixa(o, 74, e + 10, 930, bg);
        e = appChips(o, 74, e + 4);
        return trechos(o, e + 14) + 8;
      }
      const clip = (z) => {
        const k = CLI(o.clima),
          est = TIP(o.clima),
          tx = (o.clima || '').replace(/^t[ií]pico do m[eê]s:\s*/i, ''),
          ix = k ? 136 : 28;
        font(30, 800);
        const ln = wrap(tx, 952 - ix - 28),
          h = Math.max(k ? 100 : 0, 46 + ln.length * 40.5 + 22);
        box(64, z, 952, h, bg, 22);
        wico(k, 64 + 68, z + h / 2, 84);
        text(
          est
            ? 'CLIMA TÍPICO DO MÊS · ESTIMATIVA'
            : 'PREVISÃO DO TEMPO' + (o.data ? ' · ' + o.data : ''),
          64 + ix,
          z + 16,
          820,
          20,
          600,
          sub
        );
        text(tx, 64 + ix, z + 46, 952 - ix - 28, 30, 800);
        return z + h + 18;
      };
      const ICM = {
        'Casa de show': 'casa',
        Hotel: 'hotel',
        'Montagem e som': 'som',
        Equipe: 'pessoas',
        Contatos: 'fone',
        Atrações: 'mic',
        Instagram: 'insta',
        Observações: 'nota',
        'Duração do show': 'relogio',
      };
      const info2 = (t, main, more) => {
        if (!main && !more) return;
        const ik = ICM[t];
        if (ik) icon(ik, 74, z + 3, 30, a1);
        text(t, ik ? 112 : 74, z + 6, ik ? 178 : 200, 24, 600, sub);
        let q = main
          ? t == 'Instagram'
            ? igRows(main, 300, z, 706, 32)
            : text(main, 300, z, 706, 32, 800)
          : z;
        if (more) q = text(more, 300, q + 2, 706, 26, 400, sub);
        z = q + 24;
      };

      if (D.layout == L[3]) {
        const c = info(o),
          m = metrics(o);
        if (o.clima) z = clip(z);
        z += 6;
        const fr = [
          [m[0][1] !== '—' ? m[0][1] : '', m[0][0] == 'SAÍDA' ? 'Saída' : 'Sair no máximo', vg(o)],
          ['', 'Hotel', [o.hotel, o.hotelEnd, o.hotelInfo].filter(Boolean).join('\n')],
          [o.show || '', 'Casa de show', [o.local, o.endereco].filter(Boolean).join('\n')],
        ].filter((q) => q[0] || q[2]);
        const z0 = z;
        let ld = z;
        fr.forEach(([t, k, v], fi) => {
          if (paint) {
            ld = z + 8;
            box(44, z + 8, 18, 18, a1, 9);
          }
          const ik = {
            Saída: 'van',
            'Sair no máximo': 'relogio',
            'Chegada prevista, sem paradas': 'relogio',
            Hotel: 'hotel',
            'Montagem e som': 'som',
            'Casa de show': 'casa',
          }[k];
          if (t) text(t, 74, z + 4, 215, 46, 800, a1);
          if (ik) icon(ik, 300, z - 3, 30, a1);
          let q = text(k, ik ? 338 : 300, z, ik ? 668 : 706, 22, 600, sub);
          if (v) q = text(v, 300, q + 2, 706, 30, 600, ink);
          z = Math.max(q, z + 62) + 16;
          if (paint) {
            x.save();
            x.strokeStyle = sub;
            x.globalAlpha = 0.25;
            x.lineWidth = 2;
            x.beginPath();
            x.moveTo(74, z - 8);
            x.lineTo(1006, z - 8);
            x.stroke();
            x.restore();
          }
        });
        if (paint && ld > z0 + 8) box(52, z0 + 16, 2, ld - z0 - 8, a1, 1);
        z = faixa(o, 74, z, 932, bg);
        z = appChips(o, 300, z);
        z = trechos(o, z + 4);
        info2('Equipe', o.equipe);
        info2('Contatos', o.contatos);
        info2('Atrações', o.atracoes);
        info2('Instagram', o.instagram);
        info2('Observações', o.obs);
        return z + 14;
      }
      if (D.layout == L[0]) {
        const m = metrics(o),
          c = info(o),
          chega = m[3][1] !== '—';
        if (o.clima) z = clip(z);
        line(z, sub);
        z += 28;
        const rot = m[0][0] == 'SAÍDA' ? 'Saída' : 'Sair no máximo';
        text(rot, 74, z, 300, 22, 600, sub);
        right(chega ? 'Chegada sem paradas' : 'Chegada', z, 22, 600, sub);
        text(m[0][1], 74, z + 34, 300, 62, 800);
        right(chega ? m[3][1] : 'A definir', z + 34, chega ? 62 : 36, 800, ink);
        box(370, z + 66, 340, 6, a1, 3);
        const mo = modo(o);
        if (mo) {
          box(516, z + 43, 48, 48, card, 24);
          icon(mo, 522, z + 49, 36, a1);
        }
        box(364, z + 57, 24, 24, a1, 12);
        box(692, z + 57, 24, 24, a1, 12);
        if (paint) {
          x.textAlign = 'center';
          font(28, 800);
          x.fillStyle = a1;
          x.fillText(
            c.v !== null ? (o.viagemEst ? '≈ ' : '') + dur(c.v) : 'tempo ?',
            540,
            z + 20,
            300
          );
          font(24, 600);
          x.fillStyle = sub;
          x.fillText(
            kms(o) ? (o.viagemEst ? '≈ ' : '') + kms(o) + ' km' : 'km a informar',
            540,
            z + 90,
            300
          );
          x.textAlign = 'left';
        }
        z = text(
          n ? D.shows[n - 1].cidade || 'Show anterior' : D.origem || 'Ponto de partida',
          74,
          z + 130,
          420,
          24,
          600,
          sub
        );
        const yy = z - 33;
        right(o.cidade || 'Destino', yy, 24, 600, sub);
        z += 20;
        line(z, sub);
        box(8, z - 22, 44, 44, bg, 22);
        box(1028, z - 22, 44, 44, bg, 22);
        z += 34;
        info2('Casa de show', o.local, o.endereco);
        z = appChips(o, 300, z);
        z = faixa(o, 74, z + 4, 932, bg, 1);
        if (o.hotel || o.hotelEnd || o.hotelInfo) {
          const t = z,
            desenha = () => {
              z = t + 22;
              info2(
                'Hotel',
                o.hotel || 'Nome a informar',
                [o.hotelEnd, o.hotelInfo].filter(Boolean).join('\n')
              );
            },
            p0 = paint;
          paint = false;
          desenha();
          const end = z;
          paint = p0;
          box(54, t, 972, end - t - 6, bg, 20);
          desenha();
          z += 8;
        }
        z = trechos(o, z);
        info2('Equipe', o.equipe);
        info2('Contatos', o.contatos);
        info2('Atrações', o.atracoes);
        info2('Instagram', o.instagram);
        info2('Observações', o.obs);
      } else {
        if (o.clima) z = clip(z);
        line(z, sub);
        z += 30;
        z = trechos(o, z) + 8;
        const c = info(o),
          steps = [
            ['Na estrada', vg(o)],
            ['Chegada prevista (calculada pelo Rotas)', c.chegada],
            ['Hotel', [o.hotel, o.hotelEnd, o.hotelInfo].filter(Boolean).join('\n')],
            ['Passagem de som', o.passagem && String(o.passagem).replace(/\n/g, ' · ')],
            ['Casa de show', [o.show, o.local, o.endereco].filter(Boolean).join('\n')],
            [
              'Tempo do show',
              o.duracao &&
                (/^\d+$/.test(String(o.duracao))
                  ? dur(+o.duracao) + '  ·  ' + o.duracao + ' min'
                  : o.duracao),
            ],
            ['Equipe', o.equipe],
            ['Contatos', o.contatos],
            ['Atrações', o.atracoes],
            ['Instagram', o.instagram],
            ['Observações', o.obs],
          ].filter((q) => q[1]);
        steps.forEach(([k, v], i) => {
          const cc = k == 'Casa de show' && (o.endereco || (o.local && o.cidade)) ? 56 : 0,
            q = text(k, 138, z, 860, 22, 600, a1),
            e =
              (k == 'Instagram' ? igRows(v, 138, q, 860, 30) : text(v, 138, q, 860, 30, 600)) +
              26 +
              cc;
          if (i < steps.length - 1) box(88, z + 14, 4, e - z, a1, 2);
          box(74, z - 2, 32, 32, a1, 16);
          icon(
            {
              'Na estrada': 'van',
              'Chegada prevista (calculada pelo Rotas)': 'van',
              Hotel: 'hotel',
              'Passagem de som': 'som',
              'Casa de show': 'casa',
              'Tempo do show': 'relogio',
              Equipe: 'pessoas',
              Contatos: 'fone',
              Atrações: 'mic',
              Instagram: 'insta',
              Observações: 'nota',
            }[k] || 'pin',
            80,
            z + 4,
            20,
            white
          );
          if (cc) appChips(o, 138, e - cc - 20);
          z = e;
        });
      }
      return z + 14;
    };
    paint = false;
    const H = body(y) - y;
    paint = true;
    cuts.push([y - 12, y + H + 12]);
    box(30, y, 1020, H, card, 32);
    body(y);
    y += H + 28;
  });
  return fecha(y);
}
const dst = (o) => [o.local, o.endereco, o.cidade].filter(Boolean).join(', ');
const gm = (a, b) =>
  'https://www.google.com/maps/dir/?api=1&travelmode=driving' +
  (a ? '&origin=' + encodeURIComponent(a) : '') +
  '&destination=' +
  encodeURIComponent(b);
const rota = (i) => gm(i ? dst(D.shows[i - 1]) : '', dst(D.shows[i]));
const busca = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const urlTempo = (o) =>
  'https://www.google.com/search?q=' +
  encodeURIComponent('previsão do tempo ' + (o.cidade || '') + ' ' + (o.data || ''));
const lk = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
const dd = (o) =>
  o.endereco
    ? o.cidade && !o.endereco.includes(o.cidade.split(' - ')[0])
      ? o.endereco + ', ' + o.cidade
      : o.endereco
    : dst(o);
const apW = (o) =>
  o.lat
    ? 'https://waze.com/ul?ll=' + o.lat + ',' + o.lon + '&navigate=yes'
    : 'https://waze.com/ul?q=' + encodeURIComponent(dd(o)) + '&navigate=yes';
const apU = (o) =>
  'https://m.uber.com/ul/?action=setPref' +
  (o.lat ? '&dropoff[latitude]=' + o.lat + '&dropoff[longitude]=' + o.lon : '') +
  '&dropoff[nickname]=' +
  encodeURIComponent(o.local || 'Show') +
  '&dropoff[formatted_address]=' +
  encodeURIComponent(dd(o));
const apps = (o, i) =>
  `<div class="apps"><a class="ap" data-ap="w" href="${esc(apW(o))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.500a2.5 2.5 0 0 1 0 5z" fill="currentColor"/></svg>Waze</a><a class="ap" data-ap="u" href="${esc(apU(o))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 13l1.500-4.500A2 2 0 0 1 8.400 7h7.200a2 2 0 0 1 1.900 1.500L19 13v5h-2v-2H7v2H5zm3-1h8l-.8-2.500H8.800zM8 14.500a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm8 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" fill="currentColor"/></svg>Uber</a><a class="ap" data-ap="n" data-a="n99" data-i="${i}" href="https://99app.com/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 13l1.500-4.500A2 2 0 0 1 8.400 7h7.200a2 2 0 0 1 1.900 1.500L19 13v5h-2v-2H7v2H5zm3-1h8l-.8-2.500H8.800z" fill="currentColor"/></svg>99</a></div><small>No 99, o endereço é copiado: abra o app e cole no destino.</small>`;
function cartao(o) {
  const W = 1080,
    H = 720,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d'),
    t = T[D.tema] || T.Azul,
    ff = '"Plus Jakarta Sans",system-ui,sans-serif',
    inf = info(o);
  g.fillStyle = t[0];
  g.fillRect(0, 0, W, H);
  g.fillStyle = t[1];
  g.beginPath();
  g.roundRect(30, 30, W - 60, H - 60, 36);
  g.fill();
  const gr = g.createLinearGradient(30, 0, W - 30, 0);
  gr.addColorStop(0, t[3]);
  gr.addColorStop(1, t[4]);
  g.save();
  g.beginPath();
  g.roundRect(30, 30, W - 60, 150, [36, 36, 0, 0]);
  g.clip();
  g.fillStyle = gr;
  g.fillRect(30, 30, W - 60, 150);
  g.restore();
  g.textBaseline = 'top';
  g.fillStyle = '#fff';
  g.font = '800 24px ' + ff;
  g.fillText('CARTÃO DO SHOW', 70, 62);
  g.font = '800 52px ' + ff;
  g.fillText((D.artista || 'Artista').toUpperCase(), 70, 98, 940);
  const col = (l, v, x, y, sz, w) => {
    g.fillStyle = t[5];
    g.font = '700 22px ' + ff;
    g.fillText(l, x, y);
    g.fillStyle = t[2];
    g.font = '800 ' + sz + 'px ' + ff;
    g.fillText(v, x, y + 30, w);
  };
  col('DATA', [o.data, semana(o.data)].filter(Boolean).join(' · ') || '—', 70, 215, 40, 440);
  col('CIDADE', o.cidade || '—', 540, 215, 40, 470);
  col('SAÍDA', inf.sai !== null ? hm(inf.sai) : '—', 70, 315, 84, 300);
  col('SHOW', o.show || '—', 400, 315, 84, 300);
  col('CHEGADA', inf.chegada || '—', 730, 315, 84, 290);
  g.save();
  g.strokeStyle = t[5];
  g.globalAlpha = 0.5;
  g.lineWidth = 3;
  g.setLineDash([12, 10]);
  g.beginPath();
  g.moveTo(80, 470);
  g.lineTo(W - 80, 470);
  g.stroke();
  g.restore();
  g.fillStyle = t[0];
  [30, W - 30].forEach((px) => {
    g.beginPath();
    g.arc(px, 470, 26, 0, 7);
    g.fill();
  });
  col('CASA DE SHOW', o.local || '—', 70, 500, 36, 940);
  g.fillStyle = t[5];
  g.font = '600 28px ' + ff;
  const ad = dd(o) || '';
  let l1 = ad,
    l2 = '';
  while (g.measureText(l1).width > 940 && l1.includes(' ')) {
    const k = l1.lastIndexOf(' ');
    l2 = l1.slice(k + 1) + (l2 ? ' ' + l2 : '');
    l1 = l1.slice(0, k);
  }
  g.fillText(l1, 70, 578, 940);
  if (l2) g.fillText(l2, 70, 612, 940);
  g.fillStyle = t[3];
  g.font = '800 22px ' + ff;
  g.fillText('Waze · Uber · 99: use os links do cronograma', 70, 654);
  return c;
}
