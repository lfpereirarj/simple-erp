function rotuloStatus(status) {
  return { rascunho: 'Rascunho', pronto: 'Pronto', publicado: 'Publicado' }[status] || status;
}
function formatarMoeda(v) {
  const n = Number(v) || 0;
  return 'R$ ' + n.toFixed(2).replace('.', ',');
}
function rotuloCanal(canal) {
  return { mercadoLivre: 'ML', shopee: 'Shopee', amazon: 'Amazon', lojaPropria: 'Loja' }[canal];
}

export default function ListaProdutos({ produtos, idSelecionado, onSelecionar }) {
  if (produtos.length === 0) {
    return <div className="lista-vazia">Nenhum produto encontrado.</div>;
  }

  return (
    <>
      {produtos.map((p) => {
        const principal = p.imagens && p.imagens[0] ? p.imagens[0].url : null;
        const badges = ['mercadoLivre', 'shopee', 'amazon', 'lojaPropria'].filter((c) => p.canais && p.canais[c]);

        return (
          <div
            key={p.id}
            className={'item-produto' + (p.id === idSelecionado ? ' selecionado' : '')}
            onClick={() => onSelecionar(p.id)}
          >
            {principal
              ? <img className="miniatura" src={principal} alt="" />
              : <div className="miniatura vazia">sem foto</div>}
            <div className="info">
              <div className="titulo">{p.titulo || '(sem título)'}</div>
              <div className="detalhes">
                <span>{p.sku || ''}</span>
                <span>·</span>
                <span>{formatarMoeda(p.preco)}</span>
              </div>
              <div className="badges">
                <span className="badge">{rotuloStatus(p.status)}</span>
                {badges.map((c) => <span key={c} className="badge ativo">{rotuloCanal(c)}</span>)}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
