'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function FormularioLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      const resposta = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senha }),
      });
      const corpo = await resposta.json().catch(() => ({}));
      if (!resposta.ok) {
        setErro(corpo.erro || 'Senha incorreta.');
        setEnviando(false);
        return;
      }
      const proximo = params.get('proximo') || '/';
      router.replace(proximo);
      router.refresh();
    } catch {
      setErro('Falha ao conectar ao servidor.');
      setEnviando(false);
    }
  }

  return (
    <div className="tela-login">
      <form className="caixa-login" onSubmit={enviar}>
        <h1>📦 Cadastro de Produtos</h1>
        <p>Digite a senha para acessar.</p>
        <input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          autoFocus
        />
        <div className="erro-login">{erro}</div>
        <button type="submit" className="btn-primario" style={{ width: '100%' }} disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}

export default function PaginaLogin() {
  return (
    <Suspense fallback={null}>
      <FormularioLogin />
    </Suspense>
  );
}
