import { NextResponse } from 'next/server';
import { listarProdutos, criarProduto, atualizarProduto } from '../../../lib/produtos';

export async function GET() {
  try {
    const produtos = await listarProdutos();
    return NextResponse.json(produtos);
  } catch (erro) {
    console.error('Erro ao listar produtos:', erro);
    return NextResponse.json({ erro: 'Falha ao carregar produtos.' }, { status: 500 });
  }
}

export async function POST(req) {
  let entrada;
  try {
    entrada = await req.json();
  } catch {
    return NextResponse.json({ erro: 'JSON inválido no corpo da requisição.' }, { status: 400 });
  }

  if (!entrada.sku || !String(entrada.sku).trim()) {
    return NextResponse.json({ erro: 'O campo SKU é obrigatório.' }, { status: 400 });
  }
  if (!entrada.titulo || !String(entrada.titulo).trim()) {
    return NextResponse.json({ erro: 'O campo Título é obrigatório.' }, { status: 400 });
  }

  try {
    if (entrada.id) {
      const atualizado = await atualizarProduto(entrada.id, entrada);
      if (!atualizado) {
        return NextResponse.json({ erro: 'Produto não encontrado para atualização.' }, { status: 404 });
      }
      return NextResponse.json(atualizado);
    }
    const novo = await criarProduto(entrada);
    return NextResponse.json(novo);
  } catch (erro) {
    console.error('Erro ao salvar produto:', erro);
    return NextResponse.json({ erro: 'Falha ao salvar produto.' }, { status: 500 });
  }
}
