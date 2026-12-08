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

async function registerAndLogin(email) {
  await request(app).post("/api/auth/register").send({ email, password: "password123" });
  const res = await request(app).post("/api/auth/login").send({ email, password: "password123" });
  return res.body.token;
}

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

  it("register อีเมลซ้ำ → 409", async () => {
    const res = await request(app)
    .post("/api/auth/register")
    .send({ email: "a@test.com", password: "password123" });

    expect(res.status).toBe(409);
  });

  it("login ถูก → 200 ได้ token", async () => {
    const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "a@test.com", password: "password123" });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it("login รหัสผิด → 401", async () => {
    const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "a@test.com", password: "wrongpass" });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
  });
});

describe("applications", () => {
  let token;
  let companyId;
  let appId;

  beforeAll(async () => {
    token = await registerAndLogin("b@test.com");
    const res = await request(app).post("/api/companies").set("Authorization", `Bearer ${token}`).send({ name: "ABC" });
    companyId = res.body.id;
  });

  it("status ผิด → 400", async () => {
    const res = await request(app).post("/api/applications").set("Authorization", `Bearer ${token}`).send({ company_id: companyId, position: "Intern", status: "waiting", followup_date: "2027-01-10" });

    expect(res.status).toBe(400);
  });

  it("สร้างใบสมัครถูกต้อง → 201", async () => {
    const res = await request(app).post("/api/applications").set("Authorization", `Bearer ${token}`).send({ company_id: companyId, position: "Intern", status: "applied", followup_date: "2027-01-10" });

    expect(res.status).toBe(201);
    appId = res.body.id;
  });

  it("คนอื่นดูใบของ b → 404", async () => {
    const otherToken = await registerAndLogin("c@test.com");
    const res = await request(app).get(`/api/applications/${appId}`).set("Authorization", `Bearer ${otherToken}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("ไม่พบใบสมัคร");
  });

  it("ลบบริษัทที่ยังมีใบสมัคร → 409", async () => {
    const res = await request(app).delete(`/api/companies/${companyId}`).set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(409);
    expect(res.body.error).toBe("ลบไม่ได้ เพราะยังมีใบสมัครของบริษัทนี้อยู่");
  });

  it("ใช้บริษัทของคนอื่นสร้างใบสมัคร → 404", async () => {
    const otherToken = await registerAndLogin("d@test.com");
    const res = await request(app).post("/api/applications").set("Authorization", `Bearer ${otherToken}`).send({ company_id: companyId, position: "Hack", status: "applied", followup_date: "2027-01-10" });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("ไม่พบบริษัท");
  });

  it("แก้ใบสมัครให้ไปใช้บริษัทของคนอื่น → 404", async () => {
    const otherToken = await registerAndLogin("e@test.com");
    const other = await request(app).post("/api/companies").set("Authorization", `Bearer ${otherToken}`).send({ name: "XYZ" });

    const res = await request(app).put(`/api/applications/${appId}`).set("Authorization", `Bearer ${token}`).send({ company_id: other.body.id, position: "Intern", status: "applied", followup_date: "2027-01-10" });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("ไม่พบบริษัท");
  });
});