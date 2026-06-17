# ☁️ Configurar a nuvem (Supabase) — passo a passo

O app agora salva tudo **na nuvem**: seus dados sobrevivem à desinstalação, sincronizam
entre aparelhos e ficam protegidos por login. Para isso você precisa criar um projeto
gratuito no Supabase (uma vez só). Leva ~5 minutos.

## 1. Criar o projeto

1. Acesse <https://supabase.com> e crie uma conta (pode entrar com o GitHub/Google).
2. Clique em **New project**.
3. Dê um nome (ex: `meu-financeiro`), defina uma **Database Password** (guarde-a) e
   escolha a região mais próxima (ex: *South America (São Paulo)*).
4. Aguarde 1–2 minutos enquanto o projeto é provisionado.

## 2. Criar as tabelas

1. No menu lateral, abra **SQL Editor** → **New query**.
2. Abra o arquivo [`supabase/schema.sql`](supabase/schema.sql) deste projeto, copie todo
   o conteúdo e cole no editor.
3. Clique em **Run**. Deve aparecer "Success. No rows returned".

Isso cria as tabelas `transactions` e `goals` e ativa a segurança por usuário (RLS) —
cada conta só enxerga os próprios dados.

## 3. Pegar as credenciais

1. No menu lateral, abra **Project Settings** (engrenagem) → **API Keys**
   (ou **Data API**).
2. Copie dois valores:
   - **Project URL** — algo como `https://abcdefgh.supabase.co`
   - **anon public** key — uma chave longa (`eyJ...`). É segura para usar no app.

> ⚠️ Use a chave **anon public**, **nunca** a `service_role` (essa é secreta e dá acesso
> total — não pode ir para o app).

## 4. Configurar o app

1. Na raiz do projeto, copie o arquivo `.env.example` para `.env`.
2. Preencha com os valores do passo 3:

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJI...sua-chave...
   ```

3. Reinicie o servidor **limpando o cache** (importante para ler o `.env`):

   ```bash
   npx expo start -c
   ```

## 5. (Opcional) Confirmação de e-mail

Por padrão, o Supabase pede confirmação de e-mail ao cadastrar. Para testar mais rápido
durante o desenvolvimento, você pode desativar em:

**Authentication → Sign In / Providers → Email → desmarque "Confirm email"**.

Com isso o cadastro já entra direto, sem precisar clicar em link no e-mail.

## Pronto! 🎉

Abra o app: vai aparecer a tela de **login**. Crie sua conta e comece a usar. Os mesmos
dados aparecem ao entrar com a mesma conta em qualquer outro celular. O app recarrega os
dados automaticamente sempre que você volta para ele.

### Dúvidas comuns

- **"Configure o Supabase" aparece na tela:** o `.env` não foi lido. Confira o nome do
  arquivo (`.env`, sem extensão) e reinicie com `npx expo start -c`.
- **Cadastro não entra:** provavelmente o e-mail precisa ser confirmado (veja o passo 5).
- **"E-mail ou senha incorretos":** a conta ainda não existe ou a senha está errada —
  use "Cadastre-se".
