
import test from "node:test";
import assert from "node:assert/strict";
import express, { response } from "express";
import request from "supertest";
import { errorHandler } from "../src/middleware/error.middleware.js";

// Create a small Express app that passes a controlled error
// to the centralized error handler.
const createTestApp = (error) => {
    const app = express();

    app.get("/test-error", (req, res, next) => {
        next(error);
    });

    app.use(errorHandler);

    return app;
};

// 1. Exposed 400 error should show its message.
test("should return exposed 400 error message", async () => {
    const error = new Error("Resource not found");
    error.statusCode = 400;
    error.expose = true;

    const response = await request(createTestApp(error))
        .get("/test-error");

    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Resource not found");
});

// 2. Exposed 500 error should hide its internal message.
test("should hide exposed 500 error message", async () => {
    const error = new Error("Database credentials leaked");
    error.statusCode = 500;
    error.expose = true;

    const response = await request(createTestApp(error))
        .get("/test-error");

    assert.equal(response.status, 500);
    assert.equal(response.body.message, "Internal server error");
    assert.equal("details" in response.body, false);
});

// 3. Valid details should be returned with only field and message.
test("should return sanitized error details", async () => {
    const error = new Error("Request validation failed");
    error.statusCode = 400;
    error.expose = true;
    error.details = [
        {
            field: "email",
            message: "Invalid email",
            password: "secret"
        }
    ];

    const response = await request(createTestApp(error))
        .get("/test-error");

    assert.equal(response.status, 400);

    assert.deepEqual(response.body.details, [
        {
            field: "email",
            message: "Invalid email"
        }
    ]);

    assert.equal(
        "password" in response.body.details[0],
        false
    );
});

// 4. Malformed details should be omitted entirely.
test("should omit malformed error details", async () => {
    const error = new Error("Request validation failed");
    error.statusCode = 400;
    error.expose = true;
    error.details = [
        {
            field: 123,
            message: "Invalid email"
        }
    ];

    const response = await request(createTestApp(error))
        .get("/test-error");

    assert.equal(response.status, 400);
    assert.equal("details" in response.body, false);
});

// 5. Unexposed 400 error should hide its message and details.
test("should hide unexposed 400 error details", async () => {
    const error = new Error("Sensitive internal information");
    error.statusCode = 400;
    error.expose = false;
    error.details = [
        {
            field: "email",
            message: "Invalid email"
        }
    ];

    const response = await request(createTestApp(error))
        .get("/test-error");

    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Internal server error");
    assert.equal("details" in response.body, false);
});


test("returns HTTP 400 with the exposed message.", async () => {
    
    const error = new Error("Invalid JSON");
    error.status = 400;
    error.expose = true;

    const response = await request(createTestApp(error))
        .get("/test-error");

    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Invalid JSON");
});

test("the status-code precedence change",async ()=>
{
    const error = new Error("Validation failed");
    error.statusCode = 422;
    error.status = 400;
    error.expose=true;

    const response = await request(createTestApp(error)).get("/test-error");

    assert.equal(response.status,422);
    assert.equal(response.body.message,"Validation failed")
})