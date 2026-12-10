-- schema.sql: สร้างตารางทั้งหมดของ intern-tracker (ใช้กับ DB เปล่าเท่านั้น)

CREATE TABLE users (
  id   SERIAL PRIMARY KEY,
  email  TEXT NOT NULL UNIQUE,
  password_hash  TEXT NOT NULL,
  role   TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))
);

CREATE TABLE companies (
  id  SERIAL PRIMARY KEY,
  user_id  INTEGER NOT NULL REFERENCES users(id),
  name   TEXT NOT NULL,
  website  TEXT,
  apply_deadline  DATE
);

CREATE TABLE applications (
  id   SERIAL PRIMARY KEY,
  user_id  INTEGER NOT NULL REFERENCES users(id),
  company_id  INTEGER NOT NULL REFERENCES companies(id),
  position  TEXT NOT NULL,
  applied_date  DATE,
  status  TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'interview', 'offer', 'rejected')),
  followup_date  DATE,
  notes   TEXT
);

CREATE INDEX idx_applications_user_id ON applications (user_id);
CREATE INDEX idx_applications_company_id ON applications (company_id);