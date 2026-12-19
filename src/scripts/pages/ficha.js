(function () {
  'use strict';
  const URL_ = 'https://bzjejlacpidygsbitlrz.supabase.co',
    KEY = 'sb_publishable__x-uAXezw8-M-a38mP2oNw__Hkw-msh',
    B = AL_BLOCOS,
    $ = (s) => document.querySelector(s),
    app = $('#app');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const S = { resp: {}, pend: {}, bi: 0, meta: {}, status: '', token: '', pin: '' };
  let timer = 0,
    sending = false,
    dirty = new Set();
  const tok = () => {
    const m = /[#&]t=([A-Za-z0-9_-]{20,200})/.exec(location.hash);
    return m ? m[1] : '';
  };
  async function rpc(fn, body) {
    const r = await fetch(URL_ + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error('http ' + r.status);
    return r.json();
  }
  function tela(h) {
    app.innerHTML = h;
  }
  function erro(t, s) {
    tela('<div class="c"><h1>' + esc(t) + '</h1><p class="sub">' + esc(s) + '</p></div>');
  }
  async function abrir() {
    S.token = tok();
    if (!S.token) return erro('Link incompleto', 'Peça ao produtor para enviar o link de novo.');
    try {
      S.pin = sessionStorage.getItem('pin') || '';
    } catch (e) {}
    let j;
    try {
      j = await rpc('ficha_ler', { p_token: S.token, p_pin: S.pin || null });
    } catch (e) {
      return erro('Sem conexão', 'Confira a internet e abra o link de novo.');
    }
    if (j.erro == 'invalido')
      return erro('Link inválido ou vencido', 'Peça ao produtor um novo link.');
    if (j.erro == 'bloqueado')
      return erro('Muitas tentativas', 'Aguarde 15 minutos e tente de novo.');
    if (j.erro == 'pin') return pedePin(!!S.pin);
    S.meta = j;
    S.resp = j.resp || {};
    S.pend = j.pend || {};
    S.status = j.status;
    try {
      const b = +sessionStorage.getItem('bi:' + S.token.slice(0, 8));
      if (b >= 0 && b <= B.length) S.bi = b;
    } catch (e) {}
    render();
  }
  function pedePin(errado) {
    tela(
      '<div class="c card"><h1>Ficha do Show</h1><p class="sub">Digite o PIN que o produtor enviou.</p>' +
        (errado ? '<p class="req">PIN incorreto.</p>' : '') +
        '<input id="pin" inputmode="numeric" autocomplete="one-time-code" maxlength="12" aria-label="PIN" style="text-align:center;font-size:22px;letter-spacing:.3em"><p><button class="btn p" id="okp" style="width:100%">Entrar</button></p></div>'
    );
    $('#okp').onclick = () => {
      try {
        sessionStorage.setItem('pin', $('#pin').value.trim());
      } catch (e) {}
      abrir();
    };
  }
  function valor(b, c, i, s) {
    const o = S.resp[b] || {};
    if (i == null) return o[c];
    const L = o[c] || [];
    return (L[i] || {})[s];
  }
  function pk(b, c, i, s) {
    return i == null ? b + '.' + c : b + '.' + c + '.' + i + '.' + s;
  }
  function campo(Bl, c, i, s) {
    const k = pk(Bl.id, c.k, i, s && s.k),
      sp = s || c;
    const v = valor(Bl.id, c.k, i, s && s.k),
      p = !!S.pend[k];
    const id = 'f_' + Bl.id + '_' + c.k + (i == null ? '' : '_' + i + '_' + s.k),
      d =
        'data-b="' +
        Bl.id +
        '" data-k="' +
        c.k +
        '"' +
        (i == null ? '' : ' data-i="' + i + '" data-s="' + s.k + '"');
    let inp;
    const val = esc(v ?? '');
    const ph = p
        ? 'Pendente: responder até ' + (dm(S.meta.prazo) || 'o prazo combinado')
        : sp.ph || '',
      pc = p ? ' class="pn"' : '';
    if (sp.t == 'a')
      inp =
        '<textarea id="' +
        id +
        '" ' +
        d +
        ' placeholder="' +
        esc(ph) +
        '"' +
        (p ? ' disabled' : '') +
        pc +
        '>' +
        val +
        '</textarea>';
    else if (sp.t == 's')
      inp =
        '<select id="' +
        id +
        '" ' +
        d +
        (p ? ' disabled' : '') +
        pc +
        '><option value="">' +
        (p ? esc(ph) : 'Selecione') +
        '</option>' +
        sp.o
          .map((o) => '<option' + (o == v ? ' selected' : '') + '>' + esc(o) + '</option>')
          .join('') +
        '</select>';
    else {
      const ty =
        { t: 'text', tel: 'tel', h: 'time', d: 'date', n: 'text', u: 'url', e: 'email' }[sp.t] ||
        'text';
      inp =
        '<input id="' +
        id +
        '" ' +
        d +
        ' type="' +
        ty +
        '"' +
        (sp.t == 'n' ? ' inputmode="numeric"' : '') +
        (sp.t == 'tel' ? ' inputmode="tel" autocomplete="off"' : '') +
        (ph || sp.t == 'tel'
          ? ' placeholder="' + esc(p || sp.t != 'tel' ? ph : '(00) 00000-0000') + '"'
          : '') +
        (sp.t == 'e' ? ' autocapitalize="off"' : '') +
        ' value="' +
        val +
        '"' +
        (p ? ' disabled' : '') +
        pc +
        '>';
    }
    return (
      '<div><label for="' +
      id +
      '">' +
      esc(sp.l) +
      (sp.r ? ' <span class="req" title="Obrigatório">*</span>' : '') +
      '</label>' +
      inp +
      '<button type="button" class="pend' +
      (p ? ' on' : '') +
      '" data-pend="' +
      k +
      '">' +
      (p ? 'Responder agora' : 'Ainda não sei') +
      '</button></div>'
    );
  }
  function bloco() {
    const Bl = B[S.bi];
    let h = '<div class="card"><h2>' + esc(Bl.t) + '</h2><p class="sub">' + esc(Bl.i) + '</p>';
    Bl.c.forEach((c) => {
      if (c.t == 'rep') {
        const L = (S.resp[Bl.id] || {})[c.k] || [],
          n = Math.max(L.length, c.min || 0);
        h +=
          '<div class="lab">' +
          esc(c.l) +
          (c.min || 0 ? ' <span class="req">*</span>' : '') +
          '</div>';
        for (let i = 0; i < n; i++) {
          h +=
            '<div class="rep"><h3><span>' +
            esc(c.n || 'Item') +
            ' ' +
            (i + 1) +
            '</span>' +
            (n > (c.min || 0)
              ? '<button type="button" class="btn s ghost" data-del="' +
                c.k +
                '" data-i="' +
                i +
                '">Remover</button>'
              : '') +
            '</h3>' +
            c.it.map((s) => campo(Bl, c, i, s)).join('') +
            '</div>';
        }
        h +=
          '<button type="button" class="btn" data-add="' +
          c.k +
          '">+ ' +
          esc(c.add || 'Adicionar') +
          '</button>';
      } else h += campo(Bl, c);
    });
    return h + '</div>';
  }
  function revisao() {
    const f = AL.faltas(S.resp, S.pend),
      ob = f.filter((x) => !x.pend),
      pe = AL.pendList(S.pend),
      pz = dm(S.meta.prazo);
    return (
      '<div class="card"><h2>Revisão e envio</h2><p class="sub">Confira antes de enviar. Você pode voltar e editar quando quiser.</p>' +
      (ob.length
        ? '<div class="banner w"><b>Falta informar (' +
          ob.length +
          ')</b><ul class="f">' +
          ob
            .slice(0, 25)
            .map((x) => '<li>' + esc(x.l) + '</li>')
            .join('') +
          '</ul></div>'
        : '<div class="banner ok">Todos os campos obrigatórios estão preenchidos.</div>') +
      (pe.length
        ? '<div class="banner"><b>Ainda não sei (' +
          pe.length +
          ')</b><ul class="f">' +
          pe
            .slice(0, 30)
            .map((x) => '<li>' + esc(x.l) + '</li>')
            .join('') +
          '</ul><span class="sub">Ficam como pendência' +
          (pz ? ' até ' + pz : '') +
          '. Você pode enviar assim e completar depois, pelo mesmo link.</span></div>'
        : '') +
      '<p><button class="btn p" id="env" style="width:100%;background:#166534;border-color:#166534">' +
      (S.status == 'revisao' ? 'Enviar ficha de novo' : 'Enviar ficha') +
      '</button></p></div>'
    );
  }
  function dm(d) {
    const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d || '');
    return m ? m[3] + '/' + m[2] : '';
  }
  function cabeca() {
    const pc = AL.pct(S.resp, S.pend),
      pz = dm(S.meta.prazo);
    return (
      '<header class="top"><div class="eyebrow">Ficha do Show</div><h1>' +
      esc(S.meta.titulo || 'Seu show') +
      '</h1><div class="sub">' +
      esc([S.meta.cidade, dm(S.meta.data)].filter(Boolean).join(', ')) +
      (pz ? ' · Preencha até ' + pz + '. ' : ' · ') +
      'Salvamos tudo sozinhos.</div><div class="st"><span>' +
      (S.bi < B.length ? 'Etapa ' + (S.bi + 1) + ' de ' + B.length : 'Revisão') +
      '</span><select id="ir" aria-label="Ir para a etapa">' +
      B.map(
        (b, i) =>
          '<option value="' +
          i +
          '"' +
          (i == S.bi ? ' selected' : '') +
          '>' +
          (i + 1) +
          '. ' +
          esc(b.t) +
          (AL.bpct(b, S.resp, S.pend) == 100 ? ' ✓' : '') +
          '</option>'
      ).join('') +
      '<option value="' +
      B.length +
      '"' +
      (S.bi == B.length ? ' selected' : '') +
      '>Revisão e envio</option></select></div><div class="prog"><i style="width:' +
      pc +
      '%"></i></div><div class="pct"><span>' +
      pc +
      '% preenchido</span><span id="salvo">Salvo</span></div></header>'
    );
  }
  function enviada() {
    tela(
      '<div class="done"><div class="eyebrow sub">FICHA DO SHOW</div><h2>Ficha enviada</h2><p>O produtor recebeu suas respostas. Os campos marcados com "Ainda não sei" ficam como pendência' +
        (dm(S.meta.prazo) ? ' até ' + dm(S.meta.prazo) : '') +
        ', e você pode voltar ao mesmo link para completar.</p><button class="btn" id="reab">Revisar respostas</button></div>'
    );
    $('#reab').onclick = () => {
      S.fim = false;
      S.bi = 0;
      render();
    };
  }
  function render() {
    if (S.fim) return enviada();
    let h = cabeca() + '<div id="corpo">';
    if (S.status == 'confirmado' || S.status == 'alterado')
      h +=
        '<div class="banner ok">' +
        (S.status == 'alterado'
          ? 'Você alterou a ficha depois da confirmação. O produtor foi avisado.'
          : 'Ficha confirmada pelo produtor. Se mudar algo, ele será avisado.') +
        '</div>';
    else if (S.status == 'revisao')
      h +=
        '<div class="banner ok">Enviada ao produtor. Se lembrar de algo, edite e envie de novo.</div>';
    h +=
      (S.bi < B.length ? bloco() : revisao()) +
      '<p class="lgpd">Ao informar nomes e telefones de outras pessoas, você confirma que está autorizado a compartilhar esses dados. Eles são usados só para organizar este show.</p></div>';
    h +=
      '<div class="nav"><div>' +
      (S.bi > 0 ? '<button class="btn" id="ant">Voltar</button>' : '') +
      (S.bi < B.length
        ? '<button class="btn p" id="prox">' +
          (S.bi == B.length - 1 ? 'Revisar e enviar' : 'Próximo') +
          '</button>'
        : '') +
      '</div></div>';
    tela(h);
    const a = $('#ant'),
      p = $('#prox');
    if (a) a.onclick = () => ir_(S.bi - 1);
    if (p) p.onclick = () => ir_(S.bi + 1);
    const e = $('#env');
    if (e) e.onclick = enviar;
    const ir = $('#ir');
    if (ir) ir.onchange = () => ir_(+ir.value);
  }
  async function ir_(i) {
    await salvar();
    S.bi = Math.max(0, Math.min(B.length, i));
    try {
      sessionStorage.setItem('bi:' + S.token.slice(0, 8), S.bi);
    } catch (e) {}
    render();
    scrollTo(0, 0);
  }
  function marca(t) {
    const s = $('#salvo');
    if (s) s.textContent = t;
  }
  function dadosBloco(id) {
    return S.resp[id] || {};
  }
  function pendBloco(id) {
    const o = {};
    Object.keys(S.pend).forEach((k) => {
      if (k.indexOf(id + '.') == 0) o[k] = true;
    });
    return o;
  }
  async function salvar(enviar) {
    clearTimeout(timer);
    const ids = [...dirty];
    if (enviar && S.bi < B.length && !ids.includes(B[S.bi].id)) ids.push(B[S.bi].id);
    if (!ids.length && !enviar) return true;
    if (enviar && !ids.length) ids.push(B[B.length - 1].id);
    marca('Salvando…');
    for (const id of ids) {
      try {
        const j = await rpc('ficha_salvar', {
          p_token: S.token,
          p_pin: S.pin || null,
          p_bloco: id,
          p_dados: dadosBloco(id),
          p_pend: pendBloco(id),
          p_enviar: !!enviar,
        });
        if (j.erro) {
          marca('Não salvou');
          if (j.erro == 'invalido')
            erro('Link inválido ou vencido', 'Peça ao produtor um novo link.');
          return false;
        }
        S.status = j.status;
        dirty.delete(id);
      } catch (e) {
        marca('Sem conexão. Vou tentar de novo.');
        timer = setTimeout(() => salvar(), 5000);
        return false;
      }
    }
    marca(
      'Salvo às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    );
    return true;
  }
  function agenda() {
    marca('Alterado…');
    clearTimeout(timer);
    timer = setTimeout(() => salvar(), 900);
  }
  async function enviar() {
    const b = $('#env');
    b.disabled = true;
    b.textContent = 'Enviando…';
    const ok = await salvar(true);
    if (ok) {
      S.status = 'revisao';
      S.fim = true;
      render();
      scrollTo(0, 0);
    } else {
      b.disabled = false;
      b.textContent = 'Tentar de novo';
    }
  }
  function setv(b, k, i, s, v) {
    const o = S.resp[b] || (S.resp[b] = {});
    if (i == null) o[k] = v;
    else {
      const L = o[k] || (o[k] = []);
      while (L.length <= i) L.push({});
      L[i][s] = v;
    }
  }
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (!t.dataset || !t.dataset.b) return;
    let v = t.value;
    const Bl = B.find((x) => x.id == t.dataset.b),
      c = Bl.c.find((x) => x.k == t.dataset.k),
      sp = t.dataset.s ? c.it.find((x) => x.k == t.dataset.s) : c;
    if (sp.t == 'tel') {
      v = AL.tel(v);
      t.value = v;
    }
    if (sp.t == 'n') {
      v = v.replace(/\D/g, '');
      t.value = v;
    }
    const i = t.dataset.i == null ? null : +t.dataset.i;
    setv(t.dataset.b, t.dataset.k, i, t.dataset.s, v);
    const k = pk(t.dataset.b, t.dataset.k, i, t.dataset.s);
    if (v && S.pend[k]) {
      delete S.pend[k];
      const bt = t.parentNode.querySelector('.pend');
      if (bt) {
        bt.classList.remove('on');
        bt.textContent = 'Ainda não sei';
      }
    }
    dirty.add(t.dataset.b);
    agenda();
    const pc = AL.pct(S.resp, S.pend);
    const bar = $('.prog i'),
      tx = $('.pct span');
    if (bar) bar.style.width = pc + '%';
    if (tx) tx.textContent = pc + '% preenchido';
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.tagName == 'SELECT' && t.dataset.b) {
      t.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  document.addEventListener('click', (e) => {
    const p = e.target.closest('[data-pend]');
    if (p) {
      const k = p.dataset.pend,
        b = k.split('.')[0];
      if (S.pend[k]) delete S.pend[k];
      else {
        S.pend[k] = { desde: new Date().toISOString().slice(0, 10) };
        const a = k.split('.');
        if (a.length == 2) setv(a[0], a[1], null, null, '');
        else setv(a[0], a[1], +a[2], a[3], '');
      }
      dirty.add(b);
      agenda();
      render();
      return;
    }
    const ad = e.target.closest('[data-add]');
    if (ad) {
      const Bl = B[S.bi],
        o = S.resp[Bl.id] || (S.resp[Bl.id] = {}),
        L = o[ad.dataset.add] || (o[ad.dataset.add] = []),
        c = Bl.c.find((x) => x.k == ad.dataset.add);
      while (L.length < (c.min || 0)) L.push({});
      L.push({});
      dirty.add(Bl.id);
      agenda();
      render();
      return;
    }
    const dl = e.target.closest('[data-del]');
    if (dl) {
      const Bl = B[S.bi],
        L = (S.resp[Bl.id] || {})[dl.dataset.del] || [];
      L.splice(+dl.dataset.i, 1);
      Object.keys(S.pend).forEach((k) => {
        if (k.indexOf(Bl.id + '.' + dl.dataset.del + '.') == 0) delete S.pend[k];
      });
      dirty.add(Bl.id);
      agenda();
      render();
    }
  });
  addEventListener('pagehide', () => {
    if (dirty.size) salvar();
  });
  abrir();
})();
