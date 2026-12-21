/* Versão independente: funciona fora do Claude. Voz usa o reconhecimento do navegador; downloads usam o próprio navegador; a leitura por IA não existe aqui e o app usa o leitor local de texto. */
(function () {
  window.PNE_STANDALONE = true;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let dic = null;
  if (SR) {
    let r = null,
      fin = [],
      part = [],
      st = [];
    const emit = (a, v) =>
      a.forEach((f) => {
        try {
          f(v);
        } catch (e) {}
      });
    dic = {
      start() {
        return new Promise((ok, no) => {
          try {
            r = new SR();
            r.lang = 'pt-BR';
            r.continuous = true;
            r.interimResults = true;
            r.onresult = (e) => {
              for (let i = e.resultIndex; i < e.results.length; i++) {
                const t = e.results[i][0].transcript;
                if (e.results[i].isFinal) emit(fin, { text: t });
                else emit(part, { text: t });
              }
            };
            r.onend = () => emit(st, { state: 'idle', reason: 'stopped' });
            r.onerror = (x) => {
              emit(st, { state: 'idle', reason: x.error });
            };
            r.onstart = () => emit(st, { state: 'listening' });
            r.start();
            ok();
          } catch (e) {
            no({ code: 'not_granted' });
          }
        });
      },
      async stop() {
        try {
          r && r.stop();
        } catch (e) {}
      },
      onFinal(f) {
        fin.push(f);
      },
      onPartial(f) {
        part.push(f);
      },
      onState(f) {
        st.push(f);
      },
    };
  }
  // 'downloads' é fornecido pela ponte nativa (salvar + compartilhar) quando roda como app de loja.
  window.claude = {
    use: async (n) =>
      n == 'dictation'
        ? dic
        : n == 'downloads'
          ? (window.PNE_NATIVE && window.PNE_NATIVE.downloads) || null
          : null,
  };
  function hex(b) {
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  const LIC = {
    '46d3d045fab4f89a67d876bb80c34399a2f40e13d977fa49b93f4432a70318d5': 30,
    cfd0fc8b8d0457c95786550e12859730840c704e0c1927041b7d6035a2ed62d1: 30,
    a8f6312972eba7611e9c1732ba5437d258330cd9d93dd7ee2e1e9d025e36a6fc: 30,
    '4a33bb78f04ce55e09d51b16d40259de485344f8e6d3555c15ebdae133701066': 30,
    '8f3e43b4851751ab4bbd34b7173e9bce4908d592bc3657c2129de342f54d92bf': 30,
    c35427ccff34e17698641196457ac9f9ce24ccfcd3d72edf4a7f41be4cc1bad0: 30,
    '423e9f6f068e3816bed846efd8c2b802712efd8e924881d5f0e3ce990d4accf7': 30,
    aeb074f58cafaabda272e1c7768ceb5dd852eda8606d0e0d4a26158bb3aca365: 30,
    '78af9801141ced9e8deb644200af1cd0e8b6ed7e2cb6ed27f53e6e5232e3c90c': 30,
    d5fb3b2b63ed63abd102a02f7dc18d80505c7a67cbb77301df8e3d888d762010: 30,
    e7ad16e5412809baf2f78a6deea0d4954ff504cb88762c55a82192183f6e1e7b: 30,
    c861be1b550516ee42832331ce1bd45e919399ffe45ad6221411a27cd941e662: 30,
    ec7e8ee95609319f809501239a58f66cc90acbbeb6d22be9589063ccb27b5d04: 30,
    c2364c53d871e752ed0b15f2b9b6cfe085166cd1c15c2f4efa6fa97d6f2a5d2f: 30,
    '23fecd15f1e2267975da884cdff67366a394af731b7fb78fc63d7f1e5b3772e9': 30,
    ed6eb36b2bce986ed4d6656ed5c19ff69743d1ad4418a7963ea6a3c1f3d205b8: 30,
    d318189bd7687fc1591b0a231fcc64aad114947ab12634f9eec419dab1379cd1: 30,
    '1aa1afe40e8efebb33f482bbc6af1bf43a0f3e3245cbcd7ef6b45b3e9d52f7ba': 30,
    '5ecb49f5853d4881ba863a79fdf0fd212afd4166c74bd04d3f230d084e61e577': 30,
    f2a5e6d851994bcd10c586ac2298900fb2f070dbdc378f1450bb0ccbfd11e775: 30,
    '7d4490be763cc4bd4bd883b0a58f8503f5bf58c57876a49b56460584b22b8170': 2,
    '814678fcfc9183fe02e5895ea79f7af19f5b82284b1131fdea1d4ff1d9f98890': 2,
    de20ac4cd43e53770661e95ecdc354fa0075afc8e275fc49276c97b9646b4d4f: 2,
    '2c00b47342860e021d0cf2bf761d5e2f4da79d926a9404f30fa89de0c0fd25de': 2,
    d98adbbcdcb65806d16515146bc3cafd0eb3335ac381a11188fcd427ce418458: 2,
    '1f3ac2fe58635a58786c400f927252cf483765c4e78e95a50007f04ce0d2794a': 2,
    d497b71634e0d1da039692be07af2641314100bef58617842ac52a088e1603f0: 2,
    '4d4bf29073204c1acc17ff6ac2281a37b9a8921c875d9dd2ba4c374c05a3249c': 2,
    aa675bf06fec6d52529863336f8a2b318bb27a36e9513ba2fb3b1d00d0942b7d: 2,
    bc09d9a6c84c7b98729fa1e1c698b25d83a651979729754e855a8a010ae82724: 2,
  };
  window.PNE_ON = true;
  const PUBKEY = {
    kty: 'EC',
    x: 'x5NZjuRI4KGYqY9wbCR_wjsfCTnIAONMqCSc8hBAvQY',
    y: 'DmFRWbkkG-FUwYZApYq_ZCI5s_wnGyjb4ifv_GeKVSo',
    crv: 'P-256',
  };
  const PIX_CFG = {
    chave: '65961516000148',
    nome: 'ADRIEL WILLIAM O RIBEIRO',
    cidade: 'SAO PAULO',
  };
  const PLANOS = [
    ['mensal', 'Mensal', 30, 99],
    ['semestral', 'Semestral', 180, 499],
    ['anual', 'Anual', 365, 899],
  ];
  const WA = '5575981122376',
    MS = 864e5;
  const b64u = (s) => {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const r = atob(s),
      a = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) a[i] = r.charCodeAt(i);
    return a;
  };
  async function verLic(s) {
    const m = /^PNL1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(
      String(s || '').replace(/\s+/g, '')
    );
    if (!m) return null;
    try {
      const key = await crypto.subtle.importKey(
          'jwk',
          PUBKEY,
          { name: 'ECDSA', namedCurve: 'P-256' },
          false,
          ['verify']
        ),
        dados = b64u(m[1]),
        ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, b64u(m[2]), dados);
      if (!ok) return null;
      const p = JSON.parse(new TextDecoder().decode(dados));
      return p && p.v === 1 && p.id && p.d > 0 ? p : null;
    } catch (e) {
      return null;
    }
  }
  window.PNE_verLic = verLic;
  /* Pix copia e cola (BR Code estático) */
  function crc16(s) {
    let c = 0xffff;
    for (let i = 0; i < s.length; i++) {
      c ^= s.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
    }
    return c.toString(16).toUpperCase().padStart(4, '0');
  }
  const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v,
    asc = (t, n) =>
      String(t)
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^A-Za-z0-9 ]/g, '')
        .toUpperCase()
        .slice(0, n);
  function brcode(valor, txid) {
    const c = PIX_CFG;
    let p =
      tlv('00', '01') +
      tlv('01', '11') +
      tlv('26', tlv('00', 'BR.GOV.BCB.PIX') + tlv('01', c.chave)) +
      tlv('52', '0000') +
      tlv('53', '986') +
      tlv('54', valor.toFixed(2)) +
      tlv('58', 'BR') +
      tlv('59', asc(c.nome, 25)) +
      tlv('60', asc(c.cidade, 15)) +
      tlv('62', tlv('05', asc(txid, 25).replace(/ /g, '') || '***'));
    p += '6304';
    return p + crc16(p);
  }
  window.PNE_brcode = brcode;
  window.PNE_PIX = PIX_CFG;
  const dBr = (x) => new Date(x).toLocaleDateString('pt-BR'),
    dh = (x) =>
      dBr(x) +
      ' ' +
      new Date(x).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  window.PNE_T = function () {
    try {
      const { L } = calcPro();
      return !!(L && L.d && L.d <= 2);
    } catch (e) {
      return false;
    }
  };
  /* conta e servidor (Supabase) */
  window.pneU = function () {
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
  };
  const pneU = window.pneU;
  const SB_URL = 'https://bzjejlacpidygsbitlrz.supabase.co',
    SB_KEY = 'sb_publishable__x-uAXezw8-M-a38mP2oNw__Hkw-msh';
  let sbc = null;
  function sbcli() {
    if (!sbc && window.supabase) {
      try {
        sbc = window.supabase.createClient(SB_URL, SB_KEY);
        sbc.auth.onAuthStateChange((ev) => {
          if (ev === 'SIGNED_OUT') {
            try {
              localStorage.removeItem('pne_srv');
              localStorage.removeItem('pne_avisos');
            } catch (x) {}
            location.replace('entrar.html');
          }
        });
      } catch (e) {}
    }
    return sbc;
  }
  window.PNE_SB = () => sbcli();
  const escH = (t) =>
    String(t).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  async function sincroniza() {
    const U = pneU();
    if (!U || !navigator.onLine) return;
    const c = sbcli();
    if (!c) return;
    try {
      const ler = () =>
        c.from('perfis').select('nome,teste_ate,plano_ate').eq('id', U.id).maybeSingle();
      let r = await ler();
      if (r.error) return;
      if (!r.data && !sessionStorage.getItem('pne_perfil_criado')) {
        // conta criada sem perfil (ex.: cadastro sem confirmação de e-mail):
        // cria o perfil com os dados do cadastro; o teste grátis vem do padrão do banco
        sessionStorage.setItem('pne_perfil_criado', '1');
        try {
          const g = await c.auth.getUser();
          const m = (g.data && g.data.user && g.data.user.user_metadata) || {};
          const campos = ['nome', 'tipo', 'documento', 'razao_social', 'whatsapp', 'artista', 'funcao'];
          const row = { id: U.id, email: U.email };
          for (const k of campos) if (m[k]) row[k] = m[k];
          const ins = await c.from('perfis').insert(row);
          if (!ins.error) r = await ler();
        } catch (x) {}
      }
      if (!r.data) {
        localStorage.removeItem('pne_srv');
        localStorage.removeItem('pne_avisos');
      } else {
        localStorage.setItem(
          'pne_srv',
          JSON.stringify({
            uid: U.id,
            email: U.email,
            nome: r.data.nome || '',
            teste_ate: r.data.teste_ate,
            plano_ate: r.data.plano_ate,
            chk: Date.now(),
          })
        );
      }
      calcPro();
      try {
        pintaConta();
      } catch (x) {}
      pneBar();
      buscaAvisos(c);
    } catch (e) {}
  }

  async function buscaAvisos(c) {
    try {
      const r = await c
        .from('avisos')
        .select('id,titulo,texto,tipo')
        .order('criado_em', { ascending: false })
        .limit(5);
      if (r.error) return;
      localStorage.setItem('pne_avisos', JSON.stringify(r.data || []));
      mostraAviso();
    } catch (e) {}
  }
  function mostraAviso() {
    try {
      let L = [];
      try {
        L = JSON.parse(localStorage.getItem('pne_avisos') || '[]');
      } catch (e) {}
      let V = [];
      try {
        V = JSON.parse(localStorage.getItem('pne_vistos') || '[]');
      } catch (e) {}
      const a = L.find((x) => x && !V.includes(x.id));
      let b = document.getElementById('pneAv');
      if (!a) {
        if (b) b.remove();
        return;
      }
      if (!b) {
        b = document.createElement('div');
        b.id = 'pneAv';
        b.style.cssText =
          'position:fixed;left:8px;right:8px;bottom:8px;z-index:70;background:#1f2937;color:#fff;border-radius:10px;padding:10px 12px;font:14px/1.35 system-ui,sans-serif;box-shadow:0 4px 16px #0006;display:flex;gap:10px;align-items:flex-start';
        document.body.appendChild(b);
      }
      b.textContent = '';
      const t = document.createElement('div');
      t.style.flex = '1';
      const h = document.createElement('b');
      h.textContent = String(a.titulo).slice(0, 120);
      const p = document.createElement('div');
      p.textContent = String(a.texto).slice(0, 1000);
      t.append(h, p);
      const x = document.createElement('button');
      x.type = 'button';
      x.textContent = 'Fechar';
      x.style.cssText =
        'background:#fff;color:#111;border:0;border-radius:6px;padding:6px 10px;font-size:13px';
      x.onclick = () => {
        V.push(a.id);
        try {
          localStorage.setItem('pne_vistos', JSON.stringify(V.slice(-50)));
        } catch (e) {}
        mostraAviso();
      };
      b.append(t, x);
    } catch (e) {}
  }
  function pneSair() {
    try {
      if (!pneU() || document.getElementById('pneSair')) return;
      const h = document.querySelector('header.top');
      if (!h) return;
      const b = document.createElement('button');
      b.id = 'pneSair';
      b.type = 'button';
      b.setAttribute('data-a', 'sair');
      b.textContent = 'Sair';
      b.setAttribute('aria-label', 'Sair do aplicativo');
      b.style.cssText =
        'margin-left:8px;padding:10px 14px;border-radius:99px;font-size:12.5px;font-weight:700;min-height:40px;cursor:pointer;background:transparent;color:inherit;border:1px solid currentColor;opacity:.85';
      b.addEventListener('click', (e) => {
        if (
          !confirm(
            'Sair da conta neste aparelho? Para voltar será preciso entrar de novo, com internet.'
          )
        ) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      });
      h.appendChild(b);
    } catch (e) {}
  }
  window.PNE_avisos = mostraAviso;
  window.PNE_sync = sincroniza;
  if (/^https?:/.test(location.protocol) && !pneU()) location.replace('entrar.html');
  window.licHTML = function () {
    const { ass, L, rel } = calcPro(),
      t = PNE_T(),
      dias = ass ? Math.ceil((L.ate - Date.now()) / MS) : 0;
    const U = pneU(),
      conta = U
        ? `<p>Conta: <b>${escH(U.email)}</b> <button data-a="sair">Sair da conta</button></p>`
        : '';
    return `${conta}<b>${rel ? 'Relógio do aparelho alterado' : ass ? (t ? 'Teste grátis ativo' : 'Plano ativo') : 'Modo visualização'}</b> <span class="badge">${ass ? 'até ' + (t ? dh(L.ate) : dBr(L.ate)) : 'sem licença ativa'}</span>
<p>${rel ? 'A data e a hora deste aparelho estão atrás do último acesso. Ajuste o relógio para o horário certo.' : ass ? 'Tudo liberado: imagem, PDF e texto para WhatsApp.' + (dias <= 5 ? ' Faltam ' + dias + ' dia(s) para vencer.' : '') : 'Você pode olhar as abas, mas para montar e baixar é preciso um plano ativo. O teste grátis de 48 horas já foi usado ou terminou. ' + (window.PNE_NATIVE ? 'Ative uma licença abaixo.' : 'Escolha um plano abaixo.')}</p>
<div class="pne-ok so-web"><b>Comprar ou renovar</b><div class="bar">${PLANOS.map((p) => `<button class="p" data-a="pnecomprar" data-plano="${p[0]}">${p[1]} · R$ ${p[3]}</button>`).join('')}</div><div id="pixbox"></div></div>
<label>Já tenho uma licença<input id="lic" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Cole aqui a licença recebida"></label>
<div class="bar"><button class="p" data-a="licativar">Ativar licença</button><button data-a="licpedir">Falar com o suporte</button></div>
<div class="pne-ok so-web" id="instalar"><button data-a="instalar">Instalar o app no celular</button><small id="instdica"></small></div>
<small>Seus cronogramas ficam salvos só neste aparelho. Use Baixar backup, na aba Editar, para guardar uma cópia.</small>`;
  };
  /* barra de aviso */
  function pneBar() {
    let b = document.getElementById('pneBar');
    if (!b) {
      b = document.createElement('div');
      b.id = 'pneBar';
      b.style.cssText =
        'position:sticky;top:0;z-index:60;display:none;gap:10px;align-items:center;justify-content:space-between;padding:10px 14px;font:700 14px system-ui,sans-serif;color:#1a1200;background:#f1a94e';
      document.body.insertBefore(b, document.body.firstChild);
    }
    const { ass, L, rel } = calcPro();
    let msg = '',
      btn = 'Comprar plano';
    if (rel) {
      msg = 'Relógio do aparelho alterado. Ajuste a data e a hora.';
      btn = 'Ver conta';
    } else if (!ass) {
      msg = window.PNE_NATIVE
        ? 'Modo visualização. Ative sua licença na aba Conta.'
        : 'Modo visualização. Ative sua licença ou compre um plano para usar.';
    } else {
      const ms = L.ate - Date.now(),
        dias = Math.ceil(ms / MS);
      if (PNE_T()) msg = 'Teste grátis: termina em ' + Math.max(1, Math.ceil(ms / 36e5)) + ' h.';
      else if (dias <= 5) {
        msg = 'Seu plano vence em ' + dias + ' dia' + (dias > 1 ? 's' : '') + '.';
        btn = 'Renovar';
      }
    }
    if (!msg) {
      b.style.display = 'none';
      return;
    }
    b.style.display = 'flex';
    b.textContent = '';
    const s = document.createElement('span');
    s.textContent = msg;
    const k = document.createElement('button');
    k.textContent = btn;
    k.dataset.a = 'irconta';
    k.style.cssText =
      'border:0;border-radius:10px;padding:8px 12px;font:800 13px system-ui;background:#1a1200;color:#fff;white-space:nowrap';
    b.append(s, k);
  }
  window.PNE_bar = pneBar;
  let ultimoAviso = 0;
  const avisa = () => {
    if (Date.now() - ultimoAviso > 2500) {
      ultimoAviso = Date.now();
      say('Modo visualização. Ative a licença ou compre um plano na aba Conta.');
    }
  };
  const PERMITE =
    '[data-tab],[data-a=licativar],[data-a=licpedir],[data-a=sair],[data-a=pnecomprar],[data-a=copiapix],[data-a=instalar],[data-a=irconta],#plano,#pneBar,#pneAv,#pneSair,.pne-ok,#lic,a[href^="https://wa.me"]';
  document.addEventListener(
    'click',
    (e) => {
      const { ass } = calcPro();
      if (ass) return;
      const t = e.target;
      if (!t.closest) return;
      if (t.closest(PERMITE)) return;
      const lb = t.closest('label');
      if (lb && lb.querySelector('#lic')) return;
      if (t.closest('button,a,[data-a],input,select,textarea,label,summary,[role=button],canvas')) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        avisa();
      }
    },
    true
  );
  document.addEventListener(
    'focusin',
    (e) => {
      const { ass } = calcPro();
      if (ass) return;
      const t = e.target;
      if (t && t.matches && t.matches('input,textarea,select') && t.id !== 'lic') {
        t.blur();
        avisa();
      }
    },
    true
  );
  document.addEventListener(
    'keydown',
    (e) => {
      const { ass } = calcPro();
      if (ass) return;
      const t = e.target;
      if (t && t.matches && t.matches('textarea,[contenteditable]')) {
        e.preventDefault();
      }
    },
    true
  );
  function zapMsg(t) {
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
  }
  let evInst = null;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    evInst = e;
  });
  document.addEventListener('click', async (e) => {
    const t = e.target.closest && e.target.closest('[data-a]');
    if (!t) return;
    const a = t.dataset.a;
    if (a === 'irconta') {
      tab('conta');
      return;
    }
    if (a === 'sair') {
      try {
        const c = sbcli();
        if (c) await c.auth.signOut();
      } catch (x) {}
      try {
        localStorage.removeItem('pne_srv');
        localStorage.removeItem('pne_avisos');
      } catch (x) {}
      location.replace('entrar.html');
      return;
    }
    if (a === 'instalar') {
      if (evInst) {
        evInst.prompt();
        return;
      }
      const d = document.getElementById('instdica');
      if (d)
        d.textContent = /iphone|ipad/i.test(navigator.userAgent)
          ? ' No iPhone: toque em Compartilhar e em Adicionar à Tela de Início.'
          : ' No Android: menu do Chrome (três pontinhos) e Instalar app.';
      return;
    }
    if (a === 'licpedir') {
      zapMsg('Olá! Preciso de ajuda com o Pé na Estrada.');
      return;
    }
    if (a === 'pnecomprar') {
      const p = PLANOS.find((x) => x[0] === t.dataset.plano);
      if (!p) return;
      const box = document.getElementById('pixbox');
      if (!PIX_CFG.chave) {
        zapMsg('Olá! Quero comprar o plano ' + p[1] + ' (R$ ' + p[3] + ') do Pé na Estrada.');
        return;
      }
      const tx = 'PNE' + Date.now().toString(36).toUpperCase(),
        code = brcode(p[3], tx);
      let qr = '';
      try {
        const q = qrcode(0, 'M');
        q.addData(code);
        q.make();
        qr = q.createSvgTag({ cellSize: 4, margin: 2 });
      } catch (x) {}
      box.innerHTML = `<p><b>Pague R$ ${p[3]},00 no Pix (${p[1]})</b></p><div id="pixqr" style="background:#fff;display:inline-block;border-radius:8px;padding:4px">${qr}</div><textarea id="pixcod" readonly rows="4" style="width:100%"></textarea><div class="bar"><button class="p" data-a="copiapix">Copiar código Pix</button><a class="btn" href="#" id="japago">Já paguei: enviar comprovante</a></div><small>Depois de pagar, envie o comprovante pelo WhatsApp. Confirmamos o pagamento e enviamos a sua licença.</small>`;
      box.querySelector('#pixcod').value = code;
      const ja = box.querySelector('#japago');
      ja.href =
        'https://wa.me/' +
        WA +
        '?text=' +
        encodeURIComponent(
          'Olá! Paguei o plano ' +
            p[1] +
            ' (R$ ' +
            p[3] +
            ') do Pé na Estrada. Segue o comprovante. Código ' +
            tx
        );
      ja.target = '_blank';
      ja.rel = 'noopener';
      return;
    }
    if (a === 'copiapix') {
      const c = document.getElementById('pixcod');
      if (!c) return;
      try {
        await navigator.clipboard.writeText(c.value);
        say('Código Pix copiado.');
      } catch (x) {
        c.select();
        say('Selecione e copie o código.');
      }
      return;
    }
    if (a === 'licativar') {
      const raw = (document.getElementById('lic').value || '').trim();
      if (!raw) return;
      let cur = null,
        used = [];
      try {
        cur = JSON.parse(localStorage.getItem('pne_lic') || 'null');
        used = JSON.parse(localStorage.getItem('pne_used') || '[]');
      } catch (x) {}
      const agora = Date.now();
      if (/^PNL1\./.test(raw.replace(/\s+/g, ''))) {
        const p = await verLic(raw);
        if (!p) {
          say('Licença inválida. Copie de novo o texto inteiro que recebeu.');
          return;
        }
        if (used.includes(p.id)) {
          say('Esta licença já foi usada neste aparelho.');
          return;
        }
        {
          const U = pneU();
          if (p.e && U && String(p.e).toLowerCase() !== U.email) {
            say('Esta licença foi emitida para outro e-mail. Entre com a conta certa.');
            return;
          }
        }
        if (p.a && agora > p.a) {
          say('Esta licença venceu antes de ser ativada. Peça uma nova.');
          return;
        }
        const base = cur && cur.ate > agora ? cur.ate : agora,
          ate = base + p.d * MS;
        try {
          localStorage.setItem(
            'pne_lic',
            JSON.stringify({ h: p.id, ate, d: p.d, p: p.p, e: p.e || '' })
          );
          used.push(p.id);
          localStorage.setItem('pne_used', JSON.stringify(used));
        } catch (x) {}
        say('Licença ativada: plano ' + (p.p || '') + ' até ' + dBr(ate) + '.');
        pintaConta();
        pneBar();
        return;
      }
      const c = raw.toUpperCase();
      let h = '';
      try {
        h = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(c)));
      } catch (x) {}
      const dias = LIC[h];
      if (!dias) {
        say('Licença não reconhecida. Confira e tente de novo, ou fale com o suporte.');
        return;
      }
      if (cur && cur.h === h && cur.ate > agora) {
        say('Este código já está ativo neste aparelho.');
        return;
      }
      if (used.includes(h)) {
        say('Este código já foi usado neste aparelho e venceu. Peça um novo pelo WhatsApp.');
        return;
      }
      try {
        localStorage.setItem('pne_lic', JSON.stringify({ h, ate: agora + dias * MS, d: dias }));
        used.push(h);
        localStorage.setItem('pne_used', JSON.stringify(used));
      } catch (x) {}
      say(
        dias <= 2
          ? 'Código ativado. Teste liberado por 48 horas.'
          : 'Código ativado. Plano liberado por ' + dias + ' dias.'
      );
      pintaConta();
      pneBar();
    }
  });
  addEventListener('load', () => {
    pneSair();
    pneBar();
    mostraAviso();
    setInterval(pneBar, 6e4);
    sbcli();
    sincroniza();
    setInterval(sincroniza, 18e5);
    addEventListener('online', sincroniza);
  });
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol) && !window.PNE_NATIVE)
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
