/*LEIT_INI*/
let ARQ_FONTE = '';
function limpaMsg(t) {
  t = String(t || '')
    .replace(/[​-‏‪-‮⁠﻿]/g, '')
    .replace(/ /g, ' ');
  const L = t.split('\n'),
    ROT =
      /^(local|show|hotel|voo|vôo|sa[ií]da|chegada|obs|endere[çc]o|data|hor[áa]rio|hora|equipe|contatos?|cidade|artista|evento|passagem|atra[çc][õo]es|dia|pessoas?)$/i;
  const and =
      /^\s*\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}[:.]\d{2}(?::\d{2})?\s*(?:[ap]\.?m\.?)?\s+[-–—]\s+([^:\d\n]{1,30}):\s?/i,
    ios =
      /^\s*\[\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}[:.]\d{2}(?::\d{2})?\s*(?:[ap]\.?m\.?)?\]\s*([^:\d\n]{1,30}):\s?/i,
    alt =
      /^\s*\[\d{1,2}[:.]\d{2}(?::\d{2})?,?\s+\d{1,2}\/\d{1,2}\/\d{2,4}\]\s*([^:\d\n]{1,30}):\s?/i;
  let na = 0;
  L.forEach((l) => {
    const m = and.exec(l);
    if (m && !ROT.test(m[1].trim())) na++;
  });
  return L.map((l) => {
    if (
      /mensagens e liga[çc][õo]es s[ãa]o protegidas|<m[ií]dia omitida>|mensagem apagada|imagem anexada|\(arquivo anexado\)/i.test(
        l
      ) &&
      /^\s*[\[\d]/.test(l)
    )
      return '';
    for (const r of [ios, alt, and]) {
      const m = r.exec(l);
      if (
        m &&
        !ROT.test(m[1].trim()) &&
        (r !== and || na >= 2 || (/^\s*\d/.test(l) && na >= 1 && L.length < 4))
      )
        return l.slice(m[0].length);
    }
    return l;
  }).join('\n');
}
function relItens() {
  const it = [];
  ((D.leit && D.leit.s) || []).forEach((t, j) => it.push({ t, src: 's', j }));
  (D.shows || []).forEach((s, i) =>
    String(s.obs || '')
      .split('\n')
      .forEach((t, j) => {
        if (
          t.trim() &&
          !/^(p[úu]blico|capacidade|montagem|observa)/i.test(t.trim()) &&
          !/: \d{1,2}(h|:)\d{0,2} – \d/.test(t)
        )
          it.push({ t: t.trim(), src: 'o', i, j });
      })
  );
  return it;
}
function relCalc() {
  const obr = ['data', 'cidade', 'show', 'local', 'endereco'],
    falta = [];
  let ok = 0,
    tot = 0;
  (D.shows || []).forEach((s, i) =>
    obr.forEach((k) => {
      tot++;
      if (String(s[k] || '').trim()) ok++;
      else falta.push({ i, k });
    })
  );
  return { falta, ok, tot, nao: relItens(), fonte: (D.leit && D.leit.f) || '' };
}
function relLimpa(l) {
  l = String(l || '')
    .replace(/[ \t\u00a0]{2,}/g, ' ')
    .trim();
  const m =
    /^(.*?[A-Za-zÀ-ú)])\s*[:.\-]?\s+(\d{1,2}\s*(?:h\s*\d{0,2}|:\d{2}))\s+(?:[aàÀ]s?\s+|-\s*|–\s*)?(\d{1,2}\s*(?:h\s*\d{0,2}|:\d{2}))$/i.exec(
      l
    );
  if (m && m[1].length > 3) {
    const t = m[1].toLowerCase();
    return (
      t.charAt(0).toUpperCase() +
      t.slice(1) +
      ': ' +
      m[2].replace(/\s+/g, '') +
      ' – ' +
      m[3].replace(/\s+/g, '')
    );
  }
  return l;
}
function relNz(x) {
  return String(x || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
const REL_UF =
  'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const REL_PRE =
  /^(são|sao|santa|santo|campo|belo|porto|rio|foz|ribeirão|ribeirao|governador|presidente|nova|novo|dois|três|tres|boa|vila|cabo|juiz|feira|vitória|vitoria|montes|sete|barra|praia|ponta|alto|lagoa|águas|aguas|mato|passo|bom|santana|são|são josé)$/i;
function relCid(s, i, inf) {
  let c = String(s.cidade || '').trim();
  const l = String(s.local || '').trim();
  if (/ - [A-Z]{2}$/.test(c) && c.split(' - ').length == 2 && !/^(em|na|no|de|do|da)\s/i.test(c)) {
    const cw = c.split(' - ')[0].split(/\s+/);
    if (cw.length < 3 || REL_PRE.test(cw[0])) return;
  }
  const usaC =
      !!c &&
      (c.split(/\s+[-–]\s+|[\/|,;]/).length > 2 ||
        (/ - [A-Z]{2}$/.test(c) && c.split(/\s+/).length >= 5) ||
        /^(em|na|no)\s/i.test(c) ||
        (REL_UF.includes(c.slice(-2)) && c.length > 2 && !/ - [A-Z]{2}$/.test(c))),
    usaL = !c && !!l;
  if (!usaC && !usaL) return;
  let src = usaC ? c : l;
  let tm = /(\d{1,2}\s*(?:h\s*\d{0,2}|:\d{2}))\s*\.?$/i.exec(src);
  src = src
    .replace(
      /[,;\s]*(?:show\s*)?(?:às|as|a partir das)?\s*\d{1,2}\s*(?:h\s*\d{0,2}|:\d{2})\s*\.?$/i,
      ''
    )
    .replace(/[\s-]*(?:show\s*)?(?:às|as)\s*$/i, '')
    .trim();
  src = src
    .replace(/\(\s*([A-Z]{2})\s*\)/g, ' - $1')
    .replace(/([A-Za-zÀ-ú])\s*[-/]\s*([A-Z]{2})\b/g, '$1 - $2')
    .replace(/^(?:em|na|no)\s+/i, '');
  const tk = src
    .split(/\s+[-–]\s+|\s*[\/|,;]\s*/)
    .map((x) => x.trim())
    .filter(Boolean);
  let city = '',
    uf = '',
    ven = [],
    how = '';
  let k = tk.findIndex((x, ix) => ix > 0 && REL_UF.includes(x));
  if (k > 0) {
    city = tk[k - 1];
    uf = tk[k];
    ven = tk.slice(0, k - 1).concat(tk.slice(k + 1));
    how = 'separado por traços';
    const w = city.split(/\s+/);
    if (w.length >= 3 && !REL_PRE.test(w[0])) {
      let a = w.length - 1,
        cw = [w[a]];
      while (a > 0 && (REL_PRE.test(w[a - 1]) || /^(de|da|do|dos|das)$/i.test(w[a - 1]))) {
        cw.unshift(w[--a]);
      }
      if (a > 0) {
        city = cw.join(' ');
        ven = [w.slice(0, a).join(' ')].concat(ven);
        how = 'deduzido: última palavra antes de ' + uf;
      }
    }
  } else {
    const last = tk[tk.length - 1] || '',
      w = last.split(/\s+/);
    const u = w[w.length - 1];
    if (w.length >= 2 && REL_UF.includes(u)) {
      let a = w.length - 2,
        cw = [w[a]];
      while (a > 0 && (REL_PRE.test(w[a - 1]) || /^(de|da|do|dos|das)$/i.test(w[a - 1]))) {
        cw.unshift(w[--a]);
      }
      city = cw.join(' ');
      uf = u;
      const rest = w.slice(0, a).join(' ');
      ven = tk.slice(0, -1).concat(rest ? [rest] : []);
      how = 'deduzido: última palavra antes de ' + u;
    }
  }
  if (!city || city.length < 3) return;
  ven = ven
    .map((x) =>
      x
        .replace(/^(?:no|na|em|o|a)\s+/i, '')
        .replace(/[\s,.-]*(?:show\s*)?(?:às|as)\s*$/i, '')
        .trim()
    )
    .filter(Boolean);
  s.cidade = city + ' - ' + uf;
  if (usaL || (usaC && !l)) {
    s.local = ven.join(' - ');
  } else if (usaC && l && ven.length && !l.includes(ven.join(' - '))) s.local = l;
  if (!String(s.show || '').trim() && tm) s.show = tm[1].replace(/\s+/g, '');
  if (how.startsWith('deduzido'))
    inf.push(
      'Show ' +
        (i + 1) +
        ': cidade "' +
        s.cidade +
        '" e local "' +
        s.local +
        '" separados do texto "' +
        src +
        '" (' +
        how +
        ')'
    );
}

function relNzL(x) {
  return String(x || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}
function relHora(v) {
  return String(v || '')
    .replace(/\bHS?\b\.?/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function relCap(x) {
  const w = String(x).trim().split(/\s+/);
  return w
    .map((p, i) =>
      p.length <= 3 &&
      p === p.toUpperCase() &&
      /[A-ZÀ-Ú]/.test(p) &&
      i > 0 &&
      !/^(DE|DA|DO|AS|AO)$/.test(p)
        ? p
        : i
          ? p.toLowerCase()
          : p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()
    )
    .join(' ');
}
function relBlocos(t) {
  const ln = String(t || '')
    .split('\n')
    .map((x) => x.replace(/[ \t ]+/g, ' ').trim());
  const ix = [];
  ln.forEach((l, i) => {
    if (/^data\s*:\s*\d{1,2}\/\d{1,2}\/\d{2,4}/i.test(l)) ix.push(i);
  });
  if (!ix.length) return null;
  if (!ln.some((l) => /^local\s*:/i.test(l))) return null;
  const shows = [];
  let art = '';
  const cab = ln.slice(0, ix[0]).filter(Boolean)[0] || '';
  art = cab.replace(/^cronograma\s*/i, '').trim();
  ix.forEach((a, n) => {
    const b = n + 1 < ix.length ? ix[n + 1] : ln.length;
    const s = {};
    Object.keys(F).forEach((k) => (s[k] = ''));
    const dm = /(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(ln[a]);
    let y = dm[3];
    if (y.length == 2) y = '20' + y;
    s.data = String(dm[1]).padStart(2, '0') + '/' + String(dm[2]).padStart(2, '0') + '/' + y;
    const sa = [],
      tr = [],
      vi = [],
      ob = [],
      pa = [];
    for (let i = a + 1; i < b; i++) {
      let l = ln[i];
      if (!l) continue;
      l = l.replace(/\s+:/g, ':');
      const m = /^([^:]{2,60}?):\s*(.*)$/.exec(l);
      const lab = m ? relNzL(m[1]) : '',
        val = m ? relHora(m[2]) : '';
      if (m && lab == 'local') {
        s.local = m[2].trim();
        continue;
      }
      if (m && /^horario( do)? show$|^show$|^horario$/.test(lab)) {
        const hs = val.match(/\d{1,2}\s*(?::\d{2}|h\s*\d{0,2})/g) || [];
        if (hs[0]) s.show = hs[0].replace(/\s+/g, '');
        if (hs[1]) {
          const p = (x) => {
            const q = /(\d{1,2})\s*(?::|h)\s*(\d{0,2})/.exec(x);
            return +q[1] * 60 + (+q[2] || 0);
          };
          let d = p(hs[1]) - p(hs[0]);
          if (d <= 0) d += 1440;
          s.duracao = String(d);
        }
        continue;
      }
      if ((m && /^passagem( de som)?$/.test(lab)) || /^passagem de som/i.test(relNzL(l))) {
        const v = m ? val : relHora(l.replace(/^passagem de som\s*/i, ''));
        pa.push('Passagem de som: ' + v.replace(/\s+(as|às|a|-)\s+/gi, ' – '));
        continue;
      }
      if (m && /^(saida|chegada)/.test(lab)) {
        sa.push(relCap(m[1]) + ': ' + val);
        continue;
      }
      if (/^voo\b/i.test(relNzL(l))) {
        tr.push(relHora(l));
        continue;
      }
      if (m && /^distancia/.test(lab)) {
        vi.push(relCap(m[1]) + ': ' + val);
        continue;
      }
      if (m && /^hotel$/.test(lab)) {
        s.hotel = m[2].trim();
        continue;
      }
      if (m && /^endereco/.test(lab)) {
        s.endereco = m[2].trim();
        continue;
      }
      if (m && /^contatos?$/.test(lab)) {
        s.contatos = (s.contatos ? s.contatos + '\n' : '') + m[2].trim();
        continue;
      }
      ob.push(m ? relCap(m[1]) + ': ' + val : l);
    }
    s.passagem = pa.join('\n');
    s.saidas = sa.join('\n');
    s.trechos = tr.join('\n');
    s.viagem = vi.join(' · ');
    s.obs = ob.join('\n');
    shows.push(s);
  });
  return { artista: art, aviso: '', origem: '', shows, sobras: [] };
}
function relPosfix() {
  const SH = D.shows || [],
    inf = [];
  SH.forEach((s, i) => {
    try {
      relCid(s, i, inf);
    } catch (e) {}
  });
  SH.forEach((s) => {
    let l = String(s.local || '').trim();
    if (!l) return;
    const m =
      /(?:[,;]\s*(?:show\s*)?(?:às|as|a partir das)?|\s(?:show\s+)?(?:às|as|a partir das))\s*(\d{1,2}\s*(?:h\s*\d{0,2}|:\d{2}))\s*\.?$/i.exec(
        l
      );
    if (m) {
      if (!String(s.show || '').trim()) s.show = m[1].replace(/\s+/g, '');
      l = l.slice(0, m.index).trim();
    }
    l = l
      .replace(/^(?:no|na|em)\s+(?=[A-ZÀ-Ú0-9])/, '')
      .replace(/[\s,;.–-]+$/, '')
      .trim();
    s.local = l;
  });
  if (D.leit) D.leit.i = inf;
  SH.forEach((s) => {
    ['passagem', 'obs'].forEach((k) => {
      if (s[k]) s[k] = String(s[k]).split('\n').map(relLimpa).join('\n');
    });
    if (!String(s.show || '').trim() && s.local) {
      const m = /^(.*?)[\s,–-]*\b(?:show|[àa]s)?\s*(\d{1,2}\s*(?:h\s*\d{0,2}|:\d{2}))\s*$/i.exec(
        String(s.local).trim()
      );
      if (m && m[1].trim().length > 2) {
        s.local = m[1].trim();
        s.show = m[2].replace(/\s+/g, '');
      }
    }
  });
  const cs = SH.map((s) => relNz(s.cidade)).filter(Boolean);
  if (D.leit && D.leit.s)
    D.leit.s = D.leit.s.filter((x) => {
      const n = relNz(x);
      return (
        n && !cs.some((c) => n == c || n.replace(/ [a-z]{2}$/, '') == c.replace(/ [a-z]{2}$/, ''))
      );
    });
}
function relMsg() {
  const r = relCalc(),
    n = D.shows.length;
  return (
    'Li ' +
    n +
    ' ' +
    (n == 1 ? 'show' : 'shows') +
    '. ' +
    (r.falta.length
      ? 'Faltam ' + r.falta.length + ' campo(s) para você preencher (veja o Relatório da leitura). '
      : 'Os campos principais estão preenchidos. ') +
    (r.nao.length ? r.nao.length + ' linha(s) do texto eu não entendi.' : 'Revise cada campo.')
  );
}
const REL_OPC = [
  ['obs', 'Observações'],
  ['hotel', 'Hotel'],
  ['hotelEnd', 'Endereço do hotel'],
  ['local', 'Casa de show / evento'],
  ['endereco', 'Endereço do show'],
  ['trechos', 'Voos, vans e ônibus'],
  ['saidas', 'Saídas e transporte'],
  ['passagem', 'Passagem de som'],
  ['equipe', 'Equipe'],
  ['contatos', 'Contatos'],
  ['ign', 'Ignorar esta linha'],
];
function relHtml() {
  if (!D.shows || (!D.shows.length && !D.leit)) return '';
  const r = relCalc(),
    n = D.shows.length,
    S = D.shows,
    u = (a) => [...new Set(a.filter(Boolean))];
  const chips = [];
  if (D.artista) chips.push('Artista: ' + D.artista);
  if (n) chips.push(n + (n == 1 ? ' show' : ' shows'));
  const ds = u(S.map((s) => s.data));
  if (ds.length) chips.push('Datas: ' + ds.slice(0, 4).join(', ') + (ds.length > 4 ? '…' : ''));
  const cs = u(S.map((s) => s.cidade));
  if (cs.length) chips.push('Cidades: ' + cs.slice(0, 4).join(', ') + (cs.length > 4 ? '…' : ''));
  const hs = u(S.map((s) => s.show));
  if (hs.length) chips.push('Horários: ' + hs.slice(0, 4).join(', '));
  const ls = u(S.map((s) => s.local));
  if (ls.length) chips.push('Locais: ' + ls.slice(0, 3).join(', ') + (ls.length > 3 ? '…' : ''));
  let h =
    '<div class="card rel"><b>Relatório da leitura</b>' +
    (r.fonte ? ' <small>· ' + esc(r.fonte) + '</small>' : '') +
    '<p class="rel-r">Li ' +
    n +
    ' ' +
    (n == 1 ? 'show' : 'shows') +
    ' e achei ' +
    r.ok +
    ' de ' +
    r.tot +
    ' campos principais.</p>';
  h +=
    '<div class="rel-g rel-ok"><b>Entendi</b><div class="rel-chips">' +
    chips.map((c) => '<span class="rchip">' + esc(c) + '</span>').join('') +
    '</div></div>';
  const por = {};
  r.falta.forEach((f) => {
    (por[f.i] = por[f.i] || []).push(f.k);
  });
  const org = !D.origem;
  if (r.falta.length || org) {
    h += '<div class="rel-g rel-fa"><b>Preencha: não achei no texto</b>';
    Object.keys(por).forEach((i) => {
      const s = S[i];
      h +=
        '<div class="rel-l"><span>' +
        esc(s.cidade || s.data || 'Show ' + (+i + 1)) +
        '</span>' +
        por[i]
          .map(
            (k) =>
              '<button type="button" data-a="rel-p" data-i="' +
              i +
              '" data-k="' +
              k +
              '">' +
              esc(F[k]) +
              '</button>'
          )
          .join('') +
        '</div>';
    });
    if (org)
      h +=
        '<div class="rel-l"><span>Geral <small>(opcional, para calcular a rota)</small></span><button type="button" data-a="rel-p" data-i="-1" data-k="origem">Cidade-base da equipe</button></div>';
    h += '</div>';
  } else h += '<div class="rel-g rel-ok"><b>Tudo certo:</b> nenhum campo principal vazio.</div>';
  if (D.leit && D.leit.i && D.leit.i.length) {
    h +=
      '<div class="rel-g rel-fa"><b>Deduzi isto, confira</b>' +
      D.leit.i.map((x) => '<div class="rel-t">' + esc(x) + '</div>').join('') +
      '</div>';
  }
  if (r.nao.length) {
    h +=
      '<div class="rel-g rel-na"><b>Não entendi estas linhas</b><small>As linhas marcadas como "ficou em Observações" eu não soube em qual campo colocar. Diga o que cada uma é.</small>';
    r.nao.forEach((l, j) => {
      h +=
        '<div class="rel-n"><div class="rel-t">' +
        esc(l.t) +
        (l.src == 'o' ? ' <small>(ficou em Observações, show ' + (l.i + 1) + ')</small>' : '') +
        '</div><div class="rel-c"><select data-rel-f="' +
        j +
        '" aria-label="O que é esta linha"><option value="">O que é?</option>' +
        REL_OPC.filter((o) => !(l.src == 'o' && o[0] == 'obs'))
          .map((o) => '<option value="' + o[0] + '">' + o[1] + '</option>')
          .join('') +
        '</select>' +
        (n > 1
          ? '<select data-rel-s="' +
            j +
            '" aria-label="De qual show">' +
            S.map(
              (s, i) =>
                '<option value="' +
                i +
                '"' +
                (l.src == 'o' && l.i == i ? ' selected' : '') +
                '>Show ' +
                (i + 1) +
                (s.cidade ? ' · ' + esc(s.cidade) : '') +
                '</option>'
            ).join('') +
            '</select>'
          : '') +
        '<button type="button" data-a="rel-a" data-j="' +
        j +
        '">Aplicar</button></div></div>';
    });
    h += '</div>';
  }
  return h + '</div>';
}
function relMarca() {
  document.querySelectorAll('.falta').forEach((e) => e.classList.remove('falta'));
  const r = relCalc();
  r.falta.forEach((f) => {
    const e = document.querySelector(
      '[data-p=editar] [data-k="' + f.k + '"][data-i="' + f.i + '"]'
    );
    if (e) e.classList.add('falta');
  });
}
function relRender() {
  try {
    ['rel-v', 'rel-e'].forEach((id) => {
      const e = $('#' + id);
      if (e) e.innerHTML = relHtml();
    });
    relMarca();
  } catch (e) {}
}
function relIr(i, k) {
  tab('editar');
  setTimeout(() => {
    const e = document.querySelector('[data-p=editar] [data-k="' + k + '"][data-i="' + i + '"]');
    if (!e) return;
    const d = e.closest('details');
    if (d) d.open = true;
    e.scrollIntoView({ block: 'center' });
    e.focus();
    say('Preencha: ' + (k == 'origem' ? 'Cidade-base da equipe' : F[k]) + '.');
  }, 80);
}
function relAplica(j) {
  const sel = document.querySelector('[data-rel-f="' + j + '"]'),
    ss = document.querySelector('[data-rel-s="' + j + '"]'),
    k = sel && sel.value,
    it = relItens()[j];
  if (!k) return say('Escolha primeiro o que esta linha é.');
  if (!it) return;
  const tgt = ss ? +ss.value : it.src == 'o' ? it.i : 0;
  if (k != 'ign') {
    const s = D.shows[tgt];
    if (!s) return say('Não há show para receber esta linha.');
    const mult = AREA.includes(k);
    s[k] = String(s[k] || '').trim() ? (mult ? s[k] + '\n' + it.t : s[k] + ' · ' + it.t) : it.t;
  }
  if (it.src == 's') D.leit.s.splice(it.j, 1);
  else {
    const s = D.shows[it.i],
      ls = String(s.obs || '').split('\n');
    ls.splice(it.j, 1);
    s.obs = ls.join('\n');
  }
  save();
  all();
  say(k == 'ign' ? 'Linha ignorada.' : 'Coloquei no campo escolhido.');
}
async function pdfLib() {
  if (window.pdfjsLib && window.pdfjsLib.__ok) return window.pdfjsLib;
  for (const b of ['pdf/', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/']) {
    try {
      if (!window.pdfjsLib)
        await new Promise((ok, no) => {
          const s = document.createElement('script');
          s.src = b + 'pdf.min.js';
          s.onload = ok;
          s.onerror = () => {
            s.remove();
            no(new Error('x'));
          };
          document.head.appendChild(s);
        });
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = b + 'pdf.worker.min.js';
        window.pdfjsLib.__ok = 1;
        return window.pdfjsLib;
      }
    } catch (e) {}
  }
  throw new Error('offline');
}
function docxXml(x) {
  const dec = (s) =>
      s
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&#(\d+);/g, (m, c) => String.fromCharCode(+c))
        .replace(/&amp;/g, '&'),
    par = (p) => {
      let t = '';
      p.replace(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>/g, (m, a) => {
        t += a !== undefined ? a : m == '<w:br/>' ? '\n' : ' ';
        return '';
      });
      return dec(t);
    },
    out = [];
  x.replace(/<w:tbl>[\s\S]*?<\/w:tbl>|<w:p[\s>][\s\S]*?<\/w:p>/g, (m) => {
    if (m.startsWith('<w:tbl>')) {
      m.replace(/<w:tr[\s>][\s\S]*?<\/w:tr>/g, (tr) => {
        const cel = [];
        tr.replace(/<w:tc>[\s\S]*?<\/w:tc>/g, (tc) => {
          cel.push(
            (tc.match(/<w:p[\s>][\s\S]*?<\/w:p>/g) || [])
              .map(par)
              .join(' ')
              .replace(/\s+/g, ' ')
              .trim()
          );
          return '';
        });
        const u = cel.filter((c, i) => c && c !== cel[i - 1]);
        if (u.length) out.push(u.join(' | '));
        return '';
      });
    } else out.push(par(m));
    return '';
  });
  return out.join('\n');
}
async function docxTexto(f) {
  const b = new Uint8Array(await f.arrayBuffer()),
    dv = new DataView(b.buffer);
  let e = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) {
    if (dv.getUint32(i, true) == 0x06054b50) {
      e = i;
      break;
    }
  }
  if (e < 0) throw new Error('zip');
  const n = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true),
    xml = null;
  for (let k = 0; k < n; k++) {
    if (dv.getUint32(p, true) != 0x02014b50) break;
    const met = dv.getUint16(p + 10, true),
      csz = dv.getUint32(p + 20, true),
      nl = dv.getUint16(p + 28, true),
      el = dv.getUint16(p + 30, true),
      cl = dv.getUint16(p + 32, true),
      off = dv.getUint32(p + 42, true),
      nome = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl));
    if (nome == 'word/document.xml') {
      const l1 = dv.getUint16(off + 26, true),
        l2 = dv.getUint16(off + 28, true),
        ds = off + 30 + l1 + l2,
        dat = b.subarray(ds, ds + csz);
      if (met == 0) xml = new TextDecoder().decode(dat);
      else if (met == 8 && typeof DecompressionStream != 'undefined') {
        xml = await new Response(
          new Blob([dat]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
        ).text();
      }
      break;
    }
    p += 46 + nl + el + cl;
  }
  if (!xml) throw new Error('docx');
  return docxXml(xml);
}

function docBin(buf) {
  const u = new Uint8Array(buf),
    dv = new DataView(buf);
  if (u.length < 512 || dv.getUint32(0, true) != 0xe011cfd0) throw new Error('nao e doc');
  const ss = 1 << dv.getUint16(0x1e, true),
    ms = 1 << dv.getUint16(0x20, true),
    cut = dv.getUint32(0x38, true);
  const off = (s) => (s + 1) * ss;
  const difat = [];
  for (let i = 0; i < 109; i++) {
    const v = dv.getInt32(0x4c + i * 4, true);
    if (v >= 0) difat.push(v);
  }
  let dn = dv.getInt32(0x44, true);
  for (let g = 0; dn >= 0 && g < 64; g++) {
    const o = off(dn);
    for (let i = 0; i < ss / 4 - 1; i++) {
      const v = dv.getInt32(o + i * 4, true);
      if (v >= 0) difat.push(v);
    }
    dn = dv.getInt32(o + ss - 4, true);
  }
  const fat = [];
  difat.forEach((s) => {
    const o = off(s);
    for (let i = 0; i < ss / 4; i++) fat.push(dv.getInt32(o + i * 4, true));
  });
  const chain = (s, tab) => {
    const r = [];
    let g = 0;
    while (s >= 0 && s < 0xfffffff0 && g++ < 100000) {
      r.push(s);
      s = tab[s];
    }
    return r;
  };
  const rd = (s) => {
    const c = chain(s, fat),
      o = new Uint8Array(c.length * ss);
    c.forEach((x, i) => o.set(u.subarray(off(x), off(x) + ss), i * ss));
    return o;
  };
  const dir = rd(dv.getInt32(0x30, true)),
    ents = [];
  for (let i = 0; i + 128 <= dir.length; i += 128) {
    const d = new DataView(dir.buffer, dir.byteOffset + i, 128),
      nl = d.getUint16(0x40, true);
    let nm = '';
    for (let k = 0; k < Math.max(0, nl / 2 - 1); k++)
      nm += String.fromCharCode(d.getUint16(k * 2, true));
    ents.push({ nm, t: d.getUint8(0x42), st: d.getInt32(0x74, true), sz: d.getUint32(0x78, true) });
  }
  const root = ents[0];
  let mini = null,
    mfat = null;
  const stream = (e) => {
    if (e.sz < cut) {
      if (!mini) {
        mini = rd(root.st);
        const mf = rd(dv.getInt32(0x3c, true));
        const dm = new DataView(mf.buffer, mf.byteOffset, mf.length);
        mfat = [];
        for (let i = 0; i < mf.length / 4; i++) mfat.push(dm.getInt32(i * 4, true));
      }
      const c = chain(e.st, mfat),
        o = new Uint8Array(c.length * ms);
      c.forEach((x, i) => o.set(mini.subarray(x * ms, x * ms + ms), i * ms));
      return o.subarray(0, e.sz);
    }
    return rd(e.st).subarray(0, e.sz);
  };
  const wd = ents.find((e) => e.nm == 'WordDocument');
  if (!wd) throw new Error('sem WordDocument');
  const W = stream(wd),
    w = new DataView(W.buffer, W.byteOffset, W.length);
  if (w.getUint16(0, true) != 0xa5ec) throw new Error('fib');
  const tb = ents.find((e) => e.nm == (w.getUint16(0x0a, true) & 0x200 ? '1Table' : '0Table'));
  if (!tb) throw new Error('sem tabela');
  const T = stream(tb),
    t = new DataView(T.buffer, T.byteOffset, T.length);
  const csw = w.getUint16(0x20, true),
    p1 = 0x22 + csw * 2,
    cslw = w.getUint16(p1, true),
    p2 = p1 + 2 + cslw * 4,
    ccpText = w.getInt32(p1 + 2 + 3 * 4, true);
  const fcClx = w.getUint32(p2 + 2 + 33 * 8, true),
    lcbClx = w.getUint32(p2 + 2 + 33 * 8 + 4, true);
  let p = fcClx;
  const end = fcClx + lcbClx;
  while (p < end && T[p] == 1) {
    p += 3 + t.getUint16(p + 1, true);
  }
  if (T[p] != 2) throw new Error('sem clx');
  const lcb = t.getUint32(p + 1, true),
    pl = p + 5,
    n = (lcb - 4) / 12;
  const dec = new TextDecoder('windows-1252');
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = t.getUint32(pl + i * 4, true),
      b = t.getUint32(pl + (i + 1) * 4, true),
      fc = t.getUint32(pl + (n + 1) * 4 + i * 8 + 2, true);
    let c0 = a,
      c1 = Math.min(b, ccpText);
    if (c0 >= c1) continue;
    const cnt = c1 - c0;
    if (fc & 0x40000000) {
      const o = (fc & 0x3fffffff) >> 1;
      out += dec.decode(W.subarray(o, o + cnt));
    } else {
      const o = fc;
      out += new TextDecoder('utf-16le').decode(W.subarray(o, o + cnt * 2));
    }
  }
  out = out
    .replace(/\x13[^\x14\x15]*\x14/g, '')
    .replace(/[\x13\x15]/g, '')
    .replace(/\r?\x07\r?\x07\r?/g, '\n')
    .replace(/\r?\x07\r?/g, ' | ')
    .replace(/[\x0B\x0C]/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\x00-\x08\x0E-\x1F]/g, '');
  return out
    .split('\n')
    .map((l) =>
      l
        .replace(/(\s*\|\s*)+$/, '')
        .replace(/\s+\|\s+\|/g, ' |')
        .trim()
    )
    .filter((l, i, a) => l || a[i - 1])
    .join('\n');
}
function relPares(t) {
  return String(t)
    .split('\n')
    .map((l) => {
      if (l.indexOf(' | ') < 0) return l;
      const c = l.split(' | ').map((x) => x.trim());
      if (c.length < 2 || c.length % 2) return l;
      let ok = true,
        dig = false;
      for (let i = 0; i < c.length; i += 2) {
        if (c[i].length > 32 || /\d/.test(c[i]) || !c[i]) {
          ok = false;
          break;
        }
        if (/\d/.test(c[i + 1])) dig = true;
      }
      if (!ok || !dig) return l;
      const o = [];
      for (let i = 0; i < c.length; i += 2) o.push(c[i] + ': ' + c[i + 1]);
      return o.join('\n');
    })
    .join('\n');
}
async function relArquivo(f) {
  if (!f) return;
  if (f.size > 15e6) return say('Arquivo grande demais (máximo 15 MB).');
  const nm = f.name || 'arquivo',
    ext = (nm.split('.').pop() || '').toLowerCase();
  let txt = '';
  say('Lendo ' + nm + '…');
  try {
    if (ext == 'pdf' || f.type == 'application/pdf') txt = await pcLePdf(f);
    else if (ext == 'docx') txt = await docxTexto(f);
    else if (ext == 'doc') {
      try {
        txt = docBin(await f.arrayBuffer());
      } catch (e) {
        return say(
          'Não consegui ler este Word antigo (.doc). Abra no Word, salve como .docx ou PDF e envie de novo, ou cole o texto.'
        );
      }
    } else if (/^image\//.test(f.type))
      return say(
        'Isto é uma imagem. O app não lê texto dentro de imagem. Cole o texto aqui ou envie um PDF que tenha texto.'
      );
    else txt = await f.text();
  } catch (e) {
    return say(
      e && e.message == 'offline'
        ? 'Não consegui carregar o leitor de PDF. Confira a internet e tente de novo, ou cole o texto.'
        : 'Não consegui ler este arquivo. Cole o texto aqui.'
    );
  }
  txt = String(txt || '')
    .replace(/\r\n?/g, '\n')
    .trim();
  if (ext == 'doc' || ext == 'docx') txt = relPares(txt);
  if (txt.replace(/\s/g, '').length < 20)
    return say(
      ext == 'pdf'
        ? 'Este PDF não tem texto que eu consiga ler (provavelmente é imagem ou foto escaneada). Cole o texto ou digite as informações.'
        : 'O arquivo está vazio ou sem texto.'
    );
  $('#txt').value = txt.slice(0, 60000);
  ARQ_FONTE = 'Arquivo: ' + nm;
  try {
    await montar(false);
  } finally {
    ARQ_FONTE = '';
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a^="rel-"]');
  if (!b) return;
  const a = b.dataset.a;
  if (a == 'rel-p') relIr(+b.dataset.i, b.dataset.k);
  else if (a == 'rel-a') relAplica(+b.dataset.j);
  else if (a == 'rel-arq') {
    const i = $('#rel-arq');
    if (i) i.click();
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id == 'rel-arq') {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    relArquivo(f);
  } else if (e.target.closest && e.target.closest('[data-p=editar]')) setTimeout(relRender, 50);
});
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-tab]')) setTimeout(relRender, 30);
});
{
  const _all = all;
  all = function () {
    const r = _all.apply(this, arguments);
    relRender();
    return r;
  };
}

/*LEIT_FIM*/
