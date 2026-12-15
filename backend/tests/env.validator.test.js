import test from "node:test"
import assert from "node:assert/strict"
import { envSchema } from "../src/validators/env.validator.js"

test("Missing PORT should use 3000", () => {
    const result = envSchema.safeParse({
        DB_NAME: "testdb",
        DB_HOST: "localhost",
        DB_PORT: 5432,
        DB_USER: "user",
        DB_PASSWORD: "password"
    });

    assert.ok(result.success);
    assert.strictEqual(result.data.PORT, 3000);
});

test("PORT 3001 should be accepted.", () => {
    const result = envSchema.safeParse({
        PORT: 3001,
        DB_NAME: "testdb",
        DB_HOST: "localhost",
        DB_PORT: 5432,
        DB_USER: "user",
        DB_PASSWORD: "password"
    });

    assert.ok(result.success);
    assert.strictEqual(result.data.PORT, 3001);
});

test("PORT 0 should be rejected.", () => {
    const result = envSchema.safeParse({
        PORT: 0,
        DB_NAME: "testdb",
        DB_HOST: "localhost",
        DB_PORT: 5432,
        DB_USER: "user",
        DB_PASSWORD: "password"
    });

    assert.ok(!result.success);
});

test("PORT 65536 should be rejected.", () => {
    const result = envSchema.safeParse({
        PORT: 65536,
        DB_NAME: "testdb",
        DB_HOST: "localhost",
        DB_PORT: 5432,
        DB_USER: "user",
        DB_PASSWORD: "password"
    });

    assert.ok(!result.success);
});

test("A valid database port should be accepted", () => {
    const result = envSchema.safeParse({
        PORT: 3001,
        DB_NAME: "testdb",
        DB_HOST: "localhost",
        DB_PORT: 5432,
        DB_USER: "user",
        DB_PASSWORD: "password"
    });

    assert.ok(result.success);
});

test("An invalid database port should be rejected", () => {
    const result = envSchema.safeParse({
        PORT: 3001,
        DB_NAME: "testdb",
        DB_HOST: "localhost",
        DB_PORT: 70000,
        DB_USER: "user",
        DB_PASSWORD: "password"
    });

    assert.ok(!result.success);
});