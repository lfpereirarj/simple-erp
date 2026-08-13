export default function Notificacao({ notificacao }) {
  const visivel = !!notificacao;
  const classe = 'visivel' + (notificacao?.tipo === 'erro' ? ' erro' : '');
  return (
    <div id="caixa-notificacao" className={visivel ? classe : ''}>
      {notificacao?.mensagem || ''}
    </div>
  );
}
