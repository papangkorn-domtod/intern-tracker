import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "./app.js";
import { pool } from "./db.js";

beforeAll(async () => {
  if (process.env.DB_NAME !== "intern_tracker_test") {
    throw new Error("ห้ามรัน test กับ DB จริง");
  }
  await pool.query("TRUNCATE users, companies, applications RESTART IDENTITY CASCADE");
});

afterAll(async () => {
  await pool.end();
});

describe("requireAuth", () => {
  it("ไม่มี token → 401", async () => {
    const res = await request(app).get("/api/applications");

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("กรุณาเข้าสู่ระบบ");
  });

  it("token เสีย → 401", async () => {
    const res = await request(app)
    .get("/api/applications")
    .set("Authorization", "Bearer abc");

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("token ไม่ถูกต้องหรือหมดอายุ");
  });
});

describe("auth", () => {
  it("register สำเร็จ → 201", async () => {
    const res = await request(app)
    .post("/api/auth/register")
    .send({ email: "a@test.com", password: "password123" });

    expect(res.status).toBe(201);
    expect(res.body.email).toBe("a@test.com");
  });
});