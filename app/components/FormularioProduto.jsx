'use client';

import { LIMITES_TITULO } from '../../lib/produtoVazio';
import GerenciadorImagens from './GerenciadorImagens';

async function copiarTexto(texto, notificar) {
  try {
    await navigator.clipboard.writeText(texto);
    notificar('Copiado para a área de transferência.');
  } catch {
    const area = document.createElement('textarea');
    area.value = texto;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      notificar('Copiado para a área de transferência.');
    } catch {
      notificar('Não foi possível copiar automaticamente.', 'erro');
    }
    document.body.removeChild(area);
  }
}

export default function FormularioProduto({ produto: p, idOriginal, sujo, salvando, onAtualizar, onSalvar, onDescartar, onExcluir, notificar }) {
  const tituloLen = (p.titulo || '').length;

  function campoTexto(nome) {
    return {
      value: p[nome] ?? '',
      onChange: (e) => onAtualizar({ [nome]: e.target.value }),
    };
  }
  function campoNumero(nome) {
    return {
      value: p[nome] ?? 0,
      onChange: (e) => onAtualizar({ [nome]: Number(e.target.value) || 0 }),
    };
  }

  function atualizarBullet(i, valor) {
    const bullets = [...p.bullets];
    bullets[i] = valor;
    onAtualizar({ bullets });
  }

  function atualizarSpec(i, campo, valor) {
    const especificacoes = p.especificacoes.map((e, idx) => idx === i ? { ...e, [campo]: valor } : e);
    onAtualizar({ especificacoes });
  }
  function removerSpec(i) {
    onAtualizar({ especificacoes: p.especificacoes.filter((_, idx) => idx !== i) });
  }
  function adicionarSpec() {
    onAtualizar({ especificacoes: [...p.especificacoes, { nome: '', valor: '' }] });
  }
  function copiarFicha() {
    const specs = p.especificacoes.filter((e) => e.nome || e.valor);
    if (specs.length === 0) { notificar('Não há especificações para copiar.', 'erro'); return; }
    copiarTexto(specs.map((e) => `${e.nome}: ${e.valor}`).join('\n'), notificar);
  }

  return (
    <form id="coluna-form" onSubmit={onSalvar}>
      <h2 id="titulo-form">{idOriginal ? 'Editando produto' : 'Novo produto'}</h2>

      <fieldset className="secao">
        <legend>Identificação</legend>
        <div className="grade col-3">
          <div className="campo"><label htmlFor="f-sku">SKU</label><input type="text" id="f-sku" required {...campoTexto('sku')} /></div>
          <div className="campo" style={{ gridColumn: 'span 2' }}>
            <label htmlFor="f-titulo">Título</label>
            <div className="linha-com-botao">
              <input type="text" id="f-titulo" required {...campoTexto('titulo')} />
              <button type="button" className="btn-mini" onClick={() => copiarTexto(p.titulo, notificar)}>Copiar</button>
            </div>
            <div className="contadores-titulo">
              <span className={'contador' + (tituloLen > LIMITES_TITULO.ml ? ' estourou' : '')}>ML {tituloLen}/{LIMITES_TITULO.ml}</span>
              <span className={'contador' + (tituloLen > LIMITES_TITULO.shopee ? ' estourou' : '')}>Shopee {tituloLen}/{LIMITES_TITULO.shopee}</span>
              <span className={'contador' + (tituloLen > LIMITES_TITULO.amazon ? ' estourou' : '')}>Amazon {tituloLen}/{LIMITES_TITULO.amazon}</span>
            </div>
          </div>
          <div className="campo"><label htmlFor="f-marca">Marca</label><input type="text" id="f-marca" {...campoTexto('marca')} /></div>
          <div className="campo"><label htmlFor="f-modelo">Modelo</label><input type="text" id="f-modelo" {...campoTexto('modelo')} /></div>
          <div className="campo"><label htmlFor="f-categoria">Categoria</label><input type="text" id="f-categoria" {...campoTexto('categoria')} /></div>
          <div className="campo">
            <label htmlFor="f-condicao">Condição</label>
            <select id="f-condicao" value={p.condicao} onChange={(e) => onAtualizar({ condicao: e.target.value })}>
              <option value="novo">Novo</option>
              <option value="usado">Usado</option>
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset className="secao">
        <legend>Comercial</legend>
        <div className="grade col-4">
          <div className="campo"><label htmlFor="f-custo">Custo (R$)</label><input type="number" step="0.01" id="f-custo" {...campoNumero('custo')} /></div>
          <div className="campo"><label htmlFor="f-preco">Preço (R$)</label><input type="number" step="0.01" id="f-preco" {...campoNumero('preco')} /></div>
          <div className="campo">
            <label htmlFor="f-preco-promo">Preço promocional (R$)</label>
            <input
              type="number" step="0.01" id="f-preco-promo"
              value={p.precoPromocional ?? ''}
              onChange={(e) => onAtualizar({ precoPromocional: e.target.value === '' ? null : Number(e.target.value) })}
            />
          </div>
          <div className="campo"><label htmlFor="f-estoque">Estoque</label><input type="number" step="1" id="f-estoque" value={p.estoque ?? 0} onChange={(e) => onAtualizar({ estoque: Math.trunc(Number(e.target.value) || 0) })} /></div>
        </div>
        <div className="grade col-4" style={{ marginTop: 10 }}>
          <div className="campo"><label htmlFor="f-gtin">GTIN / EAN</label><input type="text" id="f-gtin" {...campoTexto('gtin')} /></div>
        </div>
      </fieldset>

      <fieldset className="secao">
        <legend>Conteúdo</legend>
        <div className="campo">
          <label htmlFor="f-descricao">Descrição</label>
          <div className="linha-com-botao">
            <textarea id="f-descricao" rows={6} {...campoTexto('descricao')} />
          </div>
          <button type="button" className="btn-mini" style={{ alignSelf: 'flex-start', marginTop: 4 }} onClick={() => copiarTexto(p.descricao, notificar)}>Copiar descrição</button>
        </div>
        <div style={{ marginTop: 12 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#444' }}>Bullet points</label>
          <div id="lista-bullets">
            {p.bullets.map((valor, i) => (
              <div className="linha-bullet" key={i}>
                <span className="num">{i + 1}.</span>
                <input type="text" maxLength={500} value={valor} onChange={(e) => atualizarBullet(i, e.target.value)} />
              </div>
            ))}
          </div>
        </div>
        <div className="campo" style={{ marginTop: 10 }}>
          <label htmlFor="f-palavras-chave">Palavras-chave</label>
          <input type="text" id="f-palavras-chave" placeholder="separadas por vírgula" {...campoTexto('palavrasChave')} />
        </div>
      </fieldset>

      <fieldset className="secao">
        <legend>Especificações</legend>
        <div id="lista-especificacoes">
          {p.especificacoes.map((spec, i) => (
            <div className="linha-especificacao" key={i}>
              <input type="text" placeholder="Nome (ex: Voltagem)" value={spec.nome} onChange={(e) => atualizarSpec(i, 'nome', e.target.value)} />
              <input type="text" placeholder="Valor (ex: Bivolt)" value={spec.valor} onChange={(e) => atualizarSpec(i, 'valor', e.target.value)} />
              <button type="button" className="btn-mini perigo" onClick={() => removerSpec(i)}>Remover</button>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
          <button type="button" className="btn-mini" onClick={adicionarSpec}>+ Adicionar linha</button>
          <button type="button" className="btn-mini" onClick={copiarFicha}>Copiar ficha técnica</button>
        </div>
      </fieldset>

      <fieldset className="secao">
        <legend>Logística</legend>
        <div className="grade col-4">
          <div className="campo"><label htmlFor="f-peso">Peso (kg)</label><input type="number" step="0.01" id="f-peso" {...campoNumero('pesoKg')} /></div>
          <div className="campo"><label htmlFor="f-comprimento">Comprimento (cm)</label><input type="number" step="0.1" id="f-comprimento" {...campoNumero('comprimentoCm')} /></div>
          <div className="campo"><label htmlFor="f-largura">Largura (cm)</label><input type="number" step="0.1" id="f-largura" {...campoNumero('larguraCm')} /></div>
          <div className="campo"><label htmlFor="f-altura">Altura (cm)</label><input type="number" step="0.1" id="f-altura" {...campoNumero('alturaCm')} /></div>
        </div>
        <div className="campo" style={{ marginTop: 10 }}>
          <label htmlFor="f-garantia">Garantia</label>
          <input type="text" id="f-garantia" placeholder="ex: 12 meses" {...campoTexto('garantia')} />
        </div>
      </fieldset>

      <fieldset className="secao">
        <legend>Imagens</legend>
        <GerenciadorImagens
          imagens={p.imagens}
          sku={p.sku || ''}
          onImagensChange={(imagens) => onAtualizar({ imagens })}
          notificar={notificar}
        />
      </fieldset>

      <fieldset className="secao">
        <legend>Controle</legend>
        <div className="grade col-2">
          <div className="campo">
            <label htmlFor="f-status">Status</label>
            <select id="f-status" value={p.status} onChange={(e) => onAtualizar({ status: e.target.value })}>
              <option value="rascunho">Rascunho</option>
              <option value="pronto">Pronto</option>
              <option value="publicado">Publicado</option>
            </select>
          </div>
          <div className="campo">
            <label>Canais publicados</label>
            <div className="canais-caixas">
              {[['mercadoLivre', 'Mercado Livre'], ['shopee', 'Shopee'], ['amazon', 'Amazon'], ['lojaPropria', 'Loja própria']].map(([chave, rotulo]) => (
                <label className="caixa-canal" key={chave}>
                  <input
                    type="checkbox"
                    checked={!!p.canais[chave]}
                    onChange={(e) => onAtualizar({ canais: { ...p.canais, [chave]: e.target.checked } })}
                  />
                  {rotulo}
                </label>
              ))}
            </div>
          </div>
        </div>
      </fieldset>

      <div id="barra-acoes-form">
        <span className="indicador-sujo" style={{ display: sujo ? 'inline' : 'none' }}>● alterações não salvas</span>
        <button type="button" className="btn-perigo-solido" onClick={onExcluir}>Excluir produto</button>
        <button type="button" className="btn-secundario" onClick={onDescartar}>Descartar</button>
        <button type="submit" className="btn-primario" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar produto'}</button>
      </div>
    </form>
  );
}
