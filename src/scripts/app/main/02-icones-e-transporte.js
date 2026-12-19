const ICO = {
  pin: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
  alerta: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
  casa: 'M21.9 8.89l-1.05-4.37c-.22-.9-1-1.52-1.91-1.52H5.05c-.9 0-1.69.63-1.9 1.52L2.1 8.89c-.24 1.02-.02 2.06.62 2.88.08.11.19.19.28.29V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-6.94c.09-.09.2-.18.28-.28.64-.82.87-1.87.62-2.89zM13 5.5h1.96l.54 4.52c.05.39-.07.78-.33 1.07-.22.26-.54.41-.95.41-.67 0-1.22-.59-1.22-1.31V5.5zM8.49 10.02L9.04 5.5H11v4.69c0 .72-.55 1.31-1.29 1.31-.34 0-.65-.15-.89-.41-.25-.29-.37-.68-.33-1.07z',
  hotel:
    'M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z',
  mic: 'M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z',
  pessoas:
    'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
  fone: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
  nota: 'M3 18h12v-2H3v2zM3 6v2h18V6H3zm0 7h18v-2H3v2z',
  som: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
  insta:
    'M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  musica: 'M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z',
  regua:
    'M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 10H3V8h2v4h2V8h2v4h2V8h2v4h2V8h2v4h2V8h2v8z',
  relogio:
    'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
  voo: 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500z',
  van: 'M17 5H3c-1.100 0-2 .9-2 2v9h2a3 3 0 0 0 6 0h6a3 3 0 0 0 6 0h2v-5zM3 11V7h4v4zm3 6.500a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm7-6.500H9V7h4zm5 6.500a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zM15 11V7h1l4 4z',
  onibus:
    'M4 16c0 .9.400 1.700 1 2.200V20a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.800c.600-.500 1-1.300 1-2.200V6c0-3.500-3.600-4-8-4s-8 .500-8 4zm3.500 1a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm9 0a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zM18 11H6V6h12z',
};
const EMO = { voo: '✈️', van: '🚐', onibus: '🚌', carro: '🚗' },
  NOME = { voo: 'VOO', van: 'VAN', onibus: 'ÔNIBUS', carro: 'CARRO' };
ICO.carro = ICO.van;
const LOC =
  /\b(?:loc(?:alizador)?(?:\s+do\s+v[ôo]o)?)(?![a-zà-ú])\.?\s*[:\-]?\s*((?=[A-Z0-9]*[A-Z])[A-Z0-9]{5,8})(?![a-zà-ú0-9])/i;
const AIR =
  /\b(?:(gol|latam|azul|voepass)\s*(?:n[º°.]?\s*)?(\d{3,4})?|(G3|LA|AD)\s?(\d{3,4}))(?!\d)/i;
function tipo(t) {
  if (/(^|[^a-zà-ú])(v[ôo]o|a[ée]reo|decolagem)(?![a-zà-ú])/i.test(t)) return 'voo';
  if (/(^|[^a-zà-ú])van(?![a-zà-ú])/i.test(t)) return 'van';
  if (/[ôo]nibus|\bbus\b|\brodov/i.test(t)) return 'onibus';
  const m = AIR.exec(t);
  return m && (m[2] || m[4]) ? 'voo' : '';
}
function legs(o) {
  const out = [];
  const tq = (r, tag) => {
    if (!r || !r.t) return;
    const vm = r.t == 'voo' ? AIR.exec(r.voo || '') : null,
      rot = [
        r.de && r.para ? r.de + ' → ' + r.para : '',
        r.t == 'voo' && r.aA && r.aB ? '(' + r.aA + ' → ' + r.aB + ')' : '',
      ]
        .filter(Boolean)
        .join(' '),
      vv = r.t == 'voo';
    out.push({
      t: r.t,
      txt:
        [
          tag && 'VOLTA',
          rot,
          r.sai && (vv ? 'Voo ' : 'Saída ') + r.sai,
          r.cheg && 'Chegada ' + r.cheg,
          vv && r.voo && !vm && r.voo,
          r.npax && r.npax + ' passageiros',
          r.txt,
        ]
          .filter(Boolean)
          .join('  ·  ') +
        (vv && D.verPax && r.pax
          ? '\nPassageiros: ' +
            String(r.pax)
              .split('\n')
              .map((x) => x.trim())
              .filter(Boolean)
              .join('; ')
          : ''),
      loc: vv
        ? String(r.loc || '')
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, '')
            .slice(0, 8)
        : '',
      cia: vm
        ? (vm[1] || { G3: 'GOL', LA: 'LATAM', AD: 'AZUL' }[vm[3].toUpperCase()]).toUpperCase()
        : '',
      num: vm ? vm[2] || vm[4] || '' : '',
    });
  };
  tq(o.tr, '');
  [o.trechos, o.saidas]
    .join('\n')
    .split('\n')
    .map((v) => v.trim())
    .filter((v) => v && v != 'undefined')
    .forEach((v) => {
      const l = LOC.exec(v),
        resto = v
          .replace(LOC, '')
          .replace(/[\s|;,\-]+$/, '')
          .trim();
      if (l && !resto) {
        const ult = out[out.length - 1];
        if (ult && ult.t == 'voo' && !ult.loc) {
          ult.loc = l[1].toUpperCase();
          return;
        }
        out.push({ t: 'voo', txt: '', loc: l[1].toUpperCase(), cia: '', num: '' });
        return;
      }
      const t = tipo(v) || (l ? 'voo' : ''),
        m = t == 'voo' ? AIR.exec(v) : null;
      out.push({
        t,
        txt: resto,
        loc: l ? l[1].toUpperCase() : '',
        cia: m
          ? (m[1] || { G3: 'GOL', LA: 'LATAM', AD: 'AZUL' }[m[3].toUpperCase()]).toUpperCase()
          : '',
        num: m ? m[2] || m[4] || '' : '',
      });
    });
  tq(o.trv, 'v');
  if (o.pl && o.pl.length && D.verPlano !== false)
    out.push({
      t: '',
      h: 'ROTEIRO DO DIA (ESTIMADO)',
      txt: o.pl.join('\n'),
      loc: '',
      cia: '',
      num: '',
    });
  return out;
}
const legHead = (q) =>
  q.h ||
  (q.t
    ? [NOME[q.t], q.cia && 'Companhia aérea: ' + q.cia, q.num && 'Nº ' + q.num]
        .filter(Boolean)
        .join('  •  ')
    : 'SAÍDA');
const opTxt = (o) =>
  [
    ...legs(o).map((q) => (q.txt || legHead(q)) + (q.loc ? '  ·  LOC ' + q.loc : '')),
    o.hotel && 'Hotel: ' + o.hotel + (o.hotelEnd ? ' (' + o.hotelEnd + ')' : ''),
    o.hotelInfo,
    o.equipe && 'Equipe: ' + o.equipe,
    o.contatos && 'Contatos: ' + o.contatos,
    o.obs,
  ]
    .filter(Boolean)
    .join('\n');
const legTexto = (o) =>
  legs(o)
    .map((q) =>
      [(EMO[q.t] || '🕒') + ' ' + legHead(q), q.txt, q.loc && 'Localizador do voo: ' + q.loc]
        .filter(Boolean)
        .join('\n')
    )
    .join('\n');
const modo = (o) => {
  const f = (q) => q.t == 'van' || q.t == 'onibus';
  return (legs({ saidas: o.saidas }).find(f) || legs(o).find(f) || {}).t || '';
};
function blocks() {
  const real = D;
  D = filtra(real);
  try {
    return blocks0();
  } finally {
    D = real;
  }
}
