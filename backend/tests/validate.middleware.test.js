import express from "express"
import { test } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import { validate } from "../src/middleware/validate.middleware.js";
import request from "supertest";
import { errorHandler } from "../src/middleware/error.middleware.js";

function createTestApp(schema)
{
    const app = express();
    app.use(express.json());

    app.post("/test-validate",validate(schema),(req,res,next)=>
    {
        const {name} = req.body;
        return res.status(200).json({name})
    });

    app.use(errorHandler);
    return app;

}

// Test 1: Valid request should call next() without an error
test("should call next() when request body is valid", () => {
    const schema = z.object({
        name: z.string().min(2)
    });

    const req = {
        body: {
            name: "Alex"
        }
    };

    let nextCalled = false;

    const next = (error) => {
        assert.equal(error, undefined);
        nextCalled = true;
    };

    const middleware = validate(schema);
    middleware(req, {}, next);

    assert.equal(nextCalled, true);
});

// Test 2: Middleware should replace req.body with parsed data
test("should replace req.body with validated data", () => {
    const schema = z.object({
        name: z.string().trim()
    });

    const req = {
        body: {
            name: "  Alex  "
        }
    };

    const middleware = validate(schema);

    middleware(req, {}, () => { });

    assert.deepEqual(req.body, {
        name: "Alex"
    });
});

// Test 3: Invalid request should forward an error
test("should call next(error) when request body is invalid", () => {
    const schema = z.object({
        name: z.string().min(2)
    });

    const req = {
        body: {
            name: "A"
        }
    };

    let receivedError;

    const next = (error) => {
        receivedError = error;
    };

    const middleware = validate(schema);

    middleware(req, {}, next);

    assert.ok(receivedError instanceof Error);
});

// Test 4: Validation error should have status code 400
test("should assign status code 400 to validation errors", () => {
    const schema = z.object({
        name: z.string().min(2)
    });

    const req = {
        body: {
            name: "A"
        }
    };

    let receivedError;

    const middleware = validate(schema);

    middleware(req, {}, (error) => {
        receivedError = error;
    });

    assert.equal(receivedError.statusCode, 400);
});

// Test 5: Validation error should be exposed
test("should expose validation errors safely", () => {
    const schema = z.object({
        name: z.string().min(2)
    });

    const req = {
        body: {
            name: "A"
        }
    };

    let receivedError;

    const middleware = validate(schema);

    middleware(req, {}, (error) => {
        receivedError = error;
    });

    assert.equal(receivedError.expose, true);
    assert.equal(receivedError.message, "Request validation failed!");
});

// Test 6: Validation error should contain field details
test("should include validation details for invalid fields", () => {
    const schema = z.object({
        name: z.string().min(2)
    });

    const req = {
        body: {
            name: "A"
        }
    };

    let receivedError;

    const middleware = validate(schema);

    middleware(req, {}, (error) => {
        receivedError = error;
    });

    assert.ok(Array.isArray(receivedError.details));
    assert.equal(receivedError.details[0].field, "name");
    assert.equal(typeof receivedError.details[0].message, "string");
});

// Test 7: Invalid request should not replace the original body
test("should preserve original req.body when validation fails", () => {
    const schema = z.object({
        name: z.string().min(2)
    });

    const originalBody = {
        name: "A"
    };

    const req = {
        body: { ...originalBody }
    };

    const middleware = validate(schema);

    middleware(req, {}, () => { });

    assert.deepEqual(req.body, originalBody);
});

test("should return dot notation for nested validation fields", () => {
    const schema = z.object({
        address: z.object({
            city: z.string().min(2)
        })
    });

    const req = {
        body: {
            address: {
                city: "A"
            }
        }
    };

    let receivedError;

    validate(schema)(req, {}, (error) => {
        receivedError = error;
    });

    assert.equal(receivedError.details[0].field, "address.city");
});

test("should validate a request body and return 200 for valid input",async()=>
{
    const schema = z.object({ name: z.string().min(2) });
    const response = (await request(createTestApp(schema)).post("/test-validate").send({name:"Alice"}))

    assert.strictEqual(response.status,200);
    assert.strictEqual(response.body.name,"Alice");
})


test("should return 400 with validation details for invalid input", async () => {
    const schema = z.object({ name: z.string().min(2) });

    const response = await request(createTestApp(schema))
        .post("/test-validate")
        .send({ name: "A" });

    assert.strictEqual(response.status, 400);
    assert.strictEqual(response.body.details[0].field, "name");
    assert.strictEqual(
        response.body.details[0].message,
        "Too small: expected string to have >=2 characters"
    );
});
