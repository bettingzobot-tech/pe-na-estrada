// ---------- conta, nuvem privada e planos ----------
const brl = (n) =>
    'R$ ' +
    Number(n || 0)
      .toFixed(2)
      .replace('.', ','),
  dBr = (d) => new Date(d).toLocaleDateString('pt-BR');
const canon = (o) =>
  JSON.stringify(o, (k, v) =>
    v && typeof v == 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort())
      : v
  );
const strip = (c) => {
  const { logo, foto, ...b } = c;
  return canon(b);
};
const https = (u) => (/^https:\/\//i.test(u || '') ? u : '');
function pneU() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (/^sb-.*-auth-token$/.test(k)) {
        const j = JSON.parse(localStorage.getItem(k) || 'null'),
          u = j && (j.user || (j.currentSession && j.currentSession.user));
        if (u && u.id) return { id: u.id, email: String(u.email || '').toLowerCase() };
      }
    }
  } catch (e) {}
  return null;
}
function calcPro() {
  const ag = Date.now();
  let L = null,
    S = null,
    seen = 0;
  try {
    L = JSON.parse(localStorage.getItem('pne_lic') || 'null');
    S = JSON.parse(localStorage.getItem('pne_srv') || 'null');
    seen = +localStorage.getItem('pne_seen') || 0;
    if (!seen || ag > seen) localStorage.setItem('pne_seen', String(ag));
  } catch (e) {}
  const U = pneU();
  if (L && L.e && U && String(L.e).toLowerCase() !== U.email) L = null;
  if (S && U && S.uid === U.id) {
    const pa = Date.parse(S.plano_ate || '') || 0,
      ta = Date.parse(S.teste_ate || '') || 0,
      sa = Math.max(pa, ta);
    if (sa > ((L && L.ate) || 0))
      L = { ate: sa, d: pa >= ta ? 999 : 2, p: pa >= ta ? 'plano' : 'teste', srv: 1 };
  }
  const rel = !!(seen && ag < seen - 6e5),
    ass = !rel && !!(L && L.ate > ag);
  PRO = ass;
  return { ass, teste: false, first: 0, L, rel };
}
function bloqueia(q) {
  say(q + ' faz parte do plano Pro. Veja os planos na aba Conta.');
  tab('conta');
  return true;
}
function limite() {
  return false;
}
function pintaConta() {
  const { ass, teste } = calcPro(),
    pl = ASS && CFG.planos[ASS.plano] ? CFG.planos[ASS.plano].nome : '';
  $('#plano').textContent = !UID
    ? ass
      ? PNE_T()
        ? 'Teste ativo'
        : 'Plano ativo'
      : 'Ativar'
    : !PODE
      ? 'Só leitura'
      : ADM
        ? 'Administrador'
        : ass
          ? 'Plano ' + pl
          : teste
            ? 'Teste grátis'
            : PERF
              ? 'Sem plano'
              : 'Cadastrar';
  if (EU && EU.avatarUrl) {
    $('#avt').src = EU.avatarUrl;
    $('#avt').hidden = false;
  }
  let h = '';
  if (!UID) h = licHTML();
  else if (0)
    h =
      '<b>Modo local</b><p>Seus cronogramas ficam salvos só neste aparelho. Para ter uma área privada na nuvem, abra este app logado na sua conta Claude. O administrador precisa ter convidado o seu e-mail como Colaborador.</p>';
  else if (!PODE)
    h =
      '<b>Acesso somente leitura</b><p>Você está logado, mas ainda não pode salvar na nuvem. Peça ao administrador para dar acesso de Colaborador ao seu e-mail. Enquanto isso, o app funciona no modo local deste aparelho.</p>';
  else if (!PERF)
    h = `<b>Crie sua área</b><p>Cadastro rápido. Seus cronogramas ficam numa área privada: nenhum outro cliente vê o que é seu, nem o administrador.</p><label>Seu nome<input id="cn" autocomplete="name"></label><label>WhatsApp (com DDD)<input id="cw" inputmode="tel" autocomplete="tel"></label><label>Produtora ou empresa<input id="cp"></label><div class="bar"><button class="p" data-a="cadastro">Criar minha área</button></div>`;
  else
    h = `<b>${esc(PERF.nome || 'Minha conta')}</b> <span class="badge">${ADM ? 'Administrador' : ass ? 'Plano ' + esc(pl) : teste ? 'Teste grátis' : 'Sem plano ativo'}</span><p>${ass ? 'Ativo até ' + dBr(ASS.ate) + '.' : teste ? 'Teste com tudo liberado até ' + dBr(Date.parse(PERF.criado) + CFG.trialDias * 864e5) + '.' : ADM ? 'Você administra este app.' : 'Você pode montar e visualizar, mas para baixar a imagem, o PDF e copiar o texto é preciso um plano ativo.'}</p><small>Área privada: seus cronogramas ficam só na sua conta.</small>${pendLocal.length ? `<div class="bar"><button class="p" data-a="importar">Importar ${pendLocal.length} ${pendLocal.length == 1 ? 'cronograma' : 'cronogramas'} deste aparelho</button></div>` : ''}`;
  $('#cta').innerHTML = h;
  const eco = (k) => {
    const m = CFG.planos.mensal,
      q = CFG.planos[k];
    return k == 'mensal' || !m.preco ? 0 : Math.round((1 - q.preco / q.meses / m.preco) * 100);
  };
  const rec = [
    'Cronogramas ilimitados',
    'Imagem, PDF e WhatsApp',
    'Em 1 folha (no máximo 2)',
    "Foto do artista como marca d'água",
    'Rota, tempo e distância automáticos',
    'Área privada na nuvem',
  ];
  $('#planos').innerHTML = Object.entries(CFG.planos)
    .map(([k, q]) => {
      const l = https(q.link),
        e = eco(k),
        atual = ass && ASS && ASS.plano == k;
      return `<div class="plan${k == 'anual' ? ' hot' : ''}">${k == 'anual' ? '<span class="tag">MELHOR VALOR</span>' : ''}<b>${esc(q.nome)}</b><div class="preco">${brl(q.preco)}</div><div class="mes">${q.meses > 1 ? brl(q.preco / q.meses) + ' por mês' + (e > 0 ? ' · economize ' + e + '%' : '') : 'por mês'}</div><ul>${rec.map((x) => `<li>${x}</li>`).join('')}</ul>${atual ? '<span class="badge">Plano atual</span>' : l ? `<a class="p" data-a="pedido" data-v="${k}" href="${esc(l)}" target="_blank" rel="noopener">Assinar</a>` : `<button class="p" data-a="pedido" data-v="${k}">Pedir este plano</button>`}</div>`;
    })
    .join('');
  const wa = String(CFG.whatsapp || '').replace(/\D/g, '');
  $('#planonota').innerHTML =
    'O pagamento é feito fora do app, pelo link do plano. Depois de pagar, você recebe um código de acesso por WhatsApp e digita em Ativar código, no topo desta aba.' +
    (wa
      ? ` <a href="https://wa.me/${wa}" target="_blank" rel="noopener">Falar com o administrador</a>`
      : '');
  pintaAdmin();
}
function pintaAdmin() {
  const a = $('#admin');
  a.hidden = !ADM || !DB;
  if (a.hidden) return;
  const P = CFG.planos;
  a.innerHTML = `<h2>Administração</h2><div class="card"><b>Preços e links de pagamento</b><div class="g2">${Object.entries(
    P
  )
    .map(
      ([k, q]) =>
        `<label>${q.nome}: preço (R$)<input id="pr_${k}" inputmode="decimal" value="${q.preco}"></label><label>${q.nome}: link de pagamento (https)<input id="lk_${k}" value="${esc(q.link || '')}"></label>`
    )
    .join(
      ''
    )}<label>WhatsApp do administrador<input id="cwa" inputmode="tel" value="${esc(CFG.whatsapp || '')}"></label><label>Dias de teste grátis<input id="ctd" inputmode="numeric" value="${CFG.trialDias}"></label></div><div class="bar"><button class="p" data-a="cfgsalvar">Salvar preços</button></div></div><div class="card"><b>Clientes</b><p><small>Você vê só o cadastro e o pedido de cada cliente. Os cronogramas são privados.</small></p><div class="bar"><button data-a="clientes">${cli ? 'Atualizar lista' : 'Carregar clientes'}</button></div><div id="clis">${
    (cli || [])
      .map((c) => {
        const a = c.ass,
          on = a && a.ate && Date.parse(a.ate) > Date.now(),
          wa = String(c.whatsapp || '').replace(/\D/g, '');
        return `<div class="cli"><b>${esc(c.nome || 'Sem nome')}</b> ${on ? `<span class="badge">${esc((P[a.plano] || {}).nome || a.plano)} até ${dBr(a.ate)}</span>` : ''}<br><small>${esc(c.produtora || '')} ${wa ? '· WhatsApp ' + esc(c.whatsapp) : ''}</small>${c.pedido ? `<br><small>Pedido: ${esc((P[c.pedido.plano] || {}).nome || c.pedido.plano)} em ${dBr(c.pedido.em)}</small>` : ''}<div class="bar">${Object.entries(
          P
        )
          .map(
            ([k, q]) =>
              `<button data-a="ativar" data-u="${esc(c.u)}" data-v="${k}">Ativar ${q.nome}</button>`
          )
          .join(
            ''
          )}<button data-a="ativar" data-u="${esc(c.u)}" data-v="">Cancelar plano</button></div></div>`;
      })
      .join('') || (cli ? '<small>Nenhum cadastro ainda.</small>' : '')
  }</div></div>`;
}
async function falha(e, q) {
  const c = e && e.code;
  if (c == 'invalid_argument' || c == 'not_granted') {
    PODE = false;
    say('Sem permissão para salvar na nuvem. Peça acesso de Colaborador ao administrador.');
    pintaConta();
  } else if (c == 'quota_exceeded') say('Espaço da nuvem cheio. Exclua cronogramas antigos.');
  else say(q || 'Não consegui falar com a nuvem agora. Tente de novo em instantes.');
}
async function cadastrar() {
  const n = $('#cn').value.trim(),
    w = $('#cw').value.trim();
  if (!n || w.replace(/\D/g, '').length < 10) return say('Informe seu nome e o WhatsApp com DDD.');
  try {
    await DB.doc('perfis/' + UID).set({
      nome: n.slice(0, 80),
      whatsapp: w.slice(0, 30),
      produtora: $('#cp').value.trim().slice(0, 80),
      criado: new Date().toISOString(),
    });
    say('Área criada.');
  } catch (e) {
    falha(e);
  }
}
async function pedir(k) {
  const q = CFG.planos[k] || {},
    wa = String(CFG.whatsapp || '').replace(/\D/g, '');
  if (wa) {
    window.open(
      'https://wa.me/' +
        wa +
        '?text=' +
        encodeURIComponent('Olá! Quero o plano ' + (q.nome || k) + ' do Pé na Estrada.'),
      '_blank',
      'noopener'
    );
    return;
  }
  if (1) return;
  try {
    await DB.doc('perfis/' + UID).update({ pedido: { plano: k, em: new Date().toISOString() } });
    say('Pedido registrado. Depois do pagamento, o administrador libera o seu plano.');
  } catch (e) {
    falha(e);
  }
}
async function salvaCfg() {
  const num = (id) => parseFloat(String($(id).value).replace(',', '.')),
    c = JSON.parse(JSON.stringify(CFG));
  for (const k of Object.keys(c.planos)) {
    const v = num('#pr_' + k);
    if (!(v > 0)) return say('Informe um preço válido para o plano ' + c.planos[k].nome + '.');
    c.planos[k].preco = v;
    const l = $('#lk_' + k).value.trim();
    if (l && !https(l)) return say('O link de pagamento precisa começar com https://');
    c.planos[k].link = l;
  }
  c.whatsapp = $('#cwa').value.trim();
  c.trialDias = Math.max(0, parseInt($('#ctd').value) || 0);
  try {
    await DB.doc('config/planos').set(c);
    say('Preços salvos.');
  } catch (e) {
    falha(e);
  }
}
async function carregaClientes() {
  try {
    const [ps, as] = await Promise.all([
        DB.collection('perfis').get(),
        DB.collection('assinaturas').get(),
      ]),
      am = {};
    as.docs.forEach((d) => (am[d.id] = d.data()));
    cli = ps.docs.map((d) => ({ u: d.id, ...d.data(), ass: am[d.id] || null }));
    pintaAdmin();
  } catch (e) {
    falha(e, 'Não consegui carregar os clientes.');
  }
}
async function ativar(u, k) {
  if (!u) return;
  try {
    const cur = (cli.find((c) => c.u == u) || {}).ass,
      ref = DB.doc('assinaturas/' + u);
    if (!k) {
      await ref.set({ plano: '', ate: '', atualizado: new Date().toISOString() });
    } else {
      const base = new Date(Math.max(Date.now(), Date.parse(cur && cur.ate) || 0));
      base.setMonth(base.getMonth() + CFG.planos[k].meses);
      await ref.set({ plano: k, ate: base.toISOString(), atualizado: new Date().toISOString() });
    }
    say(k ? 'Plano ativado.' : 'Plano cancelado.');
    carregaClientes();
  } catch (e) {
    falha(e);
  }
}
// nuvem: cada cronograma vira 3 documentos pequenos em data/users/<id>/ (privado)
function nuvemAgenda() {
  if (!nuvCol || !PODE) return;
  clearTimeout(tn);
  tn = setTimeout(nuvemGrava, 900);
}
async function nuvemGrava() {
  const c = D,
    id = c.id;
  try {
    const j = strip(c);
    if (ultimo['c' + id] !== j) {
      await nuvCol.doc('c_' + id).set(JSON.parse(j));
      ultimo['c' + id] = j;
    }
    for (const [k, v] of [
      ['l', c.logo || ''],
      ['f', c.foto || ''],
    ]) {
      if (ultimo[k + id] === v) continue;
      if (v.length > 250000) {
        say('Uma imagem ficou grande demais para a nuvem e não foi enviada.');
        continue;
      }
      if (v) await nuvCol.doc(k + '_' + id).set({ d: v });
      else await nuvCol.doc(k + '_' + id).delete();
      ultimo[k + id] = v;
    }
  } catch (e) {
    falha(e);
  }
}
function nuvemRecebe(snap) {
  const cs = {},
    m = { l: {}, f: {} };
  snap.docs.forEach((d) => {
    const i = d.id,
      v = d.data() || {};
    if (i[1] != '_') return;
    if (i[0] == 'c') cs[i.slice(2)] = v;
    else if (i[0] == 'l' || i[0] == 'f') m[i[0]][i.slice(2)] = v.d || '';
  });
  const cloud = Object.keys(cs)
    .map((id) => ({ ...cs[id], logo: m.l[id] || '', foto: m.f[id] || '' }))
    .filter((c) => c.id && Array.isArray(c.shows));
  cloud.forEach((c) => {
    ultimo['c' + c.id] = strip(c);
    ultimo['l' + c.id] = c.logo;
    ultimo['f' + c.id] = c.foto;
  });
  const ids = new Set(cloud.map((c) => String(c.id))),
    locais = lib.filter((x) => !ids.has(String(x.id)) && !removidos.has(String(x.id))),
    edit = Date.now() - tEdit < 4000;
  lib = [...cloud.map((c) => (c.id == D.id && edit ? D : c)), ...locais].sort(
    (a, b) => b.id - a.id
  );
  const cur = lib.find((x) => String(x.id) == String(D.id));
  D = cur || lib[0] || novo();
  pendLocal = anonLib.filter((x) => !ids.has(String(x.id)));
  try {
    localStorage.setItem(LK, JSON.stringify(lib));
  } catch (e) {}
  all();
  pintaConta();
  locais.forEach((x) => {
    const t = D;
    D = x;
    nuvemGrava();
    D = t;
  });
}
async function importar() {
  const n = pendLocal.length;
  if (!n) return;
  const rest = anonLib.filter((x) => !pendLocal.some((p) => p.id == x.id));
  lib = [...pendLocal, ...lib.filter((x) => !pendLocal.some((p) => p.id == x.id))].sort(
    (a, b) => b.id - a.id
  );
  const t = D;
  for (const x of pendLocal) {
    D = x;
    await nuvemGrava();
  }
  D = t;
  try {
    localStorage.setItem('pne2', JSON.stringify(rest));
  } catch (e) {}
  anonLib = rest;
  pendLocal = [];
  try {
    localStorage.setItem(LK, JSON.stringify(lib));
  } catch (e) {}
  all();
  pintaConta();
  say(n + ' cronograma(s) importado(s) para a sua conta.');
}
async function excluiCron() {
  const id = D.id;
  removidos.add(String(id));
  lib = lib.filter((x) => x.id != id);
  try {
    localStorage.setItem(LK, JSON.stringify(lib));
  } catch (e) {}
  if (nuvCol && PODE)
    try {
      for (const k of ['c', 'l', 'f']) await nuvCol.doc(k + '_' + id).delete();
    } catch (e) {
      falha(e);
    }
  D = lib[0] || novo();
  all();
  say('Cronograma excluído.');
}
async function conta() {
  try {
    if (!window.claude) {
      pintaConta();
      return;
    }
    const [u, d] = await Promise.all([window.claude.use('user'), window.claude.use('db')]);
    if (!u || !d) {
      pintaConta();
      return;
    }
    EU = await u.me();
    UID = await u.id();
    ADM = !!(await u.canEdit());
    if (!UID) {
      pintaConta();
      return;
    }
    const w = await u.can('data.write');
    PODE = w !== false;
    DB = d;
    if (PODE) {
      LK = 'pne_' + UID;
      try {
        anonLib = JSON.parse(localStorage.getItem('pne2')) || [];
      } catch (e) {
        anonLib = [];
      }
      try {
        lib = JSON.parse(localStorage.getItem(LK)) || [];
      } catch (e) {
        lib = [];
      }
      D = lib[0] || novo();
      all();
      nuvCol = d.collection('data/users/' + UID);
    }
    const er = () => {};
    d.doc('config/planos').onSnapshot((sn) => {
      if (sn.exists) {
        const c = sn.data();
        CFG = { ...PADRAO, ...c, planos: { ...PADRAO.planos, ...(c.planos || {}) } };
      }
      pintaConta();
    }, er);
    if (PODE) {
      d.doc('perfis/' + UID).onSnapshot((sn) => {
        PERF = sn.exists ? sn.data() : null;
        pintaConta();
      }, er);
      d.doc('assinaturas/' + UID).onSnapshot((sn) => {
        ASS = sn.exists ? sn.data() : null;
        pintaConta();
      }, er);
      nuvCol.onSnapshot(nuvemRecebe, (e) => falha(e));
    }
    pintaConta();
  } catch (e) {
    console.log('conta', e && e.message);
    pintaConta();
  }
}
conta();
$('#fonte').innerHTML = FONTES.map((f) => `<option>${f[0]}</option>`).join('');
$('#fonte').value = D.fonte || 'Padrão';

$('#txt').addEventListener('paste', () => {
  clearTimeout(AT);
  AT = setTimeout(autoRun, 700);
});

$('#txt').addEventListener('input', (e) => {
  if (e.inputType && e.inputType.startsWith('insert') && e.inputType != 'insertFromPaste') {
    clearTimeout(AT);
    const t = $('#txt').value;
    if (t.length >= 25 && /\d/.test(t)) AT = setTimeout(autoRun, 2500);
  }
});

document.addEventListener('change', (e) => {
  const k = e.target && e.target.dataset && e.target.dataset.k;
  if (k == 'cidade' || k == 'data' || k == 'origem') {
    autoRotas();
  }
});

/*INT_INI*/
(function () {
  const css =
    '#int{position:sticky;bottom:78px}#int .ip{display:flex;gap:10px;align-items:flex-start}#int canvas.pv{width:46%;max-width:210px;height:auto;border-radius:10px;border:1px solid #b9c7e4;background:#fff}#int .strip{display:flex;gap:8px;overflow-x:auto;padding:4px 0;scroll-snap-type:x mandatory}#int .strip button{flex:0 0 78px;padding:3px;border-radius:10px;scroll-snap-align:start;font-size:10px;color:#14203a;background:#fff;border:1px solid #b9c7e4;text-align:center}#int .strip button[aria-pressed=true]{border:2px solid #2563eb}#int .strip canvas{width:100%;height:auto;border-radius:6px;display:block}';
  const st = document.createElement('style');
  st.textContent = css.replace('#int{position:sticky;bottom:78px}', '');
  document.head.appendChild(st);
  st.textContent += '#int small{display:block;margin:2px 0 8px}';
  const sec = document.querySelector('[data-p=criar]');
  if (!sec) return;
  const box = document.createElement('div');
  box.className = 'card';
  box.id = 'int';
  box.hidden = true;
  box.innerHTML =
    '<b>3. Escolha o modelo e envie</b><small>O cronograma já aparece aqui. Troque o modelo e baixe sem sair desta tela.</small><div class="ip"><canvas class="pv" id="cv2" role="img" aria-label="Prévia do cronograma"></canvas><div style="flex:1;min-width:0"><div class="strip" id="strip"></div></div></div><div class="bar"><button data-a="png" class="p">Baixar imagem</button><button data-a="pdf">Baixar PDF</button><button data-a="zap">Copiar para WhatsApp</button></div><div class="bar"><button data-a="int-mais">Todos os modelos e ajustes</button><button data-a="int-edit">Editar os dados</button></div>';
  const alvo = sec.querySelector('.bar') || sec.lastElementChild;
  sec.appendChild(box);
  let tm = 0;
  function tem() {
    return (
      typeof D != 'undefined' &&
      D &&
      D.shows &&
      D.shows.some((s) => s && (s.data || s.cidade || s.show))
    );
  }
  function strip() {
    const g = document.getElementById('strip');
    if (!g) return;
    const bak = D;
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
        cv.width = 156;
        cv.height = 224;
        const q = cv.getContext('2d');
        q.scale(156 / 1080, 156 / 1080);
        D = Object.assign({}, bak, { tema: t, layout: l, cab: c });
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
  function esp() {
    const c = document.getElementById('cv'),
      c2 = document.getElementById('cv2');
    if (!c || !c2) return;
    const hh = Math.min(c.height, 1527);
    c2.width = c.width;
    c2.height = hh;
    c2.getContext('2d').drawImage(c, 0, 0, c.width, hh, 0, 0, c.width, hh);
  }
  function ref() {
    clearTimeout(tm);
    tm = setTimeout(() => {
      const ok = tem();
      box.hidden = !ok;
      if (!ok) return;
      try {
        esp();
        strip();
      } catch (e) {}
    }, 120);
  }
  const _v = view;
  view = function () {
    const r = _v.apply(this, arguments);
    ref();
    return r;
  };
  const _a = all;
  all = function () {
    const r = _a.apply(this, arguments);
    ref();
    return r;
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a^="int-"]');
    if (!b) return;
    if (b.dataset.a == 'int-mais') tab('visual');
    else {
      const t = document.getElementById('txt');
      tab('criar');
      box.scrollIntoView && 0;
      t && t.focus();
    }
  });
  const vis = document.querySelector('[data-p=visual]');
  if (vis) {
    const b = document.createElement('div');
    b.className = 'bar';
    b.innerHTML = '<button data-a="int-ed2">← Voltar e editar o texto</button>';
    const nt = document.createElement('small');
    nt.style.display = 'block';
    nt.style.margin = '4px 0 8px';
    nt.textContent =
      'Aqui está o cronograma pronto. Ele recebe tudo de Criar, Rotas (endereço, tempo de viagem, clima) e Editar. Escolha o modelo e envie.';
    vis.insertBefore(nt, vis.firstChild);
    vis.insertBefore(b, vis.firstChild);
    b.addEventListener('click', () => {
      tab('criar');
      const t = document.getElementById('txt');
      t && t.focus();
    });
  }
  ref();
})();

/*INT2*/
(function () {
  const ctn = [
    ['rota', 'Rotas'],
    ['editar', 'Editar'],
  ];
  function stats() {
    const S = D.shows.filter((s) => s && (s.data || s.cidade));
    const n = S.length,
      c = (k) => S.filter((s) => s[k] && String(s[k]).trim()).length;
    return { n, end: c('endereco'), via: c('viagem'), cli: c('clima') };
  }
  function html() {
    const q = stats();
    return (
      '<b>Seu cronograma ao vivo</b><small style="display:block;margin:2px 0 8px">Tudo que você muda aqui entra no cronograma sozinho.</small><div class="ip"><canvas class="pv" role="img" aria-label="Prévia do cronograma"></canvas><div style="flex:1;min-width:0"><div class="cl-st">' +
      q.n +
      ' show(s)<br>Endereço: ' +
      q.end +
      '/' +
      q.n +
      '<br>Tempo e distância: ' +
      q.via +
      '/' +
      q.n +
      '<br>Clima: ' +
      q.cli +
      '/' +
      q.n +
      '</div></div></div><label class="cl-bs">Cidade de saída da equipe (base)<input class="cl-base" placeholder="Ex.: São Paulo - SP" autocomplete="off" value="' +
      String(D.origem || '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;') +
      '"></label><div class="bar"><button data-a="cl-env" class="p">Enviar rota, endereço e clima ao cronograma</button><button data-a="cl-ver">Ver cronograma completo</button></div><div class="cl-msg" role="status"></div>'
    );
  }
  const boxes = [];
  ctn.forEach(([k]) => {
    const sec = document.querySelector('[data-p=' + k + ']');
    if (!sec) return;
    const b = document.createElement('div');
    b.className = 'card cl-live';
    b.hidden = true;
    sec.insertBefore(b, sec.firstChild);
    boxes.push(b);
  });
  const st = document.createElement('style');
  st.textContent =
    '.cl-live .ip{display:flex;gap:10px;align-items:flex-start}.cl-live canvas.pv{width:38%;max-width:170px;height:auto;border-radius:10px;border:1px solid #b9c7e4;background:#fff}.cl-st{font-size:13px;line-height:1.5}.cl-msg{font-size:13px;margin-top:6px;white-space:pre-line}.cl-bs{display:block;font-size:13px;margin:8px 0 2px}.cl-bs input{display:block;width:100%;margin-top:4px;box-sizing:border-box}';
  document.head.appendChild(st);
  let tm = 0;
  function ref() {
    clearTimeout(tm);
    tm = setTimeout(() => {
      const ok = D && D.shows && D.shows.some((s) => s && (s.data || s.cidade));
      const c = document.getElementById('cv');
      boxes.forEach((b) => {
        b.hidden = !ok;
        if (!ok) return;
        const m = b.querySelector('.cl-msg'),
          keep = m ? m.textContent : '';
        b.innerHTML = html();
        b.querySelector('.cl-msg').textContent = keep;
        const c2 = b.querySelector('canvas.pv');
        if (c && c2 && c.width) {
          const hh = Math.min(c.height, 1527);
          c2.width = c.width;
          c2.height = hh;
          try {
            c2.getContext('2d').drawImage(c, 0, 0, c.width, hh, 0, 0, c.width, hh);
          } catch (e) {}
        }
      });
    }, 150);
  }
  const _v = view;
  view = function () {
    const r = _v.apply(this, arguments);
    ref();
    return r;
  };
  const _a = all;
  all = function () {
    const r = _a.apply(this, arguments);
    ref();
    return r;
  };
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a^="cl-"]');
    if (!b) return;
    if (b.dataset.a == 'cl-ver') {
      tab('visual');
      return;
    }
    const box = b.closest('.cl-live'),
      m = box.querySelector('.cl-msg');
    b.disabled = true;
    const a = stats();
    m.textContent = 'Buscando endereço, tempo de viagem e clima…';
    try {
      try {
        await autoEnd();
      } catch (x) {}
      try {
        await rotasIA(true);
      } catch (x) {}
      try {
        await autoClima();
      } catch (x) {}
    } finally {
      b.disabled = false;
    }
    save();
    all();
    const d = stats();
    const nv = [d.end - a.end, d.via - a.via, d.cli - a.cli];
    const tt =
      'Enviado ao cronograma: ' +
      nv[0] +
      ' endereço(s), ' +
      nv[1] +
      ' tempo(s) de viagem, ' +
      nv[2] +
      ' previsão(ões) de clima.';
    const falta = d.n - d.end + (d.n - d.via) + (d.n - d.cli);
    const mot =
      (d.via < d.n ? '\n' + rotasMotivo() : '') +
      (d.cli < d.n
        ? '\n• Clima: a previsão real precisa de internet. Sem ela, digite o clima em Editar (o app não inventa clima).'
        : '');
    setTimeout(() => {
      document
        .querySelectorAll('.cl-live .cl-msg')
        .forEach(
          (x) => (x.textContent = tt + (falta ? ' Faltam ' + falta + ' item(ns).' : '') + mot)
        );
      if (mot) avisoMontar(mot.trim(), 'Falta no cronograma');
    }, 300);
  });
  document.addEventListener('change', async (e) => {
    const i = e.target.closest && e.target.closest('.cl-base');
    if (!i) return;
    D.origem = i.value.trim();
    save();
    const m = document.querySelectorAll('.cl-live .cl-msg');
    m.forEach((x) => (x.textContent = 'Calculando…'));
    try {
      await rotasIA(true);
    } catch (x) {}
    save();
    all();
    const q = stats();
    setTimeout(
      () =>
        document
          .querySelectorAll('.cl-live .cl-msg')
          .forEach((x) => (x.textContent = q.via + ' de ' + q.n + ' trechos calculados.')),
      300
    );
  });
  ref();
})();
/*INT2_FIM*/

/*INT3*/
(function () {
  const SK = 'pne_sync',
    KA = 'pne_ag_auto';
  function gs() {
    try {
      return Object.assign(
        { dados: true, tema: false },
        JSON.parse(localStorage.getItem(SK) || '{}')
      );
    } catch (e) {
      return { dados: true, tema: false };
    }
  }
  function ss(o) {
    try {
      localStorage.setItem(SK, JSON.stringify(o));
    } catch (e) {}
  }
  const MP = {
    Azul: 'azul',
    Coral: 'vermelho',
    Verde: 'verde',
    Violeta: 'roxo',
    Grafite: 'cimento',
    Noturno: 'noturno',
    Pop: 'pop',
    Sunset: 'sunset',
    Oceano: 'ciano',
    Vinho: 'sangue',
    Ouro: 'dourado',
  };
  const RV = {
    azul: 'Azul',
    azulglow: 'Azul',
    azulbloco: 'Azul',
    noturno: 'Noturno',
    noirred: 'Noturno',
    pop: 'Pop',
    rosaclaro: 'Pop',
    sunset: 'Sunset',
    solaranj: 'Sunset',
    laranjaesc: 'Sunset',
    verde: 'Verde',
    vermelho: 'Coral',
    roxo: 'Violeta',
    roxo2: 'Violeta',
    cimento: 'Grafite',
    xisto: 'Grafite',
    ciano: 'Oceano',
    sangue: 'Vinho',
    vermrad: 'Vinho',
    dourado: 'Ouro',
    ouro: 'Ouro',
  };
  const NOMES = [
    'JANEIRO',
    'FEVEREIRO',
    'MARÇO',
    'ABRIL',
    'MAIO',
    'JUNHO',
    'JULHO',
    'AGOSTO',
    'SETEMBRO',
    'OUTUBRO',
    'NOVEMBRO',
    'DEZEMBRO',
  ];
  function pd(s) {
    const m = /(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/.exec(s || '');
    if (!m) return null;
    let a = m[3] ? +m[3] : new Date().getFullYear();
    if (a < 100) a += 2000;
    return { d: +m[1], m: +m[2] - 1, a };
  }
  function txtDe() {
    const L = [];
    let mm = null,
      aa = null;
    (D.shows || []).forEach((s) => {
      const x = pd(s.data);
      if (!x) return;
      if (mm == null) {
        mm = x.m;
        aa = x.a;
      }
      if (x.m != mm || x.a != aa) return;
      const loc = (s.local || '').trim(),
        h = (s.show || '').trim();
      L.push(
        '. ' +
          String(x.d).padStart(2, '0') +
          ' - ' +
          String(s.cidade || '').toUpperCase() +
          (loc ? ' - ' + loc : '') +
          (/^\d{1,2}(h\d{0,2}|:\d{2})$/i.test(h) ? (loc ? ' ' : ' - ') + h : '')
      );
    });
    if (!L.length) return '';
    return 'AGENDA ' + NOMES[mm] + ' ' + aa + '\n\n' + L.join('\n');
  }
  function agTa() {
    return document.getElementById('ag-txt');
  }
  function lsAg() {
    try {
      return localStorage.getItem('pne_ag') || '';
    } catch (e) {
      return '';
    }
  }
  function msg(t) {
    const r = document.getElementById('ag-res');
    if (r) r.textContent = t;
    document.querySelectorAll('.sy-msg').forEach((x) => (x.textContent = t));
  }
  let tC = 0;
  const AG_BREVE = true;
  function cronParaAgenda(force) {
    if (AG_BREVE) return false;
    const o = gs();
    if (!force && !o.dados) return false;
    const t = txtDe();
    if (!t) return false;
    const ta = agTa(),
      cur = (ta && ta.value) || lsAg();
    let last = '';
    try {
      last = localStorage.getItem(KA) || '';
    } catch (e) {}
    if (!force && cur.trim() && cur !== last) return false;
    if (cur === t) return false;
    try {
      localStorage.setItem(KA, t);
      localStorage.setItem('pne_ag', t);
    } catch (e) {}
    if (ta) {
      ta.value = t;
      try {
        agLe();
      } catch (e) {}
    }
    return true;
  }
  function agParaCron() {
    if (AG_BREVE) return 0;
    const ta = agTa();
    if (!ta || !ta.value.trim()) return 0;
    try {
      agLe();
    } catch (e) {
      return 0;
    }
    let add = 0;
    const A = AG.ano;
    Object.keys(AG.dias || {}).forEach((k) => {
      (AG.dias[k] || []).forEach((e) => {
        if (!e || !e.cidade || (e.tipo && e.tipo != 'show')) return;
        const dd = String(k).padStart(2, '0') + '/' + String(AG.mes + 1).padStart(2, '0') + '/' + A;
        const ja = D.shows.some((s) => {
          const x = pd(s.data);
          return x && x.d == +k && x.m == AG.mes;
        });
        if (ja) return;
        const ps = String(e.nota || '')
          .split('·')
          .map((x) => x.trim())
          .filter(Boolean);
        let h = '',
          l = '';
        ps.forEach((x) => {
          if (/^\d{1,2}(h\d{0,2}|:\d{2})$/i.test(x)) h = x;
          else l = l ? l + ' · ' + x : x;
        });
        D.shows.push({
          data: dd,
          cidade: e.cidade + (e.uf ? ' - ' + e.uf : ''),
          show: h,
          local: l,
        });
        add++;
      });
    });
    if (add) {
      if (D.shows.every((s) => pd(s.data)))
        D.shows.sort((a, b) => {
          const x = pd(a.data),
            y = pd(b.data);
          return new Date(x.a, x.m, x.d) - new Date(y.a, y.m, y.d);
        });
      save();
      all();
    }
    return add;
  }
  // painel de opcoes
  const css = document.createElement('style');
  css.textContent =
    '.sy-box{border:1px solid #b9c7e4;border-radius:12px;padding:10px;margin:8px 0;font-size:13px;color:#14203a;background:#eef3ff}.sy-box label{display:flex;gap:8px;align-items:flex-start;margin:4px 0}.sy-box input{width:auto;margin-top:3px}.sy-box label,.sy-box span,.sy-box b,.sy-box .sy-msg{color:#14203a}.sy-box button{color:#14203a;background:#fff;border:1px solid #b9c7e4}';
  document.head.appendChild(css);
  function box() {
    const o = gs();
    const d = document.createElement('div');
    d.className = 'sy-box';
    d.innerHTML =
      '<b>Cronograma e Agenda juntos</b><label><input type="checkbox" data-sy="dados"' +
      (o.dados ? ' checked' : '') +
      '><span>Enviar os shows de um para o outro sozinho. O que você digita na Agenda também entra no cronograma, sem apagar nada.</span></label><label><input type="checkbox" data-sy="tema"' +
      (o.tema ? ' checked' : '') +
      '><span>Usar o mesmo tema nos dois (cria a agenda e o cronograma com as mesmas cores). Se o tema exato não existir no outro lado, uso o mais parecido.</span></label><div class="bar"><button data-sy-a="c2a">Enviar do cronograma para a agenda</button><button data-sy-a="a2c">Enviar da agenda para o cronograma</button></div><div class="sy-msg" role="status"></div>';
    return d;
  }
  const ag = document.querySelector('[data-p=agenda]'),
    vi = document.querySelector('[data-p=visual]');
  if (ag) {
    const hero = ag.querySelector('.hero');
    ag.insertBefore(box(), hero ? hero.nextSibling : ag.firstChild);
  }
  if (vi) {
    const n = vi.querySelector('small');
    vi.insertBefore(box(), n ? n.nextSibling : vi.firstChild);
  }
  function refCk() {
    const o = gs();
    document.querySelectorAll('[data-sy]').forEach((c) => (c.checked = !!o[c.dataset.sy]));
  }
  function temaParaAgenda() {
    if (AG_BREVE) return;
    if (!gs().tema) return;
    const k = MP[D.tema];
    if (!k || !AG_TEMAS[k] || AG_CFG.cores == k) return;
    AG_CFG.cores = k;
    try {
      agCfgSalva();
      agCfgUi();
      agAtualiza();
    } catch (e) {}
  }
  function temaParaCron() {
    if (AG_BREVE) return;
    if (!gs().tema) return;
    const n = RV[AG_CFG.cores];
    if (!n || !T[n] || D.tema == n) return;
    D.tema = n;
    save();
    view();
  }
  document.addEventListener('change', (e) => {
    const c = e.target.closest && e.target.closest('[data-sy]');
    if (c) {
      const o = gs();
      o[c.dataset.sy] = c.checked;
      ss(o);
      refCk();
      if (c.dataset.sy == 'tema' && c.checked) {
        temaParaAgenda();
        msg('Tema igual nos dois ligado.');
      }
      if (c.dataset.sy == 'dados' && c.checked) cronParaAgenda(false);
      return;
    }
    if (e.target.id == 'ag-tema' || e.target.id == 'ag-cores') setTimeout(temaParaCron, 60);
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sy-a]');
    if (!b) return;
    if (b.dataset.syA == 'c2a') {
      const ok = cronParaAgenda(true);
      msg(
        ok
          ? 'Shows do cronograma enviados para a agenda.'
          : txtDe()
            ? 'A agenda já está igual ao cronograma.'
            : 'Não há shows com data no cronograma.'
      );
    } else {
      const n = agParaCron();
      msg(
        n
          ? n + ' show(s) da agenda entraram no cronograma.'
          : 'Nada novo para enviar: todos os dias da agenda já estão no cronograma.'
      );
    }
  });
  let tA = 0;
  document.addEventListener('input', (e) => {
    if (e.target.id != 'ag-txt') return;
    clearTimeout(tA);
    tA = setTimeout(() => {
      if (!gs().dados) return;
      let last = '';
      try {
        last = localStorage.getItem(KA) || '';
      } catch (x) {}
      if (agTa().value === last) return;
      const n = agParaCron();
      if (n) msg(n + ' show(s) da agenda entraram no cronograma.');
    }, 900);
  });
  const _a = all;
  all = function () {
    const r = _a.apply(this, arguments);
    clearTimeout(tC);
    tC = setTimeout(() => {
      try {
        cronParaAgenda(false);
      } catch (e) {}
      try {
        temaParaAgenda();
      } catch (e) {}
    }, 250);
    return r;
  };
  const _v = view;
  view = function () {
    const r = _v.apply(this, arguments);
    try {
      temaParaAgenda();
    } catch (e) {}
    return r;
  };
})();
/*INT3_FIM*/

/*INT4*/
(function () {
  const st = document.createElement('style');
  st.textContent =
    '[data-p=palco]>*:not(#palco-breve){display:none!important}#palco-breve{text-align:center;padding:28px 18px}#palco-breve h2{margin:8px 0}#palco-breve p{opacity:.85}.nav-breve{position:absolute;top:2px;right:2px;font-size:8px;line-height:1;background:#f59e0b;color:#1a1200;border-radius:6px;padding:2px 3px;font-weight:800}[data-tab=palco]{position:relative}';
  document.head.appendChild(st);
  const sec = document.querySelector('[data-p=palco]');
  if (sec && !document.getElementById('palco-breve')) {
    const d = document.createElement('div');
    d.id = 'palco-breve';
    d.className = 'card';
    d.innerHTML =
      '<div style="font-size:40px" aria-hidden="true">🎛️</div><h2>Mapa de palco: em breve</h2><p>Estamos preparando o comparativo do rider do artista com os equipamentos do local. Assim que estiver pronto, ele aparece aqui.</p>';
    sec.insertBefore(d, sec.firstChild);
  }
  const b = document.querySelector('[data-tab=palco]');
  if (b && !b.querySelector('.nav-breve')) {
    const t = document.createElement('i');
    t.className = 'nav-breve';
    t.textContent = 'breve';
    b.appendChild(t);
    b.setAttribute('aria-label', 'Palco, em breve');
  }
})();
/*INT4_FIM*/

/*INT5*/
(function () {
  const st = document.createElement('style');
  st.textContent =
    '[data-p=agenda]>*:not(#agenda-breve){display:none!important}.sy-box{display:none!important}#agenda-breve{text-align:center;padding:28px 18px}#agenda-breve h2{margin:8px 0}#agenda-breve p{opacity:.85}[data-tab=agenda]{position:relative}';
  document.head.appendChild(st);
  const sec = document.querySelector('[data-p=agenda]');
  if (sec && !document.getElementById('agenda-breve')) {
    const d = document.createElement('div');
    d.id = 'agenda-breve';
    d.className = 'card';
    d.innerHTML =
      '<div style="font-size:40px" aria-hidden="true">📅</div><h2>Agenda de shows: em breve</h2><p>Estamos preparando a arte de agenda para postar nas redes. Assim que estiver pronta, ela aparece aqui.</p>';
    sec.insertBefore(d, sec.firstChild);
  }
  const b = document.querySelector('[data-tab=agenda]');
  if (b && !b.querySelector('.nav-breve')) {
    const t = document.createElement('i');
    t.className = 'nav-breve';
    t.textContent = 'breve';
    b.appendChild(t);
    b.setAttribute('aria-label', 'Agenda, em breve');
  }
})();
/*INT5_FIM*/
/*INT_FIM*/

function pkSync() {
  const pk = document.getElementById('pk');
  if (!pk) return;
  const on = D.tema == 'Personalizada';
  pk.classList.toggle('on', on);
  if (
    pk.contains(document.activeElement) &&
    document.activeElement.tagName == 'INPUT' &&
    document.activeElement.id != 'pkh' &&
    on
  )
    return;
  const c = D.corHex || '#1463ff',
    n = hx2(c);
  document.getElementById('pkc').value = c;
  if (document.activeElement !== document.getElementById('pkh'))
    document.getElementById('pkh').value = c;
  ['R', 'G', 'B'].forEach((k, i) => {
    document.getElementById('pk' + k).value = n[i];
    document.getElementById('pk' + k + 'v').textContent = n[i];
  });
  document
    .getElementById('pkR')
    .style.setProperty(
      '--c',
      `linear-gradient(90deg,${rgb2(0, n[1], n[2])},${rgb2(255, n[1], n[2])})`
    );
  document
    .getElementById('pkG')
    .style.setProperty(
      '--c',
      `linear-gradient(90deg,${rgb2(n[0], 0, n[2])},${rgb2(n[0], 255, n[2])})`
    );
  document
    .getElementById('pkB')
    .style.setProperty(
      '--c',
      `linear-gradient(90deg,${rgb2(n[0], n[1], 0)},${rgb2(n[0], n[1], 255)})`
    );
  document
    .querySelectorAll('#pkf button')
    .forEach((b) => b.setAttribute('aria-pressed', (D.corFundo || 'claro') == b.dataset.f));
}
let pkT = 0;
function pkSet(hex, fundo) {
  if (hex) D.corHex = hex;
  if (fundo) D.corFundo = fundo;
  D.tema = 'Personalizada';
  custT();
  clearTimeout(pkT);
  pkT = setTimeout(() => {
    save();
    view();
  }, 120);
}
(function () {
  const pk = document.getElementById('pk');
  if (!pk) return;
  const rv = () => rgb2(+pkR.value, +pkG.value, +pkB.value);
  ['pkR', 'pkG', 'pkB'].forEach((i) =>
    document.getElementById(i).addEventListener('input', () => pkSet(rv()))
  );
  document.getElementById('pkc').addEventListener('input', (e) => pkSet(e.target.value));
  document.getElementById('pkh').addEventListener('input', (e) => {
    let v = e.target.value.trim();
    if (v[0] != '#') v = '#' + v;
    if (/^#[0-9a-f]{6}$/i.test(v)) pkSet(v.toLowerCase());
  });
  document.getElementById('pkf').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) pkSet(null, b.dataset.f);
  });
})();
