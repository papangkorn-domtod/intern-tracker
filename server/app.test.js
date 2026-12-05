import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "./app.js";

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