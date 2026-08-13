// Exportação de CSVs para os marketplaces. Roda inteiramente no navegador
// (nenhuma rota de servidor envolvida) — recebe a lista de produtos já
// carregada e gera o arquivo para download.

function escaparHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function csvEscapar(valor, sep) {
  const str = String(valor ?? '');
  if (str.includes(sep) || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

function gerarCsv(linhas, sep) {
  return linhas.map((linha) => linha.map((v) => csvEscapar(v, sep)).join(sep)).join('\r\n');
}

function baixarCsv(nomeArquivo, conteudo) {
  const BOM = '﻿';
  const blob = new Blob([BOM + conteudo], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeArquivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function fichaTecnicaDe(produto) {
  return (produto.especificacoes || []).map((e) => `${e.nome}: ${e.valor}`).join(' | ');
}
function imagensUrlsDe(produto) {
  return (produto.imagens || []).map((i) => i.url).join(' | ');
}
function dataAaaaMmDd() {
  return new Date().toISOString().slice(0, 10);
}
function rotuloStatus(status) {
  return { rascunho: 'Rascunho', pronto: 'Pronto', publicado: 'Publicado' }[status] || status;
}
function handleizar(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'produto';
}

export function exportarMercadoLivre(produtos) {
  const sep = ';';
  const cabecalho = ['Título', 'Categoria', 'Preço', 'Estoque', 'Condição', 'Descrição', 'Marca', 'Modelo',
    'GTIN', 'Peso', 'Comprimento', 'Largura', 'Altura', 'Garantia', 'Ficha técnica', 'Imagens'];
  const linhas = [cabecalho];
  for (const p of produtos) {
    linhas.push([
      (p.titulo || '').slice(0, 60),
      p.categoria || '',
      (p.preco ?? 0).toFixed(2),
      p.estoque ?? 0,
      p.condicao === 'usado' ? 'Usado' : 'Novo',
      p.descricao || '',
      p.marca || '',
      p.modelo || '',
      p.gtin || '',
      p.pesoKg ?? 0,
      p.comprimentoCm ?? 0,
      p.larguraCm ?? 0,
      p.alturaCm ?? 0,
      p.garantia || '',
      fichaTecnicaDe(p),
      imagensUrlsDe(p),
    ]);
  }
  baixarCsv(`mercado-livre-${dataAaaaMmDd()}.csv`, gerarCsv(linhas, sep));
}

export function exportarShopee(produtos) {
  const sep = ';';
  const cabecalho = ['Nome do produto', 'Descrição', 'Categoria', 'Preço', 'Estoque', 'SKU',
    'Peso em gramas', 'Comprimento', 'Largura', 'Altura', 'Marca', 'Imagens'];
  const linhas = [cabecalho];
  for (const p of produtos) {
    linhas.push([
      p.titulo || '',
      p.descricao || '',
      p.categoria || '',
      (p.preco ?? 0).toFixed(2),
      p.estoque ?? 0,
      p.sku || '',
      Math.round((p.pesoKg ?? 0) * 1000),
      p.comprimentoCm ?? 0,
      p.larguraCm ?? 0,
      p.alturaCm ?? 0,
      p.marca || '',
      imagensUrlsDe(p),
    ]);
  }
  baixarCsv(`shopee-${dataAaaaMmDd()}.csv`, gerarCsv(linhas, sep));
}

export function exportarAmazon(produtos) {
  const sep = ';';
  const cabecalho = ['item_sku', 'item_name', 'brand_name', 'external_product_id', 'external_product_id_type',
    'product_description', 'bullet_point1', 'bullet_point2', 'bullet_point3', 'bullet_point4', 'bullet_point5',
    'standard_price', 'quantity', 'item_weight', 'item_length', 'item_width', 'item_height', 'generic_keywords'];
  const linhas = [cabecalho];
  for (const p of produtos) {
    const bullets = (p.bullets && p.bullets.length === 5) ? p.bullets : ['', '', '', '', ''];
    linhas.push([
      p.sku || '',
      p.titulo || '',
      p.marca || '',
      p.gtin || '',
      p.gtin ? 'EAN' : '',
      p.descricao || '',
      bullets[0] || '', bullets[1] || '', bullets[2] || '', bullets[3] || '', bullets[4] || '',
      (p.preco ?? 0).toFixed(2),
      p.estoque ?? 0,
      p.pesoKg ?? 0,
      p.comprimentoCm ?? 0,
      p.larguraCm ?? 0,
      p.alturaCm ?? 0,
      p.palavrasChave || '',
    ]);
  }
  baixarCsv(`amazon-${dataAaaaMmDd()}.csv`, gerarCsv(linhas, sep));
}

export function exportarShopify(produtos) {
  const sep = ',';
  const cabecalho = ['Handle', 'Title', 'Body (HTML)', 'Vendor', 'Type', 'Tags', 'Published',
    'Variant SKU', 'Variant Grams', 'Variant Inventory Qty', 'Variant Inventory Policy',
    'Variant Fulfillment Service', 'Variant Price', 'Variant Requires Shipping', 'Variant Taxable',
    'Variant Barcode', 'Image Src', 'Image Position', 'Status'];
  const linhas = [cabecalho];
  for (const p of produtos) {
    const handle = handleizar(p.sku || p.titulo);
    const imagens = p.imagens || [];
    const publicado = p.canais && p.canais.lojaPropria ? 'TRUE' : 'FALSE';
    const status = p.status === 'publicado' ? 'active' : 'draft';
    const corpoHtml = '<p>' + escaparHtml(p.descricao || '').replace(/\n/g, '</p><p>') + '</p>';

    linhas.push([
      handle,
      p.titulo || '',
      corpoHtml,
      p.marca || '',
      p.categoria || '',
      p.palavrasChave || '',
      publicado,
      p.sku || '',
      Math.round((p.pesoKg ?? 0) * 1000),
      p.estoque ?? 0,
      'deny',
      'manual',
      (p.preco ?? 0).toFixed(2),
      'TRUE',
      'TRUE',
      p.gtin || '',
      imagens[0] ? imagens[0].url : '',
      imagens[0] ? 1 : '',
      status,
    ]);

    for (let i = 1; i < imagens.length; i++) {
      linhas.push([
        handle, '', '', '', '', '', '',
        '', '', '', '', '', '', '', '', '',
        imagens[i].url,
        i + 1,
        '',
      ]);
    }
  }
  baixarCsv(`shopify-nuvemshop-woocommerce-${dataAaaaMmDd()}.csv`, gerarCsv(linhas, sep));
}

export function exportarGeral(produtos) {
  const sep = ';';
  const cabecalho = ['ID', 'SKU', 'Título', 'Marca', 'Modelo', 'Categoria', 'Condição', 'Custo', 'Preço',
    'Preço promocional', 'Estoque', 'GTIN', 'Descrição', 'Bullet 1', 'Bullet 2', 'Bullet 3', 'Bullet 4', 'Bullet 5',
    'Palavras-chave', 'Especificações', 'Peso (kg)', 'Comprimento (cm)', 'Largura (cm)', 'Altura (cm)', 'Garantia',
    'Imagens', 'Status', 'Mercado Livre', 'Shopee', 'Amazon', 'Loja própria', 'Criado em', 'Atualizado em'];
  const linhas = [cabecalho];
  for (const p of produtos) {
    const bullets = (p.bullets && p.bullets.length === 5) ? p.bullets : ['', '', '', '', ''];
    linhas.push([
      p.id || '', p.sku || '', p.titulo || '', p.marca || '', p.modelo || '', p.categoria || '',
      p.condicao || '', p.custo ?? 0, p.preco ?? 0, p.precoPromocional ?? '', p.estoque ?? 0, p.gtin || '',
      p.descricao || '', bullets[0], bullets[1], bullets[2], bullets[3], bullets[4],
      p.palavrasChave || '', fichaTecnicaDe(p), p.pesoKg ?? 0, p.comprimentoCm ?? 0, p.larguraCm ?? 0,
      p.alturaCm ?? 0, p.garantia || '', imagensUrlsDe(p), rotuloStatus(p.status),
      p.canais && p.canais.mercadoLivre ? 'Sim' : 'Não',
      p.canais && p.canais.shopee ? 'Sim' : 'Não',
      p.canais && p.canais.amazon ? 'Sim' : 'Não',
      p.canais && p.canais.lojaPropria ? 'Sim' : 'Não',
      p.criadoEm || '', p.atualizadoEm || '',
    ]);
  }
  baixarCsv(`planilha-geral-${dataAaaaMmDd()}.csv`, gerarCsv(linhas, sep));
}

export async function baixarImagensDoProduto(produto, notificar) {
  if (!produto || !produto.imagens || produto.imagens.length === 0) {
    notificar('O produto atual não tem imagens.', 'erro');
    return;
  }
  const sku = (produto.sku || 'produto').replace(/[^a-zA-Z0-9_-]/g, '-');
  const imagens = produto.imagens;

  for (let i = 0; i < imagens.length; i++) {
    try {
      const resposta = await fetch(imagens[i].url);
      const blob = await resposta.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${sku}-${i + 1}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      await new Promise((r) => setTimeout(r, 350));
    } catch (erro) {
      notificar(`Falha ao baixar imagem ${i + 1}: ` + erro.message, 'erro');
    }
  }
}
