import { neon } from '@neondatabase/serverless';

// A Vercel preenche DATABASE_URL automaticamente ao conectar um banco
// Postgres (Neon) ao projeto. POSTGRES_URL é aceito como alternativa caso
// o projeto tenha sido conectado com a integração antiga "Vercel Postgres".
//
// O cliente é criado sob demanda (não no carregamento do módulo) para não
// quebrar `next build`, que carrega as rotas sem as variáveis de ambiente
// de runtime disponíveis.
let clienteSql = null;

function obterCliente() {
  if (!clienteSql) {
    const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!connectionString) {
      throw new Error(
        'Nenhuma variável DATABASE_URL/POSTGRES_URL configurada. ' +
        'Conecte um banco Postgres ao projeto na Vercel (veja o LEIA-ME.md).'
      );
    }
    clienteSql = neon(connectionString);
  }
  return clienteSql;
}

export function sql(strings, ...valores) {
  return obterCliente()(strings, ...valores);
}

let esquemaPronto = null;

// Cria a tabela de produtos se ainda não existir. Idempotente e barato o
// bastante para ser chamado no início de cada rota — mas o resultado é
// cacheado por instância de função para evitar um round-trip a mais em
// toda requisição.
export function garantirEsquema() {
  if (!esquemaPronto) {
    esquemaPronto = sql`
      CREATE TABLE IF NOT EXISTS produtos (
        id                   text PRIMARY KEY,
        sku                  text NOT NULL DEFAULT '',
        titulo               text NOT NULL DEFAULT '',
        marca                text NOT NULL DEFAULT '',
        modelo               text NOT NULL DEFAULT '',
        categoria            text NOT NULL DEFAULT '',
        condicao             text NOT NULL DEFAULT 'novo',
        custo                numeric NOT NULL DEFAULT 0,
        preco                numeric NOT NULL DEFAULT 0,
        preco_promocional    numeric,
        estoque              integer NOT NULL DEFAULT 0,
        gtin                 text NOT NULL DEFAULT '',
        descricao            text NOT NULL DEFAULT '',
        bullets              jsonb NOT NULL DEFAULT '["","","","",""]',
        palavras_chave       text NOT NULL DEFAULT '',
        especificacoes       jsonb NOT NULL DEFAULT '[]',
        peso_kg              numeric NOT NULL DEFAULT 0,
        comprimento_cm       numeric NOT NULL DEFAULT 0,
        largura_cm           numeric NOT NULL DEFAULT 0,
        altura_cm            numeric NOT NULL DEFAULT 0,
        garantia             text NOT NULL DEFAULT '',
        imagens              jsonb NOT NULL DEFAULT '[]',
        status               text NOT NULL DEFAULT 'rascunho',
        canais               jsonb NOT NULL DEFAULT '{"mercadoLivre":false,"shopee":false,"amazon":false,"lojaPropria":false}',
        criado_em            timestamptz NOT NULL DEFAULT now(),
        atualizado_em        timestamptz NOT NULL DEFAULT now()
      )
    `.catch((erro) => {
      esquemaPronto = null; // permite tentar de novo na próxima requisição
      throw erro;
    });
  }
  return esquemaPronto;
}
