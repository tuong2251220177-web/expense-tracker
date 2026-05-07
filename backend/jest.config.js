module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  // Mock DB để test không cần kết nối thật
  moduleNameMapper: {
    '^../db$': '<rootDir>/tests/__mocks__/db.js',
    '^./db$':  '<rootDir>/tests/__mocks__/db.js',
  },
}
