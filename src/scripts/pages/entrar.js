const SUPABASE_URL = 'https://bzjejlacpidygsbitlrz.supabase.co';
const SUPABASE_KEY = 'sb_publishable__x-uAXezw8-M-a38mP2oNw__Hkw-msh';
const $ = (s) => document.querySelector(s),
  ok = !/COLE_AQUI/.test(SUPABASE_URL + SUPABASE_KEY);
let sb = null;
try {
  if (ok && window.supabase) sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
} catch (e) {}
const av = $('#aviso');
if (!sb) {
  av.className = 'msg a';
  av.textContent = ok
    ? 'Não consegui conectar ao servidor. Recarregue a página.'
    : 'O login está sendo preparado e abre em breve.';
}
const msg = (t, c) => {
  const e = $('#erro');
  e.className = 'msg ' + c;
  e.textContent = t;
};
const dBr = (x) => new Date(x).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
let REC = /type=recovery/.test(location.hash);
// No app de loja a origem é local (https://localhost); os links de e-mail precisam apontar para o site.
const limpa = () =>
  window.PNE_NATIVE ? window.PNE_NATIVE.site + 'entrar.html' : location.origin + location.pathname;
async function mostra() {
  if (REC) return;
  const {
    data: { session },
  } = await sb.auth.getSession();
  $('#nova').hidden = true;
  if (!session) {
    if (!$('#rec').hidden) return;
    $('#login').hidden = false;
    $('#conta').hidden = true;
    return;
  }
  const { data: p } = await sb
    .from('perfis')
    .select('nome,teste_ate,plano_ate')
    .eq('id', session.user.id)
    .maybeSingle();
  $('#login').hidden = true;
  $('#conta').hidden = false;
  $('#nome').textContent = (p && p.nome) || session.user.email;
  const n = Date.now();
  let t = 'Conta ativa.';
  if (p && p.plano_ate && Date.parse(p.plano_ate) > n)
    t = 'Plano ativo até ' + dBr(p.plano_ate) + '.';
  else if (p && p.teste_ate && Date.parse(p.teste_ate) > n)
    t = 'Teste grátis até ' + dBr(p.teste_ate) + '.';
  else t = 'Sem plano ativo. O app abre só para visualizar.';
  $('#situ').textContent = t;
}
if (sb) {
  if (/error_code=otp_expired|error_description=/.test(location.hash)) {
    history.replaceState(null, '', limpa());
    msg('O link venceu ou já foi usado. Toque em Esqueci a senha para receber outro.', 'e');
  }
  sb.auth.onAuthStateChange((e) => {
    if (e === 'PASSWORD_RECOVERY') {
      REC = true;
      $('#login').hidden = true;
      $('#conta').hidden = true;
      $('#nova').hidden = false;
    }
  });
  if (REC) {
    $('#login').hidden = true;
    $('#nova').hidden = false;
  }
  if (location.hash === '#recuperar' && !REC) {
    $('#login').hidden = true;
    $('#rec').hidden = false;
  }
  mostra();
  const limpo = () => $('#email').value.trim().toLowerCase();
  const falha = (m) =>
    /rate|too many|seconds/i.test(m)
      ? 'Muitas tentativas. Espere alguns minutos e tente de novo.'
      : /fetch|network|failed/i.test(m)
        ? 'Sem conexão com o servidor. Confira a internet e tente de novo.'
        : null;
  $('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const em = limpo(),
      se = $('#senha').value;
    $('#reenv').hidden = true;
    if (!em || !se) return msg('Preencha e-mail e senha.', 'e');
    $('#ok').disabled = true;
    const { error } = await sb.auth.signInWithPassword({ email: em, password: se });
    $('#ok').disabled = false;
    if (error) {
      if (/confirm/i.test(error.message)) {
        $('#reenv').hidden = false;
        return msg(
          'Confirme o e-mail primeiro. Veja a caixa de entrada e o spam, ou peça um novo e-mail abaixo.',
          'e'
        );
      }
      return msg(
        falha(error.message) ||
          (/invalid/i.test(error.message)
            ? 'E-mail ou senha incorretos. Use o olho para conferir a senha.'
            : 'Não foi possível entrar: ' + error.message),
        'e'
      );
    }
    msg('', '');
    mostra();
  });
  $('#reenv').addEventListener('click', async () => {
    const em = limpo();
    if (!em) return msg('Digite o e-mail.', 'e');
    const { error } = await sb.auth.resend({
      type: 'signup',
      email: em,
      options: { emailRedirectTo: limpa() },
    });
    msg(
      error
        ? falha(error.message) || 'Não foi possível reenviar agora.'
        : 'Enviamos de novo o e-mail de confirmação. Veja também o spam.',
      error ? 'e' : 'o'
    );
  });
  $('#esq').addEventListener('click', () => {
    $('#remail').value = $('#email').value.trim();
    msg('', '');
    $('#erro3').className = 'msg';
    $('#login').hidden = true;
    $('#rec').hidden = false;
    history.replaceState(null, '', limpa() + '#recuperar');
    $('#remail').focus();
  });
  $('#rvolta').addEventListener('click', () => {
    $('#rec').hidden = true;
    $('#login').hidden = false;
    history.replaceState(null, '', limpa());
  });
  $('#fr').addEventListener('submit', async (e) => {
    e.preventDefault();
    const em = $('#remail').value.trim().toLowerCase(),
      er = $('#erro3'),
      t = (x, c) => {
        er.className = 'msg ' + c;
        er.textContent = x;
      };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return t('Digite um e-mail válido.', 'e');
    $('#rbtn').disabled = true;
    t('Enviando…', 'a');
    const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: limpa() });
    $('#rbtn').disabled = false;
    t(
      error
        ? falha(error.message) || 'Não foi possível enviar agora. Tente de novo em alguns minutos.'
        : 'Pronto! Se existir uma conta com ' +
            em +
            ', enviamos um e-mail com o link para criar a nova senha. Abra o e-mail (veja também o spam) e toque no link.',
      error ? 'e' : 'o'
    );
  });
  $('#fn').addEventListener('submit', async (e) => {
    e.preventDefault();
    const a = $('#ns1').value,
      b = $('#ns2').value,
      er = $('#erro2'),
      t = (x, c) => {
        er.className = 'msg ' + c;
        er.textContent = x;
      };
    if (a.length < 8) return t('A senha precisa ter pelo menos 8 caracteres.', 'e');
    if (a !== b) return t('As duas senhas são diferentes.', 'e');
    $('#nsb').disabled = true;
    const { error } = await sb.auth.updateUser({ password: a });
    $('#nsb').disabled = false;
    if (error)
      return t(
        falha(error.message) ||
          (/different|same/i.test(error.message)
            ? 'A nova senha precisa ser diferente da antiga.'
            : 'Não foi possível salvar a senha: ' + error.message),
        'e'
      );
    REC = false;
    history.replaceState(null, '', limpa());
    t('', '');
    msg('Senha alterada. Você já está dentro.', 'o');
    mostra();
  });
  $('#sair').addEventListener('click', async () => {
    await sb.auth.signOut();
    mostra();
  });
}
let ev = null;
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  ev = e;
});
$('#inst').addEventListener('click', () => {
  if (ev) {
    ev.prompt();
    return;
  }
  $('#dica').textContent = /iphone|ipad/i.test(navigator.userAgent)
    ? 'No iPhone: toque em Compartilhar e depois em Adicionar à Tela de Início.'
    : 'No Android: abra o menu do Chrome (três pontinhos) e toque em Instalar app.';
});

(function () {
  var st = document.createElement('style');
  st.textContent =
    '.pw{position:relative;margin-top:5px}.pw input{margin-top:0!important;padding-right:50px!important}.pw .eye{position:absolute!important;right:0;top:0;height:100%;width:48px!important;margin:0!important;padding:0!important;background:transparent!important;color:var(--mut)!important;border:0!important;display:flex!important;align-items:center;justify-content:center;border-radius:12px}.pw .eye svg{width:22px;height:22px}';
  document.head.appendChild(st);
  var A =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    F =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 19C5 19 1 12 1 12a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>';
  window.pneOlho = function (i) {
    if (!i || i.parentNode.className === 'pw') return;
    var w = document.createElement('div');
    w.className = 'pw';
    i.parentNode.insertBefore(w, i);
    w.appendChild(i);
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'eye';
    b.setAttribute('aria-label', 'Mostrar senha');
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = A;
    b.onclick = function () {
      var v = i.type === 'password';
      i.type = v ? 'text' : 'password';
      b.innerHTML = v ? F : A;
      b.setAttribute('aria-label', v ? 'Ocultar senha' : 'Mostrar senha');
      b.setAttribute('aria-pressed', v ? 'true' : 'false');
    };
    w.appendChild(b);
  };
  document.querySelectorAll('input[type=password]').forEach(window.pneOlho);
})();
