/* ===== Agenda de shows (mensal, semanal e lista) ===== */
const AG_MES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];
const AG_SEMF = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];
const AG_SEMN = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const AG_SEMC = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const AG_TEMAS = {
  azul: ['#0b1f6b', '#1747ff', '#ffffff', '#ffc23d', '#1a1a1a'],
  noturno: ['#0b0f1a', '#1b2338', '#ffffff', '#f5a742', '#111111'],
  pop: ['#7a0a4d', '#e0227a', '#ffffff', '#ffe14d', '#1a1a1a'],
  sunset: ['#7a1d0b', '#ff7a1a', '#ffffff', '#fff2cc', '#3a1200'],
  verde: ['#04372a', '#0f8a5f', '#ffffff', '#ffd84d', '#1a1a1a'],
  claro: ['#f4f6fb', '#e4e9f5', '#0f172a', '#1463ff', '#ffffff'],
};
let AG = {
  ms: {},
  base: null,
  mes: new Date().getMonth(),
  ano: new Date().getFullYear(),
  dias: {},
  aviso: 'Sujeito a alterações.',
  artista: '',
  vis: 'mensal',
  sem: 0,
};
const agMesIdx = (s) => {
  const n = nz(s);
  for (let i = 0; i < 12; i++) {
    const m = nz(AG_MES[i]);
    if (n == m || (n.length == 3 && m.slice(0, 3) == n)) return i;
  }
  return -1;
};
const agDiasNoMes = (a, m) => new Date(a, m + 1, 0).getDate();
function agLugar(t) {
  t = t.replace(/^[\s.\-–—•:]+|[\s.\-–—]+$/g, '').replace(/\s+/g, ' ');
  if (!t || /^[-–—.]+$/.test(t)) return null;
  let hora = '';
  t = t
    .replace(
      /(?:^|\s)(?:[àa]s\s+)?(\d{1,2})\s*(?:h|:)\s*(\d{2})?(?:\s*h(?:s|rs)?)?(?=\s|$|[-–—,.|])/i,
      (m, h, mi) => {
        if (+h <= 24 && (!mi || +mi < 60)) {
          hora = h + 'h' + (mi && mi != '00' ? mi : '');
          return ' ';
        }
        return m;
      }
    )
    .replace(/^[\s.\-–—•:|]+|[\s.\-–—|]+$/g, '')
    .replace(/\s+/g, ' ');
  if (!t) {
    return null;
  }
  const jn = (a, b) => [a, b].filter(Boolean).join(' · ');
  if (/^(folga|descanso|livre|off|viagem|ensaio|grava[çc][ãa]o|dia livre)\b/i.test(t))
    return {
      cidade: t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(),
      uf: '',
      nota: hora,
      tipo: 'outro',
    };
  let m = new RegExp(
    '^(.+?)\\s*(?:[-–—/,•·|]|\\()\\s*(' + UFS + ')\\)?(?![\\p{L}\\d])\\s*(.*)$',
    'iu'
  ).exec(t);
  if (!m) m = new RegExp('^(.+?)\\s+(' + UFS + ')(?![\\p{L}\\d])\\s*(.*)$', 'u').exec(t);
  if (m) {
    const f = cidFix(m[1].trim() + ' - ' + m[2].toUpperCase()),
      p = f.split(' - ');
    return {
      cidade: p[0],
      uf: p[1] || m[2].toUpperCase(),
      nota: jn(hora, m[3].replace(/^[\s\-–—:|•·]+/, '').trim()),
      tipo: 'show',
    };
  }
  const f = cidFix(t),
    p = cidParse(t);
  if (p && p.known) return { cidade: p.known, uf: p.uf || '', nota: hora, tipo: 'show' };
  return { cidade: /^[A-ZÀ-Ú\s.'\-]+$/.test(t) ? titulo(t) : t, uf: '', nota: hora, tipo: 'show' };
}
function agLugares(t) {
  const parts = String(t).split(/(?<=\b[A-Z]{2})\s+(?:e|\+|&)\s+(?=\p{Lu})|\s+\+\s+(?=\p{Lu})/u);
  return parts.map(agLugar).filter(Boolean);
}
const AG_WD =
    '(?:segunda|ter[çc]a|quarta|quinta|sexta|s[áa]bado|domingo|seg|ter|qua|qui|sex|s[áa]b|dom)(?:[\\s-]*feira)?',
  AG_MA =
    '(?:jan(?:eiro)?|fev(?:ereiro)?|mar(?:[çc]o)?|abr(?:il)?|mai(?:o)?|jun(?:ho)?|jul(?:ho)?|ago(?:sto)?|set(?:embro)?|out(?:ubro)?|nov(?:embro)?|dez(?:embro)?)',
  AG_MAB = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const AG_RE_DIA = new RegExp(
    '^[^\\p{L}\\p{N}]*(?:' +
      AG_WD +
      '\\b)?[^\\p{L}\\p{N}]*(?:dia\\s+)?(\\d{1,2})(?:\\s*[\\/.\\-]\\s*(\\d{1,2})(?:\\s*[\\/.\\-]\\s*(\\d{2,4}))?(?!\\d)|\\s*(?:[\\/\\-]|\\s+de\\s+|\\s+)\\s*(' +
      AG_MA +
      ')\\b\\.?(?:\\s*(?:\\/|-|de)?\\s*(\\d{4}))?)?(?!\\d)\\s*(?:\\(\\s*' +
      AG_WD +
      '\\s*\\))?\\s*(?:' +
      AG_WD +
      '\\b)?[^\\p{L}\\p{N}]*(.*)$',
    'iu'
  ),
  AG_RE_DIA0 = new RegExp(
    '^[^\\p{L}\\p{N}]*(?:' +
      AG_WD +
      '\\b)?[^\\p{L}\\p{N}]*(?:dia\\s+)?(\\d{1,2})(?!\\d)\\s*(?:\\(\\s*' +
      AG_WD +
      '\\s*\\))?\\s*(?:' +
      AG_WD +
      '\\b)?[^\\p{L}\\p{N}]*(.*)$',
    'iu'
  );
function agDiaLinha(l) {
  let m = AG_RE_DIA.exec(l);
  if (m) {
    const d = +m[1];
    let mes = null,
      ano = null;
    if (m[2]) {
      mes = +m[2] - 1;
      if (mes < 0 || mes > 11) m = null;
      else if (m[3]) ano = +m[3] < 100 ? 2000 + +m[3] : +m[3];
    } else if (m[4]) {
      mes = AG_MAB.indexOf(
        m[4]
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .slice(0, 3)
          .toLowerCase()
      );
      if (m[5]) ano = +m[5];
    }
    if (m) {
      if (d < 1 || d > 31) return null;
      return { d, m: mes, a: ano, rest: m[6] };
    }
  }
  m = AG_RE_DIA0.exec(l);
  if (!m) return null;
  const d = +m[1];
  if (d < 1 || d > 31) return null;
  return { d, m: null, a: null, rest: m[2] };
}
function agParse(txt) {
  const r = {
    mes: null,
    ano: null,
    dias: {},
    ms: {},
    aviso: '',
    artista: '',
    vis: null,
    sem: null,
  };
  let T0 = String(txt || '')
    .slice(0, 200000)
    .replace(/\r\n?/g, '\n');
  T0 = T0.split('\n')
    .map((x) => {
      const q = x.match(/(?:^|\s)\d{1,2}\s*[-–—|]\s*(?=\p{Lu}{3})/gu);
      return q && q.length >= 2 && x.length > 50
        ? x.replace(/(\S)\s+(?=\d{1,2}\s*[-–—|]\s*\p{Lu}{3})/gu, '$1\n')
        : x;
    })
    .join('\n');
  const L = T0.split('\n').slice(0, 4000);
  let ult = null,
    cm = null;
  const ad = (m, d) => {
    const k = m == null ? -1 : m;
    r.ms[k] = r.ms[k] || {};
    return (r.ms[k][d] = r.ms[k][d] || []);
  };
  const reDia0 = new RegExp(
    '^[\\s.\\-–•·*]*(?:(?:segunda|ter[çc]a|quarta|quinta|sexta)(?:[\\s-]*feira)?|s[áa]bado|domingo|seg|ter|qua|qui|sex|s[áa]b|dom)?[\\s,.\\-–:]*(?:dia\\s+)?(\\d{1,2})(?:\\/(\\d{1,2})(?:\\/(\\d{2,4}))?)?(?!\\d)\\s*(?:\\([^)]*\\))?\\s*(?:[-–:.]|\\s|$)\\s*(.*)$',
    'i'
  );
  for (let raw of L) {
    let l = raw.trim();
    if (!l) continue;
    const nl = nz(l);
    if (/^[\s.*_]*sujeito\s+a\s+(altera|mudan)/i.test(l.replace(/[*_]/g, '').trim())) {
      r.aviso = l.replace(/[*_.]/g, '').trim();
      continue;
    }
    const mm =
      /\b(janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/i.exec(
        l
      );
    const dm = agDiaLinha(l);
    const cabec =
      /^[\s.*_#📅🗓️]*(agenda|cronograma|shows?|turn[êe]|calend[áa]rio)\b/i.test(
        l.replace(/^[^\p{L}\p{N}]+/u, '')
      ) ||
      (mm && !dm);
    if (cabec || (mm && !dm)) {
      if (mm) {
        const mi = agMesIdx(mm[1].normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
        cm = mi;
        if (r.mes == null) r.mes = mi;
        const a = /\b(20\d\d)\b/.exec(l);
        if (a && !r.ano) r.ano = +a[1];
      }
      const nm = /(\d{1,2})\s*\/\s*(20\d\d)/.exec(l);
      if (nm && !mm && +nm[1] >= 1 && +nm[1] <= 12) {
        cm = +nm[1] - 1;
        if (r.mes == null) r.mes = cm;
        if (!r.ano) r.ano = +nm[2];
      }
      if (/semanal|da\s+semana|\bsemana\b/i.test(l)) r.vis = 'semanal';
      else if (/mensal|\bm[êe]s\b/i.test(l)) r.vis = 'mensal';
      const rg = /(\d{1,2})\s*(?:a|à|até|-|–)\s*(\d{1,2})/i.exec(l);
      if (rg && /semana/i.test(l)) r.sem = +rg[1];
      const art = l
        .replace(/^[^\p{L}\p{N}]+/u, '')
        .replace(
          /\b(agenda|cronograma|shows?|semanal|mensal|da semana|de|do|da|calend[áa]rio)\b/gi,
          ' '
        )
        .replace(
          /\b(janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/gi,
          ' '
        )
        .replace(/\b20\d\d\b/g, ' ')
        .replace(/\b\d{1,2}\s*(?:a|à|até)\s*\d{1,2}\b/gi, ' ')
        .replace(/\b\d{1,2}\b/g, ' ')
        .replace(/[^\p{L}\p{N} ]+/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (art && art.length > 2 && !r.artista) r.artista = art;
      continue;
    }
    if (dm) {
      if (dm.m != null) {
        cm = dm.m;
        if (r.mes == null) r.mes = cm;
      }
      if (dm.a && !r.ano) r.ano = dm.a;
      const d = dm.d;
      ult = { m: cm, d };
      const ar = ad(cm, d);
      const rs = String(dm.rest || '')
        .replace(
          /^\s*(?:(?:segunda|ter[çc]a|quarta|quinta|sexta)(?:[\s-]*feira)?|s[áa]bado|domingo)(?=[\s,.\-–—:|]|$)[\s,.\-–—:|]*/i,
          ''
        )
        .replace(/^\s*(?:seg|ter|qua|qui|sex|s[áa]b|dom)\s*[-–—:|,]\s*/i, '');
      for (const lg of agLugares(rs)) ar.push(lg);
      continue;
    }
    {
      const cf = new RegExp(
        '^[^\\p{L}\\p{N}]*(.+?(?:[-–—/,•·|]|\\s)\\s*(?:' +
          UFS +
          '))\\s*[-–—:|]\\s*(?:dia\\s+)?(\\d{1,2})(?:\\s*[\\/.]\\s*(\\d{1,2}))?\\s*$',
        'iu'
      ).exec(l);
      if (cf && +cf[2] >= 1 && +cf[2] <= 31 && (!cf[3] || (+cf[3] >= 1 && +cf[3] <= 12))) {
        if (cf[3]) {
          cm = +cf[3] - 1;
          if (r.mes == null) r.mes = cm;
        }
        ult = { m: cm, d: +cf[2] };
        const ar = ad(cm, +cf[2]);
        for (const lg of agLugares(cf[1])) ar.push(lg);
        continue;
      }
    }
    if (ult !== null && !/^[\s.*_]*sujeito/i.test(l)) {
      for (const lg of agLugares(l)) ad(ult.m, ult.d).push(lg);
    } else if (ult === null && !r.artista && l.length < 40)
      r.artista = l.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N})]+$/gu, '');
  }
  if (r.mes == null) {
    const ks = Object.keys(r.ms).filter((k) => k != '-1');
    r.mes = ks.length ? +ks[0] : new Date().getMonth();
  }
  if (r.ms[-1]) {
    const dst = (r.ms[r.mes] = r.ms[r.mes] || {});
    for (const d in r.ms[-1]) dst[d] = (dst[d] || []).concat(r.ms[-1][d]);
    delete r.ms[-1];
  }
  r.dias = r.ms[r.mes] || {};
  return r;
}
function agSemanas(a, m) {
  const o = [],
    pr = new Date(a, m, 1),
    ult = new Date(a, m, agDiasNoMes(a, m));
  let c = new Date(a, m, 1 - pr.getDay());
  while (c <= ult) {
    const f = new Date(c.getFullYear(), c.getMonth(), c.getDate() + 6);
    const p = (n) => String(n).padStart(2, '0');
    o.push({
      ini: new Date(c),
      label:
        p(c.getDate()) +
        '/' +
        p(c.getMonth() + 1) +
        ' – ' +
        p(f.getDate()) +
        '/' +
        p(f.getMonth() + 1),
    });
    c = new Date(c.getFullYear(), c.getMonth(), c.getDate() + 7);
  }
  try {
    if (typeof AG !== 'undefined' && AG.dias && a == AG.ano && m == AG.mes) {
      const ks = Object.keys(AG.dias)
        .filter((d) => AG.dias[d] && AG.dias[d].length)
        .map(Number)
        .sort((x, y) => x - y);
      if (ks.length > 1) {
        const i0 = new Date(a, m, ks[0]),
          f0 = new Date(a, m, ks[0] + 6),
          p = (n) => String(n).padStart(2, '0');
        const w0 = o.find((w) => {
          const e = new Date(w.ini.getFullYear(), w.ini.getMonth(), w.ini.getDate() + 6);
          return i0 >= w.ini && i0 <= e;
        });
        if (
          ks[ks.length - 1] - ks[0] <= 6 &&
          w0 &&
          i0.getDay() !== 0 &&
          new Date(a, m, ks[ks.length - 1]) >
            new Date(w0.ini.getFullYear(), w0.ini.getMonth(), w0.ini.getDate() + 6)
        )
          o.unshift({
            ini: i0,
            label:
              p(i0.getDate()) +
              '/' +
              p(i0.getMonth() + 1) +
              ' – ' +
              p(f0.getDate()) +
              '/' +
              p(f0.getMonth() + 1),
          });
      }
    }
  } catch (e) {}
  return o;
}
const agSem = (i, fmt) => (fmt == 'curto' ? AG_SEMC[i] : fmt == 'nome' ? AG_SEMN[i] : AG_SEMF[i]);
const agOpt = () => ({
  fmt: ($('#ag-fmt') || {}).value || 'completo',
  mfmt: ($('#ag-mfmt') || {}).value || 'nome',
  livres: !!($('#ag-livres') || {}).checked,
  tema: AG_CFG.cores,
});
const agMesTxt = (m, a, mfmt) =>
  mfmt == 'num' ? String(m + 1).padStart(2, '0') + '/' + a : AG_MES[m].toUpperCase() + ' ' + a;
function agEntradas(dt) {
  if (dt.getMonth() != AG.mes || dt.getFullYear() != AG.ano) return [];
  return AG.dias[dt.getDate()] || [];
}
function agTexto() {
  const o = agOpt(),
    p = (n) => String(n).padStart(2, '0'),
    out = [];
  const tit =
    (AG.artista ? AG.artista.toUpperCase() + ' – ' : '') +
    (AG.vis == 'semanal' ? 'AGENDA DA SEMANA' : 'AGENDA ' + AG_MES[AG.mes].toUpperCase());
  out.push('*' + tit + (AG.vis == 'semanal' ? '' : ' ' + AG.ano) + '*', '');
  const dias = [];
  if (AG.vis == 'semanal') {
    const sm = agSemanas(AG.ano, AG.mes)[AG.sem] || agSemanas(AG.ano, AG.mes)[0];
    for (let i = 0; i < 7; i++)
      dias.push(new Date(sm.ini.getFullYear(), sm.ini.getMonth(), sm.ini.getDate() + i));
  } else
    for (let d = 1; d <= agDiasNoMes(AG.ano, AG.mes); d++) dias.push(new Date(AG.ano, AG.mes, d));
  dias.forEach((dt) => {
    const e = agEntradas(dt);
    if (!e.length && !o.livres) return;
    const h =
      p(dt.getDate()) +
      (AG.vis == 'semanal' ? '/' + p(dt.getMonth() + 1) : '') +
      ' (' +
      agSem(dt.getDay(), o.fmt) +
      ')';
    if (!e.length) {
      out.push(h + ' - livre');
      return;
    }
    e.forEach((x, i) =>
      out.push(
        (i ? '      ' : h + ' - ') +
          (x.tipo == 'outro' ? x.cidade : x.cidade + (x.uf ? ' - ' + x.uf : '')) +
          (x.nota ? ' (' + x.nota + ')' : '')
      )
    );
  });
  out.push('', '_' + (AG.aviso || 'Sujeito a alterações.').replace(/\.$/, '') + '._');
  return out.join('\n');
}
function agFit(c, t, maxW, px, min, w) {
  let s = px;
  do {
    c.font = (w || '700') + ' ' + s + 'px Inter,system-ui,sans-serif';
    if (c.measureText(t).width <= maxW) return s;
    s--;
  } while (s >= min);
  return min;
}
function agQuebra(c, t, maxW) {
  const w = t.split(' '),
    o = [];
  let l = '';
  w.forEach((x) => {
    const n = l ? l + ' ' + x : x;
    if (c.measureText(n).width > maxW && l) {
      o.push(l);
      l = x;
    } else l = n;
  });
  if (l) o.push(l);
  return o;
}
function agDesenha(cv) {
  const o = agOpt(),
    T = AG_TEMAS[o.tema] || AG_TEMAS.azul,
    [b1, b2, ink, ac, on] = T,
    claro = AG_CLAROS.has(o.tema),
    W = 1080,
    P = 48,
    c = cv.getContext('2d');
  const dark = !claro,
    cardc = claro ? '#ffffff' : 'rgba(255,255,255,.10)',
    line = claro ? '#d6deef' : 'rgba(255,255,255,.18)',
    mut = claro ? '#55627f' : 'rgba(255,255,255,.72)';
  const dias = [],
    ent = (dt) => agEntradas(dt);
  let H = 0,
    vis = { calendario: 'mensal', cartoes: 'semanal', lista: 'lista' }[AG_CFG.lay] || AG.vis;
  const cab = (y, tit, sub) => {
    c.fillStyle = mut;
    c.font = '700 26px Inter,system-ui,sans-serif';
    c.textBaseline = 'alphabetic';
    c.fillText((AG.artista || 'AGENDA DE SHOWS').toUpperCase(), P, y + 30);
    c.fillStyle = ink;
    const s = agFit(c, tit, W - 2 * P, 112, 56, '800');
    c.font = '800 ' + s + 'px Inter,system-ui,sans-serif';
    c.fillText(tit, P, y + 30 + s * 0.95);
    c.fillStyle = ac;
    c.font = '800 30px Inter,system-ui,sans-serif';
    if (sub) c.fillText(sub, P, y + 30 + s * 0.95 + 44);
    return y + 30 + s * 0.95 + (sub ? 44 : 0) + 34;
  };
  const rodape = (y) => {
    c.fillStyle = mut;
    c.font = '600 24px Inter,system-ui,sans-serif';
    c.fillText(AG.aviso || 'Sujeito a alterações.', P, y + 24);
    c.font = '500 20px Inter,system-ui,sans-serif';
    c.textAlign = 'right';
    c.fillText('Pé na Estrada', W - P, y + 24);
    c.textAlign = 'left';
    return y + 60;
  };
  const cityLines = (x, w, e) => e.map((q) => ({ n: q.cidade, u: q.uf, t: q.tipo }));
  // ---- mede
  const medir = () => {
    if (vis == 'mensal') {
      const n = agDiasNoMes(AG.ano, AG.mes),
        ini = new Date(AG.ano, AG.mes, 1).getDay(),
        sem = Math.ceil((ini + n) / 7);
      let mx = 1;
      for (let d = 1; d <= n; d++) mx = Math.max(mx, Math.min(3, (AG.dias[d] || []).length || 1));
      const ch = Math.max(150, 62 + mx * 58);
      return { n, ini, sem, ch, h: 360 + sem * ch + 110 };
    }
    if (vis == 'semanal') {
      return { h: 300 + 7 * 150 + 70 };
    }
    const n = agDiasNoMes(AG.ano, AG.mes);
    let h = 330;
    for (let d = 1; d <= n; d++) {
      const e = AG.dias[d] || [];
      if (!e.length && !o.livres) continue;
      h += Math.max(96, 28 + e.length * 52) + 12;
    }
    return { h: h + 110 };
  };
  const M = medir();
  cv.width = W;
  cv.height = Math.round(M.h);
  const g = c.createLinearGradient(0, 0, W, M.h);
  g.addColorStop(0, b1);
  g.addColorStop(1, b2);
  c.fillStyle = g;
  c.fillRect(0, 0, W, M.h);
  c.textAlign = 'left';
  if (vis == 'mensal') {
    let y = cab(
      40,
      AG_MES[AG.mes].toUpperCase(),
      o.mfmt == 'num' ? String(AG.mes + 1).padStart(2, '0') + '/' + AG.ano : String(AG.ano)
    );
    const cw = (W - 2 * P) / 7;
    c.fillStyle = mut;
    c.font = '700 22px Inter,system-ui,sans-serif';
    c.textAlign = 'center';
    for (let i = 0; i < 7; i++) {
      const t =
        o.fmt == 'completo'
          ? AG_SEMF[i].replace('-feira', '').toUpperCase()
          : agSem(i, o.fmt).toUpperCase();
      const s = agFit(c, t, cw - 8, 22, 12, '700');
      c.font = '700 ' + s + 'px Inter,system-ui,sans-serif';
      c.fillText(t, P + cw * i + cw / 2, y + 22);
    }
    y += 40;
    for (let d = 1; d <= M.n; d++) {
      const pos = M.ini + d - 1,
        col = pos % 7,
        row = Math.floor(pos / 7),
        x = P + col * cw,
        yy = y + row * M.ch,
        e = AG.dias[d] || [],
        tem = e.length > 0;
      c.fillStyle = tem
        ? claro
          ? '#fff'
          : 'rgba(255,255,255,.16)'
        : claro
          ? 'rgba(255,255,255,.5)'
          : 'rgba(255,255,255,.05)';
      c.strokeStyle = tem ? ac : line;
      c.lineWidth = tem ? 3 : 1.5;
      const r = 14;
      c.beginPath();
      c.roundRect(x + 3, yy + 3, cw - 6, M.ch - 6, r);
      c.fill();
      c.stroke();
      c.textAlign = 'left';
      c.fillStyle = tem ? ac : mut;
      c.font = '800 30px Inter,system-ui,sans-serif';
      c.fillText(String(d).padStart(2, '0'), x + 14, yy + 42);
      let ty = yy + 72;
      e.slice(0, 3).forEach((q) => {
        c.fillStyle = ink;
        const mw = cw - 24;
        let s = agFit(c, q.cidade.toUpperCase(), mw, 22, 18, '800');
        c.font = '800 ' + s + 'px Inter,system-ui,sans-serif';
        let ls = [q.cidade.toUpperCase()];
        if (c.measureText(ls[0]).width > mw) {
          s = 17;
          c.font = '800 17px Inter,system-ui,sans-serif';
          ls = agQuebra(c, ls[0], mw).slice(0, 2);
        }
        ls.forEach((t, i) => {
          c.fillText(t, x + 12, ty + i * (s + 3));
        });
        ty += ls.length * (s + 3);
        if (q.uf) {
          c.fillStyle = ac;
          c.font = '700 15px Inter,system-ui,sans-serif';
          c.fillText(q.uf, x + 12, ty + 1);
          ty += 20;
        }
        ty += 6;
      });
      if (e.length > 3) {
        c.fillStyle = mut;
        c.font = '700 16px Inter,system-ui,sans-serif';
        c.fillText('+' + (e.length - 3), x + 12, yy + M.ch - 12);
      }
    }
    rodape(y + M.sem * M.ch + 16);
  } else if (vis == 'semanal') {
    const ws = agSemanas(AG.ano, AG.mes),
      sm = ws[Math.min(AG.sem, ws.length - 1)] || ws[0],
      ini = sm.ini;
    let y = cab(40, 'AGENDA DA SEMANA', sm.label + '  ·  ' + AG_MES[AG.mes] + ' ' + AG.ano);
    for (let i = 0; i < 7; i++) {
      const dt = new Date(ini.getFullYear(), ini.getMonth(), ini.getDate() + i),
        e = ent(dt),
        tem = e.length > 0,
        yy = y + i * 150;
      c.fillStyle = tem ? cardc : claro ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.05)';
      c.strokeStyle = tem ? ac : line;
      c.lineWidth = tem ? 3 : 1.5;
      c.beginPath();
      c.roundRect(P, yy, W - 2 * P, 138, 18);
      c.fill();
      c.stroke();
      c.fillStyle = tem ? ac : mut;
      c.textAlign = 'left';
      c.font = '800 58px Inter,system-ui,sans-serif';
      c.fillText(String(dt.getDate()).padStart(2, '0'), P + 26, yy + 80);
      c.font = '700 22px Inter,system-ui,sans-serif';
      c.fillStyle = mut;
      const wd = agSem(dt.getDay(), o.fmt).toUpperCase();
      c.fillText(wd, P + 26, yy + 114);
      const x0 = P + 250,
        mw = W - P - 26 - x0;
      if (!tem) {
        c.fillStyle = mut;
        c.font = '600 30px Inter,system-ui,sans-serif';
        c.fillText('Livre', x0, yy + 82);
      } else {
        const n = Math.min(e.length, 3);
        e.slice(0, 3).forEach((q, k) => {
          const t = (q.cidade + (q.uf && q.tipo != 'outro' ? ' - ' + q.uf : '')).toUpperCase(),
            s = agFit(c, t, mw, n > 1 ? 34 : 44, 18, '800');
          c.fillStyle = ink;
          c.font = '800 ' + s + 'px Inter,system-ui,sans-serif';
          c.fillText(t, x0, yy + (n > 1 ? (138 / (n + 1)) * (k + 1) + s * 0.35 : 80));
        });
      }
    }
    rodape(y + 7 * 150 + 4);
  } else {
    let y = cab(40, AG_MES[AG.mes].toUpperCase(), 'AGENDA ' + AG.ano);
    for (let d = 1; d <= agDiasNoMes(AG.ano, AG.mes); d++) {
      const e = AG.dias[d] || [];
      if (!e.length && !o.livres) continue;
      const dt = new Date(AG.ano, AG.mes, d),
        h = Math.max(96, 28 + e.length * 52),
        tem = e.length > 0;
      c.fillStyle = tem ? cardc : claro ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.05)';
      c.strokeStyle = tem ? ac : line;
      c.lineWidth = tem ? 3 : 1.5;
      c.beginPath();
      c.roundRect(P, y, W - 2 * P, h, 18);
      c.fill();
      c.stroke();
      c.fillStyle = tem ? ac : mut;
      c.textAlign = 'left';
      c.font = '800 50px Inter,system-ui,sans-serif';
      c.fillText(String(d).padStart(2, '0'), P + 24, y + h / 2 + 14);
      c.font = '700 20px Inter,system-ui,sans-serif';
      c.fillStyle = mut;
      c.fillText(agSem(dt.getDay(), o.fmt).toUpperCase(), P + 120, y + h / 2 + 6 - 0);
      const x0 = P + 330,
        mw = W - P - 24 - x0;
      if (!tem) {
        c.fillStyle = mut;
        c.font = '600 28px Inter,system-ui,sans-serif';
        c.fillText('Livre', x0, y + h / 2 + 10);
      } else
        e.forEach((q, k) => {
          const t = (q.cidade + (q.uf && q.tipo != 'outro' ? ' - ' + q.uf : '')).toUpperCase(),
            s = agFit(c, t, mw, 34, 16, '800');
          c.fillStyle = ink;
          c.font = '800 ' + s + 'px Inter,system-ui,sans-serif';
          c.fillText(t, x0, y + 22 + k * 52 + 34);
        });
      y += h + 12;
    }
    rodape(y);
  }
}
function agAtualiza() {
  const sm = agSemanas(AG.ano, AG.mes),
    se = $('#ag-sem');
  if (se) {
    se.innerHTML = sm.map((w, i) => '<option value="' + i + '">' + w.label + '</option>').join('');
    AG.sem = Math.min(AG.sem, sm.length - 1);
    se.value = AG.sem;
  }
  const me = $('#ag-mes');
  if (me && me.value != AG.mes) me.value = AG.mes;
  const an = $('#ag-ano');
  if (an && an.value != AG.ano) an.value = AG.ano;
  const vi = $('#ag-vis');
  if (vi) vi.value = AG.vis;
  const sw = $('#ag-semw');
  if (sw) sw.hidden = !(AG.vis == 'semanal' || AG_CFG.lay == 'cartoes');
  const cv = $('#ag-cv');
  if (cv)
    try {
      if (AG_NEW.includes(AG_CFG.lay)) agDesenha2(cv);
      else {
        agDesenha(cv);
        const pw = $('#ag-pgw');
        if (pw) pw.hidden = true;
      }
    } catch (e) {
      console.error(e);
    }
  const nd = agDiasNoMes(AG.ano, AG.mes),
    n = Object.keys(AG.dias).filter((d) => +d <= nd && AG.dias[d].length).length,
    outros = Object.keys(AG.ms || {})
      .filter((m) => +m != AG.mes && Object.keys(AG.ms[m]).length)
      .map((m) => AG_MES[m]),
    rs = $('#ag-res');
  if (rs)
    rs.textContent =
      (n
        ? n +
          (n == 1 ? ' dia com show em ' : ' dias com show em ') +
          AG_MES[AG.mes] +
          ' de ' +
          AG.ano +
          '.'
        : 'Cole a agenda acima para ver o calendário.') +
      (outros.length
        ? ' Também há datas em ' + outros.join(', ') + ': troque o mês para ver.'
        : '');
}
function agLe() {
  const t = ($('#ag-txt') || {}).value || '';
  try {
    localStorage.setItem('pne_ag', t);
  } catch (e) {}
  const r = agParse(t);
  if (r.mes != null) AG.mes = r.mes;
  if (r.ano) AG.ano = r.ano;
  AG.ms = r.ms;
  AG.base = { mes: r.mes, ano: AG.ano };
  AG.dias = r.dias;
  AG.aviso = r.aviso || 'Sujeito a alterações.';
  if (r.artista || !($('#ag-art') || {}).value) AG.artista = r.artista || AG.artista;
  const ai = $('#ag-art');
  if (ai && r.artista && !ai.dataset.m) {
    ai.value = r.artista;
  }
  if (ai && ai.value) AG.artista = ai.value.trim();
  if (r.vis) AG.vis = r.vis;
  if (r.sem != null) {
    const ws = agSemanas(AG.ano, AG.mes),
      i = ws.findIndex((w) => {
        const f = new Date(w.ini.getFullYear(), w.ini.getMonth(), w.ini.getDate() + 6);
        const dt = new Date(AG.ano, AG.mes, r.sem);
        return dt >= w.ini && dt <= f;
      });
    if (i >= 0) AG.sem = i;
  } else if (r.vis == 'semanal' || AG.vis == 'semanal') {
    const k = Object.keys(AG.dias)
      .filter((d) => AG.dias[d].length)
      .map(Number)
      .sort((a, b) => a - b)[0];
    if (k && r.vis) {
      const ws = agSemanas(AG.ano, AG.mes),
        i = ws.findIndex((w) => {
          const f = new Date(w.ini.getFullYear(), w.ini.getMonth(), w.ini.getDate() + 6),
            dt = new Date(AG.ano, AG.mes, k);
          return dt >= w.ini && dt <= f;
        });
      if (i >= 0) AG.sem = i;
    }
  }
  agAtualiza();
}
async function agSemComShow() {
  const ws = agSemanas(AG.ano, AG.mes),
    tem = (w) => {
      for (let i = 0; i < 7; i++) {
        const dt = new Date(w.ini.getFullYear(), w.ini.getMonth(), w.ini.getDate() + i);
        if (agEntradas(dt).length) return true;
      }
      return false;
    };
  if (ws[AG.sem] && tem(ws[AG.sem])) return;
  const k = ws.findIndex(tem);
  if (k >= 0) AG.sem = k;
}
async function agMostra() {
  const t = $('#ag-txt');
  if (t && !t.dataset.i) {
    t.dataset.i = 1;
    agCatalogoCarrega();
    try {
      agIaLinks();
      agIaCfg();
    } catch (e) {}
    agCfgCarrega();
    await agCarrega();
    agMiniaturas();
    try {
      const s = localStorage.getItem('pne_ag');
      if (s) t.value = s;
    } catch (e) {}
    const me = $('#ag-mes');
    me.innerHTML = AG_MES.map((m, i) => '<option value="' + i + '">' + m + '</option>').join('');
    $('#ag-ano').value = AG.ano;
  }
  agCfgUi();
  agLe();
}
const AG_EXEMPLO =
  'AGENDA DEZEMBRO\n\n. 01 -\n. 02 -\n. 03 -\n. 04 - BRASÍLIA - DF\n. 05 - NAVEGANTES - SC\n. 06 -\n. 07 - PRESIDENTE PRUDENTE - SP\n. 08 - SAO PAULO - SP\n. 09 -\n. 10 - SALVADOR - BA\n. 11 - MARINGÁ - PR\nPARANAVAI - PR\n. 12 - SÃO PAULO - SP\nRIBEIRÃO PRETO - SP\n. 13 - FLORIANÓPOLIS - SC\n. 15 - RIO DE JANEIRO - RJ\n. 17 - CAMPO GRANDE - MS\n. 18 - CONSELHEIRO LAFAIETE - MG\nBARBACENA - MG\n. 19 - SÃO PAULO - SP\n. 21 - RIO DE JANEIRO - RJ\n. 29 - BÚZIOS - RJ\n. 30 - SANTARÉM - PA\n*Sujeito a alterações*';
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t && t.id == 'ag-txt') {
    clearTimeout(agTm);
    agTm = setTimeout(agLe, 250);
  } else if (t && t.id == 'ag-art') {
    t.dataset.m = 1;
    agLe();
  } else if (t && t.id == 'ag-rod') {
    agCfgSet(t);
  }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (!t || !t.id || t.id.indexOf('ag-') != 0 || t.id == 'ag-txt') return;
  if (agCfgSet(t)) return;
  if (t.id == 'ag-mes') {
    AG.mes = +t.value;
    AG.dias = (AG.ms || {})[AG.mes] || {};
    if (AG.base && AG.ms && AG.ms[AG.mes] && Object.keys(AG.ms).length > 1)
      AG.ano = AG.mes < AG.base.mes ? AG.base.ano + 1 : AG.base.ano;
  } else if (t.id == 'ag-ano') {
    const a = +t.value;
    if (a >= 2000 && a <= 2100) AG.ano = a;
  } else if (t.id == 'ag-vis') {
    AG.vis = t.value;
    if (t.value == 'semanal') agSemComShow();
  } else if (t.id == 'ag-sem') AG.sem = +t.value;
  agAtualiza();
});
let agTm = 0;
document.addEventListener('click', async (e) => {
  const rm = e.target.closest('[data-agrm]');
  if (rm) {
    agRemove(rm.dataset.agrm);
    return;
  }
  const fv = e.target.closest('[data-agfav]');
  if (fv) {
    agFav(+fv.dataset.agfav);
    return;
  }
  const b = e.target.closest('[data-ag]');
  if (!b) return;
  const a = b.dataset.ag;
  if (agAcao2(a, b)) return;
  if (a == 'pgprev') {
    AG_PAG = Math.max(0, AG_PAG - 1);
    agAtualiza();
    return;
  }
  if (a == 'pgnext') {
    AG_PAG = Math.min(AG_PAGES - 1, AG_PAG + 1);
    agAtualiza();
    return;
  }
  if (a == 'todas') {
    if (!PRO) return bloqueia('Baixar todas as partes');
    const cv = $('#ag-cv'),
      keep = AG_PAG;
    for (let i = 0; i < AG_PAGES; i++) {
      AG_PAG = i;
      agAtualiza();
      await new Promise((r) =>
        cv.toBlob((x) => {
          download(
            'agenda-' + AG_MES[AG.mes].toLowerCase() + '-' + AG.ano + '-parte' + (i + 1) + '.png',
            x
          ).then(r, r);
        }, 'image/png')
      );
    }
    AG_PAG = keep;
    agAtualiza();
    return;
  }
  if (a == 'surpreender') {
    agSurpreende();
    return;
  }
  if (a == 'favoritar') {
    agFavSalva();
    return;
  }
  if (a == 'exemplo') {
    $('#ag-txt').value = AG_EXEMPLO;
    AG.vis = 'mensal';
    agLe();
    return;
  }
  if (a == 'limpar') {
    $('#ag-txt').value = '';
    AG.dias = {};
    AG.vis = 'mensal';
    agLe();
    return;
  }
  if (a == 'trazer') {
    const o = [];
    let mm = null,
      aa = null;
    ((D && D.shows) || []).forEach((s) => {
      const m = /(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/.exec(s.data || '');
      if (!m) return;
      if (mm == null) {
        mm = +m[2] - 1;
        aa = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : new Date().getFullYear();
      }
      o.push('. ' + String(+m[1]).padStart(2, '0') + ' - ' + (s.cidade || '').toUpperCase());
    });
    if (!o.length) {
      say('Não há shows no cronograma atual para trazer.');
      return;
    }
    $('#ag-txt').value = 'AGENDA ' + AG_MES[mm].toUpperCase() + ' ' + aa + '\n\n' + o.join('\n');
    agLe();
    return;
  }
  if (a == 'copiar') {
    if (!PRO) return bloqueia('Copiar a agenda');
    const t = agTexto();
    try {
      await navigator.clipboard.writeText(t);
      say('Agenda copiada. Cole no WhatsApp.');
    } catch (x) {
      const ta = $('#ag-txt');
      say('Não consegui copiar sozinho. Selecione e copie o texto da caixa.');
    }
    return;
  }
  if (a == 'png') {
    if (!PRO) return bloqueia('Baixar a imagem da agenda');
    const cv = $('#ag-cv');
    cv.toBlob(
      (x) =>
        download(
          'agenda-' +
            AG_MES[AG.mes].toLowerCase() +
            '-' +
            AG.ano +
            (AG.vis == 'semanal' ? '-semana' : '') +
            '-' +
            AG_CFG.lay +
            '.png',
          x
        ),
      'image/png'
    );
  }
});
