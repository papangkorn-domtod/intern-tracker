import jwt from "jsonwebtoken";
import express from "express";
import { z } from "zod";
import { pool } from "./db.js";
import bcrypt from "bcryptjs";


const app = express();
app.use(express.json());



// การ์ดตรวจริสต์แบนด์: ใช้กับ route ที่ต้อง login ก่อน
function requireAuth(req, res, next) {
  const header = req.headers.authorization;    // ได้ "Bearer eyJ..."
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "กรุณาเข้าสู่ระบบ" });
  }
  const token = header.slice(7);    // ตัด "Bearer " (7 ตัวอักษร) ออก

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;     // แปะไว้ให้ route ใช้ต่อ
    req.role = payload.role;
    next();       // ผ่าน! ไปที่ route ได้
  }catch {
    return res.status(401).json({ error: "token ไม่ถูกต้องหรือหมดอายุ"});
  }
}


function requireAdmin(req, res, next) {
  if (req.role !== "admin") return res.status(403).json({ error: "ต้องเป็น admin เท่านั้น "});
next();
}


app.get("/", (req, res) => {
  res.json({ message: "สวัสดีจาก API" });
});


const applicationSchema = z.object({
  company_id: z.int().positive(),
  position: z.string().min(1),
  status: z.enum(["applied", "interview", "offer", "rejected"]),
  followup_date: z.iso.date(),
  applied_date: z.iso.date().optional(),
  notes: z.string().optional(),
});


app.use("/api/applications", requireAuth);  // ← ใหม่: ทุก route ที่ขึ้นต้นด้วย /api/applications ต้องผ่านการ์ด
app.use("/api/companies", requireAuth); // ← ใหม่


app.get("/api/applications", async (req, res) => { // ← เพิ่ม async
  const result = await pool.query(`
    SELECT applications.*, companies.name AS company_name
    FROM applications
    JOIN companies ON applications.company_id = companies.id
    WHERE applications.user_id = $1
    ORDER BY applications.id
    `, [req.userId]);
  res.json(result.rows);
});


app.get("/api/applications/:id", async (req, res) => {
  const id = Number(req.params.id);

  const result = await pool.query(`
    SELECT applications.*, companies.name AS company_name
    FROM applications
    JOIN companies ON applications.company_id = companies.id
    WHERE applications.id = $1 AND applications.user_id = $2
    `, [id, req.userId]);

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

  const { company_id, position, status, followup_date, applied_date, notes } = result.data;
  const userId = req.userId;    
  const company = await pool.query("SELECT id FROM companies WHERE id = $1 AND user_id = $2", [company_id, userId]);
  if (company.rows.length === 0) {
    return res.status(404).json({ error: "ไม่พบบริษัท" });
  }                   

  const inserted = await pool.query(
    `INSERT INTO applications (user_id, company_id, position, status, followup_date, applied_date, notes)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [userId, company_id, position, status, followup_date, applied_date, notes]
  );

  res.status(201).json(inserted.rows[0]);
});


app.put("/api/applications/:id", async (req, res) => {
  const id = Number(req.params.id);

  // ด่าน 404: มีใบนี้ในฐานข้อมูลไหม
  const found = await pool.query("SELECT id FROM applications WHERE id = $1 AND user_id = $2", [id, req.userId]);
  if (found.rows.length === 0) {
    return res.status(404).json({ error: "ไม่พบใบสมัคร" });
  }

  // ด่าน 400: ตรวจข้อมูล
  const result = applicationSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง", details: result.error.issues });
  }

  // แก้ไขในฐานข้อมูล
  const { company_id, position, status, followup_date, applied_date, notes } = result.data;

  const company = await pool.query("SELECT id FROM companies WHERE id = $1 AND user_id = $2", [company_id, req.userId]);
  if (company.rows.length === 0) {
    return res.status(404).json({ error: "ไม่พบบริษัท" });
  }    

  const updated = await pool.query(
    `UPDATE applications
    SET company_id = $1, position = $2, status = $3, followup_date = $4, applied_date = $5, notes = $6
    WHERE id = $7
    RETURNING *`,
    [company_id, position, status, followup_date, applied_date, notes, id]
  );

  res.json(updated.rows[0]);
});


app.delete("/api/applications/:id", async (req, res) => {
  const id = Number(req.params.id);

  const deleted = await pool.query(
    "DELETE FROM applications WHERE id = $1 AND user_id = $2 RETURNING id",
    [id, req.userId]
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
  const result = await pool.query("SELECT * FROM companies WHERE user_id = $1 ORDER BY id", [req.userId]);
  res.json(result.rows);
});


app.get("/api/companies/:id", async (req, res) => {
  const id = Number(req.params.id);
  const result = await pool.query("SELECT * FROM companies WHERE id = $1 AND user_id = $2", [id, req.userId]);
  if (result.rows.length === 0) return res.status(404).json({ error: "ไม่พบบริษัท" });
  res.json(result.rows[0]);
})


app.post("/api/companies", async (req, res) => {
  const result = companySchema.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง", details: result.error.issues });
  const { name, website, apply_deadline } = result.data;
  const userId = req.userId; 
  const inserted = await pool.query(
    `INSERT INTO companies (user_id, name, website, apply_deadline) VALUES ($1, $2, $3, $4) RETURNING *`,
    [userId, name, website, apply_deadline]);
  res.status(201).json(inserted.rows[0]);
})


app.put("/api/companies/:id", async (req, res) => {
  const id = Number(req.params.id);

  // ด่าน 1: มีบริษัทนี้ไหม
  const found = await pool.query("SELECT id FROM companies WHERE id = $1 AND user_id = $2", [id, req.userId]);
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
   const found = await pool.query("SELECT id, password_hash, role FROM users WHERE email = $1", [email]);
   const user = found.rows[0];
   if (!user) return res.status(401).json({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });

   // ด่าน 3: รหัสถูกไหม
   const ok = await bcrypt.compare(password, user.password_hash);
   if (!ok) return res.status(401).json({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });

   // ผ่านหมด: ออก token
   const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
   res.json({ token });
});


// ====== admin ======
app.get("/api/admin/users", requireAuth, requireAdmin, async (req, res) => {
  const result = await pool.query("SELECT id, email, role FROM users ORDER BY id");
  res.json(result.rows);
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
  try {
    const deleted = await pool.query("DELETE FROM companies WHERE id = $1 AND user_id = $2 RETURNING id", [id, req.userId]);
    if (deleted.rows.length === 0) return res.status(404).json({ error: "ไม่พบบริษัท" });
    res.status(204).send();
  } catch (err) {
    if (err.code === "23503") {
      return res.status(409).json({ error: "ลบไม่ได้ เพราะยังมีใบสมัครของบริษัทนี้อยู่" });
    }
    throw err;
  }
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

export { app };