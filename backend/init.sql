-- Tạo bảng transactions nếu chưa có
CREATE TABLE IF NOT EXISTS transactions (
  id         SERIAL PRIMARY KEY,
  title      VARCHAR(255)   NOT NULL,
  amount     DECIMAL(10,2)  NOT NULL CHECK (amount > 0),
  category   VARCHAR(100)   NOT NULL DEFAULT 'other',
  date       DATE           NOT NULL,
  created_at TIMESTAMP      DEFAULT NOW()
);

-- Dữ liệu mẫu để test ngay sau khi deploy
INSERT INTO transactions (title, amount, category, date) VALUES
  ('Ăn trưa văn phòng',    45000,  'food',          '2025-01-10'),
  ('Tiền xăng xe',         80000,  'transport',     '2025-01-11'),
  ('Mua sách lập trình',  150000,  'shopping',      '2025-01-12'),
  ('Cà phê buổi sáng',     35000,  'food',          '2025-01-13'),
  ('Vé xem phim',          90000,  'entertainment', '2025-01-14'),
  ('Thuốc cảm cúm',        60000,  'health',        '2025-01-15'),
  ('Ăn tối gia đình',     250000,  'food',          '2025-01-16'),
  ('Grab đi làm',          45000,  'transport',     '2025-01-17')
ON CONFLICT DO NOTHING;
