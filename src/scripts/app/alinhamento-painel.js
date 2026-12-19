/* Alinhamento: painel do produtor (aba Alinhamento do app). Precisa de conta e internet. */
(function () {
  const SB = () => window.PNE_SB && window.PNE_SB();
  const E = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const P = { lista: null, sel: null, novo: false, msg: '', hist: null, conf: null };
  const root = () => document.getElementById('alh');
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const novoToken = () => {
    const a = new Uint8Array(32);
    crypto.getRandomValues(a);
    return btoa(String.fromCharCode(...a))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  };
  const link = (f) => new URL('ficha.html', location.href).href.split('#')[0] + '#t=' + f.token;
  const zapNum = (v) => {
    let d = String(v || '').replace(/\D/g, '');
    if (d.length == 10 || d.length == 11) d = '55' + d;
    return d;
  };
  const dias = (d) => {
    const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d || '');
    if (!m) return null;
    return Math.ceil(
      (new Date(+m[1], +m[2] - 1, +m[3]) - new Date(new Date().toDateString())) / 864e5
    );
  };
  const COR = {
    rascunho: '#8f98ab',
    enviado: '#4f8cff',
    preenchendo: '#e3a93a',
    revisao: '#a78bfa',
    confirmado: '#2fbf84',
    alterado: '#f0654f',
  };
  const badge = (s) =>
    '<span class="al-b" style="--c:' + (COR[s] || '#888') + '">' + E(AL.STATUS[s] || s) + '</span>';
  function css() {
    if (document.getElementById('al-css')) return;
    const s = document.createElement('style');
    s.id = 'al-css';
    s.textContent = `
#alh .al-b{display:inline-block;font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:99px;color:var(--c);border:1px solid var(--c);background:color-mix(in srgb,var(--c) 12%,transparent);white-space:nowrap}
#alh .al-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
#alh .al-it{display:block;width:100%;text-align:left;margin:8px 0;padding:14px 16px;border-radius:16px}
#alh .al-it b{display:block;font-size:16px}#alh .al-it small{color:var(--mut)}
#alh .al-bar{height:8px;border-radius:9px;background:var(--line);overflow:hidden;margin:8px 0}#alh .al-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--ac),var(--ok))}
#alh .al-link{font-family:ui-monospace,monospace;font-size:12px;word-break:break-all;padding:10px 12px;border-radius:12px;background:var(--bg);border:1px solid var(--line);color:var(--mut)}
#alh .al-a{display:flex;gap:8px;align-items:flex-start;margin:6px 0;font-size:14px}#alh .al-a i{flex:0 0 auto;font-style:normal;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;margin-top:2px}
#alh .al-a.alta i{background:#4a1a15;color:#ffb4a8}#alh .al-a.media i{background:#4a3a12;color:#f3d98e}#alh .al-a.info i{background:#183558;color:#b5d1ff}
#alh table{width:100%;border-collapse:collapse;font-size:13.5px}#alh td{padding:7px 6px;border-top:1px solid var(--line);vertical-align:top}#alh td a{display:inline;border:0;padding:0;background:none;white-space:nowrap;color:var(--ac);text-decoration:none}#alh td.h{font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}
#alh dl{margin:6px 0}#alh dt{font-size:12px;color:var(--mut);margin-top:8px}#alh dd{margin:0;white-space:pre-wrap}#alh dd.vz{color:var(--mut);font-style:italic}
#alh .al-p{color:#e3a93a}#alh details>summary{font-weight:700}
`;
    document.head.appendChild(s);
  }
  async function carregar() {
    const sb = SB();
    if (!sb) {
      P.lista = null;
      return;
    }
    P.msg = '';
    const { data, error } = await sb
      .from('fichas')
      .select('*')
      .order('atualizado', { ascending: false });
    if (error) {
      P.msg = 'Não consegui carregar: ' + error.message;
      P.lista = [];
      return;
    }
    P.lista = data || [];
  }
  /* Financeiro: só o produtor preenche e vê. Fica fora do link e fora de resp. */
  const FIN = [
    { k: 'sinal_valor', l: 'Sinal: valor', t: 't' },
    { k: 'sinal_data', l: 'Sinal: data', t: 'd' },
    { k: 'sinal_forma', l: 'Sinal: forma de pagamento', t: 't' },
    { k: 'saldo_valor', l: 'Saldo: valor', t: 't' },
    { k: 'saldo_data', l: 'Saldo: data', t: 'd' },
    { k: 'saldo_forma', l: 'Saldo: forma de pagamento', t: 't' },
    { k: 'saldo_quem', l: 'Quem entrega o saldo e em que momento do dia', t: 't' },
    { k: 'nf', l: 'Nota fiscal ou recibo', t: 's', o: ['Pendente', 'Emitida', 'Enviada'] },
    { k: 'contrato', l: 'Contrato', t: 's', o: ['Pendente', 'Enviado', 'Assinado'] },
    { k: 'fin_obs', l: 'Observações financeiras', t: 'a' },
  ];

  window.AL.FIN = FIN;
  async function sessao() {
    const sb = SB();
    if (!sb) return null;
    try {
      const { data } = await sb.auth.getSession();
      return data && data.session;
    } catch (e) {
      return null;
    }
  }
  async function mostra() {
    const r = root();
    if (!r) return;
    css();
    if (!SB()) {
      r.innerHTML =
        '<div class="card"><h2>Alinhamento</h2><p>Disponível no app oficial, com a sua conta: <b>penaestrada.online</b>.</p></div>';
      return;
    }
    if (!(await sessao())) {
      r.innerHTML =
        '<div class="card"><h2>Alinhamento</h2><p>Entre na sua conta para usar o Alinhamento.</p><p><a href="entrar.html"><button class="p">Entrar</button></a></p></div>';
      return;
    }
    r.innerHTML = '<div class="card"><p>Carregando…</p></div>';
    await carregar();
    desenha();
  }
  function desenha() {
    const r = root();
    if (!r) return;
    if (P.novo) {
      r.innerHTML = formNovo();
      return;
    }
    const f = P.sel && (P.lista || []).find((x) => x.id == P.sel);
    if (f) {
      r.innerHTML = detalhe(f);
      return;
    }
    r.innerHTML = listaH();
  }
  function listaH() {
    const L = P.lista || [];
    let h =
      '<div class="hero" style="margin-bottom:12px"><h1>Alinhamento</h1><p>Envie um link ao contratante. Ele preenche a ficha no celular, sem login, e o app monta o cronograma do dia do show.</p></div>';
    if (P.msg) h += '<div class="card"><small>' + E(P.msg) + '</small></div>';
    h +=
      '<div class="bar"><button class="p" data-al="novo">+ Novo show</button><button data-al="recarregar">Atualizar</button></div>';
    if (!L.length)
      h +=
        '<div class="card"><p style="margin:0">Nenhum show ainda. Toque em <b>Novo show</b> para gerar o primeiro link.</p></div>';
    L.forEach((f) => {
      const pc = AL.pct(f.resp, f.pend),
        fl = AL.faltas(f.resp, f.pend).length,
        d = dias(f.data);
      h +=
        '<button class="card al-it" data-al="abrir" data-id="' +
        f.id +
        '"><span class="al-top"><b>' +
        E(f.titulo || 'Sem nome') +
        '</b>' +
        badge(f.status) +
        '</span><small>' +
        E(
          [
            f.cidade,
            f.data && AL.dataBr(f.data),
            d != null && d >= 0 ? (d == 0 ? 'hoje' : 'em ' + d + ' dias') : '',
          ]
            .filter(Boolean)
            .join(' · ')
        ) +
        '</small><span class="al-bar"><i style="width:' +
        pc +
        '%"></i></span><small>' +
        pc +
        '% preenchido' +
        (fl ? ' · ' + fl + ' pendência' + (fl > 1 ? 's' : '') : '') +
        (f.revogada ? ' · link revogado' : '') +
        '</small></button>';
    });
    return h;
  }
  function formNovo() {
    return '<div class="card"><h2>Novo show</h2><p style="color:var(--mut);font-size:14px">Só o básico. O contratante completa o resto pelo link.</p><label>Nome do evento<input id="al-t" placeholder="Ex.: Festa do Clube"></label><label>Data<input id="al-d" type="date"></label><label>Preencher até (prazo para o contratante)<input id="al-z" type="date"></label><label>Cidade e UF<input id="al-c" placeholder="Ex.: Uberaba - MG"></label><label>Contratante<input id="al-n"></label><label>WhatsApp do contratante<input id="al-w" inputmode="tel" placeholder="(00) 00000-0000"></label><label>PIN (opcional, 4 a 8 números)<input id="al-p" inputmode="numeric" maxlength="8" autocomplete="off"></label><label>Validade do link<select id="al-v"><option value="30">30 dias</option><option value="60">60 dias</option><option value="90" selected>90 dias</option><option value="180">180 dias</option></select></label><div class="bar"><button class="p" data-al="criar">Gerar link</button><button data-al="voltar">Cancelar</button></div><p id="al-e" style="color:#f0654f;font-size:13px"></p></div>';
  }
  function detalhe(f) {
    const pc = AL.pct(f.resp, f.pend),
      fl = AL.faltas(f.resp, f.pend),
      al = AL.alertas(f.resp, dias(f.data), f.pend),
      tl = AL.linha(f.resp),
      L = link(f),
      cf = P.conf;
    let h =
      '<div class="bar"><button data-al="voltar">← Voltar</button><button data-al="recarregar">Atualizar</button></div>';
    h +=
      '<div class="card"><div class="al-top"><h2 style="margin:0">' +
      E(f.titulo || 'Sem nome') +
      '</h2>' +
      badge(f.status) +
      '</div><p style="color:var(--mut);margin:4px 0">' +
      E(
        [f.cidade, f.data && AL.dataBr(f.data), f.contratante && 'Contratante: ' + f.contratante]
          .filter(Boolean)
          .join(' · ')
      ) +
      (f.prazo ? ' · prazo ' + AL.dataBr(f.prazo) : '') +
      (f.versao > 1 ? ' · versão ' + f.versao : '') +
      '</p>';
    if (f.status == 'alterado')
      h +=
        '<div class="al-a alta"><i>AVISO</i><span>O contratante mudou a ficha depois da confirmação. Confira as respostas e confirme de novo.</span></div>';
    h +=
      '<div class="al-bar"><i style="width:' +
      pc +
      '%"></i></div><small>' +
      pc +
      '% preenchido · ' +
      fl.length +
      ' pendência' +
      (fl.length == 1 ? '' : 's') +
      (f.contratante_visto
        ? ' · visto em ' +
          new Date(f.contratante_visto).toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
        : ' · ainda não aberto') +
      '</small></div>';
    h +=
      '<div class="card"><b>Link do contratante</b>' +
      (f.revogada
        ? '<p class="al-p">Link revogado. Gere um novo para reabrir.</p>'
        : '<p class="al-link">' +
          E(L) +
          '</p><div class="bar"><button class="p" data-al="copiar">Copiar link</button><button data-al="zap">Enviar por WhatsApp</button></div><small>' +
          (f.pin_hash ? 'Este link pede PIN. Envie o PIN por outra mensagem.' : 'Sem PIN.') +
          ' Vale até ' +
          new Date(f.expira).toLocaleDateString('pt-BR') +
          '.</small>') +
      '<div class="bar"><button data-al="lembrar">Lembrar o contratante</button><button data-al="novolink">' +
      (f.revogada ? 'Gerar novo link' : 'Trocar o link') +
      '</button>' +
      (f.revogada ? '' : '<button data-al="revogar">Revogar link</button>') +
      '</div></div>';
    if (al.length)
      h +=
        '<div class="card"><b>Alertas</b>' +
        al
          .map(
            (a) =>
              '<div class="al-a ' +
              a.n +
              '"><i>' +
              (a.n == 'alta' ? 'ALTA' : a.n == 'media' ? 'MÉDIA' : 'INFO') +
              '</i><span>' +
              E(a.t) +
              '</span></div>'
          )
          .join('') +
        '</div>';
    const pl = AL.pendList(f.pend),
      atr = f.prazo && f.prazo < new Date().toISOString().slice(0, 10);
    if (pl.length)
      h +=
        '<div class="card"><b>Ainda não sei (' +
        pl.length +
        ')</b>' +
        (f.prazo
          ? '<p style="margin:4px 0;font-size:13px;color:' +
            (atr ? '#f87171' : 'var(--mut)') +
            '">Prazo: ' +
            AL.dataBr(f.prazo) +
            (atr ? ' (vencido)' : '') +
            '</p>'
          : '<p style="margin:4px 0;font-size:13px;color:var(--mut)">Sem prazo definido. Defina em Prazo abaixo.</p>') +
        pl
          .slice(0, 60)
          .map(
            (x) =>
              '<div class="al-a"><span class="al-p">pendente</span> <span>' +
              E(x.l) +
              '</span></div>'
          )
          .join('') +
        '</div>';
    if (fl.length)
      h +=
        '<div class="card"><details' +
        (fl.length <= 6 ? ' open' : '') +
        '><summary>Pendências (' +
        fl.length +
        ')</summary>' +
        fl
          .slice(0, 60)
          .map(
            (x) =>
              '<div class="al-a"><span>' +
              (x.pend ? '<span class="al-p">Ainda não sei</span> · ' : '') +
              E(x.l) +
              '</span></div>'
          )
          .join('') +
        '</details></div>';
    if (tl.length)
      h +=
        '<div class="card"><b>Cronograma do dia (calculado)</b><table>' +
        tl
          .map(
            (x) =>
              '<tr><td class="h">' +
              AL.hm(x.m) +
              '</td><td>' +
              E(x.t) +
              (x.q ? '<br><small style="color:var(--mut)">' + E(x.q) + '</small>' : '') +
              '</td><td>' +
              (x.z ? '<a href="tel:' + E(x.z.replace(/\D/g, '')) + '">' + E(x.z) + '</a>' : '') +
              '</td></tr>'
          )
          .join('') +
        '</table><p style="margin:8px 0 0"><small style="color:var(--mut)">Calculado a partir do horário do show e das respostas. Confira antes de enviar à equipe.</small></p></div>';
    h +=
      '<div class="card"><b>Prazo para o contratante</b><label>Preencher até<input type="date" id="al-pz" value="' +
      E(f.prazo || '') +
      '"></label><button data-al="prazo">Salvar prazo</button></div>';
    const fin = f.fin || {};
    h +=
      '<div class="card"><details><summary>Financeiro (só você vê)</summary><p style="font-size:12.5px;color:var(--mut);margin:6px 0">Este bloco nunca vai para o link do contratante nem para o cronograma.</p>' +
      AL.FIN.map(
        (c) =>
          '<label>' +
          E(c.l) +
          (c.t == 's'
            ? '<select data-fin="' +
              c.k +
              '"><option value="">—</option>' +
              c.o
                .map(
                  (o) => '<option' + (fin[c.k] == o ? ' selected' : '') + '>' + E(o) + '</option>'
                )
                .join('') +
              '</select>'
            : c.t == 'a'
              ? '<textarea data-fin="' + c.k + '" rows="2">' + E(fin[c.k] || '') + '</textarea>'
              : '<input data-fin="' +
                c.k +
                '" type="' +
                (c.t == 'd' ? 'date' : 'text') +
                '" value="' +
                E(fin[c.k] || '') +
                '">') +
          '</label>'
      ).join('') +
      '<button data-al="fin" class="p">Salvar financeiro</button></details></div>';
    h +=
      '<div class="card"><b>Respostas</b>' +
      AL.BLOCOS.map((Bl) => {
        const o = (f.resp || {})[Bl.id] || {},
          rows = Bl.c
            .map((c) => {
              if (c.t == 'rep') {
                const L = (o[c.k] || []).filter(
                  (x) => x && Object.values(x).some((v) => String(v || '').trim())
                );
                return (
                  '<dt>' +
                  E(c.l) +
                  '</dt>' +
                  (L.length
                    ? L.map(
                        (x, i) =>
                          '<dd>' +
                          (i + 1) +
                          '. ' +
                          E(
                            c.it
                              .map((s) => (x[s.k] ? s.l + ': ' + x[s.k] : ''))
                              .filter(Boolean)
                              .join(' · ')
                          ) +
                          '</dd>'
                      ).join('')
                    : '<dd class="vz">não informado</dd>')
                );
              }
              const v = o[c.k],
                p = f.pend && f.pend[Bl.id + '.' + c.k];
              return (
                '<dt>' +
                E(c.l) +
                (c.r ? ' *' : '') +
                '</dt><dd' +
                (v ? '' : ' class="vz"') +
                '>' +
                (v
                  ? E(c.t == 'd' ? AL.dataBr(v) : v)
                  : p
                    ? '<span class="al-p">ainda não sei</span>'
                    : 'não informado') +
                '</dd>'
              );
            })
            .join('');
        const cm = (f.coment || {})[Bl.id] || '';
        return (
          '<details><summary>' +
          E(Bl.t) +
          ' <small style="color:var(--mut)">' +
          AL.bpct(Bl, f.resp, f.pend) +
          '%</small></summary><dl>' +
          rows +
          '</dl><label>Comentário interno (o contratante não vê)<textarea data-cm="' +
          Bl.id +
          '" rows="2">' +
          E(cm) +
          '</textarea></label><button data-al="cm" data-b="' +
          Bl.id +
          '">Salvar comentário</button></details>'
        );
      }).join('') +
      '</div>';
    h +=
      '<div class="card"><b>Ações</b><div class="bar"><button class="p" data-al="gerar">Gerar cronograma no app</button>' +
      (f.status == 'confirmado'
        ? '<button data-al="revisao">Voltar para revisão</button>'
        : '<button data-al="confirmar">Marcar como confirmado</button>') +
      '</div>' +
      (cf == 'gerar'
        ? '<p class="al-p" style="font-size:13px">Já existe um show para esta cidade e data. Tocar de novo adiciona outro. Toque em Gerar cronograma para confirmar.</p>'
        : '') +
      '<div class="bar"><button data-al="hist">Ver histórico</button><button data-al="excluir">' +
      (cf == 'excluir' ? 'Toque de novo para excluir' : 'Excluir ficha') +
      '</button></div>' +
      (P.hist
        ? '<table>' +
          P.hist
            .map(
              (x) =>
                '<tr><td class="h">' +
                new Date(x.quando).toLocaleString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                }) +
                '</td><td>' +
                E(x.quem) +
                ' · ' +
                E(x.bloco || '') +
                ' · ' +
                E((x.resumo && AL.STATUS[x.resumo.status]) || '') +
                '</td></tr>'
            )
            .join('') +
          '</table>'
        : '') +
      '</div>';
    return h + (P.msg ? '<div class="card"><small>' + E(P.msg) + '</small></div>' : '');
  }
  async function upd(f, patch) {
    const { error } = await SB()
      .from('fichas')
      .update(Object.assign({ atualizado: new Date().toISOString() }, patch))
      .eq('id', f.id);
    if (error) {
      P.msg = 'Erro: ' + error.message;
      return false;
    }
    Object.assign(f, patch);
    return true;
  }
  function toast(t) {
    const s = document.getElementById('say') || document.querySelector('[role=status]');
    P.msg = t;
    setTimeout(() => {
      if (P.msg == t) {
        P.msg = '';
        desenha();
      }
    }, 4000);
  }
  async function clique(e) {
    const b = e.target.closest('[data-al]');
    if (!b || !b.closest('#alh')) return;
    const a = b.dataset.al,
      f = P.sel && (P.lista || []).find((x) => x.id == P.sel);
    if (a == 'novo') {
      P.novo = true;
      desenha();
      return;
    }
    if (a == 'voltar') {
      P.novo = false;
      P.sel = null;
      P.hist = null;
      P.conf = null;
      P.msg = '';
      desenha();
      return;
    }
    if (a == 'recarregar') {
      await carregar();
      desenha();
      return;
    }
    if (a == 'abrir') {
      P.sel = b.dataset.id;
      P.hist = null;
      P.conf = null;
      desenha();
      scrollTo(0, 0);
      return;
    }
    if (a == 'criar') {
      const g = (id) => document.getElementById(id).value.trim(),
        er = document.getElementById('al-e');
      if (!g('al-t')) {
        er.textContent = 'Informe o nome do evento.';
        return;
      }
      const pin = g('al-p');
      if (pin && !/^\d{4,8}$/.test(pin)) {
        er.textContent = 'O PIN precisa ter de 4 a 8 números.';
        return;
      }
      b.disabled = true;
      const tk = novoToken(),
        h = await sha(tk),
        ph = pin ? await sha(pin + tk) : null,
        ex = new Date(Date.now() + +g('al-v') * 864e5).toISOString();
      const ses = await sessao();
      const row = {
        owner: ses.user.id,
        titulo: g('al-t'),
        data: g('al-d') || null,
        cidade: g('al-c') || null,
        contratante: g('al-n') || null,
        whatsapp: g('al-w') || null,
        token: tk,
        token_hash: h,
        pin_hash: ph,
        expira: ex,
        prazo: g('al-z') || null,
        resp: {},
        pend: {},
        fin: {},
      };
      const { data, error } = await SB().from('fichas').insert([row]).select().single();
      if (error) {
        er.textContent = 'Não consegui criar: ' + error.message;
        b.disabled = false;
        return;
      }
      P.lista = [data].concat(P.lista || []);
      P.novo = false;
      P.sel = data.id;
      desenha();
      scrollTo(0, 0);
      return;
    }
    if (!f) return;
    if (a == 'copiar') {
      try {
        await navigator.clipboard.writeText(link(f));
        b.textContent = 'Link copiado';
      } catch (x) {
        b.textContent = 'Copie manualmente acima';
      }
      if (f.status == 'rascunho') await upd(f, { status: 'enviado' });
      return;
    }
    if (a == 'zap') {
      const t =
        'Olá! Segue o link da Ficha do Show de ' +
        (f.titulo || '') +
        '. Leva uns minutos, salva sozinho e você pode voltar depois' +
        (f.prazo ? '. Preencha até ' + AL.dataBr(f.prazo) : '') +
        ': ' +
        link(f) +
        (f.pin_hash ? '\n(o PIN eu mando em outra mensagem)' : '');
      window.open(
        'https://wa.me/' + zapNum(f.whatsapp) + '?text=' + encodeURIComponent(t),
        '_blank',
        'noopener'
      );
      if (f.status == 'rascunho') {
        await upd(f, { status: 'enviado' });
        desenha();
      }
      return;
    }
    if (a == 'lembrar') {
      const n = AL.faltas(f.resp, f.pend).length,
        t =
          'Oi! Passando para lembrar da Ficha do Show de ' +
          (f.titulo || '') +
          (n ? ' (faltam ' + n + ' informações)' : '') +
          '. Link: ' +
          link(f);
      window.open(
        'https://wa.me/' + zapNum(f.whatsapp) + '?text=' + encodeURIComponent(t),
        '_blank',
        'noopener'
      );
      return;
    }
    if (a == 'prazo') {
      const v = document.getElementById('al-pz').value || null;
      if (await upd(f, { prazo: v })) {
        P.msg = 'Prazo salvo.';
        desenha();
      }
      return;
    }
    if (a == 'fin') {
      const o = {};
      document.querySelectorAll('#alh [data-fin]').forEach((i) => {
        if (i.value.trim()) o[i.dataset.fin] = i.value.trim();
      });
      if (await upd(f, { fin: o })) b.textContent = 'Financeiro salvo';
      return;
    }
    if (a == 'revogar') {
      if (await upd(f, { revogada: true })) desenha();
      return;
    }
    if (a == 'novolink') {
      const tk = novoToken();
      const h = await sha(tk);
      const ph = f.pin_hash ? null : null;
      if (
        await upd(f, {
          token: tk,
          token_hash: h,
          pin_hash: ph,
          revogada: false,
          tentativas: 0,
          bloqueio_ate: null,
          expira: new Date(Date.now() + 90 * 864e5).toISOString(),
        })
      ) {
        P.msg = 'Link novo gerado. O PIN anterior foi removido.';
        desenha();
      }
      return;
    }
    if (a == 'confirmar') {
      if (await upd(f, { status: 'confirmado' })) desenha();
      return;
    }
    if (a == 'revisao') {
      if (await upd(f, { status: 'revisao' })) desenha();
      return;
    }
    if (a == 'cm') {
      const ta = document.querySelector('[data-cm="' + b.dataset.b + '"]'),
        c = Object.assign({}, f.coment || {});
      c[b.dataset.b] = ta.value;
      if (await upd(f, { coment: c })) b.textContent = 'Comentário salvo';
      return;
    }
    if (a == 'hist') {
      const { data } = await SB()
        .from('ficha_hist')
        .select('*')
        .eq('ficha', f.id)
        .order('quando', { ascending: false })
        .limit(20);
      P.hist = data || [];
      desenha();
      return;
    }
    if (a == 'excluir') {
      if (P.conf != 'excluir') {
        P.conf = 'excluir';
        desenha();
        return;
      }
      const { error } = await SB().from('fichas').delete().eq('id', f.id);
      if (!error) {
        P.lista = P.lista.filter((x) => x.id != f.id);
        P.sel = null;
        P.conf = null;
      } else P.msg = 'Erro: ' + error.message;
      desenha();
      return;
    }
    if (a == 'gerar') {
      const o = AL.show(f.resp);
      if (!o.data && !o.cidade && !o.show) {
        P.msg = 'Ainda não há dados suficientes para gerar o cronograma.';
        desenha();
        return;
      }
      const ja = D.shows.some((s) => s.data == o.data && s.cidade == o.cidade);
      if (ja && P.conf != 'gerar') {
        P.conf = 'gerar';
        desenha();
        return;
      }
      P.conf = null;
      if (typeof limite == 'function' && limite()) return;
      D.shows.push(o);
      save();
      all();
      tab('visual');
      return;
    }
  }
  document.addEventListener('click', clique);
  window.alMostra = mostra;
})();
