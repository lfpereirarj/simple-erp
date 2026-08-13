import { NextResponse } from 'next/server';
import { put, del } from '@vercel/blob';
import { obterTokenBlob } from '../../../lib/blob';

const EXTENSOES_POR_MIME = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

function sanitizarTrecho(texto, maxLen) {
  return String(texto || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '') // remove acentos
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLen) || 'item';
}

export async function POST(req) {
  let entrada;
  try {
    entrada = await req.json();
  } catch {
    return NextResponse.json({ erro: 'JSON inválido no corpo da requisição.' }, { status: 400 });
  }

  const { sku, dataUrl } = entrada;
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
    return NextResponse.json({ erro: 'dataUrl inválido ou ausente.' }, { status: 400 });
  }

  const casamento = dataUrl.match(/^data:([^;]+);base64,(.*)$/s);
  if (!casamento) {
    return NextResponse.json({ erro: 'Formato de dataUrl não reconhecido (esperado base64).' }, { status: 400 });
  }
  const mime = casamento[1];
  const base64 = casamento[2];
  const extensao = EXTENSOES_POR_MIME[mime] || 'jpg';

  let buffer;
  try {
    buffer = Buffer.from(base64, 'base64');
  } catch {
    return NextResponse.json({ erro: 'Não foi possível decodificar a imagem.' }, { status: 400 });
  }
  if (buffer.length === 0) {
    return NextResponse.json({ erro: 'Imagem vazia.' }, { status: 400 });
  }

  const prefixoSku = sanitizarTrecho(sku, 40);
  const nomeArquivo = `produtos/${prefixoSku}-${Date.now()}.${extensao}`;

  const token = obterTokenBlob();
  if (!token) {
    return NextResponse.json(
      { erro: 'Armazenamento de imagens (Vercel Blob) não está configurado neste projeto.' },
      { status: 500 }
    );
  }

  try {
    const blob = await put(nomeArquivo, buffer, {
      access: 'public',
      contentType: mime,
      token,
    });
    return NextResponse.json({ url: blob.url });
  } catch (erro) {
    console.error('Erro ao enviar imagem:', erro);
    // TODO(temporário): expõe o motivo real para diagnosticar a configuração
    // do Blob em produção. Reverter para mensagem genérica depois.
    return NextResponse.json(
      { erro: 'Falha ao enviar imagem para o armazenamento.', detalhe: String(erro && erro.message || erro) },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  const url = req.nextUrl.searchParams.get('url');
  if (!url) {
    return NextResponse.json({ erro: 'Parâmetro "url" ausente.' }, { status: 400 });
  }
  const token = obterTokenBlob();
  if (!token) {
    return NextResponse.json(
      { erro: 'Armazenamento de imagens (Vercel Blob) não está configurado neste projeto.' },
      { status: 500 }
    );
  }
  try {
    await del(url, { token });
  } catch (erro) {
    console.error('Erro ao remover imagem:', erro);
    return NextResponse.json({ erro: 'Falha ao remover a imagem.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
