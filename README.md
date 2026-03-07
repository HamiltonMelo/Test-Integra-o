# Express REST API Boilerplate

Boilerplate de API REST com Node.js, Express 5, Sequelize e PostgreSQL. Inclui autenticação JWT, rotas públicas e privadas, e banco de dados via Docker.

## Pré-requisitos

- [Node.js](https://nodejs.org/) v20 ou superior
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e rodando

---

## Início Rápido

```sh
# 1. Clone o repositório
git clone <url-do-repo>
cd express-rest-api-boilerplate

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
copy .env.example .env      # Windows
cp .env.example .env        # Linux/Mac

# 4. Suba o banco de dados PostgreSQL
npm run docker:up

# 5. Inicie o servidor
npm start
```

A API estará disponível em `http://localhost:2017`.

---

## Estrutura de Pastas

```
express-rest-api-boilerplate/
├── api/
│   ├── api.js                    # Entrypoint do servidor
│   ├── controllers/
│   │   └── UserController.js     # Lógica de cada rota
│   ├── models/
│   │   └── User.js               # Modelo Sequelize
│   ├── policies/
│   │   └── auth.policy.js        # Middleware JWT
│   ├── routes/
│   │   └── router.js             # Construtor de rotas
│   └── services/
│       ├── auth.service.js       # Geração e verificação de JWT
│       ├── bcrypt.service.js     # Hash de senhas
│       └── db.service.js        # Inicialização do banco
├── config/
│   ├── connection.js             # Credenciais por ambiente
│   ├── database.js               # Instância do Sequelize
│   ├── index.js                  # Configurações gerais
│   └── routes/
│       ├── publicRoutes.js       # Rotas sem autenticação
│       └── privateRoutes.js      # Rotas com autenticação JWT
├── .env.example                  # Modelo de variáveis de ambiente
├── docker-compose.yml            # PostgreSQL via Docker
└── package.json
```

---

## Endpoints Disponíveis

### Públicos (sem autenticação)

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/public/register` | Cria novo usuário |
| POST | `/public/login` | Autentica e retorna token JWT |
| POST | `/public/validate` | Valida um token JWT |

### Privados (requer `Authorization: Bearer <token>`)

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/private/users` | Lista todos os usuários |

### Exemplos com curl

**Registrar:**
```sh
curl -X POST http://localhost:2017/public/register \
  -H "Content-Type: application/json" \
  -d '{"email":"aluno@email.com","password":"123456","password2":"123456"}'
```

**Login:**
```sh
curl -X POST http://localhost:2017/public/login \
  -H "Content-Type: application/json" \
  -d '{"email":"aluno@email.com","password":"123456"}'
```

**Rota privada:**
```sh
curl http://localhost:2017/private/users \
  -H "Authorization: Bearer <token>"
```

---

## Variáveis de Ambiente

Copie `.env.example` para `.env` e preencha:

```env
NODE_ENV=development   # development | testing | production
PORT=2017              # porta do servidor

JWT_SECRET=seu_secret  # chave para assinar tokens JWT

DB_NAME=appdb          # nome do banco
DB_USER=postgres       # usuário do PostgreSQL
DB_PASS=123            # senha do PostgreSQL
DB_HOST=localhost      # host do banco
DB_PORT=5432           # porta do banco
```

> Os valores de `DB_*` devem ser iguais aos definidos no `docker-compose.yml`.

---

## Como Criar uma Nova Feature

### 1. Criar o Model

Crie `api/models/Produto.js`:

```js
const Sequelize = require('sequelize');
const sequelize = require('../../config/database');

const Produto = sequelize.define('Produto', {
  nome: {
    type: Sequelize.STRING,
  },
  preco: {
    type: Sequelize.FLOAT,
  },
}, { tableName: 'produtos' });

module.exports = Produto;
```

### 2. Criar o Controller

Crie `api/controllers/ProdutoController.js`:

```js
const Produto = require('../models/Produto');

const ProdutoController = () => {
  const getAll = async (req, res) => {
    try {
      const produtos = await Produto.findAll();
      return res.status(200).json({ produtos });
    } catch (err) {
      return res.status(500).json({ msg: 'Internal server error' });
    }
  };

  const create = async (req, res) => {
    try {
      const produto = await Produto.create(req.body);
      return res.status(200).json({ produto });
    } catch (err) {
      return res.status(500).json({ msg: 'Internal server error' });
    }
  };

  return { getAll, create };
};

module.exports = ProdutoController;
```

### 3. Registrar as Rotas

Em `config/routes/privateRoutes.js`:

```js
const privateRoutes = {
  'GET /users':    'UserController.getAll',
  'GET /produtos': 'ProdutoController.getAll',   // nova rota
  'POST /produtos': 'ProdutoController.create',  // nova rota
};

module.exports = privateRoutes;
```

Pronto. As novas rotas estarão disponíveis em `/private/produtos` com autenticação JWT.

---

## Como Funcionam as Rotas

O arquivo `api/routes/router.js` lê o objeto de rotas e mapeia automaticamente cada entrada para o controller correspondente:

```js
// Formato: 'MÉTODO /caminho': 'NomeController.nomeMetodo'
const privateRoutes = {
  'GET /users': 'UserController.getAll',
};
```

- Rotas em `publicRoutes.js` ficam acessíveis em `/public/*`
- Rotas em `privateRoutes.js` ficam acessíveis em `/private/*` e exigem token JWT

---

## Scripts npm

| Comando | Descrição |
|---------|-----------|
| `npm start` | Inicia o servidor com nodemon (hot reload) |
| `npm run dev` | Inicia o servidor uma única vez |
| `npm test` | Executa os testes com Jest |
| `npm run lint` | Verifica o código com ESLint |
| `npm run docker:up` | Sobe o PostgreSQL no Docker |
| `npm run docker:down` | Para e remove o container PostgreSQL |
| `npm run production` | Inicia em modo produção |

---

## Autenticação JWT

O token é retornado no login e deve ser enviado nas requisições privadas:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

O token expira em **3 horas** (10800 segundos).

---

## Licença

MIT
