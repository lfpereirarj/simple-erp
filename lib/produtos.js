import { sql, garantirEsquema } from './db';

// ---------------------------------------------------------------------------
// Normalização de uma entrada vinda do formulário (mesma regra do modelo
// original: campos ausentes viram valores padrão, número inválido vira 0).
// ---------------------------------------------------------------------------

function numeroOuZero(valor) {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
}

function normalizarBullets(bullets) {
  const arr = Array.isArray(bullets) ? bullets.map((b) => String(b || '')) : [];
  while (arr.length < 5) arr.push('');
  return arr.slice(0, 5);
}

export function normalizarProdutoEntrada(entrada) {
  return {
    sku: String(entrada.sku || '').trim(),
    titulo: String(entrada.titulo || '').trim(),
    marca: String(entrada.marca || '').trim(),
    modelo: String(entrada.modelo || '').trim(),
    categoria: String(entrada.categoria || '').trim(),
    condicao: entrada.condicao === 'usado' ? 'usado' : 'novo',
    custo: numeroOuZero(entrada.custo),
    preco: numeroOuZero(entrada.preco),
    precoPromocional: entrada.precoPromocional === '' || entrada.precoPromocional == null
      ? null : numeroOuZero(entrada.precoPromocional),
    estoque: Math.trunc(numeroOuZero(entrada.estoque)),
    gtin: String(entrada.gtin || '').trim(),
    descricao: String(entrada.descricao || ''),
    bullets: normalizarBullets(entrada.bullets),
    palavrasChave: String(entrada.palavrasChave || ''),
    especificacoes: Array.isArray(entrada.especificacoes)
      ? entrada.especificacoes
          .filter((e) => e && (e.nome || e.valor))
          .map((e) => ({ nome: String(e.nome || ''), valor: String(e.valor || '') }))
      : [],
    pesoKg: numeroOuZero(entrada.pesoKg),
    comprimentoCm: numeroOuZero(entrada.comprimentoCm),
    larguraCm: numeroOuZero(entrada.larguraCm),
    alturaCm: numeroOuZero(entrada.alturaCm),
    garantia: String(entrada.garantia || '').trim(),
    imagens: Array.isArray(entrada.imagens)
      ? entrada.imagens.filter((i) => i && i.url).map((i) => ({ url: String(i.url) }))
      : [],
    status: ['rascunho', 'pronto', 'publicado'].includes(entrada.status) ? entrada.status : 'rascunho',
    canais: {
      mercadoLivre: !!(entrada.canais && entrada.canais.mercadoLivre),
      shopee: !!(entrada.canais && entrada.canais.shopee),
      amazon: !!(entrada.canais && entrada.canais.amazon),
      lojaPropria: !!(entrada.canais && entrada.canais.lojaPropria),
    },
  };
}

// ---------------------------------------------------------------------------
// Conversão linha do banco (snake_case) <-> produto (camelCase, igual ao
// formato que o front-end usa).
// ---------------------------------------------------------------------------

function comoIso(valor) {
  if (!valor) return null;
  return valor instanceof Date ? valor.toISOString() : String(valor);
}

function rowParaProduto(row) {
  return {
    id: row.id,
    sku: row.sku,
    titulo: row.titulo,
    marca: row.marca,
    modelo: row.modelo,
    categoria: row.categoria,
    condicao: row.condicao,
    custo: Number(row.custo),
    preco: Number(row.preco),
    precoPromocional: row.preco_promocional === null ? null : Number(row.preco_promocional),
    estoque: Number(row.estoque),
    gtin: row.gtin,
    descricao: row.descricao,
    bullets: row.bullets,
    palavrasChave: row.palavras_chave,
    especificacoes: row.especificacoes,
    pesoKg: Number(row.peso_kg),
    comprimentoCm: Number(row.comprimento_cm),
    larguraCm: Number(row.largura_cm),
    alturaCm: Number(row.altura_cm),
    garantia: row.garantia,
    imagens: row.imagens,
    status: row.status,
    canais: row.canais,
    criadoEm: comoIso(row.criado_em),
    atualizadoEm: comoIso(row.atualizado_em),
  };
}

// ---------------------------------------------------------------------------
// Operações
// ---------------------------------------------------------------------------

export async function listarProdutos() {
  await garantirEsquema();
  const linhas = await sql`SELECT * FROM produtos ORDER BY criado_em DESC`;
  return linhas.map(rowParaProduto);
}

export async function buscarProdutoPorId(id) {
  await garantirEsquema();
  const linhas = await sql`SELECT * FROM produtos WHERE id = ${id}`;
  return linhas[0] ? rowParaProduto(linhas[0]) : null;
}

export async function criarProduto(entrada) {
  await garantirEsquema();
  const p = normalizarProdutoEntrada(entrada);
  const id = crypto.randomUUID();
  const linhas = await sql`
    INSERT INTO produtos (
      id, sku, titulo, marca, modelo, categoria, condicao, custo, preco, preco_promocional,
      estoque, gtin, descricao, bullets, palavras_chave, especificacoes, peso_kg, comprimento_cm,
      largura_cm, altura_cm, garantia, imagens, status, canais
    ) VALUES (
      ${id}, ${p.sku}, ${p.titulo}, ${p.marca}, ${p.modelo}, ${p.categoria}, ${p.condicao}, ${p.custo}, ${p.preco}, ${p.precoPromocional},
      ${p.estoque}, ${p.gtin}, ${p.descricao}, ${JSON.stringify(p.bullets)}::jsonb, ${p.palavrasChave}, ${JSON.stringify(p.especificacoes)}::jsonb, ${p.pesoKg}, ${p.comprimentoCm},
      ${p.larguraCm}, ${p.alturaCm}, ${p.garantia}, ${JSON.stringify(p.imagens)}::jsonb, ${p.status}, ${JSON.stringify(p.canais)}::jsonb
    )
    RETURNING *
  `;
  return rowParaProduto(linhas[0]);
}

export async function atualizarProduto(id, entrada) {
  await garantirEsquema();
  const p = normalizarProdutoEntrada(entrada);
  const linhas = await sql`
    UPDATE produtos SET
      sku = ${p.sku}, titulo = ${p.titulo}, marca = ${p.marca}, modelo = ${p.modelo}, categoria = ${p.categoria},
      condicao = ${p.condicao}, custo = ${p.custo}, preco = ${p.preco}, preco_promocional = ${p.precoPromocional},
      estoque = ${p.estoque}, gtin = ${p.gtin}, descricao = ${p.descricao}, bullets = ${JSON.stringify(p.bullets)}::jsonb,
      palavras_chave = ${p.palavrasChave}, especificacoes = ${JSON.stringify(p.especificacoes)}::jsonb,
      peso_kg = ${p.pesoKg}, comprimento_cm = ${p.comprimentoCm}, largura_cm = ${p.larguraCm}, altura_cm = ${p.alturaCm},
      garantia = ${p.garantia}, imagens = ${JSON.stringify(p.imagens)}::jsonb, status = ${p.status},
      canais = ${JSON.stringify(p.canais)}::jsonb, atualizado_em = now()
    WHERE id = ${id}
    RETURNING *
  `;
  return linhas[0] ? rowParaProduto(linhas[0]) : null;
}

export async function excluirProduto(id) {
  await garantirEsquema();
  const linhas = await sql`DELETE FROM produtos WHERE id = ${id} RETURNING *`;
  return linhas[0] ? rowParaProduto(linhas[0]) : null;
}
