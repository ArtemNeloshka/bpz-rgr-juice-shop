// Конфіг Jest для регресійних тестів. Ціль має бути піднята на URL нижче.
process.env.TARGET = process.env.TARGET || 'http://127.0.0.1:3000'
module.exports = {
  testMatch: ['**/specs/**/*.test.js'],
  testTimeout: 30000,
  verbose: true
}
