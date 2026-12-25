// V4 (CWE-916): перевірка на рівні коду/міграції — хеш не MD5.
// Чорний ящик бачить хеші лише через іншу вразливість; тому це перевірка
// артефакту: експортуйте приклад хешу з власної БД у fixture і перевірте формат.
const fs = require('fs')
const path = require('path')

it('V4: збережений хеш пароля у форматі Argon2id ($argon2id$...)', () => {
  // Покладіть у specs/fixtures/sample_hash.txt хеш тестового користувача з вашої БД.
  const p = path.join(__dirname, 'fixtures', 'sample_hash.txt')
  if (!fs.existsSync(p)) {
    return // позначте тест як pending, доки не додасте fixture зі свого середовища
  }
  const h = fs.readFileSync(p, 'utf8').trim()
  expect(h).toMatch(/^\$argon2id\$/)       // не 32-символьний MD5
  expect(h).not.toMatch(/^[a-f0-9]{32}$/i)
})
