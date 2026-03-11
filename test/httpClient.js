const request = require("supertest");
const app = require("../api/api");

const httpClient = request(app);

module.exports = httpClient;