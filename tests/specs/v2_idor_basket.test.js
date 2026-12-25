// V2 (CWE-639): користувач не повинен читати чужий кошик за зміненим :id.
const frisby = require('frisby')
const T = process.env.TARGET

async function login (email, password) {
  const r = await frisby.post(`${T}/rest/user/login`, { body: { email, password } })
  return r.json.authentication.token
}

it('V2: доступ до чужого кошика повертає 403/404, а не його вміст', async () => {
  // ПЕРЕДУМОВА: два тестові акаунти (створіть у seed БД свого середовища).
  const tokenA = await login('alice@juice-sh.op.test', 'Pass1234!')
  const foreignBasketId = 2 // кошик іншого користувача
  const res = await frisby
    .setup({ request: { headers: { Authorization: `Bearer ${tokenA}` } } })
    .get(`${T}/rest/basket/${foreignBasketId}`)
    .catch(e => e.response)
  expect([403, 404]).toContain(res.status)
})
