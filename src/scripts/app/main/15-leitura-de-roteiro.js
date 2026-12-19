/* ---- leitura de roteiro por dias (tópicos): interpreta, preenche e pergunta o que falta ---- */
const ITDIA =
    /^\s*(?:(seg|ter|qua|qui|sex|s[áa]b|dom)\w*\.?\s*,?\s*)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s*[,:\-–—]\s*(.+)$/i,
  ITB = /^\s*(?:[*•\u2022\-–—]|\d+[.)])\s+(.*\S)\s*$/;
const itHM = (s) => {
  const m = String(s || '').match(/(\d{1,2})\s*(?::|h)\s*(\d{2})?/i);
  return m ? String(m[1]).padStart(2, '0') + ':' + (m[2] || '00') : '';
};
function itCid(txt, ufHint, prevUf, strict) {
  cdbInit();
  let s0 = String(txt || '').trim();
  if (/^[A-Za-z]{2}$/.test(s0) && UFSG.includes(s0.toLowerCase()) && !strict) {
    const U = s0.toUpperCase();
    let cp = null;
    Object.keys(CDB).forEach((k) =>
      CDB[k].forEach((p) => {
        if (p.uf == U && p.cap) cp = p;
      })
    );
    return cp
      ? { n: cp.n + ' - ' + cp.uf, uf: U, ok: true, inf: true, orig: s0, capUF: true }
      : { n: s0, uf: '', ok: false };
  }
  s0 = s0
    .replace(/\s*\/\s*([A-Za-z]{2})\s*$/, (m, u) =>
      UFSG.includes(u.toLowerCase()) ? ((ufHint = ufHint || u.toUpperCase()), '') : m
    )
    .replace(/\s+([A-Z]{2})\s*$/, (m, u) =>
      UFSG.includes(u.toLowerCase()) ? ((ufHint = ufHint || u), '') : m
    );
  let s = s0
    .replace(/\([^)]*\)/g, (m) => {
      const u = (m.match(/\b([A-Za-z]{2})\b/) || [])[1];
      if (u && UFSG.includes(u.toLowerCase()) && !ufHint) ufHint = u.toUpperCase();
      return ' ';
    })
    .replace(/\s+-\s*([A-Za-z]{2})\s*$/, (m, u) => {
      if (UFSG.includes(u.toLowerCase())) ufHint = ufHint || u.toUpperCase();
      return '';
    })
    .replace(/\b(?:e|para|a)\s+(?:volta|retorno)\b/gi, '')
    .replace(/^\s*(?:viagem|show|dia)\s+(?:e|em|para|de)?\s*/i, '')
    .trim();
  const q = nrmC(s);
  if (!q) return null;
  let L = CDB[q] || [],
    inf = false;
  if (ufHint) L = L.filter((p) => p.uf == ufHint);
  if (!ufHint && prevUf && L.length && !L.some((p) => p.uf == prevUf)) {
    const ks = Object.keys(CDB).filter(
      (k) => k.startsWith(q + ' ') && CDB[k].some((p) => p.uf == prevUf)
    );
    if (ks.length) {
      L = CDB[ks.sort((a, b) => a.length - b.length)[0]].filter((p) => p.uf == prevUf);
      inf = true;
    }
  }
  if (!L.length && !strict) {
    const U = ufHint || prevUf;
    const ks = Object.keys(CDB).filter(
      (k) =>
        (k == q || k.endsWith(' ' + q) || k.startsWith(q + ' ') || k.includes(' ' + q + ' ')) &&
        CDB[k].some((p) => !U || p.uf == U)
    );
    if (ks.length) {
      L = CDB[ks.sort((a, b) => a.length - b.length)[0]].filter((p) => !U || p.uf == U);
      inf = true;
    }
  }
  if (!L.length) return { n: s, uf: '', ok: false };
  let p = L.length > 1 ? L.find((p) => p.uf == prevUf) || L.find((p) => p.cap) || L[0] : L[0];
  return {
    n: p.n + ' - ' + p.uf,
    uf: p.uf,
    ok: true,
    inf,
    amb: L.length > 1 && !ufHint && !prevUf ? L.map((x) => x.n + ' - ' + x.uf) : null,
    orig: s,
  };
}
function itAero(txt, uf) {
  const t = String(txt || '')
      .replace(/\([^)]*\)/g, ' ')
      .trim(),
    n = nrmC(t);
  if (n.length < 3) return null;
  let m = AERO.filter(
    (a) => nrmC(a[1]) == n || nrmC(a[1] + ' ' + a[2]).includes(n) || nrmC(a[2]) == n
  );
  if (uf) {
    const f = m.filter((a) => a[3] == uf);
    if (f.length) m = f;
  }
  m.sort((a, b) => (nrmC(b[1]) == n) - (nrmC(a[1]) == n) || b[6] - a[6]);
  return m[0] || null;
}
const nomeAero = (txt, a) => {
  if (!a) return '';
  const n = nrmC(String(txt).replace(/\([^)]*\)/g, ' '));
  return n && (nrmC(a[1]) == n || (nrmC(a[1]).includes(n) && n != nrmC(a[2]))) ? a[0] : '';
};
const HDR =
    /^\s*(?:dia\s+)?(?:(seg|ter|qua|qui|sex|s[áa]b|dom)\w*\.?\s*,?\s*)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s*(?:\([^)]*\)\s*)?(?:[,:\-–—]\s*(.*))?$/i,
  TOK = /(?<![\d:])(\d{1,2})\s*(?::\s*(\d{2})|h\s*(\d{2})?)(?![\d])/i;

function normSolto(t) {
  const WD =
    '(domingo|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|dom|seg|ter|qua|qui|sex|s[aá]b)';
  const wi = (w) =>
    ({ dom: 0, seg: 1, ter: 2, qua: 3, qui: 4, sex: 5, sab: 6 })[nrmC(w).slice(0, 3)];
  let src = String(t)
    .replace(/[\u200e\u200f]/g, '')
    .replace(/\bBH\b/g, 'Belo Horizonte')
    .replace(/\bJF\b/g, 'Juiz de Fora')
    .replace(/\bFloripa\b/gi, 'Florianópolis')
    .replace(/\bSampa\b/gi, 'São Paulo')
    .replace(/[,;]\s*(?=dia\s+\d{1,2}\b)/gi, '\n')
    .replace(
      /\s+(?=(?:domingo|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|dom|seg|ter|qua|qui|sex|s[aá]b)(?:[-\s]*feira)?\s*\d{1,2}\s*\/\s*\d{1,2})/gi,
      '\n'
    );
  const now = new Date(),
    dm = /(\d{1,2})\s*\/\s*(\d{1,2})/.exec(src),
    baseM = dm ? +dm[2] : now.getMonth() + 1;
  const pad = (n) => String(n).padStart(2, '0'),
    out = [];
  let last = null,
    lastDate = '',
    curCity = '',
    prevCity = '',
    prevUf = '';
  const cityOk = (s, strict) => {
    s = String(s || '').trim();
    if (!s || /\d/.test(s) || s.length > 40) return null;
    const r = itCid(s, '', prevUf, strict);
    return r && r.ok ? r : null;
  };
  const cityLine = (r) => {
    prevUf = r.uf;
    curCity = r.n;
    out.push(r.n);
  };
  const hdr = (d, m, y, force, rest) => {
    const k = pad(d) + '/' + pad(m);
    if (k == lastDate && !force) return;
    if (k != lastDate) {
      prevCity = curCity || prevCity;
      curCity = '';
    }
    lastDate = k;
    last = { d, m, y: y || now.getFullYear() };
    out.push('dia ' + k + (y ? '/' + y : '') + (rest ? ', ' + rest : ''));
  };
  const timeFix = (s) =>
    s.replace(/(^|\s)(?:[aà]s|a partir das|por volta das)\s+(\d{1,2})(?![\d:hH])/gi, '$1$2h');
  const showSeg = (body) => {
    body = timeFix(body.trim());
    let m = /^(?:em|de|na|no|para)\s+(.*)$/i.exec(body);
    if (m) {
      let tm = TOK.exec(m[1]),
        cm = m[1].indexOf(','),
        cut = [tm ? tm.index : 1e9, cm < 0 ? 1e9 : cm].reduce((a, b) => Math.min(a, b));
      let cs = cut < 1e9 ? m[1].slice(0, cut) : m[1];
      cs = cs.replace(/\s+(?:[aà]s|a partir das|dia\s+\d+)\s*$/i, '').trim();
      const r = cityOk(cs);
      if (r) {
        cityLine(r);
        body = m[1].slice(cut < 1e9 ? cut : m[1].length);
      } else body = m[1];
    }
    body = body
      .replace(/^[\s,:\-–—]+/, '')
      .replace(/\s*,\s*/g, ' ')
      .trim();
    out.push('show ' + body);
  };
  const vooSeg = (body) => {
    body = body.trim();
    const px = (/(\d+\s*(?:pessoas|pax|passageiros?|pass)\b)/i.exec(body) || [])[1] || '',
      vol = /\bvolta\b|retorno/i.test(body);
    if (/→|->|➜|➔|>|\sp\/\s|\spara\s|\spra\s|\sx\s/i.test(body)) {
      if (!curCity && last && !vol) {
        const ps = body.replace(/\(([^)]*)\)/g, ' ').split(/\s*(?:→|->|➜|➔|>)\s*/);
        if (ps.length > 1) {
          const bt = ps[ps.length - 1]
              .replace(px, ' ')
              .replace(TOK, ' ')
              .replace(/(^|\s)(?:sai|sa[ií]da|[aà]s)(?=\s|$)/gi, ' ')
              .trim(),
            cb = cityOk(bt);
          if (cb && !/^[A-Za-z]{3}$/.test(bt)) cityLine(cb);
        }
      }
      out.push('voo ' + body);
      return;
    }
    let core = body
      .replace(/\(([^)]*)\)/g, ' ')
      .replace(px, ' ')
      .replace(/\b(?:de\s+)?volta\b|\bretorno\b/gi, ' ');
    const tm = TOK.exec(core);
    let hr = '';
    if (tm) {
      hr = tm[0];
      core = core.replace(tm[0], ' ');
    }
    core = core
      .replace(/(^|\s)(?:sai|sa[ií]da|[aà]s)(?=\s|$)/gi, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
    const w = core.split(' ').filter(Boolean);
    if (!w.length) {
      const dest = curCity;
      if (prevCity && dest) {
        out.push('voo ' + (vol ? 'de volta ' : '') + prevCity + ' → ' + dest + ' ' + hr + ' ' + px);
      } else out.push('voo ' + body);
      return;
    }
    for (let i = 1; i < w.length; i++) {
      const a = w.slice(0, i).join(' '),
        b = w.slice(i).join(' ');
      if (cityOk(a) && cityOk(b)) {
        out.push('voo ' + (vol ? 'de volta ' : '') + a + ' → ' + b + ' ' + hr + ' ' + px);
        return;
      }
    }
    out.push('voo ' + body);
  };
  String(src)
    .split(/\r?\n/)
    .forEach((raw0) => {
      let raw = raw0.trim();
      if (!raw) {
        out.push('');
        return;
      }
      if (ITB.test(raw)) {
        out.push(raw);
        return;
      }
      raw = raw
        .replace(/^[\s.*•]+/, '')
        .replace(/[\s*]+$/, '')
        .replace(/\bshow\s*time\b\s*:?/gi, 'show ')
        .replace(/^local\s+d[oa]\s+show\s*:\s*/i, 'local: ')
        .replace(/\s{2,}/g, ' ')
        .trim();
      if (!raw) {
        return;
      }
      if (/^(?:atra[cç][oõ]es|instagram|insta|endere[cç]o|equipe|contatos?)\s*:?\s*$/i.test(raw))
        return;
      raw = raw.replace(/^(show\s+)(dia\s+\d{1,2}(?:\s*\/\s*\d{1,2})?)\b\s*/i, '$2 $1');
      let rest = raw,
        m;
      const r1 = new RegExp(
          '^\\s*(?:dia\\s+)?(?:' +
            WD +
            '(?:[-\\s]*feira)?\\.?\\s*[,:]?\\s*)?(?:dia\\s+)?(\\d{1,2})\\s*\\/\\s*(\\d{1,2})(?:\\s*\\/\\s*(\\d{2,4}))?\\s*(?:\\([^)]*\\)\\s*)?[,:\\-–—]?\\s*(.*)$',
          'i'
        ),
        r2 = /^\s*dia\s+(\d{1,2})\b(?!\s*\/)\s*(?:\([^)]*\)\s*)?[,:\-–—]?\s*(.*)$/i,
        r3 = new RegExp('^\\s*' + WD + '(?:[-\\s]*feira)?\\b\\s*[,:\\-–—]?\\s*(.*)$', 'i');
      if ((m = r1.exec(raw))) {
        const y = m[4] ? (m[4].length == 2 ? '20' + m[4] : m[4]) : '';
        rest = m[5] || '';
        if (!rest || (!/\b(voo|show|hotel|traslado)\b/i.test(rest) && !TOK.test(rest))) {
          hdr(+m[2], +m[3], y, true, rest);
          return;
        }
        hdr(+m[2], +m[3], y, false);
      } else if ((m = r2.exec(raw))) {
        rest = m[2] || '';
        const d = +m[1];
        if (!rest || (!/\b(voo|show|hotel|traslado)\b/i.test(rest) && !TOK.test(rest))) {
          hdr(d, baseM, '', true, rest);
          return;
        }
        hdr(d, baseM, '');
      } else if (last && (m = r3.exec(raw)) && !/^sex(?:ta)?\s*[^\s]*$/.test('')) {
        const wd = wi(m[1]);
        rest = m[2] || '';
        if (wd != null) {
          const base = new Date(last.y, last.m - 1, last.d);
          let dd = new Date(base);
          for (let i = 1; i <= 7; i++) {
            dd = new Date(base.getTime() + i * 864e5);
            if (dd.getDay() == wd) break;
          }
          hdr(dd.getDate(), dd.getMonth() + 1, '', false);
          if (!rest) return;
        }
      }
      if (!rest) return;
      rest = rest
        .replace(/^(.+?)\s*(?:→|->|➜|➔)\s*(.+?)\s+voo\b\s*(.*)$/i, 'voo $1 → $2 $3')
        .replace(
          /^volta\s+(?:para|pra|a|à)?\s*(\S.*?)\s+voo\b\s*(.*)$/i,
          (x, c, r) => 'voo de volta ' + (curCity || prevCity) + ' → ' + c + ' ' + r
        );
      const segs = rest
        .replace(/\s+[-–—|]\s+(?![A-Za-z]{2}(?:\s|$))|\s*[;|]\s*/g, '\n')
        .replace(
          /(?<!\d\s*[ºo°ª]|\b(?:hotel|show|voo|traslado|sa[ií]da|do|da|de|em|no|na|o|a|é))\s+(?=(?:\d\s*[ºo°ª]\s*)?(?:show|hotel|voo|traslado|passagem|sa[ií]da\s+(?:t[eé]cnica|artista|equipe|banda))\b)/gi,
          '\n'
        )
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);
      segs.forEach((sg, ix) => {
        let mm;
        if (
          ix == 0 &&
          /^dia\s/.test(out[out.length - 1] || '') &&
          !/,/.test(out[out.length - 1]) &&
          !/^(?:\d\s*[ºo°ª]\s*)?(?:show|hotel|voo|traslado|passagem|sa[ií]da|local)\b/i.test(sg) &&
          !TOK.test(sg)
        ) {
          const cr = cityOk(sg, false);
          if (cr) {
            prevUf = cr.uf;
            curCity = cr.n;
            out[out.length - 1] += ', ' + sg;
            return;
          }
        }
        if (/^\d+\s*(?:pessoas|pax|passageiros?|pass)\b/i.test(sg) && out.length) {
          out[out.length - 1] += ' ' + sg;
          return;
        }
        if (/^hotel\b/i.test(sg)) {
          out.push(sg.replace(/^hotel\s+(?:em|de|na|no|da|do)\s+[^:]+:\s*/i, 'hotel '));
          return;
        }
        if (/^(?:\d\s*[ºo°ª]\s*)?show\b/i.test(sg)) {
          const o = /^(\d\s*[ºo°ª])\s*show/i.exec(sg);
          const b = sg.replace(/^(?:\d\s*[ºo°ª]\s*)?show\s*/i, '');
          showSeg(b);
          if (o && /^show/.test(out[out.length - 1]))
            out[out.length - 1] = o[1] + ' ' + out[out.length - 1];
          return;
        }
        if (/^voo\b/i.test(sg)) {
          vooSeg(sg.replace(/^voo\s*[:\-]?\s*/i, ''));
          return;
        }
        if (!/^(?:voo|hotel|show)\b/i.test(sg)) {
          const rm =
            /^(.+?)\s+(?:x|→|->)\s+(.+?)\s+(\d+\s*h(?:\s*:?\s*\d{1,2}\s*(?:min|m)?)?|\d+\s*min)\s*$/i.exec(
              sg
            );
          if (rm) {
            const du = rm[3]
              .replace(/\s*:?\s*(?:min|m)\s*$/i, '')
              .replace(/\s*h\s*:?\s*(\d+)/i, 'h$1')
              .replace(/\s+/g, '');
            out.push(rm[1].trim() + ' → ' + rm[2].trim() + ': ' + du);
            return;
          }
        }
        if (/^local\s*:/i.test(sg)) {
          out.push(sg.replace(/^local\s*:\s*/i, ''));
          return;
        }
        const tm = TOK.exec(timeFix(sg));
        if (/^(passagem|traslado|sa[ií]da|saida|qualquer|sujeito|tudo)/i.test(sg)) {
          out.push(sg);
          return;
        }
        if (true) {
          const c = cityOk(sg, true);
          if (c) {
            cityLine(c);
            return;
          }
          if (tm) {
            const s2 = timeFix(sg),
              t2 = TOK.exec(s2),
              l = s2
                .slice(0, t2.index)
                .replace(/\s+(?:[aà]s|em)\s*$/i, '')
                .trim(),
              r = s2.slice(t2.index + t2[0].length).trim();
            if (l) {
              const lc = cityOk(l.replace(/^(?:em|de|na|no)\s+/i, ''));
              if (lc) {
                cityLine(lc);
                out.push('show ' + t2[0] + ' ' + r);
                return;
              }
              out.push('show ' + t2[0] + ' ' + l + ' ' + r);
              return;
            }
            out.push('show ' + t2[0] + ' ' + r);
            return;
          }
        }
        out.push(sg);
      });
    });
  return out.join('\n');
}
function itinLocal(t) {
  try {
    t = normSolto(t);
  } catch (e) {}
  const L = String(t)
    .split(/\r?\n/)
    .map((x) => x.replace(/[\u200e\u200f]/g, ''));
  let nd = 0,
    nk = 0;
  L.forEach((l) => {
    if (!ITB.test(l) && HDR.test(l) && /\d\/\d/.test(l)) nd++;
    else if (/\b(voo|hotel|show)\b/i.test(l)) nk++;
  });
  if (nd < 2 || (nk < 1 && nd < 3)) return null;
  const yr = new Date().getFullYear(),
    shows = [],
    trans = [],
    o = { artista: '', aviso: '', origem: '', shows: [] },
    perg = [],
    sobra = [];
  let volta = null,
    pend = [],
    pendV = [],
    hsPend = '',
    cur = null,
    prevUf = '',
    day = null,
    saidaLoc = '',
    saidaHora = '',
    tail = [];
  const lastKey = (() => {
    let k = '';
    L.forEach((l) => {
      const m = !ITB.test(l) && HDR.exec(l);
      if (m && /\d\/\d/.test(l))
        k = String(+m[2]).padStart(2, '0') + '/' + String(+m[3]).padStart(2, '0');
    });
    return k;
  })();
  const mk = () => {
    const s = {};
    Object.keys(F).forEach((k) => (s[k] = ''));
    return s;
  };
  const ensure = () => {
    if (!cur) {
      cur = mk();
      cur.data = day.data;
      cur.cidade = day.cidade || '';
      if (day.hotel) cur.hotel = day.hotel;
      if (pendV.length) cur.viagem = pendV.shift();
      shows.push(cur);
      if (pend.length) {
        const l = pend.shift();
        trans[shows.length - 1] = l;
        pend = [];
      }
    }
    return cur;
  };
  const setHotel = (nome) => {
    day.hotel = nome;
    shows.forEach((s) => {
      if (s.data == day.data && s.cidade == day.cidade && !s.hotel) s.hotel = nome;
    });
  };
  const nm = (txt) => {
    const m = /(\d+)\s*(?:pessoas|pax|passageiros?|pass)\b/i.exec(txt || '');
    return m ? +m[1] : 0;
  };
  const dropHs = () => {
    if (hsPend) {
      const s = cur || shows[shows.length - 1];
      if (s) s.saidas = (s.saidas ? s.saidas + '\n' : '') + 'Saída do hotel ' + hsPend;
      hsPend = '';
    }
  };
  const flush = () => {
    if (
      day &&
      day.cidade &&
      !(day.n > 0) &&
      !shows.some((s) => s.data == day.data && s.cidade == day.cidade)
    ) {
      cur = null;
      ensure();
      cur = null;
    }
  };
  L.forEach((raw) => {
    const lb = ITB.exec(raw),
      hm0 = !lb && HDR.exec(raw);
    if (hm0 && /\d\/\d/.test(raw)) {
      dropHs();
      flush();
      const m = hm0,
        dd =
          String(+m[2]).padStart(2, '0') +
          '/' +
          String(+m[3]).padStart(2, '0') +
          '/' +
          (m[4] ? (m[4].length == 2 ? '20' + m[4] : m[4]) : yr);
      let rest = (m[5] || '').trim(),
        ori = null,
        dest = null;
      if (rest) {
        const parts = rest.split(/\s*(?:→|->|➜|➔)\s*/);
        if (parts.length > 1) {
          ori = itCid(parts[0], '', prevUf);
          dest = itCid(parts.slice(1).join(' '), '', ori && ori.uf);
        } else dest = itCid(rest, '', prevUf);
      }
      if (ori && ori.ok && !o.origem) {
        o.origem = ori.n;
        prevUf = ori.uf;
      }
      if (dest && dest.ok) {
        prevUf = dest.uf;
        if (dest.inf)
          perg.push('Confirme: "' + dest.orig.replace(/\s*[-–—]\s*$/, '') + '" é ' + dest.n + '?');
        if (dest.amb) perg.push('Qual "' + dest.orig + '"? ' + dest.amb.slice(0, 4).join(' ou '));
      } else if (dest)
        perg.push('Não reconheci a cidade "' + dest.n + '". Informe no formato Cidade - UF.');
      day = {
        data: dd,
        cidade: dest && dest.ok ? dest.n : '',
        hotel: '',
        volta: /\be\s+(?:volta|retorno)\b/i.test(rest),
      };
      cur = null;
      return;
    }
    const b = (lb ? lb[1] : raw).trim();
    if (!b) return;
    if (!day) return;
    day.n = (day.n || 0) + 1;
    const n = nrmC(b);
    let m;
    if (/qualquer mudan|sujeito|altera[cç]/.test(n) && !/\b(voo|hotel|show)\b/.test(n)) {
      o.aviso = /sujeito|altera/i.test(b) ? b.replace(/[.!]+$/, '') : 'Sujeito a alteração';
      return;
    }
    {
      let q;
      if ((q = /^sa[ií]da\s+(?:do\s+)?hotel\s*:?\s*(\d{1,2}\s*(?::|h)\s*\d{0,2})\s*$/i.exec(b))) {
        hsPend = itHM(q[1]);
        return;
      }
      if (
        (q =
          /^sa[ií]da\s+(t[eé]cnica|artista|equipe|banda)\s*:?\s*(\d{1,2}\s*(?::|h)\s*\d{0,2})\s*$/i.exec(
            b
          ))
      ) {
        const s = ensure();
        s.saidas +=
          (s.saidas ? '\n' : '') +
          q[1][0].toUpperCase() +
          q[1].slice(1).toLowerCase() +
          ' ' +
          itHM(q[2]) +
          ' · saída' +
          (saidaLoc ? ' de ' + saidaLoc : '');
        return;
      }
      if ((q = /^passagem\s+de\s+som\s*(?:[aà]s|:)?\s*(\d{1,2}\s*(?::|h)\s*\d{0,2})/i.exec(b))) {
        const s = ensure();
        s.passagem = 'Passagem de som ' + itHM(q[1]);
        return;
      }
      if ((q = /^(instagram|insta|atra[cç][oõ]es|endere[cç]o)\s*:\s*(.+)$/i.exec(b))) {
        const s = ensure(),
          k = /^insta/i.test(q[1]) ? 'instagram' : /^atra/i.test(q[1]) ? 'atracoes' : 'endereco';
        s[k] = q[2].trim();
        return;
      }
    }
    if (/^saida\s+d[aeo]s?\s+(?!hotel)/.test(n) && !/\bvoo\b/.test(n)) {
      const mm = /^sa[ií]da\s+d[aeo]s?\s+([^:]+):\s*(.*)$/i.exec(b);
      if (mm) {
        saidaLoc = mm[1].trim();
        const tm = [
          ...mm[2].matchAll(
            /(t[eé]cnic\w*|artista\w*|banda|equipe\w*|produ\w*)\s*(?:às|as|:)?\s*(\d{1,2}\s*(?::|h)\s*\d{0,2})/gi
          ),
        ].map((x) => [x[1], itHM(x[2])]);
        const s = ensure(),
          ln = tm.length
            ? tm.map((x) => x[0][0].toUpperCase() + x[0].slice(1).toLowerCase() + ' ' + x[1])
            : [mm[2].trim()];
        s.saidas +=
          (s.saidas ? '\n' : '') + ln.map((x) => x + ' · saída de ' + saidaLoc).join('\n');
        saidaHora = tm.map((x) => x[1]).sort()[0] || itHM(mm[2]) || '';
      }
      return;
    }
    if (/\bvoo\b/.test(n) && /→|->|>|\bp\/|\bpara\b|\bpra\b|\sx\s/i.test(b)) {
      const npx = nm(b),
        vol = /\bvolta\b|retorno/i.test(b),
        hotelSai =
          itHM((/sa[ií]da\s+d[oa]\s+hotel\s*(\d{1,2}\s*(?::|h)\s*\d{0,2})/i.exec(b) || [])[1]) ||
          hsPend,
        nots = [...b.matchAll(/\(([^)]*)\)/g)].map((x) => x[1].trim());
      let core = b
        .replace(/\(([^)]*)\)/g, (m2, g) => (/^\s*[A-Za-z]{2}\s*$/.test(g) ? m2 : ' '))
        .replace(/sa[ií]da\s+d[oa]\s+hotel\s*\d{1,2}\s*(?::|h)\s*\d{0,2}\s*,?/i, ' ')
        .replace(/\d+\s*(?:pessoas|pax|passageiros?|pass)\b/gi, ' ');
      const tm = TOK.exec(core.replace(/\([^)]*\)/g, ' '));
      const sai = tm ? itHM(tm[0]) : '';
      if (tm) core = core.replace(tm[0], ' ');
      core = core
        .replace(/\bvoo\b/i, ' ')
        .replace(/\b(?:de\s+)?volta\b|\bretorno\b/gi, ' ')
        .replace(/\bsa[ií]da?\b|\bsai\b|(^|\s)[aà]s(?=\s|$)/gi, ' ')
        .replace(/\s+(?:p\/|para|pra|x)\s+/gi, ' → ')
        .replace(/\s*(?:->|>|➜|➔)\s*/g, ' → ')
        .replace(
          /\s+(?:no\s+|em\s+)?(?:dia\s+)?\d{1,2}\s*\/\s*\d{1,2}(?:\s*\/\s*\d{2,4})?\s*$/i,
          ''
        )
        .replace(/^[\s,:\-–—]+|[\s,:\-–—]+$/g, '')
        .replace(/\s{2,}/g, ' ');
      const pr = core.split(/\s*→\s*/),
        A0 = (pr[0] || '').trim(),
        B0 = (pr[1] || '').trim();
      const iat = (x) =>
          /^[A-Za-z]{3}$/.test(x) ? AERO.find((z) => z[0] == x.toUpperCase() && z[6]) : null,
        ia = iat(A0),
        ib = iat(B0),
        ini = (x) =>
          day &&
          day.cidade &&
          x.length >= 2 &&
          x.length <= 3 &&
          x.toUpperCase() ==
            day.cidade
              .split(' - ')[0]
              .split(/\s+/)
              .filter((w) => !/^(de|da|do|dos|das|e)$/i.test(w))
              .map((w) => w[0])
              .join('')
              .toUpperCase()
            ? day.cidade
            : null,
        A = ia ? ia[2] + ' ' + ia[3] : ini(A0) || A0,
        B = ib ? ib[2] + ' ' + ib[3] : ini(B0) || B0;
      if (!A || !B) {
        sobra.push(b);
        return;
      }
      const ca = itCid(A, '', prevUf),
        cb =
          (day.cidade && nrmC(B).length >= 4 && nrmC(day.cidade.split(' - ')[0]).startsWith(nrmC(B))
            ? itCid(day.cidade, '', ca && ca.uf)
            : null) || itCid(B, '', ca && ca.uf),
        aa = itAero(A, (ca && ca.uf) || prevUf),
        ab = itAero(B, (cb && cb.uf) || prevUf),
        porCid = (c) => {
          if (!c || !c.ok) return null;
          const l = AERO.filter(
            (a) => nrmC(a[2]) == nrmC(c.n.split(' - ')[0]) && a[3] == c.uf && a[7]
          );
          return l.length == 1 ? l[0] : null;
        };
      [
        [ca, A],
        [cb, B],
      ].forEach(([c, x]) => {
        if (c && c.capUF) perg.push('Confirme: "' + x + '" é a cidade ' + c.n + '?');
      });
      const pend2 = nots.some((x) => /confirm/i.test(x)),
        tz = nots.filter((x) => /hor[aá]rio de/i.test(x)).join('; ');
      hsPend = '';
      const leg = {
        deC: ca && ca.ok ? ca.n : '',
        t: 'voo',
        voo: '',
        loc: '',
        pax: '',
        npax: npx || 0,
        aA: pend2 ? '' : ia ? ia[0] : nomeAero(A, aa) || (porCid(ca) || [''])[0],
        aB: pend2 ? '' : ib ? ib[0] : nomeAero(B, ab) || (porCid(cb) || [''])[0],
        sai: pend2 ? '' : sai,
        cheg: '',
        txt: [hotelSai && 'Saída do hotel ' + hotelSai, tz].filter(Boolean).join(' · '),
      };
      const dc = day.cidade,
        ult = day.data.slice(0, 5) == lastKey;
      if (ca && ca.ok && !o.origem && ca.capUF) o.origem = ca.n;
      if (vol || (cb && cb.ok && o.origem && cb.n == o.origem && shows.length)) volta = leg;
      else if (cb && cb.ok && dc && cb.n == dc) {
        const ix = shows.findIndex((s) => s.data == day.data && s.cidade == dc);
        if (ix >= 0 && !trans[ix]) trans[ix] = leg;
        else pend.push(leg);
      } else if (cur && cur.show) {
        if (ult) volta = leg;
        else pend.push(leg);
      } else pend.push(leg);
      return;
    }
    if (
      /→|->/.test(b) &&
      (m =
        /^(.+?)\s*(?:→|->)\s*(.+?)\s*[:\-–]\s*(\d+\s*h(?:\s*\d+\s*(?:min)?)?|\d+\s*min)\s*$/i.exec(
          b
        ))
    ) {
      const ca = itCid(m[1], '', prevUf),
        cb = itCid(m[2], '', ca && ca.uf),
        aa = itAero(m[1], prevUf);
      const txtV =
        (aa && nomeAero(m[1], aa) ? aa[1] + ' (' + aa[0] + ')' : ca && ca.ok ? ca.n : m[1].trim()) +
        ' → ' +
        (cb && cb.ok ? cb.n : m[2].trim()) +
        ' · ' +
        m[3].replace(/\s+/g, ' ').trim();
      if (
        cur &&
        cur.show &&
        ca &&
        ca.ok &&
        day.cidade &&
        ca.n == day.cidade &&
        !(cb && cb.n == day.cidade)
      ) {
        pendV.push(txtV);
        return;
      }
      if (
        cur &&
        cur.show &&
        day.cidade &&
        !(ca && ca.n == day.cidade) &&
        !(cb && cb.n == day.cidade)
      ) {
        tail.push('Traslado ' + txtV.replace(' · ', ' (') + ')');
        perg.push(
          'Confira o trecho "' +
            m[1].trim() +
            ' → ' +
            m[2].trim() +
            '": o show do dia é em ' +
            day.cidade +
            '.'
        );
        return;
      }
      const s = ensure();
      if (!s.viagem)
        s.viagem =
          (aa && nomeAero(m[1], aa)
            ? aa[1] + ' (' + aa[0] + ')'
            : ca && ca.ok
              ? ca.n
              : m[1].trim()) +
          ' → ' +
          (cb && cb.ok ? cb.n : m[2].trim()) +
          ' · ' +
          m[3].replace(/\s+/g, ' ').trim();
      return;
    }
    if (
      /^traslado/.test(n) &&
      (m =
        /^traslado\s+(?:at[eé]|para|de)?\s*(.+?)\s*[:\-–]\s*(\d+\s*h(?:\s*\d+\s*(?:min)?)?|\d+\s*min)\s*$/i.exec(
          b
        ))
    ) {
      const cb = itCid(m[1], '', prevUf);
      tail.push(
        'Traslado ' +
          (shows.length ? shows[shows.length - 1].cidade : '') +
          ' → ' +
          (cb && cb.ok ? cb.n : m[1].trim()) +
          ' (' +
          m[2].replace(/\s+/g, ' ').trim() +
          ')'
      );
      return;
    }
    if (/^hotel\b/.test(n)) {
      let nome = b
        .replace(
          /^hotel\s*(?::|-|–)?\s*(?:(?:em|de|da|do|na|no)\s+[^,:]+?\s+(?:[ée]|eh|ser[áa]|fica)\s+(?:o|a)\s+)?/i,
          ''
        )
        .trim();
      if (!nome) return;
      if (!/^(hotel|pousada|resort|hostel|flat|apart|inn|motel)\b/i.test(nome))
        nome = 'Hotel ' + nome;
      setHotel(nome);
      return;
    }
    if (/\bshow\b/.test(n) && !/show time/.test(n)) {
      const tm = TOK.exec(b.replace(/\([^)]*\)/g, ' '));
      let ven = b
        .replace(/\(([^)]*)\)/g, (m2, g) => (/madrugada/i.test(g) ? ' ' : ' '))
        .replace(/\b\d\s*[ºo°ª]\s*(?=show)/i, ' ')
        .replace(/\bshow\b/i, ' ');
      if (tm) ven = ven.replace(tm[0], ' ');
      ven = ven
        .replace(/(^|\s)(?:[aà]s|a partir das)(?=\s|$)/gi, ' ')
        .replace(/^\s*(?:no|na|em|do|da|de)\s+/i, '')
        .replace(/^[\s,:\-–—@]+|[\s,:\-–—@]+$/g, '')
        .replace(/\s{2,}/g, ' ');
      if (cur && cur.show) cur = null;
      const s = ensure();
      if (tm) s.show = itHM(tm[0]);
      if (ven) s.local = ven;
      const ob = [...b.matchAll(/\(([^)]*)\)/g)]
        .map((x) => x[1].trim())
        .filter((x) => x && !/madrugada/i.test(x));
      if (ob.length) s.obs += (s.obs ? '\n' : '') + ob.join('; ');
      return;
    }
    {
      const cc = !/\d/.test(b) && b.length <= 40 ? itCid(b, '', prevUf, true) : null;
      if (cc && cc.ok) {
        day.n--;
        prevUf = cc.uf;
        if (day.cidade && day.cidade != cc.n && cur) {
          day.hotel = '';
          cur = null;
        }
        day.cidade = cc.n;
        if (cur && !cur.cidade) cur.cidade = cc.n;
        if (cc.amb) perg.push('Qual "' + cc.orig + '"? ' + cc.amb.slice(0, 4).join(' ou '));
        return;
      }
    }
    if (cur && cur.show && !cur.local && !/\d{1,2}\s*(?::|h)/.test(b) && b.length <= 60) {
      cur.local = b;
      return;
    }
    if (/^(?:traslado|transfer|deslocamento)\b/i.test(b)) {
      const s = cur || shows[shows.length - 1];
      if (s) {
        s.trechos = (s.trechos ? s.trechos + '\n' : '') + b;
        return;
      }
    }
    day.n--;
    sobra.push(b);
  });
  dropHs();
  flush();
  if (tail.length) {
    if (volta) volta.txt = [tail.join(' · '), volta.txt].filter(Boolean).join(' · ');
    else {
      const s = shows[shows.length - 1];
      if (s) s.trechos += (s.trechos ? '\n' : '') + tail.join('\n');
    }
  }
  pend.forEach((l) => {
    if (!volta) volta = l;
  });
  if (!shows.length) return null;
  if (sobra.length)
    perg.push(
      'Não entendi: ' +
        sobra
          .slice(0, 4)
          .map((x) => '"' + x.slice(0, 50) + '"')
          .join('; ') +
        '. Confira em Editar.'
    );
  o.shows = shows;
  o._trans = trans;
  o._volta = volta;
  o._saida = { loc: saidaLoc, hora: saidaHora };
  o._perg = perg;
  return o;
}
function itinAplica(o) {
  const tr = [];
  (o._trans || []).forEach((l, i) => {
    if (l) {
      const c = { ...l };
      tr[i] = c;
    }
  });
  for (let i = 0; i < o.shows.length; i++) if (!tr[i]) tr[i] = null;
  D.trans = tr;
  D.trVolta = o._volta
    ? (() => {
        const c = { ...o._volta };
        return c;
      })()
    : null;
  if (o._saida && o._saida.loc) {
    D.saidaLoc = o._saida.loc;
    if (o._saida.hora) D.saidaHora = o._saida.hora;
  }
  {
    const ls = [...D.trans.filter(Boolean), D.trVolta].filter((l) => l && l.t == 'voo'),
      ns = [...new Set(ls.map((l) => l.npax).filter(Boolean))];
    if (ns.length == 1)
      ls.forEach((l) => {
        if (!l.npax) l.npax = ns[0];
      });
  }
  D.itin = true;
  D.itinPerg = [...new Set(o._perg || [])];
}
function sugViagem() {
  if (!D.itin || !D.shows || !D.shows.length) return [];
  const out = [],
    base = D.origem || '',
    seen = {};
  const need = (c) => {
    if (!c || seen[c]) return;
    seen[c] = 1;
    const l = [];
    D.shows.forEach((s, i) => {
      const r = D.trans && D.trans[i];
      if (r && r.t == 'voo') {
        const de = i ? D.shows[i - 1].cidade : base,
          pa = s.cidade;
        if ((!r.aA && de == c) || (!r.aB && pa == c)) l.push(1);
      }
    });
    if (D.trVolta && D.trVolta.t == 'voo') {
      const de = D.trVolta.deC || D.shows[D.shows.length - 1].cidade;
      if ((!D.trVolta.aA && de == c) || (!D.trVolta.aB && base == c)) l.push(1);
    }
    if (l.length) {
      const ap = aeroPerto(c, 60),
        o = (ap.filter((a) => a[7]).length ? ap.filter((a) => a[7]) : ap).slice(0, 4);
      if (o.length)
        out.push({
          t: 'Aeroporto em ' + c,
          c,
          o: o.map((a) => ({ l: a[0] + ' · ' + a[1], v: a[0] })),
        });
    }
  };
  D.shows.forEach((s, i) => {
    const r = D.trans && D.trans[i];
    if (r && r.t == 'voo') {
      need(i ? D.shows[i - 1].cidade : base);
      need(s.cidade);
    }
  });
  if (D.trVolta && D.trVolta.t == 'voo') {
    need(D.trVolta.deC || D.shows[D.shows.length - 1].cidade);
    need(base);
  }
  (D.itinPerg || []).forEach((x, k) => {
    if (/^Confirme:/.test(x)) out.push({ t: x.replace(/^Confirme:\s*/, ''), ok: k });
  });
  return out;
}
function sugAplica(c, cod) {
  const base = D.origem || '';
  D.shows.forEach((s, i) => {
    const r = D.trans && D.trans[i];
    if (r && r.t == 'voo') {
      const de = i ? D.shows[i - 1].cidade : base;
      if (!r.aA && de == c) r.aA = cod;
      if (!r.aB && s.cidade == c) r.aB = cod;
    }
  });
  const v = D.trVolta;
  if (v && v.t == 'voo') {
    if (!v.aA && (v.deC || D.shows[D.shows.length - 1].cidade) == c) v.aA = cod;
    if (!v.aB && base == c) v.aB = cod;
  }
  save();
  all();
  planoCalc()
    .then((r) => {
      D.planoAv = r.av;
      D.planoTs = Date.now();
      save();
      all();
    })
    .catch(() => {});
}
function perguntasSep() {
  const es = [],
    op = [];
  if (!D.itin || !D.shows || !D.shows.length) return { es, op };
  (D.itinPerg || []).forEach((x) => (/^Não entendi/.test(x) ? op : es).push(x));
  (D.planoAv || []).filter((x) => /^Conflito/.test(x)).forEach((x) => es.push(x));
  const base = D.origem || '';
  if (!base) es.push('Qual a cidade-base (de onde a equipe sai e para onde volta)?');
  const legs0 = [];
  D.shows.forEach((s, i) => {
    const r = D.trans && D.trans[i];
    if (r && r.t == 'voo')
      legs0.push([
        r,
        (i ? D.shows[i - 1].cidade : base) || 'origem',
        s.cidade || 'show ' + (i + 1),
      ]);
  });
  if (D.trVolta && D.trVolta.t == 'voo')
    legs0.push([
      D.trVolta,
      D.trVolta.deC || D.shows[D.shows.length - 1].cidade || 'último show',
      base || 'cidade-base',
    ]);
  const op1 = (c) => {
    const l = aeroPerto(c, 60)
      .slice(0, 4)
      .map((a) => a[0] + ' ' + a[1]);
    return l.length ? ' (' + l.join(', ') + ')' : '';
  };
  const apc = {};
  legs0.forEach(([r, de, para]) => {
    const pre = 'Voo ' + de + ' → ' + para + ': ';
    if (!r.aA) apc[de] = 1;
    if (!r.aB) apc[para] = 1;
    if (!r.sai) es.push(pre + 'qual o horário do voo?');
  });
  Object.keys(apc).forEach((c) => es.push('Qual aeroporto será usado em ' + c + '?' + op1(c)));
  D.shows.forEach((s, i) => {
    const nm = s.cidade || 'show ' + (i + 1);
    if (!s.show) es.push(nm + ': qual o horário do show' + (s.local ? ' em ' + s.local : '') + '?');
    if (!s.local) es.push(nm + ': qual a casa de show?');
    if (!s.hotel) {
      const ant = D.shows.some((x, j) => j != i && x.cidade == s.cidade && x.hotel);
      if (!ant) es.push(nm + ': qual o hotel?');
    }
  });
  if (!D.artista) op.push('Nome do artista ou da banda');
  const semCia = legs0.filter(([r]) => !r.voo).length,
    semLoc = legs0.filter(([r]) => !r.loc).length;
  if (semCia)
    op.push('Companhia e número de ' + (semCia > 1 ? 'cada um dos ' + semCia + ' voos' : 'o voo'));
  if (semLoc)
    op.push('Localizador ' + (semLoc > 1 ? 'de cada um dos ' + semLoc + ' voos' : 'do voo'));
  const np = Math.max(0, ...legs0.map(([r]) => r.npax || 0)),
    semPax = legs0.filter(([r]) => !r.pax).length;
  if (semPax)
    op.push(
      np
        ? 'Nomes dos ' + np + ' passageiros (ficam ocultos no cronograma)'
        : 'Nomes dos passageiros (ficam ocultos no cronograma)'
    );
  const semEnd = D.shows.filter((s) => s.local && !s.endereco).length;
  if (semEnd)
    op.push(
      'Endereço das casas de show e dos hotéis. O app procura sozinho quando há internet; sem ela, vale o centro da cidade'
    );
  if (D.shows.some((s) => !s.duracao))
    op.push('Duração de cada show (para calcular o retorno ao hotel)');
  return { es: [...new Set(es)], op: [...new Set(op)] };
}
function perguntasViagem() {
  const q = perguntasSep();
  return q.es.concat(q.op.map((x) => '(opcional) ' + x));
}
async function montar(adj) {
  const t = limpaMsg($('#txt').value.trim());
  if (D.leit) {
    D.leit = null;
    try {
      relRender();
    } catch (e) {}
  }
  if (!t) {
    say('Cole, digite ou fale as informações primeiro.');
    avisoMontar(
      'Cole, digite ou fale a agenda no campo acima e toque em Montar de novo.',
      'Nada para montar'
    );
    return;
  }
  const IT = !adj && !DIA_SKIP ? itinLocal(t) : null;
  if (IT) {
    if (limite()) return;
    window.prev = null;
    apply(IT);
    itinAplica(IT);
    posTexto(t);
    save();
    all();
    planoCalc()
      .then((r) => {
        D.planoAv = r.av;
        D.planoTs = Date.now();
        save();
        all();
      })
      .catch(() => {});
    const pq = perguntasSep();
    say(
      'Pronto: montei o cronograma com ' +
        D.shows.length +
        ' ' +
        (D.shows.length == 1 ? 'show' : 'shows') +
        ' e preenchi tudo que o texto trazia. ' +
        (pq.es.length
          ? 'Preciso só de ' +
            pq.es.length +
            ' ' +
            (pq.es.length == 1 ? 'informação' : 'informações') +
            '.'
          : 'Não falta nenhuma informação essencial.') +
        (pq.op.length ? ' Há ' + pq.op.length + ' itens opcionais.' : '')
    );
    if (pq.es.length || pq.op.length)
      avisoMontar(
        (pq.es.length
          ? 'Preciso só disto:\n' + pq.es.map((x) => '• ' + x).join('\n')
          : 'Nenhuma informação essencial faltando.') +
          (pq.op.length
            ? '\n\nOpcional (pode deixar para depois):\n' + pq.op.map((x) => '• ' + x).join('\n')
            : '') +
          '\n\nPreencha em Editar ou no cartão Transporte dos trechos.',
        pq.es.length
          ? 'Preciso de ' + pq.es.length + (pq.es.length == 1 ? ' informação' : ' informações')
          : 'Cronograma pronto'
      );
    return;
  }
  if (DIA_SKIP) DIA_SKIP = false;
  else if (!adj && !relBlocos(t) && diaDetecta(t)) {
    diaAbre(t);
    say(
      'Reconheci um cronograma de dia de viagem (horários, voo, hotel). Se era uma lista de shows, toque em "Ler como lista de shows".'
    );
    avisoMontar(
      'Li o texto como um dia de viagem, não como lista de shows. Se era uma lista de shows, toque em "Ler como lista de shows".',
      'Leitura diferente do esperado'
    );
    return;
  }
  if (!adj && limite()) return;
  if (busy && Date.now() - BT > 60000) busy = false;
  if (busy) {
    avisoMontar('Ainda estou organizando o texto. Aguarde alguns segundos.', 'Em andamento');
    return;
  }
  busy = true;
  BT = Date.now();
  window.prev = null;
  RES = 1;
  const alvo = D.id,
    antes = JSON.stringify(D);
  say('Organizando… pode levar até um minuto.');
  try {
    await comTempo(ready, 8000);
    if (!ai) throw 0;
    const o = await comTempo(
      ai.json(
        `Você organiza cronogramas de shows no Brasil. Responda só com JSON {"artista":"","aviso":"","conferir":[],"origem":"","shows":[{${Object.keys(F).map((k) => `"${k}":""`)}}]}. Não invente nada: o que faltar fica "". Preserve todo dado informado (o que não tiver campo vai em obs). data em dd/mm/aaaa, show em HH:MM, duracao em minutos. Cada apresentação é um item, em ordem. GOL, LATAM, AZUL e VOEPASS (G3, LA, AD) são companhias aéreas. LOC ou localizador é o código da reserva do voo: NUNCA é o local do show. Em trechos, um transporte por linha, começando por Voo, Van ou Ônibus só quando o tipo estiver informado, com companhia, número, origem, destino, horários e, no fim, LOC CÓDIGO. Horários de montagem, passagem de som e check-in vão em passagem, uma linha por atividade (ex.: 'Montagem equipe técnica 13:45–17:30'). A distância do hotel ao local vai em hotelInfo. O nome do evento vai junto de local. Público ou capacidade vai em obs ('Público: 20 mil pessoas'). Palavras como SAÍDA ou CHEGADA no título do documento não são nome de artista. Não repita em saidas o que estiver em trechos. viagem é o trecho que chega ÀQUELE show (um trecho escrito no fim de um bloco, como "A x B 2h", pertence ao show em B). saidas: uma por linha. clima: somente se o texto trouxer previsão do tempo, de forma curta (ex.: parcialmente nublado, 21–29°C, chuva 40%); nunca invente. origem é a cidade-base de onde a equipe sai (por exemplo para onde voltam no fim), só se estiver no texto. aviso leva só avisos que estão ESCRITOS no texto (ex.: sujeito a alteração, retorno final); nunca coloque dúvidas, suposições ou observações suas no aviso: elas vão em conferir (lista de frases curtas, ex.: 'Datas repetidas nos dois shows', 'Voo sem origem e destino'). Quartos do hotel vão em hotelInfo. Saídas 'ida para o show' pertencem ao show que começa logo depois do horário. Qualquer informação que não tenha campo vai em obs, uma por linha, no formato 'Título: texto' (ex.: 'Alimentação: almoço 13h'). Não calcule nem estime distância, tempo, clima ou chegada.  Mantenha a data escrita mesmo em show de madrugada. Hoje: ${new Date().toLocaleDateString('pt-BR')}.\n${adj ? 'Aplique somente o pedido ao cronograma atual e devolva-o completo.\nATUAL: ' + JSON.stringify({ artista: D.artista, origem: D.origem, aviso: D.aviso, shows: D.shows }) + '\nPEDIDO:' : 'TEXTO:'}\n${t}`
      ),
      35000
    );
    if (!o || !Array.isArray(o.shows)) throw 0;
    if (adj && (D.id != alvo || JSON.stringify(D) != antes)) {
      say('O cronograma mudou durante o ajuste, então nada foi alterado. Peça de novo.');
      busy = false;
      return;
    }
    if (adj) window.prev = antes;
    apply(o, adj);
    if (!adj) {
      posTexto(t);
      save();
      all();
    }
    const cf = Array.isArray(o.conferir)
      ? o.conferir
          .map((x) => String(x).trim())
          .filter(Boolean)
          .slice(0, 8)
      : [];
    say(
      'Pronto. Revise os dados antes de enviar.' +
        (cf.length ? ' Conferir: ' + cf.join('; ') + '.' : '')
    );
    {
      const fl = faltasLista();
      if (fl.length)
        avisoMontar(
          fl.join('\n') +
            '\nPreencha em Editar ou no cartão “Rotas, clima e endereços” (aba Cronog.).',
          'Falta preencher'
        );
    }
  } catch (e) {
    const o = !adj && local(t);
    if (o && o.shows.length) {
      apply(o);
      {
        D.leit = {
          s: (o.sobras || [])
            .map((x) => String(x).slice(0, 300))
            .filter(
              (x) =>
                !/^\s*(?:(?:data|cidade|hor[áa]rio|hora|local|show|evento|endere[çc]o|dia|artista|uf|estado|obs\w*)\s*\|?\s*)+$/i.test(
                  x
                )
            )
            .slice(0, 40),
          f: ARQ_FONTE || 'Texto colado',
        };
        relPosfix();
        posTexto(t);
        save();
        all();
        relRender();
        {
          const m2 = relMsg();
          say(m2);
          const fl = faltasLista();
          if (fl.length)
            avisoMontar(
              fl.join('\n') +
                '\nPreencha em Editar ou no cartão “Rotas, clima e endereços” (aba Cronog.).',
              'Falta preencher'
            );
        }
      }
    } else {
      const mm = adj
        ? 'Não consegui ajustar agora. Edite em "Revisar e completar" ou tente de novo.'
        : diagMsg(t);
      say(mm);
      avisoMontar(mm, 'O que corrigir');
    }
  }
  if (adj && window.prev) {
    const b = document.createElement('button');
    b.textContent = 'Desfazer ajuste';
    b.dataset.a = 'undo';
    $('#msg').append(' ', b);
  }
  busy = false;
}
async function autoClima() {
  for (let n = 0; busy && n < 60; n++) await new Promise((r) => setTimeout(r, 500));
  if (busy) return;
  const f = D.shows
    .map((s, i) =>
      (!s.clima || s.climaLocal || s.climaAuto) && s.cidade && dt(s.data) !== null ? i : -1
    )
    .filter((i) => i >= 0);
  if (f.length) await climaTipico(f);
}
async function climaTipico0(idx) {
  if (busy) return;
  const alvo = D,
    itens = idx
      .map((i) => ({
        i,
        cidade: D.shows[i] && D.shows[i].cidade,
        data: D.shows[i] && D.shows[i].data,
      }))
      .filter((q) => q.cidade && dt(q.data) !== null);
  if (!itens.length) return say('Preencha a cidade e a data do show para sugerir o clima.');
  busy = true;
  say('Estimando o clima típico…');
  try {
    await ready;
    if (!ai) throw 0;
    const o = await ai.json(
      `Para cada item (cidade do Brasil e data), descreva o clima TÍPICO daquela época do ano na cidade. Não é previsão e você não tem acesso a dados em tempo real. Responda só JSON {"itens":[{"i":0,"clima":"parcialmente nublado, 19–29°C, chuva comum"}]}. Formato: condição predominante, faixa de temperatura mínima–máxima em °C e frequência de chuva (rara, comum ou frequente), em até 60 caracteres. Se não conhecer a cidade, devolva "clima":"". ITENS: ${JSON.stringify(itens)}`
    );
    if (D.id != alvo.id || !o || !Array.isArray(o.itens)) throw 0;
    let n = 0;
    for (const q of o.itens) {
      const sh = alvo.shows[q && q.i],
        c = q && typeof q.clima == 'string' ? q.clima.trim().slice(0, 90) : '';
      if (!sh || !c || !itens.some((t) => t.i == q.i) || (sh.clima && !TIP(sh.clima))) continue;
      sh.clima = 'Típico do mês: ' + c;
      delete sh.climaLocal;
      n++;
    }
    save();
    all();
    say(
      n
        ? `Clima típico sugerido para ${n} ${n == 1 ? 'show' : 'shows'}. É estimativa, não previsão: confira a previsão real pelo link.`
        : 'Nenhum campo foi preenchido. Os que já têm previsão digitada foram mantidos.'
    );
  } catch (e) {
    say('Não consegui estimar o clima agora. Digite o clima ou use o link da previsão.');
  }
  busy = false;
}
async function rotasIA0(auto) {
  if (busy) return;
  const alvo = D,
    itens = D.shows
      .map((s, i) => ({
        i,
        de: i ? D.shows[i - 1].cidade : D.origem,
        para: s.cidade,
        ok: !s.viagem || s.viagemEst,
      }))
      .filter((q) => q.de && q.para && q.ok && q.de != q.para)
      .map(({ i, de, para }) => ({ i, de, para }));
  if (!itens.length) {
    if (!auto)
      say(
        D.origem
          ? 'Nada a calcular: os trechos já têm tempo informado ou faltam as cidades.'
          : 'Informe a cidade de saída (base) em Revisar e completar para calcular o primeiro trecho.'
      );
    return;
  }
  busy = true;
  if (!auto) say('Calculando rota, tempo e distância…');
  try {
    await ready;
    if (!ai) throw 0;
    const o = await ai.json(
      `Para cada trecho (cidade de origem e de destino no Brasil), estime a distância rodoviária em km e o tempo de van ou carro sem paradas, em minutos, pelas rodovias principais. É estimativa: você não tem trânsito em tempo real. Responda só JSON {"itens":[{"i":0,"km":575,"min":480}]}. Se não conhecer um dos lugares, use 0. ITENS: ${JSON.stringify(itens)}`
    );
    if (D !== alvo || !o || !Array.isArray(o.itens)) throw 0;
    let n = 0;
    for (const q of o.itens) {
      const sh = q && alvo.shows[q.i],
        km = Math.round(+(q && q.km)),
        mi = Math.round(+(q && q.min));
      if (!sh || !itens.some((t) => t.i == q.i) || !(km > 0 && km < 4000) || !(mi > 0 && mi < 3000))
        continue;
      sh.viagem = `${Math.floor(mi / 60)}h${mi % 60 ? String(mi % 60).padStart(2, '0') : ''} ${km} km`;
      sh.viagemEst = true;
      n++;
    }
    save();
    all();
    say(
      n
        ? `Rota, tempo e distância estimados para ${n} ${n == 1 ? 'trecho' : 'trechos'}. É estimativa: confirme nos links do Google Maps (em “Rotas, clima e endereços”, aba Cronog.).`
        : 'Não consegui estimar estes trechos. Digite o tempo e a distância em Revisar e completar.'
    );
  } catch (e) {
    if (!auto)
      say('Não consegui calcular agora. Digite o tempo e a distância em Revisar e completar.');
  }
  busy = false;
}
