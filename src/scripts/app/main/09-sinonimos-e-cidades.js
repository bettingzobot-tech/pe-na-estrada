/* ===== Memória de sinônimos (invisível ao cliente) =====
   Reconhece rótulos escritos de jeitos diferentes e os traduz para os que o leitor básico já entende.
   Também reconhece nomes de cidade soltos. Não inventa dado: só reescreve o rótulo ou corrige maiúsculas/acentos. */
const nz = (s) =>
  String(s == null ? '' : s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9@]+/g, ' ')
    .trim();
const SIN_TEMPO = /^\s*\d{1,2}\s*(?::\s*\d\d|h\s*\d{0,2})(?!\d)/i;
const SIN = [
  [
    'Hotel',
    0,
    'hospedagem|hospedagem do time|hospedagem da banda|hospedagem da equipe|hospedagem hotel|hospedagem reservada|pousada|hostel|alojamento|acomodacao|acomodacoes|estadia|onde ficar|onde vamos ficar|onde ficamos|onde ficam|hotel do time|hotel da equipe|hotel da banda|hotel reservado|hotel de hospedagem',
  ],
  [
    'Endereço',
    0,
    'endereco do local|endereco do show|endereco do evento|endereco da casa|endereco do espaco|end|ender|rua|logradouro|localizacao|onde fica|address|local endereco',
  ],
  [
    'Local do show',
    0,
    'local do evento|local do espetaculo|local da apresentacao|nome do local|casa de show|casa de shows|casa de espetaculos|casa|venue|onde e o show|onde sera o show|onde vai ser o show|local de apresentacao|espaco do show',
  ],
  [
    'Local do show',
    1,
    'teatro|arena|estadio|ginasio|clube|parque|espaco|centro de eventos|centro de convencoes|casa noturna|bar|cervejaria|autodromo|hipodromo|expo|recinto',
  ],
  [
    'Cidade',
    0,
    'municipio|localidade|cidade do show|cidade da apresentacao|cidade do evento|city|cidade uf|cidade e uf|cidade estado|praca',
  ],
  [
    'Atrações',
    0,
    'atracao|atracoes do dia|line up|lineup|lineup do dia|artistas|artistas do dia|artista convidado|convidados|convidado|banda de abertura|bandas de abertura|show de abertura|programacao|elenco|apresentacoes|quem toca|quem se apresenta',
  ],
  [
    'Clima',
    0,
    'previsao do clima|meteorologia|temperatura|weather|clima previsto|previsao meteorologica',
  ],
  [
    'Instagram',
    0,
    'insta|ig|instagram oficial|perfil|perfil no instagram|rede social|redes sociais|arroba',
  ],
  [
    'Voo',
    0,
    'aereo|aereos|aereo ida|voos|flight|passagem|passagens|trecho aereo|aviao|bilhete aereo|passagens aereas|companhia aerea|voo ida e volta',
  ],
  [
    'Localizador',
    0,
    'pnr|codigo da reserva|codigo de reserva|cod da reserva|cod reserva|codigo reserva|reserva aerea|booking|e ticket|eticket|bilhete|numero da reserva|n da reserva|localizador da reserva',
  ],
  [
    'Van',
    2,
    'traslado|translado|transfer|micro onibus|microonibus|micro|carro|deslocamento|transporte|traslado aeroporto|transfer aeroporto|veiculo',
  ],
  [
    'Equipe',
    0,
    'crew|staff|tecnico|equipe tecnica|equipe de apoio|equipe de som|equipe de luz|time tecnico|integrantes|musicos|comitiva|equipe de producao|turma|pessoal tecnico|quem vai|quem viaja|lista de pessoas|lista de nomes',
  ],
  [
    'Contato',
    2,
    'telefone|tel|fone|celular|cel|whatsapp|zap|wpp|whats|zap do produtor|telefone do produtor|telefone do local|contato do produtor|contato da casa|contato do local|contato de emergencia|emergencia',
  ],
  [
    'Passagem de som',
    0,
    'soundcheck|sound check|checagem de som|teste de som|prova de som|passagem som|passagem do som|pass de som|check de som',
  ],
  [
    'Quartos',
    0,
    'rooming|rooming list|roominglist|distribuicao de quartos|divisao de quartos|quartos reservados|apartamentos|acomodacao dos quartos|distribuicao dos quartos',
  ],
  [
    'Ida para o show',
    0,
    'saida para o show|saida pro show|saida p show|traslado para o show|transfer para o show|ida ao local|ida pro local|ida para o local|saida para o local|saida pro local|ida p show|saida do hotel para o show|saida do hotel pro show|saida hotel show',
  ],
  [
    'Horário do show',
    3,
    'hora do show|horario de inicio|inicio do show|inicio|comeco do show|show comeca|show comeca as|horario de apresentacao|hora da apresentacao|hora de inicio|horario da apresentacao',
  ],
];
const SINMAP = {},
  SINSEM = {};
SIN.forEach(([o, m, al]) =>
  al.split('|').forEach((a) => {
    SINMAP[a] = [o, m];
    if (
      m !== 1 &&
      m !== 3 &&
      /^(hospedagem|alojamento|acomodacao|acomodacoes|estadia|casa de show|casa de shows|venue|municipio|endereco do local|endereco do show|soundcheck|sound check|checagem de som|teste de som|prova de som|rooming list|rooming|logradouro|crew|staff)$/.test(
        a
      )
    )
      SINSEM[a] = [o, m];
  })
);
const SINSEMK = Object.keys(SINSEM).sort((a, b) => b.split(' ').length - a.split(' ').length);
function sinRot1(q) {
  const m = /^([^:：=]{1,34}?)\s*[:：=]\s*(\S.*)$/u.exec(q);
  if (m) {
    const lab = nz(m[1]),
      e = SINMAP[lab];
    if (e) {
      const [o, md] = e,
        v = m[2];
      if (/^(tempo)$/.test(lab)) return q;
      if (md == 3) return SIN_TEMPO.test(v) ? o + ': ' + v : q;
      if (lab == 'ig' && !/@|[a-z0-9._]{3,}/i.test(v)) return q;
      if (
        o == 'Localizador' &&
        (lab == 'bilhete' || lab == 'booking') &&
        !/^[A-Za-z0-9]{5,9}\b/.test(v)
      )
        return q;
      if (md == 1) return o + ': ' + m[1].trim() + ' ' + v;
      if (md == 2) return o + ' (' + m[1].trim().toLowerCase() + '): ' + v;
      return o + ': ' + v;
    }
    if (lab == 'reserva' && /^[A-Z0-9]{6}\b/.test(m[2])) return 'Localizador: ' + m[2];
    if (lab == 'tempo' && !/\d+\s*(h|min|km)/i.test(m[2])) return 'Clima: ' + m[2];
    return q;
  }
  const w = q.split(/\s+/),
    nw = nz(q).split(' ');
  for (const k of SINSEMK) {
    const n = k.split(' ').length;
    if (w.length > n && nw.slice(0, n).join(' ') == k) {
      const rest = w
        .slice(n)
        .join(' ')
        .replace(/^[\s\-–]+/, '');
      if (!rest) return q;
      const [o] = SINSEM[k];
      if (o == 'Passagem de som' || o == 'Quartos') return o + ' ' + rest;
      return o + ': ' + rest;
    }
  }
  return q;
}
function sinRot(q) {
  return q
    .split(/\s*[|;]\s+(?=[^:|;]{1,34}:)/)
    .map(sinRot1)
    .join(' | ');
}
const UFN = {
  acre: 'AC',
  alagoas: 'AL',
  amapa: 'AP',
  amazonas: 'AM',
  bahia: 'BA',
  ceara: 'CE',
  'distrito federal': 'DF',
  'espirito santo': 'ES',
  goias: 'GO',
  maranhao: 'MA',
  'mato grosso': 'MT',
  'mato grosso do sul': 'MS',
  'minas gerais': 'MG',
  para: 'PA',
  paraiba: 'PB',
  parana: 'PR',
  pernambuco: 'PE',
  piaui: 'PI',
  'rio de janeiro': 'RJ',
  'rio grande do norte': 'RN',
  'rio grande do sul': 'RS',
  rondonia: 'RO',
  roraima: 'RR',
  'santa catarina': 'SC',
  'sao paulo': 'SP',
  sergipe: 'SE',
  tocantins: 'TO',
};
const CIDS = {};
(
  'Rio Branco;Maceió;Macapá;Manaus;Salvador;Fortaleza;Brasília;Vitória;Goiânia;São Luís;Cuiabá;Campo Grande;Belo Horizonte;Belém;João Pessoa;Curitiba;Recife;Teresina;Rio de Janeiro;Natal;Porto Alegre;Porto Velho;Boa Vista;Florianópolis;São Paulo;Aracaju;Palmas;' +
  'Campinas;Santos;Guarulhos;Ribeirão Preto;Sorocaba;São José do Rio Preto;São José dos Campos;Jundiaí;Bauru;Piracicaba;Presidente Prudente;Marília;Araçatuba;Franca;São Bernardo do Campo;Santo André;Osasco;Taubaté;Limeira;Americana;Barretos;Araraquara;São Carlos;Botucatu;Atibaia;Guarujá;São Vicente;Praia Grande;Ubatuba;' +
  'Niterói;Petrópolis;Nova Iguaçu;Duque de Caxias;Campos dos Goytacazes;Volta Redonda;Macaé;Cabo Frio;Angra dos Reis;Búzios;Resende;Teresópolis;Nova Friburgo;' +
  'Uberlândia;Uberaba;Juiz de Fora;Contagem;Betim;Montes Claros;Ipatinga;Governador Valadares;Divinópolis;Poços de Caldas;Varginha;Pouso Alegre;Patos de Minas;Sete Lagoas;Ouro Preto;Lavras;Araxá;Itabira;Teófilo Otoni;Barbacena;' +
  'Vila Velha;Cariacica;Linhares;Cachoeiro de Itapemirim;Guarapari;Londrina;Maringá;Ponta Grossa;Cascavel;Foz do Iguaçu;Guarapuava;Paranaguá;Toledo;Apucarana;Umuarama;' +
  'Joinville;Blumenau;Balneário Camboriú;Itajaí;Chapecó;Criciúma;Lages;Jaraguá do Sul;Camboriú;Caxias do Sul;Pelotas;Canoas;Santa Maria;Gramado;Novo Hamburgo;Passo Fundo;Santa Cruz do Sul;Uruguaiana;Bagé;' +
  'Anápolis;Aparecida de Goiânia;Rio Verde;Catalão;Itumbiara;Jataí;Caldas Novas;Luziânia;Rondonópolis;Sinop;Várzea Grande;Tangará da Serra;Sorriso;Lucas do Rio Verde;Dourados;Três Lagoas;Corumbá;Ponta Porã;' +
  'Feira de Santana;Vitória da Conquista;Camaçari;Itabuna;Ilhéus;Juazeiro;Porto Seguro;Barreiras;Lauro de Freitas;Paulo Afonso;Teixeira de Freitas;Jequié;Alagoinhas;Lagarto;Itabaiana;Arapiraca;Caruaru;Petrolina;Olinda;Jaboatão dos Guararapes;Garanhuns;Juazeiro do Norte;Sobral;Caucaia;Crato;Campina Grande;Patos;Mossoró;Parnamirim;Parnaíba;Imperatriz;Timon;Santarém;Marabá;Parauapebas;Castanhal;Ananindeua;Parintins;Araguaína;Gurupi;Ji-Paraná;Ariquemes;Cruzeiro do Sul;Paranavaí;Navegantes;Itapema;Bombinhas;Penha;Guaratuba;Matinhos;Caraguatatuba;São Sebastião;Ilhabela;Bertioga;Mongaguá;Itanhaém;Peruíbe;Arraial do Cabo;Rio das Ostras;Paraty;Maricá;Saquarema;Maragogi;Canela;Bento Gonçalves;Garibaldi;Pomerode;Conselheiro Lafaiete;Riviera de São Lourenço;Votuporanga;Catanduva;Jaú;Lins;Ourinhos;Assis;Birigui;Tupã;Dracena;Fernandópolis;Mogi das Cruzes;Suzano;Itu;Indaiatuba;Rio Claro;Mogi Guaçu;Pindamonhangaba;Guaratinguetá;Barra Mansa;Três Rios;Itaperuna;Muriaé;Manhuaçu;Itajubá;São João del Rei;Conselheiro Pena;Unaí;Paracatu;Patrocínio;Ituiutaba;Formiga;Passos;Alfenas;Ponte Nova;Viçosa;Colatina;São Mateus;Cacoal;Vilhena;Rolim de Moura;Redenção;Altamira;Tucuruí;Oiapoque;Coari;Itacoatiara;Bragança;Barcarena;Paragominas;Balsas;Codó;Bacabal;Açailândia;Picos;Floriano;Crateús;Iguatu;Quixadá;Russas;Limoeiro do Norte;Arcoverde;Serra Talhada;Goiana;Vitória de Santo Antão;Palmares;Delmiro Gouveia;Penedo;Estância;Propriá;Simão Dias;Itapetinga;Eunápolis;Valença;Santo Antônio de Jesus;Cruz das Almas;Senhor do Bonfim;Bom Jesus da Lapa;Luís Eduardo Magalhães;Cáceres;Barra do Garças;Primavera do Leste;Naviraí;Maracaju;Sidrolândia;Coxim;Nova Andradina;Rio Brilhante'
)
  .split(';')
  .forEach((n) => (CIDS[nz(n)] = n));
const UFRE = new RegExp(
  '^(.+?)\\s*(?:[-–/,]|\\s)\\s*(' +
    UFS +
    '|' +
    Object.keys(UFN)
      .sort((a, b) => b.length - a.length)
      .join('|') +
    ')$',
  'i'
);
function cidParse(v) {
  v = String(v || '').trim();
  if (!v || v.length > 45 || /\d/.test(v)) return null;
  let nome = v,
    uf = '';
  const m = UFRE.exec(v);
  if (m) {
    const u = m[2],
      U = u.toUpperCase();
    const isUf = new RegExp('^(' + UFS + ')$').test(U);
    const ufv = isUf ? U : UFN[nz(u)];
    if (
      ufv &&
      (CIDS[nz(m[1])] || /[-–/,]/.test(v.slice(m[1].length).slice(0, 3)) || (isUf && u == U))
    ) {
      nome = m[1].trim();
      uf = ufv;
    }
  }
  return { nome, uf, known: CIDS[nz(nome)] || null };
}
function cidFix(v) {
  const p = cidParse(v);
  if (!p) return v;
  if (p.known) return p.known + (p.uf ? ' - ' + p.uf : '');
  if ((p.uf && /^[a-zà-ú.'\- ]+$/.test(p.nome)) || (p.uf && p.nome == p.nome.toUpperCase()))
    return (
      titulo(
        p.nome == p.nome.toUpperCase()
          ? p.nome
          : p.nome
              .replace(/(^|[\s'-])([a-zà-ú])/g, (a, b, c) => b + c.toUpperCase())
              .replace(/\s(De|Da|Do|Das|Dos|E)\b/g, (x) => x.toLowerCase())
      ) +
      ' - ' +
      p.uf
    );
  return v;
}
const cidSolta = (L) => {
  const p = cidParse(L);
  return p && p.known ? p : null;
};
function fixCid(r) {
  (r.shows || []).forEach((s) => {
    if (s.cidade) s.cidade = cidFix(s.cidade);
  });
  return r;
}
