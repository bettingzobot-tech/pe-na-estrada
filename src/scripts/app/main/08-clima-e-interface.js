const CLIMA = {
    SE: [
      [19, 29],
      [19, 30],
      [18, 29],
      [16, 27],
      [13, 24],
      [12, 24],
      [11, 24],
      [12, 26],
      [14, 26],
      [16, 27],
      [17, 28],
      [18, 29],
    ],
    CO: [
      [20, 30],
      [20, 30],
      [20, 31],
      [19, 31],
      [17, 30],
      [15, 30],
      [15, 31],
      [17, 33],
      [20, 34],
      [21, 32],
      [21, 30],
      [20, 30],
    ],
    S: [
      [20, 30],
      [20, 30],
      [18, 28],
      [15, 25],
      [12, 21],
      [9, 19],
      [9, 19],
      [10, 21],
      [12, 22],
      [15, 25],
      [17, 27],
      [19, 29],
    ],
    NE: [
      [24, 31],
      [24, 31],
      [24, 31],
      [24, 30],
      [23, 29],
      [22, 28],
      [21, 28],
      [21, 28],
      [22, 29],
      [23, 30],
      [24, 31],
      [24, 31],
    ],
    N: [
      [23, 31],
      [23, 31],
      [23, 31],
      [23, 31],
      [23, 31],
      [23, 31],
      [23, 32],
      [23, 33],
      [23, 33],
      [23, 33],
      [23, 32],
      [23, 31],
    ],
  },
  CRG = {
    SE: 'FFFCCRRRRCFF'.split(''),
    CO: 'FFFFCRRRCFFF'.split(''),
    S: 'CCCCCCCCCCCC'.split(''),
    NE: 'RRCFFFFCRRRR'.split(''),
    N: 'FFFFFFCCCCCF'.split(''),
  },
  REG = {
    SP: 'SE',
    RJ: 'SE',
    MG: 'SE',
    ES: 'SE',
    DF: 'CO',
    GO: 'CO',
    MT: 'CO',
    MS: 'CO',
    TO: 'CO',
    PR: 'S',
    SC: 'S',
    RS: 'S',
    BA: 'NE',
    SE: 'NE',
    AL: 'NE',
    PE: 'NE',
    PB: 'NE',
    RN: 'NE',
    CE: 'NE',
    PI: 'NE',
    MA: 'NE',
    AM: 'N',
    PA: 'N',
    AC: 'N',
    RO: 'N',
    RR: 'N',
    AP: 'N',
  };
function climaLocal(o) {
  const uf = (/\b([A-Z]{2})\s*$/.exec(String(o.cidade || '').trim()) || [])[1],
    r = REG[uf],
    m = /\d\d?\/(\d\d?)/.exec(o.data || '');
  if (!r || !m) return '';
  const i = +m[1] - 1;
  if (i < 0 || i > 11) return '';
  const [a, b] = CLIMA[r][i],
    c = CRG[r][i],
    chuva = { R: 'rara', C: 'comum', F: 'frequente' }[c],
    cond = { R: 'ensolarado', C: 'parcialmente nublado', F: 'nublado com pancadas' }[c];
  return `Típico do mês: ${cond}, ${a}–${b}°C, chuva ${chuva}`;
}
function garantirClima() {}
function all() {
  garantirClima();
  if (!T[D.tema]) D.tema = 'Azul';
  if (!L.includes(D.layout)) D.layout = L[0];
  $('#lib').innerHTML = (lib.some((x) => x.id == D.id) ? lib : [D, ...lib])
    .map(
      (x) =>
        `<option value="${esc(x.id)}"${x.id == D.id ? ' selected' : ''}>${esc(x.artista || 'Cronograma sem nome')} ${esc(x.shows[0]?.data || '')}</option>`
    )
    .join('');
  const GR = [
      [
        'Show',
        [
          'data',
          'cidade',
          'show',
          'duracao',
          'local',
          'endereco',
          'atracoes',
          'instagram',
          'clima',
        ],
      ],
      ['Viagem', ['viagem', 'partida', 'trechos', 'saidas', 'passagem']],
      ['Hotel', ['hotel', 'hotelEnd', 'hotelInfo']],
      ['Equipe e observações', ['equipe', 'contatos', 'obs']],
    ],
    CURTO = ['data', 'cidade', 'show', 'duracao', 'partida'];
  $('#ed').innerHTML =
    '<div class="card"><div class="g2">' +
    inp('Artista', 'artista', -1, D.artista) +
    inp('Cidade-base da equipe', 'origem', -1, D.origem) +
    inp('Aviso final', 'aviso', -1, D.aviso, 1, 'w') +
    '</div></div>' +
    D.shows
      .map(
        (s, i) =>
          `<details><summary><b>${esc(s.data || 'Sem data')}</b> · ${esc(s.cidade || 'Show ' + (i + 1))} <small>${esc(s.show || '')}</small></summary>${GR.map(([t, ks]) => `<h4 class="sec">${t}</h4><div class="g2">${ks.map((k) => inp(F[k], k, i, s[k], AREA.includes(k), CURTO.includes(k) ? '' : 'w')).join('')}</div>`).join('')}<div class="bar"><button data-a="clima" data-i="${i}">Buscar clima</button>${s.cidade ? lk(urlTempo(s), 'Ver previsão da cidade') : ''}<button data-a="del" data-i="${i}">Remover show</button></div></details>`
      )
      .join('') +
    `<div class="bar"><button data-a="delc">Excluir este cronograma</button></div>`;
  fimg = null;
  if (D.foto) {
    const ck = D.foto.length + D.foto.slice(-40),
      hit = IMC[ck];
    if (hit) fimg = hit;
    else {
      const m = new Image(),
        dono = D;
      m.onload = () => {
        IMC[ck] = m;
        if (D !== dono) return;
        fimg = m;
        view();
      };
      m.src = D.foto;
    }
  }
  img = null;
  if (D.logo) {
    const m = new Image(),
      dono = D;
    m.onload = () => {
      if (D !== dono) return;
      const c = document.createElement('canvas');
      c.width = c.height = 60;
      const q = c.getContext('2d');
      q.drawImage(m, 0, 0, 60, 60);
      const d = q.getImageData(0, 0, 60, 60).data;
      let l = 0,
        sat = 0,
        n = 0;
      for (let i = 0; i < d.length; i += 4)
        if (d[i + 3] > 150) {
          n++;
          l += 0.3 * d[i] + 0.6 * d[i + 1] + 0.1 * d[i + 2];
          sat += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
        }
      m.lum = n ? l / n : 0;
      m.cinza = n > 0 && sat / n < 28;
      img = m;
      view();
    };
    m.src = D.logo;
  }
  view();
}
const h2 = (x) => {
  const m = /(\d{1,2})[h:](\d{0,2})/.exec(x || '');
  return m ? m[1].padStart(2, '0') + ':' + (m[2] || '00').padEnd(2, '0') : String(x || '');
};
function refina(t, r) {
  r.artista = String(r.artista || '')
    .replace(/\b(sa[ií]da|chegada|ida|volta)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  r.shows.forEach((s) => {
    s.cidade = String(s.cidade || '').replace(
      / - ([A-Za-z]{2})$/,
      (m, u) => ' - ' + u.toUpperCase()
    );
  });
  if (r.shows.length != 1) return r;
  const s = r.shows[0],
    L = t
      .replace(/\*/g, '')
      .split('\n')
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .filter(Boolean),
    usado = new Set(),
    som = [];
  let ic = -1,
    ih = -1;
  L.forEach((l, i) => {
    if (/^cidade\s*:/i.test(l)) ic = i;
    if (/^cronograma de hor/i.test(l)) ih = i;
    let m =
      /^(montagem|passagem de som|check[- ]?in|almo[cç]o|jantar|chegada)([^\d]*?)\s+(\d{1,2}[h:]\d{0,2})\s+(\d{1,2}[h:]\d{0,2})$/i.exec(
        l
      );
    if (m) {
      som.push(
        m[1][0].toUpperCase() +
          m[1].slice(1).toLowerCase() +
          m[2].toLowerCase() +
          ' ' +
          h2(m[3]) +
          '–' +
          h2(m[4])
      );
      usado.add(l);
      return;
    }
    m = /^show\s*time[.\s:]*(\d{1,2}[h:]\d{0,2})(?:\s+(\d{1,2}[h:]\d{0,2}))?$/i.exec(l);
    if (m) {
      if (!s.show) s.show = h2(m[1]);
      if (m[2] && !s.duracao) {
        const a = h2(m[1]).split(':'),
          b = h2(m[2]).split(':'),
          d = (+b[0] * 60 + +b[1] - (+a[0] * 60 + +a[1]) + 1440) % 1440;
        if (d > 0 && d <= 720) s.duracao = String(d);
      }
      usado.add(l);
      return;
    }
    m = /dist[âa]ncia do hotel.*?([\d.,]+)\s*km.*?(\d+)\s*min/i.exec(l);
    if (m) {
      if (!s.hotelInfo) s.hotelInfo = 'Distância até o show: ' + m[1] + ' km · ' + m[2] + ' min';
      usado.add(l);
      return;
    }
    m = /(\d[\d.,]*(?:\s*mil)?)\s*pessoas/i.exec(l);
    if (m) {
      usado.add(l);
      s.publico = 'Público: ' + m[1] + ' pessoas';
    }
    if (/^(hospedagem|cronograma de hor)/i.test(l)) usado.add(l);
  });
  const ih2 = L.findIndex((l) => /^hotel\b/i.test(l));
  if (
    ih2 >= 0 &&
    L[ih2 + 1] &&
    /^(av\.?|avenida|rua|r\.|rod\.?|rodovia|al\.?|alameda|pra[çc]a|estrada)\b/i.test(L[ih2 + 1]) &&
    !s.hotelEnd
  ) {
    s.hotelEnd = L[ih2 + 1];
    usado.add(L[ih2 + 1]);
  }
  if (ic >= 0 && ih > ic && !s.local) {
    const ev = L.slice(ic + 1, ih).filter((l) => !usado.has(l) && !/pessoas/i.test(l));
    if (ev.length) {
      s.local = ev.join(' - ');
      ev.forEach((l) => usado.add(l));
    }
  }
  if (som.length && !s.passagem) s.passagem = som.join('\n');
  s.obs = [
    s.publico,
    ...String(s.obs || '')
      .split('\n')
      .filter(
        (l) =>
          l &&
          !usado.has(l.trim()) &&
          !/^pessoas$/i.test(l) &&
          !(
            /^\d{1,2}[h:]\d{0,2}(\s+\d{1,2}[h:]\d{0,2})?$/.test(l.trim()) &&
            s.show &&
            h2(l.trim().split(/\s+/)[0]) == s.show
          )
      ),
  ]
    .filter(Boolean)
    .join('\n');
  delete s.publico;
  return r;
}
function local(t) {
  const rb = typeof relBlocos == 'function' && relBlocos(t);
  if (rb && rb.shows.length) return rb;
  const r = refina(t, fixCid(local0(t)));
  if (!r.origem) {
    let m = null;
    const rg = /(?:volt\w+|retorn\w+)[^.\n]*?\b(?:pra|para)\s+([^.\n*]+)/gi,
      tt = t.replace(/\*/g, '');
    let mm;
    while ((mm = rg.exec(tt))) {
      const c = mm[1].replace(/\s+(dia|no dia|em|[àa]s|ap[óo]s)\b.*$/i, '').trim();
      if (c && !/^(o|a|os|as|casa|hotel|local|aeroporto|show)\b/i.test(c) && !/\d/.test(c)) {
        m = [0, c];
        break;
      }
    }
    if (m)
      r.origem = m[1]
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase()
        .replace(/(^|\s)(\S)/g, (a, b, c) => b + c.toUpperCase())
        .replace(/\s(Da|De|Do|Dos|Das)\s/g, (q) => q.toLowerCase());
  }
  return r;
}
const UFS = 'AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO';
const SEM =
  /^(?:(?:segunda|ter[çc]a|quarta|quinta|sexta)(?:[\s-]*feira)?|s[áa]bado|domingo|seg|ter|qua|qui|sex|s[áa]b|dom)\b\.?[\s:.,\-–]*/i;
const MES =
  /\b(janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b(\s+de\s+\d{4})?/gi;
const titulo = (n) =>
  n == n.toUpperCase() && /[A-ZÀ-Ú]/.test(n)
    ? n
        .toLowerCase()
        .replace(/(^|[\s'-])([a-zà-ú])/g, (a, b, c) => b + c.toUpperCase())
        .replace(/\s(De|Da|Do|Das|Dos|E)\b/g, (m) => m.toLowerCase())
    : n;
const viag = (l) => {
  const d = /(\d+\s*h(?:\s?\d{1,2}(?!\d|\s*km))?(?:\s*min)?|\d+\s*min)/i.exec(l),
    k = /(\d[\d.]*)\s*km/i.exec(l);
  return d || k ? [d && d[1].replace(/\s+/g, ''), k && k[1] + ' km'].filter(Boolean).join(' ') : '';
};
const RC = new RegExp("^([A-Za-zÀ-ú.'\\- ]+?)(?:\\s*[-–,/]\\s*|\\s+)(" + UFS + ')\\b');
