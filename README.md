# OmniCRM — Plataforma SaaS Omnichannel Premium

CRM Omnichannel e Gestão de Produtos SaaS B2B construído com Nuxt 4, Supabase e Tailwind CSS.

## Stack

- **Framework**: Nuxt 4 (Vue.js)
- **Estilização**: Tailwind CSS (tema Dark Neon: `#0F0F0F` / `#5DD62C` / `#337418`)
- **Banco de Dados & Auth**: Supabase (PostgreSQL)
- **Deploy**: Cloudflare Pages
- **Analytics**: PostHog + Google Analytics

## Funcionalidades

- **Inbox Omnichannel** — 3 colunas: canais, conversas, chat ativo com envio em tempo real
- **Integrações** — Facebook, Instagram, Google Meu Negócio, E-mail (IMAP/SMTP)
- **Roadmap Kanban** — Drag & drop entre colunas (Backlog → Planejado → Em Progresso → Concluído)
- **Central de Feedbacks** — Votação, categorização e promoção para roadmap
- **Analytics** — Relatórios unificados por canal
- **Multitenant** — Isolamento por `tenant_id` com Row Level Security (RLS)
- **Webhooks** — Endpoints para receber eventos do Facebook/Instagram/Google

## Setup

### 1. Variáveis de Ambiente

Copie `.env.example` para `.env` e preencha:

```bash
cp .env.example .env
```

Obtenha as chaves do Supabase em:
`https://supabase.com/dashboard/project/aamhvwhfcggmlurcznap/settings/api`

### 2. Instalar Dependências

```bash
npm install
```

### 3. Executar Migration do Banco

```bash
npm run db:migrate
```

> **Nota**: O projeto Supabase precisa estar ativo (não pausado).

### 4. Desenvolvimento

```bash
npm run dev
```

### 5. Build para Produção

```bash
npm run build
```

### 6. Deploy no Cloudflare Pages

```bash
npx wrangler pages deploy dist
```

## Estrutura do Projeto

```
├── app/
│   ├── assets/css/main.css       # Estilos globais + componentes Tailwind
│   ├── composables/
│   │   ├── useInteractions.ts    # Lógica do Inbox Omnichannel
│   │   ├── useRoadmap.ts         # Lógica do Roadmap & Feedbacks
│   │   └── useTenant.ts          # Contexto multitenant
│   ├── layouts/
│   │   ├── dashboard.vue         # Layout com sidebar de navegação
│   │   └── default.vue           # Layout base
│   ├── pages/
│   │   ├── auth/                 # Login, Register, Confirm
│   │   └── dashboard/
│   │       ├── index.vue         # Dashboard principal com KPIs
│   │       ├── inbox.vue         # Inbox Omnichannel (3 colunas)
│   │       ├── integrations.vue  # Central de Integrações
│   │       ├── roadmap.vue       # Kanban de Roadmap
│   │       ├── feedback.vue      # Central de Feedbacks
│   │       ├── analytics.vue     # Analytics & Relatórios
│   │       └── settings.vue      # Configurações
│   └── plugins/
│       └── posthog.client.ts     # PostHog Analytics
├── server/api/
│   ├── webhook/
│   │   ├── receive.get.ts        # Verificação de webhook (Facebook)
│   │   └── receive.post.ts       # Receber eventos dos canais
│   └── messages/
│       └── send.post.ts          # Enviar mensagens pelos canais
├── scripts/
│   ├── schema.sql                # Schema completo do banco de dados
│   └── run-migration.mjs         # Script de migração
├── tailwind.config.js            # Configuração do tema Dark Neon
├── nuxt.config.ts                # Configuração do Nuxt
└── wrangler.toml                 # Configuração do Cloudflare
```

## Banco de Dados (Tabelas)

| Tabela | Descrição |
|--------|-----------|
| `tenants` | Empresas assinantes |
| `users` | Funcionários vinculados ao tenant |
| `integrations` | Tokens e configurações dos canais |
| `contacts` | Clientes/leads centralizados |
| `conversations` | Threads de conversa por canal |
| `interactions` | Mensagens, comentários e e-mails |
| `feedbacks` | Feedbacks dos clientes |
| `roadmap_items` | Items do roadmap de produto |
| `changelogs` | Histórico de versões |

## Webhook URL

Configure nos painéis das plataformas:

```
https://seu-dominio.pages.dev/api/webhook/receive
```

## Paleta de Cores

| Variável | Cor | Uso |
|----------|-----|-----|
| `bg-main` | `#0F0F0F` | Fundo principal |
| `brand-neon` | `#5DD62C` | Destaque principal, botões, ativo |
| `brand-dark-green` | `#337418` | Bordas, hovers, subtítulos |
| `bg-card` | `#161616` | Cards e containers |
