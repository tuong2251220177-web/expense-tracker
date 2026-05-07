// Mock pool DB — test chạy không cần PostgreSQL thật
const pool = {
  query: jest.fn().mockResolvedValue({ rows: [], rowCount: 0 }),
  on: jest.fn(),
}
module.exports = pool
