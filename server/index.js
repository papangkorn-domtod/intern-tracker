import express from "express";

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

app.get("/api/applications", (req, res) => {
  res.json(applications);
});

app.get("/api/applications/:id", (req, res) => {
  const id = Number(req.params.id);
  const application = applications.find((a) => a.id === id);

  if (!application) {
    return res.status(404).json({ error: "ไม่พบใบสมัคร"});
  }

  res.json(application);
});

app.post("/api/applications", (req, res) => {
  const { company_id, position, status, followup_date } = req.body;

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
  const id = Number(req.params.id);
  const application = applications.find((a) => a.id === id );

  if (!application) {
    return res.status(404).json({ error: "ไม่พบใบสมัคร"});
  }

  const { company_id, position, status, followup_date } = req.body;
  application.company_id = company_id;
  application.position = position;
  application.status = status;
  application.followup_date = followup_date;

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

app.listen(PORT, () => {
  console.log(`Server รันที่ http://localhost:${PORT}`);
});