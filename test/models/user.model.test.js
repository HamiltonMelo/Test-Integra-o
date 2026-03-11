describe("User Model", () => {

    test("deve criar um usuário simples", () => {
        const user = {
            name: "Alice",
            age: 30
        };

        expect(user.name).toBe("Alice");
    });

});