import { NextResponse } from 'next/server';
import { NOME_COOKIE, sessaoValida } from './lib/auth';

// Protege todo o site com a senha única, exceto a própria tela de login e a
// rota que a processa. Arquivos internos do Next (_next/*) e o favicon
// também ficam de fora do matcher abaixo.
export default async function proxy(req) {
  const { pathname } = req.nextUrl;

  if (pathname === '/login' || pathname === '/api/login') {
    return NextResponse.next();
  }

  const cookie = req.cookies.get(NOME_COOKIE)?.value;
  if (await sessaoValida(cookie)) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ erro: 'Não autenticado.' }, { status: 401 });
  }

  const destino = new URL('/login', req.url);
  destino.searchParams.set('proximo', pathname);
  return NextResponse.redirect(destino);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
