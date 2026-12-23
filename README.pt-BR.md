# Layered REST API — Clients & Contacts

> 🇺🇸 [Read this documentation in English](./README.md)

API RESTful para gerenciamento de clientes, contatos e autenticação de usuários, construída em **Node.js**, **TypeScript**, **Express 5** e **PostgreSQL**. O projeto segue uma **arquitetura em camadas** com inversão de dependência, foco em segurança contra injeção de código, observabilidade, resiliência em produção e cobertura de testes unitários.

![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-Unit_Tests-6E9F18?logo=vitest&logoColor=white)

---

## Segurança e Proteção

A API foi projetada com múltiplas camadas de defesa para reduzir a superfície de ataque:

* **Proteção contra Injeção de Código (SQL Injection e XSS):**
  * **SQL Injection:** todas as operações de banco utilizam queries parametrizadas nativas do **Prisma ORM**, impedindo concatenação direta de entrada de usuário em instruções SQL.
  * **XSS e payloads maliciosos:** todas as entradas (`body` e `query`) passam por middlewares de validação e sanitização via **Zod** antes de chegarem aos controllers, rejeitando tipos inesperados, campos inválidos e conteúdo malformado.
* **Controle de Acesso — Rotas Públicas vs. Privadas:**
  * Apenas os endpoints de autenticação (`/api/auth/*`) e monitoramento (`/api/health`) são públicos.
  * Todas as rotas de negócio (`/api/clients` e `/api/contacts`) são protegidas pelo middleware `authenticate`, que valida o formato estrito `Bearer <token>`, verifica assinatura/expiração do JWT e anexa um payload limpo (`{ id }`) em `req.user`.
* **Autenticação e Proteção de Credenciais:**
  * Senhas armazenadas exclusivamente com hash **bcrypt** (10 salt rounds).
  * Resposta genérica (`401 Invalid credentials`) tanto para e-mail inexistente quanto para senha incorreta, evitando enumeração de usuários.
  * O login retorna apenas `{ token }`, sem expor dados sensíveis do usuário.
* **Hardening HTTP e Proteção contra Abuso:**
  * Cabeçalhos de segurança configurados com **Helmet** e remoção do header `X-Powered-By`.
  * **CORS** restrito por origem configurável em produção (`CORS_ORIGIN`).
  * **Rate Limiting global** (`express-rate-limit`) contra força bruta e DoS, com exceção configurada (`skip`) para o endpoint `/api/health`.
  * Limite rígido de **10kb** para payloads JSON e URL-encoded.
* **Validação de Ambiente (Fail-Fast):**
  * Na inicialização (`src/config/env.ts`), o Zod valida todas as variáveis obrigatórias (`DATABASE_URL`, `JWT_SECRET`, `PORT`, `NODE_ENV`, `LOG_LEVEL`, `CORS_ORIGIN`), encerrando o processo imediatamente caso algo esteja ausente ou inválido.

---

## Arquitetura e Decisões Técnicas

O código adota uma **arquitetura em camadas** com baixo acoplamento entre HTTP, regras de negócio e persistência:

```text
src/
├── config/          # Validação de env (Zod) e configuração de logger (Pino)
├── controllers/     # Entrada/saída HTTP (Client, Contact, Auth, Health)
├── dtos/            # Schemas Zod, sanitização e tipagens de entrada/saída
├── errors/          # Classe AppError para erros operacionais padronizados
├── helpers/         # Respostas HTTP (sendSuccess) e cálculo de paginação
├── interfaces/      # Contratos de repositórios e tipagem de AuthRequest
├── middlewares/     # JWT auth, validação body/query, rate limit, logger e errorHandler
├── repositories/    # Camada de acesso a dados via Prisma ORM
├── routes/          # Definição de rotas públicas e privadas
├── services/        # Regras de negócio + suítes de testes unitários (*.spec.ts)
├── app.ts           # Instância e configuração do Express (isolada para testes)
└── server.ts        # Bootstrap do servidor HTTP e Graceful Shutdown
```

### Destaques de Engenharia

* **Inversão de Dependência:** `Services` dependem apenas das interfaces (`IClientRepository`, `IContactRepository`, `IUserRepository`), permitindo substituir a persistência e escrever testes unitários 100% isolados com mocks.
* **Separação `app.ts` / `server.ts`:** mantém a configuração do Express desacoplada do ciclo de vida do processo (`listen` e sinais do SO).
* **Paginação Genérica:** validação de `page` e `limit` (máx. 100) compatível com Express 5 (`res.locals.query`), execução paralela de busca e contagem via `Promise.all` e metadados padronizados (`total`, `totalPages`, `hasNextPage`, `hasPrevPage`).
* **Health Check Real (`GET /api/health`):** executa `SELECT 1` no PostgreSQL, retornando `200 OK` (`database: "up"`) ou `503 Service Unavailable` (`database: "down"`).
* **Graceful Shutdown:** intercepta `SIGTERM` e `SIGINT`, para de aceitar novas conexões, aguarda as requisições em andamento finalizarem e encerra o pool do Prisma (`$disconnect`) com trava de segurança de 10 segundos.
* **Logs Estruturados e Respostas Padronizadas:** observabilidade via **Pino** (JSON puro em produção), tratamento centralizado de erros (`errorHandler`) e helper `sendSuccess` que omite `data` apenas quando nulo/indefinido (preservando listas vazias `[]`).
* **Docker Multi-Stage:** imagem de produção otimizada (Node 22), descartando dependências de desenvolvimento e aplicando migrations automaticamente (`prisma migrate deploy`) após o PostgreSQL atingir status `healthy`.

---

## Stack Tecnológica

| Camada | Tecnologias |
| :--- | :--- |
| **Runtime & Linguagem** | Node.js 22, TypeScript |
| **Framework HTTP** | Express 5 |
| **Banco de Dados & ORM** | PostgreSQL 15, Prisma ORM |
| **Validação & Segurança** | Zod, Bcrypt, JSON Web Token (JWT), Helmet, CORS, Express Rate Limit |
| **Observabilidade** | Pino, Pino HTTP |
| **Testes** | Vitest, `@vitest/coverage-v8` |
| **Infraestrutura** | Docker (Multi-stage build), Docker Compose |

---

## Rotas da API

Prefixo base: `/api`

### Rotas Públicas

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica disponibilidade da API, uptime e conexão com o PostgreSQL (`200` ou `503`) |
| `POST` | `/api/auth/register` | Cadastra um novo usuário com senha criptografada |
| `POST` | `/api/auth/login` | Autentica credenciais e retorna `{ token }` (JWT válido por 7 dias) |

### Rotas Privadas

> Exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/clients?page=1&limit=10` | Lista clientes com paginação e metadados |
| `GET` | `/api/clients/:id` | Busca um cliente por ID |
| `POST` | `/api/clients` | Cria um novo cliente |
| `PUT` | `/api/clients/:id` | Atualiza dados de um cliente |
| `DELETE` | `/api/clients/:id` | Remove um cliente |
| `GET` | `/api/contacts` | Lista contatos com dados do cliente vinculado |
| `GET` | `/api/contacts/:id` | Busca um contato por ID |
| `POST` | `/api/contacts` | Cria um novo contato (valida e-mail único e existência do `clientId`) |
| `PUT` | `/api/contacts/:id` | Atualiza um contato |
| `DELETE` | `/api/contacts/:id` | Remove um contato |

<details>
<summary>Exemplo de resposta paginada (<code>GET /api/clients?page=1&limit=10</code>)</summary>

```json
{
  "status": "success",
  "data": {
    "items": [
      {
        "id": "uuid-do-cliente",
        "name": "Acme Corp",
        "contacts": [
          {
            "id": "uuid-do-contato",
            "name": "John Doe",
            "email": "john@acme.com"
          }
        ]
      }
    ],
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```
</details>

<details>
<summary>Exemplo de resposta do Health Check (<code>GET /api/health</code>)</summary>

```json
{
  "status": "success",
  "data": {
    "uptime": 142,
    "timestamp": "2026-12-23T19:30:00.000Z",
    "database": "up"
  }
}
```
</details>

---

## Como Executar

### Opção 1: Docker Compose (Recomendado — ambiente completo)

Sobe o PostgreSQL com `healthcheck`, aplica as migrations do Prisma e inicia a API em modo de produção na porta `3000`:

```bash
# 1. Clone o repositório
git clone [https://github.com/Patito003/typescript-layered-backend.git](https://github.com/Patito003/typescript-layered-backend.git)
cd seu-repositorio

# 2. Suba os containers
docker compose up --build
```

A API estará disponível em `http://localhost:3000/api`.

### Opção 2: Desenvolvimento Local (Hot Reload)

```bash
# 1. Instale as dependências
npm install

# 2. Configure as variáveis de ambiente
cp .env.example .env

# 3. Suba apenas o banco de dados no Docker
docker compose up -d postgres_db

# 4. Gere o Prisma Client e aplique as migrations
npx prisma generate
npx prisma migrate dev

# 5. Inicie o servidor em modo desenvolvimento
npm run dev
```

---

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as chaves abaixo:

| Variável | Obrigatória | Padrão | Descrição |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | Sim | — | String de conexão do PostgreSQL |
| `JWT_SECRET` | Sim | — | Chave secreta usada na assinatura dos tokens JWT |
| `NODE_ENV` | Não | `development` | Ambiente de execução (`development`, `production`, `test`) |
| `PORT` | Não | `3000` | Porta HTTP do servidor |
| `LOG_LEVEL` | Não | `info` | Nível mínimo de logs do Pino (`fatal`, `error`, `warn`, `info`, `debug`, `trace`) |
| `CORS_ORIGIN` | Não | `*` | Origem permitida pelo CORS em produção |

---

## Testes Automatizados

Os testes unitários validam todas as regras de negócio de `ClientService`, `ContactService` e `AuthService` (fluxos de sucesso, conflitos de e-mail `409`, registros inexistentes `404`, credenciais inválidas `401`, paginação e hashing/JWT isolados via mocks).

```bash
# Executar toda a suíte uma vez
npm test

# Modo watch durante o desenvolvimento
npm run test:watch

# Gerar relatório de cobertura (v8)
npm run test:coverage
```

---

## Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia a API localmente com hot reload (`tsx watch`) |
| `npm run build` | Compila o TypeScript para `dist/` (excluindo arquivos `.spec.ts`) |
| `npm start` | Executa o build de produção (`node dist/server.js`) |
| `npm run typecheck` | Executa checagem estática de tipos sem emitir arquivos |
| `npm test` | Executa os testes unitários com Vitest |
| `npm run test:coverage` | Executa os testes com relatório de cobertura |