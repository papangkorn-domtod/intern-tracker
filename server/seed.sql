-- 1) ล้างข้อมูลเก่าทั้งหมด และให้ id เริ่มนับที่ 1 ใหม่
TRUNCATE users, companies, applications RESTART IDENTITY CASCADE;

-- รหัสผ่านทดสอบ: papang1234
INSERT INTO users (email, password_hash, role) VALUES
  ('papang@mail.com', '$2b$10$HNBOai8xLprL80fS5C8iYeEiCZxKJ1r9zGNUSr7ii.B6UMtSfx.pu', 'admin');

-- 3) บริษัท (ต้องมาก่อน applications)
INSERT INTO companies (user_id, name, website, apply_deadline) VALUES
  (1, 'บริษัท ABC', 'https://abc.co.th', '2027-02-28'),
  (1, 'บริษัท XYZ', 'https://xyz.co.th', '2027-03-15'),
  (1, 'บริษัท LINE MAN', 'https://lineman.line.me', '2027-02-28'),
  (1, 'บริษัท Agoda', NULL, NULL);

-- 4) ใบสมัคร (ครบทั้ง 4 status)
INSERT INTO applications (user_id, company_id, position, applied_date, status, followup_date, notes) VALUES
  (1, 1, 'Frontend Intern', '2027-02-01', 'interview', '2027-03-08', 'ผ่านรอบแรกแล้ว'),
  (1, 1, 'Backend Intern', '2027-02-01', 'interview', '2027-03-05', NULL),
  (1, 2, 'Full-stack Intern', '2027-02-10', 'applied', '2027-03-10', NULL),
  (1, 3, 'Software Engineer Intern', '2027-02-15', 'offer', NULL, 'ต้องตอบภายใน 1 สัปดาห์'),
  (1, 4, 'Frontend Intern', '2027-02-20', 'rejected', NULL, NULL);