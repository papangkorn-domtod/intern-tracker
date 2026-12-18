-- demo.sql: รีเซ็ตข้อมูลของบัญชี demo@example.com (ไม่แตะผู้ใช้คนอื่น)

-- 1) หา id ของ demo เก็บไว้ในตัวแปร demo_id
SELECT id AS demo_id FROM users WHERE email = 'demo@example.com' \gset

-- 2) ลบของเดิมของ demo
DELETE FROM applications WHERE user_id = :demo_id;
DELETE FROM companies WHERE user_id = :demo_id;

-- 3) บริษัทสมมติ
INSERT INTO companies (user_id, name, website, apply_deadline) VALUES
  (:demo_id, 'Mango Tech', 'https://example.com', CURRENT_DATE + 30),
  (:demo_id, 'Siam Cloud', 'https://example.com', CURRENT_DATE + 45),
  (:demo_id, 'Chang Software', NULL, NULL);

-- 4) ใบสมัครครบทั้ง 4 สถานะ
INSERT INTO applications (user_id, company_id, position, applied_date, status, followup_date, notes) VALUES
  (:demo_id, (SELECT id FROM companies WHERE user_id = :demo_id AND name = 'Mango Tech'), 'Full-stack Intern', CURRENT_DATE - 10, 'interview', CURRENT_DATE + 2, 'สัมภาษณ์รอบแรกผ่านแล้ว'),
  (:demo_id, (SELECT id FROM companies WHERE user_id = :demo_id AND name = 'Siam Cloud'), 'Backend Intern', CURRENT_DATE - 5, 'applied', CURRENT_DATE + 7, NULL),
  (:demo_id, (SELECT id FROM companies WHERE user_id = :demo_id AND name = 'Mango Tech'), 'QA Intern', CURRENT_DATE - 14, 'offer', NULL, 'ต้องตอบกลับภายใน 1 สัปดาห์'),
  (:demo_id, (SELECT id FROM companies WHERE user_id = :demo_id AND name = 'Chang Software'), 'Frontend Intern', CURRENT_DATE - 20, 'rejected', NULL, NULL);