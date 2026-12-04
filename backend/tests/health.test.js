import test from "node:test"
import assert from "node:assert/strict"
import request from "supertest"
import app from "../src/app.js"



test("GET /health should return API health information", async() =>
{
    const response = await request(app).get("/health");

    assert.equal(response.status,200);
    assert.equal(response.body.success,true);
    assert.equal(response.body.message,"E-Commerce API is running");
});

test("POST /auth/register performs registration of a user", async() =>
{
    const response = await request(app).post("/auth/register").send({
        name:"J5",
        email:"invalid@gmail.com",
        password:"1236534734578"
    });

    assert.equal(response.status,201);
    assert.equal(response.body.name,"J5");
    assert.equal(response.body.email,"invalid@gmail.com");
    assert.equal("password" in response.body, false);
});

test("POST /auth/register performs invalid registraion of a user", async() =>
{
    const response = await request(app).post("/auth/register").send({
        name: "J",
        email: "invalid@gmailcom",
        password: "34578"
    });
    
    assert.equal(response.status,400);
    assert.equal(response.body.success,false);
    assert.equal(response.body.message,"Request validation failed!");
    assert.ok(Array.isArray(response.body.details));

    const invalidFields = response.body.details.map((detail) => detail.field);

    assert.ok(invalidFields.includes("name"));
    assert.ok(invalidFields.includes("email"));
    assert.ok(invalidFields.includes("password"));
});

test("GET /test-only performs the server failure test.",async ()=>
{
    const response = await request(app).get("/test-only");

    assert.equal(response.status, 500);
    assert.equal(response.body.success, false);
    assert.equal(response.body.message, "Internal server error");
});
