export async function chamarApi(rota, opcoes) {
  const resposta = await fetch(rota, opcoes);
  let corpo = null;
  const texto = await resposta.text();
  try { corpo = texto ? JSON.parse(texto) : null; } catch { corpo = null; }
  if (!resposta.ok) {
    let msg = (corpo && corpo.erro) ? corpo.erro : `Erro ${resposta.status}`;
    // TODO(temporário): concatena o detalhe de diagnóstico quando presente.
    if (corpo && corpo.detalhe) msg += ' — ' + corpo.detalhe;
    throw new Error(msg);
  }
  return corpo;
}
