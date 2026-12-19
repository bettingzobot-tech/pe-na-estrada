const nrmC = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’\-–—,\/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const UFSG =
  'ac al ap am ba ce df es go ma mt ms mg pa pb pr pe pi rj rn rs ro rr sc sp se to'.split(' ');
function cdbInit() {
  if (CDB) return;
  CDB = {};
  CDS.split(';').forEach((g) => {
    const i = g.indexOf(':'),
      u = g.slice(0, i);
    g.slice(i + 1)
      .split('|')
      .forEach((e) => {
        const t = e.split('~'),
          cap = t[0].endsWith('*'),
          dn = cap ? t[0].slice(0, -1) : t[0],
          nm = nrmC(dn),
          f = (s) => parseInt(s, 36),
          p = {
            lat: +(f(t[1].slice(0, 3)) / 100 - 34).toFixed(2),
            lon: +(f(t[1].slice(3, 6)) / 100 - 75).toFixed(2),
            z: -+t[1][6],
            uf: u,
            cap,
            n: dn,
          };
        (CDB[nm] = CDB[nm] || []).push(p);
      });
  });
}
function geoOff(nome) {
  let q = nrmC(nome);
  if (!q) return null;
  cdbInit();
  let uf = '';
  const tk = q.split(' ');
  if (tk.length > 1 && UFSG.includes(tk[tk.length - 1])) {
    const n2 = tk.slice(0, -1).join(' ');
    if (CDB[n2]) {
      uf = tk[tk.length - 1].toUpperCase();
      q = n2;
    }
  }
  const a = CDB[q];
  if (!a) return null;
  const p = (uf && a.find((x) => x.uf == uf)) || (!uf && (a.find((x) => x.cap) || a[0]));
  return p ? { lat: p.lat, lon: p.lon, z: p.z, uf: p.uf, n: p.n } : null;
}
const GEOC = (() => {
  try {
    return JSON.parse(localStorage.getItem('pne_geo') || '{}');
  } catch (e) {
    return {};
  }
})();
let GEOT = 0;
function geoSalva() {
  try {
    const k = Object.keys(GEOC);
    if (k.length > 400) k.slice(0, 100).forEach((x) => delete GEOC[x]);
    localStorage.setItem('pne_geo', JSON.stringify(GEOC));
  } catch (e) {}
}
async function fj(u, ms) {
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), ms || 9000);
  try {
    const r = await fetch(u, { signal: c.signal });
    if (!r.ok) throw new Error('http ' + r.status);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}
async function geoCid(nome) {
  const q = String(nome || '')
    .replace(/\s*[–—-]\s*([A-Za-z]{2})\s*$/, ', $1')
    .replace(/\s+/g, ' ')
    .trim();
  if (!q) return null;
  {
    const off = geoOff(q);
    if (off) return off;
  }
  const k = 'c:' + q.toLowerCase();
  if (GEOC[k]) return GEOC[k];
  const w = Date.now() - GEOT;
  if (w < 1100) await new Promise((r) => setTimeout(r, 1100 - w));
  GEOT = Date.now();
  const j = await fj(
    'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=br&accept-language=pt-BR&q=' +
      encodeURIComponent(q)
  );
  const h = j && j[0];
  if (!h) return null;
  const p = { lat: +(+h.lat).toFixed(4), lon: +(+h.lon).toFixed(4) };
  GEOC[k] = p;
  geoSalva();
  return p;
}
const hav = (a, b) => {
  const R = 6371,
    r = (x) => (x * Math.PI) / 180,
    dl = r(b.lat - a.lat),
    dn = r(b.lon - a.lon),
    x = Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
async function geoRota(a, b) {
  const k = 'r:' + [a.lat, a.lon, b.lat, b.lon].join(',');
  if (GEOC[k]) return GEOC[k];
  if (typeof navigator != 'undefined' && navigator.onLine === false) {
    const km = Math.round(hav(a, b) * 1.22);
    return { km, min: Math.round((km / 72) * 60), aprox: 1 };
  }
  try {
    const j = await fj(
        `https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false`,
        5000
      ),
      t = j && j.routes && j.routes[0];
    if (!t) throw 0;
    const r = { km: Math.round(t.distance / 1000), min: Math.round(t.duration / 60) };
    GEOC[k] = r;
    geoSalva();
    return r;
  } catch (e) {
    const km = Math.round(hav(a, b) * 1.22);
    return { km, min: Math.round((km / 72) * 60), aprox: 1 };
  }
}
const fmtV = (mi, km) =>
  (mi < 60
    ? mi + ' min'
    : Math.floor(mi / 60) + 'h' + (mi % 60 ? String(mi % 60).padStart(2, '0') : '')) +
  ' ' +
  km +
  ' km';
function rotasMotivo() {
  const f = [];
  D.shows.forEach((s, i) => {
    if (!s || !s.cidade || (s.viagem && !s.viagemEst)) return;
    const de = i ? D.shows[i - 1].cidade : D.origem;
    if (!de) {
      if (!i)
        f.push(
          '• FALTA: cidade de saída da equipe (base). Digite no campo "Cidade de saída" do cartão “Rotas, clima e endereços”, na aba Cronog.'
        );
      return;
    }
    for (const c of [de, s.cidade])
      if (!geoOff(c)) {
        f.push(
          '• Não achei "' +
            c +
            '" na lista de cidades. Escreva como "Cidade - UF", por exemplo Campinas - SP.'
        );
      }
  });
  return f.length
    ? [...new Set(f)].join('\n')
    : 'Nada a calcular: os trechos já têm tempo informado.';
}
async function rotasIA(auto) {
  if (busy) return;
  const alvo = D,
    itens = D.shows
      .map((s, i) => ({
        i,
        de: i ? D.shows[i - 1].cidade : D.origem,
        para: s.cidade,
        ok: !s.viagem || s.viagemEst,
      }))
      .filter((q) => q.de && q.para && q.ok && q.de != q.para);
  if (!itens.length) {
    if (!auto) {
      const m = rotasMotivo();
      say(m);
      avisoMontar(m, 'Rota');
    }
    return;
  }
  busy = true;
  if (!auto) say('Calculando rota, tempo e distância…');
  let n = 0,
    ap = 0;
  try {
    for (const q of itens) {
      if (D !== alvo) break;
      try {
        const a = await geoCid(q.de),
          b = await geoCid(q.para);
        if (!a || !b) continue;
        const r = await geoRota(a, b),
          sh = alvo.shows[q.i];
        if (!sh || !(r.km >= 0 && r.min > 0 && r.km < 4500)) continue;
        sh.viagem = fmtV(r.min, r.km);
        sh.viagemEst = true;
        if (r.aprox) ap++;
        n++;
      } catch (e) {}
    }
    if (D === alvo && n) {
      save();
      all();
    }
  } finally {
    busy = false;
  }
  if (!n && window.claude) return rotasIA0(auto);
  if (!auto)
    say(
      n
        ? `Rota, tempo e distância calculados para ${n} ${n == 1 ? 'trecho' : 'trechos'} (carro, sem paradas e sem trânsito).${ap ? ' Em ' + ap + ' a rota real não respondeu: o app estimou pela distância entre as cidades (≈, com margem de estrada).' : ''} `
        : (() => {
            const m = rotasMotivo();
            avisoMontar(m, 'Rota não calculada');
            return m;
          })()
    );
}
const WMO = (c) =>
  c == 0
    ? 'céu limpo'
    : c <= 2
      ? 'parcialmente nublado'
      : c == 3
        ? 'nublado'
        : c <= 48
          ? 'neblina'
          : c <= 57
            ? 'garoa'
            : c <= 67
              ? 'chuva'
              : c <= 77
                ? 'chuva'
                : c <= 82
                  ? 'pancadas de chuva'
                  : 'trovoadas';
const wmoTop = (a) => {
  const m = {};
  a.forEach((c) => {
    const w = WMO(c);
    m[w] = (m[w] || 0) + 1;
  });
  return Object.entries(m).sort((x, y) => y[1] - x[1])[0][0];
};
async function geoClima(cidade, min) {
  const p = await geoCid(cidade);
  if (!p) return '';
  const dia = new Date(min * 60000),
    iso = (d) => d.toISOString().slice(0, 10),
    hoje = new Date(),
    df = Math.round(
      (Date.UTC(dia.getUTCFullYear(), dia.getUTCMonth(), dia.getUTCDate()) -
        Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())) /
        864e5
    );
  if (df >= 0 && df <= 15) {
    const j = await fj(
        `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=America%2FSao_Paulo&start_date=${iso(dia)}&end_date=${iso(dia)}`
      ),
      d = j && j.daily;
    if (!d || d.temperature_2m_max == null || d.temperature_2m_max[0] == null) return '';
    return `Previsão: ${WMO(d.weather_code[0])}, ${Math.round(d.temperature_2m_min[0])}–${Math.round(d.temperature_2m_max[0])}°C, chuva ${Math.round(d.precipitation_probability_max[0] || 0)}%`;
  }
  if (df < 0) return '';
  const a = new Date(dia);
  a.setUTCFullYear(a.getUTCFullYear() - 1);
  const i0 = new Date(a.getTime() - 3 * 864e5),
    i1 = new Date(a.getTime() + 3 * 864e5),
    j = await fj(
      `https://archive-api.open-meteo.com/v1/archive?latitude=${p.lat}&longitude=${p.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=America%2FSao_Paulo&start_date=${iso(i0)}&end_date=${iso(i1)}`
    ),
    d = j && j.daily;
  if (!d || !d.temperature_2m_max || !d.temperature_2m_max.length) return '';
  const av = (x) =>
      x.filter((v) => v != null).reduce((s, v) => s + v, 0) /
      Math.max(1, x.filter((v) => v != null).length),
    ch =
      d.precipitation_sum.filter((v) => v != null && v >= 1).length /
      Math.max(1, d.precipitation_sum.filter((v) => v != null).length);
  return `Típico da época: ${wmoTop(d.weather_code.filter((v) => v != null))}, ${Math.round(av(d.temperature_2m_min))}–${Math.round(av(d.temperature_2m_max))}°C, chuva ${ch < 0.2 ? 'rara' : ch < 0.5 ? 'comum' : 'frequente'}`;
}
async function climaTipico(idx) {
  if (busy) return;
  const alvo = D,
    itens = idx
      .map((i) => ({
        i,
        cidade: D.shows[i] && D.shows[i].cidade,
        data: D.shows[i] && D.shows[i].data,
      }))
      .filter((q) => q.cidade && dt(q.data) !== null);
  if (!itens.length) return say('Preencha a cidade e a data do show para buscar o clima.');
  busy = true;
  say('Buscando o clima…');
  let n = 0,
    nl = 0;
  try {
    for (const q of itens) {
      if (D !== alvo) break;
      const sh = alvo.shows[q.i];
      if (
        !sh ||
        (sh.clima && !sh.climaLocal && !sh.climaAuto && !TIP(sh.clima)) ||
        (sh.climaAuto && sh.climaTs && Date.now() - sh.climaTs < 216e5 && idx.length > 1)
      )
        continue;
      try {
        const c = await geoClima(q.cidade, dt(q.data));
        if (!c) continue;
        sh.clima = c;
        sh.climaAuto = 1;
        sh.climaTs = Date.now();
        delete sh.climaLocal;
        n++;
      } catch (e) {}
    }
    for (const q of itens) {
      const sh = alvo.shows[q.i];
      if (sh && !sh.clima) {
        const c = climaLocal(sh);
        if (c) {
          sh.clima = c;
          sh.climaLocal = 1;
          nl++;
        }
      }
    }
    if (D === alvo && (n || nl)) {
      save();
      all();
    }
  } finally {
    busy = false;
  }
  if (!n && !nl && window.claude) return climaTipico0(idx);
  say(
    !n && nl
      ? `Sem internet: usei o clima típico do mês para a região de ${nl} ${nl == 1 ? 'show' : 'shows'}. É estimativa, não previsão. Com internet, o app troca pela previsão real.`
      : n
        ? `Clima buscado para ${n} ${n == 1 ? 'show' : 'shows'}. Até 15 dias à frente é a previsão real (Open-Meteo); depois disso é o clima típico da mesma época do ano passado. Os que você digitou foram mantidos.`
        : 'Não consegui buscar o clima agora. Digite o clima ou use o link da previsão.'
  );
}
function autoRotas() {
  clearTimeout(AT2);
  AT2 = setTimeout(async () => {
    try {
      await rotasIA(true);
      await autoClima();
    } catch (e) {}
    if (RES) {
      RES = 0;
      try {
        if (!D.shows.length || faltasLista().length) return;
        const L = D.shows.map((s) => {
          const c = info(s);
          return (
            (s.cidade || 'Show') +
            ': ' +
            (s.viagem ? s.viagem + (s.viagemEst ? ' (estimado)' : '') : 'sem rota') +
            (c.chegada ? ' · chegada prevista ' + c.chegada : '') +
            ' · ' +
            (s.clima
              ? TIP(s.clima)
                ? 'clima típico (estimativa)'
                : 'previsão do tempo real'
              : 'sem clima')
          );
        });
        avisoMontar(
          L.join('\n') + (D.origem ? '\nSaída de: ' + D.origem : ''),
          'Montado e calculado automaticamente'
        );
      } catch (e) {}
    }
  }, 400);
}
