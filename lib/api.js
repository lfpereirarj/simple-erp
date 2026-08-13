export async function chamarApi(rota, opcoes) {
  const resposta = await fetch(rota, opcoes);
  let corpo = null;
  const texto = await resposta.text();
  try { corpo = texto ? JSON.parse(texto) : null; } catch { corpo = null; }
  if (!resposta.ok) {
    const msg = (corpo && corpo.erro) ? corpo.erro : `Erro ${resposta.status}`;
    throw new Error(msg);
  }
  return corpo;
}
