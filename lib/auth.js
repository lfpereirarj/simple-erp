// Autenticação simples por senha única compartilhada.
//
// Não há cadastro de usuário nem "esqueci minha senha": só existe uma senha
// (APP_PASSWORD), guardada como variável de ambiente na Vercel. Ao logar
// corretamente, é gravado um cookie assinado (HMAC-SHA256) com validade de
// 180 dias. Usa Web Crypto (crypto.subtle) em vez do módulo "crypto" do
// Node porque este arquivo roda tanto em middleware (runtime Edge) quanto
// em rotas de API (runtime Node) — Web Crypto funciona nos dois.

export const NOME_COOKIE = 'sessao_cadastro';
const VALIDADE_MS = 180 * 24 * 60 * 60 * 1000; // 180 dias

function paraBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binario = '';
  for (const b of bytes) binario += String.fromCharCode(b);
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function chaveAssinatura() {
  const senha = process.env.APP_PASSWORD || '';
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode('cadastro-produtos:' + senha),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return material;
}

async function assinar(texto) {
  const chave = await chaveAssinatura();
  const assinatura = await crypto.subtle.sign('HMAC', chave, new TextEncoder().encode(texto));
  return paraBase64Url(assinatura);
}

// Gera o valor do cookie de sessão para gravar após um login correto.
export async function gerarCookieSessao() {
  const expiraEm = String(Date.now() + VALIDADE_MS);
  const assinatura = await assinar(expiraEm);
  return `${expiraEm}.${assinatura}`;
}

// Confere se um valor de cookie é uma sessão válida e ainda não expirada.
export async function sessaoValida(valorCookie) {
  if (!process.env.APP_PASSWORD) return false; // sem senha configurada, nunca libera
  if (!valorCookie || typeof valorCookie !== 'string') return false;
  const [expiraEm, assinatura] = valorCookie.split('.');
  if (!expiraEm || !assinatura) return false;
  if (Date.now() > Number(expiraEm)) return false;
  const esperada = await assinar(expiraEm);
  return esperada === assinatura;
}

export function senhaConfere(tentativa) {
  const senha = process.env.APP_PASSWORD || '';
  return senha.length > 0 && tentativa === senha;
}
