/* ---- sequência em ordem de tempos e movimentos (saída → aeroporto → voo → hotel → show → retorno) ---- */
function ordemDia(o, i) {
  if (!(D.itin || o.tr || o.trv || (o.pl && o.pl.length))) return null;
  const P = (o.pl || [])
      .map((x) => {
        const m = /^(\d\d:\d\d)( \(\+1 dia\))?\s+(.*)$/.exec(x);
        return m ? { h: m[1] + (m[2] ? ' (+1)' : ''), t: m[3] } : null;
      })
      .filter(Boolean),
    take = (re) => {
      const k = P.findIndex((x) => re.test(x.t));
      return k < 0 ? null : P.splice(k, 1)[0];
    },
    T = (x) => (x ? x.h : '—:—'),
    S = [],
    add = (h, t, big) => S.push([h || '—:—', t, big ? 1 : 0]);
  const r = o.tr || null,
    prev = i ? D.shows[i - 1] : null,
    cid = o.cidade || 'show',
    base = D.origem || 'base';
  const mesmo = !!(i && prev && prev.cidade == o.cidade && prev.data == o.data && !r),
    npx = r && r.npax ? ' · ' + r.npax + ' pessoas' : '';
  const lg = r && r.t == 'voo',
    dep = r ? mins(r.sai) : null,
    hs = r && /sa[ií]da do hotel\s*(\d{1,2}:\d{2})/i.exec(r.txt || '');
  /* 1) saída */
  if (!i) {
    const sl = String(o.saidas || '')
      .split('\n')
      .map((x) => x.trim())
      .filter((x) => /\d{1,2}[:h]\d{2}/.test(x));
    if (sl.length)
      sl.forEach((x) => {
        const m = /(\d{1,2})[:h](\d{2})/.exec(x);
        add(
          String(m[1]).padStart(2, '0') + ':' + m[2],
          x
            .replace(/\s*\d{1,2}[:h]\d{2}\s*/, ' ')
            .replace(/\s*·\s*/, ' — ')
            .replace(/\s+/g, ' ')
            .trim()
        );
      });
    else
      add(
        D.saidaHora || T(take(/^(Saída de|Sair de|Van: saída)/)),
        'Saída — ' + (D.saidaLoc || base)
      );
    P.splice(0, P.length, ...P.filter((x) => !/^Saída de /.test(x.t)));
  } else if (mesmo) {
  } else if (r || o.viagem) {
    const sa = take(/^(Sair d.* para o aeroporto|Van: saída|Ônibus: saída|Carro: saída|Sair de)/);
    add(
      hs ? hs[1] : sa ? sa.h : r && r.t != 'voo' ? r.sai : '',
      'Saída do hotel' +
        (prev && prev.hotel ? ' — ' + prev.hotel : ' em ' + (prev ? prev.cidade : base)) +
        (lg ? ' para o aeroporto' + (r.aA ? ' ' + r.aA : '') : '')
    );
  }
  /* 2) aeroporto, voo, chegada, traslado */
  if (lg) {
    const A = aero(r.aA),
      B = aero(r.aB),
      ca = take(/^Chegada ao aeroporto/);
    add(
      ca && r.aA ? ca.h : dep !== null ? hm(dep - (+D.margemAero || 120)) : '',
      'Chegada ao aeroporto' +
        (A ? ' ' + A[0] + ' (' + A[1] + ')' : ' de saída (a definir)') +
        (dep !== null && !ca ? ' · 2h antes do voo' : '')
    );
    add(
      r.sai,
      'VOO' + (r.voo ? ' ' + r.voo : '') + ' · ' + (r.aA || '?') + ' → ' + (r.aB || '?') + npx,
      1
    );
    const cg = take(/^Chegada do voo/);
    add(
      r.cheg || T(cg),
      'Chegada em ' +
        (B ? B[2] + ' · aeroporto ' + B[0] : cid) +
        (cg && /fuso/.test(cg.t) ? '' : '')
    );
    if (o.viagem && /→/.test(o.viagem) && /\d\s*h|\d\s*min/.test(o.viagem))
      add('', o.viagem.replace(/\s*\(estimado\)/, '') + ' (traslado)');
    else add('', 'Saída do aeroporto → hotel (van' + npx + ')');
  } else if (r && r.t) {
    add('', 'Chegada em ' + cid);
  } else if (o.viagem && i) add('', 'Deslocamento até ' + cid + ': ' + vg(o));
  const ch = take(/^Chegada ao (hotel|centro)/);
  if (!mesmo)
    add(T(ch), 'Chegada ao hotel' + (o.hotel ? ' — ' + o.hotel : ' (a definir)') + ' · check-in');
  /* 3) show */
  const sh = take(/^Sair d.* para o local/);
  add(T(sh), 'Saída do hotel para o local do show');
  String(o.passagem || '')
    .split('\n')
    .map((x) => x.trim())
    .filter((x) => /\d{1,2}[:h]\d{2}/.test(x))
    .forEach((x) => {
      const m = /(\d{1,2})[:h](\d{2})/.exec(x);
      add(
        String(m[1]).padStart(2, '0') + ':' + m[2],
        x.replace(/\s*\d{1,2}[:h]\d{2}(\s*[–-]\s*\d{1,2}[:h]\d{2})?\s*/, ' ').trim()
      );
    });
  const cl = take(/^Chegar ao local/);
  add(T(cl), 'Chegada ao local' + (o.local ? ' — ' + o.local : ''));
  const hsh = mins(o.show);
  add(
    o.show || '',
    (o.show && hsh !== null && hsh < 360 ? 'SHOW (madrugada seguinte) · ' : 'SHOW · ') +
      (o.local || 'casa de show a definir'),
    1
  );
  const fm = take(/^Fim do show/);
  if (fm) add(fm.h, 'Fim do show');
  /* 4) retorno ou próximo destino */
  const rt = take(/saída do local/);
  add(T(rt), 'Retorno ao hotel' + (o.hotel ? ' — ' + o.hotel : ''));
  const nx = D.shows[i + 1];
  if (nx && nx.cidade != o.cidade && !(nx.tr && nx.tr.t))
    add('', 'Próximo destino: ' + (nx.cidade || 'próximo show'));
  const rv = o.trv;
  if (rv) {
    const sv = take(/^Volta: sair/);
    add(
      T(sv),
      'Volta — saída do hotel' +
        (rv.t == 'voo' ? ' para o aeroporto' + (rv.aA ? ' ' + rv.aA : '') : '')
    );
    if (rv.txt) add('', String(rv.txt));
    if (rv.t == 'voo') {
      add(
        rv.sai,
        'VOO' +
          (rv.voo ? ' ' + rv.voo : '') +
          ' · ' +
          (rv.aA || '?') +
          ' → ' +
          (rv.aB || '?') +
          (rv.npax ? ' · ' + rv.npax + ' pessoas' : ''),
        1
      );
      const cv = take(/^Volta: chegada do voo/);
      add(rv.cheg || T(cv), 'Chegada em ' + (rv.aB ? rv.aB : base));
    } else add(rv.sai, String(rv.t).toUpperCase() + ' de volta');
    const cb = take(/^Volta: chegada a /);
    add(T(cb), 'Chegada — ' + (D.saidaLoc || base));
  }
  return S;
}
function blocks0() {
  return D.shows.map((o, ix) => {
    const h = mins(o.show),
      s = h !== null && h < 360 ? { ...o, show: o.show + ' (madrugada seguinte)' } : o;
    const c = info(s),
      head = [s.data, semana(s.data), s.cidade].filter(Boolean).join('  '),
      r = [];
    const add = (k, v, big) => v && r.push([k, v, big]);
    const OD = ordemDia(o, ix);
    if (OD) {
      OD.forEach((x) => r.push([x[0], x[1], x[2]]));
      [
        ['CLIMA', s.clima],
        ['ENDEREÇO DO LOCAL', s.endereco],
        ['ENDEREÇO DO HOTEL', s.hotelEnd],
        ['INFO DO HOTEL', s.hotelInfo],
        [
          'TEMPO DO SHOW',
          ((o) => o.duracao && (/^\d+$/.test(String(o.duracao)) ? o.duracao + ' min' : o.duracao))(
            s
          ),
        ],
        ['ATRAÇÕES', s.atracoes],
        ['EQUIPE', s.equipe],
        ['CONTATOS', s.contatos],
        ['INSTAGRAM', s.instagram],
        ['OBS', s.obs],
      ].forEach(([k, v]) => add(k, v));
      return { head, r };
    }
    add('TRANSPORTE', legTexto(s));
    if (D.layout == L[1]) {
      add('VIAGEM', vg(s));
      if (c.sai !== null && c.v !== null) add('CHEGADA', c.chegada + ' (prevista, sem paradas)');
      add(TIP(s.clima) ? 'CLIMA TÍPICO (ESTIMATIVA)' : 'PREVISÃO DO TEMPO', s.clima);
      add('HOTEL', s.hotel);
      add('PASSAGEM DE SOM', s.passagem);
      add('SHOW', (s.show || 'a definir') + '  ' + (s.local || ''), 1);
      add('LOCAL', s.endereco);
      add(
        'TEMPO DO SHOW',
        ((o) => o.duracao && (/^\d+$/.test(String(o.duracao)) ? o.duracao + ' min' : o.duracao))(s)
      );
      add('ENDEREÇO DO HOTEL', s.hotelEnd);
      add('INFO DO HOTEL', s.hotelInfo);
      add('ATRAÇÕES', s.atracoes);
      add('INSTAGRAM', s.instagram);
      add('EQUIPE', s.equipe);
      add('CONTATOS', s.contatos);
      add('OBS', s.obs);
    } else {
      add('SHOW TIME', s.show || 'a definir', 1);
      add(
        'TEMPO DO SHOW',
        ((o) => o.duracao && (/^\d+$/.test(String(o.duracao)) ? o.duracao + ' min' : o.duracao))(s)
      );
      add('CHEGADA PREVISTA (calculada pelo Rotas)', c.chegada);
      Object.keys(F)
        .filter((k) => !['data', 'cidade', 'show', 'duracao', 'trechos', 'saidas'].includes(k))
        .forEach((k) =>
          add(
            { viagem: 'VIAGEM', saidas: 'SAÍDAS', passagem: 'PASSAGEM DE SOM', equipe: 'EQUIPE' }[
              k
            ] || F[k].split(' (')[0].split(' /')[0].toUpperCase(),
            k == 'viagem' ? vg(s) : s[k]
          )
        );
    }
    return { head, r };
  });
}
let cuts = [];
