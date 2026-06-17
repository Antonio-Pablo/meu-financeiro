# 💰 Meu Financeiro

App de gestão financeira pessoal para Android (e iOS), feito em **React Native + Expo**.
Controle de receitas e despesas, metas/conquistas de poupança e um assistente de
**IA local** que analisa seus hábitos. Os dados ficam salvos **na nuvem (Supabase)** com
login por e-mail e senha — sobrevivem à desinstalação e sincronizam entre aparelhos.

> ⚙️ **Antes de rodar pela primeira vez:** configure o Supabase seguindo o
> [SETUP_SUPABASE.md](SETUP_SUPABASE.md) (leva ~5 min). Sem isso o app mostra uma tela
> pedindo a configuração.

## ✨ Funcionalidades

- **Início (Dashboard):** saldo total, receitas/despesas do mês, gráfico dos últimos
  6 meses e maiores categorias de gasto.
- **Transações:** registre receitas e despesas por categoria (com **seletor de data**),
  filtre e agrupe por mês. **Toque (ou segure)** um item para abrir o menu de
  **Editar** ou **Excluir**.
- **Modo escuro 🌙:** alterne entre tema claro e escuro pelo ícone de sol/lua no canto
  superior direito. A preferência fica salva.
- **Metas / Conquistas:** crie objetivos (ex: "guardar R$ 400/mês para um notebook de
  R$ 4.000"), acompanhe o progresso, deposite valores e veja a previsão de quando
  vai alcançar. Metas concluídas viram conquistas 🏆.
- **IA (assistente):** análises automáticas — taxa de poupança, comparação com o mês
  anterior, categoria que mais pesa, detecção de gastos fora do padrão e projeção das
  metas. Roda no aparelho, sem custo.
- **Login + nuvem ☁️:** cadastro/entrada por e-mail e senha. Os dados ficam num banco
  Postgres no Supabase, protegidos por usuário (cada conta só vê os próprios dados).

## 🚀 Como rodar

Pré-requisitos: **Node.js 18+** e o app **Expo Go** no seu celular Android
(baixe na Play Store).

```bash
# 1. Instalar dependências
npm install

# 2. Configurar o Supabase (veja SETUP_SUPABASE.md) e criar o arquivo .env

# 3. Iniciar o projeto (use -c na 1ª vez para ler o .env)
npx expo start -c
```

Vai aparecer um **QR Code** no terminal. Abra o app **Expo Go** no celular e escaneie
o código — o app abre direto no seu aparelho. Qualquer alteração no código recarrega
automaticamente.

> Para gerar um APK instalável (sem o Expo Go), use o EAS Build:
> `npm install -g eas-cli && eas build -p android --profile preview`

## 🗂️ Estrutura

```
app/                  # Telas (expo-router, navegação por arquivos)
  (tabs)/             # Abas: Início, Transações, Metas, IA
  login.tsx           # Tela de login / cadastro
  add-transaction.tsx # Modal de nova/editar transação
  add-goal.tsx        # Modal de nova meta
src/
  components/         # UI reutilizável (cartões, gráfico, data, barra de progresso)
  lib/                # Cliente Supabase e camada de dados na nuvem
  store/              # Estado global: autenticação, finanças
  theme/              # Cores (claro/escuro) e categorias
  types/              # Tipos TypeScript
  utils/              # Formatação e o motor de IA (insights.ts)
supabase/
  schema.sql          # Tabelas + segurança (rodar no Supabase)
```

## 🧠 Sobre a "IA local"

O motor em `src/utils/insights.ts` usa estatísticas (médias, tendências, proporções)
e regras de finanças pessoais para gerar recomendações. É gratuito e roda no aparelho.
Caso queira no futuro uma IA mais avançada (linguagem natural), dá para plugar a API da
Anthropic/Claude nesse mesmo arquivo, mantendo o resto do app igual.

## ☁️ Sobre a nuvem (Supabase)

O app é **online-first**: lê e grava direto no Postgres do Supabase. A autenticação usa
e-mail/senha (`src/store/AuthContext.tsx`) e o acesso aos dados é isolado por usuário via
Row Level Security. A configuração fica em `.env` (variáveis `EXPO_PUBLIC_*`). Passo a
passo completo em [SETUP_SUPABASE.md](SETUP_SUPABASE.md).
