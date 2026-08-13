'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { chamarApi } from '../../lib/api';
import { produtoVazio } from '../../lib/produtoVazio';
import ListaProdutos from './ListaProdutos';
import FormularioProduto from './FormularioProduto';
import Notificacao from './Notificacao';
import {
  exportarMercadoLivre, exportarShopee, exportarAmazon, exportarShopify, exportarGeral,
  baixarImagensDoProduto,
} from '../../lib/csv';

export default function App() {
  const router = useRouter();

  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [produtoAtual, setProdutoAtual] = useState(null);
  const [idOriginal, setIdOriginal] = useState(null);
  const [sujo, setSujo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [buscaTexto, setBuscaTexto] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');
  const [notificacao, setNotificacao] = useState(null);

  const sujoRef = useRef(false);
  sujoRef.current = sujo;
  const timerNotificacao = useRef(null);

  function notificar(mensagem, tipo) {
    setNotificacao({ mensagem, tipo });
    clearTimeout(timerNotificacao.current);
    timerNotificacao.current = setTimeout(() => setNotificacao(null), 3500);
  }

  async function carregarProdutos() {
    try {
      const lista = await chamarApi('/api/produtos');
      setProdutos(lista);
    } catch (erro) {
      notificar('Falha ao carregar produtos: ' + erro.message, 'erro');
      setProdutos([]);
    }
    setCarregando(false);
  }

  useEffect(() => { carregarProdutos(); }, []);

  useEffect(() => {
    function aoSair(e) {
      if (sujoRef.current) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    }
    window.addEventListener('beforeunload', aoSair);
    return () => window.removeEventListener('beforeunload', aoSair);
  }, []);

  function confirmarDescarteSeNecessario() {
    if (!sujo) return true;
    return confirm('Há alterações não salvas neste produto. Deseja descartá-las?');
  }

  function selecionarProduto(id) {
    if (!confirmarDescarteSeNecessario()) return;
    const produto = produtos.find((p) => p.id === id);
    if (!produto) return;
    setProdutoAtual(JSON.parse(JSON.stringify(produto)));
    setIdOriginal(id);
    setSujo(false);
  }

  function novoProduto() {
    if (!confirmarDescarteSeNecessario()) return;
    setProdutoAtual(produtoVazio());
    setIdOriginal(null);
    setSujo(false);
  }

  function fecharFormulario() {
    setProdutoAtual(null);
    setIdOriginal(null);
  }

  function atualizarProdutoAtual(patch) {
    setProdutoAtual((atual) => ({ ...atual, ...patch }));
    setSujo(true);
  }

  async function salvar(e) {
    e.preventDefault();
    if (!produtoAtual.sku || !produtoAtual.sku.trim()) { notificar('Informe o SKU.', 'erro'); return; }
    if (!produtoAtual.titulo || !produtoAtual.titulo.trim()) { notificar('Informe o título.', 'erro'); return; }

    const payload = { ...produtoAtual };
    if (idOriginal) payload.id = idOriginal;

    setSalvando(true);
    try {
      const salvo = await chamarApi('/api/produtos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      setIdOriginal(salvo.id);
      setProdutoAtual(JSON.parse(JSON.stringify(salvo)));
      setSujo(false);
      await carregarProdutos();
      notificar('Produto salvo com sucesso.');
    } catch (erro) {
      notificar('Falha ao salvar: ' + erro.message, 'erro');
    }
    setSalvando(false);
  }

  function descartar() {
    if (!idOriginal) {
      if (!confirmarDescarteSeNecessario()) return;
      fecharFormulario();
      return;
    }
    selecionarProduto(idOriginal);
  }

  async function excluir() {
    if (!idOriginal) {
      fecharFormulario();
      return;
    }
    if (!confirm('Excluir este produto e suas imagens? Esta ação não pode ser desfeita.')) return;
    try {
      await chamarApi('/api/produtos/' + encodeURIComponent(idOriginal), { method: 'DELETE' });
      notificar('Produto excluído.');
      setSujo(false);
      fecharFormulario();
      await carregarProdutos();
    } catch (erro) {
      notificar('Falha ao excluir: ' + erro.message, 'erro');
    }
  }

  async function sair() {
    await fetch('/api/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  }

  function exportar(tipo) {
    if (produtos.length === 0) { notificar('Não há produtos cadastrados para exportar.', 'erro'); return; }
    if (tipo === 'mercadoLivre') exportarMercadoLivre(produtos);
    if (tipo === 'shopee') exportarShopee(produtos);
    if (tipo === 'amazon') exportarAmazon(produtos);
    if (tipo === 'shopify') exportarShopify(produtos);
    if (tipo === 'geral') exportarGeral(produtos);
  }

  const produtosFiltrados = produtos.filter((p) => {
    const busca = buscaTexto.trim().toLowerCase();
    if (busca) {
      const alvo = `${p.titulo} ${p.sku} ${p.marca}`.toLowerCase();
      if (!alvo.includes(busca)) return false;
    }
    if (filtroStatus && p.status !== filtroStatus) return false;
    return true;
  });

  return (
    <>
      <div id="app-topo">
        <h1>📦 Cadastro de Produtos</h1>
        <div className="info-servidor">
          <button type="button" className="btn-sair" onClick={sair}>Sair</button>
        </div>
      </div>

      <div id="layout">
        <aside className="painel" id="coluna-lista">
          <div className="cabecalho-lista">
            <button id="btn-novo-produto" type="button" onClick={novoProduto}>+ Novo produto</button>
            <input
              type="search" id="campo-busca" placeholder="Buscar por título, SKU ou marca…"
              value={buscaTexto} onChange={(e) => setBuscaTexto(e.target.value)}
            />
            <select id="filtro-status" value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}>
              <option value="">Todos os status</option>
              <option value="rascunho">Rascunho</option>
              <option value="pronto">Pronto</option>
              <option value="publicado">Publicado</option>
            </select>
          </div>
          <div id="lista-produtos">
            {carregando
              ? <div className="lista-vazia">Carregando produtos…</div>
              : <ListaProdutos produtos={produtosFiltrados} idSelecionado={idOriginal} onSelecionar={selecionarProduto} />}
          </div>

          <details id="exportacoes">
            <summary>⇩ Exportar / Importar marketplaces</summary>
            <div className="botoes-export">
              <button className="btn-export" onClick={() => exportar('mercadoLivre')}>Mercado Livre (.csv)</button>
              <button className="btn-export" onClick={() => exportar('shopee')}>Shopee (.csv)</button>
              <button className="btn-export" onClick={() => exportar('amazon')}>Amazon (.csv)</button>
              <button className="btn-export" onClick={() => exportar('shopify')}>Shopify / Nuvemshop / Woo (.csv)</button>
              <button className="btn-export" onClick={() => exportar('geral')}>Planilha geral (.csv)</button>
              <button
                className="btn-export"
                onClick={() => baixarImagensDoProduto(produtoAtual, notificar)}
              >
                Baixar imagens do produto atual
              </button>
            </div>
          </details>
        </aside>

        <section className="painel" id="coluna-form-wrap">
          {!produtoAtual ? (
            <div id="tela-vazia">
              <h2>Nenhum produto selecionado</h2>
              <p>Escolha um produto na lista à esquerda ou clique em "+ Novo produto".</p>
            </div>
          ) : (
            <FormularioProduto
              produto={produtoAtual}
              idOriginal={idOriginal}
              sujo={sujo}
              salvando={salvando}
              onAtualizar={atualizarProdutoAtual}
              onSalvar={salvar}
              onDescartar={descartar}
              onExcluir={excluir}
              notificar={notificar}
            />
          )}
        </section>
      </div>

      <Notificacao notificacao={notificacao} />
    </>
  );
}
