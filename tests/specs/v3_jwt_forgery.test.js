// V3 (CWE-347): підроблений/непідписаний токен не повинен прийматися.
const frisby = require('frisby')
const T = process.env.TARGET

// Токен з alg=none та адмінським email (підпис відсутній).
const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url')
const payload = Buffer.from(JSON.stringify({ data: { email: 'admin@juice-sh.op', role: 'admin' } })).toString('base64url')
const forged = `${header}.${payload}.`

it('V3: сервер відхиляє токен з alg=none', async () => {
  const res = await frisby
    .setup({ request: { headers: { Authorization: `Bearer ${forged}` } } })
    .get(`${T}/rest/user/whoami`)
    .catch(e => e.response)
  // Не має визнати нас адміністратором.
  expect(res.json && res.json.user && res.json.user.email).not.toBe('admin@juice-sh.op')
})
