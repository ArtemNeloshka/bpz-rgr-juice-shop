# V4 — Небезпечне зберігання паролів (MD5 без солі)

- **CWE:** CWE-916 (Use of Password Hash With Insufficient Computational Effort),
  супутнє CWE-759 (відсутність солі), CWE-327
- **CVSS 3.1:** `AV:N/AC:H/PR:H/UI:N/S:U/C:H/I:N/A:N` = **4.4 (Medium)**
  (самостійно не експлуатується віддалено; підсилює наслідки компрометації БД)
- **Місце:** `lib/insecurity.ts` — `hash()` використовує MD5 без солі.

## Суть дефекту
Паролі зберігаються як MD5-хеш без солі. Однакові паролі дають однакові хеші;
райдужні таблиці та швидкий перебір на GPU відновлюють паролі майже миттєво.

## Виправлення — Argon2id з унікальною сіллю (вбудована у формат хешу)

```diff
--- a/lib/insecurity.ts
+++ b/lib/insecurity.ts
@@
-import crypto from 'crypto'
-export const hash = (data: string) => crypto.createHash('md5').update(data).digest('hex')
+import argon2 from 'argon2'
+// Хешування під час реєстрації/зміни пароля:
+export const hashPassword = (data: string) =>
+  argon2.hash(data, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 })
+// Перевірка під час входу:
+export const verifyPassword = (hash: string, data: string) => argon2.verify(hash, data)
```

Відповідно змінюється логіка входу (порівняння через `verifyPassword`, а не збіг
рядка хешу). Міграція: перехешувати під час наступного успішного входу користувача.
Параметри Argon2id — за OWASP Password Storage Cheat Sheet (m=19 MiB, t=2, p=1).
