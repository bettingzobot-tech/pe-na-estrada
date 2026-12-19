const $ = (s) => document.querySelector(s),
  esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const F = {
  data: 'Data (dd/mm/aaaa)',
  cidade: 'Cidade - UF',
  show: 'Horário do show',
  duracao: 'Duração do show (min)',
  local: 'Casa de show / evento',
  endereco: 'Endereço',
  clima: 'Previsão do tempo (condição, mín–máx °C, chuva)',
  viagem: 'Viagem até este show (trecho, tempo, km)',
  partida: 'Horário de saída (calcula a chegada)',
  trechos: 'Voos, vans e ônibus (um por linha)',
  saidas: 'Saídas e transporte (uma por linha)',
  passagem: 'Montagem / passagem de som',
  hotel: 'Hotel',
  hotelEnd: 'Endereço do hotel',
  hotelInfo: 'Hotel: distância até o show, check-in e quartos',
  equipe: 'Artistas, músicos, técnica',
  contatos: 'Contatos',
  atracoes: 'Atrações',
  instagram: 'Instagram',
  obs: 'Observações',
};
const AREA = ['trechos', 'saidas', 'equipe', 'contatos', 'obs'];
const T = {
    Azul: ['#eef3fb', '#ffffff', '#0f1b33', '#1463ff', '#0a45c2', '#5b6883'],
    Coral: ['#fff3ef', '#ffffff', '#33140d', '#d93f22', '#a92c15', '#7d5a52'],
    Verde: ['#eef7f2', '#ffffff', '#0c2a1d', '#08784f', '#05573a', '#52705f'],
    Violeta: ['#f3f0fc', '#ffffff', '#20143d', '#6537d8', '#4a25a8', '#675d80'],
    Grafite: ['#f1f2f4', '#ffffff', '#15181d', '#272d37', '#11151c', '#606875'],
    Noturno: ['#0c1220', '#172238', '#f0f5ff', '#2456c7', '#183b8c', '#a4b1cc'],
    Pop: ['#fff0f7', '#ffffff', '#2a0a1c', '#e11d74', '#9d1457', '#7a5668'],
    Sunset: ['#fff4ea', '#ffffff', '#2d1405', '#f97316', '#c2410c', '#7c5c48'],
    Oceano: ['#ecfafa', '#ffffff', '#072a2e', '#0891b2', '#0e5f7a', '#4f7078'],
    Vinho: ['#fbf1f3', '#ffffff', '#2b0b14', '#9f1239', '#6b0f2a', '#7a5a63'],
    Ouro: ['#12100a', '#1d1a10', '#f6ecd0', '#b8860b', '#6b4a00', '#b5a982'],
  },
  L = ['Embarque', 'Roteiro', 'Agenda', 'Folha do dia', 'Cartaz', 'Tabela'];
const hx2 = (h) => {
    h = /^#[0-9a-f]{6}$/i.test(h || '') ? h : '#1463ff';
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  },
  rgb2 = (r, g, b) =>
    '#' +
    [r, g, b]
      .map((v) =>
        Math.max(0, Math.min(255, Math.round(v)))
          .toString(16)
          .padStart(2, '0')
      )
      .join(''),
  mixc = (a, b, t) => {
    const x = hx2(a),
      y = hx2(b);
    return rgb2(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
  };
function custT() {
  const h0 = (D && D.corHex) || '#1463ff',
    esc = D && D.corFundo == 'escuro';
  let ac = h0;
  const n = hx2(ac);
  if (!esc && n[0] * 0.299 + n[1] * 0.587 + n[2] * 0.114 > 165) ac = mixc(ac, '#000000', 0.42);
  const ac2 = mixc(ac, '#000000', 0.35);
  T.Personalizada = esc
    ? [mixc(h0, '#000000', 0.9), mixc(h0, '#000000', 0.82), '#f1f4fb', ac, ac2, '#a6afc0']
    : [mixc(h0, '#ffffff', 0.94), '#ffffff', '#12151c', ac, ac2, '#5f6878'];
}
const novo = () => ({
  id: Date.now(),
  artista: '',
  aviso: 'Sujeito a alteração.',
  tema: 'Azul',
  layout: L[0],
  logo: '',
  shows: [],
});
const FONTES = [
  ['Padrão', 'Plus Jakarta Sans', 800],
  ['Impacto', 'Anton', 400],
  ['Alta e fina', 'Bebas Neue', 400],
  ['Condensada', 'Oswald', 600],
  ['Clássica', 'Playfair Display', 800],
  ['Moderna', 'Righteous', 400],
  ['Marcador', 'Permanent Marker', 400],
  ['Tecnológica', 'Orbitron', 800],
  ['Manuscrita', 'Pacifico', 400],
];
const IMC = {},
  LPC = {},
  lpImg = (u) => {
    const m = LPC[u];
    return m && m.ok && m.width ? m : null;
  };
let FSM = 1,
  SH = null,
  lib = [],
  D,
  img = null,
  fimg = null,
  mkc = null,
  vt,
  LK = 'pne2';
const PADRAO = {
  trialDias: 0,
  whatsapp: '5575981122376',
  planos: {
    mensal: { nome: 'Mensal', meses: 1, preco: 99, link: '' },
    semestral: { nome: 'Semestral', meses: 6, preco: 499, link: '' },
    anual: { nome: 'Anual', meses: 12, preco: 899, link: '' },
  },
};
let CFG = JSON.parse(JSON.stringify(PADRAO)),
  EU = null,
  UID = null,
  ADM = false,
  DB = null,
  PODE = false,
  PERF = null,
  ASS = null,
  PRO = false,
  tn,
  tEdit = 0,
  removidos = new Set(),
  ultimo = {},
  pendLocal = [],
  nuvCol = null,
  cli = null,
  anonLib = [];
try {
  lib = JSON.parse(localStorage.getItem('pne2')) || [];
} catch (e) {}
D = lib[0] || novo();
const say = (t) => ($('#msg').textContent = t);
function save() {
  const i = lib.findIndex((x) => x.id == D.id);
  if (i < 0) lib.unshift(D);
  else lib[i] = D;
  try {
    localStorage.setItem(LK, JSON.stringify(lib));
  } catch (e) {
    try {
      lib.forEach((x) => {
        if (x !== D) x.foto = '';
      });
      localStorage.setItem(LK, JSON.stringify(lib));
      say('Espaço cheio: removi as fotos dos outros cronogramas para salvar este.');
    } catch (e2) {
      say('Não consegui salvar aqui. Baixe o backup.');
    }
  }
  tEdit = Date.now();
  if (typeof nuvemAgenda == 'function') nuvemAgenda();
}
const mins = (s) => {
  const m = /(\d{1,2})\s*[:h](?:\s?(?!\d+\s*km)(\d\d)(?!\d))?/i.exec(s || '');
  return m ? +m[1] * 60 + +(m[2] || 0) : null;
};
const hm = (m) =>
  String(Math.floor((((m % 1440) + 1440) % 1440) / 60)).padStart(2, '0') +
  ':' +
  String(((m % 60) + 60) % 60).padStart(2, '0');
const dt = (s) => {
  const m = /(\d\d?)\/(\d\d?)\/?(\d{2,4})?/.exec(s || '');
  if (!m) return null;
  let y = m[3] ? (m[3].length < 3 ? 2000 + +m[3] : +m[3]) : new Date().getFullYear();
  if (!m[3] && Date.UTC(y, m[2] - 1, +m[1]) < Date.now() - 15552e6) y++;
  return Date.UTC(y, m[2] - 1, +m[1]) / 60000;
};
const semana = (s) => {
  const d = dt(s);
  return d === null
    ? ''
    : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][
        new Date(d * 60000).getUTCDay()
      ];
};
function info(s) {
  const d = dt(s.data),
    h = mins(s.show),
    mm = /(\d+)\s*min/i.exec(s.viagem || ''),
    v = mins(s.viagem) ?? (mm ? +mm[1] : null),
    saidas = (s.saidas || '').split('\n').filter(Boolean),
    times = saidas.map(mins).filter((x) => x !== null);
  let sai = mins(s.partida) ?? (times.length ? Math.min(...times) : null);
  if (sai !== null && h !== null && h < 360 && sai < 360) sai += 1440;
  const che = sai !== null && v !== null ? sai + v : null;
  return {
    d,
    ini: d === null || h === null ? null : d + h + (h < 360 ? 1440 : 0),
    v,
    sai,
    che,
    chegada: che === null ? '' : hm(che) + (che >= 1440 ? ' (+1 dia)' : ''),
    saidas,
  };
}
function alerts() {
  const a = [];
  D.shows.forEach((s, i) => {
    const c = info(s),
      n = s.cidade || 'Show ' + (i + 1);
    const falta = ['data', 'show', 'local', 'endereco'].filter((k) => !s[k]);
    if (falta.length)
      a.push(n + ': falta ' + falta.map((k) => F[k].toLowerCase()).join(', ') + '.');
    const dias = c.d === null ? null : Math.ceil((c.d * 60000 - Date.now()) / 864e5);
    if (dias !== null && dias >= 0 && dias <= 10 && (!s.clima || TIP(s.clima)))
      a.push(
        `${n}: confira a previsão real do tempo (o show é ${dias == 0 ? 'hoje' : dias == 1 ? 'amanhã' : 'em ' + dias + ' dias'}). Use o link em “Rotas, clima e endereços”, na aba Cronog.`
      );
    if (c.v > 240) a.push(`${n}: viagem longa. Planeje pausas e confira o descanso do motorista.`);
    if (c.v !== null && c.sai !== null && c.ini !== null && c.d + c.sai + c.v > c.ini)
      a.push(n + ': pela saída informada, a chegada fica depois do show. Confira data e horários.');
    const p = i && info(D.shows[i - 1]);
    if (p && p.ini !== null && c.ini !== null && c.v !== null) {
      const dur = +D.shows[i - 1].duracao || 60,
        folga = c.ini - c.v - p.ini - dur;
      if (folga < 60)
        a.push(
          `${n}: sair até ${hm(c.ini - c.v)}. Considerando ${dur} min do show anterior, ${folga < 0 ? 'não há tempo suficiente' : 'sobram ' + folga + ' min'} para desmontagem, paradas e passagem de som.`
        );
    }
  });
  return a;
}
