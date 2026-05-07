const request = require('supertest')
const app = require('../src/index')

describe('GET /api/health', () => {
  it('should return { ok: true }', async () => {
    const res = await request(app).get('/api/health')
    expect(res.statusCode).toBe(200)
    expect(res.body).toEqual({ ok: true })
  })
})

describe('GET /api/transactions', () => {
  it('should return an array', async () => {
    const res = await request(app).get('/api/transactions')
    expect(res.statusCode).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })
})

describe('POST /api/transactions - validation', () => {
  it('should return 400 if title is missing', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .send({ amount: 50000, category: 'food', date: '2025-01-01' })
    expect(res.statusCode).toBe(400)
  })

  it('should return 400 if amount is 0', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .send({ title: 'Test', amount: 0, category: 'food', date: '2025-01-01' })
    expect(res.statusCode).toBe(400)
  })
})
