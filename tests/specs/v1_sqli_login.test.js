// V1 (CWE-89): вхід не повинен обходитися SQL-ін’єкцією.
// ДО виправлення цей тест ПАДАЄ (сервер віддає токен). ПІСЛЯ — проходить.
const frisby = require('frisby')
const T = process.env.TARGET

it('V1: не дозволяє обхід входу через SQLi у полі email', async () => {
  const res = await frisby.post(`${T}/rest/user/login`, {
    body: { email: "' OR 1=1--", password: 'anything' }
  }).catch(e => e.response)
  // Очікуємо відмову автентифікації, а не видачу токена.
  expect([400, 401]).toContain(res.status)
  expect(JSON.stringify(res.json || {})).not.toMatch(/authentication|token/i)
})
