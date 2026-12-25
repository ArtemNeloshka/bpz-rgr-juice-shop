# V5 — Відсутність обмеження частоти спроб входу (перебір / credential stuffing)

- **CWE:** CWE-307 (Improper Restriction of Excessive Authentication Attempts)
- **CVSS 3.1:** `AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N` = **7.5 (High)**
- **Місце:** `routes/login.ts` / сервер застосунку — немає лічильника спроб.

## Суть дефекту
Кінцева точка входу приймає необмежену кількість спроб, що уможливлює перебір
паролів і масову перевірку викрадених пар «логін–пароль».

## Виправлення — обмеження частоти + прогресивна затримка

```diff
--- a/server.ts
+++ b/server.ts
@@
+import rateLimit from 'express-rate-limit'
+
+const loginLimiter = rateLimit({
+  windowMs: 15 * 60 * 1000,   // 15 хв
+  max: 10,                    // ≤10 спроб із IP на вікно
+  standardHeaders: true,
+  legacyHeaders: false,
+  message: { error: 'Too many login attempts, try again later' }
+})
@@
-app.post('/rest/user/login', login())
+app.post('/rest/user/login', loginLimiter, login())
```

Доповнити: лічильник невдалих спроб на обліковий запис із тимчасовим блокуванням
та експоненційною затримкою; CAPTCHA після кількох невдач. Важливо не давати
нескінченне блокування облікового запису ззовні (щоб уникнути DoS легітимного
користувача) — блокувати за комбінацією «обліковий запис + джерело».
