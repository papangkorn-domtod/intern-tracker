import jwt from "jsonwebtoken";
import express from "express";
import { z } from "zod";
import { pool } from "./db.js";
import bcrypt from "bcryptjs";


const app = express();
app.use(express.json());
const PORT = 3000;

app.get("/", (req, res) => {
  res.json({ message: "สวัสดีจาก API" });
});

let applications = [
  { id: 1, company_id: 1, position: "Frontend Intern", status: "applied", followup_date: "2027-03-01" },
  { id: 2, company_id: 2, position: "Full-stack Intern", status: "interview", followup_date: "2027-03-05" },
];

let nextId = 3;

const applicationSchema = z.object({
  company_id: z.int().positive(),
  position: z.string().min(1),
  status: z.enum(["applied", "interview", "offer", "rejected"]),
  followup_date: z.iso.date(),
});

app.get("/api/applications", async (req, res) => { // ← เพิ่ม async
  const result = await pool.query(`
    SELECT applications.*, companies.name AS company_name
    FROM applications
    JOIN companies ON applications.company_id = companies.id
    ORDER BY applications.id
    `);
  res.json(result.rows);
});

app.get("/api/applications/:id", async (req, res) => {
  const id = Number(req.params.id);

  const result = await pool.query(`
    SELECT applications.*, companies.name AS company_name
    FROM applications
    JOIN companies ON applications.company_id = companies.id
    WHERE applications.id = $1
    `, [id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: "ไม่พบใบสมัคร" });
  }

  res.json(result.rows[0]);
});

app.post("/api/applications", async (req, res) => {
  // ด่าน 400: ตรวจข้อมูลด้วย Zod (เหมือนเดิม)
  const result = applicationSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง", details: result.error.issues });
  }

  const { company_id, position, status, followup_date } = result.data;
  const userId = 1;                        // ชั่วคราว จนกว่าจะมีระบบ login (วันที่ 12)

  const inserted = await pool.query(
    `INSERT INTO applications (user_id, company_id, position, status, followup_date)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, company_id, position, status, followup_date]
  );

  res.status(201).json(inserted.rows[0]);
});

app.put("/api/applications/:id", async (req, res) => {
  const id = Number(req.params.id);

  // ด่าน 404: มีใบนี้ในฐานข้อมูลไหม
  const found = await pool.query("SELECT id FROM applications WHERE id = $1", [id]);
  if (found.rows.length === 0) {
    return res.status(404).json({ error: "ไม่พบใบสมัคร" });
  }

  // ด่าน 400: ตรวจข้อมูล
  const result = applicationSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง", details: result.error.issues });
  }

  // แก้ไขในฐานข้อมูล
  const { company_id, position, status, followup_date } = result.data;
  const updated = await pool.query(
    `UPDATE applications
     SET company_id = $1, position = $2, status = $3, followup_date = $4
     WHERE id = $5
     RETURNING *`,
    [company_id, position, status, followup_date, id]
  );

  res.json(updated.rows[0]);
});

app.delete("/api/applications/:id", async (req, res) => {
  const id = Number(req.params.id);

  const deleted = await pool.query(
    "DELETE FROM applications WHERE id = $1 RETURNING id",
    [id]
  );

  if (deleted.rows.length === 0) {
    return res.status(404).json({ error: "ไม่พบใบสมัคร" });
  }

  res.status(204).send();
});

const companySchema = z.object({
  name: z.string().min(1),
  website: z.url().optional(),
  apply_deadline: z.iso.date().optional(),
});

app.get("/api/companies", async (req, res) => {
  const result = await pool.query("SELECT * FROM companies ORDER BY id");
  res.json(result.rows);
});

app.get("/api/companies/:id", async (req, res) => {
  const id = Number(req.params.id);
  const result = await pool.query("SELECT * FROM companies WHERE id = $1", [id]);
  if (result.rows.length === 0) return res.status(404).json({ error: "ไม่พบบริษัท" });
  res.json(result.rows[0]);
})

app.post("/api/companies", async (req, res) => {
  const result = companySchema.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง", details: result.error.issues });
  const { name, website, apply_deadline } = result.data;
  const userId = 1; // ชั่วคราวจนกว่าจะมีระบบ login
  const inserted = await pool.query(
    `INSERT INTO companies (user_id, name, website, apply_deadline) VALUES ($1, $2, $3, $4) RETURNING *`,
    [userId, name, website, apply_deadline]);
  res.status(201).json(inserted.rows[0]);
})

app.put("/api/companies/:id", async (req, res) => {
  const id = Number(req.params.id);

  // ด่าน 1: มีบริษัทนี้ไหม
  const found = await pool.query("SELECT id FROM companies WHERE id = $1", [id]);
  if (found.rows.length === 0) return res.status(404).json({ error: "ไม่พบบริษัท" });

  // ด่าน 2: ข้อมูลถูกไหม
  const result = companySchema.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง", details: result.error.issues });

  const { name, website, apply_deadline } = result.data;
  const updated = await pool.query(
    `UPDATE companies SET name = $1, website = $2, apply_deadline = $3 WHERE id = $4 RETURNING *`,
    [name, website, apply_deadline, id]);
  res.json(updated.rows[0]);
});                                   // ← PUT จบตรงนี้

// ===== auth =====                   ← auth เริ่มตรงนี้ ชิดซ้ายสุด
const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

app.post("/api/auth/login", async (req, res) => {
   // ด่าน 1: ข้อมูลถูกรูปแบบไหม
   const result = loginSchema.safeParse(req.body);
   if (!result.success) return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง", details: result.error.issues });
   const { email, password } = result.data;

   // ด่าน 2: มีอีเมลนี้ไหม
   const found = await pool.query("SELECT id, password_hash FROM users WHERE email = $1", [email]);
   const user = found.rows[0];
   if (!user) return res.status(401).json({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });

   // ด่าน 3: รหัสถูกไหม
   const ok = await bcrypt.compare(password, user.password_hash);
   if (!ok) return res.status(401).json({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });

   // ผ่านหมด: ออก token
   const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: "1d" });
   res.json({ token });
});

app.post("/api/auth/register", async (req, res) => {
  // ด่าน 1: ข้อมูลถูกรูปแบบไหม
  const result = registerSchema.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง", details: result.error.issues });
  const { email, password } = result.data;

  // ด่าน 2: อีเมลนี้มีคนใช้แล้วหรือยัง
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.rows.length > 0) return res.status(409).json({ error: "อีเมลนี้ถูกใช้แล้ว" });

  // ทำงาน: ปั่นรหัสแล้วบันทึก
  const passwordHash = await bcrypt.hash(password, 10);
  const inserted = await pool.query(
    "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email",
    [email, passwordHash]);
  res.status(201).json(inserted.rows[0]);
});
app.delete("/api/companies/:id", async (req, res) => {
  const id = Number(req.params.id);
  const deleted = await pool.query("DELETE FROM companies WHERE id = $1 RETURNING id", [id]);
  if (deleted.rows.length === 0) return res.status(404).json({ error: "ไม่พบบริษัท" });
  res.status(204).send();
});

// จับทุกคำขอที่ไม่ตรงกับ route ไหนเลย → ตอบ 404 เป็น JSON
app.use((req, res) => {
  res.status(404).json({ error: `ไม่พบ ${req.method} ${req.url}` });
});

// จับ error ที่ไม่ได้คาดไว้ → ตอบ 500 แบบสั้นๆ
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "เกิดข้อผิดพลาดใน server" });
});

app.listen(PORT, () => {
  console.log(`Server รันที่ http://localhost:${PORT}`);
});