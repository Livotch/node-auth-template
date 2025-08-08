import app from '../app';
import { expect, describe, it, afterAll, beforeAll } from '@jest/globals';
import request from "supertest";
import { createTestUserStack, resetDatabase } from './utils';
import TestAgent from 'supertest/lib/agent';
import supertest from 'supertest';
import api from '../app'

describe("POST /auth/signup", () => {
  afterAll(async () => await resetDatabase());

  // POST - Create a new user
  it("Should create a new user", async () => {
    const res = await request(app)
      .post("/auth/signup")
      .send({
        "email": "livoti.mgj@gmail.com",
        "password": "Random12345678*",
      })
      .expect("Content-Type", /json/);

    expect(res.status).toEqual(201);

  });

  // POST - Bad request
  it("Should failed due to a bad request", async () => {
    const res = await request(app)
      .post("/auth/signup")
      .send({
        "email": "livoti.mgj@gmail.com",
      });

    expect(res.status).toEqual(400);
  });
});

describe("POST /auth/signin", () => {
  let superTestAgent: TestAgent;
  const user = {
    "email": "livoti.mgj@gmail.com",
    "password": "Random12345678*",
  }
  beforeAll(async () => {
    await resetDatabase()
    superTestAgent = supertest(api);
    await createTestUserStack(user, superTestAgent);
  });

  afterAll(resetDatabase);

  // POST - POST User signin 
  it("Should return access and refresh token", async () => {
    const created = await superTestAgent
      .post("/auth/signin")
      .send({
        "email": "livoti.mgj@gmail.com",
        "password": "Random12345678*",
      })
      .expect("Content-Type", /json/)
      .expect(200);

    expect(created.body).toHaveProperty("accessToken");
    expect(created.body).toHaveProperty("refreshToken");
  });
});
