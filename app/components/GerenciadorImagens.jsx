'use client';

import { useRef, useState } from 'react';
import { redimensionarImagem } from '../../lib/imagem';
import { chamarApi } from '../../lib/api';

export default function GerenciadorImagens({ imagens, sku, onImagensChange, notificar }) {
  const inputRef = useRef(null);
  const indiceArrastadoRef = useRef(null);
  const [arrastandoZona, setArrastandoZona] = useState(false);
  const [indiceArrastandoItem, setIndiceArrastandoItem] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function processarArquivos(fileList) {
    const arquivos = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (arquivos.length === 0) return;

    const skuAtual = sku.trim() || 'produto';
    setEnviando(true);
    let atuais = imagens;
    for (const arquivo of arquivos) {
      try {
        const dataUrl = await redimensionarImagem(arquivo);
        const resultado = await chamarApi('/api/imagens', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sku: skuAtual, dataUrl }),
        });
        atuais = [...atuais, { url: resultado.url }];
        onImagensChange(atuais);
      } catch (erro) {
        notificar('Falha ao enviar imagem: ' + erro.message, 'erro');
      }
    }
    setEnviando(false);
  }

  async function remover(i) {
    if (!confirm('Remover esta imagem definitivamente?')) return;
    const img = imagens[i];
    try {
      await chamarApi('/api/imagens?url=' + encodeURIComponent(img.url), { method: 'DELETE' });
    } catch (erro) {
      notificar('Aviso: falha ao remover arquivo no servidor (' + erro.message + ')', 'erro');
    }
    onImagensChange(imagens.filter((_, idx) => idx !== i));
  }

  function tornarPrincipal(i) {
    const arr = [...imagens];
    const [item] = arr.splice(i, 1);
    arr.unshift(item);
    onImagensChange(arr);
  }

  function onDropThumb(i) {
    const de = indiceArrastadoRef.current;
    indiceArrastadoRef.current = null;
    setIndiceArrastandoItem(null);
    if (de === null || de === i) return;
    const arr = [...imagens];
    const [movido] = arr.splice(de, 1);
    arr.splice(i, 0, movido);
    onImagensChange(arr);
  }

  return (
    <>
      <div
        id="zona-imagens"
        className={arrastandoZona ? 'arrastando' : ''}
        onClick={() => inputRef.current?.click()}
        onDragEnter={(e) => { e.preventDefault(); setArrastandoZona(true); }}
        onDragOver={(e) => { e.preventDefault(); setArrastandoZona(true); }}
        onDragLeave={(e) => { e.preventDefault(); setArrastandoZona(false); }}
        onDrop={(e) => {
          e.preventDefault();
          setArrastandoZona(false);
          if (e.dataTransfer.files && e.dataTransfer.files.length) {
            processarArquivos(e.dataTransfer.files);
          }
        }}
      >
        {enviando ? 'Enviando imagens…' : (
          <>
            Arraste imagens aqui ou clique para escolher<br />
            <span style={{ fontSize: 11 }}>A primeira imagem é a foto principal. Serão redimensionadas automaticamente.</span>
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length) processarArquivos(e.target.files);
          e.target.value = '';
        }}
      />
      <div id="grade-thumbs">
        {imagens.map((img, i) => (
          <div
            key={img.url}
            className={'thumb' + (indiceArrastandoItem === i ? ' arrastando-item' : '')}
            draggable
            onDragStart={() => { indiceArrastadoRef.current = i; setIndiceArrastandoItem(i); }}
            onDragEnd={() => setIndiceArrastandoItem(null)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onDropThumb(i); }}
          >
            {i === 0 && <span className="rotulo-principal">PRINCIPAL</span>}
            <img src={img.url} alt="" />
            <div className="acoes-thumb">
              {i !== 0 && <button type="button" onClick={() => tornarPrincipal(i)}>★ Principal</button>}
              <button type="button" onClick={() => remover(i)}>Remover</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
