# Livraria Digital

Plataforma de marketplace de e-books com fluxo de autores, aprovação de obras, compras e leitura. Backend em Fastify + Prisma + PostgreSQL e frontend em Next.js (App Router) + Tailwind + shadcn/ui.

---

## Pré-requisitos

- **Node.js** 20 ou superior
- **PostgreSQL** 14+ (pode ser local ou hospedado no Supabase)
- **Conta Supabase** (usada para Storage de PDFs e capas)
- **npm** (vem com o Node)

---

## Variáveis de ambiente

### `backend/.env`

```env
DATABASE_URL="postgresql://user:password@host:5432/livraria"
DIRECT_URL="postgresql://user:password@host:5432/livraria"
JWT_SECRET="uma-chave-secreta-bem-grande"
SUPABASE_URL="https://xxxx.supabase.co"
SUPABASE_KEY="service-role-ou-anon-key"
```

### `frontend/.env`

```env
NEXT_PUBLIC_API_URL="http://localhost:3333"
```

---

## Como rodar

### Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev
```

O servidor sobe em `http://localhost:3333`.
Documentação Swagger em `http://localhost:3333/docs`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

O Next.js sobe em `http://localhost:3000`.

---

## Documentação da API

A API conta com OpenAPI 3 gerada automaticamente via `@fastify/swagger`. Com o backend rodando, acesse:

**`http://localhost:3333/docs`**

Lá estão descritas todas as rotas (Auth, Books, Users, Purchases, Uploads, Categories, Author Requests), com bodies, params e indicação dos endpoints que exigem `Bearer <token>`.

### Resumo dos grupos de rotas

| Prefixo            | Descrição                                          |
| ------------------ | -------------------------------------------------- |
| `/login`           | Autenticação por email/senha, retorna JWT          |
| `/register`        | Cadastro de novo usuário                           |
| `/books`           | Catálogo, criação, submissões, aprovação           |
| `/users`           | Listagem, perfil, estante, ativar/desativar        |
| `/purchases`       | Listar e registrar compras                         |
| `/uploads`         | Upload multipart de imagens e PDFs (Supabase)      |
| `/categories`      | Listar e criar categorias                          |
| `/author-requests` | Solicitações de promoção a autor                   |

---

## Estrutura de pastas

```
livraria/
├── README.md
├── assets/                     # arquivos estáticos de exemplo (PDFs de teste)
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── src/
│       ├── server.ts           # bootstrap, error handler global, registro de plugins/rotas
│       ├── lib/
│       │   └── prisma.ts       # instância única do PrismaClient
│       ├── plugins/            # registros isolados de cada plugin Fastify
│       │   ├── cors.ts
│       │   ├── jwt.ts
│       │   ├── multipart.ts
│       │   └── swagger.ts
│       ├── middlewares/
│       │   └── auth.ts         # preHandler de autenticação JWT
│       ├── routes/             # definição das rotas + schemas OpenAPI
│       │   ├── auth.ts
│       │   ├── books.ts
│       │   ├── users.ts
│       │   ├── purchases.ts
│       │   ├── uploads.ts
│       │   ├── categories.ts
│       │   └── author_requests.ts
│       ├── controllers/        # camada fina: parse Zod -> chama service -> responde
│       ├── services/           # regra de negócio + acesso ao Prisma/Supabase
│       └── schemas/            # schemas Zod por domínio
│
└── frontend/
    └── src/
        ├── app/                # rotas do App Router (Next.js)
        │   ├── layout.tsx
        │   ├── page.tsx        # home (catálogo)
        │   ├── login/
        │   ├── register/
        │   ├── profile/
        │   ├── shelf/
        │   └── book/[id]/
        ├── components/
        │   ├── Header.tsx
        │   ├── BookCard.tsx
        │   └── ui/             # primitives shadcn/ui
        ├── contexts/
        │   ├── auth_context.tsx
        │   └── theme_context.tsx
        ├── hooks/              # hooks customizados de fetching/estado
        │   ├── useBookCatalog.ts
        │   ├── useBookDetail.ts
        │   └── useUserShelf.ts
        ├── services/           # cliente HTTP por domínio
        │   ├── auth_service.ts
        │   ├── book_service.ts
        │   ├── user_service.ts
        │   ├── category_service.ts
        │   ├── author_request_service.ts
        │   └── upload_service.ts
        └── lib/
            └── api.ts          # axios + interceptor com JWT
```

---

## Stack

**Backend:** Fastify · Prisma · PostgreSQL · Zod · JWT · Supabase Storage · @fastify/swagger
**Frontend:** Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · axios · sonner
