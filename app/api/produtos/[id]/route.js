import { NextResponse } from 'next/server';
import { del } from '@vercel/blob';
import { excluirProduto } from '../../../../lib/produtos';
import { obterTokenBlob } from '../../../../lib/blob';

export async function DELETE(req, { params }) {
  const { id } = await params;

  let removido;
  try {
    removido = await excluirProduto(id);
  } catch (erro) {
    console.error('Erro ao excluir produto:', erro);
    return NextResponse.json({ erro: 'Falha ao excluir produto.' }, { status: 500 });
  }

  if (!removido) {
    return NextResponse.json({ erro: 'Produto não encontrado.' }, { status: 404 });
  }

  // Melhor esforço: remove as imagens do produto do armazenamento (Vercel
  // Blob). Se alguma falhar, o produto já foi excluído mesmo assim — não
  // vale a pena bloquear a resposta por causa disso.
  const urls = (removido.imagens || []).map((i) => i.url).filter(Boolean);
  const token = obterTokenBlob();
  if (urls.length && token) {
    try {
      await del(urls, { token });
    } catch (erro) {
      console.error('Aviso: falha ao remover imagens do produto excluído.', erro);
    }
  }

  return NextResponse.json({ ok: true, id });
}
