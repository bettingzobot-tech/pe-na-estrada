/* --- catalogo de estilos atualizavel (estilos.json) --- */
function agCatalogo(j) {
  try {
    if (!j || typeof j != 'object') return 0;
    let n = 0;
    const hx = /^#[0-9a-fA-F]{6}$/;
    for (const k in j.paletas || {}) {
      const v = j.paletas[k];
      if (
        /^[a-z0-9]{2,16}$/.test(k) &&
        Array.isArray(v) &&
        v.length >= 5 &&
        v.length <= 6 &&
        v.every((x) => hx.test(x))
      ) {
        AG_TEMAS[k] = v.slice(0, 6);
        AG_COR_NOMES[k] = String((j.nomes && j.nomes[k]) || k).slice(0, 40);
        if (j.claras && j.claras.includes(k)) AG_CLAROS.add(k);
        n++;
      }
    }
    for (const id in j.modelos || {}) {
      const m = j.modelos[id];
      if (!/^[a-z0-9]{2,16}$/.test(id) || !Array.isArray(m) || typeof m[1] != 'object') continue;
      const r = m[1],
        ok = (v, l, d) => (l.includes(v) ? v : d),
        rec = {
          bg: ok(r.bg, AG_BGS, 'dark'),
          comp: ok(r.comp, ['A', 'B', 'C', 'D', 'E', 'F', 'G'], 'A'),
          title: ok(r.title, AG_TIT, 'stack'),
          sub: r.sub == 'mes' ? 'mes' : 'tipo',
          list: ok(r.list, AG_LISTS, 'chip'),
          cols: r.cols == 2 ? 2 : 1,
          box: r.box ? 1 : 0,
          deco: (Array.isArray(r.deco) ? r.deco : [])
            .filter((d) => AG_DECO.includes(d))
            .slice(0, 3),
          cores: AG_TEMAS[r.cores] ? r.cores : 'azul',
        };
      const novo = !AG_PRE[id];
      AG_PRE[id] = [
        String(m[0])
          .replace(/[<>&"']/g, '')
          .slice(0, 40),
        rec,
      ];
      if (novo) {
        const i = AG_LAYS.findIndex((x) => !AG_PRE[x[0]]);
        AG_LAYS.splice(i < 0 ? AG_LAYS.length : i, 0, [id, AG_PRE[id][0]]);
        AG_NEW.push(id);
      } else {
        const x = AG_LAYS.find((q) => q[0] == id);
        if (x) x[1] = AG_PRE[id][0];
      }
      n++;
    }
    if (n) {
      const L = $('#ag-lay'),
        Co = $('#ag-tema');
      if (L) delete L.dataset.n;
      if (Co) delete Co.dataset.n;
      try {
        agCfgUi();
      } catch (e) {}
    }
    return n;
  } catch (e) {
    return 0;
  }
}
async function agCatalogoCarrega() {
  try {
    const s = localStorage.getItem('pne_ag_cat');
    if (s) agCatalogo(JSON.parse(s));
  } catch (e) {}
  try {
    const r = await fetch('estilos.json', { cache: 'no-cache' });
    if (!r.ok) return;
    const t = await r.text();
    if (t.length > 200000) return;
    const j = JSON.parse(t);
    if (agCatalogo(j))
      try {
        localStorage.setItem('pne_ag_cat', t);
      } catch (e) {}
  } catch (e) {}
}

function campos(L) {
  const re =
      /\b(local do show|local|hotel|endere[çc]o|instagram|atra[çc][õo]es|show\s*time|show|clima|previs[ãa]o do tempo|previs[ãa]o|cidade)\b(\s*:\s*|\s+(?=\d{1,2}[:h]\d?))?/gi,
    h = [];
  let m;
  while ((m = re.exec(L))) {
    const colon = m[2] && m[2].includes(':'),
      tempo = m[2] && !colon && /^show/i.test(m[1]);
    const pre = L.slice(0, m.index).replace(/\s+$/, ''),
      sepOk = m.index == 0 || /[.|·;,\-–]$/.test(pre);
    if ((colon || tempo) && !sepOk) continue;
    if (colon || tempo || m.index == 0) {
      const k = m[1].toLowerCase().replace(/\s+/g, ' ');
      h.push({
        k,
        i: m.index,
        e: !colon && !tempo && k == 'hotel' ? m.index : m.index + m[0].length,
      });
    }
  }
  if (!h.length) return [[null, L]];
  const out = [];
  if (L.slice(0, h[0].i).trim()) out.push([null, L.slice(0, h[0].i)]);
  h.forEach((q, n) => out.push([q.k, L.slice(q.e, n + 1 < h.length ? h[n + 1].i : L.length)]));
  return out
    .map(([k, v]) => [k, v.replace(/[\s.·|;,\-–]+$/, '').trim()])
    .filter(([k, v]) => k || v);
}
function local0(t) {
  t = String(t).replace(/\r\n?/g, '\n').replace(/\*/g, '');
  const r = { artista: '', aviso: 'Sujeito a alteração.', shows: [], sobras: [] };
  let s,
    key = null,
    leg = '',
    pend = [],
    pre = [];
  const ini = (l) => {
    const d = /\b(\d\d?)\/(\d\d?)(?:\/(\d{2,4}))?\b/.exec(l);
    if (!d) return null;
    return l
      .slice(0, d.index)
      .replace(SEM, '')
      .replace(/\b(dia|data|dt)\b/gi, '')
      .replace(/[^\p{L}\p{N}]/gu, '').length > 2
      ? null
      : d;
  };
  const lines = [];
  t.split('\n').forEach((l) => {
    l = l
      .trim()
      .replace(/^[^\p{L}\p{N}@]+/u, '')
      .replace(
        /^((?:(?:dia|data)\s*:?\s*)?(?:(?:segunda|ter[çc]a|quarta|quinta|sexta)(?:[\s-]*feira)?|s[áa]bado|domingo)?[\s,:.\-–]*)(\d{1,2})\s+de\s+(janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)(?:\s+de\s+(\d{4}))?/i,
        (a, p, d, m, y) =>
          p +
          String(d).padStart(2, '0') +
          '/' +
          String(
            [
              'janeiro',
              'fevereiro',
              'marco',
              'abril',
              'maio',
              'junho',
              'julho',
              'agosto',
              'setembro',
              'outubro',
              'novembro',
              'dezembro',
            ].indexOf(m.toLowerCase().replace('ç', 'c')) + 1
          ).padStart(2, '0') +
          (y ? '/' + y : '')
      );
    if (l)
      l.split(/\s+\.\s+|\s*·\s*/).forEach((q) => {
        q = q.trim();
        if (q) lines.push(sinRot(q));
      });
  });
  let fly = false,
    qm = false,
    qs = [],
    ida = false,
    hotelAll = '',
    lh = false,
    wasH = false,
    pc = false,
    ps = false;
  const fq = () => {
    if (qm) {
      qm = false;
      if (qs.length && s) {
        const t = r.shows.find((x) => x.hotel) || s;
        t.hotelInfo = (
          (t.hotelInfo || '') +
          (t.hotelInfo ? '\n' : '') +
          'Quartos: ' +
          qs.join(', ')
        ).trim();
      }
      qs = [];
    }
  };
  for (const L of lines) {
    const wasFly = fly;
    fly = false;
    wasH = lh;
    lh = false;
    if (s) {
      if (/^quartos?\b/i.test(L)) {
        qm = true;
        qs = [];
        const rs = L.replace(/^quartos?(\s+do\s+hotel)?\s*:?\s*/i, '');
        rs.split(/\s*[\/;,]\s*/).forEach((q) => {
          if (/^[A-Za-zÀ-ú.'() ]{2,30}\s+\d{2,4}$/.test(q.trim())) qs.push(q.trim());
        });
        if (qs.length) fq();
        continue;
      }
      if (qm) {
        if (/^[A-Za-zÀ-ú.'() ]{2,30}\s+\d{2,4}$/.test(L)) {
          qs.push(L);
          continue;
        }
        fq();
      }
      {
        const mi = /^ida\s+(?:para|ao|pro)\s+(?:o\s+)?show\s*:?\s*(.*)$/i.exec(L);
        if (mi) {
          if (mi[1] && /\d/.test(mi[1])) {
            s.saidas += (s.saidas ? '\n' : '') + 'Ida ao show: ' + mi[1];
            const t = mins(mi[1]);
            if (t !== null && !s.partida) {
              const hh =
                String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
              s.partida = hh;
            }
          } else ida = true;
          continue;
        }
      }
      if (
        wasFly &&
        (/^(companhia\s*:?\s*)?(gol|latam|azul|tap|voepass)\b/i.test(L) || /^hor[áa]rio\b/i.test(L))
      ) {
        {
          const ar = String(s.trechos || '').split('\n');
          let ix = -1;
          ar.forEach((l, i) => {
            if (/^v[ôo]o/i.test(l)) ix = i;
          });
          const ad = L.replace(/^companhia\s*:?\s*/i, '').replace(/^hor[áa]rio\s*:?\s*/i, '');
          if (ix >= 0) ar[ix] = ar[ix] + ' ' + ad;
          else ar.push(L);
          s.trechos = ar.join('\n');
        }
        fly = true;
        continue;
      }
      if (ida && /^(sa[íi]da|partida)/i.test(L)) {
        const m = /(\d{1,2})[:h](\d{2})?/.exec(L),
          t = m ? String(m[1]).padStart(2, '0') + ':' + (m[2] || '00') : '';
        let tg = s;
        if (t && r.shows.length > 1) {
          const tm = mins(t);
          let best = 1e9;
          r.shows.forEach((x) => {
            const sm = mins(x.show);
            if (sm === null || tm === null) return;
            const g = (((sm - tm) % 1440) + 1440) % 1440;
            if (g < best) {
              best = g;
              tg = x;
            }
          });
        }
        tg.saidas +=
          (tg.saidas ? '\n' : '') +
          'Ida ao show: ' +
          L.replace(/^(sa[íi]da|partida)\s*/i, 'Saída ');
        if (t && (!tg.partida || t < tg.partida)) tg.partida = t;
        continue;
      }
    }
    if (/^(cronograma|agenda)/i.test(L) && !s) {
      r.artista = L.replace(/cronograma|agenda( de shows)?/gi, '')
        .replace(MES, '')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^(de|do|da)\s+/i, '')
        .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N})]+$/gu, '');
      continue;
    }
    if (!s && /^(bom dia|boa tarde|boa noite|ol[áa]\b|oi\b|segue|pessoal|galera|fala\b)/i.test(L))
      continue;
    if (
      /^(v[ôo]o|van|[ôo]nibus|bus|loc(alizador)?(?![a-zà-ú])|(gol|latam|azul)\s*\d|(G3|LA|AD)\s?\d{3})/i.test(
        L
      )
    ) {
      if (s) {
        s.trechos = (s.trechos ? s.trechos + '\n' : '') + L;
        fly = true;
        if (/\sx\s/i.test(L) && /\d+\s*(h|km)/i.test(L)) {
          const vv = viag(L);
          if (vv) leg = vv;
        }
      } else pend.push(L);
      key = null;
      continue;
    }
    const d = ini(L);
    if (d) {
      let rest = L.slice(d.index + d[0].length)
          .replace(/^[\s:.,\-–|]+/, '')
          .replace(SEM, '')
          .replace(/^[\s:.,\-–|]+/, '')
          .replace(/^\([^)]*\)[\s|,.\-–:]*/, '')
          .replace(/^[^\p{L}\p{N}]+/u, ''),
        cm = RC.exec(rest),
        cid = '';
      if (cm) {
        cid = titulo(cm[1].trim()) + ' - ' + cm[2];
        rest = rest.slice(cm[0].length);
      }
      rest = rest.replace(/^[\s,.\-–|]+/, '');
      const tk = rest
        .split(/\s+[-–|]\s+|\s*[-–|]\s+/)
        .map((q) => q.trim())
        .filter(Boolean);
      let show = '';
      const loc = [];
      tk.forEach((q, n) => {
        const tm = /^(\d{1,2}(?::\d\d|h\d*))\s+(\S.*)$/i.exec(q);
        if (tm && !show) {
          show = tm[1];
          loc.push(tm[2]);
          return;
        }
        if (/^((show\s*time|show|hor[áa]rio)\s*:?\s*)?\d{1,2}(:\d\d|h\d*)$/i.test(q)) {
          if (!show) show = /\d{1,2}(:\d\d|h\d*)/i.exec(q)[0];
        } else if (
          !cid &&
          !n &&
          /^[A-Za-zÀ-ú.'\- ]{3,40}$/.test(q) &&
          (tk.length > 1 || !/\d/.test(q))
        )
          cid = titulo(q);
        else {
          const st = /^(?:show\s*time|show)\s*:?\s*(\d{1,2}(?::\d\d|h\d*))\s+(\S.*)$/i.exec(q);
          if (st && !show) {
            show = st[1];
            loc.push(st[2]);
          } else loc.push(q);
        }
      });
      s = {
        data: d[0],
        cidade: cid,
        show,
        local: loc.join(' - '),
        viagem: leg,
        saidas: '',
        obs: '',
      };
      pc = !cid;
      leg = '';
      key = null;
      ida = false;
      qm = false;
      r.shows.push(s);
      if (pend.length) {
        s.trechos = pend.join('\n');
        pend = [];
      }
      continue;
    }
    if (!s) {
      if (
        !/^(abra[çc]os?|obrigad[oa]s?|att\.?|atenciosamente|valeu|grat[oa]s?|bjs?|beijos?|at[ée] mais|tmj)\b/i.test(
          L
        ) &&
        !/\?\s*$/.test(L)
      ) {
        if (!r.artista) r.artista = L.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N})]+$/gu, '');
        else pre.push(L);
      }
      continue;
    }
    {
      let m;
      if ((m = /^(equipe|t[ée]cnicos?|time)\s*:\s*(.+)$/i.exec(L))) {
        s.equipe = (s.equipe ? s.equipe + '\n' : '') + m[2];
        key = null;
        continue;
      }
      if (
        (/^(?:transporte\s*:)?[^\p{L}\d]*(sa[íi]da|v[ôo]o|chegada|van|[ôo]nibus|carro)?[^\p{L}\d]*$/iu.test(
          L
        ) &&
          /\p{L}/u.test(L) &&
          /^(?:transporte\s*:)?[^\p{L}\d]*(sa[íi]da|v[ôo]o|chegada|van|[ôo]nibus|carro)?[^\p{L}\d]*$/iu.exec(
            L
          )[1]) ||
        /^transporte\s*:\s*$/i.test(L)
      ) {
        key = null;
        continue;
      }
      if (/^chegada\s+prevista\b[^:]*:\s*\d/i.test(L)) {
        key = null;
        continue;
      }
      if (/^check[\s-]*(in|out)\b.*\d/i.test(L)) {
        s.saidas = (s.saidas ? s.saidas + '\n' : '') + L;
        key = null;
        continue;
      }
      if ((m = /^observa[çc][ãa]o\s*:\s*(.+)$/i.exec(L))) {
        s.obs = (s.obs ? s.obs + '\n' : '') + m[1];
        key = null;
        continue;
      }
      if ((m = /^(?:passagem\s+de\s+)?som\s*:\s*(.+)$/i.exec(L))) {
        s.passagem = (s.passagem ? s.passagem + '\n' : '') + m[1];
        key = null;
        continue;
      }
      if ((m = /^observa[çc][õo]es\s*:\s*(.+)$/i.exec(L))) {
        s.obs = (s.obs ? s.obs + '\n' : '') + m[1];
        key = null;
        continue;
      }
      if (
        (m =
          /^(?:dura[cç][aã]o(?:\s+do\s+show)?|tempo\s+d[eo]\s+show)\s*:?\s*(?:(\d{1,2})\s*h\s*(\d{1,2})?|(\d{1,3})\s*min\w*|(\d{1,3}))\s*$/i.exec(
            L
          ))
      ) {
        if (!s.duracao) {
          s.duracao = String(m[1] ? +m[1] * 60 + +(m[2] || 0) : +(m[3] || m[4]));
        }
        key = null;
        continue;
      }
      if (/^(contatos?|produtor[a]?|produ[çc][ãa]o|respons[áa]vel)\b[^:]{0,30}:\s*\S/i.test(L)) {
        s.contatos = (s.contatos ? s.contatos + '\n' : '') + L.replace(/^contatos?\s*:\s*/i, '');
        key = null;
        continue;
      }
      if (/^passagem\s+de\s+som\b/i.test(L)) {
        s.passagem = (s.passagem ? s.passagem + '\n' : '') + L;
        key = null;
        continue;
      }
      if ((m = /^hotel\s+(?:em\s+todas|para\s+todas|todas)[^:]*:\s*(.+)$/i.exec(L))) {
        hotelAll = m[1];
        key = null;
        continue;
      }
      if ((m = /^endere[çc]o\s+do\s+hotel\s*:?\s*(.+)$/i.exec(L))) {
        s.hotelEnd = m[1];
        key = null;
        continue;
      }
      if (
        wasH &&
        /^(av\.?|avenida|rua|r\.|rod\.?|rodovia|al\.?|alameda|pra[çc]a|estrada|travessa)\b/i.test(
          L
        ) &&
        !s.hotelEnd
      ) {
        s.hotelEnd = L;
        key = null;
        continue;
      }
      if ((m = /^passagem\s+a[ée]rea\s*:?\s*(.+)$/i.exec(L))) {
        s.trechos = (s.trechos ? s.trechos + '\n' : '') + m[1];
        key = null;
        continue;
      }
      if (
        (m =
          /^hor[áa]rio(?:\s+do\s+show)?\s*:?\s*(\d{1,2}(?::\d\d|h\d*))(?:\s*(?:[àa]s|[-–])\s*(\d{1,2}(?::\d\d|h\d*)))?\s*$/i.exec(
            L
          ))
      ) {
        if (!s.show) {
          s.show = m[1];
          if (m[2]) {
            const a = mins(m[1]),
              b = mins(m[2]),
              d = (((b - a) % 1440) + 1440) % 1440;
            if (d > 0 && d <= 720) s.duracao = String(d);
          }
        } else s.obs += (s.obs ? '\n' : '') + L;
        key = null;
        continue;
      }
      if ((m = /^(?:tempo\s+de\s+)?viagem\s*:?\s*(.+)$/i.exec(L))) {
        const v = viag(m[1]);
        if (v) {
          s.viagem = v;
          key = null;
          continue;
        }
      }
      if (/^(volta|retorno|retornar)\b/i.test(L) && /\d{1,2}\s*(?::\d\d|h)/i.test(L)) {
        s.saidas += (s.saidas ? '\n' : '') + L;
        key = null;
        continue;
      }
      if (!s.show && /^\d{1,2}(?::\d\d|h\d*)$/.test(L)) {
        s.show = L;
        ps = true;
        key = null;
        continue;
      }
      if (
        ps &&
        s.show &&
        !s.local &&
        /^[^:]{3,60}$/.test(L) &&
        !/^(hotel|voo|van|sa[íi]da|quarto|endere|insta|atra|equipe|contato|camarim|passagem)/i.test(
          L
        )
      ) {
        s.local = L;
        ps = false;
        key = null;
        continue;
      }
      ps = false;
      if (s && !s.cidade && cidSolta(L)) {
        s.cidade = cidFix(L);
        pc = false;
        continue;
      }
      if (
        /^📍/.test(L) ||
        (pc &&
          /^[A-Za-zÀ-ú.' ]{3,40}$/.test(L) &&
          !/\d/.test(L) &&
          !/^(local|hotel|show|endere|insta|atra|voo|van|saida|saída|quarto)/i.test(L)) ||
        (pc && RC.test(L) && !/\d/.test(L))
      ) {
        if (s && !s.cidade) {
          const c = RC.exec(L);
          s.cidade = c ? titulo(c[1].trim()) + ' - ' + c[2] : titulo(L);
          pc = false;
          continue;
        }
      }
      pc = false;
    }
    for (const [k, v] of campos(L)) {
      if (!/[\p{L}\p{N}]/u.test(v)) continue;
      if (k) {
        const f = /^local/.test(k)
          ? 'local'
          : k == 'hotel'
            ? 'hotel'
            : /^endere/.test(k)
              ? 'endereco'
              : k == 'instagram'
                ? 'instagram'
                : /^atra/.test(k)
                  ? 'atracoes'
                  : /^show/.test(k)
                    ? 'show'
                    : /^(clima|previs)/.test(k)
                      ? 'clima'
                      : 'cidade';
        if (f == 'show') {
          const m = /\d{1,2}(?::\d\d|h\d*)/i.exec(v);
          if (m) {
            s.show = m[0];
            const resto = v
              .replace(m[0], '')
              .replace(/^[\s\-–:@,]+|^[àa]s\s+/i, '')
              .trim();
            if (resto && !s.local) s.local = resto;
          } else if (v) s.obs += (s.obs ? '\n' : '') + v;
          key = null;
        } else {
          s[f] = f == 'cidade' ? titulo(v) : v;
          key = f == 'endereco' || f == 'atracoes' ? f : null;
          if (f == 'hotel') lh = true;
        }
        continue;
      }
      if (/^voltaremos/i.test(v) && !/\d{1,2}\s*(?::\d\d|h)/.test(v))
        r.aviso = v + ' Sujeito a alteração.';
      else if (/^su[je]{1,3}ito\s+a/i.test(v)) continue;
      else if (/\sx\s.*(\d+\s*h|\d+\s*km)/i.test(v)) leg = viag(v);
      else if (/^\d+\s*h.*km/i.test(v)) s.viagem = viag(v);
      else if (/^(sa[íi]da|partida)/i.test(v)) s.saidas += (s.saidas ? '\n' : '') + v;
      else if (
        key &&
        !/^(camarim|contato|produtor|passagem|equipe|aliment|check|hor[áa]rio|observa|obs\b|montagem|port[õo]es|hotel|v[ôo]o|van\b|[ôo]nibus|sa[íi]da|volta|retorno|quarto)/i.test(
          v
        )
      )
        s[key] = ((s[key] || '') + (key == 'atracoes' ? ', ' : ' ') + v).trim();
      else {
        key = null;
        s.obs += (s.obs ? '\n' : '') + v;
      }
    }
  }
  fq();
  if (hotelAll)
    r.shows.forEach((x) => {
      if (!x.hotel) x.hotel = hotelAll;
    });
  r.shows.forEach((x) => {
    if (x.local) x.local = x.local.replace(/^[\s\-–—·|:]+/, '').trim();
  });
  {
    let gEq = '',
      gCt = '';
    pre.forEach((L) => {
      let m;
      if ((m = /^(equipe|t[ée]cnicos?|time)\s*:\s*(.+)$/i.exec(L))) gEq += (gEq ? '\n' : '') + m[2];
      else if (/^(contatos?|produtor[a]?|produ[çc][ãa]o|respons[áa]vel)\b[^:]{0,30}:\s*\S/i.test(L))
        gCt += (gCt ? '\n' : '') + L.replace(/^contatos?\s*:\s*/i, '');
      else r.sobras.push(L);
    });
    r.shows.forEach((x) => {
      if (gEq && !x.equipe) x.equipe = gEq;
      if (gCt && !x.contatos) x.contatos = gCt;
    });
  }
  r.sobras = r.sobras.filter((L) => {
    const m =
      /^(?:cidade[\s-]*base|base\s+da\s+equipe|base|origem|sa[ií]da\s+de|partindo\s+de)\s*:\s*(.+)$/i.exec(
        String(L).trim()
      );
    if (m) {
      r.origem = m[1].trim();
      return false;
    }
    return true;
  });
  return r;
}
let MERGE = false;
function apply(o, keep) {
  if (
    MERGE &&
    !keep &&
    D.shows.length &&
    (!o.artista || !D.artista || String(o.artista).toLowerCase() == D.artista.toLowerCase())
  ) {
    const ch = (s) =>
        (String(s.data || '').trim() + '|' + String(s.cidade || '').trim()).toLowerCase(),
      ja = new Set(D.shows.map(ch)),
      novos = (o.shows || []).filter((s) => !ja.has(ch(s)));
    D.shows.push(...novos);
    if (!D.artista && o.artista) D.artista = o.artista;
    if (!D.origem && o.origem) D.origem = o.origem;
    D.shows.sort((a, b) => {
      const x = dt(a.data),
        y = dt(b.data);
      return x === null || y === null ? 0 : x - y;
    });
    save();
    all();
    say(
      novos.length
        ? `Incluí ${novos.length} ${novos.length == 1 ? 'show' : 'shows'} no cronograma atual.`
        : 'Esses shows já estão no cronograma.'
    );
    return;
  }
  if (!keep) {
    const qa = ($('#qa') || {}).value,
      qo = ($('#qo') || {}).value;
    if (!o.artista && qa && qa.trim()) o.artista = qa.trim();
    if (!o.origem && qo && qo.trim()) o.origem = qo.trim();
  }
  const base = keep ? D : novo(),
    igual = lib.filter(
      (x) => x.artista && x.artista.toLowerCase() == String(o.artista).toLowerCase()
    ),
    old = igual.find((x) => x.logo) || igual[0];
  if (!keep) {
    if (old)
      Object.assign(base, {
        tema: old.tema,
        layout: old.layout,
        logo: old.logo,
        foto: old.foto || '',
        fotoOp: old.fotoOp,
        fotoPos: old.fotoPos,
        fotoPb: old.fotoPb,
        origem: old.origem || '',
      });
    if (!D.shows.length && D.logo) base.logo = D.logo;
    if (!D.shows.length && D.foto && !base.foto)
      Object.assign(base, { foto: D.foto, fotoOp: D.fotoOp, fotoPos: D.fotoPos, fotoPb: D.fotoPb });
  }
  if (!keep)
    [
      'prodNome',
      'prodTel',
      'rodape',
      'logosP',
      'saidaLoc',
      'saidaEnd',
      'saidaHora',
      'margemAero',
      'margemShow',
      'verPlano',
      'verPax',
    ].forEach((k) => {
      const c = D[k],
        ok = (v) => (Array.isArray(v) ? v.length : String(v || '').trim()),
        v = ok(c) ? c : old && ok(old[k]) ? old[k] : null;
      if (v) base[k] = v;
    });
  if (o.origem) base.origem = String(o.origem);
  if (!keep) {
    const tc = (D.trans || []).filter((r) => r && r.t);
    if (tc.length) base.trCarry = tc;
    if (D.trVolta && D.trVolta.t) base.trVolta = D.trVolta;
  }
  const str = (v) => (Array.isArray(v) ? v.join('\n') : String(v ?? ''));
  base.artista = str(o.artista);
  base.aviso = str(o.aviso);
  base.shows = o.shows.map((s, i) => {
    const q = Object.fromEntries(Object.keys(F).map((k) => [k, str(s[k])])),
      p = keep && D.shows[i];
    if (p && p.viagemEst && p.viagem == q.viagem) q.viagemEst = true;
    return q;
  });
  if (!keep && o.shows.length > 3) base.layout = L[2];
  D = base;
  save();
  all();
  tab('criar');
  setTimeout(() => {
    const i = document.getElementById('int');
    if (i && !i.hidden && i.scrollIntoView)
      i.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 350);
}
function semFundo(m, forca, vaos) {
  const w0 = m.naturalWidth || 900,
    h0 = m.naturalHeight || 900,
    k = Math.min(1, 900 / Math.max(w0, h0)),
    w = Math.max(1, Math.round(w0 * k)),
    h = Math.max(1, Math.round(h0 * k)),
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const q = c.getContext('2d');
  q.drawImage(m, 0, 0, w, h);
  const im = q.getImageData(0, 0, w, h),
    d = im.data,
    borda = [];
  for (let x = 0; x < w; x++) borda.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) borda.push(y * w, y * w + w - 1);
  let aviso = '',
    usou = false;
  const transp = borda.filter((p) => d[p * 4 + 3] < 40).length > borda.length * 0.5;
  if (!transp) {
    const med = (n) => {
        const v = borda.map((p) => d[p * 4 + n]).sort((a, b) => a - b);
        return v[v.length >> 1];
      },
      bg = [med(0), med(1), med(2)],
      dist = (p) => Math.hypot(d[p * 4] - bg[0], d[p * 4 + 1] - bg[1], d[p * 4 + 2] - bg[2]);
    const liso = borda.filter((p) => dist(p) < forca).length / borda.length,
      fora = new Uint8Array(w * h),
      fila = [];
    const ver = (p) => {
      if (!fora[p] && dist(p) < forca) {
        fora[p] = 1;
        fila.push(p);
      }
    };
    borda.forEach(ver);
    while (fila.length) {
      const p = fila.pop(),
        x = p % w;
      if (x) ver(p - 1);
      if (x < w - 1) ver(p + 1);
      if (p >= w) ver(p - w);
      if (p < w * (h - 1)) ver(p + w);
    }
    if (vaos === null) {
      let n = 0,
        cinza = 0;
      for (let p = 0; p < w * h; p++)
        if (dist(p) > forca * 2) {
          n++;
          if (
            Math.max(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]) -
              Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]) <
            28
          )
            cinza++;
        }
      vaos = n > 0 && cinza / n > 0.95;
    }
    usou = vaos;
    if (vaos) for (let p = 0; p < w * h; p++) if (dist(p) < forca) fora[p] = 1;
    for (let p = 0; p < w * h; p++) {
      if (fora[p]) d[p * 4 + 3] = 0;
      else if ((fora[p - 1] || fora[p + 1] || fora[p - w] || fora[p + w]) && dist(p) < forca * 2)
        d[p * 4 + 3] *= Math.max(0.25, (dist(p) - forca) / forca);
    }
    if (liso < 0.7)
      aviso =
        ' O fundo não é liso, então confira o resultado. Um logo em fundo de uma só cor fica melhor.';
  }
  let x1 = w,
    y1 = h,
    x2 = -1,
    y2 = -1,
    n = 0;
  for (let p = 0; p < w * h; p++)
    if (d[p * 4 + 3] > 30) {
      const x = p % w,
        y = (p / w) | 0;
      n++;
      x1 = Math.min(x1, x);
      x2 = Math.max(x2, x);
      y1 = Math.min(y1, y);
      y2 = Math.max(y2, y);
    }
  if (n < w * h * 0.005) return null;
  q.putImageData(im, 0, 0);
  const o = document.createElement('canvas');
  let esc = 1,
    url;
  do {
    o.width = Math.max(1, Math.round((x2 - x1 + 1) * esc));
    o.height = Math.max(1, Math.round((y2 - y1 + 1) * esc));
    o.getContext('2d').drawImage(c, x1, y1, x2 - x1 + 1, y2 - y1 + 1, 0, 0, o.width, o.height);
    url = o.toDataURL('image/png');
    esc *= 0.8;
  } while (url.length > 200000 && esc > 0.2);
  return { url, aviso, vaos: usou };
}
let fonte = null;
function aplicarLogo(auto) {
  if (!fonte || fonte.dono !== D) return;
  if (!D.logo && D.ocultarNome === undefined) D.ocultarNome = true;
  const res = semFundo(fonte.img, +$('#forca').value, auto === true ? null : $('#vaos').checked);
  if (!res) {
    $('#lmsg').textContent = 'A remoção apagou quase tudo. Diminua a força ou envie outro arquivo.';
    return;
  }
  D.logo = res.url;
  $('#vaos').checked = res.vaos;
  save();
  all();
  $('#lmsg').textContent = 'Logo pronto, sem fundo.' + res.aviso;
}
const lum = (h) => {
  const n = parseInt(h.slice(1), 16);
  return 0.3 * (n >> 16) + 0.6 * ((n >> 8) & 255) + 0.1 * (n & 255);
};
// cor do logo conforme o tema
const PRE = [
  ['Passagem azul', 'Azul', 'Embarque', 'degrade'],
  ['Pop', 'Pop', 'Embarque', 'degrade'],
  ['Pôr do sol', 'Sunset', 'Roteiro', 'degrade'],
  ['Noturno pro', 'Noturno', 'Embarque', 'solido'],
  ['Ouro premium', 'Ouro', 'Embarque', 'degrade'],
  ['Oceano agenda', 'Oceano', 'Agenda', 'degrade'],
  ['Vinho clássico', 'Vinho', 'Roteiro', 'solido'],
  ['Grafite agenda', 'Grafite', 'Agenda', 'solido'],
  ['Folha do dia', 'Azul', 'Folha do dia', 'degrade'],
  ['Dia a dia pôr do sol', 'Sunset', 'Folha do dia', 'solido'],
  ['Cartaz noturno', 'Noturno', 'Cartaz', 'degrade'],
  ['Cartaz pop', 'Pop', 'Cartaz', 'solido'],
  ['Tabela limpa', 'Grafite', 'Tabela', 'solido'],
  ['Tabela oceano', 'Oceano', 'Tabela', 'degrade'],
];
function galeria() {
  const g = $('#gal');
  if (!g || $('[data-p=visual]').hidden) return;
  const bak = D,
    demo = bak.shows.length ? null : local(EX);
  g.innerHTML = '';
  try {
    PRE.forEach(([n, t, l, c], k) => {
      const b = document.createElement('button');
      b.dataset.a = 'preset';
      b.dataset.v = k;
      b.setAttribute(
        'aria-pressed',
        bak.tema == t && bak.layout == l && (bak.cab || 'degrade') == c
      );
      const cv = document.createElement('canvas');
      cv.width = 264;
      cv.height = 380;
      const q = cv.getContext('2d');
      q.scale(264 / 1080, 264 / 1080);
      D = Object.assign(
        {},
        bak,
        { tema: t, layout: l, cab: c },
        demo ? { artista: bak.artista || demo.artista, shows: demo.shows } : {}
      );
      try {
        draw(q);
      } catch (e) {}
      D = bak;
      b.append(cv, n);
      g.append(b);
    });
  } finally {
    D = bak;
  }
}
function marca() {
  if (!fimg) return null;
  const pb = D.fotoPb !== false,
    esc = lum((T[D.tema] || T.Azul)[0]) < 110,
    key = D.foto.length + D.foto.slice(-30) + pb + esc;
  if (mkc && mkc.key == key) return mkc.c;
  const c = document.createElement('canvas');
  c.width = fimg.naturalWidth;
  c.height = fimg.naturalHeight;
  const q = c.getContext('2d');
  q.drawImage(fimg, 0, 0);
  const im = q.getImageData(0, 0, c.width, c.height),
    d = im.data;
  for (let p = 0; p < d.length; p += 4) {
    let a = d[p],
      b = d[p + 1],
      e = d[p + 2];
    if (pb) a = b = e = 0.3 * a + 0.59 * b + 0.11 * e;
    d[p] = esc ? a * 0.85 : 40 + a * 0.843;
    d[p + 1] = esc ? b * 0.85 : 40 + b * 0.843;
    d[p + 2] = esc ? e * 0.85 : 40 + e * 0.843;
  }
  q.putImageData(im, 0, 0);
  mkc = { key, c };
  return c;
}
function pintar() {
  const modo = D.logoCor || 'auto',
    alvo =
      modo == 'branco' || (modo == 'auto' && img.cinza && img.lum < 150)
        ? '#ffffff'
        : modo == 'escuro'
          ? '#0f1b33'
          : '';
  if (!alvo) return img;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const q = c.getContext('2d');
  q.drawImage(img, 0, 0);
  q.globalCompositeOperation = 'source-in';
  q.fillStyle = alvo;
  q.fillRect(0, 0, c.width, c.height);
  return c;
}
function painelLogo() {
  const t = T[D.tema] || T.Azul,
    m = $('#mini');
  m.style.background = `linear-gradient(135deg,${t[3]},${t[4]})`;
  m.innerHTML = '';
  if (img) {
    const i = new Image();
    i.alt = 'Logo do artista';
    const c = pintar();
    i.src = c.toDataURL ? c.toDataURL() : c.src;
    m.append(i);
  } else m.textContent = 'Seu logo aparece aqui';
  $('#fopc').hidden = !D.foto;
  $('#fop').value = D.fotoOp || 30;
  $('#fpos').value = D.fotoPos || 'topo';
  $('#fenq').value = D.fotoEnq || 'inteira';
  $('#fpb').checked = D.fotoPb !== false;
  $('#opcoes').hidden = !D.logo;
  $('#fonte').value = D.fonte || 'Padrão';
  {
    const a = $('#qa'),
      o = $('#qo');
    if (a && document.activeElement !== a) a.value = D.artista || '';
    if (o && document.activeElement !== o) o.value = D.origem || '';
    const rr = $('#qr');
    if (rr && document.activeElement !== rr) rr.value = D.rodape || '';
    [
      ['pn', 'prodNome'],
      ['pt', 'prodTel'],
    ].forEach(([a, b]) => {
      const e = $('#' + a);
      if (e && document.activeElement !== e) e.value = D[b] || '';
    });
    const lm = $('#lpm');
    if (lm)
      lm.innerHTML = (D.logosP || [])
        .map(
          (u, k) =>
            `<span style="display:inline-flex;gap:6px;align-items:center"><img src="${u}" alt="Logo ${k + 1}" style="height:26px;max-width:80px;object-fit:contain"><button type="button" class="chip" data-a="lpx" data-v="${k}" aria-label="Remover logo ${k + 1}">×</button></span>`
        )
        .join('');
  }
  $('#ajuste').hidden = !(D.logo && fonte && fonte.dono === D);
  $('#logocor').value = D.logoCor || 'auto';
  $('#vernome').checked = !D.ocultarNome;
}
let ai = null,
  busy = false;
const ready = window.claude ? window.claude.use('sample').then((v) => (ai = v)) : Promise.resolve();
const comTempo = (p, ms) =>
  Promise.race([Promise.resolve(p), new Promise((_, r) => setTimeout(() => r(0), ms))]);
let BT = 0;
function faltasLista() {
  const f = [];
  if (!D.shows || !D.shows.length) return f;
  if (!D.origem && D.shows.some((s) => s && s.cidade))
    f.push('• FALTA: cidade de saída da equipe (base)');
  [
    ['data', 'data'],
    ['cidade', 'cidade'],
    ['show', 'horário do show'],
  ].forEach(([k, nm]) => {
    const ix = D.shows.map((s, i) => (s && !s[k] ? i + 1 : 0)).filter(Boolean);
    if (ix.length)
      f.push('• FALTA: ' + nm + (D.shows.length > 1 ? ' (show ' + ix.join(', ') + ')' : ''));
  });
  return f;
}
function posTexto(t) {
  try {
    const SH = D.shows || [];
    if (!SH.length) return;
    if (!D.origem) {
      const re = /,\s*([^,\-\n]{2,40}?)\s*-\s*([A-Z]{2})\s*,\s*\d{5}-?\d{3}/;
      for (const l of String(t).split('\n')) {
        if (/^\W*sa[ií]da\b/i.test(l)) {
          const m = re.exec(l);
          if (m) {
            const c = m[1].trim() + ' - ' + m[2];
            if (!SH.some((s) => nrmC(s.cidade) == nrmC(c))) {
              D.origem = c;
              break;
            }
          }
        }
      }
    }
    SH.forEach((s) => {
      if (s.saidas)
        s.saidas = String(s.saidas)
          .split('\n')
          .map((l) => {
            const m =
              /^Sa[ií]da\s+(?:Endere[çc]o:\s*)?(.+?)\s+(t[ée]cnica|artista|banda|equipe|m[úu]sicos)\s*:\s*(\d{1,2}(?::\d{2}|h\d{0,2}))\s*$/i.exec(
                l.trim()
              );
            return m
              ? 'Saída ' +
                  m[2].toLowerCase() +
                  ' ' +
                  m[3] +
                  ' (' +
                  m[1].replace(/\s*,\s*\d{5}-?\d{3}$/, '') +
                  ')'
              : l;
          })
          .join('\n');
      let m;
      if ((m = /^endere[çc]o\s*:\s*(.+)$/i.exec(String(s.hotel || '').trim()))) {
        if (!s.hotelEnd) s.hotelEnd = m[1];
        s.hotel = '';
      }
      if (
        (m = /^Contato \(telefone\):\s*(\(?\d{2}\)?\s*[\d .-]{8,})\s+(\S.*)$/i.exec(
          String(s.contatos || '').trim()
        ))
      ) {
        if (!s.hotel) s.hotel = m[2].trim();
        s.hotelInfo = (s.hotelInfo ? s.hotelInfo + '\n' : '') + 'Telefone: ' + m[1].trim();
        s.contatos = '';
      }
    });
  } catch (e) {}
}
let RES = 0;
function avisoMontar(t, titulo) {
  // Aviso flutuante (toast) acima do menu inferior. Estilo em styles/app.css (#avm).
  let b = document.getElementById('avm');
  if (!b) {
    b = document.createElement('div');
    b.id = 'avm';
    b.setAttribute('role', 'alert');
    document.body.appendChild(b);
    b.onclick = () => {
      b.hidden = true;
    };
  }
  b.innerHTML = '';
  const s = document.createElement('b');
  s.textContent = titulo || 'Atenção';
  b.appendChild(s);
  b.appendChild(document.createTextNode(t));
  const x = document.createElement('button');
  x.type = 'button';
  x.className = 'avm-x';
  x.setAttribute('aria-label', 'Fechar aviso');
  x.textContent = '✕';
  b.appendChild(x);
  b.hidden = false;
  clearTimeout(b._t);
  b._t = setTimeout(() => {
    b.hidden = true;
  }, 15000);
  try {
    $('#msg').scrollIntoView({ block: 'center', behavior: 'smooth' });
  } catch (e) {}
}
function diagMsg(t) {
  const f = [];
  if (!/\d{1,2}\s*\/\s*\d{1,2}/.test(t) && !/^\W*\d{1,2}\s*[-–]\s*\S/m.test(t))
    f.push('• Data do show, por exemplo 19/11/2026');
  if (!/\d{1,2}\s*(h|:)\s*\d{0,2}|show\s*time/i.test(t))
    f.push('• Horário do show, por exemplo "Show 21h"');
  if (
    !/\b(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)\b/.test(
      t
    )
  )
    f.push('• Cidade e estado, por exemplo "Campinas - SP"');
  if (/^\W*\d{1,2}\s*[-–]\s*\S/m.test(t) && !/\d{1,2}\s*\/\s*\d{1,2}/.test(t))
    f.unshift('• Mês e ano: escreva a data completa, por exemplo 20/12/2026 (só o dia não basta)');
  if (!f.length)
    f.push('• Escreva cada show em linhas separadas, com data, cidade, horário e local');
  return (
    'Não consegui montar o cronograma ainda. Falta no texto:\n' +
    f.join('\n') +
    '\nCorrija o texto e toque em Montar de novo.'
  );
}
