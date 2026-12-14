
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

process.env.JWT_SECRET = "test-secret-for-middleware-only";

const createResponse = () => {
  const res = {
    statusCode: 200,
    body: null,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(data) {
      this.body = data;
      return this;
    }
  };

  return res;
};

describe("Authentication middleware", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret-for-middleware-only";
  });

  it("rejects requests without an authorization token", async () => {
    const req = { headers: {} };
    const res = createResponse();
    let nextCalled = false;

    await protect(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
  });

  it("rejects invalid authentication tokens", async () => {
    const req = {
      headers: {
        authorization: "Bearer invalid-token"
      }
    };

    const res = createResponse();
    let nextCalled = false;

    await protect(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
  });

  it("rejects expired authentication tokens", async () => {
    const token = jwt.sign(
      { id: "507f1f77bcf86cd799439011" },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: -1
      }
    );

    const req = {
      headers: {
        authorization: `Bearer ${token}`
      }
    };

    const res = createResponse();

    await protect(req, res, () => {});

    assert.equal(res.statusCode, 401);
  });

  it("rejects users without an authorized role", () => {
    const req = {
      user: {
        id: "patient123",
        role: "patient"
      }
    };

    const res = createResponse();
    let nextCalled = false;

    authorizeRoles("admin")(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 403);
    assert.equal(nextCalled, false);
  });

  it("allows users with an authorized role", () => {
    const req = {
      user: {
        id: "admin123",
        role: "admin"
      }
    };

    const res = createResponse();
    let nextCalled = false;

    authorizeRoles("admin")(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
  });

  it("rejects role checks when authentication is missing", () => {
    const req = {};
    const res = createResponse();
    let nextCalled = false;

    authorizeRoles("admin")(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
  });
});
