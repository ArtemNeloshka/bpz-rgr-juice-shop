// V5 (CWE-307): після кількох невдалих спроб входу сервер має обмежувати частоту.
const frisby = require('frisby')
const T = process.env.TARGET

it('V5: надмірні спроби входу зрештою отримують 429', async () => {
  let got429 = false
  for (let i = 0; i < 20; i++) {
    const res = await frisby.post(`${T}/rest/user/login`, {
      body: { email: 'nobody@juice-sh.op.test', password: `wrong-${i}` }
    }).catch(e => e.response)
    if (res.status === 429) { got429 = true; break }
  }
  expect(got429).toBe(true)
})
