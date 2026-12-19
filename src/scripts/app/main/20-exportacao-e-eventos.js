let AT = 0,
  LAST = '';
function autoRun() {
  const t = $('#txt').value.trim();
  if (
    !$('#auto') ||
    !$('#auto').checked ||
    t.length < 12 ||
    (t === LAST && D.shows.length) ||
    (busy && Date.now() - BT < 60000) ||
    !/\d/.test(t)
  )
    return;
  LAST = t;
  MERGE = true;
  montar(false)
    .then(() => autoEnd())
    .then(() => autoRotas())
    .finally(() => {
      MERGE = false;
    });
}
let dic = null,
  rec = false;
if (window.claude)
  window.claude.use('dictation').then((d) => {
    dic = d;
    if (d) {
      d.onFinal((e) => {
        $('#txt').value += ($('#txt').value && !/\s$/.test($('#txt').value) ? ' ' : '') + e.text;
        clearTimeout(AT);
        AT = setTimeout(autoRun, 2500);
      });
      d.onState((e) => {
        const was = rec;
        rec = e.state != 'idle';
        if (was && !rec) autoRun();
        $('#voz').textContent = rec ? 'Parar de gravar' : 'Falar';
      });
    }
  });
function pdf() {
  PL = [];
  const W = 1080,
    PH = 1527,
    P = medir(),
    pages = [];
  for (let i = 0; i < P.n; i++) pages.push(i);
  const parts = [],
    off = [];
  let len = 0;
  const put = (v) => {
      const b = typeof v == 'string' ? new TextEncoder().encode(v) : v;
      parts.push(b);
      len += b.length;
    },
    obj = (n, d, bin) => {
      off[n] = len;
      put(`${n} 0 obj\n${d}\n`);
      if (bin) {
        put('stream\n');
        put(bin);
        put('\nendstream\n');
      }
      put('endobj\n');
    };
  put('%PDF-1.4\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(
    2,
    `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`
  );
  pages.forEach((_, i) => {
    const c = pagina(i, P);
    const jpg = Uint8Array.from(atob(c.toDataURL('image/jpeg', 0.9).split(',')[1]), (a) =>
        a.charCodeAt(0)
      ),
      n = 3 + i * 3,
      cmd = 'q 595 0 0 842 0 0 cm /I Do Q';
    const sc = 595 / 1080,
      an = PL.filter((l) => l.pg == i)
        .map(
          (l) =>
            `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${(l.x * sc).toFixed(1)} ${(842 - (l.y + l.h) * sc).toFixed(1)} ${((l.x + l.w) * sc).toFixed(1)} ${(842 - l.y * sc).toFixed(1)}]/A<</S/URI/URI(${l.url})>>>>`
        )
        .join('');
    obj(
      n,
      `<</Type/Page/Parent 2 0 R${an ? '/Annots[' + an + ']' : ''}/MediaBox[0 0 595 842]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`
    );
    obj(n + 1, `<</Length ${cmd.length}>>`, cmd);
    obj(
      n + 2,
      `<</Type/XObject/Subtype/Image/Width ${W}/Height ${PH}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`,
      jpg
    );
  });
  const x = len,
    N = 3 + pages.length * 3;
  put(
    `xref\n0 ${N}\n0000000000 65535 f \n` +
      off
        .slice(1)
        .map((o) => String(o).padStart(10, '0') + ' 00000 n \n')
        .join('') +
      `trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`
  );
  return new Blob(parts, { type: 'application/pdf' });
}
async function download(name, data) {
  try {
    const d = window.claude && (await window.claude.use('downloads'));
    if (d) await d.save({ filename: name, data });
    else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
      a.download = name;
      a.click();
    }
  } catch (e) {
    say('Não foi possível baixar. Tente de novo ou abra no computador.');
  }
}
const nome = () => 'cronograma-' + (D.artista || 'show').replace(/[^\wÀ-ú]+/g, '-');
const TPL = [
  `05/12 Goiânia - GO 22h Bar do Zé\n12/12 Uberlândia - MG 23h Arena Sol\n19/12 Campinas - SP 22:30 Clube Central\n26/12 Santos - SP 23h Cais Music`,
  `SEXTA 12/12/2026 - RECIFE - PE\nVoo GOL G3 1234 saída 06:10 Guarulhos chegada 09:00 Recife localizador ABC123\nHotel: Mar Hotel\nShow 23:00 no Clube Atlântico\nEndereço: Av. Boa Viagem, 1000, Recife - PE\nInstagram: @clubeatlantico\nApós o show voltamos direto para São Paulo`,
  `SÁBADO 20/12/2026 - CAMPINAS - SP\nSaída da van 14:00 100 km\nHotel: Ibis Campinas\nShow 22:00 no Espaço Arena\nEndereço: Rua das Flores, 200, Campinas - SP\nEquipe: 2 músicos, 1 técnico de som, 1 produtor`,
];
const EX = `*CRONOGRAMA DJ JAPA NK *
QUINTA FEIRA : 19/11/2026 - UBA - MG
8h 575 km
Saída Bololo: 04:00
Saída artista : 04:00
HOTEL : DEL FIORI
.* SHOW TIME 23:00 *
.Local do show : PARMA HOUSE
.Atrações:
.Instagram: @MUITOHITIMIN
. Endereço: Av. Pres. Juscelino Kubitscheck de Oliveira, 2.800 - Cidade Jardim, Ubá - MG, 36507-330
Uba x muriae 2h 100 km
. Sujeito alteração
QUINTA FEIRA : 19/11/2026- MURIAE - MG
.* SHOW TIME 02:30 *
.Local do show : FOUR 15 ANOS
.Atrações:
.Instagram:@FOUR15ANOS
. Endereço: Avenida José Resende Fontes, 1 Boa Vista
Muriaé, MG
 APÓS O SHOW VOLTAREMOS DIRETO PRA SÃO PAULO
. Sujeito a alteração`;
{
  const cv = $('#cv'),
    hit = (e) => {
      const b = cv.getBoundingClientRect(),
        k = 1080 / b.width,
        px = (e.clientX - b.left) * k,
        py = (e.clientY - b.top) * k,
        P = 1527;
      return PL.find(
        (l) => px >= l.x && px <= l.x + l.w && py >= l.pg * P + l.y && py <= l.pg * P + l.y + l.h
      );
    };
  cv.addEventListener('mousemove', (e) => {
    cv.style.cursor = hit(e) ? 'pointer' : '';
  });
  cv.addEventListener('click', (e) => {
    const l = hit(e);
    if (!l) return;
    const a = document.createElement('a');
    a.href = l.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.append(a);
    a.click();
    a.remove();
  });
}
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t && t.dataset && t.dataset.end !== undefined) {
    const o = D.shows[+t.dataset.end];
    if (o) {
      o.endereco = t.value.trim();
      o.endAuto = false;
      o.endIA = false;
      delete o.lat;
      delete o.lon;
      save();
      view();
    }
  }
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const { a, v, i, u } = b.dataset;
  if (a == 'montar') {
    const tx = $('#txt').value.trim();
    if (tx && tx === LAST && D.shows.length && !busy) {
      say(relMsg());
      const fl = faltasLista();
      if (fl.length)
        avisoMontar(
          fl.join('\n') +
            '\nPreencha em Editar ou no cartão “Rotas, clima e endereços” (aba Cronog.).',
          'Falta preencher'
        );
      else {
        RES = 1;
        autoRotas();
      }
    } else {
      LAST = tx;
      montar(false).then(() => autoEnd());
    }
  }
  if (a == 'qadd') {
    const g = (i) => $('#' + i).value.trim(),
      sh = { data: g('qd'), cidade: g('qc'), show: g('qh'), local: g('ql') };
    if (!sh.cidade && !sh.data) return say('Informe ao menos a cidade e a data.');
    D.shows.push(sh);
    ['qd', 'qh', 'qc', 'ql'].forEach((i) => ($('#' + i).value = ''));
    save();
    all();
    say('Show adicionado. Complete os detalhes na aba Editar.');
  }
  if (a == 'fs') {
    D.fs = v;
    save();
    all();
  }
  if (a == 'pub') {
    D.publico = v;
    save();
    view();
    return;
  }
  if (a == 'campo') {
    const o = (D.ocultos = D.ocultos || []),
      ks = v.split(',');
    if (o.includes(ks[0])) D.ocultos = o.filter((k) => !ks.includes(k));
    else D.ocultos = [...o, ...ks];
    save();
    view();
  }
  if (a == 'ins') {
    const t = $('#txt');
    t.value = t.value + (t.value && !/\n$/.test(t.value) ? '\n' : '') + v;
    t.focus();
    t.setSelectionRange(t.value.length, t.value.length);
  }
  if (a == 'tpl') {
    $('#txt').value = TPL[+v];
    $('#txt').focus();
  }
  if (a == 'ajustar') {
    if (D.shows.length) montar(true);
    else say('Monte um cronograma primeiro.');
  }
  if (a == 'voz') {
    const tip = 'Toque no campo de texto e use o microfone do teclado do celular.';
    if (!dic) {
      $('#txt').focus();
      say(tip);
    } else if (rec) dic.stop().catch(() => {});
    else dic.start().catch(() => say(tip));
  }
  if (a == 'ex') {
    if (limite()) return;
    $('#txt').value = EX;
    apply(local(EX));
    say('Exemplo montado.');
  }
  if (a == 'semlogo') {
    D.logo = '';
    $('#lmsg').textContent = 'Logo removido.';
    save();
    all();
  }
  if (a == 'tema' || a == 'layout') {
    D[a] = v;
    if (a == 'layout') D.layoutManual = true;
    save();
    view();
  }
  if (a == 'cab') {
    D.cab = v;
    save();
    view();
  }
  if (a == 'preset') {
    const q = PRE[+v];
    D.tema = q[1];
    D.layout = q[2];
    D.layoutManual = true;
    D.cab = q[3];
    save();
    view();
    say('Modelo aplicado.');
  }
  if (a == 'novo') {
    if (limite()) return;
    D = novo();
    $('#txt').value = '';
    all();
  }
  if (a == 'add') {
    D.shows.push({});
    save();
    all();
  }
  if (a == 'plano') {
    await planoRun(b);
    return;
  }
  if (a == 'sugaero') {
    sugAplica(b.dataset.c, b.dataset.v);
    return;
  }
  if (a == 'sugok') {
    D.itinPerg = (D.itinPerg || []).filter((x, k) => k != +i);
    save();
    all();
    return;
  }
  if (a == 'plbusca') {
    await plBusca(+i, v, b);
    return;
  }
  if (a == 'plpick') {
    plPick(+i, +b.dataset.j);
    return;
  }
  if (a == 'rotas') rotasIA(false);
  if (a == 'cadastro') cadastrar();
  if (a == 'pedido') pedir(v);
  if (a == 'cfgsalvar') salvaCfg();
  if (a == 'clientes') carregaClientes();
  if (a == 'ativar') ativar(u, v);
  if (a == 'importar') importar();
  if (a == 'delc') {
    if (b.dataset.ok) excluiCron();
    else {
      b.dataset.ok = 1;
      b.textContent = 'Confirmar exclusão';
    }
  }
  if (a == 'lpx') {
    D.logosP = (D.logosP || []).filter((_, k) => k != +b.dataset.v);
    save();
    all();
    return;
  }
  if (a == 'semfoto') {
    D.foto = '';
    fimg = null;
    $('#fmsg').textContent = 'Foto removida.';
    save();
    all();
  }
  if (a == 'irlogo') {
    tab('criar');
    setTimeout(() => {
      const z = $('#zona');
      z && z.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }
  if (a == 'clima') climaTipico([+i]);
  if (a == 'climas') climaTipico(D.shows.map((_, k) => k));
  if (a == 'del') {
    if (b.dataset.ok) {
      D.shows.splice(i, 1);
      if (D.trans) D.trans.splice(i, 1);
      save();
      all();
    } else {
      b.dataset.ok = 1;
      b.textContent = 'Confirmar remoção';
    }
  }
  if (a == 'undo' && window.prev) {
    const p = JSON.parse(window.prev);
    if (p.id != D.id) return say('Abra o cronograma ajustado para desfazer.');
    D = p;
    window.prev = null;
    save();
    all();
    say('Ajuste desfeito.');
  }
  if (a == 'png') {
    if (!PRO) return bloqueia('Baixar a imagem');
    await garante();
    $('#cv').toBlob((x) => download(nome() + '.png', x), 'image/png');
  }
  if (a == 'pdf') {
    if (!PRO) return bloqueia('Baixar o PDF');
    await garante();
    try {
      download(nome() + '.pdf', pdf());
    } catch (e) {
      say('Não foi possível gerar o PDF. Baixe a imagem.');
    }
  }
  if (a == 'bk') download('backup-cronogramas.json', JSON.stringify(lib));
  if (a == 'endb') {
    const o = D.shows[+i];
    if (!o) return;
    if (o.endereco && !o.endAuto) return say('Já existe um endereço digitado.');
    o.endereco = '';
    const ok = await buscaEnd(o);
    save();
    all();
    say(
      ok
        ? 'Endereço encontrado: ' + o.endereco + '. Confira.'
        : 'Não achei o endereço. Digite em Editar, campo Endereço.'
    );
    return;
  }
  if (a == 'cartao') {
    if (!PRO) return bloqueia('Baixar o cartão');
    const o = D.shows[+i];
    if (!o) return;
    cartao(o).toBlob((b) => download(nome() + '-cartao-' + (+i + 1) + '.png', b), 'image/png');
    return;
  }
  if (a == 'n99') {
    const o = D.shows[+i];
    try {
      navigator.clipboard && navigator.clipboard.writeText(dst(o)).catch(() => {});
    } catch (x) {}
    say('Endereço copiado. Cole no destino do 99.');
    return;
  }
  if (a == 'zap') {
    if (!PRO) return bloqueia('Copiar para o WhatsApp');
    const x =
      `*CRONOGRAMA ${D.artista}*\n\n` +
      blocks()
        .map(
          (b, i) =>
            `*${b.head}*\n` +
            b.r.map((r) => (r[2] ? `*${r[0]}: ${r[1]}*` : `${r[0]}: ${r[1]}`)).join('\n') +
            (D.shows[i].endereco
              ? '\nRota: ' + rota(i) + '\nWaze: ' + apW(D.shows[i]) + '\nUber: ' + apU(D.shows[i])
              : '') +
            (
              (D.shows[i].instagram || '').match(/(?:instagram\.com\/|@)[A-Za-z0-9._]{2,30}/gi) ||
              []
            )
              .map((h) => '\nInstagram: https://instagram.com/' + h.replace(/^.*[\/@]/, ''))
              .join('') +
            (D.shows[i].hotel
              ? '\nHotel no mapa: ' +
                busca(
                  [D.shows[i].hotel, D.shows[i].hotelEnd, D.shows[i].cidade]
                    .filter(Boolean)
                    .join(', ')
                )
              : '')
        )
        .join('\n\n') +
      (D.aviso ? '\n\n⚠️ *AVISO:* ' + D.aviso : '') +
      (D.prodNome || D.prodTel
        ? '\n\n*Produtor:* ' + [D.prodNome, D.prodTel].filter(Boolean).join(' · ')
        : '') +
      (D.rodape ? '\n\n' + D.rodape : '');
    const man = () => {
      const o = $('#out');
      o.hidden = false;
      o.value = x;
      o.select();
      say('Copie o texto abaixo do botão.');
    };
    navigator.clipboard
      ? navigator.clipboard.writeText(x).then(() => say('Copiado. Cole no WhatsApp.'), man)
      : man();
  }
});
document.addEventListener('change', (e) => {
  const t = e.target,
    n = t.dataset.saida,
    c = t.dataset.clima;
  if (t.dataset.plq !== undefined) {
    PLQ[t.dataset.plq] = t.value;
    return;
  }
  if (t.dataset.pl !== undefined) {
    const k = t.dataset.pl;
    D[k] = t.type == 'checkbox' ? t.checked : t.value;
    save();
    all();
    return;
  }
  if (t.dataset.orig !== undefined) {
    D.origem = t.value.trim();
    save();
    all();
    return;
  }
  if (t.dataset.tr !== undefined) {
    trSet(+t.dataset.tr, t.dataset.f, t.value);
    return;
  }
  if (c !== undefined) {
    D.shows[c].clima = t.value;
    save();
    all();
    return;
  }
  if (n === undefined) return;
  D.shows[n].partida = t.value;
  save();
  all();
});
document.addEventListener('input', (e) => {
  if (e.target.id == 'qa' || e.target.id == 'qo' || e.target.id == 'qr') {
    D[{ qa: 'artista', qo: 'origem', qr: 'rodape' }[e.target.id]] = e.target.value;
    clearTimeout(vt);
    vt = setTimeout(() => {
      save();
      view();
    }, 250);
    return;
  }
  if (e.target.id == 'pn' || e.target.id == 'pt') {
    D[e.target.id == 'pn' ? 'prodNome' : 'prodTel'] = e.target.value;
    clearTimeout(vt);
    vt = setTimeout(() => {
      save();
      view();
    }, 250);
    return;
  }
  if (e.target.id == 'fop') {
    D.fotoOp = +e.target.value;
    clearTimeout(vt);
    vt = setTimeout(() => {
      save();
      view();
    }, 120);
    return;
  }
  const { k, i } = e.target.dataset;
  if (!k) return;
  if (k == 'viagem' && +i >= 0) delete D.shows[i].viagemEst;
  (i < 0 ? D : D.shows[i])[k] = e.target.value;
  clearTimeout(vt);
  vt = setTimeout(() => {
    save();
    view();
  }, 200);
});
document.addEventListener('change', async (e) => {
  const t = e.target;
  if (t.id == 'lpf') {
    const fs = [...t.files].filter((f) => /^image\//.test(f.type));
    t.value = '';
    D.logosP = D.logosP || [];
    for (const f of fs) {
      if (D.logosP.length >= 3) break;
      try {
        const u = await new Promise((ok, no) => {
          const r = new FileReader();
          r.onload = () => {
            const m = new Image();
            m.onload = () => {
              const k = Math.min(1, 400 / m.width, 160 / m.height),
                c = document.createElement('canvas');
              c.width = Math.max(1, Math.round(m.width * k));
              c.height = Math.max(1, Math.round(m.height * k));
              c.getContext('2d').drawImage(m, 0, 0, c.width, c.height);
              ok(c.toDataURL('image/png'));
            };
            m.onerror = no;
            m.src = r.result;
          };
          r.onerror = no;
          r.readAsDataURL(f);
        });
        D.logosP.push(u);
      } catch (x) {}
    }
    save();
    all();
    return;
  }
  const f = t.files && t.files[0];
  if (t.id == 'lib') {
    D = lib.find((x) => x.id == t.value) || D;
    all();
  }
  if (t.id == 'imp' && f)
    f.text()
      .then((x) => {
        const l = JSON.parse(x).filter((c) => Array.isArray(c.shows));
        if (!l.length) throw 0;
        lib = [...l, ...lib.filter((c) => !l.some((n) => n.id == c.id))];
        D = l[0];
        save();
        all();
        say('Backup aberto.');
      })
      .catch(() => say('Este arquivo não é um backup válido.'));
  if (t.id == 'fop' || t.id == 'fpos' || t.id == 'fpb' || t.id == 'fenq') {
    D.fotoEnq = $('#fenq').value;
    D.fotoOp = +$('#fop').value;
    D.fotoPos = $('#fpos').value;
    D.fotoPb = $('#fpb').checked;
    save();
    view();
    return;
  }
  if (t.id == 'foto' && f) {
    t.value = '';
    const alvo = D,
      aviso = (x) => ($('#fmsg').textContent = x),
      falha = () => aviso('Não consegui abrir esta foto. Envie em JPG ou PNG.');
    aviso('Preparando a foto…');
    const rd = new FileReader();
    rd.onerror = falha;
    rd.onload = () => {
      const m = new Image();
      m.onerror = falha;
      m.onload = () => {
        if (D !== alvo) return;
        const k = Math.min(1, 1200 / Math.max(m.naturalWidth, m.naturalHeight)),
          c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(m.naturalWidth * k));
        c.height = Math.max(1, Math.round(m.naturalHeight * k));
        const q = c.getContext('2d');
        q.fillStyle = '#fff';
        q.fillRect(0, 0, c.width, c.height);
        q.drawImage(m, 0, 0, c.width, c.height);
        let qj = 0.82,
          sc = 1,
          u;
        do {
          const w = Math.max(1, Math.round(c.width * sc)),
            h = Math.max(1, Math.round(c.height * sc)),
            cc = document.createElement('canvas');
          cc.width = w;
          cc.height = h;
          cc.getContext('2d').drawImage(c, 0, 0, w, h);
          u = cc.toDataURL('image/jpeg', qj);
          qj = Math.max(0.55, qj - 0.07);
          sc *= 0.88;
        } while (u.length > 200000 && sc > 0.25);
        alvo.foto = u;
        alvo.fotoOp = alvo.fotoOp || 30;
        alvo.fotoPos = alvo.fotoPos || 'topo';
        alvo.fotoPb = alvo.fotoPb !== false;
        save();
        all();
        aviso("Foto aplicada como marca d'água. Ajuste a intensidade abaixo.");
      };
      m.src = rd.result;
    };
    rd.readAsDataURL(f);
    return;
  }
  if (t.id == 'forca' || t.id == 'vaos') return aplicarLogo();
  if (t.id == 'logocor') {
    D.logoCor = t.value;
    save();
    view();
    return;
  }
  if (t.id == 'fonte') {
    D.fonte = t.value;
    const f = FONTES.find((q) => q[0] == t.value) || FONTES[0];
    save();
    (document.fonts
      ? document.fonts.load(`${f[2]} 40px "${f[1]}"`).catch(() => 0)
      : Promise.resolve()
    ).then(view);
    return;
  }
  if (t.id == 'vernome') {
    D.ocultarNome = !t.checked;
    save();
    view();
    return;
  }
  if (t.id == 'logo' && f) {
    t.value = '';
    const alvo = D,
      aviso = (x) => ($('#lmsg').textContent = x),
      falha = () =>
        aviso(
          'Não consegui abrir este arquivo. Envie o logo em PNG ou JPG (ou tire um print dele e envie o print).'
        );
    aviso('Removendo o fundo…');
    const rd = new FileReader();
    rd.onerror = falha;
    rd.onload = () => {
      const m = new Image();
      m.onerror = falha;
      m.onload = () => {
        if (D !== alvo) return;
        fonte = { img: m, dono: D };
        $('#forca').value = 45;
        $('#vaos').checked = false;
        D.logoCor = 'auto';
        aplicarLogo(true);
      };
      m.src = rd.result;
    };
    rd.readAsDataURL(f);
  }
});
all();
document.fonts && document.fonts.ready.then(view);
