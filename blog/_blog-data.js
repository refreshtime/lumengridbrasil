/* LumenGrid Blog — Metadados dos artigos
   Atualizar este arquivo ao publicar ou editar artigos.
   Usado por blog/index.html para gerar os cards dinamicamente. */

const BLOG_POSTS = [
  {
    slug: "quantas-placas-solares-preciso",
    titulo: "Quantas placas solares preciso para a minha casa?",
    excerpt: "A resposta não está no valor da sua conta — está no consumo em kWh. Veja como calcular o número certo de placas sem contratar mais do que precisa.",
    categoria: "Solar On-Grid",
    catSlug: "solar",
    data: "2026-09-10",
    dataDisplay: "10 set 2026",
    leitura: "7 min",
    coverGradient: "linear-gradient(135deg,#F57832 0%,#c65d2d 40%,#1a0a00 100%)",
    coverImg: "placas-solares-telhado.webp",
    coverIcon: "sun"
  },
  {
    slug: "conta-luz-com-energia-solar",
    titulo: "Por que ainda recebo conta de luz depois de instalar energia solar?",
    excerpt: "A ANEEL exige uma cobrança mínima de todos os clientes, mesmo com painéis solares. Entenda o que é a taxa de disponibilidade e quanto você ainda vai pagar.",
    categoria: "Solar On-Grid",
    catSlug: "solar",
    data: "2026-09-18",
    dataDisplay: "18 set 2026",
    leitura: "6 min",
    coverGradient: "linear-gradient(135deg,#2d4a22 0%,#1a3010 50%,#111 100%)",
    coverImg: "conta-luz-painel-solar.webp",
    coverIcon: "bolt"
  },
  {
    slug: "falta-luz-energia-solar",
    titulo: "Quem tem energia solar fica sem luz quando falta energia?",
    excerpt: "Depende do tipo de sistema. Sistema on-grid desliga por segurança. Sistema híbrido com baterias continua funcionando. Entenda por quê.",
    categoria: "Solar On-Grid",
    catSlug: "solar",
    data: "2026-09-25",
    dataDisplay: "25 set 2026",
    leitura: "5 min",
    coverGradient: "linear-gradient(135deg,#111 0%,#1a1a2e 50%,#16213e 100%)",
    coverImg: "falta-luz-energia-solar.webp",
    coverIcon: "zap"
  },
  {
    slug: "energia-solar-gerando-menos",
    titulo: "Minha energia solar está gerando menos. Como identificar a causa?",
    excerpt: "Queda na geração pode ter 5 causas principais. Algumas você resolve em minutos, outras precisam de técnico. Veja como diagnosticar pelo app do inversor.",
    categoria: "Solar On-Grid",
    catSlug: "solar",
    data: "2026-10-02",
    dataDisplay: "2 out 2026",
    leitura: "8 min",
    coverGradient: "linear-gradient(135deg,#F57832 0%,#9a3010 60%,#111 100%)",
    coverImg: "inspecao-paineis-solares.webp",
    coverIcon: "trend"
  },
  {
    slug: "bateria-5kwh-autonomia",
    titulo: "Quanto tempo uma bateria de 5 kWh mantém a casa sem luz?",
    excerpt: "Uma bateria de 5 kWh pode durar de 4 a 20 horas dependendo das cargas ligadas. Veja como calcular a autonomia real para o seu consumo.",
    categoria: "Sistema Híbrido",
    catSlug: "hibrido",
    data: "2026-10-09",
    dataDisplay: "9 out 2026",
    leitura: "7 min",
    coverGradient: "linear-gradient(135deg,#0f3460 0%,#16213e 50%,#1a1a2e 100%)",
    coverImg: "bateria-residencial-5kwh.webp",
    coverIcon: "battery"
  },
  {
    slug: "adicionar-bateria-sistema-solar",
    titulo: "Já tenho placas solares. Posso acrescentar baterias?",
    excerpt: "Sim, mas o processo depende do inversor que você já tem. Inversores string on-grid precisam ser substituídos ou complementados. Veja o que verificar.",
    categoria: "Sistema Híbrido",
    catSlug: "hibrido",
    data: "2026-10-16",
    dataDisplay: "16 out 2026",
    leitura: "6 min",
    coverGradient: "linear-gradient(135deg,#1a2a40 0%,#0f3460 60%,#F57832 100%)",
    coverImg: "bateria-integrada-solar.webp",
    coverIcon: "battery"
  },
  {
    slug: "apartamento-bateria-apagao",
    titulo: "Moro em apartamento. Como manter geladeira e internet no apagão?",
    excerpt: "Sem telhado disponível para painéis, a solução é uma bateria que carrega pela rede elétrica comum. Nenhuma obra estrutural necessária.",
    categoria: "Sistema Híbrido",
    catSlug: "hibrido",
    data: "2026-10-23",
    dataDisplay: "23 out 2026",
    leitura: "6 min",
    coverGradient: "linear-gradient(135deg,#1a1a2e 0%,#2d1b4e 50%,#0f3460 100%)",
    coverImg: "apartamento-apagao.webp",
    coverIcon: "home"
  },
  {
    slug: "creditos-energia-solar-outro-imovel",
    titulo: "Posso usar energia solar da chácara no apartamento?",
    excerpt: "Sim. A ANEEL permite autoconsumo remoto desde 2012 (aperfeiçoado em 2023). Os créditos gerados na chácara abatam a conta do apartamento automaticamente.",
    categoria: "Regulação",
    catSlug: "regulacao",
    data: "2026-11-06",
    dataDisplay: "6 nov 2026",
    leitura: "7 min",
    coverGradient: "linear-gradient(135deg,#2d4a22 0%,#1a3010 40%,#111111 100%)",
    coverImg: "creditos-chacara-cidade.webp",
    coverIcon: "grid"
  },
  {
    slug: "carregador-carro-eletrico-condominio",
    titulo: "Carregador de carro elétrico na vaga do condomínio em SP: como funciona?",
    excerpt: "A Lei 17.199/2019 garante o direito de instalar ponto de carga na vaga privativa em SP. Sem necessidade de aprovação em assembleia para vaga própria.",
    categoria: "Eletromobilidade",
    catSlug: "ev",
    data: "2026-11-13",
    dataDisplay: "13 nov 2026",
    leitura: "6 min",
    coverGradient: "linear-gradient(135deg,#003d2d 0%,#005c40 40%,#111 100%)",
    coverImg: "carro-eletrico-condominio.webp",
    coverIcon: "ev"
  },
  {
    slug: "bateria-elevador-bomba-condominio",
    titulo: "Bateria para elevador e bomba d'água no condomínio: o que é necessário?",
    excerpt: "Dimensionar um sistema de backup para condomínio exige cálculo de partida dos motores, não apenas consumo contínuo. Veja o que é necessário por equipamento.",
    categoria: "Sistema Híbrido",
    catSlug: "hibrido",
    data: "2026-11-20",
    dataDisplay: "20 nov 2026",
    leitura: "8 min",
    coverGradient: "linear-gradient(135deg,#1a1a1a 0%,#2d1b00 50%,#4a2c00 100%)",
    coverImg: "elevador-condominio.webp",
    coverIcon: "building"
  },
  {
    slug: "freezers-comercio-apagao",
    titulo: "Como manter freezers e câmaras frias funcionando durante queda de energia?",
    excerpt: "Prejuízo de alimentos é a maior perda de um comércio em apagões. Um sistema de backup bem dimensionado protege o estoque e paga-se em poucos eventos.",
    categoria: "Comercial",
    catSlug: "comercial",
    data: "2026-11-27",
    dataDisplay: "27 nov 2026",
    leitura: "7 min",
    coverGradient: "linear-gradient(135deg,#111 0%,#1a0a0a 40%,#2d1500 100%)",
    coverImg: "freezers-comercio.webp",
    coverIcon: "commercial"
  },
  {
    slug: "bateria-horario-ponta-empresa",
    titulo: "Usar bateria para cortar o horário de ponta vale a pena para empresa?",
    excerpt: "A diferença entre a tarifa no horário de ponta e fora dela pode chegar a 5×. Empresas com alto consumo entre 18h e 21h têm o melhor retorno.",
    categoria: "Comercial",
    catSlug: "comercial",
    data: "2026-12-03",
    dataDisplay: "3 dez 2026",
    leitura: "8 min",
    coverGradient: "linear-gradient(135deg,#111 0%,#2d1b00 50%,#F57832 100%)",
    coverImg: "medicao-eletrica-ponta.webp",
    coverIcon: "commercial"
  },
  {
    slug: "energia-solar-vale-pena-sp",
    titulo: "Energia solar vale a pena em São Paulo depois do reajuste da Enel?",
    excerpt: "A ANEEL aprovou 10,18% de reajuste para a Enel SP em 2026. Veja o cálculo real de payback, o impacto do Fio B e quando o solar fecha a conta no estado com tarifa mais cara.",
    categoria: "Solar On-Grid",
    catSlug: "solar",
    data: "2026-12-07",
    dataDisplay: "7 dez 2026",
    leitura: "7 min",
    coverGradient: "linear-gradient(135deg,#c65d10 0%,#8a3a00 40%,#1a0d00 100%)",
    coverIcon: "sun"
  },
  {
    slug: "leilao-baterias-brasil-2026",
    titulo: "O Brasil contratou quase 3 GW em baterias em uma semana. O que isso significa para você?",
    excerpt: "Dois leilões históricos em dezembro de 2026: 93 projetos, R$ 20 bilhões em investimentos. O que a decisão do governo revela sobre o futuro da energia — e o que já está disponível agora.",
    categoria: "Regulação",
    catSlug: "regulacao",
    data: "2026-12-07",
    dataDisplay: "7 dez 2026",
    leitura: "6 min",
    coverGradient: "linear-gradient(135deg,#0d2240 0%,#1a3a60 45%,#0a1a30 100%)",
    coverIcon: "battery"
  }
];

/* Ícones SVG por categoria (usados nos cards e covers) */
const BLOG_ICONS = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
  battery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="2" y="7" width="18" height="11" rx="2"/><path d="M22 11v3"/><path d="M7 11v2M12 10v4"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M13 2L4.09 12.26a1 1 0 0 0 .91 1.74H12l-1 8 8.91-10.26a1 1 0 0 0-.91-1.74H12l1-8z"/></svg>',
  zap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M13 2L4.09 12.26a1 1 0 0 0 .91 1.74H12l-1 8 8.91-10.26a1 1 0 0 0-.91-1.74H12l1-8z"/></svg>',
  trend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  ev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M5 18H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3.19"/><path d="M15 6h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3.19"/><line x1="11" y1="6" x2="7" y2="12"/><line x1="13" y1="12" x2="9" y2="18"/></svg>',
  building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
  commercial: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><rect x="9" y="13" width="6" height="8"/></svg>'
};
