// Mesma ideia do lib/db.js: a Vercel normalmente cria BLOB_READ_WRITE_TOKEN
// sem prefixo, mas se a conexão foi feita com um prefixo personalizado
// (ex.: "DB"), o nome vira `<PREFIXO>_BLOB_READ_WRITE_TOKEN`. Procuramos em
// ambos os formatos em vez de depender só do nome padrão.
export function obterTokenBlob() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN;
  const chave = Object.keys(process.env).find(
    (k) => /_BLOB_READ_WRITE_TOKEN$/.test(k) && process.env[k]
  );
  return chave ? process.env[chave] : undefined;
}
