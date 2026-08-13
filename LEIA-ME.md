# Cadastro de Produtos — Guia de Uso

Este é o sistema para cadastrar os produtos da loja e gerar os arquivos de
importação para o Mercado Livre, Shopee, Amazon, Shopify/Nuvemshop/WooCommerce
e uma planilha geral de conferência.

Este guia foi escrito para quem **não é programador**. Siga os passos na ordem.

> **O que mudou:** o sistema agora roda na internet (hospedado na Vercel), não
> mais dentro do seu computador. Isso quer dizer que **não precisa mais deixar
> nenhum PC ligado** para você ou sua esposa acessarem — o sistema fica
> disponível o tempo todo, de qualquer computador, em qualquer rede.

---

## 1. Publicar o sistema na Vercel (fazer uma única vez)

### 1.1. Criar conta na Vercel

1. Acesse [vercel.com](https://vercel.com) e crie uma conta gratuita
   (pode entrar com sua conta do GitHub).

### 1.2. Subir este projeto para o GitHub

Se este projeto ainda não estiver em um repositório do GitHub, crie um
repositório (pode ser privado) e envie os arquivos desta pasta para ele.
Se você já tem um repositório configurado, basta enviar (`git push`) as
alterações atuais.

### 1.3. Importar o projeto na Vercel

1. No painel da Vercel, clique em **"Add New..." → "Project"**.
2. Escolha o repositório do GitHub deste sistema e clique em **"Import"**.
3. Não é necessário mudar nenhuma configuração de build — a Vercel já
   reconhece automaticamente que é um projeto Next.js.
4. **Ainda não clique em "Deploy"** — antes, siga os passos 1.4 e 1.5 abaixo
   para conectar o banco de dados e o armazenamento de imagens, senão o
   sistema sobe sem lugar para guardar os produtos.

### 1.4. Conectar o banco de dados (Postgres)

1. Ainda na tela de importação (ou depois, em **Project → Storage**), clique
   em **"Create Database"**.
2. Escolha **"Postgres"** (fornecido pela Neon).
3. Dê um nome (ex: `cadastro-produtos-db`) e confirme.
4. A Vercel conecta o banco automaticamente ao projeto e preenche sozinha a
   variável `DATABASE_URL` — você não precisa copiar nem digitar nada.

### 1.5. Conectar o armazenamento de imagens (Blob)

1. Na mesma área de **Storage**, clique em **"Create Database"** de novo
   (o Blob também aparece nessa lista) e escolha **"Blob"**.
2. Dê um nome (ex: `cadastro-produtos-imagens`) e confirme.
3. Assim como o banco, a Vercel preenche sozinha a variável
   `BLOB_READ_WRITE_TOKEN`.

### 1.6. Definir a senha de acesso

1. Vá em **Project → Settings → Environment Variables**.
2. Adicione uma variável chamada `APP_PASSWORD` com o valor sendo a senha
   que você e sua esposa vão usar para entrar no sistema (escolha algo que
   só vocês saibam — não uma senha que você já usa em outro lugar).
3. Salve.

### 1.7. Publicar

1. Volte para a aba **Deployments** e clique em **"Deploy"** (ou, se o
   deploy já tinha rodado antes de você configurar a senha, clique em
   **"Redeploy"** para que a variável `APP_PASSWORD` entre em vigor).
2. Em cerca de 1 minuto a Vercel mostra um endereço parecido com:
   ```
   https://cadastro-produtos-seu-nome.vercel.app
   ```
3. Esse é o endereço definitivo do sistema. Salve-o num favorito do
   navegador — é o mesmo endereço que você e sua esposa vão usar sempre.

---

## 2. Como usar no dia a dia

1. Abra o endereço `https://....vercel.app` em qualquer computador,
   celular ou tablet, conectado a qualquer internet (não precisa ser a
   rede de casa).
2. Digite a senha (`APP_PASSWORD`) que você configurou no passo 1.6.
3. Pronto — pode cadastrar produtos, subir fotos e exportar os CSVs.

Para sua esposa acessar, basta passar a ela o endereço e a senha (por
WhatsApp, por exemplo). Não existe usuário separado — os dois usam a mesma
senha, no mesmo sistema, vendo os mesmos produtos ao mesmo tempo.

> A sessão fica lembrada no navegador por 180 dias, então normalmente não é
> preciso digitar a senha toda vez — só na primeira vez em cada navegador/
> dispositivo, ou depois de usar o botão **"Sair"**.

---

## 3. Backup dos dados

Os produtos ficam salvos no banco de dados (Postgres/Neon) e as fotos no
armazenamento de imagens (Vercel Blob) — ambos hospedados na nuvem, com
cópias de segurança automáticas feitas pela própria Neon/Vercel. Você não
precisa copiar pastas manualmente como antes.

Ainda assim, é uma boa prática ter uma cópia própria de vez em quando:

1. No sistema, abra **"⇩ Exportar / Importar marketplaces"** na lista à
   esquerda.
2. Clique em **"Planilha geral (.csv)"** — isso baixa uma cópia de todos os
   produtos cadastrados (sem as fotos) para o seu computador.
3. Guarde esse arquivo (ex: numa pasta do Google Drive/OneDrive) uma vez por
   mês ou antes de qualquer mudança grande.

---

## 4. Atualizações do sistema

Sempre que houver uma melhoria no código (uma nova versão enviada ao
repositório do GitHub), a Vercel publica a atualização automaticamente em
poucos minutos, sem precisar fazer nada manualmente. O endereço do sistema
não muda.

---

## 5. Rodar no seu próprio computador (opcional, só para testes)

Isso não é necessário no uso normal — é só para quem quiser testar
alterações antes de publicar. Requer [Node.js](https://nodejs.org) instalado.

1. Copie o arquivo `.env.example` para `.env.local` e preencha:
   - `DATABASE_URL`: copie o valor em Vercel → Storage → seu banco → `.env.local` (a Vercel mostra um botão para copiar as variáveis prontas).
   - `BLOB_READ_WRITE_TOKEN`: mesma ideia, na aba do Blob.
   - `APP_PASSWORD`: qualquer senha para testar localmente.
2. No terminal, dentro da pasta do projeto:
   ```
   npm install
   npm run dev
   ```
3. Acesse `http://localhost:3000`.

> Atenção: usar o mesmo `DATABASE_URL`/`BLOB_READ_WRITE_TOKEN` da produção
> localmente significa que você estará editando os **mesmos dados reais**.
> Isso é seguro (é o mesmo banco), mas não é um ambiente de teste isolado.
