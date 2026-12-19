/* Alinhamento (Ficha do Show): blocos, % preenchido, cronograma e alertas. Usado pelo app e pela página do contratante. */
const AL_STATUS = {
  rascunho: 'Rascunho',
  enviado: 'Enviado',
  preenchendo: 'Em preenchimento',
  revisao: 'Aguardando revisão',
  confirmado: 'Confirmado',
  alterado: 'Alterado após confirmação',
};
const AL_OPC = {
  rider: ['Sim', 'Parcial', 'Não'],
  amb: ['Aberto', 'Fechado', 'Misto'],
  tipo: [
    'Show fechado',
    'Casa noturna',
    'Festival',
    'Evento corporativo',
    'Prefeitura',
    'Casamento',
    'Formatura',
    'Outro',
  ],
  sn: ['Sim', 'Não'],
};
const AL_BLOCOS = [
  {
    id: 'ident',
    t: 'Identificação do show',
    i: 'Dados do evento, de quem contrata e de faturamento.',
    c: [
      { k: 'evento', l: 'Nome do evento', t: 't', r: 1 },
      { k: 'data', l: 'Data do show', t: 'd', r: 1 },
      { k: 'cidade', l: 'Cidade e UF', t: 't', r: 1, ph: 'Ex.: Uberaba - MG' },
      { k: 'tipo', l: 'Tipo de evento', t: 's', o: AL_OPC.tipo },
      { k: 'contratante', l: 'Contratante: nome ou razão social', t: 't', r: 1 },
      { k: 'cnpj', l: 'CPF ou CNPJ (para o contrato e a nota)', t: 't' },
      { k: 'quem', l: 'Quem está preenchendo', t: 't', r: 1 },
      { k: 'zap', l: 'WhatsApp de quem preenche', t: 'tel', r: 1 },
      { k: 'email', l: 'E-mail para nota fiscal', t: 'e' },
      { k: 'prod_nome', l: 'Produtor da casa ou do evento', t: 't', r: 1 },
      { k: 'prod_zap', l: 'WhatsApp do produtor da casa ou do evento', t: 'tel', r: 1 },
      { k: 'ig_evento', l: 'Instagram do evento', t: 't', ph: '@perfil' },
      { k: 'ig_contr', l: 'Instagram do contratante', t: 't', ph: '@perfil' },
    ],
  },
  {
    id: 'local',
    t: 'Local do show',
    i: 'Onde o show acontece e como é o acesso.',
    c: [
      { k: 'nome', l: 'Nome do local', t: 't', r: 1 },
      { k: 'endereco', l: 'Endereço completo', t: 'a', r: 1 },
      { k: 'maps', l: 'Link do Google Maps', t: 'u', r: 1, ph: 'Cole o link do Maps' },
      { k: 'ref', l: 'Ponto de referência', t: 't' },
      { k: 'ig', l: 'Instagram do local', t: 't', r: 1, ph: '@perfil' },
      { k: 'amb', l: 'Ambiente', t: 's', o: AL_OPC.amb },
      { k: 'cap', l: 'Capacidade (pessoas)', t: 'n' },
      { k: 'cob', l: 'Palco coberto contra chuva?', t: 's', o: AL_OPC.sn },
      { k: 'palco', l: 'Medidas do palco (L × P × A)', t: 't', ph: 'Ex.: 8 x 6 x 1,2 m' },
      { k: 'piso', l: 'Tipo de piso do palco', t: 't' },
      { k: 'altura_util', l: 'Altura útil para estrutura', t: 't' },
      {
        k: 'carga',
        l: 'Acesso de carga: portão, rua, altura máxima do veículo, horário, escada ou elevador',
        t: 'a',
      },
      { k: 'estac', l: 'Estacionamento para caminhão e vans', t: 't' },
      {
        k: 'som_lim',
        l: 'Limite de som (dB), horário de silêncio e restrição de vizinhança',
        t: 't',
      },
      { k: 'lic', l: 'Alvará e liberações: AVCB, juizado de menores, ECAD', t: 't' },
    ],
  },
  {
    id: 'horarios',
    t: 'Horários do dia',
    i: 'O horário do show é o ponto fixo. O app calcula o resto para trás.',
    c: [
      { k: 'show_ini', l: 'Início do show contratado', t: 'h', r: 1 },
      { k: 'duracao', l: 'Duração do show (minutos)', t: 'n', r: 1 },
      { k: 'hardstop', l: 'Hard stop: horário limite de término', t: 'h', r: 1 },
      { k: 'hardstop_data', l: 'Data do hard stop, se passar da meia-noite', t: 'd' },
      { k: 'chegada_art', l: 'Chegada do artista e da banda ao local', t: 'h' },
      { k: 'chegada_tec', l: 'Chegada da equipe técnica', t: 'h', r: 1 },
      { k: 'liberacao', l: 'Liberação do palco', t: 'h', r: 1 },
      { k: 'passagem', l: 'Início da passagem de som', t: 'h', r: 1 },
      { k: 'passagem_dur', l: 'Duração da passagem de som (minutos)', t: 'n', r: 1 },
      { k: 'portas', l: 'Abertura de portas', t: 'h', r: 1 },
      { k: 'desmont', l: 'Início previsto da desmontagem', t: 'h' },
      { k: 'prazo_saida', l: 'Prazo para sair do local', t: 'h' },
    ],
  },
  {
    id: 'atracoes',
    t: 'Atrações do dia',
    i: 'Todas as atrações, na ordem em que sobem ao palco.',
    c: [
      {
        k: 'lista',
        l: 'Atrações',
        n: 'Atração',
        t: 'rep',
        min: 1,
        add: 'Adicionar atração',
        it: [
          { k: 'nome', l: 'Nome da atração', t: 't', r: 1 },
          { k: 'horario', l: 'Horário de início', t: 'h', r: 1 },
          { k: 'duracao', l: 'Duração (minutos)', t: 'n', r: 1 },
          { k: 'troca', l: 'Tempo de troca de palco (minutos)', t: 'n' },
          { k: 'ig', l: 'Instagram', t: 't' },
          { k: 'contato', l: 'Contato do responsável (WhatsApp)', t: 'tel' },
        ],
      },
      { k: 'passa_som', l: 'Quem faz passagem de som, e em que ordem', t: 'a' },
      { k: 'dj_mc', l: 'DJ de intervalo ou mestre de cerimônia', t: 't' },
    ],
  },
  {
    id: 'hosp',
    t: 'Hospedagem',
    i: 'Hotel da equipe do artista.',
    c: [
      { k: 'hotel', l: 'Nome do hotel', t: 't', r: 1 },
      { k: 'hotel_end', l: 'Endereço do hotel', t: 'a', r: 1 },
      { k: 'hotel_cidade', l: 'Cidade do hotel', t: 't' },
      { k: 'hotel_tel', l: 'Telefone do hotel', t: 'tel' },
      { k: 'hotel_maps', l: 'Link do mapa do hotel', t: 'u' },
      { k: 'checkin', l: 'Horário de check-in', t: 'h' },
      { k: 'checkout', l: 'Horário de check-out', t: 'h' },
      { k: 'early', l: 'Early check-in ou late check-out combinado?', t: 's', o: AL_OPC.sn },
      { k: 'quartos', l: 'Quartos: quantidade e tipo (solteiro, duplo)', t: 'a' },
      { k: 'reserva_nome', l: 'Reserva em nome de quem', t: 't' },
      { k: 'cafe', l: 'Café da manhã (horário)', t: 't' },
      { k: 'estac', l: 'Estacionamento do hotel', t: 't' },
      { k: 'tempo', l: 'Tempo do hotel até o local (minutos)', t: 'n' },
    ],
  },
  {
    id: 'transp',
    t: 'Transporte',
    i: 'Vans, chegadas e partidas da equipe.',
    c: [
      {
        k: 'vans',
        l: 'Vans e veículos',
        n: 'Van',
        t: 'rep',
        min: 1,
        add: 'Adicionar van',
        it: [
          { k: 'empresa', l: 'Empresa', t: 't' },
          { k: 'motorista', l: 'Motorista', t: 't', r: 1 },
          { k: 'zap', l: 'WhatsApp do motorista', t: 'tel', r: 1 },
          { k: 'placa', l: 'Placa', t: 't' },
          { k: 'cap', l: 'Capacidade (pessoas)', t: 'n' },
          { k: 'rota', l: 'Rota', t: 't', ph: 'Ex.: aeroporto, hotel, local' },
          { k: 'saida', l: 'Horário de saída previsto', t: 'h' },
        ],
      },
      {
        k: 'chegadas',
        l: 'Chegadas e partidas (aeroporto, rodoviária)',
        n: 'Chegada ou partida',
        t: 'rep',
        min: 0,
        add: 'Adicionar chegada ou partida',
        it: [
          { k: 'tipo', l: 'Tipo', t: 's', o: ['Chegada', 'Partida'] },
          { k: 'aero', l: 'Aeroporto ou terminal', t: 't' },
          { k: 'voo', l: 'Voo', t: 't' },
          { k: 'horario', l: 'Horário', t: 'h' },
          { k: 'recebe', l: 'Quem recebe ou leva', t: 't' },
        ],
      },
      { k: 'apoio', l: 'Carro de apoio e carro de equipamento', t: 'a' },
    ],
  },
  {
    id: 'forn',
    t: 'Fornecedores técnicos',
    i: 'Som, luz e LED. Cada um com responsável e WhatsApp.',
    c: [
      { k: 'som_emp', l: 'Som: empresa', t: 't', r: 1 },
      { k: 'som_resp', l: 'Som: responsável', t: 't', r: 1 },
      { k: 'som_zap', l: 'Som: WhatsApp', t: 'tel', r: 1 },
      { k: 'som_mesa', l: 'Som: mesa FOH e monitor', t: 't' },
      { k: 'som_rider', l: 'Som: rider técnico atendido?', t: 's', o: AL_OPC.rider },
      { k: 'som_mont', l: 'Som: horário de montagem', t: 'h' },
      { k: 'luz_emp', l: 'Luz: empresa', t: 't', r: 1 },
      { k: 'luz_resp', l: 'Luz: operador', t: 't', r: 1 },
      { k: 'luz_zap', l: 'Luz: WhatsApp', t: 'tel', r: 1 },
      { k: 'luz_mesa', l: 'Luz: mesa', t: 't' },
      { k: 'luz_rider', l: 'Luz: rider atendido?', t: 's', o: AL_OPC.rider },
      { k: 'luz_mont', l: 'Luz: horário de montagem', t: 'h' },
      { k: 'led_emp', l: 'LED: empresa', t: 't', r: 1 },
      { k: 'led_resp', l: 'LED: operador', t: 't', r: 1 },
      { k: 'led_zap', l: 'LED: WhatsApp', t: 'tel', r: 1 },
      { k: 'led_dim', l: 'LED: dimensões do painel', t: 't' },
      { k: 'led_res', l: 'LED: resolução', t: 't' },
      { k: 'led_ent', l: 'LED: entrada de vídeo', t: 't' },
      { k: 'led_cont', l: 'LED: quem fornece o conteúdo', t: 't' },
      { k: 'led_mont', l: 'LED: horário de montagem', t: 'h' },
      { k: 'palco_rigger', l: 'Palco, estrutura e rigger', t: 't' },
      { k: 'gerador', l: 'Gerador e energia (potência, 110 ou 220 V, pontos de força)', t: 't' },
      { k: 'efeitos', l: 'Efeitos: fumaça, CO2, laser, pirotecnia (com autorização)', t: 'a' },
      { k: 'backline', l: 'Backline e instrumentos alugados', t: 'a' },
      { k: 'cameras', l: 'Câmeras e transmissão ao vivo', t: 'a' },
    ],
  },
  {
    id: 'carreg',
    t: 'Carregadores',
    i: 'Quem carrega e descarrega os equipamentos.',
    c: [
      { k: 'resp', l: 'Empresa ou responsável', t: 't', r: 1 },
      { k: 'zap', l: 'WhatsApp do responsável', t: 'tel', r: 1 },
      { k: 'qtd', l: 'Quantidade de pessoas', t: 'n', r: 1 },
      { k: 'chegada', l: 'Horário de chegada', t: 'h', r: 1 },
      { k: 'ponto', l: 'Ponto de encontro', t: 't' },
      { k: 'cred', l: 'Uniforme ou credencial exigida', t: 't' },
    ],
  },
  {
    id: 'prod',
    t: 'Produção e segurança',
    i: 'Quem manda no local no dia do show.',
    c: [
      { k: 'exec_nome', l: 'Produtor executivo: nome', t: 't' },
      { k: 'exec_zap', l: 'Produtor executivo: WhatsApp', t: 'tel' },
      { k: 'sm_nome', l: 'Stage manager: nome', t: 't' },
      { k: 'sm_zap', l: 'Stage manager: WhatsApp', t: 'tel' },
      { k: 'seg_nome', l: 'Chefe de segurança: nome', t: 't' },
      { k: 'seg_zap', l: 'Chefe de segurança: WhatsApp', t: 'tel' },
      { k: 'port_nome', l: 'Responsável pela portaria: nome', t: 't' },
      { k: 'port_zap', l: 'Responsável pela portaria: WhatsApp', t: 'tel' },
      { k: 'socorro', l: 'Bombeiro, ambulância e hospital mais próximo', t: 'a' },
      { k: 'credenc', l: 'Credenciamento da equipe: quem entrega, onde e a que horas', t: 'a' },
      { k: 'convid', l: 'Lista de convidados, cortesias, camarote e área VIP', t: 'a' },
      { k: 'imprensa', l: 'Imprensa, foto e vídeo autorizados', t: 'a' },
    ],
  },
  {
    id: 'camarim',
    t: 'Camarim e hospitalidade',
    i: 'Estrutura e alimentação da equipe.',
    c: [
      {
        k: 'camarins',
        l: 'Camarins: quantidade, banheiro, ar-condicionado, Wi-Fi e distância até o palco',
        t: 'a',
      },
      { k: 'rider_cam', l: 'Rider de camarim atendido?', t: 's', o: AL_OPC.rider },
      { k: 'agua', l: 'Água no palco, toalhas e gelo', t: 't' },
      { k: 'refeicao', l: 'Refeição da equipe: local e quantidade de pessoas', t: 't' },
      { k: 'refeicao_h', l: 'Refeição da equipe: horário', t: 'h' },
      { k: 'restricoes', l: 'Restrições alimentares', t: 'a' },
    ],
  },
  {
    id: 'equipe',
    t: 'Equipe do artista',
    i: 'Quantas pessoas vão e quem são.',
    c: [
      { k: 'qtd', l: 'Total de pessoas', t: 'n', r: 1 },
      { k: 'lista', l: 'Nomes e funções (um por linha)', t: 'a', ph: 'Maria Silva - vocal' },
      {
        k: 'docs',
        l: 'Documento ou data de nascimento (só se o local exigir credenciamento; é dado pessoal e será usado apenas para este show)',
        t: 'a',
      },
    ],
  },
  {
    id: 'comun',
    t: 'Comunicação',
    i: 'Divulgação do show.',
    c: [
      { k: 'material', l: 'Material de divulgação', t: 'a' },
      { k: 'perfil', l: 'Perfil a marcar', t: 't', ph: '@perfil' },
      { k: 'letreiro', l: 'Nome do artista no letreiro e no telão', t: 't' },
      { k: 'posta', l: 'Quem posta e quando, e se há assessoria de imprensa', t: 'a' },
    ],
  },
  {
    id: 'conting',
    t: 'Contingência e anexos',
    i: 'Quem decide se algo der errado.',
    c: [
      { k: 'em_nome', l: 'Contato de emergência no dia, com poder de decisão', t: 't', r: 1 },
      { k: 'em_zap', l: 'WhatsApp do contato de emergência', t: 'tel', r: 1 },
      { k: 'plano', l: 'Plano para chuva, queda de energia e atraso de atração', t: 'a' },
      {
        k: 'anexos',
        l: 'Anexos: mapa, planta do palco, fotos, rider (cole links ou descreva)',
        t: 'a',
      },
      { k: 'obs', l: 'Observações', t: 'a' },
    ],
  },
];
/* ---------- utilitários ---------- */
const alVazio = (v) => v == null || String(v).trim() === '';
const alMin = (s) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(s || '');
  return m ? +m[1] * 60 + +m[2] : null;
};
const alHm = (m) =>
  m == null
    ? '—:—'
    : String(Math.floor((((m % 1440) + 1440) % 1440) / 60)).padStart(2, '0') +
      ':' +
      String(((m % 60) + 60) % 60).padStart(2, '0');
const alTel = (v) => {
  let d = String(v || '')
    .replace(/\D/g, '')
    .slice(0, 11);
  if (d.length > 6)
    return (
      '(' +
      d.slice(0, 2) +
      ') ' +
      d.slice(2, d.length > 10 ? 7 : 6) +
      '-' +
      d.slice(d.length > 10 ? 7 : 6)
    );
  if (d.length > 2) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
  return d;
};
const alDataBr = (s) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || '');
  return m ? m[3] + '/' + m[2] + '/' + m[1] : s || '';
};
const alG = (r, b, k) => {
  const x = r && r[b];
  return x ? x[k] : undefined;
};
/* campos obrigatórios que faltam: [{b,k,l,pend}] */
function alFaltas(r, p) {
  r = r || {};
  p = p || {};
  const f = [];
  AL_BLOCOS.forEach((B) =>
    B.c.forEach((c) => {
      if (c.t == 'rep') {
        const L = (r[B.id] || {})[c.k] || [];
        const need = Math.max(c.min || 0, 0);
        if (need && L.filter((x) => x && Object.values(x).some((v) => !alVazio(v))).length < need)
          f.push({ b: B.id, k: c.k, l: c.l + ': informe ao menos 1', pend: !!p[B.id + '.' + c.k] });
        L.forEach((x, i) =>
          c.it.forEach((s) => {
            if (s.r && Object.values(x || {}).some((v) => !alVazio(v)) && alVazio((x || {})[s.k]))
              f.push({
                b: B.id,
                k: c.k + '.' + i + '.' + s.k,
                l: c.l + ' ' + (i + 1) + ': ' + s.l,
                pend: !!p[B.id + '.' + c.k + '.' + i + '.' + s.k],
              });
          })
        );
      } else if (c.r && alVazio(alG(r, B.id, c.k)))
        f.push({ b: B.id, k: c.k, l: c.l, pend: !!p[B.id + '.' + c.k] });
    })
  );
  return f;
}
function alTotalReq() {
  let n = 0;
  AL_BLOCOS.forEach((B) =>
    B.c.forEach((c) => {
      if (c.t == 'rep') n += c.min || 0 ? 1 : 0;
      else if (c.r) n++;
    })
  );
  return n;
}
function alPct(r, p) {
  const t = alTotalReq(),
    f = alFaltas(r, p).length;
  return t ? Math.max(0, Math.min(100, Math.round(((t - Math.min(f, t)) / t) * 100))) : 0;
}
function alBlocoPct(B, r, p) {
  const f = alFaltas(r, p).filter((x) => x.b == B.id).length;
  const t = B.c.reduce((n, c) => n + (c.t == 'rep' ? (c.min ? 1 : 0) : c.r ? 1 : 0), 0);
  return t ? Math.round(((t - Math.min(f, t)) / t) * 100) : 100;
}
function alRotulo(key) {
  const a = String(key).split('.'),
    B = AL_BLOCOS.find((x) => x.id == a[0]);
  if (!B) return key;
  const c = B.c.find((x) => x.k == a[1]);
  if (!c) return key;
  if (a.length == 2) return B.t + ': ' + c.l;
  const s = c.it && c.it.find((x) => x.k == a[3]);
  return B.t + ': ' + (c.n || 'Item') + ' ' + (+a[2] + 1) + ', ' + (s ? s.l : a[3]);
}
/* todas as pendências ("Ainda não sei") com a data em que foram marcadas */
function alPendList(p) {
  return Object.keys(p || {}).map((k) => ({
    key: k,
    l: alRotulo(k),
    desde: (p[k] && p[k].desde) || '',
  }));
}
/* ---------- cronograma: linha do tempo ---------- */
function alLinha(r) {
  r = r || {};
  const H = r.horarios || {},
    L = r.local || {},
    HO = r.hosp || {};
  const S0 = alMin(H.show_ini);
  const ref = S0 == null ? null : S0 < 360 ? S0 + 1440 : S0;
  const N = (t) => {
    const m = alMin(t);
    if (m == null) return null;
    return ref != null && ref >= 720 && m < 360 ? m + 1440 : m;
  };
  const out = [],
    add = (m, t, q, z, tipo) => {
      if (m != null) out.push({ m, t, q: q || '', z: z || '', tipo: tipo || '' });
    };
  const dur = +H.duracao || 0,
    show = N(H.show_ini);
  add(N(H.chegada_art), 'Chegada do artista e da banda ao local', '', '', 'art');
  add(
    N(H.chegada_tec),
    'Chegada da equipe técnica',
    r.forn && r.forn.som_resp,
    r.forn && r.forn.som_zap,
    'tec'
  );
  add(
    N(H.liberacao),
    'Palco liberado para montagem',
    r.ident && r.ident.prod_nome,
    r.ident && r.ident.prod_zap,
    'tec'
  );
  const cg = r.carreg || {};
  add(
    N(cg.chegada),
    'Chegada dos carregadores' + (cg.ponto ? ' (' + cg.ponto + ')' : ''),
    cg.resp,
    cg.zap,
    'carga'
  );
  const F = r.forn || {};
  [
    ['som', 'Montagem de som'],
    ['luz', 'Montagem de luz'],
    ['led', 'Montagem de LED'],
  ].forEach(([p, n]) =>
    add(
      N(F[p + '_mont']),
      n + (F[p + '_emp'] ? ' (' + F[p + '_emp'] + ')' : ''),
      F[p + '_resp'],
      F[p + '_zap'],
      'tec'
    )
  );
  add(
    N((r.camarim || {}).refeicao_h),
    'Refeição da equipe' + ((r.camarim || {}).refeicao ? ' (' + r.camarim.refeicao + ')' : ''),
    '',
    '',
    'refeicao'
  );
  let pas = N(H.passagem);
  const pd = +H.passagem_dur || 0,
    portas = N(H.portas);
  if (pas == null && portas != null) pas = portas - 60 - pd;
  add(pas, 'Passagem de som' + (pd ? ' (' + pd + ' min)' : ''), F.som_resp, F.som_zap, 'som');
  if (pas != null && pd) add(pas + pd, 'Fim da passagem de som', '', '', 'som');
  add(portas, 'Abertura de portas', '', '', 'portas');
  const at = (r.atracoes && r.atracoes.lista) || [];
  let fimAnt = null;
  at.forEach((a, i) => {
    const ini = N(a.horario);
    if (ini == null && !a.nome) return;
    add(
      ini,
      i +
        1 +
        'ª atração: ' +
        (a.nome || 'sem nome') +
        (a.duracao ? ' (' + a.duracao + ' min)' : ''),
      a.nome,
      a.contato,
      'atr'
    );
  });
  add(
    show,
    'SHOW: ' + ((r.ident && r.ident.evento) || 'show') + (dur ? ' (' + dur + ' min)' : ''),
    r.ident && r.ident.contratante,
    r.ident && r.ident.zap,
    'show'
  );
  if (show != null && dur) add(show + dur, 'Fim previsto do show', '', '', 'show');
  add(
    N(H.hardstop) +
      (r.ident &&
      H.hardstop_data &&
      r.ident.data &&
      H.hardstop_data > r.ident.data &&
      N(H.hardstop) < 1440
        ? 1440
        : 0),
    'HARD STOP',
    '',
    '',
    'stop'
  );
  add(N(H.desmont) ?? N(H.hardstop), 'Início da desmontagem', '', '', 'tec');
  add(
    N(HO.checkin),
    'Check-in do hotel' + (HO.hotel ? ' (' + HO.hotel + ')' : ''),
    HO.hotel,
    HO.hotel_tel,
    'hotel'
  );
  const tr = +HO.tempo || 0,
    ch = N(H.chegada_tec);
  ((r.transp && r.transp.vans) || []).forEach((v, i) => {
    let s = N(v.saida),
      calc = false;
    if (s == null && tr && (ch != null || pas != null)) {
      s = (ch != null ? ch : pas - 30) - tr - 15;
      calc = true;
    }
    if (s != null)
      add(
        s,
        'Van ' +
          (i + 1) +
          ' sai do hotel' +
          (calc ? ' (calculado: trajeto + 15 min)' : '') +
          (v.rota ? ' · ' + v.rota : ''),
        v.motorista,
        v.zap,
        'van'
      );
  });
  ((r.transp && r.transp.chegadas) || []).forEach((x) =>
    add(
      N(x.horario),
      (x.tipo || 'Chegada') +
        (x.aero ? ' em ' + x.aero : '') +
        (x.voo ? ' · voo ' + x.voo : '') +
        (x.recebe ? ' · ' + x.recebe : ''),
      x.recebe,
      '',
      'voo'
    )
  );
  out.sort((a, b) => a.m - b.m);
  return out;
}
/* ---------- alertas ---------- */
function alAlertas(r, d, p) {
  r = r || {};
  const A = [],
    H = r.horarios || {},
    F = r.forn || {},
    HO = r.hosp || {};
  const S0 = alMin(H.show_ini);
  const ref = S0 == null ? null : S0 < 360 ? S0 + 1440 : S0;
  const N = (t) => {
    const m = alMin(t);
    if (m == null) return null;
    return ref != null && ref >= 720 && m < 360 ? m + 1440 : m;
  };
  const alta = (t) => A.push({ n: 'alta', t }),
    med = (t) => A.push({ n: 'media', t });
  const show = N(H.show_ini),
    dur = +H.duracao || 0,
    stop = N(H.hardstop),
    pas = N(H.passagem),
    pd = +H.passagem_dur || 0,
    portas = N(H.portas);
  if (pas != null && portas != null && pas + pd > portas)
    alta(
      'A passagem de som termina às ' +
        alHm(pas + pd) +
        ', depois da abertura de portas (' +
        alHm(portas) +
        ').'
    );
  if (show != null && stop != null && dur && show + dur > stop)
    alta('O show termina às ' + alHm(show + dur) + ', depois do hard stop (' + alHm(stop) + ').');
  const lim = /(\d{1,2})\s*[:h]\s*(\d{2})?/.exec((r.local || {}).som_lim || '');
  if (lim && show != null && dur) {
    const l = N(String(lim[1]).padStart(2, '0') + ':' + (lim[2] || '00'));
    if (l != null && show + dur > l && l >= show)
      alta('O show passa do horário de silêncio informado (' + alHm(l) + ').');
  }
  const at = ((r.atracoes || {}).lista || []).filter((a) => a && a.nome);
  for (let i = 0; i < at.length; i++) {
    const a = at[i],
      ini = N(a.horario),
      du = +a.duracao || 0,
      tr = +a.troca || 0;
    if (ini == null || !du) continue;
    const fim = ini + du + tr;
    const nx = i + 1 < at.length ? N(at[i + 1].horario) : show;
    if (nx != null && fim > nx)
      alta(
        'Palco não fecha: ' +
          a.nome +
          ' + troca termina às ' +
          alHm(fim) +
          ' e a próxima atração começa às ' +
          alHm(nx) +
          '.'
      );
  }
  if (at.length) {
    const u = at[at.length - 1],
      iu = N(u.horario);
    if (show != null && iu != null && iu >= show && !/show/i.test(u.nome || ''))
      med('A última atração começa depois do show contratado: confira a ordem.');
  }
  const vans = ((r.transp || {}).vans || []).filter(
    (v) => v && Object.values(v).some((x) => !alVazio(x))
  );
  const tr = +HO.tempo || 0,
    ch = N(H.chegada_tec);
  vans.forEach((v, i) => {
    const s = N(v.saida);
    if (s != null && tr && ch != null && s + tr > ch)
      alta(
        'A Van ' +
          (i + 1) +
          ' sai às ' +
          alHm(s) +
          ' e leva ' +
          tr +
          ' min: chega depois da equipe técnica (' +
          alHm(ch) +
          ').'
      );
  });
  const cap = vans.reduce((n, v) => n + (+v.cap || 0), 0),
    eq = +(r.equipe || {}).qtd || 0;
  if (eq && vans.length && vans.every((v) => +v.cap) && cap < eq)
    alta('As vans levam ' + cap + ' pessoas e a equipe tem ' + eq + '.');
  [
    ['som', 'Som'],
    ['luz', 'Luz'],
    ['led', 'LED'],
  ].forEach(([p, n]) => {
    if (F[p + '_emp'] && alVazio(F[p + '_zap'])) med(n + ': fornecedor sem WhatsApp.');
    if (F[p + '_rider'] == 'Não' || F[p + '_rider'] == 'Parcial')
      med(
        n +
          ': rider técnico ' +
          (F[p + '_rider'] == 'Não' ? 'não atendido' : 'atendido só em parte') +
          '.'
      );
  });
  const ci = N(HO.checkin);
  if (ci != null && vans.length) {
    const sv = vans.map((v) => N(v.saida)).filter((x) => x != null);
    if (sv.length && Math.min(...sv) < ci && alVazio(HO.early))
      med(
        'A equipe pode chegar ao hotel antes do check-in (' +
          alHm(ci) +
          '). Combine early check-in.'
      );
  }
  const c1 = ((r.ident || {}).cidade || '').split('-')[0].trim().toLowerCase(),
    c2 = (HO.hotel_cidade || '').split('-')[0].trim().toLowerCase();
  const tt = parseInt(String(HO.tempo || '').replace(/\D/g, ''), 10);
  const ttn = isNaN(tt) ? null : tt;
  if (ttn != null && ttn > 60)
    med(
      'O hotel fica a ' +
        tt +
        ' min do local do show (informado pelo contratante). Confira o trajeto e o horário das vans.'
    );
  else if (ttn == null && c1 && c2 && c1 != c2)
    med(
      'Hotel (' +
        HO.hotel_cidade +
        ') e evento (' +
        r.ident.cidade +
        ') em cidades diferentes e sem tempo de trajeto informado. Confirme o tempo até o local.'
    );
  if (d != null && d <= 7 && d >= 0) {
    const f = alFaltas(r, p);
    if (f.length)
      med(
        'Faltam ' +
          f.length +
          ' campos obrigatórios e o show é ' +
          (d == 0 ? 'hoje' : d == 1 ? 'amanhã' : 'em ' + d + ' dias') +
          '.'
      );
  }
  return A;
}
/* ---------- ficha -> show do cronograma ---------- */
function alShow(r) {
  r = r || {};
  const I = r.ident || {},
    L = r.local || {},
    H = r.horarios || {},
    HO = r.hosp || {},
    T = r.transp || {},
    F = r.forn || {},
    tl = alLinha(r);
  const lin = (t) =>
    tl
      .filter((x) => t.includes(x.tipo))
      .map((x) => alHm(x.m) + ' · ' + x.t + (x.q ? ' (' + x.q + (x.z ? ' ' + x.z : '') + ')' : ''));
  const vans = (T.vans || [])
    .map((v, i) => ({
      v,
      i,
      s: alLinha({ horarios: H, hosp: HO, transp: { vans: [v] } }).find((x) => x.tipo == 'van'),
    }))
    .filter((x) => x.s);
  const saidas = vans
    .map(
      (x) =>
        alHm(x.s.m) +
        ' · Van ' +
        (x.i + 1) +
        ' sai do hotel' +
        (x.v.motorista ? ' (motorista ' + x.v.motorista + (x.v.zap ? ' ' + x.v.zap : '') + ')' : '')
    )
    .join('\n');
  const contatos = [
    ['Contratante', I.contratante, I.zap],
    ['Produtor da casa', I.prod_nome, I.prod_zap],
    ['Som', F.som_resp, F.som_zap],
    ['Luz', F.luz_resp, F.luz_zap],
    ['LED', F.led_resp, F.led_zap],
    ['Carregadores', (r.carreg || {}).resp, (r.carreg || {}).zap],
    ['Produtor executivo', (r.prod || {}).exec_nome, (r.prod || {}).exec_zap],
    ['Stage manager', (r.prod || {}).sm_nome, (r.prod || {}).sm_zap],
    ['Segurança', (r.prod || {}).seg_nome, (r.prod || {}).seg_zap],
    ['Portaria', (r.prod || {}).port_nome, (r.prod || {}).port_zap],
    ['Emergência', (r.conting || {}).em_nome, (r.conting || {}).em_zap],
  ]
    .filter((x) => x[1])
    .map((x) => x[0] + ': ' + x[1] + (x[2] ? ' · ' + x[2] : ''))
    .join('\n');
  const at = ((r.atracoes || {}).lista || [])
    .filter((a) => a && a.nome)
    .map(
      (a) =>
        (a.horario ? a.horario + ' · ' : '') +
        a.nome +
        (a.duracao ? ' (' + a.duracao + ' min)' : '')
    )
    .join('\n');
  const o = {
    data: alDataBr(I.data),
    cidade: I.cidade || '',
    show: H.show_ini || '',
    duracao: H.duracao ? String(H.duracao) : '',
    local: L.nome || '',
    endereco: (L.endereco || '').replace(/\n+/g, ', '),
    hotel: HO.hotel || '',
    hotelEnd: (HO.hotel_end || '').replace(/\n+/g, ', '),
  };
  const hi = [
    HO.checkin && 'check-in ' + HO.checkin,
    HO.checkout && 'check-out ' + HO.checkout,
    HO.tempo && HO.tempo + ' min até o local',
  ]
    .filter(Boolean)
    .join(', ');
  if (hi) o.hotelInfo = hi;
  const pas = lin(['tec', 'carga', 'som', 'portas']).join('\n');
  if (pas) o.passagem = pas;
  if (saidas) o.saidas = saidas;
  const vo = lin(['voo']).join('\n');
  if (vo) o.trechos = vo;
  if (at) o.atracoes = at;
  if ((r.equipe || {}).lista) o.equipe = r.equipe.lista;
  if (contatos) o.contatos = contatos;
  const ig = L.ig || I.ig_evento;
  if (ig) o.instagram = ig;
  const ob = [
    L.ref && 'Referência: ' + L.ref,
    H.hardstop && 'Hard stop: ' + H.hardstop,
    (r.conting || {}).plano && 'Plano de contingência: ' + r.conting.plano,
  ]
    .filter(Boolean)
    .join('\n');
  if (ob) o.obs = ob;
  Object.keys(o).forEach((k) => {
    if (alVazio(o[k])) delete o[k];
  });
  return o;
}
if (typeof window !== 'undefined') {
  window.AL = {
    rotulo: alRotulo,
    pendList: alPendList,
    STATUS: AL_STATUS,
    BLOCOS: AL_BLOCOS,
    faltas: alFaltas,
    pct: alPct,
    bpct: alBlocoPct,
    linha: alLinha,
    alertas: alAlertas,
    show: alShow,
    tel: alTel,
    hm: alHm,
    min: alMin,
    dataBr: alDataBr,
  };
}
