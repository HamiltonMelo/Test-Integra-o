const development = {
  database: process.env.DB_NAME || 'appdb',
  username: process.env.DB_USER || 'appuser',
  password: process.env.DB_PASS || 'apppassword',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  dialect: 'postgres',
};

const testing = {
  database: process.env.DB_NAME || 'appdb',
  username: process.env.DB_USER || 'appuser',
  password: process.env.DB_PASS || 'apppassword',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  dialect: 'postgres',
};

const production = {
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  dialect: 'postgres',
};

module.exports = {
  development,
  testing,
  production,
};
