/**
 * third party libraries
 */
const bodyParser = require('body-parser');
const express = require('express');
const helmet = require('helmet');
const http = require('http');
const path = require('path');
const cors = require('cors');

/**
 * server configuration
 */
const config = require('../config/');
const dbService = require('./services/db.service');
const auth = require('./policies/auth.policy');

// environment: development, staging, testing, production
const environment = process.env.NODE_ENV;

/**
 * express application
 */
const app = express();
const server = http.Server(app);
const controllerCache = {};
const controllersDir = path.join(__dirname, 'controllers');

const getController = (name) => {
  if (!controllerCache[name]) {
    // Controllers export a factory that returns the handlers object.
    // eslint-disable-next-line import/no-dynamic-require, global-require
    controllerCache[name] = require(path.join(controllersDir, `${name}.js`))();
  }

  return controllerCache[name];
};

const buildRouter = (routes) => {
  const router = express.Router();

  Object.entries(routes).forEach(([routeKey, handlerPath]) => {
    const [method, routePath] = routeKey.split(' ');

    if (!method || !routePath) {
      throw new Error(`Invalid route key: "${routeKey}". Use "METHOD /path".`);
    }

    const [controllerName, actionName] = handlerPath.split('.');
    const controller = getController(controllerName);

    if (!controller || typeof controller[actionName] !== 'function') {
      throw new Error(`Handler "${handlerPath}" not found for route "${routeKey}".`);
    }

    router[method.toLowerCase()](routePath, controller[actionName]);
  });

  return router;
};

const mappedOpenRoutes = buildRouter(config.publicRoutes);
const mappedAuthRoutes = buildRouter(config.privateRoutes);
const DB = dbService(environment, config.migrate).start();

// allow cross origin requests
// configure to only allow requests from certain origins
app.use(cors());

// secure express app
app.use(helmet({
  dnsPrefetchControl: false,
  frameguard: false,
  ieNoOpen: false,
}));

// parsing the request bodys
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// secure your private routes with jwt authentication middleware
app.all('/private/*', (req, res, next) => auth(req, res, next));

// fill routes for express application
app.use('/public', mappedOpenRoutes);
app.use('/private', mappedAuthRoutes);

server.listen(config.port, () => {
  if (environment !== 'production' &&
    environment !== 'development' &&
    environment !== 'testing'
  ) {
    console.error(`NODE_ENV is set to ${environment}, but only production and development are valid.`);
    process.exit(1);
  }
  return DB;
});
