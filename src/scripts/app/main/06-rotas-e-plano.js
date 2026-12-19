const aero = (c) => {
  const q = String(c || '').trim();
  if (!q) return null;
  const u = q.toUpperCase(),
    x = AERO.find((a) => a[0] == u);
  if (x) return x;
  const n = nrmC(q);
  if (n.length < 4) return null;
  const m = AERO.filter((a) => nrmC(a[1] + ' ' + a[2]).includes(n) || nrmC(a[2]) == n);
  return m.length ? m.find((a) => a[6]) || m[0] : null;
};
const aeroTz = (a) => {
  const g = a && geoOff(a[2] + ' - ' + a[3]);
  return g ? g.z : -3;
};
const aeroPerto = (cid, max) => {
  const g = geoOff(cid);
  if (!g) return [];
  return AERO.map((a) => ({ a, d: hav(g, { lat: a[4], lon: a[5] }) }))
    .filter((x) => x.d <= (max || 130) && (x.a[7] || x.d < 25))
    .sort((x, y) => y.a[7] - x.a[7] || x.d - y.d)
    .slice(0, 4)
    .map((x) => x.a);
};
const fmtEnd = (a) => {
  if (!a) return '';
  const r = a.road || a.pedestrian || a.footway || a.path || '',
    bairro = a.suburb || a.neighbourhood || a.quarter || a.city_district || '',
    cid = a.city || a.town || a.village || a.municipality || '';
  if (!r) return '';
  return [r ? r + (a.house_number ? ', ' + a.house_number : '') : '', bairro, cid]
    .filter(Boolean)
    .join(' - ')
    .replace(/ - ([^-]+)$/, (m, c) => ' - ' + c);
};
const fmtOvp = (t) => {
  if (!t) return '';
  const r = t['addr:street'] || '',
    n = t['addr:housenumber'] || '',
    b = t['addr:suburb'] || t['addr:neighbourhood'] || '',
    c = t['addr:city'] || '';
  if (!r) return '';
  return [r ? r + (n ? ', ' + n : '') : '', b, c].filter(Boolean).join(' - ');
};
async function ovpEnd(nome, cid) {
  const c = cid && geoOff(cid);
  if (!c || !nome) return null;
  const ws = String(nome)
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !/^(hotel|casa|show|clube|bar|de|da|do)$/i.test(w));
  if (!ws.length) return null;
  const rx = ws.join('.*').replace(/"/g, '');
  try {
    const q =
        '[out:json][timeout:20];nwr["name"~"' +
        rx +
        '",i](around:20000,' +
        c.lat +
        ',' +
        c.lon +
        ');out center tags 6;',
      j = await fj('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q), 12000),
      e = ((j && j.elements) || []).find((x) => x.tags && x.tags.name && (x.lat || x.center));
    if (!e) return null;
    const la = e.lat || e.center.lat,
      lo = e.lon || e.center.lon;
    if (hav(c, { lat: la, lon: lo }) > 60) return null;
    return { lat: +(+la).toFixed(4), lon: +(+lo).toFixed(4), end: fmtOvp(e.tags) };
  } catch (e) {
    return null;
  }
}
async function geoEnd(q, cid, needEnd) {
  q = String(q || '').trim();
  if (!q) return null;
  const k = 'e:' + q.toLowerCase() + '|' + String(cid || '').toLowerCase();
  if (GEOC[k] && (GEOC[k].end || !needEnd)) return GEOC[k];
  {
    const lg = libGeo(q, cid);
    if (lg && (lg.end || !needEnd)) return lg;
  }
  const w = Date.now() - GEOT;
  if (w < 1100) await new Promise((r) => setTimeout(r, 1100 - w));
  GEOT = Date.now();
  let p = null;
  try {
    const j = await fj(
        'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&countrycodes=br&accept-language=pt-BR&q=' +
          encodeURIComponent(q + (cid ? ', ' + cid : '')),
        7000
      ),
      h = j && j[0];
    if (h) {
      p = { lat: +(+h.lat).toFixed(4), lon: +(+h.lon).toFixed(4), end: fmtEnd(h.address) };
      const c = cid && geoOff(cid);
      if (c && hav(c, p) > 60) p = null;
    }
  } catch (e) {
    p = null;
  }
  if (!p || (needEnd && !p.end)) {
    const o2 = await ovpEnd(q.split(',')[0], cid);
    if (o2 && (!p || o2.end)) p = p ? { ...p, end: o2.end || p.end } : o2;
  }
  if (!p) return null;
  GEOC[k] = p;
  geoSalva();
  return p;
}
const fdur = (m) =>
  m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '') : m + ' min';
async function planoCalc(prog) {
  const n = D.shows.length;
  if (!n) return { av: ['Monte o cronograma primeiro.'] };
  const av = [],
    ck = +D.margemAero || 120,
    ms = +D.margemShow || 60,
    fm = (m) => hm(m) + (m >= 1440 ? ' (+1 dia)' : ''),
    VEL = 780;
  let est = 0;
  const rota = async (a, b) => {
      let r = await geoRota(a, b);
      if (r.aprox) est = 1;
      if ((a.aprox || b.aprox) && r.min < 15) {
        r = { ...r, min: 15 };
        est = 1;
      }
      return r;
    },
    cityP = async (c) => (await geoCid(c)) || null;
  D.shows.forEach((o) => {
    delete o.pl;
  });
  libPreenche(av);
  const base = await cityP(D.origem);
  let saidaP = null;
  if (D.saidaLoc) {
    const g = await geoEnd(D.saidaEnd || D.saidaLoc, D.origem);
    if (g) saidaP = { ...g, label: D.saidaLoc };
    else if (base) {
      saidaP = { ...base, label: D.saidaLoc, aprox: 1 };
      av.push(
        'Não achei o endereço de "' +
          D.saidaLoc +
          '". Digite o endereço completo em "Endereço (opcional)" para calcular o trajeto até o aeroporto. Por enquanto usei o centro de ' +
          D.origem +
          '.'
      );
    }
  } else if (base) saidaP = { ...base, label: D.origem };
  if (!saidaP)
    av.push(
      'Informe a cidade-base (e, se quiser, o local de saída) para calcular o primeiro trajeto.'
    );
  const L = D.shows.map(() => []),
    add = (i, m, t, e) => {
      if (m !== null && m !== undefined && !isNaN(m)) L[i].push({ m, t, e });
    };
  let cur = { P: saidaP, t: mins(D.saidaHora) },
    lastEnd = null,
    lastHotel = null,
    lastCid = '';
  for (let i = 0; i < n; i++) {
    if (prog) prog(i + 1, n);
    const o = D.shows[i],
      r = (D.trans || [])[i] || null,
      cid = o.cidade || 'Show ' + (i + 1),
      S0 = mins(o.show),
      S = S0 === null ? null : S0 < 360 ? S0 + 1440 : S0,
      de = (i ? D.shows[i - 1].cidade : D.origem) || '';
    let hotelP = null,
      hl = o.hotel ? 'hotel' : 'centro da cidade';
    const hq = [o.hotel, o.hotelEnd].filter(Boolean).join(', ');
    if (o.hotelLL && o.hotelLL.n == o.hotel) hotelP = { lat: o.hotelLL.lat, lon: o.hotelLL.lon };
    else if (hq) {
      hotelP = await geoEnd(hq, cid, !o.hotelEnd);
      if (hotelP && hotelP.end && !o.hotelEnd && o.hotel) {
        o.hotelEnd = hotelP.end;
        o.hotelEndAuto = 1;
        av.push(
          cid + ': preenchi o endereço do hotel pelo mapa aberto (' + hotelP.end + '). Confira.'
        );
      }
      if (hotelP && o.hotel)
        libSave({
          tipo: 'hotel',
          nome: o.hotel,
          cidade: cid,
          end: o.hotelEnd,
          lat: hotelP.lat,
          lon: hotelP.lon,
        });
    }
    if (hotelP) hotelP = { ...hotelP, label: 'hotel' };
    else {
      const c = await cityP(cid);
      if (c) {
        hotelP = { ...c, label: 'centro de ' + cid, aprox: 1 };
        if (o.hotel)
          av.push(
            cid +
              ': não achei o endereço do hotel "' +
              o.hotel +
              '". Digite o endereço do hotel em Editar. Usei o centro da cidade.'
          );
        else av.push(cid + ': hotel não informado. Usei o centro da cidade.');
        est = 1;
      }
    }
    let venueP = null;
    const vq = o.endereco || o.local;
    if (o.localLL && o.localLL.n == o.local) venueP = { lat: o.localLL.lat, lon: o.localLL.lon };
    else if (vq) {
      venueP = await geoEnd(vq, cid, !o.endereco);
      if (venueP && venueP.end && !o.endereco && o.local) {
        o.endereco = venueP.end;
        o.endAuto = 1;
        av.push(
          cid + ': preenchi o endereço do local pelo mapa aberto (' + venueP.end + '). Confira.'
        );
      }
      if (venueP && o.local)
        libSave({
          tipo: 'local',
          nome: o.local,
          cidade: cid,
          end: o.endereco,
          lat: venueP.lat,
          lon: venueP.lon,
        });
    }
    if (!venueP) {
      const c = await cityP(cid);
      if (c) {
        venueP = { ...c, aprox: 1 };
        av.push(
          cid +
            ': ' +
            (o.endereco
              ? 'não achei o endereço do local. Confira o endereço.'
              : 'falta o endereço do local do show.') +
            ' Usei o centro da cidade.'
        );
        est = 1;
      }
    }
    let hotelT = null;
    const hotelLbl = hotelP ? hotelP.label : 'hotel';
    if (r && r.t == 'voo') {
      let A = aero(r.aA),
        B = aero(r.aB);
      if (r.aA && !A)
        av.push(
          'Aeroporto "' +
            r.aA +
            '" não está na lista. Use o código do aeroporto (ex.: GRU) ou o nome da cidade.'
        );
      if (r.aB && !B)
        av.push(
          'Aeroporto "' +
            r.aB +
            '" não está na lista. Use o código do aeroporto (ex.: SSA) ou o nome da cidade.'
        );
      if (!A) {
        A = aeroPerto(de)[0] || null;
        if (A)
          av.push(
            de +
              ' → ' +
              cid +
              ': aeroporto de saída sugerido ' +
              A[0] +
              ' (' +
              A[1] +
              '). Confirme qual será usado.'
          );
      }
      if (!B) {
        B = aeroPerto(cid)[0] || null;
        if (B)
          av.push(
            de +
              ' → ' +
              cid +
              ': aeroporto de chegada sugerido ' +
              B[0] +
              ' (' +
              B[1] +
              '). Confirme qual será usado.'
          );
      }
      if (!A || !B) av.push(de + ' → ' + cid + ': informe os aeroportos para calcular o voo.');
      else {
        const dep = mins(r.sai),
          PA = { lat: A[4], lon: A[5] },
          PB = { lat: B[4], lon: B[5] },
          km = Math.round(hav(PA, PB)),
          dv = Math.round((km / VEL) * 60 + 25);
        const dz = (aeroTz(B) - aeroTz(A)) * 60;
        let arr = r.cheg ? mins(r.cheg) : dep !== null ? dep + dv + dz : null;
        if (arr !== null && dep !== null && arr < dep) arr += 1440;
        if (dep === null)
          av.push(
            de + ' → ' + cid + ': informe o horário do voo (partida) para calcular quando sair.'
          );
        if (cur.P) {
          const d1 = await rota(cur.P, PA);
          if (cur.t !== null) {
            add(i, cur.t, 'Saída de ' + cur.P.label + ' (informado)', 0);
            add(
              i,
              cur.t + d1.min,
              'Chegada ao aeroporto ' +
                A[0] +
                ' (trajeto ' +
                d1.min +
                ' min' +
                (d1.km ? ', ' + d1.km + ' km' : '') +
                ')',
              1
            );
            if (dep !== null && cur.t + d1.min > dep - 60)
              av.push(
                'Chegada ao aeroporto ' +
                  A[0] +
                  ' às ' +
                  fm(cur.t + d1.min) +
                  ' fica apertada para o voo das ' +
                  hm(dep) +
                  '. Saia até ' +
                  fm(dep - ck - d1.min) +
                  '.'
              );
          } else if (dep !== null)
            add(
              i,
              dep - ck - d1.min,
              'Sair de ' +
                cur.P.label +
                ' para o aeroporto ' +
                A[0] +
                ' (trajeto ' +
                d1.min +
                ' min' +
                (d1.km ? ', ' + d1.km + ' km' : '') +
                '), chegando ' +
                fdur(ck) +
                ' antes do voo',
              1
            );
        }
        if (dep !== null) {
          add(i, dep, 'Voo ' + (r.voo ? r.voo + ' ' : '') + A[0] + ' → ' + B[0] + ' (partida)', 0);
          add(
            i,
            arr,
            'Chegada do voo em ' +
              B[0] +
              (r.cheg
                ? ' (informado)'
                : ' (duração do voo ' +
                  fdur(dv) +
                  ', ' +
                  km +
                  ' km' +
                  (dz ? ', fuso ' + (dz > 0 ? '+' : '') + dz / 60 + ' h' : '') +
                  ')'),
            !r.cheg
          );
        }
        if (arr !== null && hotelP) {
          const d2 = await rota(PB, hotelP);
          hotelT = arr + 30 + d2.min;
          add(
            i,
            hotelT,
            'Chegada ao ' + hotelLbl + ' (desembarque 30 min + trajeto ' + d2.min + ' min)',
            1
          );
        }
      }
    } else if (r && r.t) {
      const dep = mins(r.sai) ?? mins(o.partida);
      if (cur.P && hotelP) {
        const d = await rota(cur.P, hotelP),
          tl = { van: 'Van', onibus: 'Ônibus', carro: 'Carro' }[r.t];
        if (dep !== null) {
          add(i, dep, tl + ': saída de ' + cur.P.label + ' (informado)', 0);
          hotelT = r.cheg ? mins(r.cheg) : dep + d.min;
          add(
            i,
            hotelT,
            'Chegada ao ' +
              hotelLbl +
              (r.cheg
                ? ' (informado)'
                : ' (trajeto ' + d.min + ' min' + (d.km ? ', ' + d.km + ' km' : '') + ')'),
            !r.cheg
          );
        } else
          av.push(
            de + ' → ' + cid + ': informe a hora de saída do trecho de ' + tl.toLowerCase() + '.'
          );
      }
    } else if (
      !(i && D.shows[i - 1].cidade == o.cidade) &&
      !legs({ trechos: o.trechos, saidas: o.saidas }).some((q) => q.t)
    )
      av.push(
        (de || 'Saída') +
          ' → ' +
          cid +
          ': transporte não informado. Escolha em "Transporte dos trechos".'
      );
    let fim = null;
    if (S !== null && venueP && hotelP) {
      const d3 = await rota(hotelP, venueP),
        lp = String(o.passagem || '')
          .split('\n')
          .find((x) => /som|passagem/i.test(x) && mins(x) !== null),
        ps = lp ? mins(lp) : null,
        alvo = ps !== null ? ps : S - ms,
        sair = alvo - d3.min;
      if (hotelT !== null && hotelT > sair)
        av.push(
          cid +
            ': chegada ao hotel ≈ ' +
            fm(hotelT) +
            ' deixa pouco tempo antes de sair para o local (' +
            fm(sair) +
            ').'
        );
      add(
        i,
        sair,
        'Sair do ' +
          hotelLbl +
          ' para o local do show (trajeto ' +
          d3.min +
          ' min' +
          (d3.km ? ', ' + d3.km + ' km' : '') +
          ')',
        1
      );
      if (ps !== null) add(i, ps, 'Passagem de som (informado)', 0);
      else add(i, alvo, 'Chegar ao local (' + ms + ' min antes do show)', 1);
      add(i, S, 'Show (informado)', 0);
      const du = +o.duracao;
      if (du) {
        fim = S + du;
        add(i, fim, 'Fim do show (pela duração informada)', 0);
        add(
          i,
          fim + 30 + d3.min,
          'Chegada ao ' + hotelLbl + ' (30 min de saída do local + trajeto ' + d3.min + ' min)',
          1
        );
      }
    }
    lastEnd = fim !== null ? fim : S;
    lastHotel = hotelP
      ? { ...hotelP, label: hotelP.label == 'hotel' ? 'hotel de ' + cid : hotelP.label }
      : null;
    lastCid = cid;
    cur = { P: lastHotel, t: null };
  }
  const rv = D.trVolta,
    ln = n - 1;
  if (rv && rv.t && lastHotel) {
    const pre = 'Volta: ';
    if (rv.t == 'voo') {
      let A = aero(rv.aA) || aeroPerto(rv.deC || lastCid)[0],
        B = aero(rv.aB) || aeroPerto(D.origem)[0];
      if (!rv.aA && A)
        av.push('Volta: aeroporto de saída sugerido ' + A[0] + ' (' + A[1] + '). Confirme.');
      if (!rv.aB && B)
        av.push('Volta: aeroporto de chegada sugerido ' + B[0] + ' (' + B[1] + '). Confirme.');
      let dep = mins(rv.sai);
      if (!A || !B) av.push('Volta: informe os aeroportos.');
      else if (dep === null) av.push('Volta: informe o horário do voo de volta.');
      else {
        if (lastEnd !== null) while (dep <= lastEnd) dep += 1440;
        const PA = { lat: A[4], lon: A[5] },
          PB = { lat: B[4], lon: B[5] },
          km = Math.round(hav(PA, PB)),
          dv = Math.round((km / VEL) * 60 + 25),
          dzv = (aeroTz(B) - aeroTz(A)) * 60,
          arr = rv.cheg ? mins(rv.cheg) : dep + dv + dzv,
          d1 = await rota(lastHotel, PA);
        {
          const sair = dep - ck - d1.min,
            fimS = lastEnd !== null ? lastEnd + (+D.shows[ln].duracao ? 0 : 0) : null,
            minFim = fimS !== null ? fimS + (+D.shows[ln].duracao ? 0 : 60) : null;
          if (minFim !== null && sair < minFim)
            av.push(
              'Conflito: o voo de volta às ' +
                hm(dep % 1440) +
                ' exige sair do hotel às ' +
                fm(sair) +
                ', mas o último show termina por volta de ' +
                fm(minFim) +
                (+D.shows[ln].duracao ? '' : ' (estimando 1h de show)') +
                '. Confirme o horário do voo ou do show.'
            );
        }
        add(
          ln,
          dep - ck - d1.min,
          pre +
            'sair do hotel para o aeroporto ' +
            A[0] +
            ' (trajeto ' +
            d1.min +
            ' min' +
            (d1.km ? ', ' + d1.km + ' km' : '') +
            '), chegando ' +
            fdur(ck) +
            ' antes do voo',
          1
        );
        add(
          ln,
          dep,
          pre + 'voo ' + (rv.voo ? rv.voo + ' ' : '') + A[0] + ' → ' + B[0] + ' (partida)',
          0
        );
        add(
          ln,
          arr < dep ? arr + 1440 : arr,
          pre +
            'chegada do voo em ' +
            B[0] +
            (rv.cheg ? ' (informado)' : ' (duração ' + fdur(dv) + ')'),
          !rv.cheg
        );
        if (saidaP) {
          const d2 = await rota(PB, saidaP);
          add(
            ln,
            (arr < dep ? arr + 1440 : arr) + 30 + d2.min,
            pre +
              'chegada a ' +
              saidaP.label +
              ' (desembarque 30 min + trajeto ' +
              d2.min +
              ' min)',
            1
          );
        }
      }
    } else {
      let dep = mins(rv.sai);
      if (dep === null) av.push('Volta: informe a hora de saída.');
      else if (saidaP) {
        if (lastEnd !== null) while (dep <= lastEnd) dep += 1440;
        const d = await rota(lastHotel, saidaP);
        add(
          ln,
          dep,
          pre +
            { van: 'van', onibus: 'ônibus', carro: 'carro' }[rv.t] +
            ': saída do hotel (informado)',
          0
        );
        add(
          ln,
          rv.cheg ? mins(rv.cheg) : dep + d.min,
          pre +
            'chegada a ' +
            saidaP.label +
            (rv.cheg
              ? ' (informado)'
              : ' (trajeto ' + d.min + ' min' + (d.km ? ', ' + d.km + ' km' : '') + ')'),
          !rv.cheg
        );
      }
    }
  }
  D.shows.forEach((o, i) => {
    const q = L[i].sort((a, b) => a.m - b.m);
    if (q.length) o.pl = q.map((x) => fm(x.m) + '  ' + x.t + (x.e ? ' ≈' : ''));
  });
  if (est)
    av.unshift(
      'Alguns trajetos foram estimados pela distância em linha reta (sem rota ao vivo). Confira nos mapas antes de sair.'
    );
  return { av: [...new Set(av)] };
}
async function planoRun(b) {
  const t0 = b.textContent;
  b.disabled = true;
  try {
    b.textContent = 'Calculando…';
    const r = await planoCalc((i, n) => {
      b.textContent = 'Calculando ' + i + '/' + n + '…';
    });
    D.planoAv = r.av;
    D.planoTs = Date.now();
    save();
    all();
  } catch (e) {
    D.planoAv = [
      'Não consegui calcular agora: ' + ((e && e.message) || 'erro') + '. Tente de novo.',
    ];
    D.planoTs = Date.now();
    save();
    all();
  } finally {
    b.disabled = false;
    b.textContent = t0;
  }
}
function cidSug(q) {
  cdbInit();
  q = nrmC(q);
  if (q.length < 2) return [];
  let uf = '';
  const tk = q.split(' ');
  if (tk.length > 1 && UFSG.includes(tk[tk.length - 1])) {
    uf = tk.pop().toUpperCase();
    q = tk.join(' ');
  } else if (UFSG.includes(q)) {
    uf = q.toUpperCase();
    q = '';
  }
  const out = [];
  Object.keys(CDB).forEach((k) =>
    CDB[k].forEach((p) => {
      if (uf && p.uf != uf) return;
      const pos = q ? k.indexOf(q) : 0;
      if (pos < 0) return;
      out.push([pos ? 1 : 0, p.cap ? 0 : 1, k, p]);
    })
  );
  out.sort((a, b) => a[0] - b[0] || a[1] - b[1] || (a[2] < b[2] ? -1 : 1));
  return out.slice(0, 15).map((x) => x[3].n + ' - ' + x[3].uf);
}
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t && t.getAttribute && t.getAttribute('list') == 'cidlist') {
    const dl = document.getElementById('cidlist');
    if (dl)
      dl.innerHTML = cidSug(t.value)
        .map((s) => '<option value="' + String(s).replace(/"/g, '&quot;') + '">')
        .join('');
  }
});
