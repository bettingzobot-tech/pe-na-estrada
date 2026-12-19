/*DIA_INI*/
/* ===== Dia de viagem: leitor de cronograma do dia + dicionário de palavras (o que o app entende) ===== */
const DIA_K = 'pne_dia_voc';
const DIA_TIPOS = [
  {
    id: 'encontro',
    nome: 'Ponto de encontro',
    cor: '#ef4444',
    p: ['ponto de encontro', 'ponto encontro', 'concentracao', 'encontro'],
  },
  { id: 'saida', nome: 'Saída', cor: '#f59e0b', p: ['saida', 'partida', 'saindo'] },
  {
    id: 'chegada',
    nome: 'Chegada',
    cor: '#10b981',
    p: ['chegada', 'chegando', 'pouso', 'previsao de chegada', 'aterrissagem'],
  },
  {
    id: 'voo',
    nome: 'Voo / embarque',
    cor: '#3b82f6',
    p: ['decolagem', 'embarque', 'desembarque', 'check in', 'checkin', 'voo', 'aeroporto'],
  },
  {
    id: 'fim',
    nome: 'Fim do show / desmontagem',
    cor: '#64748b',
    p: ['final do show', 'fim do show', 'desmontagem', 'encerramento'],
  },
  {
    id: 'passagem',
    nome: 'Montagem / passagem de som',
    cor: '#8b5cf6',
    p: [
      'passagem de som',
      'passagem som',
      'soundcheck',
      'sound check',
      'checksound',
      'check sound',
      'montagem',
      'check line',
      'checkline',
    ],
  },
  {
    id: 'show',
    nome: 'Show',
    cor: '#ec4899',
    p: [
      'show time',
      'showtime',
      'horario de palco',
      'horario do palco',
      'palco',
      'show',
      'apresentacao',
    ],
  },
  {
    id: 'hotel',
    nome: 'Hotel',
    cor: '#14b8a6',
    p: ['hotel', 'hospedagem', 'check out', 'checkout'],
  },
  {
    id: 'refeicao',
    nome: 'Refeição',
    cor: '#84cc16',
    p: ['almoco', 'jantar', 'cafe da manha', 'refeicao', 'lanche'],
  },
  { id: 'camarim', nome: 'Camarim', cor: '#a855f7', p: ['camarim', 'camarins'] },
];
const DIA_CAMPOS = [
  {
    id: 'voo',
    nome: 'Voo',
    sec: 'voo',
    p: ['voo', 'flight', 'cia', 'companhia', 'companhia aerea', 'numero do voo'],
  },
  { id: 'partida', nome: 'Partida (voo)', sec: 'voo', p: ['partida', 'horario de partida'] },
  { id: 'chegada', nome: 'Chegada (voo)', sec: 'voo', p: ['chegada', 'horario de chegada'] },
  { id: 'rota', nome: 'Origem e destino', sec: 'voo', p: ['origem destino', 'trecho', 'rota'] },
  { id: 'aeronave', nome: 'Aeronave', sec: 'voo', p: ['aeronave', 'equipamento'] },
  {
    id: 'loc',
    nome: 'Localizador',
    sec: 'voo',
    sens: 1,
    p: [
      'localizador',
      'loc',
      'pnr',
      'codigo da reserva',
      'codigo de reserva',
      'reserva',
      'booking',
    ],
  },
  { id: 'assento', nome: 'Assento', sec: 'voo', sens: 1, p: ['assento', 'assentos', 'poltrona'] },
  { id: 'bagagem', nome: 'Bagagem', sec: 'voo', p: ['bagagem', 'franquia'] },
  {
    id: 'hotel',
    nome: 'Hotel',
    sec: 'hotel',
    p: ['hotel', 'hospedagem', 'hospedagem equipe', 'hospedagem banda', 'pousada'],
  },
  { id: 'telefone', nome: 'Telefone', sec: 'ctx', p: ['telefone', 'tel', 'fone', 'celular'] },
  { id: 'endereco', nome: 'Endereço', sec: 'ctx', p: ['endereco', 'end', 'local endereco'] },
  {
    id: 'refeicoes',
    nome: 'Restaurante / refeições',
    sec: 'hotel',
    p: ['restaurante', 'restaurante hotel', 'refeicoes', 'cafe da manha'],
  },
  { id: 'roomservice', nome: 'Room service', sec: 'hotel', p: ['room service'] },
  {
    id: 'internet',
    nome: 'Internet / TV',
    sec: 'hotel',
    p: ['internet tv a cabo', 'internet', 'wifi', 'tv a cabo'],
  },
  {
    id: 'distancia',
    nome: 'Distância até o local',
    sec: 'geral',
    p: ['distancia', 'distancia local show', 'distancia ate o local', 'distancia ate o show'],
  },
  { id: 'evento', nome: 'Evento', sec: 'evento', p: ['nome do evento', 'evento'] },
  {
    id: 'local',
    nome: 'Local do show',
    sec: 'evento',
    p: ['local', 'local do show', 'local do evento', 'casa', 'venue'],
  },
  {
    id: 'programacao',
    nome: 'Programação',
    sec: 'evento',
    p: ['programacao', 'line up', 'lineup', 'atracoes', 'abertura da casa'],
  },
  {
    id: 'horarioshow',
    nome: 'Horário do show',
    sec: 'evento',
    p: ['horario do show', 'horario de show'],
  },
  { id: 'participacao', nome: 'Participação', sec: 'evento', p: ['participacao'] },
  { id: 'publico', nome: 'Público estimado', sec: 'evento', p: ['publico', 'publico estimado'] },
  {
    id: 'passagemsom',
    nome: 'Montagem / passagem de som',
    sec: 'evento',
    p: [
      'montagem passagem de som',
      'montagem',
      'passagem de som',
      'passagem som',
      'horario passagem som e montagem',
      'checksound',
    ],
  },
  {
    id: 'figurino',
    nome: 'Figurino',
    sec: 'evento',
    p: ['figurino', 'figurino banda', 'uniforme', 'roupa'],
  },
  {
    id: 'saidahotel',
    nome: 'Saída do hotel',
    sec: 'geral',
    p: ['horario saida hotel', 'saida do hotel', 'saida hotel', 'horario de saida'],
  },
  { id: 'datasaida', nome: 'Data de saída', sec: 'geral', p: ['data de saida', 'data da saida'] },
  { id: 'dataevento', nome: 'Data do evento', sec: 'geral', p: ['data do evento', 'data'] },
  {
    id: 'clima',
    nome: 'Previsão do tempo',
    sec: 'geral',
    p: ['previsao do tempo', 'previsao', 'clima', 'maxima', 'minima'],
  },
  {
    id: 'transporte',
    nome: 'Transporte',
    sec: 'geral',
    p: [
      'transporte',
      'van',
      'translado',
      'traslado',
      'onibus',
      'fretamento',
      'frete',
      'transporte local',
    ],
  },
  {
    id: 'contato',
    nome: 'Contato',
    sec: 'contatos',
    p: ['contato', 'contatos', 'produtor', 'producao', 'responsavel'],
  },
  {
    id: 'obs',
    nome: 'Observação',
    sec: 'avisos',
    p: ['obs', 'observacao', 'observacoes', 'atencao', 'aviso'],
  },
  {
    id: 'valor',
    nome: 'Diárias / cachê / valores',
    sec: 'geral',
    sens: 1,
    p: ['diaria', 'diarias', 'cache', 'excesso', 'valor', 'honorarios'],
  },
];
const DIA_SEC = [
  ['voo', 'Voo'],
  ['hotel', 'Hotel'],
  ['evento', 'Evento'],
  ['geral', 'Informações gerais'],
  ['contatos', 'Contatos'],
  ['avisos', 'Avisos'],
  ['outros', 'Outras informações'],
];
function diaCustom() {
  try {
    return JSON.parse(localStorage.getItem(DIA_K) || '[]').filter((x) => x && x.w && x.a);
  } catch (e) {
    return [];
  }
}
function diaCustomSalva(a) {
  try {
    localStorage.setItem(DIA_K, JSON.stringify(a.slice(0, 200)));
  } catch (e) {}
}
function diaVoc() {
  const cu = diaCustom(),
    tp = DIA_TIPOS.map((t) => ({ ...t, p: t.p.slice() })),
    cp = DIA_CAMPOS.map((c) => ({ ...c, p: c.p.slice() }));
  cu.forEach((x) => {
    const [k, id] = x.a.split(':'),
      l = k == 'tipo' ? tp : cp,
      o = l.find((q) => q.id == id);
    if (o && !o.p.includes(nz(x.w))) o.p.push(nz(x.w));
  });
  return { tp, cp };
}
const DIA_T =
  /([01]?\d|2[0-3])(?:\s*[:hH]\s*([0-5]\d)|\s*[hH](?![A-Za-zÀ-ú0-9]))(?:\s*hs?(?![A-Za-zÀ-ú]))?/;
const DIA_TL = new RegExp('^\\s*[(\\[]?\\s*' + DIA_T.source);
const lim = (s) => {
  s = String(s || '').replace(/^[\s\-–—:|.]+|[\s\-–—:|.]+$/g, '');
  const a = (s.match(/\(/g) || []).length,
    b = (s.match(/\)/g) || []).length;
  if (b > a) s = s.replace(/\)+$/, (m) => m.slice(0, m.length - (b - a)));
  if (a > b) s += ')'.repeat(a - b);
  return s;
};
const DIA_TP = new RegExp('^' + DIA_T.source);
const dm = (h, m) => String(h).padStart(2, '0') + ':' + String(m || 0).padStart(2, '0');
function diaTempos(s) {
  const r = [],
    re = new RegExp(DIA_T.source, 'g');
  let m;
  while ((m = re.exec(s)))
    r.push({ i: m.index, l: m[0].length, h: dm(m[1], m[2]), mn: +m[1] * 60 + +(m[2] || 0) });
  return r;
}
function diaBonito(s) {
  s = String(s || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!s || /[a-zà-ú]/.test(s)) return s;
  const peq = /^(de|da|do|das|dos|e|a|o|no|na|em|para|pra|x|com|ate|as|ao)$/i;
  return s
    .toLowerCase()
    .split(' ')
    .map((w, i) => {
      const o = s.split(' ')[i] || w;
      if (i > 0 && peq.test(w)) return w;
      if (o.length <= 3 && /^[A-ZÀ-Ú]+$/.test(o) && !peq.test(w) && !/^(sao|rio)$/i.test(w))
        return o;
      return w.replace(/(^|[(\/\-])([a-zà-ú])/g, (a, b, c) => b + c.toUpperCase());
    })
    .join(' ');
}
function diaTipo(txt, V) {
  const n = ' ' + nz(txt) + ' ';
  for (const t of V.tp) for (const w of t.p) if (n.includes(' ' + w + ' ')) return t;
  return null;
}
function diaCampo(lab, V) {
  const n = nz(lab);
  if (!n) return null;
  for (const c of V.cp) if (c.p.includes(n)) return c;
  let best = null,
    bl = 0;
  for (const c of V.cp)
    for (const w of c.p)
      if (n.startsWith(w + ' ') && w.length > bl) {
        best = c;
        bl = w.length;
      }
  return best;
}
const DIA_SECR = {
  cronograma: 'linha',
  hospedagem: 'hotel',
  'evento palco': 'evento',
  evento: 'evento',
  contatos: 'contatos',
  atencao: 'avisos',
  observacoes: 'avisos',
};
const DIA_DATAL =
  /^\d{1,2}\s*\/\s*\d{1,2}(?:\s*\/\s*\d{2,4})?\s*[-–—]\s*(segunda|ter[çc]a|quarta|quinta|sexta|s[áa]bado|domingo)/i;
const DIA_FONE = /\(?\d{2}\)?[\s.\-]{0,2}\d{4,5}[\s.\-]{0,2}\d{4}/;
const DIA_OUTRO = { nome: 'Outro', cor: '#94a3b8' };
function diaLer(txt) {
  const V = diaVoc(),
    m = { titulo: '', sub: '', data: '', dias: [], nao: [], pax: 0 };
  const L0 = String(txt || '')
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, ' | ')
    .split('\n')
    .map((l) => l.replace(/\s+\|\s+\|\s+/g, ' | ').trim())
    .filter(Boolean);
  const novoDia = (cab) => ({
    cab: cab || '',
    itens: [],
    sec: { voo: [], hotel: [], evento: [], geral: [], contatos: [], avisos: [], outros: [] },
  });
  let climaNx = false,
    d = novoDia(''),
    ctx = 'geral',
    modo = 'linha',
    grupo = '',
    ult = null,
    cont = 0;
  m.dias.push(d);
  const vazio = (x) => !x.itens.length && !Object.values(x.sec).some((a) => a.length);
  const add = (sec, k, v, extra) => {
    const o = { k, v: String(v).trim(), ...(extra || {}) };
    d.sec[sec].push(o);
    ult = o;
    cont++;
  };
  const item = (h, mn, txt, fim) => {
    const t = diaTipo(txt, V);
    let loc = '';
    txt = txt.replace(
      /\bLOC(?:ALIZADOR)?\s*:?\s*[A-Z0-9]{5,7}(?:\s*\/\s*[A-Z0-9]{5,7})*/gi,
      (x) => {
        loc = x;
        return '';
      }
    );
    d.itens.push({
      h,
      mn,
      txt: diaBonito(lim(txt)),
      fim: fim || '',
      tipo: t ? t.id : '',
      loc: loc.trim(),
    });
    cont++;
  };
  const pega = (rest) => {
    let fim = '';
    const r = /^\s*(?:às|as|a|até|ate|-|–)\s*/i.exec(rest);
    if (r) {
      const t = DIA_TP.exec(rest.slice(r[0].length));
      if (t) {
        fim = dm(t[1], t[2]);
        rest = rest.slice(r[0].length + t[0].length);
      }
    }
    return [rest, fim];
  };
  for (let i = 0; i < L0.length; i++) {
    let L = L0[i].replace(/^[\s*•·\-–—]+|\*+$/g, '').trim();
    if (!L) continue;
    const n = nz(L);
    if (/^(informacoes sujeitas|boa viagem|fonte )/.test(n) || /^(.)\1{7,}$/i.test(L)) continue;
    if (/^previsao do tempo\b/.test(n) && !/[:|]/.test(L)) {
      climaNx = true;
      continue;
    }
    const cn = climaNx;
    climaNx = false;
    if (
      cn &&
      !/[:|]/.test(L) &&
      !DIA_TL.test(L) &&
      !DIA_FONE.test(L) &&
      /[a-zà-ú]{3}/i.test(L) &&
      !diaCampo(L, V)
    ) {
      add('geral', 'Previsão do tempo', L);
      ult.clima = 1;
      continue;
    }
    {
      const mx =
        /^m[aá]xima\s*:?\s*(\d+)?(?:.*?m[ií]nima\s*:?\s*(\d+))?/i.exec(L) ||
        /^m[ií]nima\s*:?\s*(\d+)/i.exec(L);
      if (/^m[aá]xima|^m[ií]nima/i.test(L)) {
        const a = /m[aá]xima\s*:?\s*(\d+)/i.exec(L),
          b = /m[ií]nima\s*:?\s*(\d+)/i.exec(L),
          t = [a ? 'máx. ' + a[1] + '°C' : '', b ? 'mín. ' + b[1] + '°C' : '']
            .filter(Boolean)
            .join(' · ');
        if (t) {
          const c = d.sec.geral.find((x) => x.clima);
          if (c) c.v += ' · ' + t;
          else add('geral', 'Previsão do tempo', t);
          if (!c) ult.clima = 1;
          continue;
        } else continue;
      }
    }
    if (DIA_SECR[n]) {
      const s = DIA_SECR[n];
      if (s == 'hotel' || s == 'evento') ctx = s;
      else modo = s;
      if (s == 'hotel' || s == 'evento') modo = 'linha';
      grupo = '';
      continue;
    }
    if (DIA_DATAL.test(L)) {
      if (!m.data && vazio(d) && !m.dias.slice(0, -1).length) {
        m.data = L.replace(/\s*[-–—]\s*/, ' – ');
        continue;
      }
      if (vazio(d)) {
        d.cab = L;
      } else {
        d = novoDia(L);
        m.dias.push(d);
      }
      ctx = 'geral';
      modo = 'linha';
      grupo = '';
      continue;
    }
    if (!m.titulo && vazio(d) && !DIA_TL.test(L)) {
      m.titulo = L.replace(/\*/g, '');
      continue;
    }
    if (
      m.titulo &&
      !m.sub &&
      vazio(d) &&
      !DIA_TL.test(L) &&
      !/[:|]/.test(L) &&
      !diaCampo(L, V) &&
      !/^\d{1,2}\s*\/\s*\d/.test(L) &&
      !/^\d\s*[º°o]\s*[-–]/.test(L) &&
      L.length < 70 &&
      !DIA_SECR[n]
    ) {
      m.sub = L;
      continue;
    }
    if (!m.data && vazio(d) && /^\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{2,4}\s*$/.test(L)) {
      m.data = L;
      continue;
    }
    if (
      /\b[A-Z0-9]{6}\b\s+\d{1,2}[A-F]\b/.test(L) ||
      /^\d{1,2}\s*\|?\s*[A-ZÀ-Ú][A-ZÀ-Ú ]{6,}\s*\|?\s*[A-Z0-9]{6}\b/.test(L)
    ) {
      m.pax++;
      continue;
    }
    {
      const lc = /^(\d)\s*[º°o]\s*[-–]\s*(.+)$/.exec(L);
      if (lc) {
        add('evento', 'Local ' + lc[1] + 'º', diaBonito(lc[2]));
        continue;
      }
    }
    if (
      ult &&
      !ult.livre &&
      /^(av\.?|avenida|rua|r\.|rod\.?|rodovia|al\.?|alameda|pra[çc]a|estrada|travessa)\s/i.test(
        L
      ) &&
      !/[:|]/.test(L)
    ) {
      ult.v += ' — ' + L;
      continue;
    }
    const tl = DIA_TL.exec(L);
    if (tl) {
      let [rest, fim] = pega(L.slice(tl[0].length));
      rest = rest.replace(/^[\s\-–—:|.]+/, '');
      if (rest) {
        item(dm(tl[1], tl[2]), +tl[1] * 60 + +(tl[2] || 0), rest, fim);
        continue;
      }
      const prev = d.sec.outros[d.sec.outros.length - 1];
      if (prev && prev.livre && prev === ult) {
        d.sec.outros.pop();
        ult = null;
        item(dm(tl[1], tl[2]), +tl[1] * 60 + +(tl[2] || 0), prev.v, fim);
        continue;
      }
    }
    let lab = '',
      val = '',
      mm = /^([^:|]{1,70}?)\s*(?:\||(?<!\d):|:(?!\d))\s*(\S.*)$/.exec(L);
    if (mm) {
      lab = mm[1].trim();
      val = mm[2].trim();
    } else {
      const lc = diaCampo(L, V);
      const nx = (L0[i + 1] || '').trim();
      if (
        nx &&
        !DIA_SECR[nz(nx)] &&
        ((lc && nz(L) == lc.p.find((w) => w == nz(L))) || (diaTipo(L, V) && DIA_TL.test(nx))) &&
        !/[:|]/.test(L)
      ) {
        lab = L;
        val = nx;
        i++;
      }
    }
    if (lab) {
      const c = diaCampo(lab, V),
        ts = diaTempos(val);
      if (
        (c && c.id != 'partida' && c.id != 'chegada') ||
        (c && ctx == 'voo') ||
        (c && c.id == 'partida') ||
        (c && c.id == 'chegada')
      ) {
        let sec =
          c.sec == 'ctx'
            ? ctx == 'hotel'
              ? 'hotel'
              : ctx == 'evento'
                ? 'evento'
                : 'geral'
            : c.sec;
        if (c.id == 'contato' || (DIA_FONE.test(val) && sec == 'geral')) sec = 'contatos';
        if (c.id == 'voo' || c.id == 'hotel' || c.id == 'local' || c.id == 'evento')
          ctx = c.id == 'voo' ? 'voo' : c.id == 'hotel' ? 'hotel' : 'evento';
        if ((c.id == 'partida' || c.id == 'chegada') && ctx != 'voo' && ts.length) {
          item(
            ts[0].h,
            ts[0].mn,
            (c.id == 'partida' ? 'Saída' : 'Chegada') + ' ' + val.replace(DIA_T, '').trim()
          );
          continue;
        }
        if (c.id == 'programacao' || c.id == 'horarioshow') {
          const q = /hor[áa]rio\s+(?:do\s+)?show\s*:?\s*/i.exec(val),
            t0 = q && DIA_TL.exec(val.slice(q.index + q[0].length));
          if (t0) {
            const [, fim] = pega(val.slice(q.index + q[0].length + t0[0].length));
            item(dm(t0[1], t0[2]), +t0[1] * 60 + +(t0[2] || 0), 'Show', fim);
          }
        }
        if (c.id == 'horarioshow' && ts.length) {
          item(ts[0].h, ts[0].mn, 'Show', ts[1] ? ts[1].h : '');
          continue;
        }
        if (c.id == 'passagemsom' && ts.length) {
          const [, fm] = pega(val.slice(ts[0].i + ts[0].l));
          item(ts[0].h, ts[0].mn, 'Montagem / passagem de som', fm);
          continue;
        }
        add(sec, c.id == 'contato' ? diaBonito(lab) : c.nome, val, c.sens ? { sens: 1 } : null);
        if (c.id == 'programacao') ult.prog = 1;
        continue;
      }
      const t = diaTipo(lab, V);
      if (t && ts.length) {
        const rest = lim(
          pega(val.slice(ts[0].i + ts[0].l))[0].replace(/^\s*(?:as|às|das|no|na)\s+/i, '')
        );
        {
          const [, fm] = pega(val.slice(ts[0].i + ts[0].l));
          item(ts[0].h, ts[0].mn, lab + (rest ? ' · ' + rest : ''), fm);
        }
        continue;
      }
      if (DIA_FONE.test(val) || (modo == 'contatos' && !t)) {
        add('contatos', (grupo ? grupo + ' · ' : '') + diaBonito(lab), val);
        continue;
      }
      if (t && !ts.length) {
        add('outros', diaBonito(lab), val);
        continue;
      }
      if (modo == 'avisos') {
        add('avisos', '', L);
        continue;
      }
      add('outros', diaBonito(lab), val);
      m.nao.push(lab);
      continue;
    }
    if (/R\$\s*\d/.test(L) && !/[:|]/.test(L)) {
      add('geral', 'Valores', L, { sens: 1 });
      continue;
    }
    if (ult && ult.prog && diaTempos(L).length && !diaCampo(L, V)) {
      ult.v += '\n' + L;
      continue;
    }
    if (ult && /^\(?\d{2}\)?[\s.\-]?\d{4,5}/.test(L)) {
      ult.v += ' · ' + L;
      continue;
    }
    if (modo == 'avisos' || /^(obs|aten[çc][ãa]o)\b/i.test(L)) {
      add('avisos', '', L.replace(/^(obs|aten[çc][ãa]o)\s*:?\s*/i, ''));
      continue;
    }
    if (modo == 'contatos' && !DIA_FONE.test(L) && L.length < 40 && L == L.toUpperCase()) {
      grupo = diaBonito(L);
      continue;
    }
    const tp = diaTipo(L, V);
    if (tp && L.length < 120 && DIA_TL.test(L) === false && diaTempos(L).length) {
      const ts = diaTempos(L);
      item(ts[0].h, ts[0].mn, L.replace(new RegExp(DIA_T.source), '').trim());
      continue;
    }
    d.sec.outros.push({ k: '', v: diaBonito(L), livre: 1 });
    ult = d.sec.outros[d.sec.outros.length - 1];
    cont++;
  }
  m.dias = m.dias.filter((x) => !vazio(x) || x.cab);
  m.dias.forEach((x) => {
    let w = 0,
      pv = -1e9;
    x.itens.forEach((q) => {
      if (q.mn < pv - 120 && q.mn < 360) w++;
      pv = q.mn;
      q.k = q.mn + w * 1440;
    });
    x.itens.sort((a, b) => a.k - b.k);
  });
  m.nao = [...new Set(m.nao)];
  m.n = cont;
  return m;
}
function diaDetecta(t) {
  const L = String(t || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (L.length < 4) return false;
  const V = diaVoc();
  let sc = 0,
    shows = 0;
  if (/^\W*cronograma\s+de\s+viagem/i.test(L[0])) sc += 4;
  L.forEach((l) => {
    const s = l.replace(/^[\s*•\-–—]+/, '');
    if (DIA_TL.test(s) && /[-–—:]\s*\S/.test(s.slice(3, 12) + ' ')) sc++;
    else {
      const mm = /^([^:|]{1,50}?)\s*[:|]\s*\S/.exec(s);
      if (mm && diaCampo(mm[1], V)) sc++;
      else if (diaCampo(s, V) && s.length < 30) sc++;
    }
    if (/^\d{1,2}\s*\/\s*\d{1,2}(?:\s*\/\s*\d{2,4})?\s+\S.*\d{1,2}\s*[:h]\s*\d{0,2}/.test(s))
      shows++;
  });
  const ds = new Set();
  L.forEach((l) => {
    const mm = /\b(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{2,4}))?/.exec(l);
    if (mm && !/^cronograma/i.test(l)) ds.add(+mm[1] + '/' + +mm[2]);
  });
  const forte = /^\W*cronograma\s+de\s+viagem/i.test(L[0]);
  if (!forte && /show\s*time|local\s+do\s+show|^\W*atra[çc][õo]es\s*:/im.test(t)) return false;
  return sc >= 5 && shows < 2 && (forte || ds.size < 2);
}
/* ---- desenho ---- */
function diaDesenha(g, m, o, H) {
  const W = 1080,
    P = 48,
    th = T[D.tema] || T.Azul,
    bg = th[0],
    ink = th[2],
    sub = th[5],
    ca = th[3],
    cb = th[4],
    hc = lum(cb) < 120 ? '#ffffff' : '#080b18',
    F = (w, s) => `${w} ${s}px "Plus Jakarta Sans", sans-serif`;
  const wr = (t, mw, f) => {
    g.font = f;
    const out = [];
    String(t)
      .split('\n')
      .forEach((par) => {
        let cur = '';
        par.split(/\s+/).forEach((w) => {
          const q = cur ? cur + ' ' + w : w;
          if (g.measureText(q).width > mw && cur) {
            out.push(cur);
            cur = w;
          } else cur = q;
        });
        out.push(cur);
      });
    return out;
  };
  if (H) {
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
  }
  let y = 0;
  const tl = wr(m.titulo || 'Cronograma de viagem', W - 2 * P, F(800, 52)),
    sl = m.sub ? wr(m.sub, W - 2 * P, F(800, 40)) : [],
    hh = 44 + tl.length * 62 + (sl.length ? sl.length * 50 + 6 : 0) + (m.data ? 46 : 0) + 34;
  if (H) {
    const gr = g.createLinearGradient(0, 0, W, hh);
    gr.addColorStop(0, ca);
    gr.addColorStop(1, cb);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, hh);
  }
  y = 44;
  g.textBaseline = 'top';
  g.textAlign = 'left';
  if (H) g.fillStyle = hc;
  tl.forEach((l) => {
    g.font = F(800, 52);
    if (H) g.fillText(l.toUpperCase(), P, y);
    y += 62;
  });
  if (sl.length) {
    y += 6;
    sl.forEach((l) => {
      g.font = F(800, 40);
      if (H) g.fillText(l, P, y);
      y += 50;
    });
  }
  if (m.data) {
    g.font = F(700, 32);
    if (H) g.fillText(m.data, P, y + 4);
    y += 46;
  }
  y = hh + 30;
  const sens = !!o.sens;
  m.dias.forEach((d, di) => {
    if (m.dias.length > 1 || d.cab) {
      const l = wr(d.cab || 'Dia ' + (di + 1), W - 2 * P, F(800, 34));
      if (H) {
        g.fillStyle = ca;
      }
      l.forEach((q) => {
        g.font = F(800, 34);
        if (H) g.fillText(q, P, y);
        y += 44;
      });
      y += 8;
    }
    if (d.itens.length) {
      g.font = F(800, 26);
      if (H) {
        g.fillStyle = sub;
      }
      if (H) g.fillText('HORÁRIOS', P, y);
      y += 40;
      const y0 = y;
      d.itens.forEach((q) => {
        const cor = (DIA_TIPOS.find((t) => t.id == q.tipo) || DIA_OUTRO).cor,
          ls = wr(q.txt + (sens && q.loc ? ' · ' + q.loc : ''), W - P - 260 - P, F(700, 34)),
          rh = Math.max(60, ls.length * 44 + 16);
        if (H) {
          g.fillStyle = ink;
          g.font = F(800, 42);
          g.textAlign = 'left';
          g.fillText(q.h, P, y + 4);
          if (q.fim) {
            g.fillStyle = sub;
            g.font = F(700, 24);
            g.fillText('até ' + q.fim, P, y + 52);
          }
          g.fillStyle = cor;
          g.beginPath();
          g.arc(P + 196, y + 26, 11, 0, 7);
          g.fill();
          g.fillStyle = ink;
          g.font = F(700, 34);
          ls.forEach((l, k) => g.fillText(l, P + 226, y + 4 + k * 44));
        }
        y += rh + (q.fim ? 14 : 0);
      });
      if (H) {
        g.strokeStyle = sub;
        g.globalAlpha = 0.25;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(P + 196, y0 + 26);
        g.lineTo(P + 196, y - 40);
        g.stroke();
        g.globalAlpha = 1;
      }
      y += 14;
    }
    DIA_SEC.forEach(([sk, sn]) => {
      let a = d.sec[sk].filter((x) => sens || !x.sens);
      if (!a.length) return;
      const ins = [];
      let hgt = 66;
      a.forEach((x) => {
        const kl = x.k ? wr(x.k, W - 4 * P, F(800, 24)) : [],
          vl = wr(x.v, W - 4 * P, F(600, 32));
        ins.push([kl, vl]);
        hgt += (kl.length ? kl.length * 30 : 0) + vl.length * 42 + 14;
      });
      if (H) {
        g.fillStyle = ink;
        g.globalAlpha = 0.06;
        const r = (x, yy, w, h, rr) => {
          g.beginPath();
          g.moveTo(x + rr, yy);
          g.arcTo(x + w, yy, x + w, yy + h, rr);
          g.arcTo(x + w, yy + h, x, yy + h, rr);
          g.arcTo(x, yy + h, x, yy, rr);
          g.arcTo(x, yy, x + w, yy, rr);
          g.closePath();
          g.fill();
        };
        r(P, y, W - 2 * P, hgt, 22);
        g.globalAlpha = 1;
        g.fillStyle = ca;
        g.font = F(800, 26);
        g.fillText(sn.toUpperCase(), P + 26, y + 20);
      }
      let yy = y + 60;
      ins.forEach(([kl, vl]) => {
        kl.forEach((l) => {
          if (H) {
            g.fillStyle = sub;
            g.font = F(800, 24);
            g.fillText(l.toUpperCase(), P + 26, yy);
          }
          yy += 30;
        });
        vl.forEach((l) => {
          if (H) {
            g.fillStyle = ink;
            g.font = F(600, 32);
            g.fillText(l, P + 26, yy);
          }
          yy += 42;
        });
        yy += 14;
      });
      y += hgt + 22;
    });
    y += 10;
  });
  const rod = [
    (D.prodNome || '').trim() ? 'Produtor: ' + D.prodNome.trim() : '',
    (D.prodTel || '').trim(),
    (D.rodape || '').trim(),
  ]
    .filter(Boolean)
    .join('  ·  ');
  g.font = F(600, 20);
  if (H) {
    g.save();
    g.globalAlpha = 0.85;
    g.fillStyle = sub;
    g.fillText('Informações sujeitas a alteração.', P, y);
    if (rod) g.fillText(rod, P, y + 28);
    g.restore();
  }
  y += (rod ? 28 : 0) + 44;
  return Math.ceil(y);
}
let DIA_M = null;
function diaTexto(m, sens) {
  const o = [];
  o.push('*' + (m.titulo || 'CRONOGRAMA DE VIAGEM').toUpperCase() + '*');
  if (m.sub) o.push(m.sub);
  if (m.data) o.push(m.data);
  m.dias.forEach((d) => {
    o.push('');
    if (d.cab) o.push('*' + d.cab + '*');
    if (d.itens.length) {
      o.push('*HORÁRIOS*');
      d.itens.forEach((q) =>
        o.push(
          q.h + (q.fim ? '–' + q.fim : '') + ' — ' + q.txt + (sens && q.loc ? ' · ' + q.loc : '')
        )
      );
    }
    DIA_SEC.forEach(([sk, sn]) => {
      const a = d.sec[sk].filter((x) => sens || !x.sens);
      if (!a.length) return;
      o.push('');
      o.push('*' + sn.toUpperCase() + '*');
      a.forEach((x) => o.push((x.k ? x.k + ': ' : '') + x.v));
    });
  });
  o.push('');
  o.push('_Informações sujeitas a alteração._');
  return o.join('\n');
}
function diaRender() {
  const m = DIA_M;
  if (!m) return;
  const sens = $('#dia-sens') && $('#dia-sens').checked,
    sc = document.createElement('canvas');
  sc.width = 1080;
  sc.height = 100;
  const H = diaDesenha(sc.getContext('2d'), m, { sens }, 0),
    cv = $('#dia-cv');
  cv.width = 1080;
  cv.height = H;
  diaDesenha(cv.getContext('2d'), m, { sens }, H);
  const hid = m.dias.reduce(
    (s, d) => s + Object.values(d.sec).reduce((a, l) => a + l.filter((x) => x.sens).length, 0),
    0
  );
  $('#dia-info').innerHTML =
    `<b>${m.n}</b> informações reconhecidas em ${m.dias.length} ${m.dias.length == 1 ? 'dia' : 'dias'}.${hid && !sens ? ' ' + hid + ' item(ns) sensível(is) (localizador, assento, valores) ficaram escondidos da imagem.' : ''}${m.pax ? ' A lista de passageiros (' + m.pax + ' linhas) não é usada na imagem, por privacidade.' : ''}`;
  const opts =
    '<optgroup label="Horário na linha do tempo">' +
    DIA_TIPOS.map((t) => `<option value="tipo:${t.id}">${esc(t.nome)}</option>`).join('') +
    '</optgroup><optgroup label="Campo (nome: valor)">' +
    DIA_CAMPOS.map((c) => `<option value="campo:${c.id}">${esc(c.nome)}</option>`).join('') +
    '</optgroup>';
  $('#dia-nao').innerHTML = m.nao.length
    ? '<b>Palavras que não reconheci</b> (ficaram em "Outras informações"). Diga o que significam:' +
      m.nao
        .map(
          (w, i) =>
            `<div class="bar" style="align-items:center"><span><b>${esc(w)}</b> =</span><select data-dia-ens="${i}">${opts}</select><button data-a="dia-ens" data-i="${i}">Ensinar</button></div>`
        )
        .join('')
    : '';
  $('#dia-out').hidden = false;
}
function diaVocPainel() {
  const V = diaVoc(),
    q = nz(($('#dia-busca') && $('#dia-busca').value) || ''),
    cu = diaCustom(),
    f = (p) => !q || p.includes(q),
    chip = (w, x) =>
      `<span class="chip" style="display:inline-block;margin:3px"><b>${esc(w)}</b>${x || ''}</span>`;
  let h =
    '<p><b>Horários da linha do tempo.</b> Quando uma linha tem hora (ex.: 09H20 - ...), o app usa estas palavras para dar a cor e o tipo:</p>' +
    V.tp
      .map((t) => {
        const a = t.p.filter(f);
        return a.length
          ? `<div style="margin:8px 0"><b><span style="color:${t.cor}">●</span> ${esc(t.nome)}</b><br>${a.map((w) => chip(w)).join('')}</div>`
          : '';
      })
      .join('');
  h +=
    '<p><b>Campos.</b> Quando a linha é "palavra: valor" (ou "palavra | valor"), o app reconhece estas palavras:</p>' +
    V.cp
      .map((c) => {
        const a = c.p.filter(f);
        return a.length
          ? `<div style="margin:8px 0"><b>${esc(c.nome)}</b>${c.sens ? ' <small>(sensível: escondido por padrão)</small>' : ''}<br>${a.map((w) => chip(w)).join('')}</div>`
          : '';
      })
      .join('');
  if (typeof SIN != 'undefined') {
    h +=
      '<p><b>No texto de shows (aba Criar).</b> Rótulos que o leitor de shows traduz:</p>' +
      SIN.map(([o, mo, al]) => {
        const a = al.split('|').filter(f);
        return a.length
          ? `<details style="margin:6px 0"><summary><b>${esc(o)}</b> <small>(${a.length} palavras)</small></summary>${a.map((w) => chip(w)).join('')}</details>`
          : '';
      }).join('');
  }
  h +=
    '<p><b>Minhas palavras</b></p>' +
    (cu.length
      ? cu
          .map((x, i) =>
            chip(
              x.w,
              ` → ${esc(x.a.replace(/^tipo:/, 'horário: ').replace(/^campo:/, 'campo: '))} <a href="#" data-a="dia-rem" data-i="${i}">remover</a>`
            )
          )
          .join('')
      : '<small>Nenhuma ainda.</small>');
  $('#dia-voc').innerHTML = h;
  const opts =
    '<optgroup label="Horário na linha do tempo">' +
    V.tp.map((t) => `<option value="tipo:${t.id}">${esc(t.nome)}</option>`).join('') +
    '</optgroup><optgroup label="Campo">' +
    V.cp.map((c) => `<option value="campo:${c.id}">${esc(c.nome)}</option>`).join('') +
    '</optgroup>';
  const s = $('#dia-alvo');
  if (s && !s.options.length) s.innerHTML = opts;
}
function diaEnsina(w, a) {
  w = String(w || '').trim();
  if (nz(w).length < 2 || !a) return false;
  const c = diaCustom();
  if (!c.some((x) => nz(x.w) == nz(w) && x.a == a)) c.push({ w: w, a: a });
  diaCustomSalva(c);
  return true;
}
function diaLeBotao() {
  const t = $('#dia-txt').value.trim();
  if (!t) {
    say('Cole o cronograma do dia primeiro.');
    return;
  }
  DIA_M = diaLer(t);
  if (!DIA_M.n) {
    say('Não encontrei horários nem campos neste texto.');
    $('#dia-out').hidden = true;
    return;
  }
  diaRender();
  say('Cronograma do dia montado. Confira os dados antes de enviar.');
}
function diaAbre(t) {
  tab('dia');
  $('#dia-txt').value = t;
  diaVocPainel();
  diaLeBotao();
}
let DIA_SKIP = false;
document.addEventListener('click', async (e) => {
  const b = e.target.closest && e.target.closest('[data-a]');
  if (!b || !/^dia-/.test(b.dataset.a)) return;
  const a = b.dataset.a;
  if (a == 'dia-link') e.preventDefault();
  if (a == 'dia-abrir') {
    tab('dia');
    if (!$('#dia-txt').value.trim() && $('#txt').value.trim())
      $('#dia-txt').value = $('#txt').value;
    diaVocPainel();
  }
  if (a == 'dia-ler') diaLeBotao();
  if (a == 'dia-shows') {
    DIA_SKIP = true;
    $('#txt').value = $('#dia-txt').value;
    tab('criar');
    montar(false);
  }
  if (a == 'dia-png' && DIA_M) {
    $('#dia-cv').toBlob((bl) => download('Cronograma do dia.png', bl), 'image/png');
  }
  if (a == 'dia-wa' && DIA_M) {
    const t = diaTexto(DIA_M, $('#dia-sens').checked);
    try {
      await navigator.clipboard.writeText(t);
      say('Texto copiado. Cole no WhatsApp.');
    } catch (x) {
      $('#dia-txt').value = t;
      say('Não consegui copiar sozinho: o texto foi colocado na caixa, selecione e copie.');
    }
  }
  if (a == 'dia-ens' && DIA_M) {
    const w = DIA_M.nao[+b.dataset.i],
      s = document.querySelector('[data-dia-ens="' + b.dataset.i + '"]');
    if (diaEnsina(w, s.value)) {
      DIA_M = diaLer($('#dia-txt').value);
      diaRender();
      diaVocPainel();
      say('Aprendi: "' + w + '".');
    }
  }
  if (a == 'dia-add') {
    const w = $('#dia-palavra').value,
      al = $('#dia-alvo').value;
    if (diaEnsina(w, al)) {
      $('#dia-palavra').value = '';
      diaVocPainel();
      if ($('#dia-txt').value.trim()) diaLeBotao();
      say('Palavra guardada neste aparelho.');
    } else say('Escreva a palavra (2 letras ou mais) e escolha o que ela significa.');
  }
  if (a == 'dia-rem') {
    const c = diaCustom();
    c.splice(+b.dataset.i, 1);
    diaCustomSalva(c);
    diaVocPainel();
  }
});
document.addEventListener('input', (e) => {
  if (e.target && e.target.id == 'dia-busca') diaVocPainel();
});
document.addEventListener('change', (e) => {
  if (e.target && e.target.id == 'dia-sens') diaRender();
});

/*DIA_FIM*/
