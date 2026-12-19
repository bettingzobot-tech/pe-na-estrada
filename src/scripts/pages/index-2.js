(function () {
  var WA = '5575981122376';
  var K = [
    {
      q: 'Como funciona o teste grátis?',
      cta: 1,
      k: ['teste', 'gratis', 'gratuito', 'experimentar', '48'],
      a: 'O teste grátis dura 48 horas e começa na hora em que você faz o cadastro. Toque em Solicitar teste grátis, preencha os dados, confirme o e-mail e entre. Depois das 48 horas o app abre só para visualizar, até você escolher um plano.',
    },
    {
      q: 'Quanto custa?',
      k: [
        'preco',
        'preço',
        'valor',
        'custa',
        'quanto',
        'plano',
        'planos',
        'mensal',
        'anual',
        'semestral',
      ],
      a: 'Mensal: R$ 99. Semestral: R$ 499 (cerca de R$ 83 por mês). Anual: R$ 899 (cerca de R$ 75 por mês).',
      cta: 1,
    },
    {
      q: 'Como pagar?',
      k: ['pagar', 'pagamento', 'pix', 'comprar', 'assinar', 'boleto', 'cartao'],
      a: 'O pagamento é por Pix. No app, na aba Conta, escolha o plano para ver o QR e o código Pix copia e cola. O Pix deve sair no nome da pessoa ou da empresa do cadastro. Depois de pagar, envie o comprovante pelo WhatsApp. Nós conferimos e liberamos o plano na sua conta.',
    },
    {
      q: 'Como instalar no celular?',
      k: [
        'instalar',
        'instalacao',
        'baixar',
        'download',
        'celular',
        'iphone',
        'android',
        'tela inicial',
        'loja',
      ],
      a: 'Não precisa de loja de aplicativos. No Android, abra pelo Chrome e toque em Instalar o Pé na Estrada, ou no menu do navegador em Instalar app. No iPhone, abra pelo Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. O nome dos botões pode variar conforme a versão do navegador.',
    },
    {
      q: 'Funciona sem internet?',
      k: ['offline', 'sem internet', 'sem sinal', 'internet', 'conexao', 'wifi'],
      a: 'Depois de instalado e aberto uma vez com internet, o app abre sem internet e seus cronogramas ficam salvos no aparelho. O prazo do plano continua contando mesmo offline. Quando houver internet, a conta é conferida de novo.',
    },
    {
      q: 'Quando o plano vence?',
      k: ['vence', 'vencimento', 'vencer', 'renovar', 'renovacao', 'expira', 'acabou'],
      a: 'O app avisa quando faltarem 5 dias para vencer. Ao renovar, os dias novos são somados ao que você ainda tem. Depois de vencido, o app abre só para visualizar.',
    },
    {
      q: 'O que o app entrega?',
      k: ['formato', 'pdf', 'imagem', 'whatsapp', 'exportar', 'entrega', 'gera', 'cronograma'],
      a: 'Você cola, digita ou dita o texto da turnê, e o app monta o cronograma em imagem, PDF ou texto para WhatsApp, para a banda e a equipe técnica.',
    },
    {
      q: 'Para quem é o app?',
      k: [
        'para quem',
        'produtor',
        'produtora',
        'banda',
        'equipe',
        'artista',
        'turne',
        'show',
        'roadie',
        'tecnico',
      ],
      a: 'O Pé na Estrada é feito para produtores de show. Você monta o cronograma da turnê e envia para a banda e para a equipe técnica.',
      cta: 1,
    },
    {
      q: 'Dá para usar a voz?',
      k: ['voz', 'ditar', 'falar', 'audio', 'microfone', 'ditado'],
      a: 'Sim, existe um botão de voz para ditar o texto da turnê. Ele depende do navegador do celular. Se não aparecer no seu, é só digitar ou colar o texto.',
    },
    {
      q: 'Preciso de cartão para testar?',
      k: [
        'testar',
        'cartao',
        'cartão de credito',
        'sem compromisso',
        'cobranca',
        'cobrar',
        'compromisso',
      ],
      a: 'Não. O cadastro pede os seus dados e o e-mail, e o teste de 48 horas começa sem nenhum pagamento.',
      cta: 1,
    },
    {
      q: 'Onde ficam meus dados?',
      k: ['dados', 'salvo', 'salvos', 'backup', 'perder', 'seguro', 'privacidade'],
      a: 'Os cronogramas ficam salvos no seu aparelho. Na aba Editar existe a opção Baixar backup para guardar uma cópia. Os dados de cadastro ficam na sua conta.',
    },
  ];
  var norm = function (s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  };
  function melhor(t) {
    t = norm(t);
    var b = null,
      n = 0;
    K.forEach(function (e) {
      var p = 0;
      e.k.forEach(function (w) {
        if (t.indexOf(norm(w)) > -1) p++;
      });
      if (p > n) {
        n = p;
        b = e;
      }
    });
    return b;
  }
  var st = document.createElement('style');
  st.textContent =
    '#fqb{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:80;font:600 15px system-ui,sans-serif}#fqb>button{background:#f1a94e;color:#1a1200;border:0;border-radius:99px;padding:13px 18px;font:inherit;font-weight:800;box-shadow:0 6px 20px #0006;cursor:pointer}#fqp{display:none;position:absolute;right:0;bottom:56px;width:min(360px,calc(100vw - 28px));max-height:min(520px,calc(100vh - 100px));background:#121a33;color:#f1f4ff;border:1px solid #26325a;border-radius:16px;box-shadow:0 12px 36px #0008;overflow:hidden;flex-direction:column}#fqp.on{display:flex}#fqh{padding:12px 14px;font-weight:800;border-bottom:1px solid #26325a;display:flex;justify-content:space-between;align-items:center}#fqh button{background:none;border:0;color:#9aa6c9;font-size:20px;cursor:pointer;padding:0 4px}#fql{padding:12px;overflow-y:auto;flex:1;min-height:150px;display:flex;flex-direction:column;gap:8px}.fm{max-width:88%;padding:9px 12px;border-radius:14px;font-weight:400;line-height:1.4;white-space:pre-line}.fb{background:#1b2547;align-self:flex-start}.fu{background:#f1a94e;color:#1a1200;align-self:flex-end}#fqc{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;padding:0 12px 10px;flex-shrink:0;scrollbar-width:thin}#fqc button{white-space:nowrap;flex:0 0 auto;background:transparent;color:#f1f4ff;border:1px solid #26325a;border-radius:99px;padding:7px 11px;font:inherit;font-weight:500;font-size:13px;cursor:pointer}#fqf{display:flex;gap:6px;padding:10px;border-top:1px solid #26325a}#fqf input{flex:1;min-width:0;background:#0b1126;color:#f1f4ff;border:1px solid #26325a;border-radius:10px;padding:10px;font:inherit}#fqf button{background:#f1a94e;color:#1a1200;border:0;border-radius:10px;padding:0 14px;font:inherit;font-weight:800;cursor:pointer}.fm a{color:#1a1200;background:#f1a94e;border-radius:8px;padding:6px 10px;display:inline-block;margin-top:6px;text-decoration:none;font-weight:700}';
  document.head.appendChild(st);
  var box = document.createElement('div');
  box.id = 'fqb';
  box.innerHTML =
    '<div id="fqp" role="dialog" aria-label="Dúvidas"><div id="fqh"><span>Dúvidas rápidas</span><button type="button" id="fqx" aria-label="Fechar">×</button></div><div id="fql"></div><div id="fqc"></div><form id="fqf"><input id="fqi" placeholder="Digite sua dúvida" autocomplete="off"><button type="submit">Enviar</button></form></div><button type="button" id="fqo">Dúvidas</button>';
  document.body.appendChild(box);
  var L = box.querySelector('#fql'),
    C = box.querySelector('#fqc'),
    P = box.querySelector('#fqp');
  function msg(t, c) {
    var d = document.createElement('div');
    d.className = 'fm ' + c;
    d.textContent = t;
    L.appendChild(d);
    L.scrollTop = L.scrollHeight;
    return d;
  }
  function zap(d, texto) {
    var a = document.createElement('a');
    a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(texto);
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'Falar no WhatsApp';
    d.appendChild(document.createElement('br'));
    d.appendChild(a);
  }
  function responde(t) {
    msg(t, 'fu');
    var e = melhor(t);
    if (e) {
      var d = msg(e.a, 'fb');
      if (e.cta) {
        var a = document.createElement('a');
        a.href = 'cadastro.html';
        a.textContent = 'Solicitar teste grátis';
        a.style.cssText = 'display:inline-block;padding:10px 4px';
        d.appendChild(document.createElement('br'));
        d.appendChild(a);
      }
    } else {
      var d = msg(
        'Não encontrei essa resposta aqui. Para isso, fale com a nossa equipe pelo WhatsApp.',
        'fb'
      );
      zap(d, 'Olá! Tenho uma dúvida sobre o Pé na Estrada: ' + t);
    }
  }
  K.forEach(function (e) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = e.q;
    b.onclick = function () {
      responde(e.q);
    };
    C.appendChild(b);
  });
  var hb = document.createElement('button');
  hb.type = 'button';
  hb.textContent = 'Falar com atendente';
  hb.onclick = function () {
    var d = msg('Falar com atendente', 'fu');
    var r = msg('Toque abaixo para abrir o WhatsApp.', 'fb');
    zap(r, 'Olá! Quero falar com o atendimento do Pé na Estrada.');
  };
  C.appendChild(hb);
  box.querySelector('#fqo').onclick = function () {
    P.classList.toggle('on');
    if (P.classList.contains('on') && !L.children.length)
      msg(
        'Olá! Eu respondo as dúvidas mais comuns sobre o Pé na Estrada. Escolha uma pergunta ou digite a sua.',
        'fb'
      );
  };
  box.querySelector('#fqx').onclick = function () {
    P.classList.remove('on');
  };
  box.querySelector('#fqf').onsubmit = function (ev) {
    ev.preventDefault();
    var i = box.querySelector('#fqi'),
      t = i.value.trim();
    if (!t) return;
    i.value = '';
    responde(t);
  };
})();
