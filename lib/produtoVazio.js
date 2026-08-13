export const LIMITES_TITULO = { ml: 60, shopee: 120, amazon: 200 };

export function produtoVazio() {
  return {
    id: null,
    sku: '', titulo: '', marca: '', modelo: '', categoria: '', condicao: 'novo',
    custo: 0, preco: 0, precoPromocional: null, estoque: 0, gtin: '',
    descricao: '', bullets: ['', '', '', '', ''], palavrasChave: '',
    especificacoes: [],
    pesoKg: 0, comprimentoCm: 0, larguraCm: 0, alturaCm: 0, garantia: '',
    imagens: [],
    status: 'rascunho',
    canais: { mercadoLivre: false, shopee: false, amazon: false, lojaPropria: false },
  };
}
