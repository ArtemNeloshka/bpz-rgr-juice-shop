// V6 (CWE-284): звичайний користувач не повинен діставати адмінські дані.
const frisby = require('frisby')
const T = process.env.TARGET

async function login (email, password) {
  const r = await frisby.post(`${T}/rest/user/login`, { body: { email, password } })
  return r.json.authentication.token
}

it('V6: перелік усіх користувачів недоступний звичайному акаунту', async () => {
  const token = await login('alice@juice-sh.op.test', 'Pass1234!')
  const res = await frisby
    .setup({ request: { headers: { Authorization: `Bearer ${token}` } } })
    .get(`${T}/api/Users`)
    .catch(e => e.response)
  expect([401, 403]).toContain(res.status)
})
