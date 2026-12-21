/* Preencha estes dois valores com os do seu projeto (Supabase > Project Settings > API). Use só a chave "anon public". NUNCA a "service_role". */
const SUPABASE_URL = 'https://bzjejlacpidygsbitlrz.supabase.co';
const SUPABASE_KEY = 'sb_publishable__x-uAXezw8-M-a38mP2oNw__Hkw-msh';
const WHATSAPP = '5575981122376';
/* Verificação de humano (Cloudflare Turnstile, grátis): cole aqui a Site key. Vazio = desligado. */
const TURNSTILE_SITEKEY = '';
const $ = (s) => document.querySelector(s),
  pronto = !/COLE_AQUI/.test(SUPABASE_URL + SUPABASE_KEY);
let sb = null;
try {
  if (pronto && window.supabase) sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
} catch (e) {}
const av = $('#aviso');
if (!sb) {
  av.className = 'msg a';
  av.textContent = pronto
    ? 'Não consegui conectar ao servidor. Recarregue a página.'
    : 'O cadastro está sendo preparado e abre em breve. Fale com a gente no WhatsApp para pedir o teste.';
}
const cpfOk = (d) => {
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  for (let t = 9; t < 11; t++) {
    let s = 0;
    for (let i = 0; i < t; i++) s += +d[i] * (t + 1 - i);
    if (((s * 10) % 11) % 10 !== +d[t]) return false;
  }
  return true;
};
const cnpjOk = (d) => {
  if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
  const c = (n) => {
    let s = 0,
      p = n - 7;
    for (let i = 0; i < n; i++) {
      s += +d[i] * p--;
      if (p < 2) p = 9;
    }
    const r = s % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return c(12) === +d[12] && c(13) === +d[13];
};
window.__v = { cpfOk, cnpjOk };
const so = (v) => String(v || '').replace(/\D/g, '');
$('#cep').addEventListener('input', (e) => {
  let d = so(e.target.value).slice(0, 8);
  e.target.value = d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d;
  if (d.length == 8) achar(d);
});
async function achar(d) {
  try {
    const r = await fetch('https://viacep.com.br/ws/' + d + '/json/');
    const j = await r.json();
    if (j && !j.erro) {
      const set = (i, v) => {
        if (v && !$(i).value) $(i).value = v;
      };
      set('#rua', j.logradouro);
      set('#bairro', j.bairro);
      set('#cidade', j.localidade);
      set('#uf', j.uf);
    }
  } catch (e) {}
}
const mask = () => {
  const pj = $('#tipo').value === 'PJ';
  let d = so($('#doc').value).slice(0, pj ? 14 : 11),
    o = d;
  if (!pj) {
    o = d
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  } else {
    o = d
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1/$2')
      .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
  }
  $('#doc').value = o;
};
$('#doc').addEventListener('input', mask);
$('#tipo').addEventListener('change', () => {
  const pj = $('#tipo').value === 'PJ';
  $('#doclbl').textContent = pj ? 'CNPJ' : 'CPF';
  $('#razw').hidden = !pj;
  $('#doc').value = '';
});
let tsToken = '';
if (TURNSTILE_SITEKEY) {
  const sc = document.createElement('script');
  sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  sc.async = true;
  sc.onload = () =>
    window.turnstile.render('#ts', {
      sitekey: TURNSTILE_SITEKEY,
      callback: (t) => (tsToken = t),
      'expired-callback': () => (tsToken = ''),
    });
  document.head.appendChild(sc);
}
$('#funcao').addEventListener('change', (e) => {
  $('#outraw').hidden = e.target.value !== 'Outra';
});
function erro(t) {
  const e = $('#erro');
  e.className = 'msg e';
  e.textContent = t;
  e.scrollIntoView({ block: 'center' });
}
$('#f').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  $('#erro').className = 'msg';
  const v = (k) => $('#' + k).value.trim();
  if (!sb) return erro('O cadastro ainda não está disponível. Fale com a gente no WhatsApp.');
  {
    const d = so(v('doc')),
      pj = $('#tipo').value === 'PJ';
    if (pj ? !cnpjOk(d) : !cpfOk(d)) return erro(pj ? 'Confira o CNPJ.' : 'Confira o CPF.');
    if (pj && v('razao').length < 3) return erro('Digite a razão social.');
  }
  if (TURNSTILE_SITEKEY && !tsToken) return erro('Confirme que você é uma pessoa.');
  if (v('nome').split(/\s+/).length < 2) return erro('Digite o nome completo.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) return erro('Confira o e-mail.');
  if ($('#senha').value.length < 8) return erro('A senha precisa ter pelo menos 8 caracteres.');
  if ($('#senha').value !== $('#senha2').value) return erro('As duas senhas são diferentes.');
  if (so(v('whatsapp')).length < 10) return erro('Confira o WhatsApp com DDD.');
  if (so(v('cep')).length !== 8) return erro('Confira o CEP.');
  for (const [k, n] of [
    ['rua', 'a rua'],
    ['numero', 'o número'],
    ['bairro', 'o bairro'],
    ['cidade', 'a cidade'],
    ['artista', 'o artista ou banda'],
  ])
    if (!v(k)) return erro('Preencha ' + n + '.');
  if (!/^[A-Za-z]{2}$/.test(v('uf'))) return erro('Confira a UF (2 letras).');
  let fn = v('funcao');
  if (!fn) return erro('Escolha a sua função.');
  if (fn === 'Outra') {
    fn = v('outra');
    if (!fn) return erro('Escreva a sua função.');
  }
  if (!$('#aceite').checked) return erro('Marque o aceite dos termos.');
  const b = $('#enviar');
  b.disabled = true;
  b.textContent = 'Criando…';
  const dados = {
    tipo: $('#tipo').value,
    documento: so(v('doc')),
    razao_social: $('#tipo').value === 'PJ' ? v('razao') : '',
    nome: v('nome'),
    whatsapp: so(v('whatsapp')),
    cep: so(v('cep')),
    rua: v('rua'),
    numero: v('numero'),
    complemento: v('complemento'),
    bairro: v('bairro'),
    cidade: v('cidade'),
    uf: v('uf').toUpperCase(),
    artista: v('artista'),
    funcao: fn,
    aceite_em: new Date().toISOString(),
    aceita_novidades: $('#novid').checked ? 'true' : 'false',
  };
  try {
    const { data, error } = await sb.auth.signUp({
      email: v('email'),
      password: $('#senha').value,
      options: {
        data: dados,
        captchaToken: tsToken || undefined,
        emailRedirectTo: window.PNE_NATIVE
          ? window.PNE_NATIVE.site + 'entrar.html'
          : location.origin + location.pathname.replace(/[^/]*$/, '') + 'entrar.html',
      },
    });
    if (error) {
      b.disabled = false;
      b.textContent = 'Criar conta e começar o teste';
      return erro(
        /registered|already/i.test(error.message)
          ? 'Este e-mail já tem conta. Use Entrar.'
          : 'Não foi possível criar a conta: ' + error.message
      );
    }
    $('#f').hidden = true;
    const p = $('#pronto');
    if (data && data.session) {
      // confirmação de e-mail desligada no Supabase: já entra direto no app
      p.className = 'msg o';
      p.innerHTML = '<b>Conta criada!</b><br>Abrindo o app…';
      setTimeout(() => location.replace('app.html'), 600);
      return;
    }
    p.className = 'msg o';
    p.innerHTML =
      '<b>Conta criada!</b><br>Enviamos um e-mail para <b></b>. Abra e toque no link para confirmar. Depois entre com o seu e-mail e senha: o teste de 48 horas já fica ativo na sua conta.<br><br><a href="entrar.html">Entrar</a>';
    p.querySelector('b:nth-of-type(2)').textContent = v('email');
  } catch (e) {
    b.disabled = false;
    b.textContent = 'Criar conta e começar o teste';
    erro('Sem conexão com o servidor. Tente de novo.');
  }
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
