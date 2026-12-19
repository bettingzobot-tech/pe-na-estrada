/* ---- biblioteca offline de locais (hotéis, casas de show) guardada neste aparelho ---- */
const LIBK = 'pne_locais';
function libLoad() {
  try {
    return JSON.parse(localStorage.getItem(LIBK) || '[]');
  } catch (e) {
    return [];
  }
}
function libSave(it) {
  if (!it || !it.nome || !it.cidade) return;
  const L = libLoad(),
    k = (x) => x.tipo + '|' + nrmC(x.nome) + '|' + nrmC(x.cidade),
    i = L.findIndex((x) => k(x) == k(it));
  const n = {
    tipo: it.tipo,
    nome: it.nome,
    cidade: it.cidade,
    end: it.end || '',
    lat: it.lat == null ? null : it.lat,
    lon: it.lon == null ? null : it.lon,
  };
  if (i >= 0) {
    if (n.lat == null && L[i].lat != null) {
      n.lat = L[i].lat;
      n.lon = L[i].lon;
    }
    if (!n.end && L[i].end) n.end = L[i].end;
    L[i] = n;
  } else if (false);
  else L.unshift(n);
  try {
    localStorage.setItem(LIBK, JSON.stringify(L.slice(0, 3000)));
  } catch (e) {}
}
function libBusca(tipo, cid, q) {
  const c = nrmC(cid),
    n = nrmC(q);
  return libLoad().filter(
    (x) => x.tipo == tipo && nrmC(x.cidade) == c && (!n || nrmC(x.nome).includes(n))
  );
}
function libGeo(q, cid) {
  const n = nrmC(q),
    c = nrmC(cid);
  if (!n) return null;
  const x = libLoad().find(
    (x) =>
      x.lat != null &&
      nrmC(x.cidade) == c &&
      ((x.end && nrmC(x.end) == n) || (nrmC(x.nome).length > 3 && n.includes(nrmC(x.nome))))
  );
  return x ? { lat: x.lat, lon: x.lon, end: x.end || '' } : null;
}
function libPreenche(av) {
  for (const o of D.shows) {
    const c = o.cidade;
    if (!c) continue;
    const L = libLoad(),
      ach = (t, nm) => {
        const n = nrmC(nm);
        return n.length > 3
          ? L.find((x) => x.tipo == t && nrmC(x.cidade) == nrmC(c) && nrmC(x.nome) == n)
          : null;
      };
    if (o.hotel) {
      const x = ach('hotel', o.hotel);
      if (x && x.end && !o.hotelEnd) {
        o.hotelEnd = x.end;
        o.hotelEndAuto = 1;
        av.push(
          c + ': usei o endereço do hotel que você já confirmou antes (' + x.end + '). Confira.'
        );
      } else if (!x && o.hotelEnd && !o.hotelEndAuto)
        libSave({ tipo: 'hotel', nome: o.hotel, cidade: c, end: o.hotelEnd });
    }
    if (o.local) {
      const x = ach('local', o.local);
      if (x && x.end && !o.endereco) {
        o.endereco = x.end;
        o.endAuto = 1;
        av.push(
          c + ': usei o endereço do local que você já confirmou antes (' + x.end + '). Confira.'
        );
      } else if (!x && o.endereco && !o.endAuto)
        libSave({ tipo: 'local', nome: o.local, cidade: c, end: o.endereco });
    }
  }
}
const PLR = {},
  PLQ = {};
const ovQ = (tipo, c, q, r) => {
  const nm = q ? '["name"~"' + q.replace(/[^\p{L}\p{N} ]/gu, '') + '",i]' : '["name"]',
    a = '(around:' + r + ',' + c.lat + ',' + c.lon + ')',
    sel =
      tipo == 'hotel'
        ? ['["tourism"~"^(hotel|motel|hostel|guest_house|apartment|resort)$"]']
        : [
            '["amenity"~"^(nightclub|events_venue|theatre|arts_centre|community_centre)$"]',
            '["leisure"~"^(stadium|sports_centre)$"]',
          ];
  if (q) sel.push('');
  return (
    '[out:json][timeout:25];(' +
    sel.map((s) => 'nwr' + s + nm + a + ';').join('') +
    ');out center tags 60;'
  );
};
async function plBusca(i, tipo, b) {
  const o = D.shows[i];
  if (!o) return;
  const c = geoOff(o.cidade || ''),
    q = (PLQ[i] || '').trim(),
    t0 = b && b.textContent;
  if (!c) {
    PLR[i] = { tipo, itens: [], msg: 'Informe a cidade do show (ex.: Salvador - BA) para buscar.' };
    view();
    return;
  }
  if (b) {
    b.disabled = true;
    b.textContent = 'Buscando…';
  }
  const itens = libBusca(tipo, o.cidade, q).map((x) => ({ ...x, lib: 1 }));
  let msg = '';
  try {
    const j = await fj(
        'https://overpass-api.de/api/interpreter?data=' +
          encodeURIComponent(ovQ(tipo, c, q, 15000)),
        22000
      ),
      vis = new Set(itens.map((x) => nrmC(x.nome)));
    ((j && j.elements) || []).forEach((e) => {
      const t = e.tags || {},
        nome = t.name;
      if (!nome || vis.has(nrmC(nome))) return;
      const la = e.lat ?? (e.center && e.center.lat),
        lo = e.lon ?? (e.center && e.center.lon);
      if (la == null) return;
      vis.add(nrmC(nome));
      const rua = [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(', '),
        end =
          rua + (t['addr:suburb'] ? (rua ? ' - ' : '') + t['addr:suburb'] : '') ||
          t['addr:full'] ||
          '';
      itens.push({
        tipo,
        nome,
        cidade: o.cidade,
        end,
        lat: +la.toFixed(5),
        lon: +lo.toFixed(5),
        d: hav(c, { lat: la, lon: lo }),
      });
    });
    itens.sort((x, y) => (y.lib ? 1 : 0) - (x.lib ? 1 : 0) || (x.d || 0) - (y.d || 0));
    msg = itens.length
      ? 'Encontrei ' +
        itens.length +
        ' resultado(s) no mapa aberto (OpenStreetMap). A lista pode estar incompleta: se o seu não aparecer, digite o nome no campo acima ou escreva à mão em Editar. Confira o endereço antes de enviar.'
      : 'Nada encontrado nesta cidade com esse filtro. Tente outro nome ou escreva à mão em Editar.';
  } catch (e) {
    msg = itens.length
      ? 'Sem acesso ao mapa agora. Mostrei só os locais que você já usou e guardei neste aparelho.'
      : 'Sem acesso ao mapa agora (internet ou serviço indisponível). Tente de novo mais tarde ou escreva à mão em Editar.';
  }
  PLR[i] = { tipo, itens: itens.slice(0, 30), msg };
  if (b) {
    b.disabled = false;
    b.textContent = t0;
  }
  view();
}
function plPick(i, j) {
  const o = D.shows[i],
    r = PLR[i],
    x = r && r.itens[j];
  if (!o || !x) return;
  if (r.tipo == 'hotel') {
    o.hotel = x.nome;
    if (x.end) o.hotelEnd = x.end;
    o.hotelLL = { lat: x.lat, lon: x.lon, n: x.nome };
  } else {
    o.local = x.nome;
    if (x.end) {
      o.endereco = x.end;
      o.endAuto = false;
    }
    o.localLL = { lat: x.lat, lon: x.lon, n: x.nome };
  }
  libSave({ tipo: r.tipo, nome: x.nome, cidade: o.cidade, end: x.end, lat: x.lat, lon: x.lon });
  delete PLR[i];
  save();
  all();
}
function plUI(i) {
  const r = PLR[i];
  return `<details class="trl mapa"${r ? ' open' : ''}><summary><b>Buscar hotéis e casas de show no mapa</b></summary><div class="bar"><button type="button" data-a="plbusca" data-i="${i}" data-v="hotel">Buscar hotéis</button><button type="button" data-a="plbusca" data-i="${i}" data-v="local">Casas de show, boates e buffets</button></div><label>Filtrar pelo nome (opcional)<input data-plq="${i}" value="${esc(PLQ[i] || '')}" placeholder="Ex.: Mar Hotel, buffet, arena" autocomplete="off"></label>${r ? '<small style="white-space:pre-wrap">' + esc(r.msg) + '</small>' + r.itens.map((x, j) => `<button type="button" class="plb" data-a="plpick" data-i="${i}" data-j="${j}"><b>${esc(x.nome)}</b><small>${esc(x.end || 'sem endereço no mapa (guardo a posição)')}${x.lib ? ' · já usado' : ''}</small></button>`).join('') : ''}</details>`;
}
const TTIPOS = [
  ['', 'Não informado'],
  ['voo', 'Aéreo (voo)'],
  ['van', 'Van'],
  ['onibus', 'Ônibus'],
  ['carro', 'Carro'],
];
const trNz = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
function trSync() {
  const n = D.shows.length;
  if (D.trCarry) {
    const c = D.trCarry;
    delete D.trCarry;
    D.trans = D.shows.map((o) => c.find((r) => r && trNz(r.para) == trNz(o.cidade)) || null);
  }
  D.shows.forEach((o, i) => {
    const de = (i ? D.shows[i - 1].cidade : D.origem) || 'Cidade-base',
      para = o.cidade || 'Show ' + (i + 1),
      r = D.trans && D.trans[i];
    if (r && r.t) {
      r.de = de;
      r.para = para;
      o.tr = r;
    } else delete o.tr;
    if (i == n - 1 && D.trVolta && D.trVolta.t) {
      o.trv = {
        ...D.trVolta,
        de: D.trVolta.deC || o.cidade || 'Show ' + n,
        para: D.origem || 'Cidade-base',
      };
    } else delete o.trv;
  });
}
function trSet(k, f, v) {
  if (f == 'aA' || f == 'aB') {
    v = String(v || '').trim();
    if (/^[a-zA-Z]{3,4}$/.test(v) && aero(v) && aero(v)[0] == v.toUpperCase()) v = v.toUpperCase();
  }
  const n = D.shows.length;
  let r;
  if (k == n) r = D.trVolta || (D.trVolta = {});
  else {
    if (!D.trans) D.trans = [];
    r = D.trans[k] || (D.trans[k] = {});
  }
  r[f] = v;
  if (f == 't' && !v) for (const q of Object.keys(r)) if (q != 't') delete r[q];
  if (k < n && r.t && r.t != 'voo' && r.sai && (f == 'sai' || f == 't')) D.shows[k].partida = r.sai;
  save();
  all();
}
function trRender() {
  const n = D.shows.length;
  let rows = '';
  const pS = perguntasSep(),
    pq = pS.es.concat(pS.op);
  if (pq.length)
    rows +=
      '<div class="trl"><b>' +
      (pS.es.length
        ? 'Preciso só de ' + pS.es.length + (pS.es.length == 1 ? ' informação' : ' informações')
        : 'Nada essencial falta') +
      '</b>' +
      (pS.es.length
        ? '<small style="white-space:pre-wrap">' +
          esc(pS.es.map((x) => '• ' + x).join('\n')) +
          '</small>'
        : '') +
      sugViagem()
        .map(
          (q) =>
            '<div style="margin-top:8px"><small><b>Sugestão: ' +
            esc(q.t) +
            '</b></small><div class="bar">' +
            (q.o
              ? q.o
                  .map(
                    (x) =>
                      '<button type="button" data-a="sugaero" data-c="' +
                      esc(q.c) +
                      '" data-v="' +
                      esc(x.v) +
                      '">Usar ' +
                      esc(x.l) +
                      '</button>'
                  )
                  .join('')
              : '<button type="button" data-a="sugok" data-i="' +
                q.ok +
                '">Sim, está certo</button>') +
            '</div></div>'
        )
        .join('') +
      (pS.op.length
        ? '<details class="mapa"><summary>Opcional (' +
          pS.op.length +
          ')</summary><small style="white-space:pre-wrap">' +
          esc(pS.op.map((x) => '• ' + x).join('\n')) +
          '</small></details>'
        : '') +
      '</div>';
  for (let k = 0; k <= n && n; k++) {
    const dl = (k, c, l, cid, r) => {
      const sg = aeroPerto(cid);
      return `<label class="w2">${l}<input data-tr="${k}" data-f="${c}" list="dl${k}${c}" value="${esc(r[c] || '')}" placeholder="${sg.length ? 'Ex.: ' + sg[0][0] : 'Código ou nome do aeroporto'}" autocomplete="off" autocapitalize="characters"><datalist id="dl${k}${c}">${sg.map((a) => `<option value="${a[0]}">${esc(a[1] + ' (' + a[2] + '-' + a[3] + ')')}</option>`).join('')}</datalist>${sg.length ? `<small>Perto de ${esc(cid)}: ${esc(sg.map((a) => a[0] + ' ' + a[1]).join(' · '))}</small>` : ''}</label>`;
    };
    const volta = k == n,
      o = D.shows[volta ? n - 1 : k],
      de = volta
        ? o.cidade || 'Show ' + n
        : (k ? D.shows[k - 1].cidade : D.origem) || 'Cidade-base',
      para = volta ? D.origem || 'Cidade-base' : o.cidade || 'Show ' + (k + 1),
      r = (volta ? D.trVolta : D.trans && D.trans[k]) || {},
      t = r.t || '',
      lt = volta ? [] : legs({ trechos: o.trechos, saidas: o.saidas }).filter((q) => q.t),
      f = (c, l, ph, ty, w) =>
        `<label${w ? ' class="w2"' : ''}>${l}<input${ty ? ' type="' + ty + '"' : ''} data-tr="${k}" data-f="${c}" value="${esc(r[c] || '')}"${ph ? ' placeholder="' + esc(ph) + '"' : ''}${c == 'voo' ? ' list="ciaslist"' : ''}></label>`;
    rows += `<div class="trl"><b>${volta ? 'Volta: ' : ''}${esc(de)} → ${esc(para)}</b>${!D.origem && k == 0 ? `<label class="w2">Cidade-base (de onde a equipe sai e para onde volta)<input data-orig="1" placeholder="Ex.: São Paulo - SP" autocomplete="off" list="cidlist"></label>` : ''}${lt.length && !t ? `<small>Já li no texto: ${esc(lt.map((q) => NOME[q.t]).join(', '))}. Para trocar, escolha abaixo.</small>` : ''}<label>Transporte<select data-tr="${k}" data-f="t">${TTIPOS.map(([v, nm]) => `<option value="${v}"${v == t ? ' selected' : ''}>${nm}</option>`).join('')}</select></label>${t ? `<div class="trg">${t == 'voo' ? dl(k, 'aA', 'Aeroporto de saída', de, r) + dl(k, 'aB', 'Aeroporto de chegada', para, r) + f('voo', 'Companhia e nº do voo', 'Ex.: LATAM 3377', 0, 1) + f('loc', 'Localizador do voo', 'Ex.: ABC123', 0, 1) : ''}${f('sai', t == 'voo' ? 'Horário do voo (partida)' : 'Saída', '', 'time')}${f('cheg', t == 'voo' ? 'Chegada do voo (opcional)' : 'Chegada', '', 'time')}${t == 'voo' ? `<label class="w2">Passageiros (um por linha: nome — localizador)<textarea rows="3" data-tr="${k}" data-f="pax" placeholder="Ex.: Maria Silva — ABC123">${esc(r.pax || '')}</textarea></label>` : ''}${f('txt', 'Observação', 'Ex.: saída do hotel, ponto de encontro', 0, 1)}</div>` : ''}</div>`;
  }
  const sg = JSON.stringify([
    n,
    D.origem,
    D.shows.map((s, i) => [
      s.cidade,
      ((D.trans || [])[i] || {}).t || '',
      legs({ trechos: s.trechos, saidas: s.saidas }).filter((q) => q.t).length,
    ]),
    (D.trVolta || {}).t || '',
    D.planoTs || 0,
    pq,
  ]);
  const h = n
    ? `<details class="go" open><summary><b>Transporte dos trechos</b></summary><small>Escolha como a equipe vai de um lugar ao outro (ida, entre cidades e volta à cidade-base). Vale mesmo quando o texto não traz o transporte. Depois toque em Calcular: o app estima trajetos e horários, e o roteiro do dia entra no cronograma.</small><div class="trl"><b>Saída da equipe</b><div class="trg"><label class="w2">Local de saída (ex.: produtora)<input data-pl="saidaLoc" value="${esc(D.saidaLoc || '')}" placeholder="Ex.: Bololo Records" autocomplete="off"></label><label class="w2">Endereço do local (opcional, ajuda a achar o ponto exato)<input data-pl="saidaEnd" value="${esc(D.saidaEnd || '')}" placeholder="Rua, número, bairro" autocomplete="off"></label><label>Horário de saída<input type="time" data-pl="saidaHora" value="${esc(D.saidaHora || '')}"></label></div></div>${rows}<div class="trl"><div class="trg"><label>Chegar ao aeroporto antes do voo (min)<input type="number" min="30" max="300" step="10" data-pl="margemAero" value="${esc(D.margemAero || 120)}"></label><label>Chegar ao local antes do show (min)<input type="number" min="0" max="300" step="10" data-pl="margemShow" value="${esc(D.margemShow || 60)}"></label></div><label><input type="checkbox" data-pl="verPlano"${D.verPlano !== false ? ' checked' : ''}> Mostrar o roteiro estimado no cronograma</label><label><input type="checkbox" data-pl="verPax"${D.verPax ? ' checked' : ''}> Mostrar passageiros no cronograma (por padrão ficam ocultos)</label><div class="bar"><button type="button" class="p" data-a="plano">Calcular horários da viagem</button></div>${D.planoAv && D.planoAv.length ? '<small style="white-space:pre-wrap">' + esc('Confira:\n• ' + D.planoAv.join('\n• ')) + '</small>' : D.planoTs ? '<small>Cálculo feito. Tempos com ≈ são estimativas sem trânsito. Confirme os horários dos voos no bilhete.</small>' : ''}</div></details>`
    : '';
  ['trc', 'trcM'].forEach((id) => {
    const e = $('#' + id);
    if (e && e.dataset.sig !== sg) {
      e.dataset.sig = sg;
      e.innerHTML = h;
    }
  });
}
function view() {
  custT();
  trSync();
  {
    const F = FONTES.find((q) => q[0] == D.fonte) || FONTES[0],
      sp = `${F[2]} 40px "${F[1]}"`;
    if (F[1] != 'Plus Jakarta Sans' && document.fonts && !F.l && !document.fonts.check(sp)) {
      F.l = 1;
      document.fonts.load(sp).then(view, () => 0);
    }
  }
  (D.logosP || []).forEach((u) => {
    const m = LPC[u] || (LPC[u] = new Image());
    if (!m.ok && !m.w8) {
      m.w8 = 1;
      m.onload = () => {
        m.ok = 1;
        view();
      };
      m.onerror = () => 0;
      if (!m.src) m.src = u;
    }
  });
  painelLogo();
  document
    .querySelectorAll('.reco [data-a=campo]')
    .forEach((b) =>
      b.setAttribute('aria-pressed', String(!(D.ocultos || []).includes(b.dataset.v.split(',')[0])))
    );
  const c = $('#cv'),
    P = medir();
  PL = [];
  c.width = 1080;
  c.height = P.PH * P.n;
  const g = c.getContext('2d');
  for (let i = 0; i < P.n; i++) {
    g.drawImage(pagina(i, P), 0, i * P.PH);
    if (i) {
      g.fillStyle = 'rgba(128,128,128,.6)';
      g.fillRect(0, i * P.PH - 2, 1080, 4);
    }
  }
  const a = alerts();
  $('#al').textContent = [AUTOMSG, a.length ? 'Conferir antes de enviar:\n• ' + a.join('\n• ') : '']
    .filter(Boolean)
    .join('\n\n');
  $('#rotas').innerHTML =
    (D.shows.length && !D.origem
      ? '<p class="hint"><b>Informe a cidade-base da equipe em Editar</b> para calcular o primeiro trecho. Os demais trechos usam a cidade do show anterior.</p>'
      : '') +
      D.shows
        .map((o, i) => {
          const dest = [o.local, o.endereco, o.cidade].filter(Boolean).join(', '),
            ht = [o.hotel, o.hotelEnd, o.cidade].filter(Boolean).join(', ');
          return `<div class="go"><b>${esc(o.cidade || 'Show ' + (i + 1))}</b> ${esc(o.show || '')}<div class="chips">${metrics(
            o
          )
            .map(
              (m) =>
                `<span class="chip"><small>${esc(m[0].toLowerCase())}</small><b>${esc(m[1])}</b></span>`
            )
            .join(
              ''
            )}</div><label>Hora da saída<input type="time" data-saida="${i}" value="${info(o).sai === null ? '' : hm(info(o).sai)}"></label><b>${info(o).chegada ? 'Chegada prevista: ' + info(o).chegada + ' (sem paradas)' : info(o).v === null ? 'Tempo ainda não calculado: toque em Calcular rota ou informe em Editar' : 'Informe a saída para calcular a chegada'}</b><br>${dest ? lk(rota(i), 'Rota até o show') + lk(busca(dest), 'Local no mapa') : ''}${o.hotel ? lk(busca(ht), 'Hotel no mapa') : ''}${o.hotel && dest ? lk(gm(ht, dest), 'Hotel até o show') : ''}${dest ? apps(o, i) : ''}${o.endereco ? '<br><small>Endereço: ' + esc(o.endereco) + (o.endAuto ? (o.endIA ? ' (sugerido pela IA, confira no mapa antes de enviar)' : ' (buscado automaticamente, confira)') : '') + '</small>' : ''}${`<div class="bar"><button data-a="cartao" data-i="${i}">Baixar cartão do show</button></div>`}${o.local && o.cidade ? `<div class="bar"><button data-a="endb" data-i="${i}">Buscar endereço do local</button></div>` : ''}<label>Previsão do tempo<input data-clima="${i}" value="${esc(o.clima || '')}" placeholder="Ex.: parcialmente nublado, 21–29°C, chuva 40%"></label><div class="bar">${o.cidade ? lk(urlTempo(o), 'Ver previsão da cidade') : ''}<button data-a="clima" data-i="${i}">Buscar clima</button></div></div>`;
        })
        .join('') || '<p>Monte um cronograma para ver as rotas.</p>';
  if ($('#rotasM'))
    $('#rotasM').innerHTML =
      D.shows
        .map(
          (o, i) =>
            `<div class="go"><b>${esc(o.cidade || 'Show ' + (i + 1))}</b> ${esc(o.local || '')}<label>Endereço do local<input data-end="${i}" value="${esc(o.endereco || '')}" placeholder="Rua, número - bairro" autocomplete="off"></label>${o.endAuto ? `<small>${o.endIA ? 'Sugerido pela IA, confira no mapa antes de enviar.' : 'Buscado automaticamente, confira.'}</small>` : ''}${o.local && o.cidade ? `<div class="bar"><button data-a="endb" data-i="${i}">Buscar endereço do local</button></div>` : ''}${o.endereco || (o.local && o.cidade) ? apps(o, i) : '<small>Informe o local e a cidade para liberar Waze, Uber e 99.</small>'}${plUI(i)}</div>`
        )
        .join('') || '<p>Monte um cronograma para ver as rotas.</p>';
  trRender();
  $('#temas').innerHTML = Object.keys(T)
    .filter((n) => n != 'Personalizada')
    .map(
      (n) =>
        `<button data-a="tema" data-v="${n}" aria-pressed="${n == D.tema}" class="dot" title="${n}" aria-label="Cor ${n}"><i style="background:linear-gradient(135deg,${T[n][3]},${T[n][4]})"></i></button>`
    )
    .join('');
  $('#layouts').innerHTML = L.map(
    (n) => `<button data-a="layout" data-v="${n}" aria-pressed="${n == D.layout}">${n}</button>`
  ).join('');
  $('#cabs').innerHTML = [
    ['degrade', 'Degradê'],
    ['solido', 'Sólido'],
  ]
    .map(
      ([k, n]) =>
        `<button data-a="cab" data-v="${k}" aria-pressed="${(D.cab || 'degrade') == k}">${n}</button>`
    )
    .join('');
  $('#fss').innerHTML = [
    ['p', 'Pequeno'],
    ['m', 'Padrão'],
    ['g', 'Grande'],
  ]
    .map(
      ([k, n]) =>
        `<button data-a="fs" data-v="${k}" aria-pressed="${(D.fs || 'm') == k}">${n}</button>`
    )
    .join('');
  pkSync();
  galeria();
}
const inp = (l, k, i, v, area, c = '') =>
  `<label class="${c}">${l}${area ? `<textarea rows="2" data-k="${k}" data-i="${i}">${esc(v)}</textarea>` : `<input data-k="${k}" data-i="${i}" value="${esc(v)}"${k == 'cidade' ? ' list="cidlist" autocomplete="off"' : ''}>`}</label>`;
