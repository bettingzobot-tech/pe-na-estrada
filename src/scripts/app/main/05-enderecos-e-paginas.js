let EB = false;
const LOCAIS = [
  [
    /bolol[oô]/i,
    /s[ãa]o paulo/i,
    'Rua Nestor de Barros, 90 - Vila Regente Feijó, São Paulo - SP, 03325-050',
  ],
];
async function buscaEnd(o) {
  const kn = LOCAIS.find((l) => l[0].test(o.local || '') && l[1].test(o.cidade || ''));
  if (kn) {
    o.endereco = kn[2];
    o.endAuto = false;
    o.endIA = false;
    return 1;
  }
  const q = [
    String(o.local || '')
      .replace(/\b\d{1,2}(:\d{2}|h\d{0,2})\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim(),
    o.cidade,
  ]
    .filter(Boolean)
    .join(', ');
  try {
    const r = await fetch(
      'https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&countrycodes=br&accept-language=pt-BR&q=' +
        encodeURIComponent(q)
    );
    if (!r.ok) return 0;
    const j = await r.json(),
      h = j && j[0];
    if (!h) return 0;
    if (
      /^(city|town|village|municipality|state|county|suburb|neighbourhood|city_district)$/.test(
        h.addresstype || ''
      )
    )
      return 0;
    const a = h.address || {},
      rua = a.road || a.pedestrian || '',
      n = a.house_number ? ', ' + a.house_number : '',
      bai = a.suburb || a.neighbourhood || a.city_district || '';
    let e = [rua + n, bai].filter(Boolean).join(' - ');
    if (!e) e = (h.display_name || '').split(',').slice(1, 4).join(',').trim();
    if (!e) return 0;
    o.endereco = e;
    o.endAuto = true;
    o.lat = (+h.lat).toFixed(6);
    o.lon = (+h.lon).toFixed(6);
    return 1;
  } catch (x) {
    return await endIA(o);
  }
}
async function endIA(o) {
  try {
    await ready;
    if (!ai) return 0;
    const r = await ai.json(
      'Endereço de uma casa de shows no Brasil. Local: "' +
        o.local +
        '", cidade: "' +
        o.cidade +
        '". Responda só JSON {"endereco":"rua, número - bairro"}. Se você não tem certeza do endereço exato desse local, responda {"endereco":""}. Nunca invente.'
    );
    const e = String((r && r.endereco) || '').trim();
    if (e.length < 8) return 0;
    o.endereco = e;
    o.endAuto = true;
    o.endIA = true;
    return 1;
  } catch (x) {
    return 0;
  }
}
async function autoEnd() {
  if (EB) return 0;
  EB = true;
  let n = 0;
  try {
    for (const o of D.shows) {
      if (!o.local || !o.cidade || o.endereco || o.endTry) continue;
      if (info(o).sai === null && !o.partida && !o.saidas) continue;
      o.endTry = 1;
      if (await buscaEnd(o)) n++;
    }
  } finally {
    EB = false;
  }
  if (n) {
    save();
    all();
  }
  return n;
}
let AT2 = 0;
function tab(t) {
  const avm = document.getElementById('avm');
  if (avm) avm.hidden = true;
  if (t == 'rota') t = 'visual';
  if (t == 'alinha') setTimeout(() => window.alMostra && window.alMostra(), 0);
  if (t == 'agenda') setTimeout(agMostra, 0);
  if (t == 'palco') setTimeout(pcMostra, 0);
  if (t == 'visual') setTimeout(galeria, 0);
  document.querySelectorAll('[data-p]').forEach((e) => (e.hidden = e.dataset.p != t));
  document
    .querySelectorAll('[data-tab]')
    .forEach((e) => e.setAttribute('aria-current', e.dataset.tab == t));
  scrollTo(0, 0);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (b) tab(b.dataset.tab);
});

let PL = [];
async function garante() {
  await Promise.all(
    (D.logosP || []).map(
      (u) =>
        new Promise((r) => {
          const m = LPC[u] || (LPC[u] = new Image());
          if (m.ok) return r();
          m.onload = () => {
            m.ok = 1;
            r();
          };
          m.onerror = r;
          if (!m.src) m.src = u;
        })
    )
  );
  if (D.foto && !fimg) {
    const ck = D.foto.length + D.foto.slice(-40);
    await new Promise((res) => {
      const m = new Image(),
        dono = D;
      m.onload = () => {
        IMC[ck] = m;
        if (D === dono) fimg = m;
        res();
      };
      m.onerror = res;
      m.src = D.foto;
    });
  }
  if (D.logo && !img) {
    await new Promise((res) => {
      const m = new Image(),
        dono = D;
      m.onload = () => {
        if (D === dono && !img) {
          all();
        }
        res();
      };
      m.onerror = res;
      m.src = D.logo;
    });
  }
  view();
}
function medir() {
  let P = medir0();
  AUTOMSG = '';
  if (D.shows.length <= 4 && !D.layoutManual && P.k * P.fm < 0.62) {
    const o = D.layout;
    let best = null;
    for (const l of ['Agenda', 'Cartaz', 'Tabela']) {
      D.layout = l;
      const q = medir0();
      if (!best || q.k > best[1].k) best = [l, q];
      if (q.k >= 0.7) break;
    }
    if (best && best[1].k > P.k * 1.3) {
      D.layout = best[0];
      P = best[1];
      AUTOMSG =
        'Para caber em 1 folha com legibilidade, usei o modelo ' +
        best[0] +
        ', que mostra menos detalhes (sem hotel e equipe). Para manter todos os detalhes, use 5 ou mais shows (várias folhas) ou tire campos na aba Editar.';
    } else D.layout = o;
  }
  if (D.shows.length <= 4 && P.n == 1 && P.k * P.fm < 0.62) {
    P = medir0(true);
    if (P.n > 1)
      AUTOMSG =
        'Para as letras ficarem legíveis, este cronograma usa ' +
        P.n +
        ' folhas. Os modelos Agenda, Cartaz e Tabela cabem em menos folhas, com menos detalhes.';
  }
  if (P.n >= 4 && !AUTOMSG)
    AUTOMSG =
      'Este cronograma ficou com ' +
      P.n +
      ' folhas para manter as letras grandes e legíveis na impressão. Os modelos Agenda, Cartaz e Tabela usam menos folhas.';
  return P;
}
let AUTOMSG = '';
function medir0(MP) {
  SH = null;
  const PH = 1527,
    PC = PH - FH(),
    R = 33,
    mede = (fm) => {
      FSM = fm;
      try {
        const t = document.createElement('canvas');
        t.width = 1080;
        t.height = 100;
        const H = Math.ceil(draw(t.getContext('2d')));
        return { H, CT: cuts.slice() };
      } finally {
        FSM = 1;
      }
    };
  let fm = 1,
    m = mede(1),
    H = m.H,
    CT = m.CT;
  if (D.shows.length <= 4) {
    for (const f of [1, 0.9, 0.8, 0.7, 0.6]) {
      fm = f;
      m = mede(f);
      H = m.H;
      if (PC / H >= 0.9 || f == 0.6) break;
    }
    const k = Math.min(1, PC / H);
    if (!(MP && k * fm < 0.62)) return { H, k, n: 1, PH, ph: PH / k, tops: [0], fm };
  }
  const KP = 0.9;
  fm = 1;
  m = mede(1);
  H = m.H;
  CT = m.CT;
  const pag = (k) => {
    const ph = PC / k,
      tops = [0];
    let top = 0,
      guard = 0;
    while (H - top > (tops.length == 1 ? ph : ph - R) && guard++ < 40) {
      let end = top + (tops.length == 1 ? ph : ph - R);
      const c = CT.find((c) => c[0] < end && c[1] > end);
      if (c && c[0] > top + 300) end = c[0];
      top = end;
      tops.push(top);
    }
    return tops;
  };
  {
    const KMIN = 0.72;
    for (let n = 1; n <= 12; n++) {
      let k = Math.min(1, KP + 0.1),
        t = pag(k);
      if (t.length > n) {
        let lo = 0.4,
          hi = k;
        for (let it = 0; it < 16; it++) {
          const mid = (lo + hi) / 2;
          if (pag(mid).length <= n) lo = mid;
          else hi = mid;
        }
        k = lo;
        t = pag(k);
      }
      if (t.length <= n && k >= KMIN) return { H, k, n: t.length, PH, ph: PH / k, tops: t, fm };
    }
  }
  {
    let k = KP;
    for (let it = 0; it < 30; it++) {
      const ph = PC / k,
        tops = [0];
      let top = 0,
        guard = 0;
      while (H - top > (tops.length == 1 ? ph : ph - R) && guard++ < 40) {
        let end = top + (tops.length == 1 ? ph : ph - R);
        const c = CT.find((c) => c[0] < end && c[1] > end);
        if (c && c[0] > top + 300) end = c[0];
        top = end;
        tops.push(top);
      }
      if (tops.length <= 20 || k < 0.5) return { H, k, n: tops.length, PH, ph: PH / k, tops, fm };
      k *= 0.93;
    }
  }
  return { H, k: 0.5, n: 1, PH, ph: PH / 0.5, tops: [0], fm };
}
const FHC = () =>
    (D.logosP && D.logosP.length) ||
    (D.prodNome || '').trim() ||
    (D.prodTel || '').trim() ||
    (D.rodape || '').trim()
      ? 64
      : 0,
  FH = () => FHC() + 30,
  WML = (() => {
    const i = new Image(32, 32);
    i.src =
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'><rect width='96' height='96' rx='24' fill='%231463ff'/><path d='M41 12h14l31 74H10z' fill='%23fff'/><ellipse cx='48' cy='58' rx='10' ry='13' fill='%23ff9f1c'/></svg>";
    return i;
  })();
function rodape(g, i, P) {
  {
    const sb = (T[D.tema] || T.Azul)[5];
    g.save();
    g.globalAlpha = 0.6;
    g.fillStyle = sb;
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.font = '800 20px "Plus Jakarta Sans", sans-serif';
    const wt = 'Criado por Pé na Estrada',
      ww = g.measureText(wt).width,
      cy = P.PH - 17;
    const wl = WML.complete && WML.naturalWidth;
    if (wl) g.drawImage(WML, 540 - ww / 2 - 18, cy - 11, 22, 22);
    g.fillText(wt, 540 + (wl ? 12 : 0), cy);
    g.restore();
  }
  if (!FHC()) return;
  const sub = (T[D.tema] || T.Azul)[5],
    H = 64,
    y = P.PH - H - 30,
    lp = (D.logosP || []).slice(0, 3),
    nome = (D.prodNome || '').trim(),
    tel = (D.prodTel || '').trim(),
    ext = (D.rodape || '').trim(),
    F = (z) => `600 ${z}px "Plus Jakarta Sans", sans-serif`;
  g.save();
  g.strokeStyle = sub;
  g.globalAlpha = 0.25;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(40, y + 6);
  g.lineTo(1040, y + 6);
  g.stroke();
  g.globalAlpha = 0.85;
  g.fillStyle = sub;
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  let x = 40;
  const cy = y + 6 + (H - 6) / 2;
  lp.forEach((u) => {
    const m = lpImg(u);
    if (!m) return;
    const h = 32,
      w = Math.min(96, (m.width * h) / m.height),
      hh = (w * m.height) / m.width;
    g.drawImage(m, x, cy - hh / 2, w, hh);
    x += w + 12;
  });
  if (x > 40) x += 4;
  const txt =
      [nome && 'Produtor: ' + nome, tel, ext].filter(Boolean).join('  ·  ') ||
      (x > 40 ? '' : 'Feito com Pé na Estrada'),
    dd = new Date().toLocaleDateString('pt-BR');
  g.font = F(20);
  if (txt) g.fillText(txt, x, cy, 790 - x);
  g.textAlign = 'right';
  g.font = F(18);
  g.fillText(
    P.n > 1 ? `Folha ${i + 1}/${P.n} · ${dd.slice(0, 5)}` : 'Atualizado ' + dd,
    1040,
    cy,
    230
  );
  g.restore();
}
function pagina(i, P) {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = P.PH;
  const g = c.getContext('2d');
  g.fillStyle = (T[D.tema] || T.Azul)[0];
  g.fillRect(0, 0, 1080, P.PH);
  const R = i ? 33 : 0,
    top = P.tops[i] - R;
  g.save();
  g.translate((1080 - 1080 * P.k) / 2, -top * P.k);
  g.scale(P.k, P.k);
  FSM = P.fm || 1;
  SH = {
    links: [],
    top,
    ph: P.ph,
    mx: (1080 / P.k - 1080) / 2,
    clip: P.n > 1 ? [P.tops[i], i < P.n - 1 ? P.tops[i + 1] : 1e7] : null,
  };
  try {
    draw(g);
  } finally {
    FSM = 1;
    const ox = (1080 - 1080 * P.k) / 2;
    PL.push(
      ...SH.links.map((l) => ({
        pg: i,
        url: l.url,
        x: ox + l.a * P.k,
        y: (l.b - top) * P.k,
        w: l.w * P.k,
        h: l.h * P.k,
      }))
    );
    SH = null;
  }
  g.restore();
  rodape(g, i, P);
  return c;
}
