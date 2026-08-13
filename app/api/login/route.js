import { NextResponse } from 'next/server';
import { NOME_COOKIE, gerarCookieSessao, senhaConfere } from '../../../lib/auth';

export async function POST(req) {
  if (!process.env.APP_PASSWORD) {
    return NextResponse.json(
      { erro: 'Servidor sem senha configurada (APP_PASSWORD). Configure-a nas variáveis de ambiente da Vercel.' },
      { status: 500 }
    );
  }

  let corpo;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: 'Requisição inválida.' }, { status: 400 });
  }

  const senha = typeof corpo.senha === 'string' ? corpo.senha : '';
  if (!senhaConfere(senha)) {
    return NextResponse.json({ erro: 'Senha incorreta.' }, { status: 401 });
  }

  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.set(NOME_COOKIE, await gerarCookieSessao(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 180 * 24 * 60 * 60,
  });
  return resposta;
}
