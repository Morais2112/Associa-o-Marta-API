# Sistema de Triagem Inteligente — Associação Marta

Plataforma web para triagem de mulheres em situação de vulnerabilidade.

---

## Tecnologias

| Camada   | Stack                                      |
|----------|--------------------------------------------|
| Frontend | HTML/CSS/JS estático servido por nginx     |
| Backend  | ASP.NET Core 10 + Entity Framework + JWT   |
| Banco    | PostgreSQL                                  |
| Orquestração | Docker Compose (3 containers)          |
| Deploy   | Vercel (frontend) + Render (backend)       |

> O **site** (`site/`) é estático e fala **somente com a API** via proxy reverso (`/api`).
> Ele **nunca** acessa o banco diretamente — toda a persistência passa pela API autenticada.

---

## 🚀 Rodar com Docker (recomendado)

Pré-requisitos: **Docker** + **Docker Compose**.

```bash
# Na raiz do projeto:
cp .env.example .env        # ajuste as senhas/segredos (opcional para testes)
docker compose up -d --build
```

Pronto. Acesse:

| Serviço  | URL                       |
|----------|---------------------------|
| Site     | http://localhost:8080     |
| API      | http://localhost:8080/api |

O backend cria o banco e o **admin padrão** automaticamente no primeiro boot
(com retry, caso o Postgres ainda esteja subindo).

**Credenciais padrão do admin:**
- E-mail: `admin@associacaomarta.org`
- Senha: `admin123`  *(altere em produção)*

Comandos úteis:

```bash
docker compose logs -f backend   # acompanhar logs
docker compose down              # parar tudo
docker compose down -v           # parar e apagar o volume do banco
```

### Arquitetura dos containers

```text
Navegador
   │  http://localhost:8080
   ▼
┌─────────────┐   /api/*  (proxy)   ┌──────────────┐        ┌─────────────┐
│  frontend   │ ──────────────────► │   backend    │ ─────► │     db      │
│ nginx+site  │                     │ ASP.NET 8080 │        │ PostgreSQL  │
└─────────────┘                     └──────────────┘        └─────────────┘
  (porta 8080)                       (rede interna)          (rede interna)
```

Só o `frontend` expõe porta ao host. Backend e banco ficam na rede interna do Compose.

---

## 🔒 Segurança implementada

- **JWT** em todas as rotas administrativas (`/casos`, `/logs`); senhas com **BCrypt**.
- **Rate limiting** no login (5 tentativas/min) contra força-bruta.
- **CSP** + cabeçalhos de segurança (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) no nginx.
- Front **sem scripts inline** (CSP estrito) e **renderização XSS-safe** (`textContent`, nunca `innerHTML` com dado do usuário).
- **Token em `sessionStorage`** + **auto-logout por inatividade** (15 min).
- **Consentimento LGPD** explícito antes do envio; envio anônimo permitido.
- Banco **não exposto** ao host; segredos via variáveis de ambiente (`.env`).
- Container do backend roda como **usuário não-root**.

---

## Como rodar localmente (sem Docker)

### 1. Banco de Dados (PostgreSQL)

Crie o banco e execute os scripts:

```bash
psql -U postgres -c "CREATE DATABASE associacao_marta;"
psql -U postgres -d associacao_marta -f database/schema.sql
psql -U postgres -d associacao_marta -f database/seed.sql
```

**Credenciais padrão do admin:**
- Email: `admin@associacaomarta.org`
- Senha: `admin123`

---

### 2. Backend (ASP.NET Core)

```bash
cd backend/AssociacaoMarta.API
dotnet run
```

API disponível em: `http://localhost:5000`

---

### 3. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Frontend disponível em: `http://localhost:5173`

---

## Endpoints da API

| Método | Rota          | Auth | Descrição                     |
|--------|---------------|------|-------------------------------|
| POST   | /login        | Não  | Login administrativo          |
| POST   | /triagem      | Não  | Enviar formulário de triagem  |
| GET    | /casos        | JWT  | Listar casos (com filtros)    |
| GET    | /casos/{id}   | JWT  | Buscar caso por ID            |
| PUT    | /casos/{id}   | JWT  | Atualizar status do caso      |

---

## Algoritmo de Triagem

| Critério                  | Peso |
|---------------------------|------|
| Violência física          | 10   |
| Ameaça                    | 10   |
| Convivência com agressor  | 8    |
| Dependentes               | 5    |

| Pontuação | Nível |
|-----------|-------|
| 0–15      | Baixo |
| 16–30     | Médio |
| 31+       | Alto  |

---

## Deploy

### Frontend → Vercel
1. Importe o repositório no Vercel
2. Configure `Root Directory` como `frontend`
3. Adicione variável de ambiente: `VITE_API_URL=https://seu-backend.onrender.com`

### Backend → Render
1. Crie um Web Service no Render
2. Configure `Root Directory` como `backend/AssociacaoMarta.API`
3. Adicione as variáveis de ambiente:
   - `ConnectionStrings__DefaultConnection`
   - `Jwt__Secret`
   - `Jwt__Issuer`
   - `Jwt__Audience`
   - `Cors__AllowedOrigins__0`

---

## Estrutura do Projeto

```
Site-AM/
├── docker-compose.yml       (orquestra db + backend + frontend)
├── .env / .env.example      (segredos e config do Compose)
├── backend/
│   └── AssociacaoMarta.API/
│       ├── Dockerfile        (build .NET, runtime não-root)
│       ├── Controllers/     (AuthController, TriagemController, CasosController, LogsController)
│       ├── Services/        (TriagemService)
│       ├── Security/        (JwtService)
│       ├── Models/          (Administrador, Formulario, Log)
│       ├── DTOs/            (LoginDto, TriagemDto, AtualizarStatusDto)
│       ├── Data/            (AppDbContext, DatabaseSeeder)
│       └── Program.cs       (JWT + rate limit + retry de boot do banco)
├── site/                    (frontend estático usado no Docker)
│   ├── index.html           (baseado no formulário de triagem)
│   ├── styles.css
│   ├── app.js               (comunica só com /api; XSS-safe; auto-logout)
│   ├── nginx.conf           (proxy /api + CSP + headers de segurança)
│   └── Dockerfile
├── frontend/                (app React alternativo — não usado pelo Docker)
└── database/
    ├── schema.sql
    └── seed.sql
```
