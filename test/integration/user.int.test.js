const request = require("supertest");
const app = require("../../api/api");
const database = require("../../config/database");

let token;

beforeAll(async () => {
    await database.sync({ force: true });
});

afterAll(async () => {
    await database.close();
});

describe("Fluxo de usuário", () => {

    test("Criar usuário", async () => {
        const res = await request(app).post("/public/user").send({
            name: "Alice",
            email: "alice@email.com",
            password: "123456",
            password2: "123456"
        });

        expect(res.statusCode).toBe(200);
    });

    test("Login do usuário", async () => {

        const res = await request(app).post("/public/login").send({
            email: "alice@email.com",
            password: "123456"
        });

        token = res.body.token;

        expect(token).toBeDefined();

    });

    test("Acessar rota privada", async () => {

        const res = await request(app)
            .get("/private/users")
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);

    });

});