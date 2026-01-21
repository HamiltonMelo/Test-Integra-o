const path = require('path');
const express = require('express');

const controllerCache = {};
const controllersDir = path.join(__dirname, '..', 'controllers');

const getController = (name) => {
  if (!controllerCache[name]) {
    // Controllers export a factory that returns the handlers object.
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

module.exports = { buildRouter };
