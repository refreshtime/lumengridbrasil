// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  LUMENGRID — Vídeos de Homologação
//  Cole este código em: script.google.com → Novo Projeto → Colar → Implantar
//  Implante como Web App: Executar como "Eu" | Acesso "Qualquer pessoa"
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ────────────────────────────────────────────────
// CONFIGURAÇÃO
// ────────────────────────────────────────────────

const HOMOLAG_SHEET_ID = '1OkoXwfW1oMhQFDRw-mPKQMrk8Y9FClPWIRtZh-lajdM';
const ABA_HOMOLOGACOES = 'Homologações';

// Pasta raiz no Drive (mesma do checklist)
const DRIVE_PASTA_HOMOLAG = 'plan';
// Subpasta dentro de "plan" para homologações
const DRIVE_PASTA_HOMOLAG_SUB = 'homologacao';

// Pasta dedicada de homologação (Form 1 — documentos do cliente)
const DRIVE_PASTA_HOMOLAG_DADOS_ID = '1n3kABE2H3i_1GvQwNVz_IrDR6nU14I8h';

// Destinatário do e-mail automático ao receber homologação
const EMAIL_DESTINO = 'comercial@lumengridbrasil.com.br';

// ────────────────────────────────────────────────
// CABEÇALHOS
// ────────────────────────────────────────────────

const HOMOLAG_HEADERS = [
  'ID', 'Data/Hora Envio', 'Instalador', 'Cliente', 'Endereço',
  'Concessionária', 'Concessionária Texto', 'Data Instalação',
  'Número UC / Protocolo', 'Tipo Ligação',
  'E-mail Cliente', 'Telefone Cliente', 'Coordenadas', 'Disjuntor Padrão',
  'Inversor (Marca/Modelo/Qtd)', 'Módulo (Marca/Modelo/Qtd)',
  'Fatura (link Drive)', 'Documento Titular (link Drive)',
  'Observações Gerais', 'Pasta Drive', 'Qtd Vídeos', 'Vídeos (JSON)', 'Termos Aceitos'
];

// ────────────────────────────────────────────────
// ENDPOINTS
// ────────────────────────────────────────────────

// ────────────────────────────────────────────────
// AUTORIZAÇÃO DE ESCOPOS — rodar UMA VEZ manualmente
// no editor do Apps Script após qualquer novo deploy
// ────────────────────────────────────────────────
function _autorizarEscopos() {
  DriveApp.getRootFolder();
  SpreadsheetApp.openById(HOMOLAG_SHEET_ID);
  DocumentApp.create('_teste_auth').setTrashed(true);
  MailApp.getRemainingDailyQuota();
  Logger.log('Escopos autorizados com sucesso.');
}

function doOptions(e) {
  return ContentService.createTextOutput('').setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  let result;
  try {
    // Aceita tanto form iframe (parameter.payload) quanto fetch (postData.contents)
    const raw = (e.parameter && e.parameter.payload) || (e.postData && e.postData.contents) || '{}';
    const body = JSON.parse(raw);
    const action = body.action || 'save_homologacao';
    if      (action === 'save_homologacao')       result = saveHomologacao(body.data);
    else if (action === 'save_homologacao_dados') result = saveHomologacaoDados(body.data);
    else if (action === 'upload_video')           result = uploadVideoNaPasta(body.data);
    else if (action === 'gerar_upload_urls')      result = gerarUploadUrls(body.data);
    else result = { status: 'error', message: 'Ação desconhecida.' };
  } catch (err) {
    result = { status: 'error', message: err.message };
  }
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'ping';
  let result;
  try {
    if      (action === 'ping')       result = { status: 'ok', message: 'Homologação backend ativo.' };
    else if (action === 'list')       result = listHomologacoes();
    else if (action === 'get_index')  result = getHomologacoesIndex();
    else result = { status: 'error', message: 'Ação desconhecida.' };
  } catch (err) {
    result = { status: 'error', message: err.message };
  }
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ────────────────────────────────────────────────
// SALVAR HOMOLOGAÇÃO
// ────────────────────────────────────────────────

function saveHomologacao(data) {
  const ss = SpreadsheetApp.openById(HOMOLAG_SHEET_ID);
  let sheet = ss.getSheetByName(ABA_HOMOLOGACOES);

  if (!sheet) {
    sheet = ss.insertSheet(ABA_HOMOLOGACOES);
    sheet.appendRow(HOMOLAG_HEADERS);
    sheet.setFrozenRows(1);
    const hr = sheet.getRange(1, 1, 1, HOMOLAG_HEADERS.length);
    hr.setBackground('#F26522');
    hr.setFontColor('#ffffff');
    hr.setFontWeight('bold');
    sheet.setColumnWidth(1, 90);
    sheet.setColumnWidth(2, 160);
    sheet.setColumnWidth(4, 200);
  }

  const id = 'HOM-' + String(sheet.getLastRow()).padStart(4, '0');
  const agora = new Date();

  // Salvar arquivos no Drive (vídeos + documentos)
  let pastaLink = '';
  let faturaLink = '';
  let documentoLink = '';
  const videosInfo = data.videos || [];
  const docsInfo = data.documentos || {};
  let pasta = null;
  try {
    pasta = salvarArquivosNoDrive(data.cliente, data.dataInstalacao, id, videosInfo, docsInfo);
    pastaLink = pasta ? pasta.getUrl() : '';
    faturaLink = pasta ? obterLinkArquivoPasta(pasta, 'fatura') : '';
    documentoLink = pasta ? obterLinkArquivoPasta(pasta, 'documento') : '';
  } catch (driveErr) {
    Logger.log('Drive error: ' + driveErr.message);
  }

  // Resumo dos vídeos para a planilha (sem base64)
  const videosResumo = videosInfo.map(v => ({
    id: v.id,
    nome: v.nome,
    arquivo: v.nomeArquivo || '',
    tamanhoMB: v.tamanhoMB || 0,
    obs: v.obs || '',
    muitoGrande: v.muitoGrande || false
  }));

  const inv = data.inversor || {};
  const mod = data.modulo || {};

  const row = [
    id, agora,
    data.instalador || '',
    data.cliente || '',
    data.endereco || '',
    data.concessionaria || '',
    data.concessionariaTexto || '',
    data.dataInstalacao || '',
    data.protocolo || '',
    data.tipoLigacao || '',
    data.emailCliente || '',
    data.telefoneCliente || '',
    data.coordenadas || '',
    data.disjuntorPadrao || '',
    [inv.marca, inv.modelo, inv.qtd].filter(Boolean).join(' / '),
    [mod.marca, mod.modelo, mod.qtd].filter(Boolean).join(' / '),
    faturaLink,
    documentoLink,
    data.obsGerais || '',
    pastaLink,
    String(videosInfo.length),
    JSON.stringify(videosResumo),
    data.termosAceitos ? 'Sim' : 'Não'
  ];

  sheet.appendRow(row);
  sheet.getRange(sheet.getLastRow(), 1, 1, HOMOLAG_HEADERS.length).setVerticalAlignment('top');

  // Enviar e-mail automático
  try {
    enviarEmailHomologacao(data, pastaLink, id);
  } catch (mailErr) {
    Logger.log('E-mail error: ' + mailErr.message);
  }

  return { status: 'ok', id: id, row: sheet.getLastRow(), pastaLink: pastaLink, pastaId: pasta ? pasta.getId() : '' };
}

// ────────────────────────────────────────────────
// SALVAR ARQUIVOS NO DRIVE (vídeos + documentos)
// ────────────────────────────────────────────────

function salvarArquivosNoDrive(cliente, dataInstalacao, id, videos, docs) {
  const raiz = obterOuCriarPastaHomolag(DRIVE_PASTA_HOMOLAG, DriveApp.getRootFolder());
  const subHomolag = obterOuCriarPastaHomolag(DRIVE_PASTA_HOMOLAG_SUB, raiz);

  const nomePasta = [
    id,
    (cliente || 'sem-nome').replace(/[\/\\:*?"<>|]/g, '_'),
    (dataInstalacao || '')
  ].filter(Boolean).join(' - ');

  const pasta = obterOuCriarPastaHomolag(nomePasta, subHomolag);

  // Salva cada vídeo que tenha base64
  videos.forEach((v, i) => {
    if (!v.base64 || v.muitoGrande) return;
    try {
      const partes = v.base64.split(',');
      const mime = partes[0].match(/:(.*?);/)[1];
      const ext = mime.split('/')[1] || 'mp4';
      const bytes = Utilities.base64Decode(partes[1]);
      const nomeArquivo = (v.nomeArquivo || (v.nome || 'video-' + (i + 1)).replace(/\s+/g, '-'));
      const blob = Utilities.newBlob(bytes, mime, nomeArquivo);
      pasta.createFile(blob);
    } catch (e) {
      Logger.log('Erro ao salvar vídeo ' + i + ': ' + e.message);
    }
  });

  // Cria arquivo listando vídeos muito grandes
  const grandes = videos.filter(v => v.muitoGrande);
  if (grandes.length > 0) {
    const linhas = ['Vídeos não carregados (acima de 50 MB):', ''];
    grandes.forEach(v => {
      linhas.push('- ' + (v.nome || v.id) + ': ' + (v.nomeArquivo || 'arquivo não identificado'));
    });
    pasta.createFile(Utilities.newBlob(linhas.join('\n'), 'text/plain', 'VIDEOS_GRANDES.txt'));
  }

  // Salva documentos (fatura / documento do titular)
  const labelsDoc = { fatura: 'fatura_energia', documento: 'documento_titular' };
  Object.entries(docs || {}).forEach(([tipo, info]) => {
    if (!info || !info.base64 || info.grande) return;
    try {
      const partes = info.base64.split(',');
      const mime = partes[0].match(/:(.*?);/)[1];
      const bytes = Utilities.base64Decode(partes[1]);
      const nomeArquivo = (labelsDoc[tipo] || tipo) + '_' + id + '_' + (info.nome || 'arquivo');
      pasta.createFile(Utilities.newBlob(bytes, mime, nomeArquivo));
    } catch (e) {
      Logger.log('Erro ao salvar doc ' + tipo + ': ' + e.message);
    }
  });

  return pasta;
}

function obterLinkArquivoPasta(pasta, prefixo) {
  try {
    const it = pasta.getFiles();
    while (it.hasNext()) {
      const f = it.next();
      if (f.getName().indexOf(prefixo) === 0) return f.getUrl();
    }
  } catch (e) { /* ignora */ }
  return '';
}

// ────────────────────────────────────────────────
// GERAR URLs DE UPLOAD DIRETO (browser → Drive)
// ────────────────────────────────────────────────

function gerarUploadUrls(data) {
  if (!data.pastaId || !data.videos) return { status: 'error', message: 'Dados incompletos.' };
  const token = ScriptApp.getOAuthToken();
  const urls = [];
  data.videos.forEach(v => {
    try {
      const mime = v.mimeType || 'video/mp4';
      const metadata = JSON.stringify({ name: v.nomeArquivo || (v.id + '.mp4'), parents: [data.pastaId] });
      const resp = UrlFetchApp.fetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable',
        {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json; charset=UTF-8',
            'X-Upload-Content-Type': mime
          },
          payload: metadata,
          muteHttpExceptions: true
        }
      );
      const hdrs = resp.getHeaders();
      const location = hdrs['Location'] || hdrs['location'];
      urls.push({ id: v.id, uploadUrl: location || null });
    } catch (e) {
      urls.push({ id: v.id, uploadUrl: null, erro: e.message });
    }
  });
  return { status: 'ok', urls: urls };
}

// ────────────────────────────────────────────────
// UPLOAD INDIVIDUAL DE VÍDEO NA PASTA JÁ CRIADA
// ────────────────────────────────────────────────

function uploadVideoNaPasta(data) {
  if (!data.pastaId || !data.video || !data.video.base64) return { status: 'error', message: 'Dados incompletos.' };
  try {
    const pasta = DriveApp.getFolderById(data.pastaId);
    const v = data.video;
    const partes = v.base64.split(',');
    const mime = partes[0].match(/:(.*?);/)[1];
    const bytes = Utilities.base64Decode(partes[1]);
    const nomeArquivo = v.nomeArquivo || (v.nome || v.id).replace(/\s+/g, '-');
    pasta.createFile(Utilities.newBlob(bytes, mime, nomeArquivo));
    return { status: 'ok' };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function obterOuCriarPastaHomolag(nome, pai) {
  const it = pai.getFoldersByName(nome);
  if (it.hasNext()) return it.next();
  return pai.createFolder(nome);
}

// ────────────────────────────────────────────────
// SALVAR DADOS DE HOMOLOGAÇÃO (Form 1 — Vendedor)
// ────────────────────────────────────────────────

const ABA_DADOS = 'Homologacoes_Dados';

const DADOS_HEADERS = [
  'ID', 'Data/Hora Envio',
  'Nome no Contrato', 'Vendedor',
  'Titular da Fatura', 'CPF Titular', 'Endereço', 'CEP',
  'Concessionária', 'Tipo de Sistema', 'Data Instalação', 'Tipo Ligação',
  'E-mail Titular', 'Telefone Titular', 'Coordenadas',
  'Disjuntor Padrão', 'Login Concessionária',
  'Inversor (Modelo/Potência/Qtd)', 'Módulo (Modelo/Potência/Qtd)',
  'Fatura (link Drive)', 'Documento Titular (link Drive)', 'Foto Disjuntor (link Drive)',
  'Protocolo/OS', 'Observações Gerais', 'Enviado p/ Homologação',
  'Doc Homologação (link)'
];

// Mesmo array do CONTRATOS_Codigo.gs (sem acento em Marco para coincidir com pastas já criadas)
const MESES_PT = ['Janeiro','Fevereiro','Marco','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

// ID da pasta raiz de homologação — MESMA usada pelo contrato ao criar a pasta do cliente
const HOMO_DRIVE_ID = '1JPyXaUyZHR2hprOh5WZ_uWAJNri_Zrdg';

function garantirNovasColunas(sheet, novasColunas) {
  const ultimaCol = sheet.getLastColumn();
  if (ultimaCol < 1) return;
  const cabecalhos = sheet.getRange(1, 1, 1, ultimaCol).getValues()[0];
  novasColunas.forEach(col => {
    if (!cabecalhos.includes(col)) {
      const novaPos = sheet.getLastColumn() + 1;
      const cell = sheet.getRange(1, novaPos);
      cell.setValue(col).setBackground('#0D9488').setFontColor('#ffffff').setFontWeight('bold');
    }
  });
}

function saveHomologacaoDados(data) {
  const ss = SpreadsheetApp.openById(HOMOLAG_SHEET_ID);
  let sheet = ss.getSheetByName(ABA_DADOS);

  if (!sheet) {
    sheet = ss.insertSheet(ABA_DADOS);
    sheet.appendRow(DADOS_HEADERS);
    sheet.setFrozenRows(1);
    const hr = sheet.getRange(1, 1, 1, DADOS_HEADERS.length);
    hr.setBackground('#0D9488');
    hr.setFontColor('#ffffff');
    hr.setFontWeight('bold');
  } else {
    garantirNovasColunas(sheet, ['Tipo de Sistema', 'Doc Homologação (link)']);
  }

  const id = 'HD-' + String(sheet.getLastRow()).padStart(4, '0');
  const agora = new Date();

  // ── Pasta: reutiliza a pasta já criada pelo contrato (busca em todos os meses) ──
  // Raiz: HOMO_DRIVE_ID / {Mês Ano} / {Nome do Cliente}
  let pasta = null;
  let faturaLink = '';
  let documentoLink = '';
  let disjuntorLink = '';
  const docsInfo = data.documentos || {};
  try {
    const homoRoot    = DriveApp.getFolderById(HOMO_DRIVE_ID);
    const nomeCliente = (data.nomeContrato || data.cliente || 'sem-nome').replace(/[\/\\:*?"<>|]/g, '_');

    // Procura em todos os meses (o contrato pode ter sido criado em mês anterior)
    const mesFolders = homoRoot.getFolders();
    while (mesFolders.hasNext() && !pasta) {
      const mesPasta = mesFolders.next();
      const cli = mesPasta.getFoldersByName(nomeCliente);
      if (cli.hasNext()) pasta = cli.next();
    }

    // Não encontrou → cria no mês atual
    if (!pasta) {
      const mesNome = MESES_PT[agora.getMonth()] + ' ' + agora.getFullYear();
      const pastaMes = obterOuCriarPastaHomolag(mesNome, homoRoot);
      pasta = obterOuCriarPastaHomolag(nomeCliente, pastaMes);
    }

    const labelsDoc = { fatura: 'fatura_energia', documento: 'documento_titular', disjuntor: 'foto_disjuntor' };
    Object.entries(docsInfo).forEach(([tipo, info]) => {
      if (!info || !info.base64 || info.grande) return;
      try {
        const partes = info.base64.split(',');
        const mime   = partes[0].match(/:(.*?);/)[1];
        const bytes  = Utilities.base64Decode(partes[1]);
        const nomeArq = (labelsDoc[tipo] || tipo) + '_' + id + '_' + (info.nome || 'arquivo');
        const f = pasta.createFile(Utilities.newBlob(bytes, mime, nomeArq));
        if (tipo === 'fatura')    faturaLink    = f.getUrl();
        if (tipo === 'documento') documentoLink = f.getUrl();
        if (tipo === 'disjuntor') disjuntorLink = f.getUrl();
      } catch (e) { Logger.log('Doc error ' + tipo + ': ' + e.message); }
    });
  } catch (driveErr) {
    Logger.log('Drive error (dados): ' + driveErr.message);
  }

  const inv = data.inversor || {};
  const mod = data.modulo || {};
  const links = { fatura: faturaLink, documento: documentoLink, disjuntor: disjuntorLink };

  // ── Criar Google Doc organizado ──
  let docUrl = '';
  if (pasta) {
    try { docUrl = criarDocHomologacao(data, id, links, pasta); } catch(e) { Logger.log('Doc error: ' + e.message); }
  }

  const row = [
    id, agora,
    data.nomeContrato    || '',
    data.vendedor        || '',
    data.cliente         || '',
    data.cpfTitular      || '',
    data.endereco        || '',
    data.cep             || '',
    data.concessionaria  || '',
    data.tipoSistema     || '',
    data.dataInstalacao  || '',
    data.tipoLigacao     || '',
    data.emailCliente    || '',
    data.telefoneCliente || '',
    data.coordenadas     || '',
    data.disjuntorPadrao || '',
    data.loginConcessionaria || '',
    [inv.modelo, inv.potencia ? inv.potencia + ' kW' : '', inv.qtd ? inv.qtd + ' un.' : ''].filter(Boolean).join(' / '),
    [mod.modelo, mod.potencia ? mod.potencia + ' Wp' : '', mod.qtd ? mod.qtd + ' un.' : ''].filter(Boolean).join(' / '),
    faturaLink,
    documentoLink,
    disjuntorLink,
    data.protocolo  || '',
    data.obsGerais  || '',
    data.enviarHomologacao ? 'Sim' : 'Não',
    docUrl
  ];

  sheet.appendRow(row);
  sheet.getRange(sheet.getLastRow(), 1, 1, sheet.getLastColumn()).setVerticalAlignment('top');

  // E-mail automático sempre para comercial
  try { enviarEmailDados(data, id, null, links, docUrl); } catch(e) { Logger.log('Mail error: ' + e.message); }

  // Se vendedor selecionou "Enviar para homologação", notifica também o engenheiro
  if (data.enviarHomologacao && data.emailHomologacao) {
    try { enviarEmailDados(data, id, data.emailHomologacao, links, docUrl); } catch(e) { Logger.log('Mail homolag error: ' + e.message); }
  }

  return { status: 'ok', id: id, docUrl: docUrl };
}

// ────────────────────────────────────────────────
// CRIAR GOOGLE DOC COM DADOS DA HOMOLOGAÇÃO
// ────────────────────────────────────────────────

function criarDocHomologacao(data, id, links, pasta) {
  const titulo = 'Homologação — ' + (data.nomeContrato || data.cliente || id) + ' — ' + id;
  const doc  = DocumentApp.create(titulo);
  const body = doc.getBody();

  const h1Style = {}; h1Style[DocumentApp.Attribute.FONT_SIZE] = 16; h1Style[DocumentApp.Attribute.BOLD] = true;
  const h2Style = {}; h2Style[DocumentApp.Attribute.FONT_SIZE] = 11; h2Style[DocumentApp.Attribute.BOLD] = true; h2Style[DocumentApp.Attribute.FOREGROUND_COLOR] = '#F26522';
  const monoStyle = {}; monoStyle[DocumentApp.Attribute.FONT_FAMILY] = 'Courier New'; monoStyle[DocumentApp.Attribute.FONT_SIZE] = 10;

  const linha = (label, valor) => { if (valor) body.appendParagraph(label + ': ' + valor); };

  body.appendParagraph('LumenGrid — Dados de Homologação').setAttributes(h1Style);
  body.appendParagraph(titulo).setAttributes(h2Style);
  body.appendParagraph('ID: ' + id + '   ·   Gerado em: ' + new Date().toLocaleString('pt-BR')).setAttributes(monoStyle);
  body.appendHorizontalRule();

  body.appendParagraph('CONTRATO').setAttributes(h2Style);
  linha('Nome no Contrato', data.nomeContrato);
  linha('Vendedor', data.vendedor);
  linha('Tipo de Sistema', data.tipoSistema);

  body.appendParagraph('TITULAR DA FATURA DE ENERGIA').setAttributes(h2Style);
  linha('Nome', data.cliente);
  linha('CPF', data.cpfTitular);
  linha('Endereço', data.endereco);
  linha('CEP', data.cep);
  linha('E-mail', data.emailCliente);
  linha('Telefone', data.telefoneCliente);

  body.appendParagraph('INSTALAÇÃO').setAttributes(h2Style);
  linha('Data da Instalação', data.dataInstalacao);
  linha('Concessionária', data.concessionaria);
  linha('Tipo de Ligação', data.tipoLigacao);
  linha('Disjuntor do Padrão', data.disjuntorPadrao);
  linha('Protocolo / OS', data.protocolo);
  linha('Coordenadas GPS', data.coordenadas);

  const inv = data.inversor || {};
  const mod = data.modulo  || {};
  body.appendParagraph('KIT SOLAR').setAttributes(h2Style);
  linha('Inversor', [inv.modelo, inv.potencia ? inv.potencia + ' kW' : '', inv.qtd ? inv.qtd + ' un.' : ''].filter(Boolean).join(' · '));
  linha('Módulo',   [mod.modelo, mod.potencia ? mod.potencia + ' Wp' : '', mod.qtd ? mod.qtd + ' un.' : ''].filter(Boolean).join(' · '));

  body.appendParagraph('ACESSO AO PORTAL DA CONCESSIONÁRIA').setAttributes(h2Style);
  linha('Login', data.loginConcessionaria);
  linha('Senha', data.senhaConcessionaria);

  if (links.fatura || links.documento || links.disjuntor) {
    body.appendParagraph('DOCUMENTOS NO DRIVE').setAttributes(h2Style);
    if (links.fatura)    linha('Fatura de Energia',  links.fatura);
    if (links.documento) linha('RG / CNH do Titular', links.documento);
    if (links.disjuntor) linha('Foto do Disjuntor',   links.disjuntor);
  }

  if (data.obsGerais) {
    body.appendParagraph('OBSERVAÇÕES').setAttributes(h2Style);
    body.appendParagraph(data.obsGerais);
  }

  doc.saveAndClose();

  // Mover o doc para a pasta do cliente (sai de "Meu Drive" raiz)
  const file = DriveApp.getFileById(doc.getId());
  pasta.addFile(file);
  DriveApp.getRootFolder().removeFile(file);

  return doc.getUrl();
}

// ────────────────────────────────────────────────
// ÍNDICE DE HOMOLOGAÇÕES (consultado pelo CRM)
// ────────────────────────────────────────────────

function getHomologacoesIndex() {
  const ss = SpreadsheetApp.openById(HOMOLAG_SHEET_ID);
  const sheet = ss.getSheetByName(ABA_DADOS);
  if (!sheet || sheet.getLastRow() < 2) return { status: 'ok', clientes: [] };
  // Coluna 4 = Cliente (índice 3 em 0-based, coluna D)
  const rows = sheet.getRange(2, 4, sheet.getLastRow() - 1, 1).getValues();
  const clientes = rows.map(r => (r[0] || '').toString().trim().toLowerCase()).filter(Boolean);
  return { status: 'ok', clientes: clientes };
}

// ────────────────────────────────────────────────
// E-MAIL AUTOMÁTICO
// ────────────────────────────────────────────────

function enviarEmailHomologacao(data, pastaLink, id) {
  if (!EMAIL_DESTINO || EMAIL_DESTINO.indexOf('COLE_') === 0) return;

  const inv = data.inversor || {};
  const mod = data.modulo || {};
  const invTexto = [inv.marca, inv.modelo, inv.qtd ? inv.qtd + ' un.' : ''].filter(Boolean).join(' ');
  const modTexto = [mod.marca, mod.modelo, mod.qtd ? mod.qtd + ' un.' : ''].filter(Boolean).join(' ');

  const corpo = `
<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#f9f9f9">
  <div style="background:#F26522;color:#fff;padding:16px 20px;border-radius:8px 8px 0 0">
    <strong style="font-size:18px">LumenGrid — Nova Homologação Recebida</strong>
    <div style="font-size:12px;margin-top:4px;opacity:.85">ID: ${id}</div>
  </div>
  <div style="background:#fff;padding:20px;border-radius:0 0 8px 8px;border:1px solid #eee">
    <table style="width:100%;border-collapse:collapse;font-size:13px">
      <tr><td style="padding:6px 0;color:#555;width:180px">Instalador</td><td><strong>${data.instalador || '—'}</strong></td></tr>
      <tr><td style="padding:6px 0;color:#555">Cliente</td><td><strong>${data.cliente || '—'}</strong></td></tr>
      <tr><td style="padding:6px 0;color:#555">Endereço</td><td>${data.endereco || '—'}</td></tr>
      <tr><td style="padding:6px 0;color:#555">Concessionária</td><td>${data.concessionaria || '—'}</td></tr>
      <tr><td style="padding:6px 0;color:#555">Data Instalação</td><td>${data.dataInstalacao || '—'}</td></tr>
      <tr><td style="padding:6px 0;color:#555">E-mail Cliente</td><td>${data.emailCliente || '—'}</td></tr>
      <tr><td style="padding:6px 0;color:#555">Telefone Cliente</td><td>${data.telefoneCliente || '—'}</td></tr>
      <tr><td style="padding:6px 0;color:#555">Coordenadas</td><td>${data.coordenadas || '—'}</td></tr>
      <tr><td style="padding:6px 0;color:#555">Disjuntor Padrão</td><td>${data.disjuntorPadrao || '—'}</td></tr>
      <tr><td style="padding:6px 0;color:#555">Inversor</td><td>${invTexto || '—'}</td></tr>
      <tr><td style="padding:6px 0;color:#555">Módulo</td><td>${modTexto || '—'}</td></tr>
      <tr><td style="padding:6px 0;color:#555">Vídeos enviados</td><td>${(data.videos || []).length} arquivo(s)</td></tr>
      ${data.obsGerais ? '<tr><td style="padding:6px 0;color:#555">Observações</td><td>' + data.obsGerais + '</td></tr>' : ''}
      ${pastaLink ? '<tr><td style="padding:6px 0;color:#555">Pasta Drive</td><td><a href="' + pastaLink + '" style="color:#F26522">Abrir pasta</a></td></tr>' : ''}
    </table>
  </div>
  <div style="font-size:10px;color:#aaa;margin-top:12px;text-align:center">Feito por Domani Consultoria</div>
</div>`;

  MailApp.sendEmail({
    to: EMAIL_DESTINO,
    subject: 'LumenGrid — Homologação ' + id + ' — ' + (data.cliente || 'cliente'),
    htmlBody: corpo
  });
}

// ────────────────────────────────────────────────
// E-MAIL — DADOS DE HOMOLOGAÇÃO (Form vendedor)
// ────────────────────────────────────────────────

function enviarEmailDados(data, id, destinatario, links, docUrl) {
  const para = destinatario || EMAIL_DESTINO;
  if (!para) return;

  links = links || {};
  docUrl = docUrl || '';
  const inv = data.inversor || {};
  const mod = data.modulo || {};
  const invTexto = [inv.modelo, inv.potencia ? inv.potencia + ' kW' : '', inv.qtd ? inv.qtd + ' un.' : ''].filter(Boolean).join(' · ');
  const modTexto = [mod.modelo, mod.potencia ? mod.potencia + ' Wp' : '', mod.qtd ? mod.qtd + ' un.' : ''].filter(Boolean).join(' · ');

  const L = (label, valor) => valor
    ? `<tr><td style="padding:6px 0;color:#666;width:190px;vertical-align:top;font-size:12px">${label}</td><td style="padding:6px 0;font-size:13px"><strong>${valor}</strong></td></tr>`
    : '';

  const secao = (titulo) =>
    `<tr><td colspan="2" style="padding:14px 0 6px;font-size:9px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#F26522;border-top:1px solid #f0f0f0">${titulo}</td></tr>`;

  const btnDoc = (label, url) => url
    ? `<a href="${url}" style="display:inline-block;background:#F26522;color:#fff;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:11px;font-weight:bold;margin:4px 6px 4px 0">${label} →</a>`
    : `<span style="display:inline-block;background:#eee;color:#aaa;padding:8px 14px;border-radius:6px;font-size:11px;margin:4px 6px 4px 0">${label} (não enviado)</span>`;

  const temDocs = links.fatura || links.documento || links.disjuntor;

  const corpo = `
<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;background:#f5f5f5;padding:24px 16px">

  <!-- HEADER -->
  <div style="background:#F26522;color:#fff;padding:20px 24px;border-radius:10px 10px 0 0">
    <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:.8;margin-bottom:4px">LumenGrid · Dados de Homologação</div>
    <div style="font-size:22px;font-weight:bold">${data.nomeContrato || data.cliente || 'Novo Envio'}</div>
    <div style="font-size:12px;margin-top:6px;opacity:.75">ID: ${id} &nbsp;·&nbsp; ${new Date().toLocaleString('pt-BR')}</div>
  </div>

  <!-- CORPO -->
  <div style="background:#fff;padding:24px;border-radius:0 0 10px 10px;border:1px solid #e8e8e8">

    <!-- DOC HOMOLOGAÇÃO -->
    ${docUrl ? `
    <div style="background:#f0f7ff;border:1px solid #b3d4ff;border-radius:8px;padding:16px;margin-bottom:12px">
      <div style="font-size:10px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#1a73e8;margin-bottom:10px">📄 Documento de Homologação</div>
      <a href="${docUrl}" style="display:inline-block;background:#1a73e8;color:#fff;text-decoration:none;padding:10px 18px;border-radius:6px;font-size:12px;font-weight:bold">Abrir Google Docs →</a>
      <div style="font-size:10px;color:#666;margin-top:8px">Dados completos organizados e prontos para envio à concessionária.</div>
    </div>` : ''}

    <!-- DOCUMENTOS -->
    ${temDocs ? `
    <div style="background:#fff8f0;border:1px solid #ffd6b3;border-radius:8px;padding:16px;margin-bottom:20px">
      <div style="font-size:10px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#F26522;margin-bottom:10px">📎 Documentos no Drive</div>
      ${btnDoc('🧾 Fatura de Energia', links.fatura)}
      ${btnDoc('🪪 RG / CNH do Titular', links.documento)}
      ${btnDoc('⚡ Foto do Disjuntor', links.disjuntor)}
    </div>` : ''}

    <table style="width:100%;border-collapse:collapse">

      ${secao('Contrato')}
      ${L('Nome no Contrato', data.nomeContrato)}
      ${L('Vendedor', data.vendedor)}

      ${secao('Titular da Fatura de Energia')}
      ${L('Nome do Titular', data.cliente)}
      ${L('CPF', data.cpfTitular)}
      ${L('Endereço', data.endereco)}
      ${L('CEP', data.cep)}
      ${L('E-mail', data.emailCliente)}
      ${L('Telefone', data.telefoneCliente)}
      ${L('Coordenadas GPS', data.coordenadas)}

      ${secao('Instalação')}
      ${L('Data da Instalação', data.dataInstalacao)}
      ${L('Concessionária', data.concessionaria)}
      ${L('Tipo de Ligação', data.tipoLigacao)}
      ${L('Disjuntor do Padrão', data.disjuntorPadrao)}
      ${L('Login Portal Conc.', data.loginConcessionaria)}
      ${L('Senha Portal Conc.', data.senhaConcessionaria ? data.senhaConcessionaria : '')}
      ${L('Protocolo / OS', data.protocolo)}

      ${secao('Kit Solar')}
      ${L('Inversor', invTexto)}
      ${L('Módulo', modTexto)}

    </table>

    ${data.obsGerais ? `
    <div style="background:#fff8f5;border-left:3px solid #F26522;padding:12px 14px;font-size:12px;color:#333;margin-top:16px;border-radius:0 6px 6px 0">
      <strong>Observações:</strong><br>${data.obsGerais}
    </div>` : ''}

  </div>

  <div style="font-size:10px;color:#aaa;margin-top:14px;text-align:center">Feito por Domani Consultoria</div>
</div>`;

  const assunto = 'Homologação ' + id + ' — ' + (data.cliente || 'cliente')
    + (data.nomeContrato && data.nomeContrato !== data.cliente ? ' (Contrato: ' + data.nomeContrato + ')' : '');

  const emailOpts = { to: para, subject: assunto, htmlBody: corpo };
  if (para !== EMAIL_DESTINO && EMAIL_DESTINO) emailOpts.cc = EMAIL_DESTINO;
  MailApp.sendEmail(emailOpts);
}

// ────────────────────────────────────────────────
// LISTAR (resumo)
// ────────────────────────────────────────────────

function listHomologacoes() {
  const ss = SpreadsheetApp.openById(HOMOLAG_SHEET_ID);
  const sheet = ss.getSheetByName(ABA_HOMOLOGACOES);
  if (!sheet || sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, 8).getValues().map(r => ({
    id: r[0], dataEnvio: r[1], instalador: r[2],
    cliente: r[3], concessionaria: r[5], dataInstalacao: r[7]
  }));
}
