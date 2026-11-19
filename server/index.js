import express from "express";
import { z } from "zod";
import { pool } from "./db.js";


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
  const result = await pool.query("SELECT * FROM applications ORDER By id");
  res.json(result.rows);
});

app.get("/api/applications/:id", async (req, res) => {
  const id = Number(req.params.id);

  const result = await pool.query(
    "SELECT * FROM applications WHERE id = $1",
    [id]
  );

  if(result.rows.length === 0) {
    return res.status(404).json({ error: "ไม่พบใบสมัคร" });
  }

  res.json(result.rows[0]);
});

app.post("/api/applications", (req, res) => {
  const result = applicationSchema.safeParse(req.body);

  if(!result.success) {
    return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง", details: result.error.issues });
  }

  const { company_id, position, status, followup_date } = result.data;

  const newApplication = {
    id: nextId,
    company_id,
    position,
    status,
    followup_date,
  };
  nextId = nextId + 1;

  applications.push(newApplication);
  res.status(201).json(newApplication);
});

app.put("/api/applications/:id", (req, res) => {
   // 1. อ่าน id จาก URL แล้วเปลี่ยนเป็นตัวเลข
  const id = Number(req.params.id);

    // 2. หาใบสมัครที่ id ตรงกัน
  const application = applications.find((a) => a.id === id);

  // 3. ด่าน 404: ไม่มีใบนี้ ก็ตอบกลับแล้วจบ
  if (!application) {
    return res.status(404).json({ error: "ไม่พบใบสมัคร"});
  }

  // 4. ตรวจข้อมูลที่ส่งมาด้วยแบบฟอร์ม
  const result = applicationSchema.safeParse(req.body);

  // 5. ด่าน 400: ข้อมูลผิด ก็บอกว่าผิดตรงไหนแล้วจบ
  if (!result.success) {
    return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง", details: result.error.issues });
  }

  // 6. เอาข้อมูลที่ผ่านการตรวจแล้วไปแก้ในใบสมัคร
  const { company_id, position, status, followup_date } = req.body;
  application.company_id = company_id;
  application.position = position;
  application.status = status;
  application.followup_date = followup_date;

  // 7. ส่งใบสมัครที่แก้แล้วกลับไป
  res.json(application);
});

app.delete("/api/applications/:id", (req, res) => {
  const id = Number(req.params.id);
  const application = applications.find((a) => a.id === id);

  if (!application) {
    return res.status(404).json({ error: "ไม่พบใบสมัคร"});
  }

  applications = applications.filter((a) => a.id !== id);
  res.status(204).send();
});

// จับทุกคำขอที่ไม่ตรงกับ route ไหนเลย → ตอบ 404 เป็น JSON
app.use((req, res) => {
  res.status(404).json({ error: `ไม่พบ ${req.method} ${req.url}` });
});

// จับ error ที่ไม่ได้คาดไว้ (bug) → ตอบ 500 แบบสั้นๆ ไม่เปิดเผยรายละเอียด
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "เกิดข้อผิดพลาดใน server"});
});
app.listen(PORT, () => {
  console.log(`Server รันที่ http://localhost:${PORT}`);
});