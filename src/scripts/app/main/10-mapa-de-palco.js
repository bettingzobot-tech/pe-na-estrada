/* ===== Mapa de palco: rider do artista x equipamentos do local ===== */
const PC_K = 'pne_pc',
  PC_MAX_TXT = 80000,
  PC_MAX_LOC = 40;
const PC_RIDER_PADRAO = `Palco (L x P x A) | 8 x 6 x 5 m
Praticável pantográfico 2x1 m | 1
Altura mínima do piso | 1 m
Cobertura (eventos outdoor) | sim
P.A. Line Array (L-Acoustics, d&b, Meyer ou similar) | 1 sistema
Resposta de subgrave | 35 Hz
Console FOH (Yamaha CL5/QL5, Avid S6L, DiGiCo SD9/SD10) | 1
Side Fill 3 ou 4 vias | 2
Monitor de chão 2 vias 12 ou 15 pol | 5
IEM Shure PSM 900 ou similar | 2
Microfone sem fio Shure ULX-D ou Axient | 2
Microfone Shure SM58 com fio | 4
Direct box passivo | 6
Cabo XLR | 20
Multicabo subsnake 12 vias | 1
Rush MH3 Moving Head Beam | 23
MAC Aura Moving Head Wash | 15
Atomic 3000 LED Strobe | 15
Rush PAR 1 RGBW | 24
StudioCOB CW | 8
Molefay Four Light Blinder | 4
Hazer com turbina | 2
Console GrandMA 2 Light | 1
Painel de LED P-4 | 8 x 4,5 m
Resolume Arena | 1
Energia 127V estabilizada | sim
Régua de AC 5 pontos | 3
Carregadores locais (load in/out) | 4
Gerador dedicado (médio/grande porte) | sim`;
let PC = null,
  PCF = 'todos',
  PCDEL = 0;
const PCO = new Set();
/* ---------- texto: normalização e palavras ---------- */
const pcNz = (s) =>
  String(s == null ? '' : s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const PC_PHR = [
  [/\bsem[\s-]*fio\b|\bwireless\b/g, ' semfio '],
  [/\bcom[\s-]*fio\b|\bcabeado\b/g, ' comfio '],
  [/\bdirect[\s-]*box(es)?\b|\bcaixas?\s+(de\s+)?direta?s?\b|\bdi[\s-]*box\b/g, ' directbox '],
  [/\bside[\s-]*fills?\b/g, ' sidefill '],
  [/\bfront[\s-]*fills?\b/g, ' frontfill '],
  [/\bline[\s-]*arrays?\b/g, ' linearray '],
  [/\bmoving[\s-]*heads?\b/g, ' movinghead '],
  [/\bgrand[\s-]*ma[\s-]*2\b|\bma[\s-]*2\b/g, ' grandma2 '],
  [/\bgrand[\s-]*ma[\s-]*3\b|\bma[\s-]*3\b/g, ' grandma3 '],
  [/\bp\.\s?a\.?(?=\W|$)/g, ' pa '],
  [/\bsub[\s-]*graves?\b/g, ' subgrave '],
  [/\bsub[\s-]*snakes?\b/g, ' subsnake '],
  [/\bmulti[\s-]*cabos?\b/g, ' multicabo '],
  [/\bin[\s-]*ear\b/g, ' iem '],
  [/\bmics?\b/g, ' microfone '],
  [/\bd\s?&\s?b\b/g, ' dnb '],
  [/\bmicrofonia\b/g, ' microfone '],
  [/\bfront[\s-]*of[\s-]*house\b/g, ' foh '],
  [/(\d\s?m?)\s*\([lpa]\)/g, '$1'],
  [/(\d)\s*m\b(?=\s*[x×]\s*\d)/g, '$1'],
  [/(?<![\d.,])0+(?=\d)/g, ''],
];
function pcPre(s) {
  let t = pcNz(s).replace(/[\u200b-\u200f\u2060\ufeff]/g, '');
  for (const [r, v] of PC_PHR) t = t.replace(r, v);
  return t.replace(/([a-z0-9])-(?=[a-z0-9])/g, '$1').replace(/([a-z])\.(?=[a-z])/g, '$1');
}
function pcStem(w) {
  if (w.length <= 3) return w;
  if (/oes$/.test(w)) return w.slice(0, -3) + 'ao';
  if (/eis$/.test(w)) return w.slice(0, -3) + 'el';
  if (/ais$/.test(w)) return w.slice(0, -3) + 'al';
  if (/ores$/.test(w)) return w.slice(0, -4) + 'or';
  if (/zes$/.test(w)) return w.slice(0, -2);
  if (/s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
  return w;
}
function pcPal(n) {
  const set = new Set();
  for (const w0 of n.split(/[^a-z0-9]+/)) {
    if (!w0) continue;
    const w = pcStem(w0);
    set.add(w);
    const m = w.match(/^([a-z]+)(\d+)$/) || w.match(/^(\d+)([a-z]+)$/);
    if (m) {
      set.add(m[1]);
      set.add(m[2]);
    }
  }
  return set;
}
const PC_STOP = new Set(
  'de do da dos das com para por e a o as os em no na nos nas ao ou um uma similar equivalente superior tipo ate qualquer'.split(
    ' '
  )
);
const PC_NEUTRO = new Set(
  'ac semfio comfio local minimo minima dedicado dedicada medio grande pequeno porte chao fio load in out evento outdoor indoor passivo passiva ativo ativa via pol polegada hz khz canal ponto sistema unidade peca'.split(
    ' '
  )
);
const PC_MARCA = new Set(
  'shure yamaha avid digico sennheiser lacoustics dnb meyer martin jbl ls audio behringer allen heath midas rcf nexo adamson dpa akg electrovoice chauvet elation robe claypaky ayrton showtec'.split(
    ' '
  )
);
const PC_GEN = new Set(
  'console mesa monitor microfone cabo caixa painel praticavel palco cobertura gerador energia regua carregador multicabo hazer fumaca maquina strobe par movinghead moving head beam wash led pa linearray sidefill frontfill directbox iem sub subgrave resposta altura rack case truss tenda estrutura tomada rede extensao iluminacao som luz projetor tela telao notebook computador backline bateria baixo guitarra amplificador cubo pedestal suporte cadeira banco'.split(
    ' '
  )
);
const PC_DESC = new Set('movinghead beam wash led strobe par'.split(' '));
const PC_ROT = {
  semfio: 'sem fio',
  comfio: 'com fio',
  directbox: 'direct box',
  linearray: 'line array',
  sidefill: 'side fill',
  movinghead: 'moving head',
  grandma2: 'GrandMA 2',
  grandma3: 'GrandMA 3',
  subgrave: 'subgrave',
  subsnake: 'subsnake',
  multicabo: 'multicabo',
  dnb: 'd&b',
  lacoustics: 'L-Acoustics',
  chao: 'chão',
  pa: 'P.A.',
  via: 'vias',
  iem: 'IEM',
};
const pcRot = (c) => PC_ROT[c] || (/\d/.test(c) ? c.toUpperCase() : c);
const pcCodigo = (c) => /^[a-z]+\d+[a-z0-9]*$/.test(c) || /^\d{3,}$/.test(c);
const pcVolt = (c) => /^\d{2,3}v$/.test(c);
const PC_NUM = {
  um: 1,
  uma: 1,
  dois: 2,
  duas: 2,
  tres: 3,
  quatro: 4,
  cinco: 5,
  seis: 6,
  sete: 7,
  oito: 8,
  nove: 9,
  dez: 10,
};
/* ---------- rider: leitura de "Item | exigido" ---------- */
function pcLeRider(t) {
  const r = [];
  for (const l0 of String(t || '')
    .replace(/\r/g, '')
    .split('\n')) {
    const l = l0.trim();
    if (!l || l[0] == '#') continue;
    const i = l.lastIndexOf('|');
    let nome = (i < 0 ? l : l.slice(0, i)).trim(),
      ex = (i < 0 ? '' : l.slice(i + 1)).trim();
    if (!nome) continue;
    r.push({ nome: nome.slice(0, 120), ex: ex.slice(0, 60) });
    if (r.length >= 200) break;
  }
  return r;
}
function pcExig(ex) {
  const e = pcNz(ex).trim().replace(/,/g, '.');
  if (!e) return { k: 'qtd', n: 1 };
  if (/^(sim|obrigatorio|exigido|necessario|1 sim)$/.test(e)) return { k: 'sim' };
  if (/^(nao|n\/a|na|-)$/.test(e)) return { k: 'nao' };
  let m = e.match(
    /^(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)(?:\s*[x×]\s*(\d+(?:\.\d+)?))?\s*(?:m|mt|metros?)?$/
  );
  if (m) return { k: 'dim', d: [+m[1], +m[2], m[3] ? +m[3] : null] };
  m = e.match(/^(\d+(?:\.\d+)?)\s*(khz|hz)$/);
  if (m) return { k: 'hz', v: +m[1] * (m[2] == 'khz' ? 1000 : 1) };
  m = e.match(/^(\d+(?:\.\d+)?)\s*(mm|cm|m|mt|metros?)$/);
  if (m) return { k: 'len', v: +m[1] / (m[2] == 'mm' ? 1000 : m[2] == 'cm' ? 100 : 1) };
  m = e.match(/^(\d+)\b/);
  if (m) return { k: 'qtd', n: +m[1] };
  return { k: 'sim' };
}
/* ---------- item do rider -> pedaços a procurar ---------- */
function pcItem(nome, ex) {
  const n = pcPre(nome),
    req = pcExig(ex);
  let alts = [],
    desc = [];
  let main = n.replace(/\(([^)]*)\)/g, (_, x) => {
    if (/^\s*[lpa](\s*x\s*[lpa])+\s*$/.test(x)) return ' ';
    if (/,|\bou\b|\//.test(x))
      alts.push(
        ...x
          .split(/[,\/\s]+|\bou\b/)
          .map((s) => s.replace(/[^a-z0-9]/g, ''))
          .filter((s) => s.length >= 2 && !PC_STOP.has(s))
      );
    else desc.push(...x.split(/[^a-z0-9]+/).filter((s) => s && !PC_STOP.has(s)));
    return ' ';
  });
  const toks = main
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(pcStem);
  const ch = [];
  let ou = false,
    similar = false;
  for (const t of toks) {
    if (t == 'ou') {
      ou = true;
      continue;
    }
    if (ou) {
      ou = false;
      if (t == 'similar' || t == 'equivalente' || t == 'superior') {
        similar = true;
        continue;
      }
      const L = ch[ch.length - 1];
      if (L) {
        L.any = (L.any || [L.c]).concat([t]);
        continue;
      }
    }
    if (t == 'similar' || t == 'equivalente' || t == 'superior') {
      similar = true;
      continue;
    }
    if (PC_STOP.has(t)) continue;
    ch.push({ c: t, w: 1 });
  }
  if (ch.length && !ch.some((x) => !/^\d/.test(x.c))) ch.unshift({ c: '', w: 0 });
  let head = ch.find((x) => x.c && !/^\d/.test(x.c));
  for (const x of ch) {
    if (!x.c) continue;
    const all = x.any || [x.c];
    if (x === head) {
      x.w = 1;
      continue;
    }
    if (all.every((a) => PC_MARCA.has(a)) || all.every((a) => PC_NEUTRO.has(a))) x.w = 0.25;
    else if (all.every((a) => /^\d{1,2}$/.test(a) || /^\d+x\d+$/.test(a))) x.w = 0.25;
    else if (all.every((a) => PC_DESC.has(a))) x.w = 0.25;
    else x.w = 1;
    if (!x.any && pcCodigo(x.c) && !pcVolt(x.c)) x.cod = 1;
    if (!x.any && pcVolt(x.c)) x.volt = 1;
    if (x.any && x.any.some((a) => pcCodigo(a))) x.cod = 1;
  }
  for (const d of desc)
    if (!ch.some((x) => x.c == d || (x.any && x.any.includes(d))))
      ch.push({ c: pcStem(d), w: 0.25, desc: 1 });
  const lab = {};
  for (const w of String(nome).split(/[\s()\/,]+/)) {
    const k = pcStem(pcPre(w).replace(/[^a-z0-9]/g, ''));
    if (k && !lab[k]) lab[k] = w.replace(/[^\wÀ-ú.\-&]/g, '');
  }
  return {
    lab,
    nome,
    req,
    ch: ch.filter((x) => x.c),
    head: head && head.c,
    headGen: !!(head && PC_GEN.has(head.c)),
    alts: alts.map(pcStem),
    similar,
  };
}
/* ---------- texto do local -> trechos ---------- */
function pcCortaTopo(s) {
  const out = [];
  let d = 0,
    cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c == '(' || c == '[') d++;
    else if (c == ')' || c == ']') d = Math.max(0, d - 1);
    if (d == 0 && (c == ';' || c == '•' || c == '·' || c == ',')) {
      out.push(cur);
      cur = '';
      continue;
    }
    if (d == 0 && c == ' ' && s.slice(i, i + 3) == ' + ') {
      out.push(cur);
      cur = '';
      i += 2;
      continue;
    }
    cur += c;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}
function pcTrechos(txt) {
  const segs = [];
  let ctx = new Set(),
    ctxT = '';
  const L0 = String(txt || '')
      .replace(/\r/g, '')
      .split('\n'),
    LL = [];
  for (const x of L0) {
    const y = x.replace(/^[\s\u200b-\u200f\ufeff]+/, '');
    if (
      LL.length &&
      (/^[a-zà-ú]/.test(y) || /^\d+\s?(?:hz|khz|v|m|db|kw)\b/i.test(y)) &&
      !/[.:;!?]\s*$/.test(LL[LL.length - 1]) &&
      !/^\s*[●○•▪\-*]/.test(x) &&
      LL[LL.length - 1].trim()
    ) {
      LL[LL.length - 1] += ' ' + y;
    } else LL.push(x);
  }
  for (const l0 of LL) {
    const l = l0.replace(/^[\s\-–—•·*▪►>●○◦■□▶\u200b-\u200f\ufeff]+/, '').trim();
    if (!l) continue;
    if (
      l.length < 80 &&
      !/:/.test(l) &&
      (/^\d+(?:\.\d+)*\.\s+\S/.test(l) ||
        /^\d+\.\d+\s+\S/.test(l) ||
        (/^[A-ZÀ-Ú0-9 ().,&\/-]{5,}$/.test(l) && /[A-ZÀ-Ú]{4}/.test(l)))
    ) {
      ctx = pcPal(pcPre(l));
      ctxT = l;
      continue;
    }
    const m = l.match(/^([^:|]{2,40}):\s*(.+)$/);
    let cab = m ? m[1] : '';
    const rest = m ? m[2] : l;
    if (
      cab &&
      ctxT &&
      /^(dimens|medida|tamanho|aliment|tens|voltag|resposta|sistema|console|consoles|equipamento)/.test(
        pcNz(cab)
      )
    )
      cab = cab + ' ' + ctxT;
    const frases = rest.split(/(?<=[a-zA-Z0-9\)])\.\s+(?=[A-ZÀ-Ú0-9])/);
    for (const f of frases)
      for (const s of pcCortaTopo(f)) {
        if (s.length < 1) continue;
        const n = pcPre(cab + ' ' + s),
          nl = pcPre(s);
        segs.push({ o: s.slice(0, 400), cab, n, nl, pal: pcPal(n), ctx });
      }
  }
  return segs;
}
/* ---------- comparação ---------- */
function pcTem(seg, c) {
  if (/^\d{1,2}$/.test(c))
    return new RegExp(
      '(?<![\\d,.])' + c + "\\s*(?:(?:vias?|pol|polegadas?|pontos?|canais|canal|ch)\\b|[\"”]|'')"
    ).test(seg.nl)
      ? [1, c]
      : [0, null];
  if (seg.pal.has(c)) return [1, c];
  if (c.length >= 3 && /^[a-z]+\d*$/.test(c))
    for (const w of seg.pal)
      if (w !== c && w.startsWith(c) && w.length - c.length <= 2) return [1, w];
  for (const w of seg.pal)
    if (
      w.length >= 3 &&
      c.length - w.length >= 3 &&
      c.endsWith(w) &&
      !PC_STOP.has(w) &&
      !PC_GEN.has(w)
    )
      return [0.8, w];
  return [0, null];
}
function pcAvalia(it, seg) {
  let M = 0,
    T = 0,
    M1 = 0,
    hard = [],
    soft = [],
    cod = false,
    codM = false,
    head = 0,
    achou = [],
    chave = null,
    keys = [];
  for (const x of it.ch) {
    const all = x.any || [x.c];
    let v = 0,
      q = null,
      wd = null;
    for (const a of all) {
      const [t, w] = pcTem(seg, a);
      if (t > v) {
        v = t;
        q = a;
        wd = w;
      }
    }
    T += x.w;
    M += x.w * v;
    if (v && x.w == 1) M1++;
    if (v) {
      achou.push(q);
      keys.push(wd);
      if (x.c == it.head || !chave) chave = wd;
    }
    if (x.c == it.head) head = v;
    if (v < 1) {
      const lab = all.map((t) => it.lab[t] || pcRot(t)).join(' ou ');
      if (x.w == 1) hard.push(lab);
      else if (x.any) soft.push(lab);
    }
    if (x.cod && v < 1) cod = true;
    if (x.cod && v >= 0.8) codM = true;
  }
  const altOk = it.alts.length ? it.alts.some((a) => pcTem(seg, a)[0] >= 1) : false;
  if (codM && it.headGen && head < 1) {
    const hl = it.lab[it.head] || pcRot(it.head),
      k = hard.indexOf(hl);
    if (k >= 0) hard.splice(k, 1);
  }
  const keysU = [...new Set([chave].concat(keys).filter(Boolean))];
  return {
    keysU,
    M,
    T,
    M1,
    r: T ? M / T : 0,
    spec: hard.length == 0,
    soft,
    faltam: hard.concat(soft),
    cod,
    codM,
    head,
    achou,
    chave,
    keys,
    altOk,
  };
}
function pcOcor(seg, w) {
  const out = [],
    re = /[a-z0-9]+/g;
  let m;
  const n = seg.n;
  while ((m = re.exec(n))) {
    if (pcStem(m[0]) === w || m[0] === w) {
      const ex = m[0] === w ? 0 : 0;
      out.push({ i: m.index, f: m.index + m[0].length });
    }
  }
  return out;
}
function pcQtd(seg, ws) {
  const n = seg.n;
  for (const w of ws) {
    const r = pcQtd1(seg, w, n);
    if (r.length) return r;
  }
  return [];
}
function pcQtd1(seg, w, n) {
  const out = [];
  for (const o of pcOcor(seg, w)) {
    const pre = n.slice(Math.max(0, o.i - 30), o.i),
      pos = n.slice(o.f, o.f + 26);
    let q = null,
      m = pre.match(
        /(\d+)\s*(?:x|×)?\s*(?:unidades?|unid\.?|un\.?|und\.?|pcs|pecas?|canais|canal|ch|conjuntos?|sistemas?|pares?|jogos?)?\s*(?:de\s+)?$/
      );
    if (m) q = parseInt(m[1], 10);
    else {
      m = pre.match(/\b(um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez)\s+(?:de\s+)?$/);
      if (m) q = PC_NUM[m[1]];
      else {
        m = pos.match(
          /^\s*(?:de\s+)?(?:x|×|:|=|\()?\s*(\d+)(?!\s*(?:cm\b|mm\b|m\b|hz|khz|v\b|vias?\b|pol|kva|w\b|%|db|,\d|\.\d|\d|\s?x))/
        );
        if (m) q = parseInt(m[1], 10);
      }
    }
    if (q != null && q < 10000) out.push(q);
  }
  return out;
}
function pcNega(seg, w) {
  const n = seg.n;
  for (const o of pcOcor(seg, w))
    if (
      /(?:^|\W)(sem|nao\s+(?:ha|tem|possui|temos|dispoe|havera)|ausencia\s+de|nao\s+informad[oa])\s+(?:\w+\s+){0,2}$/.test(
        n.slice(Math.max(0, o.i - 32), o.i)
      )
    )
      return true;
  return false;
}
function pcDims(seg, it) {
  const n = seg.n,
    own = new Set(it.ch.map((x) => x.c));
  const re = /(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)(?:\s*[x×]\s*(\d+(?:[.,]\d+)?))?/g;
  let m;
  while ((m = re.exec(n))) {
    const pre = n.slice(Math.max(0, m.index - 32), m.index);
    const ex = pre.match(
      /pratic\w*|riser\w*|tablado\w*|escada\w*|rampa\w*|torre\w*|truss\w*|painel\w*|tela\w*|telao\w*|led\b|fita\w*|mesa\w*/
    );
    if (ex && !own.has(pcStem(ex[0]))) continue;
    const f = (s) => parseFloat(String(s).replace(',', '.'));
    let d = [f(m[1]), f(m[2]), m[3] ? f(m[3]) : null];
    const a = n.slice(m.index + m[0].length, m.index + m[0].length + 30);
    if (/^\s*cm\b/.test(a)) d = d.map((v) => (v == null ? v : v / 100));
    if (d[2] == null) {
      const al = n.match(/(?:altura|pe direito)\s*(?:de|:)?\s*(\d+(?:[.,]\d+)?)\s*(cm|m)?/);
      if (al) {
        let h = f(al[1]);
        if (al[2] == 'cm' || h > 30) h /= 100;
        d[2] = h;
      }
    }
    return d;
  }
  return null;
}
function pcMedida(seg, un, keys) {
  const n = seg.n,
    out = [];
  const re =
    un == 'hz'
      ? /(?<![x×]\s?)(\d+(?:[.,]\d+)?)\s*(khz|hz)\b(?!\s?[x×])/g
      : /(?<![x×]\s?)(\d+(?:[.,]\d+)?)\s*(mm|cm|m)\b(?!\s?[x×])/g;
  const pos = [];
  for (const k of keys) for (const o of pcOcor(seg, k)) pos.push(o);
  let m;
  while ((m = re.exec(n))) {
    const perto = !pos.length || pos.some((o) => m.index >= o.i - 28 && m.index <= o.f + 34);
    if (!perto) continue;
    let v = parseFloat(m[1].replace(',', '.'));
    if (un == 'hz') {
      if (m[2] == 'khz') v *= 1000;
    } else v /= m[2] == 'mm' ? 1000 : m[2] == 'cm' ? 100 : 1;
    out.push(v);
  }
  return out;
}
const pcFmt = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
function pcResolve(it, x, av) {
  const s = x.s,
    a = x.a,
    exato = x.nivel == 2,
    R = {
      nome: it.nome,
      ex: '',
      st: 'info',
      achou: s.o.slice(0, 110),
      nota: '',
      dado: false,
      nivel: x.nivel,
      r: a.r,
      alt: a.altOk,
    };
  const falt = a.faltam.length ? 'Falta confirmar: ' + a.faltam.join(', ') + '.' : '';
  const chave = a.chave || it.head;
  if (chave && pcNega(s, chave)) {
    R.st = 'falta';
    R.nota = 'O local informa que não tem.';
    R.dado = true;
    return R;
  }
  const volt = it.ch.find((c) => c.volt);
  if (volt) {
    const vs = [...s.n.matchAll(/(\d{2,3})\s*v\b/g)].map((m) => m[1] + 'v');
    if (vs.length && !vs.includes(volt.c)) {
      R.st = 'falta';
      R.dado = true;
      R.nota =
        'Local informa ' + vs.join('/').toUpperCase() + '; exigido ' + volt.c.toUpperCase() + '.';
      return R;
    }
  }
  const k = it.req.k;
  if (k == 'dim') {
    const d = pcDims(s, it);
    if (!d) {
      R.achou = '';
      R.nota = 'Medidas não informadas' + (exato ? '.' : '. ' + falt);
      return R;
    }
    R.dado = true;
    const q = it.req.d,
      fm = (v) => v.map(pcFmt).join(' x '),
      dd = d.filter((v) => v != null);
    let ruim = 0;
    dd.forEach((v, i) => {
      if (q[i] != null && v < q[i] - 1e-9) ruim = 1;
    });
    if (ruim) {
      R.st = exato ? 'falta' : 'conf';
      R.nota =
        'Informa ' +
        fm(dd) +
        ' m; exigido ' +
        fm(q.filter((v) => v != null)) +
        ' m.' +
        (exato ? '' : ' ' + falt);
      return R;
    }
    if (d[2] == null && q[2] != null) {
      R.st = 'conf';
      R.nota = 'Informa ' + fm(dd) + ' m (largura e profundidade ok); altura não informada.';
      return R;
    }
    R.st = exato ? 'ok' : 'conf';
    R.nota = 'Informa ' + fm(dd) + ' m.' + (exato ? '' : ' ' + falt);
    return R;
  }
  if (k == 'len' || k == 'hz') {
    const un = k == 'hz' ? 'hz' : 'm',
      vs = pcMedida(s, un, a.keys.filter(Boolean));
    if (!vs.length) {
      R.achou = '';
      R.nota = k == 'hz' ? 'Resposta em Hz não informada.' : 'Medida não informada.';
      return R;
    }
    R.dado = true;
    const v = k == 'hz' ? Math.min(...vs) : Math.max(...vs),
      ok = k == 'hz' ? v <= it.req.v + 1e-9 : v >= it.req.v - 1e-9,
      fv = k == 'hz' ? v + ' Hz' : pcFmt(v) + ' m',
      rv = k == 'hz' ? it.req.v + ' Hz' : pcFmt(it.req.v) + ' m';
    if (!ok) {
      R.st = exato ? 'falta' : 'conf';
      R.nota =
        'Informa ' +
        fv +
        '; exigido ' +
        (k == 'hz' ? 'até ' : '') +
        rv +
        '.' +
        (exato ? '' : ' Confirme se a medida é deste item.');
      return R;
    }
    R.st = exato ? 'ok' : 'conf';
    R.nota = 'Informa ' + fv + '.' + (exato ? '' : ' ' + falt);
    return R;
  }
  if (k == 'qtd') {
    let qtd = null;
    const q1 = a.keysU.length ? pcQtd(s, a.keysU) : [];
    if (q1.length) {
      qtd = q1.reduce((t, v) => t + v, 0);
      for (const y of av)
        if (y !== x && y.nivel == x.nivel && y.a.r >= a.r * 0.8 && y.a.keysU.length) {
          const q2 = pcQtd(y.s, y.a.keysU);
          qtd += q2.reduce((t, v) => t + v, 0);
        }
    }
    const N = it.req.n;
    if (qtd != null) {
      R.dado = true;
      if (qtd < N && a.spec) {
        R.st = 'falta';
        R.nota = 'Informa ' + qtd + '; exigido ' + N + '.';
        return R;
      }
      if (qtd < N) {
        R.st = 'conf';
        R.nota = 'Informa ' + qtd + ' (exigido ' + N + '). ' + falt;
        return R;
      }
      R.st = exato ? 'ok' : 'conf';
      R.nota = 'Informa ' + qtd + ' (exigido ' + N + ').' + (exato ? '' : ' ' + falt);
      return R;
    }
    if (N <= 1) {
      R.st = exato ? 'ok' : 'conf';
      R.nota = exato ? 'Citado no local.' : 'Parecido citado. ' + falt;
      return R;
    }
    R.st = 'conf';
    R.nota = exato
      ? 'Citado, mas a quantidade não foi informada (exigido ' + N + ').'
      : 'Parecido citado. ' + falt + ' Quantidade não informada (exigido ' + N + ').';
    return R;
  }
  R.st = exato ? 'ok' : 'conf';
  R.nota = exato ? 'Citado no local.' : 'Parecido citado. ' + falt;
  return R;
}
function pcCompara(it, segs) {
  const R = { nome: it.nome, ex: '', st: 'info', achou: '', nota: '' };
  if (it.req.k == 'nao') {
    R.st = 'na';
    R.nota = 'Item marcado como não exigido.';
    return R;
  }
  if (!it.ch.length) {
    R.nota = 'Item sem palavras para procurar.';
    return R;
  }
  const av = segs.map((s) => ({ s, a: pcAvalia(it, s) })),
    cand = [];
  const volt0 = it.ch.find((c) => c.volt);
  if (volt0)
    for (const x of av) {
      if (x.a.head < 0.8) continue;
      const vs = [...x.s.n.matchAll(/(\d{2,3})\s*v\b/g)].map((m) => m[1] + 'v');
      if (vs.length && !vs.includes(volt0.c)) {
        R.st = 'falta';
        R.achou = x.s.o.slice(0, 110);
        R.nota =
          'Local informa ' +
          [...new Set(vs)].join('/').toUpperCase() +
          '; exigido ' +
          volt0.c.toUpperCase() +
          '.';
        return R;
      }
    }
  for (const x of av) {
    const a = x.a;
    if (!a.M) continue;
    const hv = a.head >= 0.8;
    const nivel =
      a.spec && !a.soft.length
        ? 2
        : a.spec
          ? 1
          : ((a.r >= 0.4 && (hv || a.M1 >= 2)) || a.codM) && !(it.headGen && a.cod)
            ? 1
            : 0;
    if (!nivel) continue;
    x.nivel = nivel;
    cand.push(x);
  }
  if (!cand.length) {
    const rel = av.filter((x) => x.a.M1 > 0).sort((p, q) => q.a.M1 - p.a.M1 || q.a.r - p.a.r)[0];
    R.nota =
      'Não encontrei no texto do local.' +
      (rel ? ' Parecido: «' + rel.s.o.slice(0, 90) + '».' : '');
    return R;
  }
  cand.sort((p, q) => q.nivel - p.nivel || q.a.r - p.a.r);
  const outs = cand.slice(0, 15).map((x) => pcResolve(it, x, av));
  outs.sort((p, q) => q.nivel - p.nivel || (q.dado ? 1 : 0) - (p.dado ? 1 : 0) || q.r - p.r);
  const o = outs[0];
  Object.assign(R, { st: o.st, achou: o.achou, nota: o.nota });
  if (R.st == 'ok' && it.alts.length && !o.alt) {
    R.st = 'conf';
    R.nota += ' Modelo não está na lista do rider: confirme se é equivalente.';
  }
  return R;
}
function pcRodaComparacao(riderTxt, localTxt) {
  const itens = pcLeRider(riderTxt).map((x) => pcItem(x.nome, x.ex)),
    raw = pcLeRider(riderTxt),
    segs = pcTrechos(localTxt);
  const res = itens.map((it, i) => {
    const r = pcCompara(it, segs);
    r.nome = raw[i].nome;
    r.ex = raw[i].ex;
    return r;
  });
  const c = { ok: 0, conf: 0, falta: 0, info: 0, na: 0 };
  res.forEach((r) => c[r.st]++);
  return { itens: res, ...c, total: res.length - c.na };
}
/* ---------- armazenamento ---------- */
function pcHash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return String(h >>> 0);
}
const pcNum = (v) => Math.max(0, Math.min(999, Math.floor(+v) || 0));
function pcLimpaRes(r) {
  if (!r || !Array.isArray(r.itens)) return null;
  const ST = ['ok', 'conf', 'falta', 'info', 'na'];
  const itens = r.itens
    .slice(0, 200)
    .map((i) => ({
      nome: String((i && i.nome) || '').slice(0, 120),
      ex: String((i && i.ex) || '').slice(0, 60),
      st: ST.includes(i && i.st) ? i.st : 'info',
      achou: String((i && i.achou) || '').slice(0, 160),
      nota: String((i && i.nota) || '').slice(0, 300),
    }));
  const c = { ok: 0, conf: 0, falta: 0, info: 0, na: 0 };
  itens.forEach((i) => c[i.st]++);
  return { itens, ...c, total: itens.length - c.na };
}
function pcCarrega() {
  if (PC) return;
  let o = null;
  try {
    o = JSON.parse(localStorage.getItem(PC_K) || 'null');
  } catch (e) {}
  if (!o || typeof o != 'object') o = {};
  PC = {
    rider: typeof o.rider == 'string' && o.rider.trim() ? o.rider.slice(0, 20000) : PC_RIDER_PADRAO,
    locais: (Array.isArray(o.locais) ? o.locais : [])
      .filter((x) => x && typeof x == 'object' && typeof x.id == 'number')
      .slice(0, PC_MAX_LOC)
      .map((x) => ({
        id: x.id,
        nome: String(x.nome || '').slice(0, 80),
        contato: String(x.contato || '').slice(0, 80),
        texto: String(x.texto || '').slice(0, PC_MAX_TXT),
        em: String(x.em || ''),
        res: pcLimpaRes(x.res),
        rh: String(x.rh || ''),
      })),
    sel: null,
  };
}
function pcSalva() {
  try {
    localStorage.setItem(PC_K, JSON.stringify({ rider: PC.rider, locais: PC.locais }));
  } catch (e) {
    try {
      PC.locais.slice(5).forEach((x) => (x.texto = ''));
      localStorage.setItem(PC_K, JSON.stringify({ rider: PC.rider, locais: PC.locais }));
    } catch (e2) {
      say('Sem espaço para guardar este local neste aparelho. Apague locais antigos.');
    }
  }
}
/* ---------- desenho: PDF ---------- */
function pcTabela(titulo, sub, cols, rows) {
  const W = 1240,
    H = 1754,
    M = 70,
    pgs = [];
  let c,
    g,
    y,
    pg = 0;
  const fonte = (p, t) => `${p} ${t}px "Plus Jakarta Sans",system-ui,Arial,sans-serif`;
  const quebra = (t, w, f) => {
    g.font = f;
    const out = [];
    for (const par of String(t).split('\n')) {
      let l = '';
      for (const p of par.split(' ')) {
        const tt = l ? l + ' ' + p : p;
        if (g.measureText(tt).width > w && l) {
          out.push(l);
          l = p;
        } else l = tt;
      }
      out.push(l);
    }
    return out;
  };
  const nova = () => {
    c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#0d1a33';
    g.textBaseline = 'top';
    pg++;
    pgs.push(c);
    let yy = M;
    g.font = fonte(800, 38);
    g.fillStyle = '#0d1a33';
    g.fillText(titulo, M, yy);
    yy += 52;
    if (sub) {
      g.font = fonte(600, 22);
      g.fillStyle = '#5b6883';
      const ls = quebra(sub, W - 2 * M, g.font);
      ls.forEach((l) => {
        g.fillText(l, M, yy);
        yy += 30;
      });
      yy += 6;
    }
    let x = M;
    g.fillStyle = '#e9eef9';
    g.fillRect(M, yy, W - 2 * M, 38);
    g.fillStyle = '#0d1a33';
    g.font = fonte(800, 18);
    cols.forEach((co) => {
      g.fillText(co.t, x + 8, yy + 9);
      x += co.w * (W - 2 * M);
    });
    yy += 44;
    g.font = fonte(600, 18);
    g.fillStyle = '#5b6883';
    g.textAlign = 'center';
    g.fillText('Criado por Pé na Estrada', W / 2, H - 46);
    g.textAlign = 'left';
    y = yy;
  };
  nova();
  const cor = { ok: '#0a8a55', conf: '#b36b00', falta: '#c0262d', info: '#5b6883', na: '#5b6883' };
  for (const r of rows) {
    const f = fonte(600, 19);
    let h = 0;
    const cel = r.cells.map((t, i) => {
      const w = cols[i].w * (W - 2 * M) - 16,
        ls = quebra(t, w, i == 0 && r.st ? fonte(800, 19) : f);
      h = Math.max(h, ls.length * 26);
      return ls;
    });
    h += 16;
    if (y + h > H - 90) {
      nova();
    }
    let x = M;
    cel.forEach((ls, i) => {
      g.font = i == 0 && r.st ? fonte(800, 19) : f;
      g.fillStyle = i == 0 && r.st ? cor[r.st] : '#0d1a33';
      ls.forEach((l, j) => g.fillText(l, x + 8, y + 8 + j * 26));
      x += cols[i].w * (W - 2 * M);
    });
    g.strokeStyle = '#e2e8f3';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(M, y + h);
    g.lineTo(W - M, y + h);
    g.stroke();
    y += h;
  }
  return pgs;
}
function pcPdfDe(pgs) {
  const parts = [],
    off = [];
  let len = 0;
  const put = (v) => {
      const b = typeof v == 'string' ? new TextEncoder().encode(v) : v;
      parts.push(b);
      len += b.length;
    },
    obj = (n, d, bin) => {
      off[n] = len;
      put(`${n} 0 obj\n${d}\n`);
      if (bin) {
        put('stream\n');
        put(bin);
        put('\nendstream\n');
      }
      put('endobj\n');
    };
  put('%PDF-1.4\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(
    2,
    `<</Type/Pages/Count ${pgs.length}/Kids[${pgs.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`
  );
  pgs.forEach((c, i) => {
    const jpg = Uint8Array.from(atob(c.toDataURL('image/jpeg', 0.92).split(',')[1]), (a) =>
        a.charCodeAt(0)
      ),
      n = 3 + i * 3,
      cmd = 'q 595 0 0 842 0 0 cm /I Do Q';
    obj(
      n,
      `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`
    );
    obj(n + 1, `<</Length ${cmd.length}>>`, cmd);
    obj(
      n + 2,
      `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`,
      jpg
    );
  });
  const x = len,
    N = 3 + pgs.length * 3;
  put(
    `xref\n0 ${N}\n0000000000 65535 f \n` +
      off
        .slice(1)
        .map((o) => String(o).padStart(10, '0') + ' 00000 n \n')
        .join('') +
      `trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`
  );
  return new Blob(parts, { type: 'application/pdf' });
}
const PC_ROTULO = {
  ok: '✓ Atende',
  conf: '≈ Confirmar',
  falta: '✕ Não atende',
  info: '? Não informado',
  na: '– Não exigido',
};
const pcNomeArq = (s) =>
  String(s || 'local')
    .replace(/[^\wÀ-ú]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'local';
function pcPdfRider() {
  const r = pcLeRider(PC.rider);
  return pcPdfDe(
    pcTabela(
      'Rider: o que o local precisa ter',
      ($('#pc-art') || {}).value || '' || 'Equipamentos e estrutura exigidos pelo artista',
      [
        { t: 'Item', w: 0.7 },
        { t: 'Exigido', w: 0.3 },
      ],
      r.map((x) => ({ cells: [x.nome, x.ex || 'sim'] }))
    )
  );
}
function pcPdfLocal(L) {
  const rs = L.res;
  return pcPdfDe(
    pcTabela(
      'Mapa de palco: ' + L.nome,
      pcResumo(rs) +
        ' · ' +
        new Date(L.em).toLocaleDateString('pt-BR') +
        (L.contato ? ' · Contato: ' + L.contato : ''),
      [
        { t: 'Situação', w: 0.16 },
        { t: 'Item do rider', w: 0.27 },
        { t: 'Exigido', w: 0.12 },
        { t: 'Local informa', w: 0.45 },
      ],
      rs.itens.map((r) => ({
        st: r.st,
        cells: [
          PC_ROTULO[r.st],
          r.nome,
          r.ex || 'sim',
          [r.nota, r.achou ? '«' + r.achou + '»' : ''].filter(Boolean).join('\n'),
        ],
      }))
    )
  );
}
const pcResumo = (r) =>
  `${r.ok}/${r.total} atendem · ${r.conf} a confirmar · ${r.falta} não atendem · ${r.info} não informados`;
function pcZap(L) {
  const rs = L.res,
    f = (st) => rs.itens.filter((r) => r.st == st);
  let t = `*Mapa de palco: ${L.nome}*\n${pcResumo(rs)}\n`;
  const bl = (tt, a, fn) => {
    if (a.length) t += `\n*${tt}*\n` + a.map(fn).join('\n') + '\n';
  };
  bl('Não atendem', f('falta'), (r) => `• ${r.nome} (exigido ${r.ex || 'sim'}): ${r.nota}`);
  bl(
    'Preciso que confirmem',
    f('conf'),
    (r) => `• ${r.nome} (exigido ${r.ex || 'sim'}): ${r.nota}`
  );
  bl('Não vi no mapa do local, vocês têm?', f('info'), (r) => `• ${r.nome} (${r.ex || 'sim'})`);
  return t.trim();
}
/* ---------- tela ---------- */
function pcMostra() {
  const sec = $('[data-p="palco"]');
  if (!sec) return;
  pcCarrega();
  const t = $('#pc-rider');
  if (t && !t.dataset.i) {
    t.dataset.i = 1;
    t.value = PC.rider;
  }
  pcShows();
  pcLista();
}
function pcShows() {
  const s = $('#pc-show');
  if (!s) return;
  const a = (typeof D != 'undefined' && D && D.shows) || [];
  s.innerHTML =
    '<option value="">Escolher show do cronograma…</option>' +
    a
      .map(
        (x, i) =>
          `<option value="${i}">${esc([x.data, x.cidade, x.local].filter(Boolean).join(' · ') || 'Show ' + (i + 1))}</option>`
      )
      .join('');
}
function pcEditor(L) {
  $('#pc-nome').value = L ? L.nome : '';
  $('#pc-cont').value = L ? L.contato : '';
  $('#pc-txt').value = L ? L.texto : '';
  PC.sel = L ? L.id : null;
  $('#pc-sel').textContent = L ? 'Editando: ' + L.nome : 'Novo local';
}
function pcLista() {
  const box = $('#pc-res');
  if (!box) return;
  const ls = PC.locais;
  if (!ls.length) {
    box.innerHTML =
      '<p style="color:var(--mut);font-size:13px">Nenhum local comparado ainda. Cole os equipamentos do local e toque em Comparar.</p>';
    return;
  }
  const rh = pcHash(PC.rider);
  box.innerHTML =
    `<div class="pc-fil" role="group" aria-label="Filtrar itens">${[
      ['todos', 'Todos'],
      ['falta', 'Não atendem'],
      ['conf', 'Confirmar'],
      ['info', 'Não informados'],
      ['ok', 'Atendem'],
    ]
      .map(
        ([k, n]) => `<button data-pc="fil" data-k="${k}" aria-pressed="${PCF == k}">${n}</button>`
      )
      .join('')}</div>` +
    ls
      .map((L) => {
        const r = L.res;
        if (!r)
          return `<details class="pc-loc" data-id="${L.id}"${PCO.has(L.id) ? ' open' : ''}><summary><b>${esc(L.nome)}</b> <small>${new Date(L.em).toLocaleString('pt-BR')}</small></summary><p>Ainda não comparado.</p><div class="bar"><button data-pc="abrir" data-id="${L.id}">Abrir</button><button data-pc="apagar" data-id="${L.id}">Apagar</button></div></details>`;
        const velho = L.rh && L.rh != rh;
        const rows = r.itens.filter((x) => PCF == 'todos' || x.st == PCF);
        return `<details class="pc-loc" data-id="${L.id}"${PCO.has(L.id) ? ' open' : ''}><summary><b>${esc(L.nome)}</b> <span class="pc-sc">${r.ok}/${r.total} OK</span><br><small>${new Date(L.em).toLocaleString('pt-BR')} · ${r.falta} não atendem · ${r.conf} confirmar · ${r.info} não informados</small></summary>${velho ? '<p class="pc-av">O rider mudou depois desta comparação. Abra o local e compare de novo.</p>' : ''}${rows.map((x) => `<div class="pc-r pc-${x.st}"><b>${PC_ROTULO[x.st]}</b><div><span class="pc-n">${esc(x.nome)}</span> <small>exigido: ${esc(x.ex || 'sim')}</small><br><small>${esc(x.nota)}${x.achou ? ' <i>«' + esc(x.achou) + '»</i>' : ''}</small></div></div>`).join('') || '<p style="color:var(--mut);font-size:13px">Nenhum item neste filtro.</p>'}<div class="bar"><button data-pc="abrir" data-id="${L.id}">Abrir e editar</button><button data-pc="zap" data-id="${L.id}">Copiar para WhatsApp</button><button data-pc="pdf" data-id="${L.id}">PDF do resultado</button><button data-pc="apagar" data-id="${L.id}">Apagar</button></div></details>`;
      })
      .join('');
}
function pcNomeAuto(txt) {
  const m = String(txt).match(
    /^\s*(?:local|casa(?: de show)?|evento|nome(?: do local)?)\s*:\s*(.{2,60})$/im
  );
  if (m) return m[1].trim();
  let n = 1;
  const usados = new Set(PC.locais.map((x) => x.nome));
  while (usados.has('Local sem nome ' + n)) n++;
  return 'Local sem nome ' + n;
}
function pcComparar() {
  pcCarrega();
  PC.rider = $('#pc-rider').value.slice(0, 20000);
  const txt = $('#pc-txt').value.trim().slice(0, PC_MAX_TXT);
  if (!pcLeRider(PC.rider).length) {
    say('O rider está vazio. Escreva um item por linha: Item | exigido.');
    return;
  }
  if (!txt) {
    say('Cole o texto com os equipamentos do local ou envie o arquivo.');
    return;
  }
  let nome = $('#pc-nome').value.trim() || pcNomeAuto(txt);
  $('#pc-nome').value = nome;
  const res = pcRodaComparacao(PC.rider, txt);
  let L = PC.sel && PC.locais.find((x) => x.id == PC.sel);
  if (!L) {
    L = { id: Date.now() };
    PC.locais.unshift(L);
    if (PC.locais.length > PC_MAX_LOC) PC.locais.length = PC_MAX_LOC;
  }
  Object.assign(L, {
    nome,
    contato: $('#pc-cont').value.trim().slice(0, 80),
    texto: txt,
    em: new Date().toISOString(),
    res,
    rh: pcHash(PC.rider),
  });
  PC.sel = L.id;
  $('#pc-sel').textContent = 'Editando: ' + nome;
  pcSalva();
  pcLista();
  PCO.add(L.id);
  pcLista();
  const d = $('#pc-res details[data-id="' + L.id + '"]');
  if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' });
  say(`${nome}: ${pcResumo(res)}.`);
}
async function pcLePdf(file) {
  const lib = await pdfLib();
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const out = [];
  for (let p = 1; p <= Math.min(doc.numPages, 40); p++) {
    const pg = await doc.getPage(p),
      tc = await pg.getTextContent();
    let y = null,
      line = '',
      prev = null;
    for (const it of tc.items) {
      const yy = it.transform[5];
      if (y !== null && Math.abs(yy - y) > 3) {
        out.push(line);
        line = '';
        prev = null;
      }
      y = yy;
      const gap = prev ? it.transform[4] - (prev.transform[4] + prev.width) : 0;
      if (line && gap > 1 && !/\s$/.test(line) && !/^\s/.test(it.str)) line += ' ';
      line += it.str;
      prev = it;
    }
    if (line) out.push(line);
  }
  return out.join('\n');
}
async function pcArquivo(f) {
  if (!f) return;
  if (f.size > 15e6) {
    say('Arquivo grande demais (máximo 15 MB).');
    return;
  }
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  let t = '';
  try {
    if (ext == 'pdf' || f.type == 'application/pdf') {
      say('Lendo o PDF…');
      t = await pcLePdf(f);
      if (t.replace(/\s/g, '').length < 20) {
        say(
          'Este PDF não tem texto (parece digitalizado). Copie o texto do mapa de palco e cole aqui.'
        );
        return;
      }
    } else if (/^(txt|csv|md|text)$/.test(ext) || /^text\//.test(f.type)) t = await f.text();
    else {
      say('Formato não aceito. Envie PDF, TXT ou CSV, ou cole o texto.');
      return;
    }
  } catch (e) {
    say(
      ext == 'pdf'
        ? 'Não consegui ler o PDF agora (precisa de internet na primeira vez). Cole o texto do mapa de palco ou envie um TXT.'
        : 'Não consegui ler o arquivo.'
    );
    return;
  }
  const a = $('#pc-txt');
  a.value = (a.value ? a.value.replace(/\s+$/, '') + '\n' : '') + t.slice(0, PC_MAX_TXT);
  if (!$('#pc-nome').value) $('#pc-nome').value = f.name.replace(/\.[^.]+$/, '').slice(0, 60);
  say('Arquivo lido (' + t.length + ' letras). Toque em Comparar.');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-pc]');
  if (!b) return;
  pcCarrega();
  const k = b.dataset.pc,
    L = b.dataset.id && PC.locais.find((x) => x.id == b.dataset.id);
  if (k == 'comparar') pcComparar();
  else if (k == 'novo') {
    pcEditor(null);
    $('#pc-nome').focus();
  } else if (k == 'modelo') {
    PC.rider = PC_RIDER_PADRAO;
    $('#pc-rider').value = PC.rider;
    pcSalva();
    say('Rider modelo restaurado.');
  } else if (k == 'ridpdf') {
    PC.rider = $('#pc-rider').value;
    pcSalva();
    if (!PRO) return bloqueia('O PDF do rider');
    download('rider.pdf', pcPdfRider());
  } else if (k == 'fil') {
    PCF = b.dataset.k;
    pcLista();
  } else if (k == 'abrir' && L) {
    pcEditor(L);
    $('#pc-nome').scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else if (k == 'zap' && L && L.res) {
    const t = pcZap(L);
    const ok = () => say('Texto copiado. Cole no WhatsApp.');
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(t).then(ok, () => pcSel(t));
    else pcSel(t);
  } else if (k == 'pdf' && L && L.res) {
    if (!PRO) return bloqueia('O PDF do resultado');
    download('mapa-de-palco-' + pcNomeArq(L.nome) + '.pdf', pcPdfLocal(L));
  } else if (k == 'apagar' && L) {
    if (PCDEL != L.id) {
      PCDEL = L.id;
      b.textContent = 'Toque de novo para apagar';
      setTimeout(() => {
        PCDEL = 0;
        if (b.isConnected) b.textContent = 'Apagar';
      }, 4000);
      return;
    }
    PC.locais = PC.locais.filter((x) => x !== L);
    if (PC.sel == L.id) pcEditor(null);
    PCDEL = 0;
    pcSalva();
    pcLista();
  }
});
function pcSel(t) {
  const a = $('#pc-txt');
  say('Não consegui copiar sozinho. Selecione e copie o texto abaixo.');
  const z = document.createElement('textarea');
  z.value = t;
  z.setAttribute('aria-label', 'Texto para copiar');
  z.style.cssText = 'width:100%;min-height:140px;margin-top:8px';
  $('#pc-res').prepend(z);
  z.select();
}
document.addEventListener(
  'toggle',
  (e) => {
    const d = e.target;
    if (d && d.classList && d.classList.contains('pc-loc')) {
      const id = +d.dataset.id;
      if (d.open) PCO.add(id);
      else PCO.delete(id);
    }
  },
  true
);
document.addEventListener('change', (e) => {
  if (e.target.id == 'pc-up') {
    pcArquivo(e.target.files && e.target.files[0]);
    e.target.value = '';
  } else if (e.target.id == 'pc-show') {
    pcCarrega();
    const s = (D.shows || [])[+e.target.value];
    if (s) {
      $('#pc-nome').value =
        [s.local, s.cidade].filter(Boolean).join(' - ').slice(0, 80) || 'Local sem nome';
    }
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id == 'pc-rider') {
    pcCarrega();
    PC.rider = e.target.value.slice(0, 20000);
    clearTimeout(pcT);
    pcT = setTimeout(pcSalva, 500);
  }
});
let pcT = 0;
