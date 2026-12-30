# CliniCenter API

API REST para gerenciamento de uma clínica médica. O sistema oferece autenticação e controle de acesso, cadastro de especialidades, médicos e pacientes, agendamento de consultas e relatórios administrativos.

**Versão:** `1.1.0`

## Funcionalidades

- Cadastro e login de usuários com senha armazenada em hash e autenticação JWT.
- Controle de acesso por perfil: `ADMIN` e `ATENDENTE`.
- CRUD de especialidades, médicos e pacientes, com validação dos dados e prevenção de duplicidades.
- Agendamento, atendimento e cancelamento de consultas, com controle de disponibilidade do médico e transições de status.
- Filtros e paginação nas listagens.
- Relatórios gerenciais restritos a administradores.
- Documentação interativa OpenAPI/Swagger.
- Logs estruturados com Winston, proteção CORS e rate limiting.
- Migrations TypeORM para criar e evoluir o banco PostgreSQL.
- Imagem Docker de produção e configuração local com Docker Compose.
- Deploy da API no Render com endpoint de health check.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| Node.js e TypeScript | Runtime e tipagem estática |
| Express | API HTTP |
| TypeORM e PostgreSQL | Persistência e migrations |
| class-validator / class-transformer | Validação de DTOs |
| bcryptjs e jsonwebtoken | Hash de senhas e autenticação JWT |
| Winston | Logs estruturados |
| Swagger UI / OpenAPI | Documentação e exploração dos endpoints |
| Jest / ts-jest | Testes unitários com repositórios mockados |

## Requisitos para executar

- Node.js 18 ou superior
- npm
- Banco de dados PostgreSQL acessível pela aplicação
- Docker Desktop (opcional, para executar com Docker Compose)

## Configuração

Instale as dependências e crie seu arquivo de ambiente a partir do exemplo:

```bash
npm install
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

No macOS/Linux:

```bash
cp .env.example .env
```

Edite o `.env` com os valores do seu ambiente:

| Variável | Descrição | Padrão / exemplo |
| --- | --- | --- |
| `PORT` | Porta HTTP da API | `3000` |
| `DATABASE_URL` | URL de conexão PostgreSQL | `postgresql://usuario:senha@host:5432/banco?sslmode=require` |
| `JWT_SECRET` | Segredo usado para assinar tokens; mantenha fora do Git | Defina uma chave aleatória e segura |
| `JWT_EXPIRES_IN` | Validade do token JWT | `1d` |
| `CORS_ORIGINS` | Origens web permitidas, separadas por vírgula | `http://localhost:5173` |
| `TRUST_PROXY_HOPS` | Quantidade de proxies confiáveis à frente da API | `0` |
| `LOG_LEVEL` | Nível mínimo de log (`error`, `warn`, `info`, `http` ou `debug`) | `info` |
| `RATE_LIMIT_WINDOW_MS` | Janela do limite global em milissegundos | `900000` (15 minutos) |
| `RATE_LIMIT_MAX` | Máximo de requisições globais por IP na janela | `100` |
| `AUTH_RATE_LIMIT_WINDOW_MS` | Janela do limite das rotas de autenticação | `900000` (15 minutos) |
| `AUTH_RATE_LIMIT_MAX` | Máximo de tentativas por IP em login e cadastro | `5` |
| `ADMIN_NAME` | Nome do administrador inicial criado pelo seed | `Administrador inicial` |
| `ADMIN_EMAIL` | E-mail do administrador inicial | `admin@example.com` |
| `ADMIN_PASSWORD` | Senha do administrador inicial (6 a 72 caracteres) | Configure uma senha segura |

`DATABASE_URL` deve conter a URL fornecida pelo seu provedor PostgreSQL. O DataSource está configurado para conexão SSL e com `synchronize` desativado: a estrutura do banco é controlada pelas migrations.

O arquivo `.env` não deve ser versionado. Nunca reutilize os valores de exemplo de JWT ou de senha em produção.
O `.dockerignore` também exclui `.env` do contexto de build da imagem. Em produção, configure variáveis e segredos no provedor de hospedagem.

## Banco de dados e migrations

Com o `.env` apontando para um banco PostgreSQL vazio, execute todas as migrations:

```bash
npm run migration:run -- -d src/database/data-source.ts
```

As migrations criam as tabelas e tipos necessários para usuários, especialidades, médicos, pacientes e consultas. Elas também registram seu histórico no banco e podem ser executadas novamente sem reaplicar as migrations já registradas.

Para reverter a migration mais recente:

```bash
npm run migration:revert -- -d src/database/data-source.ts
```

## Criar o administrador inicial

Configure `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` no `.env`, depois execute:

```bash
npm run seed:admin
```

O seed cria o administrador com senha em hash e pode ser executado novamente: se o e-mail já pertencer a um administrador, não cria duplicata. Se esse e-mail pertencer a um usuário que não seja administrador, o seed informa o conflito.

**Credenciais locais de exemplo:** use `admin@example.com` e `ChangeMe123!` somente se você configurar esses mesmos valores em `ADMIN_EMAIL` e `ADMIN_PASSWORD` no `.env` antes de executar o seed. Essas credenciais são apenas para desenvolvimento e devem ser substituídas em qualquer ambiente compartilhado ou de produção.

## Executar a API

Modo de desenvolvimento com recarga automática:

```bash
npm run dev
```

Build de produção e inicialização:

```bash
npm run build
npm start
```

A API fica disponível em `http://localhost:3000` por padrão; a porta pode ser alterada com `PORT`.

Fluxo inicial recomendado:

1. Configure o `.env` e execute as migrations.
2. Execute `npm run seed:admin` para criar o administrador inicial.
3. Inicie a API com `npm run dev`.
4. Acesse o Swagger, autentique-se e cadastre os dados da clínica.

## Executar com Docker

O `Dockerfile` constrói a aplicação TypeScript e cria uma imagem de runtime com dependências de produção. O `compose.yaml` executa somente a API; a conexão PostgreSQL continua sendo feita pelo `DATABASE_URL` configurado no `.env` (por exemplo, uma instância Neon). Nenhum banco PostgreSQL local é criado pelo Compose.

Com Docker Desktop em execução e o `.env` configurado:

```powershell
docker compose up --build -d
```

Verifique o estado do container e o health check:

```powershell
docker compose ps
Invoke-RestMethod http://localhost:3000/health
```

Consulte os logs e pare o container:

```powershell
docker compose logs -f api
docker compose down
```

O health check retorna `200` quando a API consegue consultar o banco e `503` quando a conexão não está disponível. O Docker Compose usa `/health` para acompanhar a saúde do container.

## Documentação e autenticação

- Swagger UI: `http://localhost:3000/api-docs`
- Especificação OpenAPI em JSON: `http://localhost:3000/api-docs.json`
- Health check: `http://localhost:3000/health`

### API publicada

- API: [https://clinicenter-api.onrender.com](https://clinicenter-api.onrender.com)
- Swagger UI: [https://clinicenter-api.onrender.com/api-docs](https://clinicenter-api.onrender.com/api-docs)
- Especificação OpenAPI: [https://clinicenter-api.onrender.com/api-docs.json](https://clinicenter-api.onrender.com/api-docs.json)
- Health check: [https://clinicenter-api.onrender.com/health](https://clinicenter-api.onrender.com/health)

As rotas de negócio exigem JWT, exceto cadastro e login. No Swagger, use `POST /auth/login` para obter o token e informe-o em **Authorize**; depois, teste as operações protegidas.

O cadastro público (`POST /auth/register`) cria somente usuários `ATENDENTE`; o perfil é definido pelo servidor e o campo `role` não é aceito. Use o seed para criar o administrador inicial.

## Deploy no Render

O serviço publicado usa o `Dockerfile` deste repositório e a branch `main`. O Render fornece a variável `PORT`; não fixe a porta de produção manualmente. O health check do serviço deve apontar para `/health`.

Configure no painel do Render as variáveis de ambiente necessárias, incluindo `DATABASE_URL`, `JWT_SECRET` e `CORS_ORIGINS`. Não versione credenciais nem envie o `.env` para o repositório ou para a imagem. `CORS_ORIGINS` deve conter a origem exata do frontend publicado; atualize essa variável quando a URL do frontend estiver definida.

Para aplicar migrations pendentes antes de iniciar a nova versão, configure o comando de pre-deploy abaixo quando esse recurso estiver disponível no plano:

```bash
node ./node_modules/typeorm/cli.js migration:run -d dist/database/data-source.js
```

As migrations registradas não são reaplicadas. O seed administrativo não é executado automaticamente no deploy: rode-o apenas para inicializar um banco sem administrador e configure `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` no ambiente antes da execução. Para um banco que já tem administrador, não é necessário criar outro seed.

## Frontend

O frontend é um projeto separado e pode ser publicado como um Static Site, por exemplo no Render. Configure nele a URL pública da API e, na API, inclua a origem pública do frontend em `CORS_ORIGINS`.

- Repositório do frontend: [CliniCenter Web App](https://github.com/Feh-Lipe-Dev/CliniCenter-web_app)

## Endpoints

| Método | Rota | Acesso |
| --- | --- | --- |
| `POST` | `/auth/register` | Público; cria `ATENDENTE` por padrão |
| `POST` | `/auth/login` | Público |
| `GET` | `/users/me` | Usuário autenticado |
| `GET` | `/admin/ping` | `ADMIN` |
| `GET` | `/especialidades`, `/especialidades/:id` | `ADMIN`, `ATENDENTE` |
| `POST`, `PUT`, `DELETE` | `/especialidades`, `/especialidades/:id` | `ADMIN` |
| `GET` | `/medicos`, `/medicos/:id` | `ADMIN`, `ATENDENTE` |
| `POST`, `PUT`, `DELETE` | `/medicos`, `/medicos/:id` | `ADMIN` |
| `GET` | `/pacientes`, `/pacientes/:id` | `ADMIN`, `ATENDENTE` |
| `POST`, `PUT` | `/pacientes`, `/pacientes/:id` | `ADMIN`, `ATENDENTE` |
| `DELETE` | `/pacientes/:id` | `ADMIN` |
| `GET` | `/consultas`, `/consultas/:id` | `ADMIN`, `ATENDENTE` |
| `POST` | `/consultas` | `ADMIN`, `ATENDENTE` |
| `PATCH` | `/consultas/:id/atendimento` | `ADMIN`, `ATENDENTE` |
| `PATCH` | `/consultas/:id/cancelamento` | `ADMIN`, `ATENDENTE` |
| `GET` | `/relatorios/consultas-por-status` | `ADMIN` |
| `GET` | `/relatorios/consultas-por-medico` | `ADMIN` |
| `GET` | `/relatorios/medicos-por-especialidade` | `ADMIN` |
| `GET` | `/relatorios/pacientes-com-consultas-agendadas` | `ADMIN` |

As listagens aceitam `page` e `limit`, com tamanho máximo de página 100. Os filtros disponíveis incluem especialidades por nome, médicos por nome/especialidade, pacientes por nome e consultas por intervalo de datas, status, médico e paciente. Consulte os parâmetros e schemas completos no Swagger.

Respostas de erro usam JSON. Os principais status são `400` (dados inválidos), `401` (não autenticado), `403` (sem permissão), `404` (recurso inexistente), `409` (conflito), `429` (limite excedido) e `500` (falha inesperada).

## Testes

Os testes unitários usam mocks nos repositórios e não precisam de conexão com o banco:

```bash
npm test
```

Para executar com relatório de cobertura:

```bash
npm run test:coverage
```

O relatório HTML é gerado em `coverage/lcov-report/index.html`; a pasta `coverage/` não é versionada.

## Logs e segurança

O Winston registra eventos e requisições em `logs/combined.log` e erros em `logs/error.log`, além da saída do console. A pasta `logs/` não deve ser versionada. Senhas são armazenadas em hash, e tokens JWT têm validade configurável. O rate limiter global e o específico de autenticação retornam `429` em JSON e registram o evento de limite excedido.

Configure explicitamente `CORS_ORIGINS` com as origens permitidas para o ambiente. Origens não autorizadas são bloqueadas; não use `*` como configuração final.

## Arquitetura

O projeto separa responsabilidades em camadas:

```text
src/
├── config/        # Logger e especificação OpenAPI
├── controllers/   # Entrada HTTP e respostas
├── database/      # DataSource, migrations e seed
├── dtos/          # Contratos e validação de entrada
├── entities/      # User, Specialty, Doctor, Patient e Appointment
├── middlewares/   # Autenticação, RBAC, CORS, limites, logs e erros
├── repositories/  # Persistência via TypeORM
├── routes/        # Endpoints REST
├── services/      # Regras de negócio
├── types/         # Tipos do Express
└── utils/         # JWT, hash, validação e paginação
tests/
└── services/      # Testes unitários de services
```

## Projeto

- [Quadro do Trello](https://trello.com/b/vCCveKwB/clinicenter-development)
- [Repositório GitHub](https://github.com/Feh-Lipe-Dev/CliniCenter-api)
- [Apresentação em vídeo](https://www.youtube.com/watch?v=_lpMP3WJDw0)

## Autor

**Felipe Gonçalves** — [LinkedIn](https://www.linkedin.com/in/feh-lipe-dev/)
