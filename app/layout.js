import './globals.css';

export const metadata = {
  title: 'Cadastro de Produtos',
  description: 'Cadastro de produtos para marketplaces (Mercado Livre, Shopee, Amazon, Shopify/Nuvemshop/WooCommerce).',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
